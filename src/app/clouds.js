// Clouds with real volume. Three layers: heaps of cumulus (1.3 - 3.6 km, marched step by step with light from the sun), a thin rippled layer (6 km), long streaks (10 km).
// They are worked out into a picture of the whole sky (azimuth x elevation), a few rows per frame, so that walking about costs nearly nothing. The sky in the lighting pass reads that picture.
const N = 96;
const GAIN = 1.4; // the picture keeps values up to 1, sunlit clouds are brighter than that
export const CLOUD_MAP_WGSL = /* wgsl */ `
@group(0) @binding(18) var cloudMap: texture_2d<f32>;
@group(0) @binding(19) var cloudSmp: sampler;
fn sampleClouds(dir: vec3<f32>) -> vec4<f32> {
    let k = textureSampleLevel(cloudMap, cloudSmp, vec2f(atan2(dir.z, dir.x) / 6.2831853 + 0.5, asin(clamp(dir.y, 0.0, 1.0)) / 1.5707963), 0.0); return vec4f(k.rgb * ${GAIN} / max(k.a, 0.004), k.a);
}
fn skyVeil(c: vec3f, dir: vec3f) -> vec3f { return mix(sky.hazeColor.rgb, c, smoothstep(0.0, 0.075, dir.y)); } // the haze over the far ground goes on a little way up the sky
`;

const NOISE = /* wgsl */ `
@group(0) @binding(0) var out: texture_storage_3d<rgba8unorm, write>;
fn hash(q: vec3i, f: i32) -> vec3f { var v = vec3u(((q % f) + f) % f) * 1664525u + 1013904223u; v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; v ^= v >> vec3u(16u); v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; return vec3f(v & vec3u(0xffffffu)) / 16777215.0; }
fn worley(p: vec3f, f: i32) -> f32 { let q = p * f32(f); let id = vec3i(floor(q)); let r = fract(q); var m = 9.0; for (var x = -1; x <= 1; x++) { for (var y = -1; y <= 1; y++) { for (var z = -1; z <= 1; z++) { let o = vec3i(x, y, z); let d = vec3f(o) + hash(id + o, f) - r; m = min(m, dot(d, d)); } } } return 1.0 - min(1.0, m); }
fn grad(p: vec3f, f: i32) -> f32 { let q = p * f32(f); let i = vec3i(floor(q)); let w = fract(q); let u = w * w * w * (w * (w * 6.0 - 15.0) + 10.0); var s = 0.0; for (var c = 0; c < 8; c++) { let o = vec3i(c & 1, (c >> 1) & 1, c >> 2); let g = normalize(hash(i + o, f) * 2.0 - 1.0 + 0.0001); let k = mix(1.0 - u, u, vec3f(o)); s += k.x * k.y * k.z * dot(g, w - vec3f(o)); } return s; }
fn gfbm(p: vec3f, f0: i32, n: i32) -> f32 { var f = f0; var a = 1.0; var s = 0.0; for (var i = 0; i < n; i++) { s += a * grad(p, f); f *= 2; a *= 0.55; } return s; }
fn wfbm(p: vec3f, f: i32) -> f32 { return worley(p, f) * 0.625 + worley(p, f * 2) * 0.25 + worley(p, f * 4) * 0.125; }
@compute @workgroup_size(4, 4, 4) fn main(@builtin(global_invocation_id) id: vec3u) {
    let p = (vec3f(id) + 0.5) / ${N}.0; let g = wfbm(p, 4); let r = abs(mix(1.0, gfbm(p, 4, 5) * 1.1 + 0.5, 0.5) * 2.0 - 1.0);
    textureStore(out, id, vec4f(clamp(g + r * (1.0 - g), 0.0, 1.0), wfbm(p, 8), wfbm(p, 16), clamp(gfbm(p, 4, 3) * 0.95 + 0.5, 0.0, 1.0)));
}`;

const BAKE = /* wgsl */ `
struct P { sun: vec4f, lit: vec4f, high: vec4f, low: vec4f, far: vec4f, wind: vec4f, row: vec4u }
@group(0) @binding(0) var<uniform> c: P;
@group(0) @binding(1) var noise: texture_3d<f32>;
@group(0) @binding(2) var smp: sampler;
@group(0) @binding(3) var out: texture_storage_2d<rgba8unorm, write>;
const R = 1400.0; const H0 = 1.25; const H1 = 3.4; // kilometres; the earth is made smaller than it is, so that the clouds come down to the horizon sooner
fn nz(p: vec3f) -> vec4f { return textureSampleLevel(noise, smp, p, 0.0); }
fn remap(v: f32, a: f32, b: f32) -> f32 { return clamp((v - a) / max(b - a, 0.0001), 0.0, 1.0); }
fn shell(dy: f32, h: f32) -> f32 { let b = R * dy; return sqrt(b * b + 2.0 * R * h + h * h) - b; }
fn weather(q: vec2f) -> vec2f { // x = how much cloud stands here (0 none .. 1 the core of a heap), y = how high the heaps grow
    let big = nz(vec3f(q.x / 58.0, 0.21, q.y / 58.0)).a; let a = nz(vec3f(q.x / 10.5, 0.43, q.y / 10.5)); let m = a.a * 0.86 + a.g * 0.34 + (big - 0.5) * 0.42;
    return vec2f((m - (0.985 - c.sun.w * 0.42)) * 5.5, clamp(0.34 + (big - 0.5) * 1.3, 0.24, 0.95));
}
fn dens(p: vec3f, h: f32, w: vec2f, fine: bool) -> f32 { // flat below, heaped above
    if (h <= 0.0 || h >= 1.0 || w.x <= 0.0) { return 0.0; }
    let y = h / w.y; if (y >= 1.25) { return 0.0; } var s = min(w.x, 1.0) - y * y * 0.9 - (1.0 - smoothstep(0.0, 0.05, h)) * 0.5; if (s <= 0.0) { return 0.0; }
    let n = nz(p / 4.4); s -= (1.0 - n.r) * 0.50 + (1.0 - n.g) * (0.20 + 0.34 * y); if (s <= 0.0) { return 0.0; }
    if (fine) { let e = nz(vec3f(p.x + p.y * 0.4, p.y, p.z) / 1.15); s -= (1.0 - e.g) * 0.20 + (1.0 - e.b) * 0.08; }
    return clamp(s * 3.2, 0.0, 1.0);
}
@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) id: vec3u) {
    let y = id.y + c.row.x; if (y >= c.row.y || id.x >= c.row.z) { return; }
    let el = (f32(y) + 0.5) / f32(c.row.w) * 1.5707963; let az = ((f32(id.x) + 0.5) / f32(c.row.z) - 0.5) * 6.2831853; let dir = vec3f(cos(el) * cos(az), sin(el), cos(el) * sin(az));
    let sun = c.sun.xyz; let mu = dot(dir, sun); let glow = pow(clamp(mu * 0.5 + 0.5, 0.0, 1.0), 8.0); var o = vec4f(0.0);
    { // streaks far up
        let q = dir.xz * min(shell(dir.y, 10.0), 140.0) + c.wind.xy * 1.8; let r = vec2f(q.x * 0.82 + q.y * 0.57, q.y * 0.82 - q.x * 0.57); let bend = nz(vec3f(r / 90.0, 0.4)).a - 0.5;
        let s = nz(vec3f(r.x / 46.0, r.y / 11.0 + bend * 1.6, 0.13)); let f = nz(vec3f(r.x / 17.0, r.y / 3.1 + bend * 3.0, 0.52)); let a = smoothstep(0.44, 0.80, s.a * 0.72 + f.a * 0.30 + (nz(vec3f(q / 120.0, 0.8)).a - 0.5) * 0.5) * 0.52 * c.wind.z;
        o = vec4f(mix(c.high.rgb, c.lit.rgb, 0.80 + 0.2 * glow), 1.0) * a; }
    { // rippled thin layer
        let t = shell(dir.y, 6.0); let q = dir.xz * min(t, 90.0) + c.wind.xy * 1.35; let m = nz(vec3f(q / 52.0, 0.33)).a; let k = vec3f(q.x / 6.5, q.y / 5.0, 0.71); let n = nz(k); let n2 = nz(k + vec3f(sun.x / 6.5, sun.z / 5.0, 0.0) * 0.5);
        let v = n.r * 0.7 + n.g * 0.3; let v2 = n2.r * 0.7 + n2.g * 0.3; let a = smoothstep(0.52, 0.68, m) * smoothstep(0.44, 0.80, v) * 0.66 * c.wind.z; let l = clamp(0.62 + (v - v2) * 1.5, 0.0, 1.0);
        let col = mix(mix(c.low.rgb, c.high.rgb, 0.7), c.lit.rgb, l); o = vec4f(col, 1.0) * a + o * (1.0 - a); }
    { // cumulus
        let t0 = shell(dir.y, H0); let t1 = shell(dir.y, H1); let end = min(t1, t0 + 26.0); let far = min((end - t0) / 44.0, 0.42); let near = max(0.055, far * 0.22); let jit = fract(52.9829189 * fract(dot(vec2f(f32(id.x), f32(y)), vec2f(0.06711056, 0.00583715))));
        var ds = far; var clear = 0; var t = t0 + near * jit; var T = 1.0; var col = vec3f(0.0); var dist = 0.0; let sg = 15.0;
        for (var i = 0; i < 130 && t < end; i++) {
            let alt = sqrt(R * R + 2.0 * R * t * dir.y + t * t) - R; let p = vec3f(dir.x * t + c.wind.x, alt, dir.z * t + c.wind.y); let h = (alt - H0) / (H1 - H0); let w = weather(p.xz); let d = dens(p, h, w, true);
            if (d > 0.0 && ds > near) { t -= ds - near; ds = near; clear = 0; continue; } // reached a cloud: back one big step, go on with small ones
            if (d > 0.0) { clear = 0;
                var tau = 0.0; var s = 0.05; for (var j = 0; j < 6; j++) { let q = p + sun * (s * 1.5); var wq = w; if (j > 1) { wq = weather(q.xz); } tau += dens(q, (q.y - H0) / (H1 - H0), wq, j < 2) * s; s *= 1.75; } tau *= sg;
                let beam = exp(-tau) * 0.74 + exp(-tau * 0.25) * 0.26; let edge = 1.0 - 0.55 * exp(-d * 9.0) * (1.0 - glow); let l = clamp(beam * edge * (1.02 + 0.6 * glow), 0.0, 1.25);
                let amb = mix(c.low.rgb, c.high.rgb, smoothstep(0.0, 0.75, h)); let a = 1.0 - exp(-d * sg * ds); col += T * a * (amb * (1.0 - min(l, 1.0)) + c.lit.rgb * l); dist += T * a * t; T *= 1.0 - a; if (T < 0.02) { break; }
            } else { clear++; if (clear > 5) { ds = far; } }
            t += ds;
        }
        let a = 1.0 - T; if (a > 0.004) { let air = 1.0 - exp(-max(dist / a - 3.0, 0.0) / c.far.w); col = mix(col, c.far.rgb * a, air); o = vec4f(col, a) + o * (1.0 - a); } }
    textureStore(out, vec2u(id.x, y), clamp(o, vec4f(0.0), vec4f(1.0)));
}`;

export const prepareClouds = device => Promise.all([NOISE, BAKE].map(code => device.createComputePipelineAsync({ layout: 'auto', compute: { module: device.createShaderModule({ code }) } })));
export function createClouds(device, pipes, W = 2048) {
  const H = W / 4, T = GPUTextureUsage, B = GPUBufferUsage, C = GPUShaderStage.COMPUTE;
  const noise = device.createTexture({ size: [N, N, N], dimension: '3d', format: 'rgba8unorm', usage: T.STORAGE_BINDING | T.TEXTURE_BINDING }), back = device.createTexture({ size: [W, H], format: 'rgba8unorm', usage: T.STORAGE_BINDING | T.COPY_SRC }), front = device.createTexture({ size: [W, H], format: 'rgba8unorm', usage: T.TEXTURE_BINDING | T.COPY_DST });
  const smp = device.createSampler({ addressModeU: 'repeat', addressModeV: 'repeat', addressModeW: 'repeat', magFilter: 'linear', minFilter: 'linear' }), sampler = device.createSampler({ addressModeU: 'repeat', addressModeV: 'clamp-to-edge', magFilter: 'linear', minFilter: 'linear' }), ub = device.createBuffer({ size: 112, usage: B.UNIFORM | B.COPY_DST });
  const [pn, pb] = pipes;
  const gn = device.createBindGroup({ layout: pn.getBindGroupLayout(0), entries: [{ binding: 0, resource: noise.createView() }] }), gb = device.createBindGroup({ layout: pb.getBindGroupLayout(0), entries: [{ binding: 0, resource: { buffer: ub } }, { binding: 1, resource: noise.createView() }, { binding: 2, resource: smp }, { binding: 3, resource: back.createView() }] });
  const f = new Float32Array(28), u = new Uint32Array(f.buffer); let ready = false, row = H, shown = null;
  return {
    view: front.createView(), sampler, get size() { return [W, H]; }, drop() { for (const t of [noise, back, front, ub]) t.destroy(); }, forget() { shown = null; },
    // s = { sun, cover, lit, high, low, far, air, wind, thin }; one round takes about a second, a jump of the sun or of the season is worked out at once
    encode(enc, s) {
      const pass = enc.beginComputePass(); if (!ready) { pass.setPipeline(pn); pass.setBindGroup(0, gn); pass.dispatchWorkgroups(N / 4, N / 4, N / 4); ready = true; }
      const jump = !shown || Math.hypot(...s.sun.map((v, i) => v - shown.sun[i])) > .09 || shown.cover !== s.cover || Math.abs(shown.lit[0] - s.lit[0]) + Math.abs(shown.low[2] - s.low[2]) > .08; if (jump || row >= H) { row = 0; shown = s; const g = q => q.map(x => Math.min(1, x / GAIN)); f.set([...s.sun, s.cover, ...g(s.lit), 0, ...g(s.high), 0, ...g(s.low), 0, ...g(s.far), s.air, ...s.wind, s.thin, 0]); }
      const n = jump ? H : W > 1024 ? 8 : 4; u.set([row, Math.min(H, row + n), W, H], 24); device.queue.writeBuffer(ub, 0, f); pass.setPipeline(pb); pass.setBindGroup(0, gb); pass.dispatchWorkgroups(W / 8, Math.ceil(n / 8)); pass.end(); row += n; if (row >= H) enc.copyTextureToTexture({ texture: back }, { texture: front }, [W, H]);
    },
  };
}
