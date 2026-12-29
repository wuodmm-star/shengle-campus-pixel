// Changed copy of the Texel Splatting renderer, (c) 2026 Dylan Ebert, MIT licence (see engine/LICENSE).
// Changed for the campus: materials, rays with trees, water, lamps, distance, and probes that are only redrawn when needed.
import { groundShader, solidShader, treeShader, moverShader, personShader, TRACE_WGSL, WORLD_WGSL } from "./shaders.js";
import {
    POINT_LIGHT_WGSL,
    SLICE_TARGETS,
    computeFaceMask,
    computeViewFaceMask,
    extractFrustumPlanes,
} from "../engine/lighting";
import { LIGHT_WGSL } from "./light.js";
import { TREE } from "./world.js";
import { CLOUD_MAP_WGSL } from "./clouds.js";
import { lookAt, multiply } from "../engine/math";
import { OKLAB_WGSL } from "../engine/oklab";
import {
    SKY_STRUCT_WGSL,
    SKY_SCENE_STRUCT_WGSL,
    NOISE_WGSL,
    STARS_WGSL,
    MOON_WGSL,
    CLOUDS_WGSL,
    SAMPLE_SKY_WGSL,
    HAZE_WGSL,
    COMPUTE_SKY_DIR_WGSL,
} from "../engine/sky";

const NEAR = 0.1;
let GRID_STEP = 1.0;
const BLEND_DURATION = 0.5;
const EXPANSION = 0.5;
const PROBE_EYE = 0;
const PROBE_GRID = 1;
const PROBE_PREV = 2;
const PROBE_LAYERS = 18;

function cubePerspective(near: number, far: number): Float32Array {
    const out = new Float32Array(16);
    out[0] = 1; out[5] = 1; out[10] = near / (far - near); out[11] = -1; out[14] = (far * near) / (far - near);
    return out;
}

const DEG = Math.PI / 180;
const GRID_CULL_COS = Math.cos(103 * DEG);

// A texel is lit only if its world point lies in the camera's view, widened in clip space by
// |x|, |y| <= w * (1 + MARGIN) + SLACK. The eye is lit and drawn in the same frame, so its margin covers
// only the splat's footprint; the grid and previous probes are drawn one frame after they are lit
// during a crossfade, so theirs covers one frame of turn (0.13 rad, 4 rad/s at 30 fps) and travel.
// A texel outside is marked unlit (alpha 0) and never drawn, so a faster turn shows the eye there
// instead of a stale texel.
const EYE_MARGIN = 0.05;
const EYE_SLACK = 0.05;
const GRID_MARGIN = 0.5;
const GRID_SLACK = 0.25;


const PROBE_PARAMS_WGSL = /* wgsl */ `
struct ProbeParams {
    origins: array<vec4<f32>, 3>,
    ranges: array<vec4<f32>, 3>,
    masks: vec4<f32>,
    state: vec4<f32>,
}`;

interface TransitionState {
    origin: [number, number, number];
    prevOrigin: [number, number, number];
    fadeT: number;
    smoothedSpeed: number;
    lastCameraPos: [number, number, number];
    blending: boolean;
    lastTime: number;
}

function createTransitionState(): TransitionState {
    return {
        origin: [NaN, NaN, NaN],
        prevOrigin: [0, 0, 0],
        fadeT: 0,
        smoothedSpeed: 0,
        lastCameraPos: [NaN, NaN, NaN],
        blending: false,
        lastTime: 0,
    };
}

function updateTransition(
    ts: TransitionState,
    eyeX: number,
    eyeY: number,
    eyeZ: number,
    currentTime: number,
): { crossfading: boolean; fadeT: number; triggered: boolean } {
    const dt = Math.min(currentTime - ts.lastTime, 0.1);
    ts.lastTime = currentTime;

    const hasPrev = !Number.isNaN(ts.lastCameraPos[0]);
    if (hasPrev && dt > 0) {
        const dx = eyeX - ts.lastCameraPos[0];
        const dy = eyeY - ts.lastCameraPos[1];
        const dz = eyeZ - ts.lastCameraPos[2];
        const instantSpeed = Math.sqrt(dx * dx + dy * dy + dz * dz) / dt;
        const alpha = 1 - Math.exp(-dt / 0.05);
        ts.smoothedSpeed = alpha * instantSpeed + (1 - alpha) * ts.smoothedSpeed;
    }
    ts.lastCameraPos[0] = eyeX;
    ts.lastCameraPos[1] = eyeY;
    ts.lastCameraPos[2] = eyeZ;

    const snap = (v: number) => Math.round(v / GRID_STEP) * GRID_STEP;

    if (Number.isNaN(ts.origin[0])) {
        ts.origin[0] = snap(eyeX);
        ts.origin[1] = snap(eyeY);
        ts.origin[2] = snap(eyeZ);
        return { crossfading: false, fadeT: 0, triggered: false };
    }

    let triggered = false;
    if (!ts.blending) {
        const sx = snap(eyeX);
        const sy = snap(eyeY);
        const sz = snap(eyeZ);
        if (sx !== ts.origin[0] || sy !== ts.origin[1] || sz !== ts.origin[2]) {
            ts.prevOrigin[0] = ts.origin[0];
            ts.prevOrigin[1] = ts.origin[1];
            ts.prevOrigin[2] = ts.origin[2];
            ts.origin[0] = sx;
            ts.origin[1] = sy;
            ts.origin[2] = sz;
            ts.fadeT = 0;
            ts.blending = true;
            triggered = true;
        }
    } else {
        const baseRate = 1 / BLEND_DURATION;
        const velocityRate = ts.smoothedSpeed / GRID_STEP;
        ts.fadeT += Math.max(baseRate, velocityRate) * dt;
        if (ts.fadeT >= 1) {
            ts.fadeT = 1;
            ts.blending = false;
        }
    }

    return { crossfading: ts.blending, fadeT: ts.fadeT, triggered };
}

export interface SplatEncoder {
    invalidate(): void;
    encode(
        encoder: GPUCommandEncoder,
        params: {
            cameraPos: [number, number, number];
            cameraFwd: [number, number, number];
            sunDir: [number, number, number];
            sunColor: [number, number, number];
            ambient: [number, number, number];
            shadowFade: number;
            pointLightCount: number;
            time: number;
            far: number;
            step: number;
            cut: boolean;
            redraw: boolean;
            people: number;
            quality: number;
        },
        colorView: GPUTextureView,
        depthView: GPUTextureView,
        viewProj: Float32Array,
    ): void;
    destroy(): void;
}

// Everything that has to be compiled. It does not depend on the size of the probes, so it can start before the campus is loaded and is used again when the size changes.
export async function prepare(device: GPUDevice, world: any): Promise<any> {

    const gbufferLayout = device.createBindGroupLayout({
        entries: [
            {
                binding: 0,
                visibility: GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT,
                buffer: { type: "uniform" },
            },
        ],
    });
    const VF = GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT;
    const worldLayout = device.createBindGroupLayout({
        entries: [
            { binding: 0, visibility: VF, buffer: { type: "uniform" } },
            { binding: 1, visibility: VF, texture: { sampleType: "uint" } },
            { binding: 2, visibility: VF, texture: { sampleType: "float" } },
            { binding: 3, visibility: VF, buffer: { type: "read-only-storage" } },
            { binding: 4, visibility: VF, texture: { sampleType: "float" } },
        ],
    });
    const gbufferPipelineLayout = device.createPipelineLayout({ bindGroupLayouts: [gbufferLayout, worldLayout] });
    const TARGETS: GPUColorTargetState[] = [{ format: "rgba8unorm" }, { format: "rgba8unorm" }, { format: "r32float" }, { format: "r32uint" }];
    const DEPTH: GPUDepthStencilState = { format: "depth32float", depthWriteEnabled: true, depthCompare: "greater" };
    const make = (code: string, vs: string, fs: string, buffers: GPUVertexBufferLayout[], cullMode: GPUCullMode) => {
        const module = device.createShaderModule({ code });
        return device.createRenderPipelineAsync({ layout: gbufferPipelineLayout, vertex: { module, entryPoint: vs, buffers }, fragment: { module, entryPoint: fs, targets: TARGETS }, primitive: { topology: "triangle-list", cullMode, frontFace: "cw" }, depthStencil: DEPTH });
    };
    const gCode = groundShader(world.U0, world.V1, world.W, world.H, world.K);
    const solidBuffers: GPUVertexBufferLayout[] = [{ arrayStride: 28, attributes: [{ shaderLocation: 0, offset: 0, format: "float32x3" }, { shaderLocation: 1, offset: 12, format: "float32x2" }, { shaderLocation: 2, offset: 20, format: "snorm8x4" }, { shaderLocation: 3, offset: 24, format: "uint32" }] }];
    const treeBuffers: GPUVertexBufferLayout[] = [
        { arrayStride: 20, attributes: [{ shaderLocation: 0, offset: 0, format: "float32x3" }, { shaderLocation: 1, offset: 12, format: "snorm8x4" }, { shaderLocation: 2, offset: 16, format: "unorm8x4" }] },
        { arrayStride: 4, stepMode: "instance", attributes: [{ shaderLocation: 3, offset: 0, format: "uint32" }] },
    ];
    const moverBuffers: GPUVertexBufferLayout[] = [{ arrayStride: 40, stepMode: "instance", attributes: [{ shaderLocation: 0, offset: 0, format: "float32x4" }, { shaderLocation: 1, offset: 16, format: "float32x3" }, { shaderLocation: 2, offset: 28, format: "uint32" }, { shaderLocation: 3, offset: 32, format: "uint32" }, { shaderLocation: 4, offset: 36, format: "float32" }] }];
    const bonesLayout = device.createBindGroupLayout({ entries: [{ binding: 0, visibility: GPUShaderStage.VERTEX, buffer: { type: "read-only-storage" } }] });
    const personBuffers: GPUVertexBufferLayout[] = [
        { arrayStride: 20, attributes: [{ shaderLocation: 0, offset: 0, format: "snorm16x4" }, { shaderLocation: 1, offset: 8, format: "snorm8x4" }, { shaderLocation: 2, offset: 12, format: "uint8x4" }, { shaderLocation: 3, offset: 16, format: "unorm8x4" }] },
        { arrayStride: 112, stepMode: "instance", attributes: [0, 1, 2].map((i) => ({ shaderLocation: 4 + i, offset: i * 16, format: "float32x4" as GPUVertexFormat })).concat([3, 4, 5, 6].map((i) => ({ shaderLocation: 4 + i, offset: i * 16, format: "uint32x4" as GPUVertexFormat }))) },
    ];
    const personModule = device.createShaderModule({ code: personShader(world.joints) });
    const personPipeline = device.createRenderPipelineAsync({ layout: device.createPipelineLayout({ bindGroupLayouts: [gbufferLayout, worldLayout, bonesLayout] }), vertex: { module: personModule, entryPoint: "vs", buffers: personBuffers }, fragment: { module: personModule, entryPoint: "fs", targets: TARGETS }, primitive: { topology: "triangle-list", cullMode: "none" }, depthStencil: DEPTH });
    const [planePipeline, shellPipeline, solidPipeline, treePipeline, moverPipeline] = [
        make(gCode, "vsPlane", "fsPlane", [], "none"), make(gCode, "vsShell", "fsShell", [], "none"),
        make(solidShader(world.U0, world.V1, world.W, world.H, world.K), "vs", "fs", solidBuffers, "back"), make(treeShader(), "vs", "fs", treeBuffers, "none"),
        make(moverShader(), "vs", "fs", moverBuffers, "none"),
    ];

    const LIGHTING_PARAMS_WGSL = /* wgsl */ `
struct LightingParams {
    origin0: vec3f, near0: f32,
    sunDir: vec3f, far0: f32,
    sunColor: vec3f, shadowFade: f32,
    ambient: vec3f, faceMask0: u32,
    origin1: vec3f, faceMask1: u32,
    origin2: vec3f, faceMask2: u32,
    activeProbes: u32, pointLightCount: u32, people: u32, quality: u32,
    viewProj: mat4x4f,
    fresh: u32, tris: u32, grid: u32, _c: u32,
}`;

    const DIR_TO_FACE_UV_UINT_WGSL = /* wgsl */ `
fn dirToFaceUV(dir: vec3<f32>, size: u32) -> vec3<u32> {
    let a = abs(dir);
    var face: u32; var u: f32; var v: f32; var ma: f32;
    if (a.x >= a.y && a.x >= a.z) {
        ma = a.x;
        if (dir.x > 0.0) { face = 0u; u = -dir.z; v = -dir.y; }
        else              { face = 1u; u =  dir.z; v = -dir.y; }
    } else if (a.y >= a.x && a.y >= a.z) {
        ma = a.y;
        if (dir.y > 0.0) { face = 2u; u = dir.x; v =  dir.z; }
        else              { face = 3u; u = dir.x; v = -dir.z; }
    } else {
        ma = a.z;
        if (dir.z > 0.0) { face = 4u; u =  dir.x; v = -dir.y; }
        else              { face = 5u; u = -dir.x; v = -dir.y; }
    }
    let s = f32(size);
    let px = clamp(u32((u / ma + 1.0) * 0.5 * s), 0u, size - 1u);
    let py = clamp(u32((v / ma + 1.0) * 0.5 * s), 0u, size - 1u);
    return vec3(px, py, face);
}`;

    const lightingShader = device.createShaderModule({
        code: /* wgsl */ `
            @group(0) @binding(0) var cubeAlbedoTex: texture_2d_array<f32>;
            @group(0) @binding(1) var cubeNormalTex: texture_2d_array<f32>;
            @group(0) @binding(2) var cubeRadialTex: texture_2d_array<f32>;
            @group(0) @binding(3) var cubeLitTex: texture_storage_2d_array<rgba8unorm, write>;

            ${LIGHTING_PARAMS_WGSL}
            @group(0) @binding(4) var<uniform> lp: LightingParams;

            ${POINT_LIGHT_WGSL}
            @group(0) @binding(5) var<uniform> pointLights: array<PointLight, 64>;

            @group(0) @binding(6) var<storage, read> bvhNodes: array<BVHNode>;
            @group(0) @binding(7) var<storage, read> bvhTris: array<BVHTri>;
            @group(0) @binding(8) var<storage, read> bvhTriIds: array<u32>;

            ${SKY_STRUCT_WGSL}
            @group(0) @binding(9) var<uniform> sky: Sky;

            ${SKY_SCENE_STRUCT_WGSL}
            @group(0) @binding(10) var<uniform> scene: SkyScene;

            @group(0) @binding(11) var probeEidTex: texture_2d_array<u32>;

            ${WORLD_WGSL}
            @group(0) @binding(12) var<uniform> world: World;
            @group(0) @binding(13) var<storage, read> trees: array<TreeI>;
            @group(0) @binding(14) var<storage, read> clumps: array<Clump>;
            @group(0) @binding(15) var<uniform> folk: array<vec4f, 32>;
            @group(0) @binding(16) var litRead: texture_2d_array<f32>;
            @group(0) @binding(17) var<uniform> part: vec4u;
            ${TRACE_WGSL}
            ${OKLAB_WGSL}
            ${NOISE_WGSL}
            ${STARS_WGSL}
            ${MOON_WGSL}
            ${CLOUD_MAP_WGSL}
            ${SAMPLE_SKY_WGSL}
            ${LIGHT_WGSL}
            ${DIR_TO_FACE_UV_UINT_WGSL}

            fn decodeNormal(e: vec2<f32>) -> vec3<f32> {
                let f = e * 2.0 - 1.0;
                var n = vec3(f, 1.0 - abs(f.x) - abs(f.y));
                if (n.z < 0.0) {
                    let s = select(vec2(-1.0), vec2(1.0), n.xy >= vec2(0.0));
                    n = vec3((1.0 - abs(n.yx)) * s, n.z);
                }
                return normalize(n);
            }

            fn faceUVtoDir(face: u32, u: f32, v: f32) -> vec3f {
                let uv = vec2f(u * 2.0 - 1.0, v * 2.0 - 1.0);
                switch (face) {
                    case 0u: { return normalize(vec3f( 1.0, -uv.y, -uv.x)); }
                    case 1u: { return normalize(vec3f(-1.0, -uv.y,  uv.x)); }
                    case 2u: { return normalize(vec3f( uv.x,  1.0,  uv.y)); }
                    case 3u: { return normalize(vec3f( uv.x, -1.0, -uv.y)); }
                    case 4u: { return normalize(vec3f( uv.x, -uv.y,  1.0)); }
                    default: { return normalize(vec3f(-uv.x, -uv.y, -1.0)); }
                }
            }

            fn inView(p: vec4f, margin: f32, slack: f32) -> bool {
                let c = lp.viewProj * p;
                let lim = c.w * (1.0 + margin) + slack;
                return c.w > -slack && abs(c.x) <= lim && abs(c.y) <= lim;
            }

            const OUTLINE_NORMAL_THRESH: f32 = 0.7;
            const OUTLINE_DARKEN: f32 = 1.0;
            const OUTLINE_HIGHLIGHT: f32 = 1.0;
            const BANDS: f32 = 32.0;

            fn detectEdge(coord: vec2u, layer: u32, size: u32, centerRadial: f32, viewDir: vec3<f32>) -> i32 {
                let x = coord.x;
                let y = coord.y;
                let centerEid = textureLoad(probeEidTex, coord, layer, 0).r;
                let centerNormal = decodeNormal(textureLoad(cubeNormalTex, vec2i(coord), layer, 0).rg);

                let offsets = array<vec2<i32>, 4>(vec2(1, 0), vec2(-1, 0), vec2(0, 1), vec2(0, -1));

                for (var i = 0u; i < 4u; i++) {
                    let nx = i32(x) + offsets[i].x;
                    let ny = i32(y) + offsets[i].y;
                    if (nx < 0 || ny < 0 || nx >= i32(size) || ny >= i32(size)) { continue; }
                    let nc = vec2u(u32(nx), u32(ny));
                    let nEid = textureLoad(probeEidTex, nc, layer, 0).r;
                    if (nEid != 0u && centerEid != 0u && nEid != centerEid) {
                        let nRadial = textureLoad(cubeRadialTex, vec2i(nc), layer, 0).r;
                        if (centerRadial <= nRadial) { return 1; }
                        continue;
                    }
                    let nNormal = decodeNormal(textureLoad(cubeNormalTex, vec2i(nc), layer, 0).rg);
                    if (dot(centerNormal, nNormal) < OUTLINE_NORMAL_THRESH) {
                        if (dot(centerNormal, viewDir) > dot(nNormal, viewDir)) { return 2; }
                        return 1;
                    }
                }
                return 0;
            }

            @compute @workgroup_size(8, 8, 1)
            fn main(@builtin(global_invocation_id) id: vec3u) {
                let size = textureDimensions(cubeRadialTex).x; let gid = vec3u(id.xy, id.z + part.x);
                if (gid.x >= size || gid.y >= size) { return; }

                let probeIdx = gid.z / 6u;
                let face = gid.z % 6u;

                if ((lp.activeProbes & (1u << probeIdx)) == 0u) { return; }

                var origin: vec3f;
                var faceMask: u32;
                switch (probeIdx) {
                    case 0u: { origin = lp.origin0; faceMask = lp.faceMask0; }
                    case 1u: { origin = lp.origin1; faceMask = lp.faceMask1; }
                    default: { origin = lp.origin2; faceMask = lp.faceMask2; }
                }
                if ((faceMask & (1u << face)) == 0u) { return; }

                let coords = vec2i(gid.xy);
                let radial = textureLoad(cubeRadialTex, coords, gid.z, 0).r;
                let dir = faceUVtoDir(face, (f32(gid.x) + 0.5) / f32(size), (f32(gid.y) + 0.5) / f32(size));

                let isEye = probeIdx == 0u; let isSky = radial >= 0.999;
                let absDir = abs(dir); let maxComp = max(absDir.x, max(absDir.y, absDir.z));
                let chebyshev = radial * (lp.far0 - lp.near0) + lp.near0;
                let worldPos = origin + dir * (chebyshev / maxComp);
                let margin = select(${GRID_MARGIN}, ${EYE_MARGIN}, isEye); let slack = select(select(${GRID_SLACK}, ${EYE_SLACK}, isEye), 0.0, isSky);
                if (!inView(select(vec4f(worldPos, 1.0), vec4f(dir, 0.0), isSky), margin, slack)) { textureStore(cubeLitTex, id.xy, id.z, vec4f(0.0)); return; }
                let eid = textureLoad(probeEidTex, coords, gid.z, 0).r;
                if (isEye && eid < 0x10000u) { // already lit in the standing probe?
                    let go = select(lp.origin2, lp.origin1, lp.grid == 1u); let q = select(worldPos - go, dir, isSky); let g = dirToFaceUV(q, size); let l = lp.grid * 6u + g.z; let gr = textureLoad(cubeRadialTex, vec2i(g.xy), l, 0).r; let a = max(abs(q.x), max(abs(q.y), abs(q.z)));
                    let same = select(gr < 0.999 && abs(gr * (lp.far0 - lp.near0) + lp.near0 - a) < 0.03 + a * 0.012 && textureLoad(probeEidTex, vec2i(g.xy), l, 0).r == eid, gr >= 0.999, isSky);
                    if (same) { let c = textureLoad(litRead, vec2i(g.xy), l - 6u, 0); if (c.a > 0.0) { textureStore(cubeLitTex, id.xy, id.z, c); return; } }
                }
                var L: Lit; L.color = vec3f(0.0); L.dir = dir; L.sky = 1.0; L.tint = vec3f(1.0);
                if (!isSky) {
                    let albedo = textureLoad(cubeAlbedoTex, coords, gid.z, 0).rgb;
                    let normalSample = textureLoad(cubeNormalTex, coords, gid.z, 0);
                    L = campusLight(worldPos, decodeNormal(normalSample.rg), albedo, normalSample.a, u32(normalSample.b * 255.0 + 0.5), normalize(worldPos - lp.origin0), chebyshev);
                }
                var color = L.color;
                if (L.sky > 0.0) { color += sampleSky(L.dir) * L.sky; }

                if (probeIdx >= 1u && !isSky) {
                    let viewDir = normalize(origin - worldPos);
                    let edge = detectEdge(gid.xy, gid.z, size, radial, viewDir);
                    if (edge != 0) {
                        var lab = toOKLab(color);
                        lab.x = clamp(lab.x + select(OUTLINE_HIGHLIGHT, -OUTLINE_DARKEN, edge == 1) / BANDS, 0.0, 1.0);
                        color = max(fromOKLab(lab), vec3(0.0));
                    }
                }
                var posterized = posterize(color); if (isSky) { posterized = skyVeil(posterized, dir); }
                textureStore(cubeLitTex, id.xy, id.z, vec4f(posterized, 1.0));
            }
        `,
    });

    const lightingBindGroupLayout = device.createBindGroupLayout({
        entries: [
            {
                binding: 0,
                visibility: GPUShaderStage.COMPUTE,
                texture: { sampleType: "float", viewDimension: "2d-array" },
            },
            {
                binding: 1,
                visibility: GPUShaderStage.COMPUTE,
                texture: { sampleType: "float", viewDimension: "2d-array" },
            },
            {
                binding: 2,
                visibility: GPUShaderStage.COMPUTE,
                texture: { sampleType: "unfilterable-float", viewDimension: "2d-array" },
            },
            {
                binding: 3,
                visibility: GPUShaderStage.COMPUTE,
                storageTexture: {
                    access: "write-only",
                    format: "rgba8unorm",
                    viewDimension: "2d-array",
                },
            },
            { binding: 4, visibility: GPUShaderStage.COMPUTE, buffer: { type: "uniform" } },
            { binding: 5, visibility: GPUShaderStage.COMPUTE, buffer: { type: "uniform" } },
            {
                binding: 6,
                visibility: GPUShaderStage.COMPUTE,
                buffer: { type: "read-only-storage" },
            },
            {
                binding: 7,
                visibility: GPUShaderStage.COMPUTE,
                buffer: { type: "read-only-storage" },
            },
            {
                binding: 8,
                visibility: GPUShaderStage.COMPUTE,
                buffer: { type: "read-only-storage" },
            },
            { binding: 9, visibility: GPUShaderStage.COMPUTE, buffer: { type: "uniform" } },
            { binding: 10, visibility: GPUShaderStage.COMPUTE, buffer: { type: "uniform" } },
            {
                binding: 11,
                visibility: GPUShaderStage.COMPUTE,
                texture: { sampleType: "uint", viewDimension: "2d-array" },
            },
            { binding: 12, visibility: GPUShaderStage.COMPUTE, buffer: { type: "uniform" } },
            { binding: 13, visibility: GPUShaderStage.COMPUTE, buffer: { type: "read-only-storage" } },
            { binding: 14, visibility: GPUShaderStage.COMPUTE, buffer: { type: "read-only-storage" } },
            { binding: 15, visibility: GPUShaderStage.COMPUTE, buffer: { type: "uniform" } },
            { binding: 16, visibility: GPUShaderStage.COMPUTE, texture: { sampleType: "float", viewDimension: "2d-array" } },
            { binding: 17, visibility: GPUShaderStage.COMPUTE, buffer: { type: "uniform" } }, { binding: 18, visibility: GPUShaderStage.COMPUTE, texture: { sampleType: "float" } }, { binding: 19, visibility: GPUShaderStage.COMPUTE, sampler: { type: "filtering" } },
        ],
    });

    const lightingPipeline = device.createComputePipelineAsync({
        layout: device.createPipelineLayout({ bindGroupLayouts: [lightingBindGroupLayout] }),
        compute: { module: lightingShader },
    });

    // --- Cull compute ---

    const cullShader = device.createShaderModule({
        code: /* wgsl */ `
            ${PROBE_PARAMS_WGSL}

            @group(0) @binding(0) var probeRadial: texture_2d_array<f32>;
            @group(0) @binding(1) var<storage, read_write> vis: array<u32>;
            @group(0) @binding(2) var<storage, read_write> indirectArgs: array<atomic<u32>>;
            @group(0) @binding(3) var<uniform> params: ProbeParams;
            @group(0) @binding(4) var probeLit: texture_2d_array<f32>;


            @compute @workgroup_size(64)
            fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
                let texelIdx = gid.x;
                let slot = gid.y;
                let PROBE_SIZE_C = textureDimensions(probeRadial).x; let FACE_TEXELS = PROBE_SIZE_C * PROBE_SIZE_C;
                if (texelIdx >= FACE_TEXELS) { return; }

                let probeIdx = slot / 6u;
                let face = slot % 6u;

                let eyeMask = u32(params.masks.x);
                let gridMask = u32(params.masks.y);
                let prevMask = u32(params.masks.z);
                var mask = gridMask;
                if (probeIdx == ${PROBE_EYE}u) { mask = eyeMask; }
                else if (probeIdx == 2u) { mask = prevMask; }
                if ((mask & (1u << face)) == 0u) { return; }

                let px = texelIdx % PROBE_SIZE_C;
                let py = texelIdx / PROBE_SIZE_C;
                let radial = textureLoad(probeRadial, vec2<u32>(px, py), slot, 0).r;
                if (radial >= 0.999) { return; }
                if (textureLoad(probeLit, vec2<u32>(px, py), slot, 0).a == 0.0) { return; }

                let idx = atomicAdd(&indirectArgs[1u], 1u);
                vis[idx] = slot * FACE_TEXELS + texelIdx;
            }
        `,
    });

    const cullBindGroupLayout = device.createBindGroupLayout({
        entries: [
            {
                binding: 0,
                visibility: GPUShaderStage.COMPUTE,
                texture: { sampleType: "unfilterable-float", viewDimension: "2d-array" },
            },
            { binding: 1, visibility: GPUShaderStage.COMPUTE, buffer: { type: "storage" } },
            { binding: 2, visibility: GPUShaderStage.COMPUTE, buffer: { type: "storage" } },
            { binding: 3, visibility: GPUShaderStage.COMPUTE, buffer: { type: "uniform" } },
            {
                binding: 4,
                visibility: GPUShaderStage.COMPUTE,
                texture: { sampleType: "float", viewDimension: "2d-array" },
            },
        ],
    });

    const cullPipeline = device.createComputePipelineAsync({
        layout: device.createPipelineLayout({ bindGroupLayouts: [cullBindGroupLayout] }),
        compute: { module: cullShader },
    });

    // --- Edge mask compute ---

    const edgeMaskShader = device.createShaderModule({
        code: /* wgsl */ `
            @group(0) @binding(0) var probeRadialTex: texture_2d_array<f32>;
            @group(0) @binding(1) var<storage, read_write> edgeMasks: array<u32>;

            ${LIGHTING_PARAMS_WGSL}
            @group(0) @binding(2) var<uniform> lp: LightingParams;

            const THRESHOLD: f32 = 0.002;

            @compute @workgroup_size(8, 8, 1)
            fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
                let px = gid.x;
                let py = gid.y;
                let layer = gid.z;
                let SIZE = textureDimensions(probeRadialTex).x; let FACE_TEXELS = SIZE * SIZE;
                if (px >= SIZE || py >= SIZE) { return; }

                let probeIdx = layer / 6u;
                if ((lp.fresh & (1u << layer)) == 0u) { return; }

                let radial = textureLoad(probeRadialTex, vec2<u32>(px, py), layer, 0).r;
                if (radial >= 0.999) {
                    edgeMasks[layer * FACE_TEXELS + py * SIZE + px] = 0u;
                    return;
                }

                var mask = 15u;

                if (px > 0u) {
                    let n = textureLoad(probeRadialTex, vec2<u32>(px - 1u, py), layer, 0).r;
                    if (n >= 0.999 || abs(radial - n) / max(radial, n) >= THRESHOLD) {
                        mask &= ~1u;
                    }
                }
                if (px < SIZE - 1u) {
                    let n = textureLoad(probeRadialTex, vec2<u32>(px + 1u, py), layer, 0).r;
                    if (n >= 0.999 || abs(radial - n) / max(radial, n) >= THRESHOLD) {
                        mask &= ~2u;
                    }
                }
                if (py > 0u) {
                    let n = textureLoad(probeRadialTex, vec2<u32>(px, py - 1u), layer, 0).r;
                    if (n >= 0.999 || abs(radial - n) / max(radial, n) >= THRESHOLD) {
                        mask &= ~4u;
                    }
                }
                if (py < SIZE - 1u) {
                    let n = textureLoad(probeRadialTex, vec2<u32>(px, py + 1u), layer, 0).r;
                    if (n >= 0.999 || abs(radial - n) / max(radial, n) >= THRESHOLD) {
                        mask &= ~8u;
                    }
                }

                edgeMasks[layer * FACE_TEXELS + py * SIZE + px] = mask;
            }
        `,
    });

    const edgeMaskBindGroupLayout = device.createBindGroupLayout({
        entries: [
            {
                binding: 0,
                visibility: GPUShaderStage.COMPUTE,
                texture: { sampleType: "unfilterable-float", viewDimension: "2d-array" },
            },
            { binding: 1, visibility: GPUShaderStage.COMPUTE, buffer: { type: "storage" } },
            { binding: 2, visibility: GPUShaderStage.COMPUTE, buffer: { type: "uniform" } },
        ],
    });

    const edgeMaskPipeline = device.createComputePipelineAsync({
        layout: device.createPipelineLayout({ bindGroupLayouts: [edgeMaskBindGroupLayout] }),
        compute: { module: edgeMaskShader },
    });

    // --- Display (background + splat) with shared bind group layout ---

    const DIR_TO_FACE_UV_FLOAT_WGSL = /* wgsl */ `
fn dirToFaceUVf(dir: vec3f) -> vec3f {
    let absDir = abs(dir);
    var face: f32;
    var u: f32;
    var v: f32;
    if (absDir.x >= absDir.y && absDir.x >= absDir.z) {
        if (dir.x > 0.0) {
            face = 0.0; u = -dir.z / absDir.x; v = -dir.y / absDir.x;
        } else {
            face = 1.0; u = dir.z / absDir.x; v = -dir.y / absDir.x;
        }
    } else if (absDir.y >= absDir.x && absDir.y >= absDir.z) {
        if (dir.y > 0.0) {
            face = 2.0; u = dir.x / absDir.y; v = dir.z / absDir.y;
        } else {
            face = 3.0; u = dir.x / absDir.y; v = -dir.z / absDir.y;
        }
    } else {
        if (dir.z > 0.0) {
            face = 4.0; u = dir.x / absDir.z; v = -dir.y / absDir.z;
        } else {
            face = 5.0; u = -dir.x / absDir.z; v = -dir.y / absDir.z;
        }
    }
    return vec3f(face, u * 0.5 + 0.5, v * 0.5 + 0.5);
}`;

    const V = GPUShaderStage.VERTEX;
    const F = GPUShaderStage.FRAGMENT;

    const splatBindGroupLayout = device.createBindGroupLayout({
        entries: [
            { binding: 0, visibility: V | F, buffer: { type: "uniform" } },
            {
                binding: 1,
                visibility: F,
                texture: { sampleType: "float", viewDimension: "2d-array" },
            },
            {
                binding: 2,
                visibility: V | F,
                texture: { sampleType: "unfilterable-float", viewDimension: "2d-array" },
            },
            {
                binding: 3,
                visibility: V,
                texture: { sampleType: "uint", viewDimension: "2d-array" },
            },
            { binding: 4, visibility: V | F, buffer: { type: "uniform" } },
            { binding: 5, visibility: F, buffer: { type: "uniform" } },
            { binding: 6, visibility: V, buffer: { type: "read-only-storage" } },
            { binding: 7, visibility: V | F, buffer: { type: "uniform" } },
            { binding: 8, visibility: V, buffer: { type: "read-only-storage" } },
        ],
    });

    const splatPipelineLayout = device.createPipelineLayout({
        bindGroupLayouts: [splatBindGroupLayout],
    });

    const splatShader = device.createShaderModule({
        code: /* wgsl */ `
            ${PROBE_PARAMS_WGSL}

            struct SplatScene {
                viewProj: mat4x4f,
                cameraPos: vec3f,
                _pad: f32,
            }

            @group(0) @binding(0) var<uniform> splatScene: SplatScene;
            @group(0) @binding(1) var probeLitTex: texture_2d_array<f32>;
            @group(0) @binding(2) var probeRadialTex: texture_2d_array<f32>;
            @group(0) @binding(3) var probeEidTex: texture_2d_array<u32>;
            @group(0) @binding(4) var<uniform> params: ProbeParams;

            ${SKY_STRUCT_WGSL}
            @group(0) @binding(5) var<uniform> sky: Sky;

            @group(0) @binding(6) var<storage, read> splatVisibility: array<u32>;

            ${SKY_SCENE_STRUCT_WGSL}
            @group(0) @binding(7) var<uniform> scene: SkyScene;

            @group(0) @binding(8) var<storage, read> edgeMasks: array<u32>;

            ${HAZE_WGSL}
            ${COMPUTE_SKY_DIR_WGSL}
            ${OKLAB_WGSL}
            ${NOISE_WGSL}
            ${STARS_WGSL}
            ${MOON_WGSL}
            ${CLOUDS_WGSL}
            ${SAMPLE_SKY_WGSL}

            ${DIR_TO_FACE_UV_UINT_WGSL}
            ${DIR_TO_FACE_UV_FLOAT_WGSL}

            const EXPANSION: f32 = ${EXPANSION};
            const NEAR: f32 = ${NEAR};

            fn texelDir(face: u32, u: f32, v: f32) -> vec3<f32> {
                let sc = 2.0 * u - 1.0;
                let tc = 2.0 * v - 1.0;
                switch (face) {
                    case 0u: { return vec3(1.0, -tc, -sc); }
                    case 1u: { return vec3(-1.0, -tc, sc); }
                    case 2u: { return vec3(sc, 1.0, tc); }
                    case 3u: { return vec3(sc, -1.0, -tc); }
                    case 4u: { return vec3(sc, -tc, 1.0); }
                    default: { return vec3(-sc, -tc, -1.0); }
                }
            }

            fn bayer4(pos: vec2<u32>) -> f32 {
                let x = pos.x % 4u;
                let y = pos.y % 4u;
                let bayer = array<f32, 16>(
                     0.0/16.0,  8.0/16.0,  2.0/16.0, 10.0/16.0,
                    12.0/16.0,  4.0/16.0, 14.0/16.0,  6.0/16.0,
                     3.0/16.0, 11.0/16.0,  1.0/16.0,  9.0/16.0,
                    15.0/16.0,  7.0/16.0, 13.0/16.0,  5.0/16.0,
                );
                return bayer[y * 4u + x];
            }

            // --- Splat vertex/fragment ---

            struct SplatVsOut {
                @builtin(position) position: vec4<f32>,
                @location(0) @interpolate(flat) texelXY: u32,
                @location(1) @interpolate(flat) texelInfo: u32,
                @location(2) @interpolate(flat) hazePos: vec3<f32>,
            }

            @vertex
            fn vs(@builtin(instance_index) iid: u32, @builtin(vertex_index) vid: u32) -> SplatVsOut {
                let size = textureDimensions(probeRadialTex).x;
                let faceTexels = size * size;

                let entry = splatVisibility[iid];
                let slot = entry / faceTexels;
                let texelIdx = entry % faceTexels;
                let probeIdx = slot / 6u;
                let face = slot % 6u;
                let layer = slot;
                let px = texelIdx % size;
                let py = texelIdx / size;
                let isPrev = f32(probeIdx) == params.state.z;

                let radial = textureLoad(probeRadialTex, vec2<u32>(px, py), layer, 0).r;

                var output: SplatVsOut;
                output.texelXY = 0u;
                output.texelInfo = 0u;
                output.hazePos = vec3(0.0);

                let near = params.ranges[probeIdx].x;
                let far = params.ranges[probeIdx].y;
                let chebyshev = near + radial * (far - near);
                let origin = params.origins[probeIdx].xyz;

                let sizeF = f32(size);
                let halfTexel = 0.5 / sizeF;
                let expansion = EXPANSION / sizeF;
                let hs = max(halfTexel + expansion, 0.0);

                let centerU = (f32(px) + 0.5) / sizeF;
                let centerV = (f32(py) + 0.5) / sizeF;

                let centerDir = texelDir(face, centerU, centerV);
                let cMC = max(abs(centerDir.x), max(abs(centerDir.y), abs(centerDir.z)));
                let centerPos = origin + centerDir * (chebyshev / cMC);

                var faceNormal: vec3<f32>;
                switch (face) {
                    case 0u: { faceNormal = vec3(1.0, 0.0, 0.0); }
                    case 1u: { faceNormal = vec3(-1.0, 0.0, 0.0); }
                    case 2u: { faceNormal = vec3(0.0, 1.0, 0.0); }
                    case 3u: { faceNormal = vec3(0.0, -1.0, 0.0); }
                    case 4u: { faceNormal = vec3(0.0, 0.0, 1.0); }
                    default: { faceNormal = vec3(0.0, 0.0, -1.0); }
                }
                let viewDir = normalize(centerPos - splatScene.cameraPos);
                let cosTheta = max(abs(dot(viewDir, faceNormal)), 0.14);
                let tanTheta = sqrt(1.0 - cosTheta * cosTheta) / cosTheta;
                let hsEdge = halfTexel * 1.15 + 0.0005 * tanTheta;

                let maskIdx = layer * faceTexels + py * size + px;
                let emask = edgeMasks[maskIdx];
                let hsL = select(hs, hsEdge, (emask & 1u) != 0u);
                let hsR = select(hs, hsEdge, (emask & 2u) != 0u);
                let hsB = select(hs, hsEdge, (emask & 4u) != 0u);
                let hsT = select(hs, hsEdge, (emask & 8u) != 0u);

                let u0 = centerU - hsL;
                let v0 = centerV - hsB;
                let u1 = centerU + hsR;
                let v1 = centerV + hsT;

                var cu: f32;
                var cv: f32;
                switch (vid) {
                    case 0u, 3u: { cu = u0; cv = v0; }
                    case 1u:     { cu = u1; cv = v0; }
                    case 2u, 4u: { cu = u1; cv = v1; }
                    default:     { cu = u0; cv = v1; }
                }

                let rawDir = texelDir(face, cu, cv);
                let maxComp = max(abs(rawDir.x), max(abs(rawDir.y), abs(rawDir.z)));
                let worldPos = origin + rawDir * (chebyshev / maxComp);

                output.position = splatScene.viewProj * vec4(worldPos, 1.0);
                let tid = face * faceTexels + py * size + px;
                let h = (tid * 2654435761u) >> 24u;
                output.position.z += f32(h) * 1e-9 * output.position.w;
                if (probeIdx == ${PROBE_EYE}u) {
                    if (textureLoad(probeEidTex, vec2<u32>(px, py), layer, 0).r < 0x10000u) { output.position.z += 0.001 * output.position.w; }
                }

                if (isPrev) {
                    let eyeOrigin = params.origins[0u].xyz;
                    let toTexel = centerPos - eyeOrigin;
                    let eyeFUV = dirToFaceUV(toTexel, size);
                    let eyeFace = eyeFUV.z;
                    let eyeMask = u32(params.masks.x);
                    if ((eyeMask & (1u << eyeFace)) != 0u) {
                        let prevEid = textureLoad(probeEidTex, vec2<u32>(px, py), layer, 0).r;
                        let eyeEid = textureLoad(probeEidTex, vec2<u32>(eyeFUV.xy), eyeFace, 0).r;
                        if (prevEid != eyeEid) {
                            output.position = vec4(0.0, 0.0, 0.0, 0.0);
                            return output;
                        }
                    }
                }
                output.position.z = min(output.position.z, output.position.w * 0.999999);

                output.texelXY = px | (py << 16u);
                output.texelInfo = layer | (face << 8u) | (probeIdx << 16u);
                output.hazePos = centerPos;

                return output;
            }

            @fragment
            fn fs(input: SplatVsOut) -> @location(0) vec4<f32> {
                let px = input.texelXY & 0xFFFFu;
                let py = input.texelXY >> 16u;
                let layer = input.texelInfo & 0xFFu;
                let probeIdx = (input.texelInfo >> 16u) & 0xFFu;

                let fadeT = params.state.y;
                let isPrev = f32(probeIdx) == params.state.z;

                var litColor = textureLoad(probeLitTex, vec2<u32>(px, py), layer, 0);

                let hazeDist = length(input.hazePos - splatScene.cameraPos);
                litColor = vec4(applyHaze(litColor.rgb, hazeDist), litColor.a);

                var color = litColor.rgb;
                let isEye = probeIdx == ${PROBE_EYE}u;
                var alpha = 1.0;
                if (!isEye) {
                    if (isPrev) {
                        alpha = fadeT;
                    } else if (fadeT > 0.0 && fadeT < 1.0) {
                        alpha = -fadeT;
                    }
                }

                if (alpha < 0.0) {
                    let threshold = bayer4(vec2<u32>(input.position.xy));
                    if (threshold >= -alpha) { discard; }
                } else if (alpha < 1.0) {
                    let threshold = bayer4(vec2<u32>(input.position.xy));
                    if (threshold < alpha) { discard; }
                }

                return vec4(color, 1.0);
            }

            // --- Background vertex/fragment ---

            struct SkyVsOut {
                @builtin(position) position: vec4<f32>,
            }

            @vertex
            fn skyVs(@builtin(vertex_index) vid: u32) -> SkyVsOut {
                var pos = array<vec2<f32>, 3>(
                    vec2(-1.0, -1.0),
                    vec2(3.0, -1.0),
                    vec2(-1.0, 3.0),
                );
                var output: SkyVsOut;
                output.position = vec4(pos[vid], 1.0, 1.0);
                return output;
            }

            @fragment
            fn skyFs(input: SkyVsOut) -> @location(0) vec4<f32> {
                let screenX = input.position.x / scene.viewport.x;
                let screenY = input.position.y / scene.viewport.y;
                let dir = computeSkyDir(screenX, screenY);

                let size = textureDimensions(probeRadialTex).x;
                let fuv = dirToFaceUVf(dir);
                let face = u32(fuv.x);
                let fSize = f32(size);
                let fpx = clamp(u32(fuv.y * fSize), 0u, size - 1u);
                let fpy = clamp(u32(fuv.z * fSize), 0u, size - 1u);

                let radial = textureLoad(probeRadialTex, vec2<u32>(fpx, fpy), face, 0).r;
                let isSky = radial >= 0.999;

                if (isSky) {
                    let color = textureLoad(probeLitTex, vec2<u32>(fpx, fpy), face, 0).rgb;
                    return vec4(color, 1.0);
                }

                let litColor = textureLoad(probeLitTex, vec2<u32>(fpx, fpy), face, 0).rgb;
                let chebyshev = radial * (params.ranges[0].y - NEAR) + NEAR;
                let normDir = normalize(dir);
                let maxC = max(abs(normDir.x), max(abs(normDir.y), abs(normDir.z)));
                let hazeDist = chebyshev / maxC;
                return vec4(applyHaze(litColor, hazeDist), 1.0);
            }
        `,
    });

    const splatDepthStencil: GPUDepthStencilState = {
        format: "depth32float",
        depthWriteEnabled: true,
        depthCompare: "less-equal",
    };

    const splatPipeline = device.createRenderPipelineAsync({
        layout: splatPipelineLayout,
        vertex: { module: splatShader, entryPoint: "vs" },
        fragment: {
            module: splatShader,
            entryPoint: "fs",
            targets: [{ format: "rgba8unorm" }],
        },
        depthStencil: splatDepthStencil,
        primitive: { topology: "triangle-list", cullMode: "none" },
    });

    const backgroundPipeline = device.createRenderPipelineAsync({
        layout: splatPipelineLayout,
        vertex: { module: splatShader, entryPoint: "skyVs" },
        fragment: {
            module: splatShader,
            entryPoint: "skyFs",
            targets: [{ format: "rgba8unorm" }],
        },
        depthStencil: splatDepthStencil,
        primitive: { topology: "triangle-list", cullMode: "none" },
    });
    const names = ["personPipeline", "planePipeline", "shellPipeline", "solidPipeline", "treePipeline", "moverPipeline", "lightingPipeline", "cullPipeline", "edgeMaskPipeline", "splatPipeline", "backgroundPipeline"], all = await Promise.all([personPipeline, planePipeline, shellPipeline, solidPipeline, treePipeline, moverPipeline, lightingPipeline, cullPipeline, edgeMaskPipeline, splatPipeline, backgroundPipeline]);
    return { bonesLayout, gbufferLayout, worldLayout, lightingBindGroupLayout, cullBindGroupLayout, edgeMaskBindGroupLayout, splatBindGroupLayout, ...Object.fromEntries(names.map((n, i) => [n, all[i]])) };
}

export function createSplat(config: any): SplatEncoder {
    const { bonesLayout, personPipeline, gbufferLayout, worldLayout, lightingBindGroupLayout, cullBindGroupLayout, edgeMaskBindGroupLayout, splatBindGroupLayout, planePipeline, shellPipeline, solidPipeline, treePipeline, moverPipeline, lightingPipeline, cullPipeline, edgeMaskPipeline, splatPipeline, backgroundPipeline } = config.pipes;
    const { device, world } = config;
    const PROBE_SIZE: number = config.probe;
    const FACE_TEXELS = PROBE_SIZE * PROBE_SIZE;

    // 18-layer textures (eye=0-5, grid=6-11, prev=12-17)
    const probeAlbedo = device.createTexture({
        size: [PROBE_SIZE, PROBE_SIZE, PROBE_LAYERS],
        format: "rgba8unorm",
        usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING,
        dimension: "2d",
    });
    const probeNormal = device.createTexture({
        size: [PROBE_SIZE, PROBE_SIZE, PROBE_LAYERS],
        format: "rgba8unorm",
        usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING,
        dimension: "2d",
    });
    const probeRadial = device.createTexture({
        size: [PROBE_SIZE, PROBE_SIZE, PROBE_LAYERS],
        format: "r32float",
        usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING,
        dimension: "2d",
    });
    const probeEid = device.createTexture({
        size: [PROBE_SIZE, PROBE_SIZE, PROBE_LAYERS],
        format: "r32uint",
        usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING,
        dimension: "2d",
    });
    const probeDepth = device.createTexture({
        size: [PROBE_SIZE, PROBE_SIZE, PROBE_LAYERS],
        format: "depth32float",
        usage: GPUTextureUsage.RENDER_ATTACHMENT,
        dimension: "2d",
    });
    const probeLit = device.createTexture({
        size: [PROBE_SIZE, PROBE_SIZE, PROBE_LAYERS],
        format: "rgba8unorm",
        usage: GPUTextureUsage.STORAGE_BINDING | GPUTextureUsage.TEXTURE_BINDING,
        dimension: "2d",
    });

    const faceViews = {
        albedo: Array.from({ length: PROBE_LAYERS }, (_, i) =>
            probeAlbedo.createView({ dimension: "2d", baseArrayLayer: i, arrayLayerCount: 1 }),
        ),
        normal: Array.from({ length: PROBE_LAYERS }, (_, i) =>
            probeNormal.createView({ dimension: "2d", baseArrayLayer: i, arrayLayerCount: 1 }),
        ),
        radial: Array.from({ length: PROBE_LAYERS }, (_, i) =>
            probeRadial.createView({ dimension: "2d", baseArrayLayer: i, arrayLayerCount: 1 }),
        ),
        eid: Array.from({ length: PROBE_LAYERS }, (_, i) =>
            probeEid.createView({ dimension: "2d", baseArrayLayer: i, arrayLayerCount: 1 }),
        ),
        depth: Array.from({ length: PROBE_LAYERS }, (_, i) =>
            probeDepth.createView({ dimension: "2d", baseArrayLayer: i, arrayLayerCount: 1 }),
        ),
    };

    const arrayViews = {
        albedo: probeAlbedo.createView({ dimension: "2d-array" }),
        normal: probeNormal.createView({ dimension: "2d-array" }),
        radial: probeRadial.createView({ dimension: "2d-array" }),
        eid: probeEid.createView({ dimension: "2d-array" }),
        lit: probeLit.createView({ dimension: "2d-array" }),
    };

    const faceUniformBuffers = Array.from({ length: PROBE_LAYERS }, () =>
        device.createBuffer({ size: 96, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST }),
    );

    const probeParamsBuffer = device.createBuffer({
        size: 128,
        usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
    });

    const indirectArgsBuffer = device.createBuffer({
        size: 16,
        usage: GPUBufferUsage.INDIRECT | GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST,
    });

    const visibilityBuffer = device.createBuffer({
        size: PROBE_LAYERS * FACE_TEXELS * 4,
        usage: GPUBufferUsage.STORAGE,
    });

    const splatSceneBuffer = device.createBuffer({
        size: 80,
        usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
    });

    const edgeMaskBuffer = device.createBuffer({
        size: FACE_TEXELS * PROBE_LAYERS * 4,
        usage: GPUBufferUsage.STORAGE,
    });
    const worldBindGroup = device.createBindGroup({
        layout: worldLayout,
        entries: [
            { binding: 0, resource: { buffer: config.worldBuffer } },
            { binding: 1, resource: config.classView },
            { binding: 2, resource: config.canopyView },
            { binding: 3, resource: { buffer: config.treeBuffer } },
            { binding: 4, resource: config.signView },
        ],
    });

    const faceBindGroups = faceUniformBuffers.map((buf) =>
        device.createBindGroup({
            layout: gbufferLayout,
            entries: [{ binding: 0, resource: { buffer: buf } }],
        }),
    );

    // --- Lighting compute (18 layers) ---

    const lightingParamsBuffer = device.createBuffer({
        size: 192,
        usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
    });

    const litEye = probeLit.createView({ dimension: "2d-array", baseArrayLayer: 0, arrayLayerCount: 6 }), litGrid = probeLit.createView({ dimension: "2d-array", baseArrayLayer: 6, arrayLayerCount: 12 });
    const partBuffers = [0, 6].map((v) => { const b = device.createBuffer({ size: 16, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST }); device.queue.writeBuffer(b, 0, new Uint32Array([v, 0, 0, 0])); return b; });
    const lightingGroup = (k: number) => device.createBindGroup({
        layout: lightingBindGroupLayout,
        entries: [
            { binding: 0, resource: arrayViews.albedo },
            { binding: 1, resource: arrayViews.normal },
            { binding: 2, resource: arrayViews.radial },
            { binding: 3, resource: k ? litGrid : litEye },
            { binding: 4, resource: { buffer: lightingParamsBuffer } },
            { binding: 5, resource: { buffer: config.lightBuffer } },
            { binding: 6, resource: { buffer: config.nodeBuffer } },
            { binding: 7, resource: { buffer: config.triBuffer } },
            { binding: 8, resource: { buffer: config.triIdBuffer } },
            { binding: 9, resource: { buffer: config.skyBuffer } },
            { binding: 10, resource: { buffer: config.sceneBuffer } },
            { binding: 11, resource: arrayViews.eid },
            { binding: 12, resource: { buffer: config.worldBuffer } },
            { binding: 13, resource: { buffer: config.treeBuffer } },
            { binding: 14, resource: { buffer: config.clumpBuffer } },
            { binding: 15, resource: { buffer: config.folkBuffer } },
        ].concat([{ binding: 16, resource: k ? litEye : litGrid }, { binding: 17, resource: { buffer: partBuffers[k] } }, { binding: 18, resource: config.clouds.view }, { binding: 19, resource: config.clouds.sampler }] as any),
    });
    const lightEye = lightingGroup(0), lightGrid = lightingGroup(1);

    const cullBindGroup = device.createBindGroup({
        layout: cullBindGroupLayout,
        entries: [
            { binding: 0, resource: arrayViews.radial },
            { binding: 1, resource: { buffer: visibilityBuffer } },
            { binding: 2, resource: { buffer: indirectArgsBuffer } },
            { binding: 3, resource: { buffer: probeParamsBuffer } },
            { binding: 4, resource: arrayViews.lit },
        ],
    });

    const edgeMaskBindGroup = device.createBindGroup({
        layout: edgeMaskBindGroupLayout,
        entries: [
            { binding: 0, resource: arrayViews.radial },
            { binding: 1, resource: { buffer: edgeMaskBuffer } },
            { binding: 2, resource: { buffer: lightingParamsBuffer } },
        ],
    });

    const displayBindGroup = device.createBindGroup({
        layout: splatBindGroupLayout,
        entries: [
            { binding: 0, resource: { buffer: splatSceneBuffer } },
            { binding: 1, resource: arrayViews.lit },
            { binding: 2, resource: arrayViews.radial },
            { binding: 3, resource: arrayViews.eid },
            { binding: 4, resource: { buffer: probeParamsBuffer } },
            { binding: 5, resource: { buffer: config.skyBuffer } },
            { binding: 6, resource: { buffer: visibilityBuffer } },
            { binding: 7, resource: { buffer: config.sceneBuffer } },
            { binding: 8, resource: { buffer: edgeMaskBuffer } },
        ],
    });

    let FAR = 1500;
    let proj = cubePerspective(NEAR, FAR);
    const drawn = [0, 0, 0];
    const faceUniformData = new Float32Array(24);
    const ts = createTransitionState();
    const probeData = new Float32Array(32);
    const indirectData = new Uint32Array([6, 0, 0, 0]);
    const lightingParamsData = new Float32Array(48);
    const lightingU32 = new Uint32Array(lightingParamsData.buffer);
    let probeFrame = 0;
    // Faces each probe had in its mask when last lit; a face that entered the mask since is not drawn.
    const litMasks = [0, 0, 0];

    let gridSlot = 1;
    const DETAIL = 110; // metres up to which sills, bands and railings are drawn as real parts

    // Trees of one cube face, sorted by shape and by how fine they are drawn
    const instances = new Uint32Array(world.treeCount * 8), instanceBuffer = device.createBuffer({ size: instances.byteLength, usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST });
    const T: Float32Array = world.trees, NM = 24 * 6, cnt = new Uint32Array(NM), key = new Uint8Array(world.treeCount);
    let bare = false;
    function pickTrees(out: any[], used: number, face: number, ox: number, oy: number, oz: number, far: number): number {
        const ax = face >> 1, sg = face & 1 ? -1 : 1, o0 = config.lod[0], o1 = config.lod[1]; cnt.fill(0); let total = 0;
        for (let i = 0, k = 0; i < world.treeCount; i++, k += 8) {
            key[i] = 255; const h = world.treeH[i], r = Math.max(T[k + 6], h * .5) * 1.25, x = T[k] - ox, y = T[k + 7] + h * .5 - oy, z = T[k + 1] - oz, a = sg * (ax === 0 ? x : ax === 1 ? y : z); if (a < -r || a - r > far) continue; const lim = a + r * 1.5;
            if (ax !== 0 && (x > lim || -x > lim)) continue; if (ax !== 1 && (y > lim || -y > lim)) continue; if (ax !== 2 && (z > lim || -z > lim)) continue;
            const d = Math.max(Math.abs(x), Math.abs(y), Math.abs(z)), l = d < o0 ? 0 : d < o1 ? 1 : 2, m = T[k + 4] * 3 + l + (bare && T[k + 4] < 20 && (T[k + 4] >> 2) !== 3 ? 72 : 0); key[i] = m; cnt[m]++; total++;
        }
        if (used + total > instances.length) return used;
        const pos = new Uint32Array(NM); let q = used; for (let m = 0; m < NM; m++) { pos[m] = q; if (cnt[m]) out.push([m, q, cnt[m]]); q += cnt[m]; }
        for (let i = 0; i < world.treeCount; i++) if (key[i] !== 255) instances[pos[key[i]]++] = i;
        return q;
    }

    return {
        invalidate() { drawn[1] = drawn[2] = 0; },
        encode(encoder, params, colorView, depthView, viewProj) {
            const [cx, cy, cz] = params.cameraPos; bare = params.bare;
            if (params.far !== FAR) { FAR = params.far; proj = cubePerspective(NEAR, FAR); drawn[1] = drawn[2] = 0; }
            if (params.step !== GRID_STEP || params.cut) { GRID_STEP = params.step; ts.origin[0] = NaN; ts.blending = false; ts.fadeT = 0; drawn[1] = drawn[2] = 0; probeFrame = 0; }

            const result = updateTransition(ts, cx, cy, cz, params.time);
            const { crossfading, fadeT } = result;

            if (result.triggered) probeFrame = 0;
            if (result.triggered) { gridSlot = 3 - gridSlot; drawn[gridSlot] = 0; }
            const prevSlot = 3 - gridSlot;
            const even = probeFrame === 0 || probeFrame % 2 === 0 || !crossfading;
            const still = !crossfading && probeFrame > 3 && probeFrame % 2 === 1 && !params.redraw && !params.cut;
            const activeProbes = 1 | (even && !still ? 1 << gridSlot : 0) | (crossfading && (probeFrame === 0 || !even) ? 1 << prevSlot : 0);

            const eyeMask = computeViewFaceMask(viewProj, EYE_MARGIN);
            const gridMask = computeViewFaceMask(viewProj, GRID_MARGIN);
            const prevMask = crossfading ? gridMask : 0;
            const masks = [eyeMask, 0, 0]; masks[gridSlot] = gridMask; masks[prevSlot] = prevMask;

            const origins: [number, number, number][] = [[cx, cy, cz], [0, 0, 0], [0, 0, 0]];
            origins[gridSlot] = [ts.origin[0], ts.origin[1], ts.origin[2]];
            origins[prevSlot] = [ts.prevOrigin[0], ts.prevOrigin[1], ts.prevOrigin[2]];
            if (params.redraw) drawn[1] = drawn[2] = 0;
            drawn[0] = 0;
            let fresh = 0, used = 0; const lists: any[] = new Array(PROBE_LAYERS);

            // Upload face uniforms and compute frustum planes for each probe
            const facePlanes: (number[][] | null)[] = new Array(PROBE_LAYERS).fill(null);
            for (let p = 0; p < 3; p++) {
                if (!(activeProbes & (1 << p))) continue;
                const mask = masks[p] & ~drawn[p];

                const [ox, oy, oz] = origins[p];
                const base = p * 6;

                for (let i = 0; i < 6; i++) {
                    if (!(mask & (1 << i))) continue;
                    const { dir, up } = SLICE_TARGETS[i];
                    const view = lookAt(
                        ox,
                        oy,
                        oz,
                        ox + dir[0],
                        oy + dir[1],
                        oz + dir[2],
                        up[0],
                        up[1],
                        up[2],
                    );
                    const vp = multiply(proj, view);
                    facePlanes[base + i] = extractFrustumPlanes(vp); fresh |= 1 << (base + i);
                    used = pickTrees(lists[base + i] = [], used, i, ox, oy, oz, FAR);
                    vp[1] *= -1;
                    vp[5] *= -1;
                    vp[9] *= -1;
                    vp[13] *= -1;
                    faceUniformData.set(vp, 0);
                    faceUniformData[16] = ox;
                    faceUniformData[17] = oy;
                    faceUniformData[18] = oz;
                    faceUniformData[19] = NEAR;
                    faceUniformData[20] = 0;
                    faceUniformData[21] = 0;
                    faceUniformData[22] = 0;
                    faceUniformData[23] = FAR;
                    device.queue.writeBuffer(faceUniformBuffers[base + i], 0, faceUniformData);
                }
            }

            if (used) device.queue.writeBuffer(instanceBuffer, 0, instances, 0, used);

            // G-buffer capture per visible face per probe
            for (let p = 0; p < 3; p++) {
                if (!(activeProbes & (1 << p))) continue;
                const mask = masks[p] & ~drawn[p];

                const base = p * 6;
                for (let i = 0; i < 6; i++) {
                    if (!(mask & (1 << i))) continue;
                    const layer = base + i;
                    const planes = facePlanes[layer]!;

                    const pass = encoder.beginRenderPass({
                        colorAttachments: [
                            {
                                view: faceViews.albedo[layer],
                                clearValue: [0, 0, 0, 0],
                                loadOp: "clear",
                                storeOp: "store",
                            },
                            {
                                view: faceViews.normal[layer],
                                clearValue: [0.5, 0.5, 0, 0],
                                loadOp: "clear",
                                storeOp: "store",
                            },
                            {
                                view: faceViews.radial[layer],
                                clearValue: [1, 0, 0, 0],
                                loadOp: "clear",
                                storeOp: "store",
                            },
                            {
                                view: faceViews.eid[layer],
                                clearValue: [0, 0, 0, 0],
                                loadOp: "clear",
                                storeOp: "store",
                            },
                        ],
                        depthStencilAttachment: {
                            view: faceViews.depth[layer],
                            depthClearValue: 0,
                            depthLoadOp: "clear",
                            depthStoreOp: "discard",
                        },
                    });

                    const [ox, oy, oz] = origins[p];
                    pass.setBindGroup(0, faceBindGroups[layer]); pass.setBindGroup(1, worldBindGroup);
                    pass.setPipeline(solidPipeline); pass.setVertexBuffer(0, config.vertexBuffer); pass.setIndexBuffer(config.indexBuffer, "uint32");
                    const blades: any[] = []; let from = 0, count = 0; const flush = () => { if (count) pass.drawIndexed(count, 1, from); count = 0; }, add = (f: number, n: number) => { if (!n) return; if (count && from + count === f) count += n; else { flush(); from = f; count = n; } };
                    for (const c of world.chunks) {
                        const dx = Math.max(c.min[0] - ox, 0, ox - c.max[0]), dy = Math.max(c.min[1] - oy, 0, oy - c.max[1]), dz = Math.max(c.min[2] - oz, 0, oz - c.max[2]), d = Math.max(dx, dy, dz); if (d > FAR) continue;
                        let out = false; for (const [a, b, e, f] of planes) if (a * (a >= 0 ? c.max[0] : c.min[0]) + b * (b >= 0 ? c.max[1] : c.min[1]) + e * (e >= 0 ? c.max[2] : c.min[2]) + f < 0) { out = true; break; }
                        if (out) continue; add(c.b0, c.bn); if (d < DETAIL) add(c.s0, c.sn); if (c.gn && d < 60) blades.push(c);
                    }
                    for (const c of blades) add(c.g0, c.gn);
                    flush();
                    pass.setPipeline(treePipeline); pass.setVertexBuffer(0, config.leafVertexBuffer); pass.setIndexBuffer(config.leafIndexBuffer, "uint32"); pass.setVertexBuffer(1, instanceBuffer);
                    for (const [m, first, n] of lists[layer]) { const t = config.treeMeshes[m]; pass.drawIndexed(t.count, n, t.first, t.base, first); }
                    if (p === PROBE_EYE && config.movers.count) { pass.setPipeline(moverPipeline); pass.setVertexBuffer(0, config.movers.buffer); pass.draw(36, config.movers.count); }
                    if (p === PROBE_EYE && config.folk.draws.length) {
                        const q = config.folk; pass.setPipeline(personPipeline); pass.setBindGroup(2, q.group); pass.setVertexBuffer(1, q.instances);
                        for (const [l, first, n] of q.draws) { pass.setVertexBuffer(0, q.data, l.v, l.nv * 20); pass.setIndexBuffer(q.data, "uint16", l.i, l.ni * 2); pass.drawIndexed(l.ni, n, 0, 0, first); }
                    }
                    if (i !== 2) { if (oy < 60) { pass.setPipeline(shellPipeline); pass.draw(6, 8); world.levels.forEach((d: number, k: number) => { if (oy > -d && oy < 40 - d) pass.draw(6, 8, 0, 8 * k + 8); }); } pass.setPipeline(planePipeline); pass.draw(6); world.levels.forEach((d: number, k: number) => { if (oy > -d) pass.draw(6, 1, 0, k + 1); }); }

                    pass.end();
                    drawn[p] |= 1 << i;
                }
            }

            // Lighting compute
            lightingParamsData[0] = cx;
            lightingParamsData[1] = cy;
            lightingParamsData[2] = cz;
            lightingParamsData[3] = NEAR;
            lightingParamsData[4] = params.sunDir[0];
            lightingParamsData[5] = params.sunDir[1];
            lightingParamsData[6] = params.sunDir[2];
            lightingParamsData[7] = FAR;
            lightingParamsData[8] = params.sunColor[0];
            lightingParamsData[9] = params.sunColor[1];
            lightingParamsData[10] = params.sunColor[2];
            lightingParamsData[11] = params.shadowFade;
            lightingParamsData[12] = params.ambient[0];
            lightingParamsData[13] = params.ambient[1];
            lightingParamsData[14] = params.ambient[2];
            lightingU32[15] = eyeMask;
            for (let k = 1; k < 3; k++) { lightingParamsData.set(origins[k], 12 + k * 4); lightingU32[15 + k * 4] = masks[k]; }
            lightingU32[24] = activeProbes; lightingU32[25] = params.pointLightCount; lightingU32[26] = params.people; lightingU32[27] = params.quality; lightingU32[44] = fresh; lightingU32[45] = config.triCount; lightingU32[46] = gridSlot;
            lightingParamsData.set(viewProj, 28);
            device.queue.writeBuffer(lightingParamsBuffer, 0, lightingParamsData);

            const wg = Math.ceil(PROBE_SIZE / 8);
            for (const k of activeProbes > 1 ? [1, 0] : [0]) {
                const computePass = encoder.beginComputePass({ label: k ? "light standing" : "light eye" });
                computePass.setPipeline(lightingPipeline);
                computePass.setBindGroup(0, k ? lightGrid : lightEye);
                computePass.dispatchWorkgroups(wg, wg, k ? 12 : 6);
                computePass.end();
            }

            // Edge mask compute
            const edgeMaskPass = encoder.beginComputePass();
            edgeMaskPass.setPipeline(edgeMaskPipeline);
            edgeMaskPass.setBindGroup(0, edgeMaskBindGroup);
            edgeMaskPass.dispatchWorkgroups(wg, wg, PROBE_LAYERS);
            edgeMaskPass.end();

            // Probe params
            probeData.fill(0);
            for (let i = 0; i < 3; i++) {
                const [ox, oy, oz] = origins[i];
                probeData[i * 4] = ox;
                probeData[i * 4 + 1] = oy;
                probeData[i * 4 + 2] = oz;
            }
            probeData[12] = NEAR;
            probeData[13] = FAR;
            probeData[16] = NEAR;
            probeData[17] = FAR;
            probeData[20] = NEAR;
            probeData[21] = FAR;
            for (let p = 0; p < 3; p++) if (activeProbes & (1 << p)) litMasks[p] = masks[p];
            probeData[24] = eyeMask;
            probeData[25] = masks[1] & litMasks[1];
            probeData[26] = masks[2] & litMasks[2];
            probeData[28] = 0; // mode 0
            probeData[29] = fadeT;
            probeData[30] = crossfading ? prevSlot : 9;
            device.queue.writeBuffer(probeParamsBuffer, 0, probeData);

            // Reset indirect args and run cull
            indirectData[1] = 0;
            device.queue.writeBuffer(indirectArgsBuffer, 0, indirectData);

            const cullPass = encoder.beginComputePass();
            cullPass.setPipeline(cullPipeline);
            cullPass.setBindGroup(0, cullBindGroup);
            cullPass.dispatchWorkgroups(Math.ceil(FACE_TEXELS / 64), PROBE_LAYERS);
            cullPass.end();

            // Upload splat scene buffer (viewProj + cameraPos)
            const splatSceneData = new Float32Array(20);
            splatSceneData.set(viewProj, 0);
            splatSceneData[16] = cx;
            splatSceneData[17] = cy;
            splatSceneData[18] = cz;
            device.queue.writeBuffer(splatSceneBuffer, 0, splatSceneData);

            // Display render pass
            const displayPass = encoder.beginRenderPass({
                colorAttachments: [
                    {
                        view: colorView,
                        clearValue: [0, 0, 0, 1],
                        loadOp: "clear",
                        storeOp: "store",
                    },
                ],
                depthStencilAttachment: {
                    view: depthView,
                    depthClearValue: 1,
                    depthLoadOp: "clear",
                    depthStoreOp: "store",
                },
            });

            displayPass.setPipeline(backgroundPipeline);
            displayPass.setBindGroup(0, displayBindGroup);
            displayPass.draw(3);

            displayPass.setPipeline(splatPipeline);
            displayPass.setBindGroup(0, displayBindGroup);
            displayPass.drawIndirect(indirectArgsBuffer, 0);

            displayPass.end();

            probeFrame++;
        },

        destroy() {
            probeAlbedo.destroy();
            probeNormal.destroy();
            probeRadial.destroy();
            probeEid.destroy();
            probeDepth.destroy();
            probeLit.destroy();
            for (const buf of faceUniformBuffers) buf.destroy();
            probeParamsBuffer.destroy();
            indirectArgsBuffer.destroy();
            visibilityBuffer.destroy();
            splatSceneBuffer.destroy();
            lightingParamsBuffer.destroy();
            edgeMaskBuffer.destroy();
        },
    };
}
