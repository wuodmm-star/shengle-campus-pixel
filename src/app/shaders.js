// Materials of the campus and the ray tests, in WGSL, for the texel-splatting engine.
import { WIN, ROAD, WATER } from './world.js';
import { OKLAB_WGSL } from '../engine/oklab';
import { NO_SNOW_WGSL, SNOW_WGSL, snowShader as snowOnThings } from './snow.js';

const f = v => (Number.isInteger(v) ? v + '.0' : String(v));

export const WORLD_WGSL = /* wgsl */ `
struct World {
    sunDir: vec3f, time: f32,
    snow: f32, night: f32, season: f32, texel: f32,   // texel = 2 / probe size
    leafDensity: vec4f,                                // poplar.. in shadows: deciduous, pine, hedge, twig flag
    eye: vec4f,
    leaf: array<vec4f, 24>,
    ground: array<vec4f, 72>,                          // class * 3: base, dark, light
    style: array<vec4f, 1024>,                         // openings measured in photos, 4 per style: width, height, depth, columns | frame colour, bar width | glass tint, bars | side colour, curtains
}`;

const NOISE = /* wgsl */ `
fn h21(p: vec2f) -> f32 { return hash2(p); }
fn h31(p: vec3f) -> f32 { var q = fract(p * 0.1031); q += dot(q, q.zyx + 31.32); return fract((q.x + q.y) * q.z); }
fn vn(p: vec2f) -> f32 { let i = floor(p); let f = fract(p); let u = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2f(1.0, 0.0)), u.x), mix(h21(i + vec2f(0.0, 1.0)), h21(i + vec2f(1.0, 1.0)), u.x), u.y); }
fn sh(c: vec3f, dl: f32) -> vec3f { var l = toOKLab(c); l.x = clamp(l.x + dl, 0.0, 1.0); return fromOKLab(l); }
fn hexc(v: u32) -> vec3f { return vec3f(f32((v >> 16u) & 255u), f32((v >> 8u) & 255u), f32(v & 255u)) / 255.0; }
fn octEncode(n: vec3<f32>) -> vec2<f32> { let p = n.xy / (abs(n.x) + abs(n.y) + abs(n.z)); let s = select(vec2(-1.0), vec2(1.0), p >= vec2(0.0)); let q = select((1.0 - abs(p.yx)) * s, p, n.z >= 0.0); return q * 0.5 + 0.5; }
`;

// Surface kinds in normal.b: bits 0-2 kind, bit 3 = in the shade of its own relief
export const KIND = { PLAIN: 0, WATER: 1, GLASS: 2, LEAF: 3, ICE: 4, SNOW: 5 };

const HEAD = /* wgsl */ `
struct FaceUniforms { viewProj: mat4x4f, origin: vec3f, near: f32, pad: vec3f, far: f32 }
@group(0) @binding(0) var<uniform> face: FaceUniforms;
${WORLD_WGSL}
@group(1) @binding(0) var<uniform> world: World;
@group(1) @binding(1) var classTex: texture_2d<u32>;
@group(1) @binding(2) var canopyTex: texture_2d<f32>;
struct TreeI { x: f32, z: f32, s: f32, yaw: f32, kv: f32, seed: f32, r: f32, h: f32 }
@group(1) @binding(3) var<storage, read> trees: array<TreeI>;
@group(1) @binding(4) var signTex: texture_2d<f32>;
${OKLAB_WGSL}
${NOISE}
struct Gbuf { @location(0) albedo: vec4f, @location(1) normal: vec4f, @location(2) radial: f32, @location(3) eid: u32 }
fn gout(c: vec3f, n: vec3f, p: vec3f, kind: u32, emi: f32, eid: u32) -> Gbuf {
    let d = abs(p - face.origin); let ch = max(d.x, max(d.y, d.z));
    var o: Gbuf; o.albedo = vec4f(clamp(c, vec3f(0.0), vec3f(1.0)), 1.0); o.normal = vec4f(octEncode(n), f32(kind) / 255.0, emi); o.radial = (ch - face.near) / (face.far - face.near); o.eid = eid; return o;
}
fn texelAt(p: vec3f) -> f32 { let d = abs(p - face.origin); return max(d.x, max(d.y, d.z)) * world.texel; }
${NO_SNOW_WGSL}`;
export const withSnow = code => code.replace(NO_SNOW_WGSL, SNOW_WGSL), snowShader = () => withSnow(snowOnThings(HEAD)); // the same program with thick snow

// ------------------------------------------------------------------ ground
// the look of the ground, shared by the flat planes and by the slopes
const SOIL = (U0, V1, W, H, K) => /* wgsl */ `
const GW: i32 = ${W * K}; const GH: i32 = ${H * K};
fn cls(p: vec2f) -> u32 {
    let c = vec2i(floor((p - vec2f(${f(U0)}, ${f(-V1)})) * ${f(K)}));
    if (c.x < 0 || c.y < 0 || c.x >= GW || c.y >= GH) { return select(12u, 0u, h21(floor(p / vec2f(170.0, 120.0))) < 0.45); }
    return textureLoad(classTex, c, 0).r & 31u;
}
fn who(p: vec2f) -> u32 { // 0 = plane at height 0, 1..6 = plane at a lower level, 7 = slope made of triangles
    let c = vec2i(floor((p - vec2f(${f(U0)}, ${f(-V1)})) * ${f(K)})); if (c.x < 0 || c.y < 0 || c.x >= GW || c.y >= GH) { return 0u; } return textureLoad(classTex, c, 0).r >> 5u;
}
fn levelY(i: u32) -> f32 { return select(-world.ground[69u + (max(i, 1u) - 1u) / 4u][(max(i, 1u) - 1u) % 4u], 0.0, i == 0u); }
fn canopy(p: vec2f) -> f32 { let c = vec2i(floor(p - vec2f(${f(U0)}, ${f(-V1)}))); if (c.x < 0 || c.y < 0 || c.x >= ${W} || c.y >= ${H}) { return 0.0; } return textureLoad(canopyTex, c, 0).r; }
fn low(c: u32) -> f32 { if (c == 2u) { return ${f(ROAD)}; } if (c == 6u) { return ${f(WATER)}; } return 0.0; }
fn grassy(c: u32) -> f32 { // height of the blades in metres
    switch (c) { case 1u: { return 0.085; } case 0u: { return 0.125; } case 14u: { return 0.11; } case 18u: { return 0.125; } case 12u: { return select(0.0, 0.12, world.season > 0.5 && world.season < 2.5); } case 8u: { return 0.02; } default: { return 0.0; } }
}
fn line(x: f32, w: f32, fp: f32) -> f32 { return select(0.0, clamp(1.6 - fp / w, 0.0, 1.0), x < max(w, fp * 0.5)); } // joint that fades when it gets thinner than a texel
fn surface(c0: u32, p: vec2f, fp: f32) -> vec3f { // colour of flat ground
    let base = world.ground[c0 * 3u].rgb; let dark = world.ground[c0 * 3u + 1u].rgb; let lite = world.ground[c0 * 3u + 2u].rgb;
    let g = h21(floor(p * 20.0)); let g2 = h21(floor(p * 7.0) + 91.0); let big = vn(p * 0.35); var col = base; var seam = 0.0;
    let fine = clamp(1.4 - fp * 14.0, 0.0, 1.0);
    switch (c0) {
        case 2u: { let a = h21(floor(p * 34.0)); col = sh(base, (vn(p * 0.10) - 0.5) * 0.045 + (vn(p * vec2f(0.9, 0.9)) - 0.5) * 0.018 + ((a - 0.5) * 0.035 + select(0.0, 0.05, a > 0.965)) * fine); }
        case 3u: { let q = p / 3.0; let id = floor(q); let e = min(fract(q.x), fract(q.y)) * 3.0; seam = line(e, 0.05, fp); col = sh(base, (h21(id) - 0.5) * 0.035 + (g - 0.5) * 0.03 * fine); }
        case 4u: { let q = p / 0.8; let id = floor(q); let e = min(fract(q.x), fract(q.y)) * 0.8; seam = line(e, 0.035, fp); let big8 = floor(p / 8.0); let edge = min(p.x - big8.x * 8.0, p.y - big8.y * 8.0); col = mix(base, lite, step(0.72, h21(id))); col = mix(col, dark, step(0.9, h21(id + 7.0)) * 0.55); if (edge < 0.8) { col = mix(world.ground[15].rgb, vec3f(0.62, 0.52, 0.46), 0.75); } col = sh(col, (g - 0.5) * 0.028 * fine); }
        case 5u: { let r = floor(p.y / 0.16); let x = p.x / 0.32 + 0.5 * (r - 2.0 * floor(r * 0.5)); let id = vec2f(floor(x), r); let e = min(fract(x) * 0.32, fract(p.y / 0.16) * 0.16); seam = line(e, 0.028, fp); let k = h21(id); col = mix(mix(base, lite, step(0.7, k)), dark, step(k, 0.25)); col = mix(col, base, 1.0 - clamp(1.6 - fp / 0.16, 0.0, 1.0)); }
        case 19u: { let q = p / 0.34; let r = floor(q.y); let x = q.x + 0.5 * (r - 2.0 * floor(r * 0.5)); let id = vec2f(floor(x), r); let l = length(vec2f(fract(x), fract(q.y)) - 0.5 + (h21(id) - 0.5) * 0.15); seam = select(0.0, clamp(1.6 - fp / 0.12, 0.0, 1.0), l > 0.44); col = mix(mix(base, lite, h21(id + 3.0)), dark, step(h21(id + 5.0), 0.2)); }
        case 7u, 9u, 10u, 15u: { col = sh(base, (g - 0.5) * 0.045 * fine + (vn(p * 0.2) - 0.5) * 0.025); }
        case 8u: { let s = floor(p.y / 5.0); col = sh(base, (s - 2.0 * floor(s * 0.5) - 0.5) * 0.035 + (g - 0.5) * 0.05 * fine + (h21(floor(p * 60.0)) - 0.5) * 0.03 * fine); }
        case 12u: { let a = fract(p.x / 0.7); let on = step(a, 0.5); col = mix(dark, mix(base, lite, step(0.6, g2)), mix(0.6, on, clamp(1.6 - fp / 0.35, 0.0, 1.0))); }
        case 16u: { let r = floor(p.y / 0.2); let q = p.x / 0.4 + 0.5 * (r - 2.0 * floor(r * 0.5)); let k = h21(vec2f(r, floor(q)) + 5.0); let far = clamp(1.6 - fp / 0.2, 0.0, 1.0); seam = max(line(min(fract(p.y / 0.2), 1.0 - fract(p.y / 0.2)) * 0.2, 0.013, fp), line(min(fract(q), 1.0 - fract(q)) * 0.4, 0.013, fp)) * 1.15; col = sh(vec3f(0.66, 0.615, 0.545), (k - 0.5) * 0.10 * far + (vn(p * 0.35) - 0.5) * 0.07); }
        case 17u: { let id = floor(p.x / 0.18); seam = line(fract(p.x / 0.18) * 0.18, 0.022, fp); col = mix(base, lite, h21(vec2f(id, floor(p.y / 2.2 + h21(vec2f(id, 3.0)))))); }
        case 23u: { let q = p / 0.26; let id = floor(q); let up = (id.x + id.y) - 2.0 * floor((id.x + id.y) * 0.5) > 0.5; let f = select(fract(q), fract(q).yx, up); let half = floor(f.y * 2.0); let e = min(min(f.x, 1.0 - f.x) * 0.26, min(fract(f.y * 2.0), 1.0 - fract(f.y * 2.0)) * 0.13); let k = h21(id * 2.0 + half * 0.7); seam = line(e, 0.014, fp) * 1.5; col = sh(vec3f(0.585, 0.575, 0.565), ((k - 0.5) * 0.10 + select(0.0, -0.05, k < 0.14)) * clamp(1.6 - fp / 0.13, 0.0, 1.0) + (g - 0.5) * 0.03 * fine + (vn(p * 0.5) - 0.5) * 0.04); }
        case 20u: { let e = min(fract(p.x), fract(p.y)); seam = line(e, 0.03, fp); col = sh(vec3f(0.74, 0.72, 0.67), (h21(floor(p)) - 0.5) * 0.05 + (g - 0.5) * 0.03 * fine); }
        case 24u, 25u: { let a = h21(floor(p * 34.0)); col = sh(select(vec3f(0.325, 0.306, 0.388), vec3f(0.51, 0.212, 0.188), c0 == 25u), (vn(p * 0.10) - 0.5) * 0.05 + (vn(p * 0.9) - 0.5) * 0.025 + ((a - 0.5) * 0.035 + select(0.0, 0.05, a > 0.965)) * fine); }
        case 26u: { let c = p + vec2f(210.4, 195.6); let r = length(c); let q = p / 0.6; let e = min(fract(q.x), fract(q.y)) * 0.6; seam = line(e, 0.022, fp) * 0.7;
            if (r < 70.0) { let w = (abs(fract(c / 6.62 + 0.5) - 0.5)) * 6.62; col = sh(vec3f(0.73, 0.735, 0.725), (h21(floor(q)) - 0.5) * 0.045); if (min(w.x, w.y) < 0.17) { col = vec3f(0.41, 0.43, 0.45); }
                if (r < 20.6) { let a = atan2(c.y, c.x) / 0.3926991; let d = abs(fract(a + 0.5) - 0.5) * 0.3926991 * r; col = sh(vec3f(0.80, 0.71, 0.62), (h21(floor(q)) - 0.5) * 0.045); if (r < 11.9) { col = vec3f(0.76, 0.74, 0.70); } if (r > 20.3 || abs(r - 12.0) < 0.17 || (r > 12.0 && d < 0.15)) { col = vec3f(0.55, 0.47, 0.42); } } }
            else { let w = vec2f(abs(fract((p.x + 104.6) / 4.7 + 0.5) - 0.5) * 4.7, abs(fract((p.y + 93.6) / 8.2 + 0.5) - 0.5) * 8.2); let t = vec2f(p.x / 0.9, p.y / 0.3); let b = vec2f(floor(t.x + 0.5 * floor(t.y)), floor(t.y)); let k = h21(b); col = sh(vec3f(0.70, 0.685, 0.65), (k - 0.5) * 0.075 + select(0.0, -0.05, k < 0.12)); seam = line(min(fract(t.y) * 0.3, fract(t.x + 0.5 * floor(t.y)) * 0.9), 0.02, fp); if (min(w.x, w.y) < 0.15) { col = vec3f(0.56, 0.55, 0.53); } }
            col = sh(col, (g - 0.5) * 0.03 * fine); }
        case 27u: { let q = p / 0.24; let id = floor(q); let up = (id.x + id.y) - 2.0 * floor((id.x + id.y) * 0.5) > 0.5; let f = select(fract(q), fract(q).yx, up); let half = floor(f.y * 2.0); let e = min(min(f.x, 1.0 - f.x) * 0.24, min(fract(f.y * 2.0), 1.0 - fract(f.y * 2.0)) * 0.12); seam = line(e, 0.012, fp) * 1.4; let far = clamp(1.6 - fp / 0.13, 0.0, 1.0); let k = h21(id); let k2 = h21(id * 2.0 + half * 0.7); col = sh(mix(vec3f(0.485, 0.375, 0.355), select(vec3f(0.50, 0.33, 0.31), vec3f(0.47, 0.445, 0.44), k < 0.45), far), (k2 - 0.5) * 0.07 * far); }
        case 31u: { let r = floor(p.y / 0.12); let q = p.x / 0.24 + 0.5 * (r - 2.0 * floor(r * 0.5)); let k = h21(vec2f(r, floor(q)) + 3.0); let far = clamp(1.6 - fp / 0.13, 0.0, 1.0); seam = max(line(min(fract(p.y / 0.12), 1.0 - fract(p.y / 0.12)) * 0.12, 0.011, fp), line(min(fract(q), 1.0 - fract(q)) * 0.24, 0.011, fp)) * 1.2; col = sh(vec3f(0.60, 0.60, 0.61), (k - 0.5) * 0.10 * far + (vn(p * 0.5) - 0.5) * 0.06); }
        case 29u: { let r = floor(p.x / 0.115); let q = p.y / 0.23 + 0.5 * (r - 2.0 * floor(r * 0.5)); let k = h21(vec2f(r, floor(q))); let bd = abs(fract((p + vec2f(-117.0, 226.6)) / 3.45 + 0.5) - 0.5) * 3.45; let far = clamp(1.6 - fp / 0.13, 0.0, 1.0); seam = max(line(min(fract(p.x / 0.115), 1.0 - fract(p.x / 0.115)) * 0.115, 0.010, fp), line(min(fract(q), 1.0 - fract(q)) * 0.23, 0.010, fp)) * 1.1; col = sh(select(vec3f(0.645, 0.555, 0.505), vec3f(0.585, 0.435, 0.395), min(bd.x, bd.y) < 0.18), (k - 0.5) * 0.085 * far + (vn(p * 0.45) - 0.5) * 0.06); }
        case 30u: { let far = clamp(1.6 - fp / 0.16, 0.0, 1.0);
            if (p.x > 148.0 && p.x < 172.3 && p.y < -240.9 && p.y > -319.2) { // square in front of the canteen, photo no. 23: pale grey bricks laid in squares of 24 cm, bands of pink ones every 5 m
                let q = (p + vec2f(-155.13, 261.72)) / 0.24; let id = floor(q); let up = (id.x + id.y) - 2.0 * floor((id.x + id.y) * 0.5) > 0.5; let f = select(fract(q), fract(q).yx, up); let hf = floor(f.y * 2.0); let e = min(min(f.x, 1.0 - f.x) * 0.24, min(fract(f.y * 2.0), 1.0 - fract(f.y * 2.0)) * 0.12); let k = h21(id * 2.0 + hf * 0.7);
                let bz = abs(fract((p.y + 261.72) / 5.0 + 0.5) - 0.5) * 5.0; let bx = abs(fract((p.x - 155.13) / 9.0 + 0.5) - 0.5) * 9.0; let pink = bz < 0.48 || bx < 0.36; seam = line(e, 0.02, fp) * 1.3;
                col = sh(select(vec3f(0.665, 0.655, 0.625), vec3f(0.655, 0.505, 0.475), pink), (k - 0.5) * 0.055 * far + select(0.0, -0.03, k < 0.12) * far + (vn(p * 0.35) - 0.5) * 0.05); }
            else { let q = p / 0.3; let id = floor(q); let e = fract(q); let k = h21(id); let pk = h21(floor(p / vec2f(1.5, 1.2)) + 7.0) + (k - 0.5) * 0.35 * far + (vn(p * 0.14) - 0.5) * 0.9; seam = max(line(min(e.x, 1.0 - e.x) * 0.3, 0.014, fp) * 1.5, line(min(e.y, 1.0 - e.y) * 0.3, 0.009, fp) * 0.9); col = sh(select(vec3f(0.605, 0.555, 0.52), vec3f(0.635, 0.475, 0.415), pk > 0.42), (k - 0.5) * 0.06 * far + (vn(p * 0.6) - 0.5) * 0.05); } }
case 28u: { let n1 = vn(p * 0.55) * 0.6 + vn(p * 1.7) * 0.4; let k = g2 * 0.5 + g * 0.5; col = mix(vec3f(0.56, 0.44, 0.30), vec3f(0.43, 0.33, 0.23), step(0.55, k)); col = mix(col, vec3f(0.66, 0.54, 0.38), step(0.86, g) * fine); if (n1 + (g2 - 0.5) * 0.22 > 0.60) { col = mix(world.ground[3].rgb, world.ground[4].rgb, step(0.5, g2)); col = mix(col, vec3f(0.50, 0.46, 0.26), 0.25); } }
        case 21u: { let q = floor(p / 0.6 + h21(floor(p / 1.7)) * 0.5); col = sh(vec3f(0.60, 0.58, 0.53), (h21(q) - 0.5) * 0.16 + (g - 0.5) * 0.04 * fine); }
        default: { let k = big * 0.6 + g2 * 0.4; col = mix(mix(base, lite, step(0.66, k)), dark, step(k, 0.33)); col = sh(col, (g - 0.5) * 0.05 * fine); }
    }
    return sh(col, -0.13 * seam);
}
fn snowOn(c0: u32, p: vec2f) -> f32 { // how much of the ground the snow hides
    if (world.snow <= 0.0) { return 0.0; }
    let n = vn(p * 0.45) * 0.6 + vn(p * 1.9) * 0.28 + h21(floor(p * 16.0)) * 0.12; let shade = canopy(p) * 0.25;
    var t = 0.0; if (deep() > 0.0 && c0 == 6u) { let y = snowAt(p).y; if (y >= 0.0) { return step(0.012, y); } }
    switch (c0) { case 0u, 1u, 14u, 18u, 12u: { t = 0.93 - shade; } case 11u, 13u: { t = 0.72; } case 3u, 7u, 8u, 9u, 10u, 15u: { t = 0.42; } case 4u, 19u, 17u: { t = 0.36; } case 5u, 20u, 21u: { t = 0.46; } case 2u: { t = 0.27; } case 22u: { t = 0.16; } case 6u: { t = 0.5; } default: { t = 0.4; } }
    return step(n, mix(t * min(world.snow, 1.0), 1.05, deep()));
}
fn turf(c: u32, p: vec3f, n: vec3f, tx: f32, fp: f32, k0: u32) -> Gbuf { // colour of everything but water
    var kind = k0; var eid = 1u; var col: vec3f;
    col = surface(c, p.xz, fp); let flat0 = col;
    let ca = canopy(p.xz); let gh = grassy(c);
    if (gh > 0.0) { // the roots, as in the original demo: darker and with a hue that wanders
        let hv = h21(floor(p.xz * 10.0)) - 0.5; let bare = step(0.86, vn(p.xz * 0.6) * 0.75 + h21(floor(p.xz * 15.0)) * 0.25 + select(0.0, 0.12, c == 0u)); var l = toOKLab(world.ground[c * 3u].rgb); l = vec3f(l.x * 0.86 + hv * 0.02, l.y + hv * 0.02, l.z - 0.01 + hv * 0.02); col = mix(fromOKLab(l), world.ground[c * 3u + 1u].rgb, bare * 0.8);
        if (tx > 0.12) { col = mix(col, flat0, 0.6); }
    }
    if (world.season > 1.5 && world.season < 2.5 && ca > 0.0 && c != 6u) { let q = floor(p.xz * 9.0); if (h21(q + 17.0) < ca * select(0.10, 0.34, gh > 0.0)) { let k = h21(q + 5.0); col = mix(vec3f(0.80, 0.60, 0.16), vec3f(0.72, 0.36, 0.13), step(0.6, k)); col = sh(col, (k - 0.5) * 0.12); } }
    if (world.season < 0.5 && ca > 0.0) { let q = floor(p.xz * 11.0); if (h21(q + 29.0) < ca * 0.05) { col = vec3f(0.93, 0.76, 0.82); } }
    if (deep() > 0.0 && snowOn(c, p.xz) > 0.5) {
        var g = snowGround(p, n); let air = smoothstep(28.0, 75.0, face.origin.y - p.y); // from the air the roads have to be found again: driven snow is darker, paving a little
        if (air > 0.0 && c != 6u && gh <= 0.0) { let k = air * select(0.14, 0.62, c == 2u) * (0.75 + 0.5 * vn(p.xz * 0.35)); g.albedo = vec4f(mix(g.albedo.rgb, vec3f(0.55, 0.60, 0.68), k), 1.0); } return g;
    }
    if (snowOn(c, p.xz) > 0.5) { let g = h21(floor(p.xz * 18.0)); col = sh(vec3f(0.89, 0.925, 0.96), (vn(p.xz * 0.8) - 0.5) * 0.05 + (g - 0.5) * 0.025); if (c == 2u) { col = sh(col, -0.10); } kind |= 5u; eid = 7u; }
    else if (c == 20u) { eid = 20u; }
    return gout(col, n, p, kind, 0.0, eid);
}
fn blade(p: vec3f, y: f32, c: u32, gh: f32) -> Gbuf { // one layer of grass, y above the soil
    var t = y / gh; let h = h21(floor(p.xz * 80.0)); var snowy = false;
    if (world.snow > 0.5) { let sn = (0.035 + 0.035 * vn(p.xz * 1.3)) * snowOn(c, p.xz); if (y <= sn) { let g = h21(floor(p.xz * 18.0)); return gout(sh(vec3f(0.89, 0.925, 0.96), (vn(p.xz * 0.8) - 0.5) * 0.05 + (g - 0.5) * 0.025), vec3f(0.0, 1.0, 0.0), p, 5u, 0.0, 7u); } t = t * 1.25 + 0.25; snowy = true; }
    if (h < t) { discard; }
    let e = 0.16 + h21(floor(p.xz * 15.0)) * 0.12; // a ragged edge towards paving
    if (grassy(cls(p.xz + vec2f(e, 0.0))) <= 0.0 || grassy(cls(p.xz - vec2f(e, 0.0))) <= 0.0 || grassy(cls(p.xz + vec2f(0.0, e))) <= 0.0 || grassy(cls(p.xz - vec2f(0.0, e))) <= 0.0) { if (h21(floor(p.xz * 15.0) + 3.0) < 0.5 + t * 0.5) { discard; } }
    if (vn(p.xz * 0.6) * 0.75 + h21(floor(p.xz * 15.0)) * 0.25 + select(0.0, 0.12, c == 0u) > 0.86) { discard; }
    let hv = h21(floor(p.xz * 10.0)) - 0.5; let l0 = toOKLab(world.ground[c * 3u].rgb);
    var col = fromOKLab(vec3f(mix(l0.x * 0.86, l0.x * 1.07, t) + hv * 0.024, l0.y + hv * 0.02, mix(l0.z - 0.01, l0.z + 0.012, t) + hv * 0.02));
    if (world.season < 1.5 && t > 0.3) { let q = floor(p.xz * 14.0); let fl = h21(q + 55.0); if (fl > select(0.996, 0.982, c == 0u) && vn(p.xz * 0.2) > 0.45) { col = mix(vec3f(0.96, 0.86, 0.3), select(vec3f(0.95, 0.95, 0.92), vec3f(0.72, 0.55, 0.86), h21(q) > 0.5), step(0.5, h21(q + 9.0))); } }
    return gout(col, vec3f(0.0, 1.0, 0.0), p, 0u, 0.0, 1u);
}
`;
export const groundShader = (U0, V1, W, H, K) => /* wgsl */ `
${HEAD}
${SOIL(U0, V1, W, H, K)}
struct V { @builtin(position) pos: vec4f, @location(0) wp: vec3f, @location(1) @interpolate(flat) t: f32 }
@vertex fn vsPlane(@builtin(vertex_index) i: u32, @builtin(instance_index) l: u32) -> V { let q = array(vec2f(-1.0, -1.0), vec2f(1.0, -1.0), vec2f(1.0, 1.0), vec2f(-1.0, -1.0), vec2f(1.0, 1.0), vec2f(-1.0, 1.0))[i]; let e = select(900.0, 5000.0, l == 0u); let w = vec3f(q.x * e, levelY(l), q.y * e); var o: V; o.pos = face.viewProj * vec4f(w, 1.0); o.wp = w; o.t = f32(l); return o; }
@vertex fn vsShell(@builtin(vertex_index) i: u32, @builtin(instance_index) l: u32) -> V { let q = array(vec2f(-1.0, -1.0), vec2f(1.0, -1.0), vec2f(1.0, 1.0), vec2f(-1.0, -1.0), vec2f(1.0, 1.0), vec2f(-1.0, 1.0))[i]; let t = f32(l % 8u + 1u) / 8.0; let w = vec3f(face.origin.x + q.x * 80.0, levelY(l / 8u) + t * 0.125, face.origin.z + q.y * 80.0); var o: V; o.pos = face.viewProj * vec4f(w, 1.0); o.wp = w; o.t = f32(l / 8u); return o; }

struct GOut { @location(0) albedo: vec4f, @location(1) normal: vec4f, @location(2) radial: f32, @location(3) eid: u32, @builtin(frag_depth) depth: f32 }
fn fin(g: Gbuf, p: vec3f) -> GOut { let c = face.viewProj * vec4f(p, 1.0); var o: GOut; o.albedo = g.albedo; o.normal = g.normal; o.radial = g.radial; o.eid = g.eid; o.depth = c.z / c.w; return o; }

@fragment fn fsPlane(in: V) -> GOut {
    var p = in.wp; if (who(p.xz) != u32(in.t + 0.5)) { discard; } let y0 = p.y; let v = normalize(in.wp - face.origin); var c = cls(p.xz); let d = low(c); let tx = texelAt(p); let fp = tx / sqrt(max(abs(v.y), 0.02));
    let up = vec3f(0.0, 1.0, 0.0);
    if (deep() > 0.0 && v.y < -0.003 && snowAt(p.xz).y >= 0.0) { // thick snow: follow the view ray until it goes into it
        let N = marches(); let back = min(1.15 / -v.y, 20.0); let under = (d + 0.02) / -v.y; var a = back; var b = 0.0; for (var i = 0; i <= N; i++) { let s = back - (back + under) * f32(i) / f32(N); let q = p - v * s; b = s; if (q.y <= snowTop(q.xz)) { break; } a = s; }
        if ((p - v * b).y <= snowTop((p - v * b).xz)) { for (var i = 0; i < 6; i++) { let s = (a + b) * 0.5; let q = p - v * s; if (q.y <= snowTop(q.xz)) { b = s; } else { a = s; } } let q = p - v * b; let qc = cls(q.xz); if (qc != 6u || snowOn(6u, q.xz) > 0.5) { return fin(turf(qc, q, up, tx, fp, 0u), q); } }
    }
    if (d > 0.0 && v.y < 0.0) { // roads and water lie lower than the plane: follow the view ray down, a kerb or bank may be in the way
        let full = v * (d / -v.y); let run = length(full.xz); let n = min(24.0, ceil(run / 0.125)); var hit = 0.0; var last = p;
        if (run < 40.0) { for (var i = 1.0; i <= n; i += 1.0) { let q = p + full * (i / n); if (cls(q.xz) != c) { hit = i; break; } last = q; } }
        if (hit > 0.0) { // side of the kerb
            let q = p + full * (hit / n); let e = 0.25; let gx = f32(low(cls(q.xz + vec2f(e, 0.0))) > 0.0) - f32(low(cls(q.xz - vec2f(e, 0.0))) > 0.0); let gz = f32(low(cls(q.xz + vec2f(0.0, e))) > 0.0) - f32(low(cls(q.xz - vec2f(0.0, e))) > 0.0);
            var nn = vec3f(gx, 0.0, gz); if (dot(nn, nn) < 0.5) { nn = -vec3f(v.x, 0.0, v.z); } nn = normalize(nn);
            var kc = sh(vec3f(0.66, 0.64, 0.6), (h21(floor(last.xz + 0.5)) - 0.5) * 0.06 + (h21(floor(vec2f(last.x + last.z, last.y) * 24.0)) - 0.5) * 0.04); if (c == 6u) { kc = sh(vec3f(0.5, 0.48, 0.43), (h21(floor(vec2f(last.x + last.z, last.y * 2.0) * 3.0)) - 0.5) * 0.14 - 0.10 * smoothstep(-0.1, -0.42, last.y - y0)); }
            return fin(gout(kc, nn, last, 0u, 0.0, 20u), last);
        }
        p = p + full;
    }
    var kind = 0u; var col: vec3f;
    if (d > 0.0) { // shadow of the kerb itself on the road
        let s = world.sunDir; if (s.y > 0.02) { let run = s.xz / s.y * d; let L = length(run); let n = min(10.0, ceil(L / 0.1)); for (var i = 1.0; i <= n; i += 1.0) { if (low(cls(p.xz + run * (i / n))) < 0.01) { kind = 8u; break; } } }
    }
    if (c == 6u) {
        let g = h21(floor(p.xz * 10.0));
        if (world.snow > 0.5) { let cr = abs(vn(p.xz * 0.22) - 0.5) < 0.008 || abs(vn(p.xz * 0.4 + 71.0) - 0.5) < 0.006; col = sh(vec3f(0.66, 0.78, 0.85), (vn(p.xz * 0.3) - 0.5) * 0.08 + (g - 0.5) * 0.02 + select(0.0, 0.09, cr)); if (snowOn(6u, p.xz) > 0.5) { col = vec3f(0.90, 0.93, 0.96); return fin(gout(col, up, p, kind | 5u, 0.0, 7u), p); } return fin(gout(col, up, p, kind | 4u, 0.0, 6u), p); }
        col = sh(world.ground[18].rgb, (vn(p.xz * 0.15) - 0.5) * 0.05); return fin(gout(col, up, p, 1u, 0.0, 6u), p);
    }
    return fin(turf(c, p, up, tx, fp, kind), p);
}
@fragment fn fsShell(in: V) -> Gbuf {
    let p = in.wp; if (who(p.xz) != u32(in.t + 0.5)) { discard; } let c = cls(p.xz); let gh = grassy(c); if (gh <= 0.0) { discard; }
    if (length(p.xz - face.origin.xz) > 78.0) { discard; }
    return blade(p, p.y - levelY(u32(in.t + 0.5)), c, gh);
}`;

// ------------------------------------------------------------------ walls, roofs, props
export const solidShader = (U0, V1, W, H, K) => /* wgsl */ `
${HEAD}
${SOIL(U0, V1, W, H, K)}
struct V { @builtin(position) pos: vec4f, @location(0) wp: vec3f, @location(1) uv: vec2f, @location(2) n: vec3f, @location(3) @interpolate(flat) m: u32 }
@vertex fn vs(@location(0) p: vec3f, @location(1) uv: vec2f, @location(2) n: vec4f, @location(3) m: u32) -> V { var o: V; o.pos = face.viewProj * vec4f(p, 1.0); o.wp = p; o.uv = uv; o.n = n.xyz; o.m = m; return o; }
const WIN = array<vec4f, 12>(${WIN.map(w => `vec4f(${w.map(f).join(', ')})`).join(', ')});
const BASE = array<vec3f, 12>(vec3f(0.60, 0.29, 0.23), vec3f(0.69, 0.40, 0.37), vec3f(0.55, 0.57, 0.59), vec3f(0.33, 0.42, 0.49), vec3f(0.86, 0.84, 0.785), vec3f(0.80, 0.72, 0.58), vec3f(0.47, 0.325, 0.29), vec3f(0.56, 0.38, 0.30), vec3f(0.42, 0.58, 0.68), vec3f(0.56, 0.28, 0.23), vec3f(0.70, 0.70, 0.685), vec3f(0.62, 0.17, 0.14));

fn wallCol(id: u32, x: f32, y: f32, fp: f32, seed: f32) -> vec3f { return wallPat(id, BASE[min(id, 11u)], x, y, fp, seed); }
fn wallPat(id: u32, b: vec3f, x: f32, y: f32, fp: f32, seed: f32) -> vec3f { // x, y in metres along the wall
    let g = h21(floor(vec2f(x, y) * 20.0) + seed); let fine = clamp(1.4 - fp * 14.0, 0.0, 1.0); let stain = (vn(vec2f(x * 0.5, y * 0.16) + seed) - 0.5) * 0.045;
    if (id == 0u || id == 9u || id == 1u || id == 7u || id == 6u) { // bricks, a little larger than life so that they survive as pixels
        let r = floor(y / 0.125); let q = x / 0.36 + 0.5 * (r - 2.0 * floor(r * 0.5)); let bid = vec2f(floor(q), r + seed); let k = h21(bid); let e = min(fract(q) * 0.36, fract(y / 0.125) * 0.125); let vis = clamp(1.7 - fp / 0.10, 0.0, 1.0);
        var c = sh(b, stain + (k - 0.5) * 0.065 * vis + select(0.0, -0.04, k < 0.10) * vis); c = mix(c, mix(b, vec3f(0.72, 0.68, 0.62), 0.42), line(e, 0.022, fp) * 0.75 * vis); return sh(c, (g - 0.5) * 0.02 * fine);
    }
    if (id == 8u) { let e = fract(x / 0.3); return sh(b, stain * 0.6 + select(0.0, select(-0.06, 0.05, e < 0.35), e < 0.6) * clamp(1.6 - fp / 0.15, 0.0, 1.0)); }
    if (id == 2u) { let r = floor(y / 0.6); let q = x / 1.2 + 0.5 * (r - 2.0 * floor(r * 0.5)); let e = min(fract(q) * 1.2, fract(y / 0.6) * 0.6); return sh(b, stain + (h21(vec2f(floor(q), r + seed)) - 0.5) * 0.05 + (g - 0.5) * 0.03 * fine - 0.09 * line(e, 0.03, fp)); }
    if (id == 3u) { return sh(vec3f(0.55, 0.58, 0.61), stain); }
    if (id == 12u) { let q = vec2f(x, y) / vec2f(0.30, 0.15); let e = min(fract(q.x) * 0.30, fract(q.y) * 0.15); let vis = clamp(1.7 - fp / 0.11, 0.0, 1.0); return sh(b, stain * 0.6 + (h21(floor(q) + seed) - 0.5) * 0.05 * vis - 0.05 * line(e, 0.02, fp) * vis); }
    if (id == 11u) { let e = fract(x / 0.25) * 0.25; return sh(b, stain + (h21(vec2f(floor(x / 0.25), seed)) - 0.5) * 0.06 - 0.08 * line(e, 0.025, fp)); }
    return sh(b, stain + (g - 0.5) * 0.03 * fine);
}
@fragment fn fs(in: V) -> Gbuf {
    let n = normalize(in.n); var n2 = n; let id = in.m & 63u; let p = in.wp; let fp = texelAt(p); let v = normalize(p - face.origin); let fine = clamp(1.4 - fp * 14.0, 0.0, 1.0);
    if (id == 52u) { let c0 = cls(p.xz); return turf(c0, p, n, fp, fp, 0u); } // slope of the land
    if (id == 53u) { let c0 = cls(p.xz); let gh = grassy(c0); if (gh <= 0.0 || in.uv.x * 0.125 > gh) { discard; } return blade(p, in.uv.x * 0.125, c0, gh); }
    if (id < 12u || id == 40u) {
        let own = id == 40u; let si = ((in.m >> 8u) & 255u) * 4u; let s0 = world.style[si]; let s1 = world.style[si + 1u]; let s2 = world.style[si + 2u]; let s3 = world.style[si + 3u];
        let bw = f32((in.m >> 8u) & 255u) / 20.0; let fh = select(f32((in.m >> 16u) & 255u) / 20.0, s0.y + 0.9, own); let seed = f32(in.m >> 24u);
        if (!own && (in.m & 64u) != 0u) { return gout(wallCol(id, in.uv.x, p.y, fp, seed), n, p, 0u, 0.0, 40u + id); }
        let bay = select(floor(in.uv), vec2f(f32((in.m >> 16u) & 255u), seed), own); let q = fract(in.uv) * vec2f(bw, fh); let W = select(WIN[min(id, 11u)], vec4f(s0.x, s0.y, 0.7, s0.z), own); let ww = select(min(W.x, bw - 0.5), s0.x, own); let wh = select(min(W.y, fh - W.z - 0.25), s0.y, own); let a = vec2f((bw - ww) * 0.5, W.z); let t = select(q - a, in.uv, own); let r = h21(bay + seed * 3.1);
        let wx = in.uv.x * bw;
        if (!own && (ww < 0.3 || t.x < 0.0 || t.y < 0.0 || t.x > ww || t.y > wh)) {
            var c = wallCol(id, wx, p.y, fp, seed); // stone lintel over brick windows
            if ((id == 0u || id == 1u) && t.y > wh && t.y < wh + 0.2 && t.x > -0.15 && t.x < ww + 0.15) { c = sh(vec3f(0.80, 0.76, 0.68), (h21(floor(vec2f(wx, p.y) * 20.0)) - 0.5) * 0.03); }
            // rain streaks under the sills
            if (t.y < 0.0 && t.x > -0.1 && t.x < ww + 0.1) { c = sh(c, -0.035 * h21(vec2f(floor(wx * 9.0), bay.y + seed)) * smoothstep(-0.9, 0.0, t.y)); }
            return gout(c, n, p, 0u, 0.0, 40u + id);
        }
        // the opening is a real hole: follow the view ray to the glass or to the side of the hole
        let T = vec3f(n.z, 0.0, -n.x); let V3 = vec3f(dot(v, T), v.y, max(-dot(v, n), 0.02)); let D = W.w; let e = t + V3.xy / V3.z * D; var k = D / V3.z; var nn = n; var glass = true;
        let tx = select((0.0 - t.x) / V3.x, (ww - t.x) / V3.x, V3.x > 0.0); let ty = select((0.0 - t.y) / V3.y, (wh - t.y) / V3.y, V3.y > 0.0);
        if (e.x < 0.0 || e.x > ww || e.y < 0.0 || e.y > wh) { glass = false; if (tx < ty) { k = tx; nn = select(T, -T, V3.x > 0.0); } else { k = ty; nn = vec3f(0.0, select(1.0, -1.0, V3.y > 0.0), 0.0); } }
        let hp = p + v * k; let h = t + V3.xy * k; let dep = V3.z * k; var fl = 0u;
        let S = world.sunDir; let sn = dot(S, n); if (sn > 0.01) { let o = h + vec2f(dot(S, T), S.y) / sn * dep; if (o.x < 0.0 || o.x > ww || o.y < 0.0 || o.y > wh) { fl = 8u; } } else { fl = 8u; }
        if (!glass) { var c = vec3f(0.80, 0.78, 0.73); if (own) { c = sh(s3.rgb, (h21(floor(hp.xz * 20.0) + floor(hp.y * 20.0)) - 0.5) * 0.02); } else if (id == 3u) { c = wallCol(id, wx, p.y, fp, seed); } if (nn.y > 0.5 && world.snow > 0.5 && dep < D * 0.8) { return gout(vec3f(0.89, 0.92, 0.95), nn, hp, fl | 5u, 0.0, 61u); } return gout(sh(c, -0.02), nn, hp, fl, 0.0, 60u); }
        // frame and bars
        let fw = max(select(0.055, s1.w, own), fp * 0.55); let cols = select(select(select(2.0, 3.0, ww > 1.95), 2.0, id == 3u), s0.w, own); let cw = ww / cols; let bx = min(fract(h.x / cw), 1.0 - fract(h.x / cw)) * cw; let top = wh * select(select(0.68, 0.62, id == 3u), s2.w, own && s2.w < 1.0); let rows = select(1.0, s2.w, own && s2.w >= 1.0); let by = min(fract(h.y / wh * rows), 1.0 - fract(h.y / wh * rows)) * wh / rows; let hb = select(abs(h.y - top), by, own && s2.w >= 1.0); let edge = min(min(h.x, ww - h.x), min(h.y, wh - h.y));
        if (edge < fw || bx < fw * 0.55 || hb < fw * 0.5) { let fc = select(select(vec3f(0.90, 0.895, 0.87), vec3f(0.36, 0.39, 0.42), id == 3u || id == 2u || id == 11u), s1.rgb, own); return gout(fc, n, hp, fl, 0.0, 62u); }
        // behind the glass: a room with back wall, floor, ceiling, curtains
        let lit = world.night > 0.02 && h21(bay * 1.7 + seed + 11.0) < 0.46; let room = vec2f(ww + 1.4, fh); let rd = 3.2 + r * 1.5; let rx = select((-0.7 - h.x) / V3.x, (ww + 0.7 - h.x) / V3.x, V3.x > 0.0); let ry = select((-W.z - h.y) / V3.y, (fh - W.z - 0.2 - h.y) / V3.y, V3.y > 0.0); let rz = rd / V3.z; let rt = min(rz, min(rx, ry)); let ip = vec3f(h, 0.0) + V3 * rt;
        var ic = select(select(vec3f(0.42, 0.41, 0.38), vec3f(0.30, 0.25, 0.20), V3.y < 0.0 && ry <= rt), vec3f(0.50, 0.48, 0.43) * (0.85 + 0.3 * r), rz <= rt); ic *= mix(1.0, 0.35, clamp(ip.z / rd, 0.0, 1.0)); if (rz <= rt) { let sh1 = h21(floor(vec2f(ip.x * 2.2, ip.y * 2.6)) + bay * 7.0); ic = mix(ic, vec3f(0.35 + sh1 * 0.3, 0.27 + sh1 * 0.18, 0.22), step(0.55, sh1) * step(ip.y, 1.1)); }
        let cu = 0.18 + 0.32 * h21(bay + seed + 5.0); if (select(r > 0.42, r < s3.w, own) && (h.x < ww * cu || h.x > ww * (1.0 - cu)) && id != 3u) { let cc = array<vec3f, 5>(vec3f(0.78, 0.74, 0.66), vec3f(0.55, 0.63, 0.70), vec3f(0.75, 0.62, 0.52), vec3f(0.62, 0.70, 0.60), vec3f(0.80, 0.78, 0.76))[u32(r * 97.0) % 5u]; ic = cc * (0.62 + 0.14 * sin(h.x * 34.0)); }
        if (lit) { let warm = mix(vec3f(1.0, 0.80, 0.50), vec3f(0.92, 0.96, 1.0), step(0.72, r)); return gout(clamp(ic * warm * 1.9 + warm * 0.12, vec3f(0.0), vec3f(1.0)), n, hp, 2u | 8u, world.night, 63u); }
        return gout(ic * select(vec3f(0.42, 0.52, 0.56), s2.rgb, own) + vec3f(0.02, 0.03, 0.04), n, hp, 2u | fl, 0.0, 63u);
    }
    let up = n.y > 0.35; let g = h21(floor(p.xz * 18.0) + floor(p.y * 18.0) * 7.0); var c = vec3f(0.5); var kind = 0u; var emi = 0.0; var eid = id; var hard = 0.45;
    if (id >= 16u && id < 26u) {
        let u = in.uv; let k = id - 16u; hard = 0.9;
        switch (k) {
            case 0u: { let e = fract(u.x / 1.0); c = sh(vec3f(0.42, 0.43, 0.44), (vn(u * 0.4) - 0.5) * 0.08 + (g - 0.5) * 0.05 * fine - 0.05 * line(e, 0.05, fp)); }
            case 1u: { c = sh(vec3f(0.30, 0.32, 0.35), (g - 0.5) * 0.05 * fine + (vn(u * 0.5) - 0.5) * 0.06); }
            case 2u: { let e = fract(u.x / 0.6); c = sh(vec3f(0.27, 0.50, 0.70), select(0.0, select(0.10, -0.09, e > 0.12), e < 0.24) * clamp(1.6 - fp / 0.12, 0.0, 1.0) + (vn(u * 0.3) - 0.5) * 0.04); }
            case 3u, 4u, 8u: { let b = select(select(vec3f(0.17, 0.25, 0.36), vec3f(0.53, 0.29, 0.24), k == 4u), vec3f(0.74, 0.37, 0.23), k == 3u); let r = floor(u.y / 0.34); let q = u.x / 0.28 + 0.5 * (r - 2.0 * floor(r * 0.5)); let e = fract(u.y / 0.34); let vis = clamp(1.7 - fp / 0.2, 0.0, 1.0); c = sh(b, (h21(vec2f(floor(q), r)) - 0.5) * 0.09 * vis + select(0.0, -0.12, e < 0.2) * vis + select(0.0, 0.05, e > 0.75) * vis - 0.05 * line(fract(q) * 0.28, 0.03, fp)); }
            case 5u: { let e = fract(u.x / 1.1); c = sh(vec3f(0.86, 0.865, 0.84), (vn(u * 0.25) - 0.5) * 0.05 - 0.07 * line(e, 0.04, fp)); }
            case 6u: { let q = u / vec2f(1.05, 1.75); let e = min(min(fract(q.x), 1.0 - fract(q.x)) * 1.05, min(fract(q.y), 1.0 - fract(q.y)) * 1.75); let i = min(fract(q.x * 6.0) / 6.0, fract(q.y * 10.0) / 10.0); c = sh(vec3f(0.16, 0.26, 0.42), 0.05 * line(i, 0.012, fp)); if (e < max(0.05, fp * 0.5)) { c = vec3f(0.74, 0.77, 0.80); } else { kind = 2u; } hard = 0.6; }
            case 7u: { c = sh(vec3f(0.77, 0.74, 0.68), (vn(u * 0.4) - 0.5) * 0.06 + (g - 0.5) * 0.03 * fine); }
            default: { c = sh(vec3f(0.32, 0.50, 0.27), (g - 0.5) * 0.12); }
        }
    } else if (id == 30u) { let e = fract(in.uv.x / 1.2) * 1.2; c = sh(vec3f(0.72, 0.69, 0.63), (vn(p.xz + p.y) - 0.5) * 0.05 - 0.07 * line(e, 0.03, fp)); }
    else if (id == 31u) { c = sh(hexc(in.m >> 8u), (g - 0.5) * 0.035 * fine + (vn(p.xz * 0.7 + p.y) - 0.5) * 0.04); }
    else if (id == 32u) { let u = in.uv; let cw = 1.12; let e = min(fract(u.x / cw), 1.0 - fract(u.x / cw)) * cw; let inn = u.x > 0.05 && u.x < 5.55 && u.y < 2.7; if (e < 0.05 || abs(u.y - 2.15) < 0.045 || !inn) { c = vec3f(0.34, 0.36, 0.38); } else { c = vec3f(0.15, 0.19, 0.21); kind = 2u; if (abs(e - 0.12) < 0.025 && abs(u.y - 1.1) < 0.22) { c = vec3f(0.8, 0.8, 0.78); kind = 0u; } if (world.night > 0.02) { c = vec3f(0.95, 0.80, 0.52); kind = 10u; emi = world.night * 0.9; } } }
    else if (id == 33u) { c = sh(vec3f(0.90, 0.895, 0.87), (g - 0.5) * 0.04); hard = 0.25; if (h21(floor(p.xz * 12.0) + 40.0) < 0.07) { discard; } eid = 1u; }
    else if (id == 34u) { let q = textureLoad(signTex, vec2i(vec2f(textureDimensions(signTex)) * vec2f(in.uv.x, 1.0 - in.uv.y)), 0).rgb; c = q; hard = 0.0; }
    else if (id == 35u) { c = vec3f(0.95, 0.93, 0.85); if (world.night > 0.02) { c = vec3f(1.0, 0.88, 0.62); emi = world.night; } }
    else if (id >= 37u && id <= 43u && id != 41u) { let pt = select(select(select(select(12u, 8u, id == 43u), 5u, id == 39u), 2u, id == 38u), 0u, id == 37u); c = wallPat(pt, hexc(in.m >> 8u), in.uv.x, select(p.y, in.uv.y, abs(n.y) > 0.5), fp, 3.0); }
    else if (id == 44u) { c = hexc(in.m >> 8u); emi = 0.85 + 0.15 * world.night; hard = 2.0; } // lamps and screens of rebuilt buildings: bright by day too
    else if (id == 45u) { // artificial grass on a frame: short dark blades
        let q3 = floor(p * select(select(30.0, 16.0, fp > 0.022), 9.0, fp > 0.05)); let a = h21(q3.xz + q3.y * 5.3); let b = vn(p.xz * 2.3 + p.y * 1.9); let far = clamp(1.6 - fp * 9.0, 0.35, 1.0);
        c = sh(hexc(in.m >> 8u), (a - 0.5) * 0.10 * far + (b - 0.5) * 0.07 + select(0.0, 0.06, a > 0.9) * far); n2 = normalize(n + (vec3f(a, b, h21(q3.xz * 1.7 + q3.y)) - 0.5) * 0.55 * far); hard = 0.35; }
    else if (id == 46u) { // clipped hedge: leaves with dark gaps, colour of the season
        let q3 = floor(p * select(select(24.0, 13.0, fp > 0.022), 8.0, fp > 0.05)); let a = h21(q3.xz + q3.y * 5.3); let b = vn(p.xz * 1.6 + p.y * 1.3); let side1 = select(0.0, 1.0, abs(n.y) < 0.5); let far = clamp(1.6 - fp * 9.0, 0.35, 1.0); let t = 1.75 + (a - 0.5) * 2.0 * far + (b - 0.5) * 1.3 + side1 * (0.65 + 0.6 * smoothstep(0.9, 0.0, p.y));
        c = sh(world.leaf[20u + u32(clamp(t, 0.0, 3.0))].rgb, (b - 0.5) * 0.05 - 0.05 - select(0.0, 0.09, a > 0.93) * far); n2 = normalize(n + (vec3f(a, b, h21(q3.xz * 1.7 + q3.y)) - 0.5) * 0.6 * far); hard = 0.8; }
    else if (id == 47u) { // paving stones in rows along a path: 0.115 m long, 0.21 m wide, rounded, wider joints between the rows
        let q = in.uv / vec2f(0.115, 0.21); let k = floor(q); let e = min(fract(q.x) * 0.115, (1.0 - fract(q.x)) * 0.115); let e2 = min(fract(q.y) * 0.21, (1.0 - fract(q.y)) * 0.21); let b = hexc(in.m >> 8u); let vis = clamp(1.7 - fp / 0.07, 0.0, 1.0); let h0 = h21(k * 1.31 + 3.0);
        let j = max(1.0 - smoothstep(0.004, max(0.010, fp), e), 1.0 - smoothstep(0.008, max(0.016, fp), e2)); c = sh(b, (h0 - 0.5) * 0.07 * vis + (vn(p.xz * 0.6) - 0.5) * 0.05 + (h21(floor(in.uv * 90.0)) - 0.5) * 0.05 * fine); c = mix(c, b * vec3f(0.62, 0.60, 0.55), j * mix(0.25, 0.85, vis)); hard = 0.8; }
    else if (id == 49u) { // lotus leaves on the water; what is left in winter are brown shreds
        let k = h21(floor(p.xz * 2.5) + 3.0); let b = vn(p.xz * 5.0); let bits = h21(floor(p.xz * 15.0) + 9.0); if ((world.season > 2.5 && bits < 0.70) || (world.season < 0.5 && k < 0.55)) { discard; }
        c = select(select(select(vec3f(0.42, 0.31, 0.21), vec3f(0.66, 0.55, 0.26), world.season < 2.5), vec3f(0.36, 0.58, 0.33), world.season < 1.5), vec3f(0.52, 0.66, 0.34), world.season < 0.5); c = sh(c, (k - 0.5) * 0.12 + (b - 0.5) * 0.09); hard = 0.2; }
    else if (id == 50u) { // flowers of a bed: open in summer, a few left in autumn
        let k = h21(floor(p.xz * 9.0) + 5.0); if (world.season < 0.5 || world.season > 2.5 || (world.season > 1.5 && k < 0.6)) { discard; } c = sh(hexc(in.m >> 8u), (k - 0.5) * 0.06); hard = 0.0; }
    else if (id == 51u) { // leaves and stems of a bed
        let k = h21(floor(p.xz * 11.0) + 2.0); if (world.season > 2.5 && k < 0.72) { discard; } c = select(select(select(vec3f(0.47, 0.38, 0.26), vec3f(0.55, 0.52, 0.25), world.season < 2.5), vec3f(0.24, 0.46, 0.20), world.season < 1.5), vec3f(0.42, 0.60, 0.26), world.season < 0.5); c = sh(c, (k - 0.5) * 0.12 + clamp(p.y - 0.3, -0.3, 0.3) * 0.28); hard = 0.2; }
    else if (id == 48u) { // natural stone: light and dark layers, cracks, grains
        let ax = select(p.x, p.z, abs(n.x) > abs(n.z)); let w2 = select(vec2f(ax, p.y * 0.5), p.xz, abs(n.y) > 0.75); let b1 = vn(w2 * 2.3 + 3.0); let b2 = vn(w2 * 7.5 + vec2f(b1 * 2.0, 9.0)); let gr = h21(floor((w2 + vec2f(0.0, p.y * 0.37)) * 38.0)); let cr = 1.0 - smoothstep(0.0, 0.05 + fp, abs(vn(w2 * 1.7 + 17.0) - 0.5));
        c = sh(hexc(in.m >> 8u), (b1 - 0.5) * 0.13 + (b2 - 0.5) * 0.13 + (gr - 0.5) * 0.10 * fine - 0.13 * cr); n2 = normalize(n + (vec3f(b2, b1, vn(w2 * 7.5 + 31.0)) - 0.5) * 0.75); hard = 0.9; }
    else if (id == 41u) { let q = textureLoad(signTex, vec2i(vec2f(textureDimensions(signTex)) * in.uv), 0); if (q.a < 0.5) { discard; } c = q.rgb / q.a; hard = 0.0; }
    else { c = sh(hexc(in.m >> 8u), (g - 0.5) * 0.03 * fine); eid = 100u + ((in.m >> 8u) & 1023u); }
    if (world.snow > 0.5 && up && emi == 0.0) { let q = p.xz; let nn = vn(q * 0.5) * 0.55 + vn(q * 2.1) * 0.3 + h21(floor(q * 14.0)) * 0.15; if (nn < mix(hard * select(1.0, 0.42, p.y < 0.06), 1.1, deep() * step(0.001, hard)) * smoothstep(0.35, 0.75, n.y) * min(world.snow, 1.0)) { c = sh(vec3f(0.89, 0.925, 0.96), (vn(q * 0.8) - 0.5) * 0.05); kind = 5u; eid = 7u; } }
    return gout(c, n2, p, kind, emi, eid);
}`;

// ------------------------------------------------------------------ trees
export const treeShader = () => /* wgsl */ `
${HEAD}
struct V { @builtin(position) pos: vec4f, @location(0) wp: vec3f, @location(1) uv: vec2f, @location(2) n: vec3f, @location(3) @interpolate(flat) i: u32, @location(4) @interpolate(flat) s: vec3f, @location(5) bark: f32 }
@vertex fn vs(@location(0) p: vec3f, @location(1) n: vec4f, @location(2) a: vec4f, @location(3) i: u32) -> V {
    let t = trees[i]; let c = cos(t.yaw); let s = sin(t.yaw); let py = select(p.y, 2.15 + (p.y - 0.3) * 0.74, (t.yaw > 50.0 && t.yaw < 200.0) && n.w < 0.5); let sl = select(select(1.0, 0.62, (t.yaw > 50.0 && t.yaw < 200.0) && n.w > 0.5), 0.6, t.yaw > 200.0); var w = vec3f(t.x + (p.x * c + p.z * s) * t.s * sl, py * t.s + t.h, t.z + (p.z * c - p.x * s) * t.s * sl); var o: V; o.n = vec3f(n.x * c + n.z * s, n.y, n.z * c - n.x * s); o.pos = face.viewProj * vec4f(w, 1.0);
    if (n.w > 0.5) { // a branch thinner than a texel is drawn one texel wide, and in return some of the twigs are left out
        let r = a.w * 0.25 * t.s; let need = 0.46 * texelAt(w); if (r < need) { w += o.n * (need - r); o.pos = face.viewProj * vec4f(w, 1.0); if (a.z > 0.0 && a.z > clamp(1.9 * sqrt(r / need), 0.30, 1.0)) { o.pos = vec4f(0.0, 0.0, -1.0, 1.0); } }
    }
    if (world.eye.w > 0.0 && t.kv != 15.0 && distance(vec2f(t.x, t.z), world.eye.xz) < world.eye.w + t.r) { o.pos = vec4f(0.0, 0.0, -1.0, 1.0); } // edit page: no tree right in front of the lens
    o.wp = w; o.uv = a.xy; o.i = i; o.s = vec3f(a.z, a.w, t.kv); o.bark = n.w; return o;
}
@fragment fn fs(in: V) -> Gbuf {
    let fw = max(length(dpdx(in.uv)), length(dpdy(in.uv))); let t = trees[in.i]; let kind = u32(in.s.z) / 4u; let p = in.wp; var n = normalize(in.n); let eid = 2000u + in.i;
    if (in.bark > 0.5) {
        let g = h21(floor(vec2f(in.uv.x * 7.0, p.y * 9.0)) + t.seed * 50.0); let R = in.s.y * 0.25; var c = select(vec3f(0.36, 0.30, 0.25), vec3f(0.70, 0.70, 0.65), kind == 0u); if (kind == 4u) { c = vec3f(0.33, 0.24, 0.22); } if (kind == 3u) { c = vec3f(0.36, 0.26, 0.20); } if ((t.yaw > 50.0 && t.yaw < 200.0)) { c = sh(vec3f(0.63, 0.56, 0.49), (h21(vec2f(floor(in.uv.x * 14.0), floor(p.y * 3.0 + in.uv.x * 5.0))) - 0.6) * 0.20); }
        let birch = u32(in.s.z) == 3u; if (birch) { c = vec3f(0.84, 0.79, 0.69); let k = h21(floor(vec2f(in.uv.x * 2.5 + floor(p.y * 16.0) * 0.37, p.y * 16.0)) + t.seed * 9.0); if (k > 0.91) { c = vec3f(0.34, 0.30, 0.25); } else if (k > 0.80) { c = vec3f(0.70, 0.62, 0.52); } }
        if (kind == 0u && !birch && h21(floor(vec2f(in.uv.x * 4.0, p.y * 5.0)) + t.seed * 9.0) > 0.82) { c = vec3f(0.26, 0.24, 0.21); } if (t.yaw > 200.0) { c = sh(vec3f(0.43, 0.39, 0.34), (g - 0.5) * 0.16); } if (world.leafDensity.w > 0.5 && kind != 3u && R < 0.034) { c = mix(c, world.leaf[kind * 4u + 1u + u32(in.s.x * 2.99)].rgb, 0.85); }
        if (((t.yaw > 50.0 && t.yaw < 200.0) || (birch && h21(vec2f(t.x, t.z)) > 0.6)) && abs(p.y - t.h - 1.02 - 0.03 * sin(in.uv.x * 12.0)) < 0.055 && R > 0.03 && g > 0.14) { c = vec3f(0.80, 0.27, 0.16); } // red ring painted on the trunks (photo no. 5)
        if ((p.y - t.h < 1.15 && R > 0.03 && (kind < 3u || u32(in.s.z) == 15u) && p.x > -147.0 && p.x < -30.0 && p.z > -420.0 && p.z < -112.0) || (p.y - t.h < 1.0 && R > 0.03 && kind < 3u && p.x > 512.0 && p.x < 700.0 && p.z > 14.0 && p.z < 48.0)) { c = vec3f(0.84, 0.83, 0.79); } // whitewashed against insects, as in photo no. 4
        c = sh(c, (g - 0.5) * select(0.05, 0.14, R > 0.03) + (h21(vec2f(t.seed * 311.0, 7.0)) - 0.5) * 0.06); if (world.snow > 0.5 && ((n.y > 0.45 - 0.25 * deep() && R > 0.012) || (R < 0.02 && in.s.x > 0.86 - 0.7 * deep()) || (deep() > 0.0 && R > 0.012 && dot(n, vec3f(-0.8, 0.0, -0.6)) > 0.80 + 0.26 * (vn(vec2f(p.y * 1.7, in.uv.x * 6.0) + t.seed * 40.0) - 0.4)))) { c = vec3f(0.89, 0.92, 0.95); if (deep() > 0.0) { return gout(c, n, p, 5u, 0.0, eid); } } return gout(c, n, p, 0u, 0.0, eid);
    }
    let u = in.uv * 2.0 - 1.0; let sd = in.s.x; let r = length(u); let bare = world.leafDensity.w > 0.5 && kind != 3u; let tv = h21(vec2f(t.seed * 311.0, 7.0)) - 0.5;
    if (bare) { // hedge without leaves
        if (h21(floor(in.uv * 15.0) + sd * 77.0) > 0.42) { discard; } var c = sh(world.leaf[kind * 4u + u32(1.0 + h21(floor(in.uv * 6.0) + sd * 13.0) * 2.99)].rgb, tv * 0.05); if (world.snow > 0.5 && n.y > -0.2 && h21(floor(p.xz * 9.0) + floor(p.y * 9.0) * 5.0) < 0.10 + 0.22 * max(0.0, n.y) + 0.55 * deep()) { c = vec3f(0.90, 0.93, 0.965); } return gout(c, n, p, 3u, 0.0, eid);
    }
    if (kind == 3u) { // bough: needles stand like the teeth of a comb on both sides of a stem
        let far = fw > 0.09; let pine = u32(in.s.z) == 15u; let N = select(select(15.0, 24.0, pine && fw < 0.045), 6.0, far); let ax = abs(u.x); let row = in.uv.y * N - ax * 2.3; let id = floor(row); let sideq = select(0.0, 5.0, u.x > 0.0); let q = h21(vec2f(id + sideq, sd * 61.0)); let env = (0.16 + 0.95 * pow(max(1.0 - in.uv.y, 0.0), 0.75) * min(1.0, in.uv.y * 4.0 + 0.35)) * (0.70 + 0.45 * q); let k2 = h21(floor(vec2f(in.uv.y * 40.0, u.x * 14.0)) + sd * 29.0);
        if (ax > env || (!far && fract(row) > select(0.74, 0.56, pine) && ax > select(0.10, 0.05, pine)) || (in.uv.y > 0.93 && q > 0.5)) { discard; }
        let tip = clamp(max(ax / max(env, 0.05), in.uv.y) * 1.15 - 0.15, 0.0, 1.0); let tone = 3.1 - 2.6 * tip * (0.55 + 0.45 * in.uv.y) + (q - 0.5) * 1.5 + (k2 - 0.5) * 1.0; var c = sh(world.leaf[12u + u32(clamp(tone, 0.0, 3.0))].rgb, tv * 0.06 + (fract(row) - 0.4) * -0.05);
        if (pine) { c = c * vec3f(0.86, 0.84, 0.80); }
        n = normalize(n + vec3f(q - 0.5, 0.0, k2 - 0.5) * 0.8 + vec3f(0.0, (0.5 - fract(row)) * 0.5, 0.0)); if (world.snow > 0.5 && n.y > 0.35 - 0.4 * deep() && h21(floor(p.xz * 6.0) + floor(p.y * 3.0)) < select(0.55, 0.20, pine) + 0.42 * deep() && tip < 0.86 + 0.1 * deep()) { return gout(sh(vec3f(0.89, 0.925, 0.96), (k2 - 0.5) * 0.05), n, p, 5u, 0.0, eid); } return gout(c, n, p, 3u, 0.0, eid);
    }
    let near = clamp(1.5 - fw * 11.0, 0.0, 1.0); let cells = select(7.0, 12.0, near > 0.3); let cell = floor(in.uv * cells); let h = h21(cell + sd * 173.0); var keep = h < 1.36 - r * 1.2; let k2 = h21(cell * 1.7 + sd * 29.0); var fine = (k2 - 0.5) * 2.7;
    if (kind == 1u) { let cx = floor(in.uv.x * select(9.0, 15.0, near > 0.3)); keep = h21(vec2f(cx, sd * 41.0)) < 0.66 && abs(u.y) < 0.5 + 0.5 * h21(vec2f(cx, sd * 19.0)) && abs(u.x) < 0.95 && h < 0.86; fine = (h21(vec2f(cx, sd * 7.0)) - 0.5) * 1.6 + (k2 - 0.5) * 1.5; }
    if (!keep) { discard; }
    n = normalize(n + (vec3f(h21(cell + sd * 11.0), h21(cell + sd * 23.0), k2) - 0.5) * 1.1); var tone = 1.25 + (0.6 - in.s.y) * 1.9 + fine - n.y * 0.6; if (kind == 4u && world.season < 0.5) { tone = k2 * 3.4; }
    var c = world.leaf[kind * 4u + u32(clamp(tone, 0.0, 3.0))].rgb; c = sh(c, tv * 0.06 + (h - 0.5) * 0.03); if (world.season > 1.5 && world.season < 2.5 && kind != 3u) { c = mix(c, c * vec3f(1.12, 0.78, 0.6), clamp(tv * 1.6, 0.0, 0.6)); if (t.yaw > 200.0) { c = mix(c, vec3f(dot(c, vec3f(0.4, 0.5, 0.1))) * vec3f(0.80, 0.86, 0.36), clamp(0.95 - max(tv, 0.0) * 2.6, 0.0, 0.9)); } }
    if (world.snow > 0.5 && n.y > 0.05 - 0.2 * deep() && h21(floor(p.xz * 7.0) + floor(p.y * 5.0)) < 0.10 + n.y * 0.62 + 0.35 * deep() && k2 < 0.85 + 0.1 * deep()) { c = sh(vec3f(0.89, 0.925, 0.96), (k2 - 0.5) * 0.05); return gout(c, n, p, 5u, 0.0, eid); }
    return gout(c, n, p, 3u, 0.0, eid);
}`;

// ------------------------------------------------------------------ rays: triangles and trees in one tree of boxes (nodes built by the engine's LBVH)
export const TRACE_WGSL = /* wgsl */ `
struct BVHNode { minX: f32, minY: f32, minZ: f32, leftChild: u32, maxX: f32, maxY: f32, maxZ: f32, rightChild: u32 }
struct BVHTri { v0: vec3f, col: u32, e1: vec3f, p1: f32, e2: vec3f, p2: f32 }
struct TreeI { x: f32, z: f32, s: f32, yaw: f32, kv: f32, seed: f32, r: f32, h: f32 }
struct Clump { p: vec3f, r: f32, f: f32, a: f32, b: f32, c: f32 }
const LEAF_FLAG: u32 = 0x80000000u; const FAR_T: f32 = 1e30;
fn inv1(d: f32) -> f32 { return select(1.0 / d, 1e30, abs(d) < 1e-10); }
fn boxT(o: vec3f, i: vec3f, n: BVHNode) -> f32 { let a = (vec3f(n.minX, n.minY, n.minZ) - o) * i; let b = (vec3f(n.maxX, n.maxY, n.maxZ) - o) * i; let lo = min(a, b); let hi = max(a, b); let e = max(max(lo.x, lo.y), max(lo.z, 0.0)); let x = min(min(hi.x, hi.y), hi.z); return select(FAR_T, e, e <= x); }
fn triT(o: vec3f, d: vec3f, i: u32) -> f32 { // one-sided: only faces that look towards the ray
    let e1 = bvhTris[i].e1; let e2 = bvhTris[i].e2; let h = cross(d, e2); let a = dot(e1, h); if (a < 1e-7) { return -1.0; } let g = 1.0 / a; let s = o - bvhTris[i].v0; let u = g * dot(s, h); if (u < 0.0 || u > 1.0) { return -1.0; } let q = cross(s, e1); let v = g * dot(d, q); if (v < 0.0 || v > 1.0 || u + v > 1.0 + bvhTris[i].p1) { return -1.0; } return g * dot(e2, q); // p1 = 1: parallelogram
}
fn hsh3(p: vec3f) -> f32 { var q = fract(p * 0.1031); q += dot(q, q.zyx + 31.32); return fract((q.x + q.y) * q.z); }
fn treeT(o: vec3f, d: vec3f, tMax: f32, i: u32) -> f32 { // round clumps with holes between the leaves, and the trunk
    let t = trees[i]; let kv = u32(t.kv); let kind = kv / 4u; let c = cos(t.yaw); let s = sin(t.yaw); let q = o - vec3f(t.x, t.h, t.z); let O = vec3f(q.x * c - q.z * s, q.y, q.x * s + q.z * c) / (t.s * vec3f(select(1.0, 0.6, t.yaw > 200.0), 1.0, select(1.0, 0.6, t.yaw > 200.0))); let Dr = vec3f(d.x * c - d.z * s, d.y, d.x * s + d.z * c) / (t.s * vec3f(select(1.0, 0.6, t.yaw > 200.0), 1.0, select(1.0, 0.6, t.yaw > 200.0))); var best = FAR_T;
    let dens = select(select(world.leafDensity.x, world.leafDensity.z, kind == 5u), world.leafDensity.y, kind == 3u);
    for (var k = 0u; k < 7u; k++) {
        let u = clumps[kv * 8u + k]; if (u.r <= 0.0) { break; } let sc = vec3f(1.0, 1.0 / u.f, 1.0); let m = (O - u.p) * sc; let e = Dr * sc; let A = dot(e, e); let B = dot(m, e); let C = dot(m, m) - u.r * u.r; let det = B * B - A * C; if (det <= 0.0) { continue; } let r = sqrt(det); let t0 = max((-B - r) / A, 0.0); let t1 = min((-B + r) / A, min(tMax, best)); if (t1 <= t0) { continue; }
        let len = t1 - t0; let n = clamp(ceil(len / 0.55), 1.0, 5.0); for (var j = 0.0; j < n; j += 1.0) { let h = t0 + len * (j + 0.35) / n; let P = O + Dr * h; var cellp = floor(P * 6.5); if (world.leafDensity.w > 0.5 && kind != 3u && kind != 5u) { let y0 = select(TH[kind] * 0.3, P.y - 1.1, kind == 0u); let v = P - vec3f(0.0, y0, 0.0); let l = length(v); cellp = floor(vec3f(atan2(v.x, v.z) * 5.5, v.y / l * 7.0, log2(l + 0.3) * 1.2) + vec3f(0.0, 0.0, 40.0)); } if (hsh3(cellp + t.seed * 97.0) < dens) { best = h; break; } }
    }
    if (kind != 5u) { let R = 0.024 * TH[kind] ; let a = Dr.x * Dr.x + Dr.z * Dr.z; if (a > 1e-6) { let b = O.x * Dr.x + O.z * Dr.z; let e = b * b - a * (O.x * O.x + O.z * O.z - R * R); if (e > 0.0) { let h = (-b - sqrt(e)) / a; let y = O.y + Dr.y * h; if (h > 0.0 && h < min(tMax, best) && y < TH[kind] * 0.75 && y > -0.2) { best = h; } } } }
    return best;
}
const TH = array<f32, 6>(8.0, 7.0, 6.5, 5.6, 3.8, 1.0);
struct Hit { t: f32, id: u32 }
// any = true: stop at the first thing in the way (shadows); any = false: find the nearest one (mirrors). Only one copy of the walk, so that it compiles fast.
fn trace(o: vec3f, d: vec3f, tMax: f32, any: bool) -> Hit {
    let i = vec3f(inv1(d.x), inv1(d.y), inv1(d.z)); var st: array<u32, 48>; var sp = 1u; st[0] = 0u; var it = 0u; var h: Hit; h.t = tMax; h.id = 0xffffffffu;
    while (sp > 0u && it < 2400u) { it++; sp--; let n = st[sp];
        if ((n & LEAF_FLAG) != 0u) {
            let id = bvhTriIds[n & 0x7fffffffu]; var t = FAR_T; if (id < lp.tris) { t = triT(o, d, id); } else { t = treeT(o, d, h.t, id - lp.tris); }
            if (t > 1e-4 && t < h.t) { h.t = t; h.id = id; if (any) { return h; } }
        } else {
            let a = bvhNodes[n].leftChild; let b = bvhNodes[n].rightChild; var da = 0.0; var db = 0.0; if ((a & LEAF_FLAG) == 0u) { da = boxT(o, i, bvhNodes[a]); } if ((b & LEAF_FLAG) == 0u) { db = boxT(o, i, bvhNodes[b]); }
            let sw = da > db; let n1 = select(a, b, sw); let n2 = select(b, a, sw); let d2 = max(da, db); let d1 = min(da, db);
            if (d2 < h.t && sp < 46u) { st[sp] = n2; sp++; } if (d1 < h.t && sp < 46u) { st[sp] = n1; sp++; }
        }
    }
    return h;
}`;

// ------------------------------------------------------------------ people, birds: boxes that move (only in the eye probe)
export const moverShader = () => /* wgsl */ `
${HEAD}
struct V { @builtin(position) pos: vec4f, @location(0) wp: vec3f, @location(1) n: vec3f, @location(2) @interpolate(flat) c: vec2u }
@vertex fn vs(@builtin(vertex_index) vi: u32, @location(0) p: vec4f, @location(1) s: vec3f, @location(2) col: u32, @location(3) id: u32, @location(4) rx: f32) -> V {
    let f = vi / 6u; let q = array(vec2f(-0.5, -0.5), vec2f(0.5, -0.5), vec2f(0.5, 0.5), vec2f(-0.5, -0.5), vec2f(0.5, 0.5), vec2f(-0.5, 0.5))[vi % 6u]; let sg = select(0.5, -0.5, (f & 1u) == 1u); var l: vec3f; var n: vec3f;
    switch (f >> 1u) { case 0u: { l = vec3f(sg, q); n = vec3f(sg * 2.0, 0.0, 0.0); } case 1u: { l = vec3f(q.x, sg, q.y); n = vec3f(0.0, sg * 2.0, 0.0); } default: { l = vec3f(q, sg); n = vec3f(0.0, 0.0, sg * 2.0); } }
    var a = l * s; let cr = cos(rx); let sr = sin(rx); a = vec3f(a.x, a.y * cr - a.z * sr, a.z * cr + a.y * sr); n = vec3f(n.x, n.y * cr - n.z * sr, n.z * cr + n.y * sr); let c = cos(p.w); let e = sin(p.w); let w = p.xyz + vec3f(a.x * c + a.z * e, a.y, a.z * c - a.x * e); var o: V; o.pos = face.viewProj * vec4f(w, 1.0); o.wp = w; o.n = vec3f(n.x * c + n.z * e, n.y, n.z * c - n.x * e); o.c = vec2u(col, id); return o;
}
@fragment fn fs(in: V) -> Gbuf { let flake = in.c.y >= 500u && in.c.x == 0xffffffu; return gout(hexc(in.c.x), normalize(in.n), in.wp, select(0u, 5u, flake), select(0.0, 0.85 * (1.0 - world.night * 0.7), flake), 0x10000u + in.c.y); }`;


// ------------------------------------------------------------------ people: open-source models (Quaternius, CC0) moved by their skeleton, only in the eye probe
export const personShader = (joints) => /* wgsl */ `
${HEAD}
@group(2) @binding(0) var<storage, read> bones: array<vec4f>;
struct V { @builtin(position) pos: vec4f, @location(0) wp: vec3f, @location(1) n: vec3f, @location(2) @interpolate(flat) c: vec3u, @location(3) lp: vec3f }
fn bone(fr: u32, j: u32) -> mat3x4f { let k = (fr * ${joints}u + j) * 3u; return mat3x4f(bones[k], bones[k + 1u], bones[k + 2u]); }
@vertex fn vs(@location(0) p: vec4f, @location(1) nn: vec4f, @location(2) j: vec4u, @location(3) w: vec4f, @location(4) at: vec4f, @location(5) m: vec4f, @location(6) fr: vec4f, @location(7) c0: vec4u, @location(8) c1: vec4u, @location(9) c2: vec4u, @location(10) c3: vec4u) -> V {
    let sl = u32(p.w * 32767.0 + 0.5); var q = p.xyz * 2.2; let cloth = sl == 2u || sl == 8u; q += nn.xyz * m.y * select(select(0.0, 0.35, sl == 4u || sl == 9u), 1.0, cloth); if (sl == 10u || sl == 11u) { q.z -= m.y; }
    var M = mat3x4f(vec4f(0.0), vec4f(0.0), vec4f(0.0)); let fa = u32(fr.x); let fb = u32(fr.y);
    for (var i = 0u; i < 4u; i++) { if (w[i] > 0.0) { M += (bone(fa, j[i]) * (1.0 - fr.z) + bone(fb, j[i]) * fr.z) * w[i]; } }
    let a = (vec4f(q, 1.0) * M) * m.x; let n = vec4f(nn.xyz, 0.0) * M; let c = cos(at.w); let e = sin(at.w); let wp = at.xyz + vec3f(a.x * c + a.z * e, a.y, a.z * c - a.x * e);
    var o: V; o.pos = face.viewProj * vec4f(wp, 1.0); o.wp = wp; o.n = vec3f(n.x * c + n.z * e, n.y, n.z * c - n.x * e); var col = c0; if (sl >= 12u) { col = c3; } else if (sl >= 8u) { col = c2; } else if (sl >= 4u) { col = c1; } o.c = vec3u(col[sl & 3u], u32(m.z), sl); o.lp = p.xyz * 2.2; return o;
}
@fragment fn fs(in: V) -> Gbuf { let k = h21(floor(in.lp.xy * 90.0) + floor(in.lp.z * 90.0) * 7.0) - 0.5; let sl = in.c.z; return gout(sh(hexc(in.c.x), k * select(0.03, 0.05, sl == 1u || sl == 4u)), normalize(in.n), in.wp, 0u, 0.0, 0x10000u + in.c.y); }`;
