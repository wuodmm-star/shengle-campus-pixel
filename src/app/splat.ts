// Changed copy of the Texel Splatting renderer, (c) 2026 Dylan Ebert, MIT licence (see engine/LICENSE).
// Changed for the campus: materials, rays with trees, water, lamps, distance, and probes that are only redrawn when needed.
import { groundShader, solidShader, treeShader, moverShader, snowShader, withSnow, personShader, TRACE_WGSL, WORLD_WGSL } from "./shaders.js";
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
const SMOOTH_MARGIN = 0.35; // smooth mode: the eye face is a few pictures old, so a little more around the view
const GRID_MARGIN = 0.5;
const GRID_SLACK = 0.25;


const PROBE_PARAMS_WGSL = /* wgsl */ `
struct ProbeParams {
    origins: array<vec4<f32>, 3>,
    ranges: array<vec4<f32>, 3>,
    masks: vec4<f32>,   // w = 1: smooth mode; y is then the slot of each standing face
    state: vec4<f32>,
    view: mat4x4<f32>,
    layer: array<vec4<f32>, 18>, // place of each layer; w: 0 hidden, 1 shown, 0..1 coming, 1..2 going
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
    smooth: { budget: number; step: number };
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
// The programs that draw the scene. snow = true: with thick snow on everything
export async function prepareScene(device: GPUDevice, world: any, { gbufferLayout, bonesLayout }: any, snow: boolean): Promise<any> {
    const VF = GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT;
    const worldLayout = device.createBindGroupLayout({
        entries: [
            { binding: 0, visibility: VF, buffer: { type: "uniform" } },
            { binding: 1, visibility: VF, texture: { sampleType: "uint" } },
            { binding: 2, visibility: VF, texture: { sampleType: "float" } },
            { binding: 3, visibility: VF, buffer: { type: "read-only-storage" } },
            { binding: 4, visibility: VF, texture: { sampleType: "float" } },
            ...(snow ? [{ binding: 5, visibility: VF, texture: { sampleType: "float" as const } }, { binding: 6, visibility: VF, texture: { sampleType: "float" as const } }, { binding: 7, visibility: VF, sampler: { type: "filtering" as const } }, { binding: 8, visibility: VF, buffer: { type: "uniform" as const } }] : []),
        ],
    });
    const gbufferPipelineLayout = device.createPipelineLayout({ bindGroupLayouts: [gbufferLayout, worldLayout] });
    const TARGETS: GPUColorTargetState[] = [{ format: "rgba8unorm" }, { format: "rgba8unorm" }, { format: "r32float" }, { format: "r32uint" }];
    const DEPTH: GPUDepthStencilState = { format: "depth32float", depthWriteEnabled: true, depthCompare: "greater" };
    const make = (code: string, vs: string, fs: string, buffers: GPUVertexBufferLayout[], cullMode: GPUCullMode) => {
        const module = device.createShaderModule({ code: snow ? withSnow(code) : code });
        return device.createRenderPipelineAsync({ layout: gbufferPipelineLayout, vertex: { module, entryPoint: vs, buffers }, fragment: { module, entryPoint: fs, targets: TARGETS }, primitive: { topology: "triangle-list", cullMode, frontFace: "cw" }, depthStencil: DEPTH });
    };
    const gCode = groundShader(world.U0, world.V1, world.W, world.H, world.K);
    const solidBuffers: GPUVertexBufferLayout[] = [{ arrayStride: 28, attributes: [{ shaderLocation: 0, offset: 0, format: "float32x3" }, { shaderLocation: 1, offset: 12, format: "float32x2" }, { shaderLocation: 2, offset: 20, format: "snorm8x4" }, { shaderLocation: 3, offset: 24, format: "uint32" }] }];
    const treeBuffers: GPUVertexBufferLayout[] = [
        { arrayStride: 20, attributes: [{ shaderLocation: 0, offset: 0, format: "float32x3" }, { shaderLocation: 1, offset: 12, format: "snorm8x4" }, { shaderLocation: 2, offset: 16, format: "unorm8x4" }] },
        { arrayStride: 4, stepMode: "instance", attributes: [{ shaderLocation: 3, offset: 0, format: "uint32" }] },
    ];
    const moverBuffers: GPUVertexBufferLayout[] = [{ arrayStride: 40, stepMode: "instance", attributes: [{ shaderLocation: 0, offset: 0, format: "float32x4" }, { shaderLocation: 1, offset: 16, format: "float32x3" }, { shaderLocation: 2, offset: 28, format: "uint32" }, { shaderLocation: 3, offset: 32, format: "uint32" }, { shaderLocation: 4, offset: 36, format: "float32" }] }];
    const personBuffers: GPUVertexBufferLayout[] = [
        { arrayStride: 20, attributes: [{ shaderLocation: 0, offset: 0, format: "snorm16x4" }, { shaderLocation: 1, offset: 8, format: "snorm8x4" }, { shaderLocation: 2, offset: 12, format: "uint8x4" }, { shaderLocation: 3, offset: 16, format: "unorm8x4" }] },
        { arrayStride: 112, stepMode: "instance", attributes: [0, 1, 2].map((i) => ({ shaderLocation: 4 + i, offset: i * 16, format: "float32x4" as GPUVertexFormat })).concat([3, 4, 5, 6].map((i) => ({ shaderLocation: 4 + i, offset: i * 16, format: "uint32x4" as GPUVertexFormat }))) },
    ];
    const personModule = device.createShaderModule({ code: snow ? withSnow(personShader(world.joints)) : personShader(world.joints) });
    const personPipeline = device.createRenderPipelineAsync({ layout: device.createPipelineLayout({ bindGroupLayouts: [gbufferLayout, worldLayout, bonesLayout] }), vertex: { module: personModule, entryPoint: "vs", buffers: personBuffers }, fragment: { module: personModule, entryPoint: "fs", targets: TARGETS }, primitive: { topology: "triangle-list", cullMode: "none" }, depthStencil: DEPTH });
    const [planePipeline, shellPipeline, solidPipeline, treePipeline, moverPipeline] = [
        make(gCode, "vsPlane", "fsPlane", [], "none"), make(gCode, "vsShell", "fsShell", [], "none"),
        make(solidShader(world.U0, world.V1, world.W, world.H, world.K), "vs", "fs", solidBuffers, "back"), make(treeShader(), "vs", "fs", treeBuffers, "none"),
        make(moverShader(), "vs", "fs", moverBuffers, "none"),
    ];
    const snowPipeline = snow ? make(snowShader(), "vs", "fs", [{ arrayStride: 4, stepMode: "instance", attributes: [{ shaderLocation: 0, offset: 0, format: "uint32" }] }], "none") : null;
    const [p0, p1, p2, p3, p4, p5, p6] = await Promise.all([personPipeline, planePipeline, shellPipeline, solidPipeline, treePipeline, moverPipeline, snowPipeline]);
    return { worldLayout, personPipeline: p0, planePipeline: p1, shellPipeline: p2, solidPipeline: p3, treePipeline: p4, moverPipeline: p5, snowPipeline: p6 };
}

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
    const bonesLayout = device.createBindGroupLayout({ entries: [{ binding: 0, visibility: GPUShaderStage.VERTEX, buffer: { type: "read-only-storage" } }] }), scene = prepareScene(device, world, { gbufferLayout, bonesLayout }, false);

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
    faceO: array<vec4f, 6>, // smooth mode: place and layer of each standing face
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
            struct Part { base: u32, first: u32, flags: u32, y0: u32, origin: vec4f }
            @group(0) @binding(17) var<uniform> part: Part;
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
                let size = textureDimensions(cubeRadialTex).x; let gid = vec3u(id.x, id.y + part.y0, id.z + part.base + part.first); let store = gid.xy; let out = id.z + part.first; let single = (part.flags & 1u) != 0u;
                if (gid.x >= size || gid.y >= size) { return; }

                let probeIdx = gid.z / 6u;
                let face = gid.z % 6u;

                if (!single && (lp.activeProbes & (1u << probeIdx)) == 0u) { return; }

                var origin: vec3f;
                var faceMask: u32;
                switch (probeIdx) {
                    case 0u: { origin = lp.origin0; faceMask = lp.faceMask0; }
                    case 1u: { origin = lp.origin1; faceMask = lp.faceMask1; }
                    default: { origin = lp.origin2; faceMask = lp.faceMask2; }
                }
                if (single) { origin = part.origin.xyz; } else if ((faceMask & (1u << face)) == 0u) { return; }

                let coords = vec2i(gid.xy);
                let radial = textureLoad(cubeRadialTex, coords, gid.z, 0).r;
                let dir = faceUVtoDir(face, (f32(gid.x) + 0.5) / f32(size), (f32(gid.y) + 0.5) / f32(size));

                let isEye = probeIdx == 0u; let isSky = radial >= 0.999;
                let absDir = abs(dir); let maxComp = max(absDir.x, max(absDir.y, absDir.z));
                let chebyshev = radial * (lp.far0 - lp.near0) + lp.near0;
                let worldPos = origin + dir * (chebyshev / maxComp);
                let margin = select(${GRID_MARGIN}, select(${EYE_MARGIN}, ${SMOOTH_MARGIN}, single), isEye); let slack = select(select(${GRID_SLACK}, ${EYE_SLACK}, isEye), 0.0, isSky);
                if ((isEye || !single) && !inView(select(vec4f(worldPos, 1.0), vec4f(dir, 0.0), isSky), margin, slack)) { textureStore(cubeLitTex, store, out, vec4f(0.0)); return; }
                let eid = textureLoad(probeEidTex, coords, gid.z, 0).r;
                var alpha = 1.0;
                if (single && isEye && eid < 0x10000u) { // smooth mode: the standing face shows it already, unless a person's shadow falls on it or it is water close by
                    var q = select(worldPos - lp.origin1, dir, isSky); var g = dirToFaceUV(q, size); let fo = lp.faceO[g.z]; let f0 = g.z; q = select(worldPos - fo.xyz, dir, isSky); g = dirToFaceUV(q, size); let l = u32(max(fo.w, 0.0));
                    if (fo.w > 0.0 && g.z == f0) {
                        let gr = textureLoad(cubeRadialTex, vec2i(g.xy), l, 0).r; let a = max(abs(q.x), max(abs(q.y), abs(q.z)));
                        if (select(gr < 0.999 && abs(gr * (lp.far0 - lp.near0) + lp.near0 - a) < 0.03 + a * 0.012 && textureLoad(probeEidTex, vec2i(g.xy), l, 0).r == eid, gr >= 0.999, isSky)) {
                            var moving = false; if (!isSky && chebyshev < 60.0) { let ns = textureLoad(cubeNormalTex, coords, gid.z, 0); let kd = u32(ns.b * 255.0 + 0.5) & 7u; moving = kd == 1u; if (!moving && lp.people > 0u && lp.shadowFade > 0.0) { let n = decodeNormal(ns.rg); moving = dot(n, lp.sunDir) > 0.0 && folkHit(worldPos + n * 0.03, lp.sunDir); } }
                            if (!moving) { textureStore(cubeLitTex, store, out, vec4f(textureLoad(litRead, vec2i(g.xy), l - 6u, 0).rgb, 0.25)); return; }
                            alpha = 0.5;
                        }
                    }
                } else if (isEye && eid < 0x10000u) { // already lit in the standing probe?
                    let go = select(lp.origin2, lp.origin1, lp.grid == 1u); let q = select(worldPos - go, dir, isSky); let g = dirToFaceUV(q, size); let l = lp.grid * 6u + g.z; let gr = textureLoad(cubeRadialTex, vec2i(g.xy), l, 0).r; let a = max(abs(q.x), max(abs(q.y), abs(q.z)));
                    let same = select(gr < 0.999 && abs(gr * (lp.far0 - lp.near0) + lp.near0 - a) < 0.03 + a * 0.012 && textureLoad(probeEidTex, vec2i(g.xy), l, 0).r == eid, gr >= 0.999, isSky);
                    if (same) { let c = textureLoad(litRead, vec2i(g.xy), l - 6u, 0); if (c.a > 0.0) { textureStore(cubeLitTex, store, out, c); return; } }
                }
                var L: Lit; L.color = vec3f(0.0); L.dir = dir; L.sky = 1.0; L.tint = vec3f(1.0);
                if (!isSky) {
                    let albedo = textureLoad(cubeAlbedoTex, coords, gid.z, 0).rgb;
                    let normalSample = textureLoad(cubeNormalTex, coords, gid.z, 0);
                    L = campusLight(worldPos, decodeNormal(normalSample.rg), albedo, normalSample.a, u32(normalSample.b * 255.0 + 0.5), normalize(worldPos - select(lp.origin0, origin, single)), chebyshev, (part.flags & 2u) == 0u);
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
                textureStore(cubeLitTex, store, out, vec4f(posterized, alpha));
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
                let smooth_ = params.masks.w > 0.5;
                var mask = gridMask;
                if (probeIdx == ${PROBE_EYE}u) { mask = eyeMask; }
                else if (probeIdx == 2u) { mask = prevMask; }
                if (smooth_) { if (params.layer[slot].w <= 0.0) { return; } }
                else if ((mask & (1u << face)) == 0u) { return; }

                let px = texelIdx % PROBE_SIZE_C;
                let py = texelIdx / PROBE_SIZE_C;
                let radial = textureLoad(probeRadial, vec2<u32>(px, py), slot, 0).r;
                if (radial >= 0.999) { return; }
                let a = textureLoad(probeLit, vec2<u32>(px, py), slot, 0).a; if (a == 0.0) { return; }
                if (smooth_) { // leave out what the standing probe shows as well, and what is not in the picture
                    if (probeIdx == ${PROBE_EYE}u && a < 0.4) { return; }
                    let n = f32(PROBE_SIZE_C); let ch = params.ranges[0].x + radial * (params.ranges[0].y - params.ranges[0].x);
                    let c = params.view * vec4(params.layer[slot].xyz + texelDir(face, (f32(px) + 0.5) / n, (f32(py) + 0.5) / n) * ch, 1.0); let lim = c.w * 1.01 + 0.03 + ch * 2.0 / n;
                    if (c.w < -0.05 || abs(c.x) > lim || abs(c.y) > lim) { return; }
                }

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
                visibility: V | F,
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
                let origin = params.layer[layer].xyz;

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
                    if (textureLoad(probeEidTex, vec2<u32>(px, py), layer, 0).r < 0x10000u) { let a = textureLoad(probeLitTex, vec2<u32>(px, py), layer, 0).a; output.position.z += select(0.001, -0.001, a > 0.4 && a < 0.6) * output.position.w; } // 0.5 = shadow of a person or moving water: in front of the standing one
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
                if (params.masks.w > 0.5) {
                    let k = params.layer[layer].w; let threshold = bayer4(vec2<u32>(input.position.xy));
                    if (k < 1.0) { if (threshold >= k) { discard; } } else if (threshold < k - 1.0) { discard; }
                } else if (!isEye) {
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
                let face0 = u32(fuv.x);
                let fSize = f32(size);
                let fpx = clamp(u32(fuv.y * fSize), 0u, size - 1u);
                let fpy = clamp(u32(fuv.z * fSize), 0u, size - 1u);
                var face = face0; if (params.masks.w > 0.5) { if (params.layer[face0].w <= 0.0 || textureLoad(probeLitTex, vec2<u32>(fpx, fpy), face0, 0).a == 0.0) { face = face0 + select(6u, 12u, (u32(params.masks.y) & (1u << face0)) != 0u); } }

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
    const names = ["lightingPipeline", "cullPipeline", "edgeMaskPipeline", "splatPipeline", "backgroundPipeline"], [plain, ...all] = await Promise.all([scene, lightingPipeline, cullPipeline, edgeMaskPipeline, splatPipeline, backgroundPipeline]);
    return { bonesLayout, gbufferLayout, plain, lightingBindGroupLayout, cullBindGroupLayout, edgeMaskBindGroupLayout, splatBindGroupLayout, ...Object.fromEntries(names.map((n, i) => [n, all[i]])) };
}

export function createSplat(config: any): SplatEncoder {
    const { bonesLayout, gbufferLayout, plain, lightingBindGroupLayout, cullBindGroupLayout, edgeMaskBindGroupLayout, splatBindGroupLayout, lightingPipeline, cullPipeline, edgeMaskPipeline, splatPipeline, backgroundPipeline } = config.pipes;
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
        size: [PROBE_SIZE, PROBE_SIZE, 1],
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
        depth: probeDepth.createView({ dimension: "2d", baseArrayLayer: 0, arrayLayerCount: 1 }),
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
        size: 480,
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
    const worldGroup = (layout: GPUBindGroupLayout, more: any[]) => device.createBindGroup({
        layout,
        entries: [
            { binding: 0, resource: { buffer: config.worldBuffer } },
            { binding: 1, resource: config.classView },
            { binding: 2, resource: config.canopyView },
            { binding: 3, resource: { buffer: config.treeBuffer } },
            { binding: 4, resource: config.signView },
            ...more,
        ],
    });
    const plainGroup = worldGroup(plain.worldLayout, []), snowGroups = new WeakMap(); // one per scan of the snow
    const snowGroup = (q: any) => { let o = snowGroups.get(q); if (!o) snowGroups.set(q, o = worldGroup(config.snow.pipes.worldLayout, [{ binding: 5, resource: q.views[0] }, { binding: 6, resource: q.views[1] }, { binding: 7, resource: q.sampler }, { binding: 8, resource: { buffer: q.area } }])); return o; };

    const faceBindGroups = faceUniformBuffers.map((buf) =>
        device.createBindGroup({
            layout: gbufferLayout,
            entries: [{ binding: 0, resource: { buffer: buf } }],
        }),
    );

    // --- Lighting compute (18 layers) ---

    const lightingParamsBuffer = device.createBuffer({
        size: 288,
        usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
    });

    const litEye = probeLit.createView({ dimension: "2d-array", baseArrayLayer: 0, arrayLayerCount: 6 }), litGrid = probeLit.createView({ dimension: "2d-array", baseArrayLayer: 6, arrayLayerCount: 12 });
    const partBuffer = (v: number[]) => { const b = device.createBuffer({ size: 32, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST }); device.queue.writeBuffer(b, 0, new Uint32Array([...v, 0, 0, 0, 0])); return b; };
    const partBuffers = [0, 6].map((v) => partBuffer([v, 0, 0, 0]));
    const lightingGroup = (k: number, own: GPUBuffer = partBuffers[k]) => device.createBindGroup({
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
        ].concat([{ binding: 16, resource: k ? litEye : litGrid }, { binding: 17, resource: { buffer: own } }, { binding: 18, resource: config.clouds.view }, { binding: 19, resource: config.clouds.sampler }] as any),
    });
    const lightEye = lightingGroup(0), lightGrid = lightingGroup(1);
    // smooth mode: the light of one face, whole or in halves
    const HALF = Math.ceil(PROBE_SIZE / 16) * 8, facePart = config.smooth ? Array.from({ length: PROBE_LAYERS }, (_, l) => [0, HALF].map((y) => partBuffer([l < 6 ? 0 : 6, l < 6 ? l : l - 6, l < 6 ? 1 : 3, y]))) : [], faceLight = facePart.map((q, l) => q.map((b) => lightingGroup(l < 6 ? 0 : 1, b)));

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
    const probeData = new Float32Array(120);
    const indirectData = new Uint32Array([6, 0, 0, 0]);
    const lightingParamsData = new Float32Array(72);
    const lightingU32 = new Uint32Array(lightingParamsData.buffer);
    let probeFrame = 0;
    // Faces each probe had in its mask when last lit; a face that entered the mask since is not drawn.
    const litMasks = [0, 0, 0];

    let gridSlot = 1;
    const DETAIL = config.smooth ? 70 : 110; // metres up to which sills, bands and railings are drawn as real parts

    // Trees of one cube face, sorted by shape and by how fine they are drawn. They stand in groups of 48 m x 48 m, so that most of the campus is left out at once.
    const instances = new Uint32Array(world.treeCount * 8), instanceBuffer = device.createBuffer({ size: instances.byteLength, usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST });
    const NM = 24 * 6, cnt = new Uint32Array(NM), pos = new Uint32Array(NM), hit = new Uint32Array(world.treeCount), key = new Uint8Array(world.treeCount);
    const ord = new Uint32Array(world.treeCount), P = new Float32Array(world.treeCount * 4), shape = new Uint8Array(world.treeCount * 2), groups: number[][] = [];
    {
        const T: Float32Array = world.trees, map = new Map<number, number[]>(); for (let i = 0; i < world.treeCount; i++) { if (T[i * 8] > 8000 || T[i * 8 + 1] > 8000) continue; const c = Math.floor((T[i * 8] + 4000) / 48) * 1000 + Math.floor((T[i * 8 + 1] + 4000) / 48), l = map.get(c); if (l) l.push(i); else map.set(c, [i]); }
        let n = 0; for (const l of map.values()) {
            const g = [n, 0, 1e9, 1e9, 1e9, -1e9, -1e9, -1e9, 0, 0, 0, 0]; for (const i of l) {
                const k = i * 8, h = world.treeH[i], r = Math.max(T[k + 6], h * .5) * 1.25, q = [T[k], T[k + 7] + h * .5, T[k + 1]]; ord[n] = i; P.set([...q, r], n * 4); shape[n * 2] = T[k + 4] * 3; shape[n * 2 + 1] = T[k + 4] * 3 + (T[k + 4] < 20 && (T[k + 4] >> 2) !== 3 ? 72 : 0); n++;
                for (let e = 0; e < 3; e++) { g[2 + e] = Math.min(g[2 + e], q[e] - r); g[5 + e] = Math.max(g[5 + e], q[e] + r); }
            }
            g[1] = n; g[8] = (g[2] + g[5]) / 2; g[9] = (g[3] + g[6]) / 2; g[10] = (g[4] + g[7]) / 2; g[11] = Math.max(g[5] - g[2], g[6] - g[3], g[7] - g[4]) / 2; groups.push(g);
        }
    }
    let bare = false;
    function pickTrees(out: any[], used: number, face: number, ox: number, oy: number, oz: number, far: number, view: number[][] | null): number {
        const ax = face >> 1, sg = face & 1 ? -1 : 1, o0 = config.lod[0], o1 = config.lod[1], w = bare ? 1 : 0; cnt.fill(0); let total = 0;
        const [v0, v1, v2, v3] = view || []; const off = (x: number, y: number, z: number, r: number) => view !== null && (v0[0] * x + v0[1] * y + v0[2] * z + v0[3] + v0[4] * r < 0 || v1[0] * x + v1[1] * y + v1[2] * z + v1[3] + v1[4] * r < 0 || v2[0] * x + v2[1] * y + v2[2] * z + v2[3] + v2[4] * r < 0 || v3[0] * x + v3[1] * y + v3[2] * z + v3[3] + v3[4] * r < 0);
        const out3 = (x: number, y: number, z: number, r: number) => { const a = sg * (ax === 0 ? x : ax === 1 ? y : z); if (a < -r || a - r > far) return true; const lim = a + r * 1.5; return ax !== 0 && (x > lim || -x > lim) || ax !== 1 && (y > lim || -y > lim) || ax !== 2 && (z > lim || -z > lim); };
        for (const g of groups) {
            if (out3(g[8] - ox, g[9] - oy, g[10] - oz, g[11] * 1.34) || off(g[8], g[9], g[10], g[11])) continue;
            for (let i = g[0], k = g[0] * 4; i < g[1]; i++, k += 4) {
                const px = P[k], py = P[k + 1], pz = P[k + 2], r = P[k + 3], x = px - ox, y = py - oy, z = pz - oz; if (out3(x, y, z, r) || off(px, py, pz, r)) continue;
                const d = Math.max(Math.abs(x), Math.abs(y), Math.abs(z)), m = shape[i * 2 + w] + (d < o0 ? 0 : d < o1 ? 1 : 2); hit[total] = i; key[total++] = m; cnt[m]++;
            }
        }
        if (used + total > instances.length) return used;
        let q = used; for (let m = 0; m < NM; m++) { pos[m] = q; if (cnt[m]) out.push([m, q, cnt[m]]); q += cnt[m]; }
        for (let i = 0; i < total; i++) instances[pos[key[i]]++] = ord[hit[i]];
        return q;
    }

    // visible points and the picture itself
    function show(encoder: GPUCommandEncoder, viewProj: Float32Array, [cx, cy, cz]: number[], colorView: GPUTextureView, depthView: GPUTextureView) {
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

    }

    function encodeSmooth(encoder: GPUCommandEncoder, params: any, colorView: GPUTextureView, depthView: GPUTextureView, viewProj: Float32Array) {
        bare = params.bare; if (params.far !== FAR) { FAR = params.far; proj = cubePerspective(NEAR, FAR); params.cut = true; }
        const cam = params.cameraPos, { lights, fresh } = smoothFaces(encoder, params, viewProj), L = lightingParamsData, wg = Math.ceil(PROBE_SIZE / 8);
        L.set([...cam, NEAR, ...params.sunDir, FAR, ...params.sunColor, params.shadowFade, ...params.ambient, 0, ...home!, 0, ...home!, 0], 0); lightingU32.set([1, params.pointLightCount, params.people, params.quality], 24); L.set(viewProj, 28); lightingU32.set([fresh, config.triCount, 1, 0], 44);
        stand.forEach((q, f) => L.set([...q.at, q.cur < 0 ? 0 : 6 + 6 * q.cur + f], 48 + f * 4)); device.queue.writeBuffer(lightingParamsBuffer, 0, L);
        lights.sort((a, b) => b[0] - a[0]); for (const eye of [false, true]) { const now = lights.filter((q) => q[0] < 6 === eye); if (!now.length) continue; const pass = encoder.beginComputePass({ label: eye ? "light eye" : "light standing" }); pass.setPipeline(lightingPipeline); for (const [l, half] of now) { pass.setBindGroup(0, faceLight[l][half > 0 ? 1 : 0]); pass.dispatchWorkgroups(wg, half < 0 ? wg : half ? wg - HALF / 8 : HALF / 8, 1); } pass.end(); }
        if (fresh) { const pass = encoder.beginComputePass(); pass.setPipeline(edgeMaskPipeline); pass.setBindGroup(0, edgeMaskBindGroup); pass.dispatchWorkgroups(wg, wg, PROBE_LAYERS); pass.end(); }
        probeData.fill(0); for (const k of [0, 1, 2]) { probeData.set(cam, k * 4); probeData.set([NEAR, FAR], 12 + k * 4); } let second = 0; stand.forEach((q, f) => { if (q.cur === 1) second |= 1 << f; }); probeData.set([63, second, 0, 1, 0, 0, 9, 0], 24); probeData.set(viewProj, 32);
        eyes.forEach((q, f) => probeData.set([...q.at, q.born < 0 || count - q.born > 40 ? 0 : 1], 48 + f * 4));
        stand.forEach((q, f) => { if (q.cur < 0) return; probeData.set([...q.at, q.fade < 1 ? Math.max(.001, q.fade) : 1], 72 + q.cur * 24 + f * 4); if (q.fade < 1) probeData.set([...(q as any).was, 1 + q.fade], 72 + (1 - q.cur) * 24 + f * 4); });
        device.queue.writeBuffer(probeParamsBuffer, 0, probeData); show(encoder, viewProj, cam, colorView, depthView);
    }

    // The part of a cube face that the camera sees: null, or the picture points [x0, y0, x1, y1]. m = how much more than the view
    const viewPlanes = (q: Float32Array, m: number, slack: number) => [[0, 1], [0, -1], [1, 1], [1, -1]].map(([a, sg]) => { const n = [0, 4, 8, 12].map((k) => q[k + 3] * (1 + m) + sg * q[k + a]); n[3] += slack; n.push(Math.abs(n[0]) + Math.abs(n[1]) + Math.abs(n[2])); return n; });
    function seen(face: number, planes: number[][]): number[] | null {
        const F = [[1, 0, 0, 0, -1, 0, 0, 0, -1], [-1, 0, 0, 0, -1, 0, 0, 0, 1], [0, 1, 0, 1, 0, 0, 0, 0, 1], [0, -1, 0, 1, 0, 0, 0, 0, -1], [0, 0, 1, 1, 0, 0, 0, -1, 0], [0, 0, -1, -1, 0, 0, 0, -1, 0]][face];
        const at = [0, 1, 2]; // direction = F[0..2] + s * (own axis) + t * (own axis); written out per face, see texelDir
        const S = face === 0 ? [0, 0, -1] : face === 1 ? [0, 0, 1] : face === 5 ? [-1, 0, 0] : [1, 0, 0], V2 = face === 2 ? [0, 0, 1] : face === 3 ? [0, 0, -1] : [0, -1, 0];
        let poly = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
        for (const n of planes) {
            const c = at.reduce((q, k) => q + n[k] * F[k], 0), a = at.reduce((q, k) => q + n[k] * S[k], 0), b = at.reduce((q, k) => q + n[k] * V2[k], 0), f = (q: number[]) => c + a * q[0] + b * q[1], out: number[][] = [];
            for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length], u = f(p), v = f(q); if (u >= 0) out.push(p); if ((u >= 0) !== (v >= 0)) { const t = u / (u - v); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } }
            poly = out; if (!poly.length) return null;
        }
        let x0 = 1, y0 = 1, x1 = -1, y1 = -1; for (const [x, y] of poly) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
        const lo = (v: number) => Math.max(0, Math.floor((v + 1) / 2 * PROBE_SIZE) - 2), hi = (v: number) => Math.min(PROBE_SIZE, Math.ceil((v + 1) / 2 * PROBE_SIZE) + 2); return [lo(x0), lo(y0), hi(x1), hi(y1)];
    }
    // place of a face: uniforms and trees
    function setFace(layer: number, face: number, [ox, oy, oz]: number[], used: number, lists: any[], view: number[][] | null) {
        const { dir, up } = SLICE_TARGETS[face], vp = multiply(proj, lookAt(ox, oy, oz, ox + dir[0], oy + dir[1], oz + dir[2], up[0], up[1], up[2])), planes = extractFrustumPlanes(vp);
        used = pickTrees(lists[layer] = [], used, face, ox, oy, oz, FAR, view); for (const k of [1, 5, 9, 13]) vp[k] *= -1;
        faceUniformData.set(vp, 0); faceUniformData.set([ox, oy, oz, NEAR, 0, 0, 0, FAR], 16); device.queue.writeBuffer(faceUniformBuffers[layer], 0, faceUniformData); return { planes, used };
    }
    const order: any[] = [];
    function drawFace(encoder: GPUCommandEncoder, layer: number, i: number, [ox, oy, oz]: number[], planes: number[][], list: any[], eye: boolean, rect: number[] | null, view: number[][] | null) {
        const at = (view: GPUTextureView, clearValue: number[]) => ({ view, clearValue, loadOp: "clear" as const, storeOp: "store" as const });
        const pass = encoder.beginRenderPass({ colorAttachments: [at(faceViews.albedo[layer], [0, 0, 0, 0]), at(faceViews.normal[layer], [0.5, 0.5, 0, 0]), at(faceViews.radial[layer], [1, 0, 0, 0]), at(faceViews.eid[layer], [0, 0, 0, 0])], depthStencilAttachment: { view: faceViews.depth, depthClearValue: 0, depthLoadOp: "clear", depthStoreOp: "discard" } });
        if (rect) pass.setScissorRect(rect[0], rect[1], rect[2] - rect[0], rect[3] - rect[1]);
        const thick = bare && config.snow.on, { personPipeline, planePipeline, shellPipeline, solidPipeline, treePipeline, moverPipeline, snowPipeline } = thick ? config.snow.pipes : plain;
        pass.setBindGroup(0, faceBindGroups[layer]); pass.setBindGroup(1, thick ? snowGroup(config.snow.cur) : plainGroup); pass.setPipeline(solidPipeline); pass.setVertexBuffer(0, config.vertexBuffer); pass.setIndexBuffer(config.indexBuffer, "uint32");
        let from = 0, count = 0; const flush = () => { if (count) pass.drawIndexed(count, 1, from); count = 0; }, add = (f: number, n: number) => { if (!n) return; if (count && from + count === f) count += n; else { flush(); from = f; count = n; } };
        order.length = 0; for (const c of world.chunks) {
            const dx = Math.max(c.min[0] - ox, 0, ox - c.max[0]), dy = Math.max(c.min[1] - oy, 0, oy - c.max[1]), dz = Math.max(c.min[2] - oz, 0, oz - c.max[2]), d = Math.max(dx, dy, dz); if (d > FAR) continue;
            let out = false; const hidden = (q: number[][]) => { for (const [a, b, e, f] of q) if (a * (a >= 0 ? c.max[0] : c.min[0]) + b * (b >= 0 ? c.max[1] : c.min[1]) + e * (e >= 0 ? c.max[2] : c.min[2]) + f < 0) return true; return false; }; out = hidden(planes) || view !== null && hidden(view);
            if (!out) order.push([d, c]);
        }
        order.sort((a, b) => a[0] - b[0]); // near ones first: what stands behind them is not coloured in vain
        for (const [d, c] of order) { add(c.b0, c.bn); if (d < DETAIL) add(c.s0, c.sn); } for (const [d, c] of order) if (c.gn && d < (config.smooth ? 36 : 60)) add(c.g0, c.gn); flush();
        pass.setPipeline(treePipeline); pass.setVertexBuffer(0, config.leafVertexBuffer); pass.setIndexBuffer(config.leafIndexBuffer, "uint32"); pass.setVertexBuffer(1, instanceBuffer);
        for (const [m, first, n] of list) { const t = config.treeMeshes[m]; pass.drawIndexed(t.count, n, t.first, t.base, first); }
        if (thick && config.snow.cur.tiles.length) { // snow on things, tile by tile
            const t = config.snow.cur.tiles; pass.setPipeline(snowPipeline); pass.setVertexBuffer(0, config.snow.cur.cells); let from = 0, n = 0;
            for (let k = 0; k < t.length; k += 8) { let out = false; for (const q of view ? [planes, view] : [planes]) for (const [a, b, e, f] of q) if (a * t[k + (a >= 0 ? 5 : 2)] + b * t[k + (b >= 0 ? 6 : 3)] + e * t[k + (e >= 0 ? 7 : 4)] + f < 0) out = true; if (out) continue; if (n && from + n === t[k]) n += t[k + 1]; else { if (n) pass.draw(6, n, 0, from); from = t[k]; n = t[k + 1]; } } if (n) pass.draw(6, n, 0, from);
        }
        if (eye && config.movers.count) { pass.setPipeline(moverPipeline); pass.setVertexBuffer(0, config.movers.buffer); pass.draw(36, config.movers.count); }
        if (eye && config.folk.draws.length) {
            const q = config.folk; pass.setPipeline(personPipeline); pass.setBindGroup(2, q.group); pass.setVertexBuffer(1, q.instances);
            for (const [l, first, n] of q.draws) { pass.setVertexBuffer(0, q.data, l.v, l.nv * 20); pass.setIndexBuffer(q.data, "uint16", l.i, l.ni * 2); pass.drawIndexed(l.ni, n, 0, 0, first); }
        }
        if (i !== 2) { if (oy < 60 && !thick) { pass.setPipeline(shellPipeline); const grass = (k: number) => { if (config.smooth) for (let j = 1; j < 8; j += 2) pass.draw(6, 1, 0, 8 * k + j); else pass.draw(6, 8, 0, 8 * k); }; grass(0); world.levels.forEach((d: number, k: number) => { if (oy > -d && oy < 40 - d) grass(k + 1); }); } pass.setPipeline(planePipeline); pass.draw(6); world.levels.forEach((d: number, k: number) => { if (oy > -d) pass.draw(6, 1, 0, k + 1); }); }
        pass.end();
    }

    // Smooth mode, for slow graphics cards: the whole scene is not drawn anew for every picture. A few faces per picture are drawn and lit, everything shown before stays where it is in the campus.
    // Layers 0-5: faces drawn from the eye, for what the standing ones do not see, people, moving water. 6-11 and 12-17: two sets of standing faces; a new one gets ready in the free set and then fades in.
    const stand = Array.from({ length: 6 }, () => ({ cur: -1, at: [0, 0, 0], ver: -1, lit: -1, fade: 1, next: -1, stage: 0, nat: [0, 0, 0] })), eyes = Array.from({ length: 6 }, () => ({ born: -1, at: [0, 0, 0] })), smooth = { budget: config.budget || 1, step: 1.6 }; // step = metres between two places of the standing faces
    let turn = 0, count = 0, home: number[] | null = null, gver = 0, lver = 0;
    function smoothFaces(encoder: GPUCommandEncoder, params: any, viewProj: Float32Array) {
        const cam = params.cameraPos, tight = viewPlanes(viewProj, .08, .05), wide = viewPlanes(viewProj, .35, .3), broad = viewPlanes(viewProj, 1.2, .3), step = Math.max(smooth.step, params.step * .8); count++;
        if (params.redraw) gver++; if (params.redraw || params.relight) lver++;
        if (params.cut) { home = null; for (const q of stand) { q.cur = q.next = -1; q.fade = 1; } for (const q of eyes) q.born = -1; }
        if (!home || Math.max(Math.abs(home[0] - cam[0]), Math.abs(home[1] - cam[1]), Math.abs(home[2] - cam[2])) > step) home = [cam[0], cam[1], cam[2]];
        for (const q of stand) if (q.fade < 1) q.fade = Math.min(1, q.fade + (params.dt || 1 / 40) / .22);
        const vis = [0, 1, 2, 3, 4, 5].map((f) => seen(f, tight) !== null), near = [0, 1, 2, 3, 4, 5].map((f) => vis[f] || seen(f, broad) !== null), rects = [0, 1, 2, 3, 4, 5].map((f) => seen(f, wide));
        const draws: any[] = [], lights: any[] = [], lists: any[] = new Array(PROBE_LAYERS); let used = 0, fresh = 0;
        const place = (l: number, at: number[]) => { const o = new Float32Array([at[0], at[1], at[2], 0]); for (const b of facePart[l]) device.queue.writeBuffer(b, 16, o); };
        const draw = (l: number, f: number, at: number[], view: number[][] | null, rect: number[] | null) => { const q = setFace(l, f, at, used, lists, view); used = q.used; fresh |= 1 << l; place(l, at); draws.push([l, f, at, q.planes, rect, view]); };
        const flip = (q: any, f: number) => { const first = q.cur < 0; q.cur = q.next; q.next = -1; q.was = q.at; q.at = q.nat; q.fade = first || params.cut ? 1 : 0; };
        // nothing to show yet in this direction, or something seen from far away: at once
        for (let f = 0; f < 6; f++) { const q = stand[f]; if (vis[f] && (q.cur < 0 || q.next < 0 && Math.max(Math.abs(q.at[0] - home[0]), Math.abs(q.at[1] - home[1]), Math.abs(q.at[2] - home[2])) > Math.max(9, step * 4))) { q.cur = -1; const l = 6 + f; draw(l, f, home, null, null); lights.push([l, -1]); q.next = 0; q.nat = home; q.ver = gver; q.lit = lver; q.stage = 0; flip(q, f); } }
        const lively = [1, 1, 1, 1, 1, 1], F2: Float32Array = params.folk; for (let i = 0; i < Math.min(8, params.people); i++) { const x = F2[i * 4] - cam[0], y = F2[i * 4 + 2] - .8 - cam[1], z = F2[i * 4 + 1] - cam[2], a = Math.abs(x), b = Math.abs(y), c = Math.abs(z); lively[a >= b && a >= c ? (x > 0 ? 0 : 1) : b >= c ? (y > 0 ? 2 : 3) : z > 0 ? 4 : 5] = 2.2; } // faces with people close by come more often
        const eyeJob = () => { let b = -1, best = 0; for (let f = 0; f < 6; f++) if (rects[f] && eyes[f].born < count) { const w = (count - eyes[f].born) * lively[f]; if (w > best) { best = w; b = f; } } if (b < 0) return 0; eyes[b].born = count; eyes[b].at = [cam[0], cam[1], cam[2]]; draw(b, b, eyes[b].at, wide, rects[b]); lights.push([b, -1]); return 1.2; };
        const standJob = () => {
            for (let f = 0; f < 6; f++) { const q = stand[f]; if (q.next >= 0 && q.stage < 3) { lights.push([6 + 6 * q.next + f, q.stage - 1]); if (++q.stage === 3) flip(q, f); return 1; } }
            let b = -1, best = 0; for (let f = 0; f < 6; f++) { const q = stand[f]; if (q.fade < 1 || q.next >= 0) continue; const off = Math.max(Math.abs(q.at[0] - home![0]), Math.abs(q.at[1] - home![1]), Math.abs(q.at[2] - home![2])), old = q.cur < 0 || q.ver !== gver || off > .01; const w = (old ? 4 : q.lit !== lver ? 1.5 : 0) * (vis[f] ? 4 : near[f] ? 2 : 1); if (w > best) { best = w; b = f; } }
            if (b < 0 || !vis[b] && best < 8 && turn % 6) return 0; const q = stand[b], old = q.cur < 0 || q.ver !== gver || Math.max(Math.abs(q.at[0] - home![0]), Math.abs(q.at[1] - home![1]), Math.abs(q.at[2] - home![2])) > .01;
            if (!old) { lights.push([6 + 6 * q.cur + b, -1]); q.lit = lver; return 2; } // only the light has changed
            q.next = q.cur === 0 ? 1 : 0; q.nat = home!; q.ver = gver; q.lit = lver; q.stage = 1; draw(6 + 6 * q.next + b, b, home!, null, null); return 1;
        };
        for (let left = smooth.budget + (turn % 2 ? .01 : 0), idle = 0, n = 0; left > 0 && idle < 2 && n < 24; n++) { const c = turn++ % 2 ? standJob() : eyeJob(); if (c) { left -= c; idle = 0; } else idle++; }
        if (used) device.queue.writeBuffer(instanceBuffer, 0, instances, 0, used);
        for (const [l, f, at, planes, rect, view] of draws) drawFace(encoder, l, f, at, planes, lists[l], l < 6, rect, view);
        return { lights, fresh };
    }

    return {
        invalidate() { drawn[1] = drawn[2] = 0; gver++; },
        smooth, get faces() { return { stand, eyes, count }; },
        encode(encoder, params, colorView, depthView, viewProj) {
            if (config.smooth) return encodeSmooth(encoder, params, colorView, depthView, viewProj);
            const [cx, cy, cz] = params.cameraPos; bare = params.bare; if (params.relight) params.redraw = true;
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

            const viewP = viewPlanes(viewProj, .2, .15), rects = [0, 1, 2, 3, 4, 5].map((f) => seen(f, viewP)); let eyeMask = computeViewFaceMask(viewProj, EYE_MARGIN); rects.forEach((q, f) => { if (!q) eyeMask &= ~(1 << f); });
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
                    const q = setFace(base + i, i, [ox, oy, oz], used, lists, p === PROBE_EYE ? viewP : null); facePlanes[base + i] = q.planes; used = q.used; fresh |= 1 << (base + i);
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
                    drawFace(encoder, layer, i, origins[p], facePlanes[layer]!, lists[layer], p === PROBE_EYE, p === PROBE_EYE ? rects[i] : null, p === PROBE_EYE ? viewP : null);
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
            probeData[30] = crossfading ? prevSlot : 9; probeData.set(viewProj, 32); for (let l = 0; l < 18; l++) probeData.set([...origins[Math.floor(l / 6)], 1], 48 + l * 4);
            device.queue.writeBuffer(probeParamsBuffer, 0, probeData);

            show(encoder, viewProj, params.cameraPos, colorView, depthView);

            probeFrame++;
        },

        destroy() {
            probeAlbedo.destroy();
            probeNormal.destroy();
            probeRadial.destroy();
            probeEid.destroy();
            probeDepth.destroy();
            probeLit.destroy();
            for (const buf of faceUniformBuffers) buf.destroy(); for (const b of [...partBuffers, ...facePart.flat()]) b.destroy(); instanceBuffer.destroy();
            probeParamsBuffer.destroy();
            indirectArgsBuffer.destroy();
            visibilityBuffer.destroy();
            splatSceneBuffer.destroy();
            lightingParamsBuffer.destroy();
            edgeMaskBuffer.destroy();
        },
    };
}
