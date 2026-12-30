// Thick snow in winter. The scene is scanned from straight above; every spot gets the height of what lies there and how much snow it carries.
// Two layers: the ground (paving, kerbs, roads, slopes, ice) and whatever stands on it (railings, posts, bins, lamps, hedges, walls, roofs). One rule for all of them, no list of objects.
// A scan covers the surroundings of the camera and is made beside the page (worker); while the next one is on its way, the last one stays in use. Nothing of this is loaded before winter is chosen.
import { ROAD, WATER } from './world.js';

// without thick snow the same programs are made with these empty functions
export const NO_SNOW_WGSL = /* wgsl */ `
fn deep() -> f32 { return 0.0; }
fn snowAt(p: vec2f) -> vec4f { return vec4f(0.0, -1.0, 0.0, 0.0); }
fn snowTop(p: vec2f) -> f32 { return 0.0; }
fn marches() -> i32 { return 0; }
fn snowGround(p: vec3f, n0: vec3f) -> Gbuf { return gout(vec3f(1.0), n0, p, 5u, 0.0, 7u); }
`;
export const SNOW_WGSL = /* wgsl */ `
struct SnowArea { a: vec4f, b: vec4f, c: vec4f }                      // corner x, z, side length, cells: fine and coarse scan; c.x = how high the snow stands now, 0..1
@group(1) @binding(5) var snowFine: texture_2d<f32>;        // ground height, snow on it, height of the thing standing there, snow on that
@group(1) @binding(6) var snowWide: texture_2d<f32>;
@group(1) @binding(7) var snowS: sampler;
@group(1) @binding(8) var<uniform> area: SnowArea;
fn deep() -> f32 { return clamp(world.snow - 1.0, 0.0, 1.0); }
fn high() -> f32 { return area.c.x; }
fn snowAt(p: vec2f) -> vec4f { let a = (p - area.a.xy) / area.a.z; if (all(a > vec2f(0.002)) && all(a < vec2f(0.998))) { return textureSampleLevel(snowFine, snowS, a, 0.0); } let b = (p - area.b.xy) / area.b.z; if (all(b > vec2f(0.004)) && all(b < vec2f(0.996))) { return textureSampleLevel(snowWide, snowS, b, 0.0); } return vec4f(0.0, -1.0, 0.0, 0.0); }
fn marches() -> i32 { return select(40, 18, area.a.w < 1500.0); }
fn snowTop(p: vec2f) -> f32 { let s = snowAt(p); return s.x + max(s.y, 0.0) * high(); }
fn inside(q: vec3f) -> bool { let s = snowAt(q.xz); let d = high(); return s.y >= 0.0 && ((q.y < s.x + s.y * d) || (s.w > 0.002 && q.y > s.z && q.y < s.z + s.w * d)); }
fn through(p: vec3f, n: vec3f) -> f32 { // sunlight that comes through the snow to this point: how far it has to travel inside
    let o = p + n * 0.004; var L = 0.0; var a = 0.0; for (var i = 0; i < 10; i++) { let b = 0.022 * pow(1.52, f32(i)); let m = (a + b) * 0.5; if (inside(o + world.sunDir * m)) { L += b - a; } a = b; } return exp(-L * 6.5); // 1 = open towards the sun, 0 = behind thick snow
}
fn snowBody(p: vec3f, n: vec3f, hollow: f32) -> Gbuf { // kind 13 = snow body: the light program reads the last channel as light through the snow
    let g = h21(floor(p.xz * 20.0) + floor(p.y * 20.0) * 3.0); var c = mix(vec3f(0.955, 0.96, 0.965), vec3f(0.70, 0.80, 0.97), clamp(hollow, 0.0, 1.0)); c = sh(c, (g - 0.5) * 0.008 + select(0.0, 0.03, g > 0.994)); return gout(c, n, p, 13u, through(p, n), 7u);
}
fn snowGround(p: vec3f, n0: vec3f) -> Gbuf {
    if (snowAt(p.xz).y < 0.0) { return snowBody(p, n0, 0.0); } // far away: thickness does not show, only the white
    let e = 0.07; let n = normalize(vec3f(snowTop(p.xz - vec2f(e, 0.0)) - snowTop(p.xz + vec2f(e, 0.0)), 2.0 * e, snowTop(p.xz - vec2f(0.0, e)) - snowTop(p.xz + vec2f(0.0, e)))); let r = 0.36;
    let m = (snowTop(p.xz + vec2f(r, 0.0)) + snowTop(p.xz - vec2f(r, 0.0)) + snowTop(p.xz + vec2f(0.0, r)) + snowTop(p.xz - vec2f(0.0, r))) * 0.25; return snowBody(p, n, (m - snowTop(p.xz)) * 9.0);
}
`;

export const snowShader = (HEAD) => /* wgsl */ `
${HEAD}
struct V { @builtin(position) pos: vec4f, @location(0) wp: vec3f, @location(1) n: vec3f, @location(2) @interpolate(flat) ground: u32 }
fn cellOf(wide: bool, c: vec2i) -> vec4f { if (wide) { return textureLoad(snowWide, clamp(c, vec2i(0), vec2i(textureDimensions(snowWide)) - 1), 0); } return textureLoad(snowFine, clamp(c, vec2i(0), vec2i(textureDimensions(snowFine)) - 1), 0); }
@vertex fn vs(@builtin(vertex_index) i: u32, @location(0) id: u32) -> V { // one square of snow: bit 31 coarse scan, 30 on sloping ground, 29 four cells wide
    let ground = (id >> 30u) & 1u; let wide = (id >> 31u) == 1u; let step = select(1, 4, ((id >> 29u) & 1u) == 1u); let q = array(vec2i(0, 0), vec2i(1, 0), vec2i(1, 1), vec2i(0, 0), vec2i(1, 1), vec2i(0, 1))[i] * step; let c = vec2i(i32(id & 0xfffu), i32((id >> 12u) & 0xfffu)) + q; let A = select(area.a, area.b, wide); let s = A.z / A.w; let d = high();
    let t = cellOf(wide, c); let h = select(t.z + t.w * d, t.x + max(t.y, 0.0) * d, ground == 1u); var g: array<f32, 4>; let o = array(vec2i(1, 0), vec2i(-1, 0), vec2i(0, 1), vec2i(0, -1)); for (var k = 0; k < 4; k++) { let u = cellOf(wide, c + o[k]); let hh = select(u.z + u.w * d, u.x + max(u.y, 0.0) * d, ground == 1u); g[k] = select(hh, h - 0.6 * s, abs(hh - h) > 1.6 * s + 0.2 || (u.z < -500.0 && ground == 0u)); }
    let w = vec3f(A.x + (f32(c.x) + 0.5) * s, h, A.y + (f32(c.y) + 0.5) * s); var v: V; v.pos = face.viewProj * vec4f(w, 1.0); v.wp = w; v.n = vec3f(g[1] - g[0], 2.0 * s, g[3] - g[2]); v.ground = ground; return v;
}
@fragment fn fs(in: V) -> Gbuf { if (in.ground == 1u) { return snowGround(in.wp, normalize(in.n)); } return snowBody(in.wp, normalize(in.n), 0.0); }`;

function snowWorker(landAt) { // everything in here runs beside the page: no names from outside except landAt and what comes in the first message
  let w, K, FW, FH, ROAD, WATER, f, fine, lands, LV; const NONE = -1000;
  const fract = x => x - Math.floor(x), TB = new Float32Array(65536).map((_, k) => fract(Math.sin((k & 255) * 127.1 + (k >> 8) * 311.7) * 43758.5453)), noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b), p = (j & 255) << 8, q = (j + 1 & 255) << 8, m = i & 255, n = i + 1 & 255, A = TB[p | m], C = TB[q | m]; return (A + (TB[p | n] - A) * u) * (1 - v) + (C + (TB[q | n] - C) * u) * v; };
  const half = (() => { const f = new Float32Array(1), u = new Uint32Array(f.buffer); return v => { f[0] = v; const x = u[0], s = x >>> 16 & 0x8000, e = (x >>> 23 & 255) - 112, m = x >>> 13 & 1023; return e <= 0 ? s : e > 30 ? s | 0x7bff : s | e << 10 | m; }; })();
  const sm = (p, q, x) => { const t = Math.max(0, Math.min(1, (x - p) / (q - p))); return t * t * (3 - 2 * t); }, raw = (x, z) => { const i = Math.floor((x - w.U0) * K), j = Math.floor((z + w.V1) * K); return i < 0 || j < 0 || i >= FW || j >= FH ? 0 : fine[j * FW + i]; };
  // Small functions on purpose, each goes through the memory in rows: the browser makes fast code of them.
  function blur(a, N, r, tmp) { // box of 2r + 1 cells, both ways
    const k = 1 / (2 * r + 1), M = N - 1; for (let j = 0; j < N; j++) { const o = j * N; let q = a[o] * (r + 1); for (let i = 1; i <= r; i++) q += a[o + (i < M ? i : M)]; for (let i = 0; i < N; i++) { tmp[o + i] = q * k; q += a[o + (i + r + 1 < M ? i + r + 1 : M)] - a[o + (i > r ? i - r : 0)]; } }
    const q = new Float64Array(N); for (let i = 0; i < N; i++) q[i] = tmp[i] * (r + 1); for (let e = 1; e <= r; e++) { const o = Math.min(e, M) * N; for (let i = 0; i < N; i++) q[i] += tmp[o + i]; }
    for (let j = 0; j < N; j++) { const o = j * N, p = Math.min(M, j + r + 1) * N, m = Math.max(0, j - r) * N; for (let i = 0; i < N; i++) { a[o + i] = q[i] * k; q[i] += tmp[p + i] - tmp[m + i]; } }
  }
  function noises(to, N, x, dx, y) { // one row of noise: x, x + dx, ...
    const j = Math.floor(y), b = y - j, v = b * b * (3 - 2 * b), p = (j & 255) << 8, q = (j + 1 & 255) << 8; let last = 1e9, A = 0, B = 0;
    for (let k = 0; k < N; k++) { const X = x + k * dx, i = Math.floor(X); if (i !== last) { last = i; const m = i & 255, n = i + 1 & 255; A = TB[p | m] * (1 - v) + TB[q | m] * v; B = TB[p | n] * (1 - v) + TB[q | n] * v; } const a = X - i; to[k] = A + (B - A) * a * a * (3 - 2 * a); }
  }
  function land(N, s, x0, z0, C, G) { // class and height of the bare ground
    for (let j = 0; j < N; j++) { const z = z0 + (j + .5) * s, J = Math.floor((z + w.V1) * K); for (let i = 0; i < N; i++) { const x = x0 + (i + .5) * s, I = Math.floor((x - w.U0) * K), r = I < 0 || J < 0 || I >= FW || J >= FH ? 0 : fine[J * FW + I], c = r & 31, lv = r >> 5, k = j * N + i; C[k] = r; G[k] = (lv === 7 ? landAt(x, z) : lv ? -w.levels[lv - 1] : 0) - (c === 2 ? ROAD : c === 6 ? WATER : 0); } }
  }
  function face(k, N, s, x0, z0, A, B, G) { // one face that looks upwards, seen from above
    const ax = f[k], ay = f[k + 1], az = f[k + 2], bx = f[k + 3] - ax, by = f[k + 4] - ay, bz = f[k + 5] - az, ex = f[k + 6] - ax, ey = f[k + 7] - ay, ez = f[k + 8] - az, X = ax - x0, Z = az - z0;
    const i0 = Math.max(0, Math.ceil((X + Math.min(0, bx, ex)) / s - .5)), i1 = Math.min(N - 1, Math.floor((X + Math.max(0, bx, ex)) / s - .5)), j0 = Math.max(0, Math.ceil((Z + Math.min(0, bz, ez)) / s - .5)), j1 = Math.min(N - 1, Math.floor((Z + Math.max(0, bz, ez)) / s - .5)); if (i0 > i1 || j0 > j1) return;
    const det = bx * ez - ex * bz; if (Math.abs(det) < 1e-9) return; const px = ez / det, pz = -ex / det, qx = -bz / det, qz = bx / det;
    for (let j = j0; j <= j1; j++) { const dz = (j + .5) * s - Z; for (let i = i0, o = j * N + i0; i <= i1; i++, o++) { const dx = (i + .5) * s - X, p = dx * px + dz * pz, q = dx * qx + dz * qz; if (p < -1e-4 || q < -1e-4 || p + q > 1.0001) continue; const y = ay + p * by + q * ey; if (y - G[o] <= .20) { if (y > A[o]) A[o] = y; } else if (y > B[o]) B[o] = y; } }
  }
  function rims(N, B, D, s, step) { for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * N + i, h = B[k]; if (h === NONE) { D[k] = 0; continue; } const m = h - step; D[k] = i === 0 || j === 0 || i === N - 1 || j === N - 1 || B[k - 1] < m || B[k + 1] < m || B[k - N] < m || B[k + N] < m ? s : 9; } }
  function inward(N, B, D, s, S) { // distance to the edge of each surface
    const a = s, b = s * 1.4142, go = (k, h, m, e) => { const d = D[m] + e; if (d < D[k] && d > e && Math.abs(B[m] - h) < S) D[k] = d; };
    for (let j = 1; j < N; j++) for (let k = j * N + 1, e = j * N + N - 1; k < e; k++) if (D[k] > s) { const h = B[k]; go(k, h, k - 1, a); go(k, h, k - N, a); go(k, h, k - N - 1, b); go(k, h, k - N + 1, b); }
    for (let j = N - 2; j >= 0; j--) for (let k = j * N + N - 2, e = j * N; k > e; k--) if (D[k] > s) { const h = B[k]; go(k, h, k + 1, a); go(k, h, k + N, a); go(k, h, k + N + 1, b); go(k, h, k + N - 1, b); }
  }
  function onThings(N, B, D, T, s, x0, z0) { // edges are round and narrow things carry a narrow ridge; steep faces carry little
    const no = new Float32Array(N); for (let j = 0; j < N; j++) { noises(no, N, x0 * 1.7, s * 1.7, (z0 + j * s) * 1.7); for (let i = 0, k = j * N; i < N; i++, k++) { const d = D[k]; if (d === 0) { T[k] = 0; continue; } let g = 0; if (i && j && i < N - 1 && j < N - 1) { const p = B[k + 1] - B[k - 1], q = B[k + N] - B[k - N]; if (Math.abs(p) < 4 * s && Math.abs(q) < 4 * s) g = Math.sqrt(p * p + q * q) / (2 * s); } const W = .12 + .18 * sm(.3, 1.1, d); T[k] = W * (1 - Math.exp(-3.4 * d / W)) * (.82 + .36 * no[i]) * (g > .6 ? 1 - sm(.6, 1.7, g) : 1); } }
  }
  function spread(N, B, T, s) { // the snow stands out a little over the edge and closes there
    const ring = [-1, 1, -N, N, -N - 1, -N + 1, N - 1, N + 1]; let list = []; for (let j = 2; j < N - 2; j++) for (let k = j * N + 2, e = j * N + N - 2; k < e; k++) if (B[k] === NONE && (B[k - 1] !== NONE || B[k + 1] !== NONE || B[k - N] !== NONE || B[k + N] !== NONE || B[k - N - 1] !== NONE || B[k - N + 1] !== NONE || B[k + N - 1] !== NONE || B[k + N + 1] !== NONE)) list.push(k);
    for (let pass = 0; pass < 2; pass++) {
      const H = new Float32Array(list.length), Q = new Float32Array(list.length); list.forEach((k, n) => { let h = NONE, t = 0; for (const o of ring) if (B[k + o] > h) { h = B[k + o]; t = T[k + o]; } H[n] = h; Q[n] = pass || s > .1 || t < .02 ? 0 : .02 + .3 * s; }); list.forEach((k, n) => { B[k] = H[n]; T[k] = Q[n]; });
      if (!pass) { const next = new Set(); for (const k of list) for (const o of ring) { const m = k + o, x = m % N, y = (m - x) / N; if (B[m] === NONE && x > 1 && y > 1 && x < N - 2 && y < N - 2) next.add(m); } list = [...next]; }
    }
  }
  function roadEdge(x0, z0, side) { // distance to the edge of the road, + on the road, - beside it, on the raster of the ground classes; made smooth so that its steps do not show
    const s = 1 / K, n = Math.round(side * K) + 1, d = new Float32Array(n * n), on = new Uint8Array(n * n), far = 9; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) on[j * n + i] = (raw(x0 + (i + .5) * s, z0 + (j + .5) * s) & 31) === 2 ? 1 : 0;
    d.fill(far); for (let j = 1; j < n - 1; j++) for (let i = 1; i < n - 1; i++) { const k = j * n + i; if (on[k] !== on[k - 1] || on[k] !== on[k + 1] || on[k] !== on[k - n] || on[k] !== on[k + n]) d[k] = s * .5; }
    const a = s, b = s * 1.4142; for (let j = 1; j < n; j++) for (let i = 1; i < n - 1; i++) { const k = j * n + i; d[k] = Math.min(d[k], d[k - 1] + a, d[k - n] + a, d[k - n - 1] + b, d[k - n + 1] + b); } for (let j = n - 2; j >= 0; j--) for (let i = n - 2; i > 0; i--) { const k = j * n + i; d[k] = Math.min(d[k], d[k + 1] + a, d[k + n] + a, d[k + n + 1] + b, d[k + n - 1] + b); }
    for (let k = 0; k < n * n; k++) if (!on[k]) d[k] = -d[k]; const t = new Float32Array(n * n); blur(d, n, 3, t); blur(d, n, 3, t);
    return (x, z) => { const u = Math.max(0, Math.min(n - 1.001, (x - x0) * K - .5)), v = Math.max(0, Math.min(n - 1.001, (z - z0) * K - .5)), i = Math.floor(u), j = Math.floor(v), p = u - i, q = v - j, k = j * n + i; return (d[k] * (1 - p) + d[k + 1] * p) * (1 - q) + (d[k + n] * (1 - p) + d[k + n + 1] * p) * q; };
  }
  function depth(j, N, s, x0, z, edge, A, B, C, D, G, M, S, n1, n2, n3) { // one row of the snow on the ground
    for (let i = 0; i < N; i++) {
      const k = j * N + i, x = x0 + (i + .5) * s, e = edge(x, z), roof = B[k] !== NONE && D[k] > .6 && B[k] - G[k] > 2.2 ? .12 : 1; let sunk = S[k] - A[k]; if (sunk > .16) sunk = .16;
      if ((C[k] & 31) === 6) { const y = noise(x * .07 + 5, z * .11) * .55 + noise(x * .23, z * .34 + 31) * .30 + noise(x * .9, z * 1.3) * .15, t = sm(.36, .62, y) * .30 + (y - .5) * .1 - .012; D[k] = Math.max(0, sunk + t) * roof; continue; }
      let t = .24 + .18 * Math.max(M[k], e > -5 ? sm(-5, -2.5, e) : 0) + (n1[i] - .5) * .11 + (n2[i] - .5) * .045 + (n3[i] - .5) * .022;
      if (e > -2.5) { const q = (e + .1) / .55, y = noise(x * .6 + 41, z * .6), rut = 1 - sm(.09, .23, Math.abs(Math.abs(e + (noise(x * .09, z * .09) - .5) * .4 - 2) - .72)); t += Math.exp(-q * q) * (.16 + .34 * y) - sm(.2, 1.1, e) * .15 - rut * sm(.4, .9, e) * .17; }
      if (sunk < -.02) sunk = -.02; D[k] = Math.max(.02, (sunk + t) * roof);
    }
  }
  function pack(n, A, D, B, T) { const out = new Uint16Array(n * 4); for (let k = 0, o = 0; k < n; k++, o += 4) { out[o] = half(A[k]); out[o + 1] = half(D[k]); out[o + 2] = half(B[k]); out[o + 3] = half(T[k]); } return out; }
  function scan(l, cx, cz) {
    const { N, s } = l, side = N * s, x0 = Math.round((cx - side / 2) / 4) * 4, z0 = Math.round((cz - side / 2) / 4) * 4, n2 = N * N, A = l.A ??= new Float32Array(n2), B = l.B ??= new Float32Array(n2), T = l.T ??= new Float32Array(n2), D = l.D ??= new Float32Array(n2), S = l.S ??= new Float32Array(n2), tmp = l.tmp ??= new Float32Array(n2), G = l.G ??= new Float32Array(n2), C = l.C ??= new Uint8Array(n2);
    land(N, s, x0, z0, C, G); A.set(G); B.fill(NONE); const x1 = x0 + side, z1 = z0 + side, step = 1.6 * s + .02;
    for (const c of w.chunks) if (c.max[0] >= x0 && c.min[0] <= x1 && c.max[2] >= z0 && c.min[2] <= z1) for (let k = c.from * 9, end = k + c.count * 9; k < end; k += 9) face(k, N, s, x0, z0, A, B, G);
    rims(N, B, D, s, step); inward(N, B, D, s, step * 1.5); onThings(N, B, D, T, s, x0, z0); spread(N, B, T, s);
    // ---- ground: 42 cm on lawns and beside roads, 24 cm on squares and paths where people walk; the steps of kerbs and slabs disappear under a smooth surface; roads: driven once, a bank pushed up along the edge; ice: swept by the wind, some of it bare
    const edge = roadEdge(x0, z0, side), M = l.M ??= new Float32Array(n2), SOFT = new Uint8Array(32), rm = Math.max(1, Math.round(.3 / s)); for (const c of [0, 1, 11, 12, 13, 14, 18, 21, 22, 28]) SOFT[c] = 1; for (let k = 0; k < n2; k++) M[k] = SOFT[C[k] & 31]; blur(M, N, rm, tmp); blur(M, N, rm, tmp); S.set(A); blur(S, N, Math.max(1, Math.round(.22 / s)), tmp); blur(S, N, Math.max(1, Math.round(.22 / s)), tmp);
    const n1 = new Float32Array(N), n2_ = new Float32Array(N), n3 = new Float32Array(N), xa = x0 + .5 * s; for (let j = 0; j < N; j++) { const z = z0 + (j + .5) * s; noises(n1, N, xa * .30, s * .30, z * .42); noises(n2_, N, xa * 1.1 + 7, s * 1.1, z * 1.6); noises(n3, N, xa * 3.3, s * 3.3, z * 3.3 + 19); depth(j, N, s, x0, z, edge, A, B, C, D, G, M, S, n1, n2_, n3); }
    const out = pack(n2, A, D, B, T);
    return { x0, z0, side, N, s, A, B, D, T, C, out };
  }
  function squares(r, q, f) { // the squares of snow that are drawn: on things, and on sloping ground; flat parts in larger squares
    const { N, A, B, T, C, s } = r, id = [], tiles = [], Q = N >> 3, W = q ? 0x80000000 : 0, skip = (i, j, z) => { if (!f) return false; const X = r.x0 + i * s, Z = r.z0 + j * s, e = z * s; return X > f.x0 + .3 && X + e < f.x0 + f.side - .3 && Z > f.z0 + .3 && Z + e < f.z0 + f.side - .3; };
    for (let tj = 0; tj < N; tj += Q) for (let ti = 0; ti < N; ti += Q) { // 8 x 8 tiles: those outside the picture are not drawn
      const first = id.length; let low = 1e9, top = -1e9; const see = y => { if (y > NONE && y < low) low = y; if (y > top) top = y; };
      for (let j = Math.max(4, tj); j < Math.min(N - 5, tj + Q); j += 4) for (let i = Math.max(4, ti); i < Math.min(N - 5, ti + Q); i += 4) {
        const k0 = j * N + i; if (C[k0] >> 5 === 7 || C[k0 + 4] >> 5 === 7 || C[k0 + 4 * N] >> 5 === 7 || C[k0 + 4 * N + 4] >> 5 === 7) if (!skip(i, j, 5)) { id.push(W + 0x60000000 + j * 4096 + i); see(A[k0]); see(A[k0 + 4 * N + 4]); }
        let any = false, all = true, lo = 1e9, hi = -1e9; for (let b = 0; b < 5; b++) for (let a = 0; a < 5; a++) { const k = k0 + b * N + a; if (T[k] > 0) any = true; else all = false; if (B[k] < lo) lo = B[k]; if (B[k] > hi) hi = B[k]; } if (!any) continue; if (all && hi - lo < .03) { if (!skip(i, j, 5)) { id.push(W + 0x20000000 + j * 4096 + i); see(lo); see(hi); } continue; }
        for (let b = 0; b < 4; b++) for (let a = 0; a < 4; a++) { const k = k0 + b * N + a; if (!(T[k] > 0 || T[k + 1] > 0 || T[k + N] > 0 || T[k + N + 1] > 0)) continue; const c = B[k], d = B[k + 1], e = B[k + N], g = B[k + N + 1], l = Math.min(c, d, e, g); if (l === NONE || Math.max(c, d, e, g) - l > 2.2 * s + .16 || skip(i + a, j + b, 1)) continue; id.push(W + (j + b) * 4096 + i + a); see(l); see(Math.max(c, d, e, g)); }
      }
      if (id.length > first) tiles.push(first, id.length - first, r.x0 + ti * s, low - .1, r.z0 + tj * s, r.x0 + (ti + Q + 4) * s, top + .6, r.z0 + (tj + Q + 4) * s);
    }
    return { id, tiles };
  }
  onmessage = e => {
    const m = e.data; if (m.w) { w = m.w; ({ K, ROAD, WATER, LV } = w); FW = w.W * K; FH = w.H * K; fine = w.fine; f = w.up; lands = w.lands; self.lands = lands; return; }
    const t0 = performance.now(), a = scan(LV[0], m.x, m.z), b = scan(LV[1], m.x, m.z), p = squares(a, 0), q = squares(b, 1, a), n = p.id.length, cells = new Uint32Array(n + q.id.length); cells.set(p.id); cells.set(q.id, n); for (let i = 0; i < q.tiles.length; i += 8) q.tiles[i] += n;
    const M = 512, g = b.side / M / b.s, foot = new Float32Array(M * M * 3); for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) { const k = Math.floor((j + .5) * g) * b.N + Math.floor((i + .5) * g), o = (j * M + i) * 3; foot[o] = b.D[k]; foot[o + 1] = b.B[k]; foot[o + 2] = b.T[k]; } // a small copy for the page: people stand on the snow
    postMessage({ id: m.id, ms: Math.round(performance.now() - t0), area: [a.x0, a.z0, a.side, a.N, b.x0, b.z0, b.side, b.N, 0, 0, 0, 0], out: [a.out, b.out], cells, tiles: [...p.tiles, ...q.tiles], foot }, [a.out.buffer, b.out.buffer, cells.buffer, foot.buffer]);
  };
}

// small = true: half the resolution, for slow computers
export function createSnow(device) {
  const TU = GPUTextureUsage, BU = GPUBufferUsage, sampler = device.createSampler({ magFilter: 'linear', minFilter: 'linear' }), SKIP = new Set([41, 49, 50, 51]); let w = null, small = false, helper = null, url = null, nextId = 1, waiting = null, sets = [];
  const make = (sizes, area, cells, tiles, foot) => { const tex = sizes.map(n => device.createTexture({ size: [n, n], format: 'rgba16float', usage: TU.TEXTURE_BINDING | TU.COPY_DST })), ab = device.createBuffer({ size: 48, usage: BU.UNIFORM | BU.COPY_DST }), cb = device.createBuffer({ size: Math.max(4, cells.length * 4), usage: BU.VERTEX | BU.COPY_DST }); device.queue.writeBuffer(ab, 0, new Float32Array(area)); if (cells.length) device.queue.writeBuffer(cb, 0, cells); return { views: tex.map(t => t.createView()), tex, sampler, area: ab, box: area, cells: cb, tiles, foot, drop() { tex.forEach(t => t.destroy()); ab.destroy(); cb.destroy(); } }; };
  const none = make([1, 1], [0, 0, 1e-6, 1, 0, 0, 1e-6, 1, 0, 0, 0, 0], new Uint32Array(0), [], null), away = g => device.queue.onSubmittedWorkDone().then(() => g.drop());
  const snow = { cur: none, grow: 0, log: [], pipes: null, get on() { return !!snow.pipes; }, choose, lift, raise, start, stop };
  function start(world, half) { // give the helper what it needs of the campus: the ground, and all faces that look upwards
    if (helper && w === world && small === half) return; stop(); w = world; small = half; const I = w.index, f = w.f, b = new Int8Array(w.vertices.buffer, w.vertices.byteOffset, w.vertices.byteLength), chunks = [], good = k => b[I[k] * 28 + 21] >= 45 && !SKIP.has(w.u[I[k] * 7 + 6] & 255);
    let n = 0; for (const c of w.chunks) for (const [from, count] of [[c.b0, c.bn], [c.s0, c.sn]]) for (let k = from; k < from + count; k += 3) if (good(k)) n++;
    const up = new Float32Array(n * 9); n = 0; for (const c of w.chunks) { const first = n; for (const [from, count] of [[c.b0, c.bn], [c.s0, c.sn]]) for (let k = from; k < from + count; k += 3) if (good(k)) { for (let q = 0; q < 3; q++) { const v = I[k + q] * 7; up[n * 9 + q * 3] = f[v]; up[n * 9 + q * 3 + 1] = f[v + 1]; up[n * 9 + q * 3 + 2] = f[v + 2]; } n++; } if (n > first) chunks.push({ from: first, count: n - first, min: [...c.min], max: [...c.max] }); }
    url = URL.createObjectURL(new Blob([`(${snowWorker})(${w.landAt});`], { type: 'text/javascript' })); helper = new Worker(url); helper.onerror = e => { console.error('snow: ' + e.message); waiting = null; }; helper.onmessage = e => arrived(e.data);
    helper.postMessage({ w: { U0: w.U0, V1: w.V1, W: w.W, H: w.H, K: w.K, ROAD, WATER, LV: small ? [{ N: 1024, s: .1 }, { N: 512, s: .6 }] : [{ N: 2048, s: .05 }, { N: 1024, s: .3 }], levels: [...w.levels], lands: w.lands.map(({ u0, v0, u1, v1, nu, nv, c }) => ({ u0, v0, u1, v1, nu, nv, c })), chunks, fine: w.fine, up } }, [up.buffer]);
  }
  function stop() { helper?.terminate(); if (url) URL.revokeObjectURL(url); helper = url = waiting = null; for (const s of sets) away(s.g); sets = []; snow.cur = none; }
  function arrived(m) {
    if (!waiting || waiting.id !== m.id) return; const g = make([m.area[3], m.area[7]], m.area, m.cells, m.tiles, m.foot); m.out.forEach((o, i) => { const n = m.area[i * 4 + 3]; device.queue.writeTexture({ texture: g.tex[i] }, o, { bytesPerRow: n * 8, rowsPerImage: n }, [n, n]); });
    snow.log.push([Math.round(waiting.x), Math.round(waiting.z), m.cells.length, m.ms]); sets.push({ x: waiting.x, z: waiting.z, g }); waiting = null; while (sets.length > 3) { const k = sets.findIndex(s => s.g !== snow.cur); away(sets.splice(k, 1)[0].g); }
  }
  const far = (s, x, z) => Math.max(Math.abs(s.x - x), Math.abs(s.z - z));
  function choose(x, z) { // before each picture: the scan for this place; asks for the next one in time. true = another one than before
    if (!helper) return false; if (!waiting && !sets.some(s => far(s, x, z) < 14)) { waiting = { id: nextId++, x, z }; helper.postMessage(waiting); }
    let b = null; for (const s of sets) if (far(s, x, z) < 110 && (!b || far(s, x, z) < far(b, x, z))) b = s; const now = sets.find(s => s.g === snow.cur); if (b && now && far(now, x, z) < far(b, x, z) + 3) b = now; const g = b ? b.g : none; if (g === snow.cur) return false; const fresh = snow.cur === none; snow.cur = g; raise(fresh ? 0 : snow.grow); return true;
  }
  function raise(h) { snow.grow = h; if (snow.cur !== none) device.queue.writeBuffer(snow.cur.area, 32, new Float32Array([h])); }
  function lift(x, z, y) { // how much higher somebody stands who walks at height y
    const g = snow.cur; if (!g.foot) return 0; const i = Math.floor((x - g.box[4]) / g.box[6] * 512), j = Math.floor((z - g.box[5]) / g.box[6] * 512); if (i < 0 || j < 0 || i > 511 || j > 511) return 0; const o = (j * 512 + i) * 3; return (Math.abs(g.foot[o + 1] - y) < .3 ? g.foot[o + 2] : Math.max(0, g.foot[o])) * snow.grow * .8;
  }
  return snow;
}
