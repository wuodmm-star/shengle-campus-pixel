// The campus as geometry for the texel-splatting engine. 1 unit = 1 m, x = u, y = up, z = -v.
import earcut from 'earcut';
import { makeKit } from './kit.js';

export const rnd = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const unzip = async b64 => { const r = await fetch('data:application/octet-stream;base64,' + b64).catch(() => null); const src = r ? r.body : new Blob([Uint8Array.from(atob(b64), c => c.charCodeAt(0))]).stream(); return new Uint8Array(await new Response(src.pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()); };

// material numbers shared with shaders.js
export const M = { ROOF: 16, PARAPET: 30, TRIM: 31, GLASSDOOR: 32, LINE: 33, SIGN: 34, LAMP: 35, FELT: 36, BRICK: 37, STONE: 38, PLASTER: 39, OPEN: 40, TEXT: 41, TILE: 42, METAL: 43, GLOW: 44, TURF: 45, HEDGE: 46, PAVER: 47, ROCK: 48, LOTUS: 49, FLOWER: 50, BLADE: 51, GROUND: 52, GRASS: 53, RGB: 63 }; // 37 to 43 are used by buildings rebuilt from photos: colour (or window style) in the upper bits
// per wall kind: bay width, floor height, [band height, band depth], sill?, pilaster depth, trim colour, air conditioners
const WALL = [
  { bay: 4.0, band: [.34, .07], sill: .11, pil: .12, trim: 0xcfc4ae }, // 0 red brick
  { bay: 3.6, band: [.22, .06], sill: .10, pil: 0, trim: 0xdad6cd, ac: .45 }, // 1 dorm
  { bay: 4.2, band: [.4, .09], sill: .12, pil: .16, trim: 0xa9adb1 }, // 2 grey stone
  { bay: 3.0, band: [.18, .09], sill: 0, pil: .10, trim: 0x8d9399 }, // 3 glass
  { bay: 3.9, band: [.24, .06], sill: .10, pil: 0, trim: 0xefece5, ac: .25 }, // 4 white
  { bay: 4.0, band: [.26, .07], sill: .10, pil: .08, trim: 0xe0d4b8 }, // 5 beige
  { bay: 3.8, band: [.2, .06], sill: .10, pil: 0, trim: 0x7d6a62, ac: .5 }, // 6 housing
  { bay: 3.4, band: 0, sill: .09, pil: 0, trim: 0xc9c2b4 }, // 7 village
  { bay: 6.0, band: 0, sill: 0, pil: .06, trim: 0x9aa3ab }, // 8 metal
  { bay: 4.0, band: [.3, .06], sill: 0, pil: 0, trim: 0xcfc4ae }, // 9 blank brick
  { bay: 4.4, band: [.2, .05], sill: .09, pil: 0, trim: 0xc6c6c2 }, // 10 plain
  { bay: 3.2, band: [.3, .08], sill: .08, pil: .14, trim: 0x8a2a20 }, // 11 timber
];

class Mesh { // position 3f, uv 2f, normal snorm8x4, material u32 = 28 bytes
  constructor() { this.cap = 1 << 16; this.buf = new ArrayBuffer(this.cap * 28); this.view(); this.n = 0; this.idx = []; this.chunks = new Map(); }
  view() { this.f = new Float32Array(this.buf); this.b = new Int8Array(this.buf); this.u = new Uint32Array(this.buf); }
  room(k) { if (this.n + k > this.cap) { this.cap *= 2; const o = new Uint8Array(this.buf); this.buf = new ArrayBuffer(this.cap * 28); new Uint8Array(this.buf).set(o); this.view(); } }
  oy = 0;
  vert(x, y, z, u, v, nx, ny, nz, m) { const i = this.n++, o = i * 7, q = i * 28 + 20; this.f[o] = x; this.f[o + 1] = y + this.oy; this.f[o + 2] = z; this.f[o + 3] = u; this.f[o + 4] = v; this.b[q] = nx * 127; this.b[q + 1] = ny * 127; this.b[q + 2] = nz * 127; this.b[q + 3] = 0; this.u[o + 6] = m; return i; }
  into(x, z) { const k = Math.floor((x + 2000) / CH) * 1000 + Math.floor((z + 2000) / CH); let c = this.chunks.get(k); if (!c) this.chunks.set(k, c = { big: [], small: [], grass: [] }); return c; }
  // corners counter-clockwise seen from outside; small = fine trim that is only drawn near by
  quad(a, b, c, d, n, uv, m, small) { this.room(4); const i = this.n; [a, b, c, d].forEach((p, k) => this.vert(p[0], p[1], p[2], uv ? uv[k * 2] : 0, uv ? uv[k * 2 + 1] : 0, n[0], n[1], n[2], m)); const t = this.into((a[0] + c[0]) / 2, (a[2] + c[2]) / 2)[small ? 'small' : 'big']; t.push(i, i + 1, i + 2, i, i + 2, i + 3); }
  tri(a, b, c, n, uv, m) { this.room(3); const i = this.n;[a, b, c].forEach((p, k) => this.vert(p[0], p[1], p[2], uv ? uv[k * 2] : p[0], uv ? uv[k * 2 + 1] : p[2], n[0], n[1], n[2], m)); this.into(a[0], a[2]).big.push(i, i + 1, i + 2); }
  // box standing at y, turned by yaw around its centre
  box(x, y, z, w, h, d, m, yaw = 0, small, skipBottom) {
    const c = Math.cos(yaw), s = Math.sin(yaw), P = (a, b, e) => [x + a * w / 2 * c + e * d / 2 * s, y + b * h, z - a * w / 2 * s + e * d / 2 * c], N = (a, e) => [a * c + e * s, 0, -a * s + e * c];
    this.quad(P(-1, 0, 1), P(1, 0, 1), P(1, 1, 1), P(-1, 1, 1), N(0, 1), [0, 0, w, 0, w, h, 0, h], m, small); this.quad(P(1, 0, -1), P(-1, 0, -1), P(-1, 1, -1), P(1, 1, -1), N(0, -1), [0, 0, w, 0, w, h, 0, h], m, small);
    this.quad(P(1, 0, 1), P(1, 0, -1), P(1, 1, -1), P(1, 1, 1), N(1, 0), [0, 0, d, 0, d, h, 0, h], m, small); this.quad(P(-1, 0, -1), P(-1, 0, 1), P(-1, 1, 1), P(-1, 1, -1), N(-1, 0), [0, 0, d, 0, d, h, 0, h], m, small);
    this.quad(P(-1, 1, 1), P(1, 1, 1), P(1, 1, -1), P(-1, 1, -1), [0, 1, 0], [0, 0, w, 0, w, d, 0, d], m, small); if (!skipBottom && y > .05) this.quad(P(-1, 0, -1), P(1, 0, -1), P(1, 0, 1), P(-1, 0, 1), [0, -1, 0], [0, 0, w, 0, w, d, 0, d], m, small);
  }
}
const CH = 90;
export const ROAD = .13, WATER = .42;
const rgb = c => (M.RGB | (c << 8)) >>> 0;
const hex = s => parseInt(s.slice(1).length === 3 ? [...s.slice(1)].map(c => c + c).join('') : s.slice(1), 16);

let RAW = null;
// fixes: what was corrected from photos. Each { id, name, walls?(u, v, lo, hi, kind), roofs?(u, v, y), doors?(u, v), props?(u, v, y), trees?(u, v) say what is taken away; build(k) puts the new parts there (k = kit.js)
export async function loadWorld(say, fixes = []) {
  const C = window.CAMPUS, G = window.GEO, { W, H, U0, V1 } = C;
  if (!RAW) { const [g, h, f] = await Promise.all([unzip(C.ground), unzip(C.height), unzip(G.ground)]); RAW = { g, h, f, t: new Uint16Array((await unzip(C.trees)).buffer) }; }
  let ground1 = RAW.g, height = RAW.h, fine = RAW.f; const treeRaw = RAW.t, gone = (what, u, v, ...o) => fixes.some(f => f[what] && f[what](u, v, ...o)); // the rasters are copied only when a correction changes them
  const cell = (x, z) => { const i = Math.floor(x - U0), j = Math.floor(z + V1); return i < 0 || j < 0 || i >= W || j >= H ? -1 : j * W + i; };
  await say?.(.2, '砌墙、开窗、盖屋顶');
  const m = new Mesh(), r = rnd(3), hAt = (x, z) => { const k = cell(x, z); return k < 0 ? 0 : height[k] / 2; };
  const inCampus = (x, z) => x > -640 && x < 745 && z > -690 && z < 700;
  const wallMat = (id, bw, fh, seed) => (id | Math.round(bw * 20) << 8 | Math.round(fh * 20) << 16 | (seed & 255) << 24) >>> 0;
  // land lower than the campus: { box: [u0, v0, u1, v1], levels: [depth...], height(u, v) <= 0 } on a grid of 2 m. up: true = higher than the campus, levels negative, cells do not have to meet. In the fine raster the upper 3 bits say who draws a spot: 0 the plane at 0, 1..6 a plane at -levels[n - 1], 7 the triangles below
  const levels = [], lands = fixes.filter(f => f.land).flatMap(f => f.land).map(L => {
    const [u0, v0, u1, v1] = L.box, nu = Math.round((u1 - u0) / 2), nv = Math.round((v1 - v0) / 2), h = new Float32Array((nu + 1) * (nv + 1)); L.levels.forEach(q => levels.includes(q) || levels.push(q));
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) h[j * (nu + 1) + i] = i && j && i < nu && j < nv ? Math.min(0, L.height(u0 + i * 2, v0 + j * 2)) : 0; const c = new Float32Array(nu * nv * 4), up = !!L.up; for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) [[0, 0], [1, 0], [1, 1], [0, 1]].forEach(([a, b], e) => c[(j * nu + i) * 4 + e] = up ? L.height(u0 + (i + .01 + a * .98) * 2, v0 + (j + .01 + b * .98) * 2) : h[(j + b) * (nu + 1) + i + a]); return { u0, v0, u1, v1, nu, nv, h, c, up, levels: L.levels };
  });
  const landAt = (x, z) => { for (const L of lands) if (x > L.u0 && x < L.u1 && -z > L.v0 && -z < L.v1) { const a = (x - L.u0) / 2, b = (-z - L.v0) / 2, i = Math.floor(a), j = Math.floor(b), p = a - i, q = b - j, k = (j * L.nu + i) * 4, c = L.c, y = p >= q ? c[k] + p * (c[k + 1] - c[k]) + q * (c[k + 2] - c[k + 1]) : c[k] + q * (c[k + 3] - c[k]) + p * (c[k + 2] - c[k + 3]); if (y) return y; } return 0; };
  for (const L of lands) {
    if (fine === RAW.f) fine = RAW.f.slice(); const { nu, nv, h } = L, n = nu + 1, K2 = 2 * G.K, FW = W * G.K, nrm = (i, j) => { const at = (a, b) => h[Math.max(0, Math.min(nv, b)) * n + Math.max(0, Math.min(nu, a))], a = (at(i - 1, j) - at(i + 1, j)) / 4, b = (at(i, j + 1) - at(i, j - 1)) / 4, l = Math.hypot(a, 1, b); return [a / l, 1 / l, b / l]; };
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const k = j * n + i, q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], y = [...L.c.subarray((j * nu + i) * 4, (j * nu + i) * 4 + 4)]; if (y.every(v => Math.abs(v) < .004)) continue;
      const lv = y.every(v => Math.abs(v - y[0]) < 1e-3) ? levels.findIndex(d => Math.abs(d + y[0]) < 2e-3) + 1 : 0, flag = (lv || 7) << 5, c0 = Math.round((L.u0 + i * 2 - U0) * G.K), r0 = Math.round((V1 - L.v0 - j * 2 - 2) * G.K);
      for (let b = 0; b < K2; b++) for (let a = 0; a < K2; a++) { const e = (r0 + b) * FW + c0 + a; fine[e] = fine[e] & 31 | flag; } if (lv) continue;
      const N = L.up ? (a => q.map(() => a))((() => { const a = (y[0] + y[3] - y[1] - y[2]) / 4, b = (y[2] + y[3] - y[0] - y[1]) / 4, l = Math.hypot(a, 1, b); return [a / l, 1 / l, b / l]; })()) : q.map(([a, b]) => nrm(a, b)), put = (up, t, mat, list) => { m.room(4); const o = m.n; q.forEach(([a, b], e) => m.vert(L.u0 + a * 2, y[e] + up, -L.v0 - b * 2, t, 0, ...N[e], mat)); list.push(o, o + 1, o + 2, o, o + 2, o + 3); }, ch = m.into(L.u0 + i * 2 + 1, -L.v0 - j * 2 - 1);
      put(0, 0, M.GROUND, ch.big); for (let l = 1; l <= 6; l++) put(l / 6 * .125, l / 6, M.GRASS, ch.grass);
    }
  }
  const roadY = (x, z) => { const i = Math.floor((x - U0) * G.K), j = Math.floor((z + V1) * G.K); return i >= 0 && j >= 0 && i < W * G.K && j < H * G.K && (fine[j * W * G.K + i] & 31) === 2 ? -ROAD : 0; };
  const doors = [];
  function wallRun(p, lo, hi, id, closed) { // p = [x,z,...] with the building on the right hand side when walking along it
    const T = WALL[id] || WALL[10], h = hi - lo, n = p.length / 2;
    for (let i = 0; i + 1 < n; i++) {
      const ax = p[i * 2], az = p[i * 2 + 1], bx = p[i * 2 + 2], bz = p[i * 2 + 3], L = Math.hypot(bx - ax, bz - az); if (L < .05) continue;
      const dx = (bx - ax) / L, dz = (bz - az) / L, nx = dz, nz = -dx, N = [nx, 0, nz], fine_ = inCampus(ax, az), seed = (Math.abs(ax * 13 + az * 7) | 0) & 255;
      // seen from outside the wall runs from b to a
      const P = (s, y, o = 0) => [bx - dx * s + nx * o, y, bz - dz * s + nz * o];
      if (fixes.length && gone('walls', (ax + bx) / 2, -(az + bz) / 2, lo, hi, id, L)) continue;
      const nf = Math.max(1, Math.round(h / 3.6)), fh = h / nf, win = L > 2.1 && h > 2.3, nb = win ? Math.max(1, Math.round(L / T.bay)) : 1, bw = L / nb;
      const strips = Math.max(1, Math.ceil(L / 60)); // long walls in pieces, so that far parts can be skipped
      for (let k = 0; k < strips; k++) { const s0 = Math.round(nb * k / strips), s1 = Math.round(nb * (k + 1) / strips); if (s1 > s0) m.quad(P(s0 * bw, lo), P(s1 * bw, lo), P(s1 * bw, hi), P(s0 * bw, hi), N, win ? [s0, 0, s1, 0, s1, nf, s0, nf] : [0, 0, L, 0, L, h, 0, h], wallMat(win ? id : id | 64, Math.min(bw, 12.7), Math.min(fh, 12.7), seed)); }
      if (!fine_ || L < .8) continue;
      const rib = (s0, s1, y0, y1, o, mm) => { // a bar standing out of the wall
        m.quad(P(s0, y0, o), P(s1, y0, o), P(s1, y1, o), P(s0, y1, o), N, [s0, y0, s1, y0, s1, y1, s0, y1], mm, 1); m.quad(P(s0, y1, o), P(s1, y1, o), P(s1, y1), P(s0, y1), [0, 1, 0], null, mm, 1); m.quad(P(s0, y0), P(s1, y0), P(s1, y0, o), P(s0, y0, o), [0, -1, 0], null, mm, 1);
        m.quad(P(s0, y0), P(s0, y0, o), P(s0, y1, o), P(s0, y1), [dx, 0, dz], null, mm, 1); m.quad(P(s1, y0, o), P(s1, y0), P(s1, y1), P(s1, y1, o), [-dx, 0, -dz], null, mm, 1);
      };
      const trim = (M.TRIM | T.trim << 8) >>> 0;
      if (T.band && h > 2.6) for (let f = 1; f <= nf; f++) { const y = lo + f * fh; rib(-T.band[1], L + T.band[1], y - T.band[0], f === nf ? y + .02 : y, T.band[1] * (f === nf ? 1.6 : 1), trim); }
      if (lo < .3 && h > 3) rib(-.05, L + .05, 0, .55, .06, (M.TRIM | (id === 0 || id === 9 ? 0x8b8478 : 0x8d8a83) << 8) >>> 0); // plinth
      if (win && T.pil && nb > 1) for (let b = 0; b <= nb; b++) { const s = b * bw, w = Math.min(.5, bw * .16) / 2; rib(Math.max(0, s - w), Math.min(L, s + w), lo + (lo < .3 ? .55 : 0), hi - (T.band ? T.band[0] : 0), T.pil, wallMat(id | 64, 1, 1, seed)); }
      if (win && T.sill) { // sills, some with an outdoor unit of an air conditioner below
        const [ww, , sy] = WIN[id]; for (let b = 0; b < nb; b++) for (let f = 0; f < nf; f++) { if (id === 0 && nf > 1 && f === 0 && b === (nb >> 1) && L > 22 && lo < .3) continue; const c = (b + .5) * bw, w = Math.min(ww, bw - .5) / 2 + .1, y = lo + f * fh + sy; rib(c - w, c + w, y - .12, y, T.sill, trim); if (T.ac && r() < T.ac && f > 0) { const q = c + (r() - .5) * .5; m.box(...P(q, y - .92, .24), .82, .56, .34, rgb(0xd9dad6), Math.atan2(nx, nz), 1); } }
      }
      if (lo < .3 && L > 20 && nf > 2 && id !== 9 && id !== 7 && inCampus(ax, az)) doors.push({ L, c: P(L / 2, 0), nx, nz, id, dx, dz });
    }
  }
  for (const w of G.walls) wallRun(w.slice(3), w[0], w[1], w[2]);
  // flat roofs with a parapet, small houses for the stairs, vents
  const inside = (x, z, R) => { let c = false; for (let i = 0, j = R.length - 2; i < R.length; j = i, i += 2) if ((R[i + 1] > z) !== (R[j + 1] > z) && x < (R[j] - R[i]) * (z - R[i + 1]) / (R[j + 1] - R[i + 1]) + R[i]) c = !c; return c; };
  const edgeDist = (x, z, R) => { let d = 1e9; for (let i = 0, j = R.length - 2; i < R.length; j = i, i += 2) { const ex = R[i] - R[j], ez = R[i + 1] - R[j + 1], t = Math.max(0, Math.min(1, ((x - R[j]) * ex + (z - R[j + 1]) * ez) / (ex * ex + ez * ez || 1))); d = Math.min(d, Math.hypot(x - R[j] - ex * t, z - R[j + 1] - ez * t)); } return d; };
  for (const [y, rf, rings] of G.roofs) {
    if (fixes.length) { const q = rings[0]; let a = 0, b = 0; for (let i = 0; i < q.length; i += 2) { a += q[i]; b += q[i + 1]; } if (gone('roofs', a * 2 / q.length, -b * 2 / q.length, y, rf)) continue; }
    const flat = rings.flat(), holes = []; let k = 0; rings.slice(0, -1).forEach(q => { k += q.length / 2; holes.push(k); });
    const t = earcut(flat, holes), mt = (M.ROOF + rf) >>> 0; for (let i = 0; i < t.length; i += 3) { const q = [t[i], t[i + 1], t[i + 2]].map(j => [flat[j * 2], y, flat[j * 2 + 1]]), cr = (q[1][0] - q[0][0]) * (q[2][2] - q[0][2]) - (q[1][2] - q[0][2]) * (q[2][0] - q[0][0]); if (cr > 0) q.reverse(); m.tri(q[0], q[1], q[2], [0, 1, 0], null, mt); }
    const R = rings[0]; let area = 0; for (let i = 0, j = R.length - 2; i < R.length; j = i, i += 2) area += R[j] * R[i + 1] - R[i] * R[j + 1]; area = Math.abs(area / 2);
    if (y < 4 || area < 60 || rf === 6) continue; const near = inCampus(R[0], R[1]);
    for (const Q of rings) { // parapet: up on the wall plane, flat top, down inside
      const n = Q.length / 2, D = []; for (let i = 0; i < n; i++) { const j = (i + 1) % n, x = Q[j * 2] - Q[i * 2], z = Q[j * 2 + 1] - Q[i * 2 + 1], L = Math.hypot(x, z) || 1; D.push([x / L, z / L, L]); }
      const off = i => { const a = D[(i + n - 1) % n], b = D[i], nx = -(a[1] + b[1]), nz = a[0] + b[0], q = nx * -b[1] + nz * b[0], k = Math.abs(q) < .5 ? .28 : .28 / q; return [Q[i * 2] + nx * k, Q[i * 2 + 1] + nz * k]; };
      const O = [...Array(n).keys()].map(off), ph = .75, pm = (M.PARAPET) >>> 0;
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n, a = [Q[i * 2], Q[i * 2 + 1]], b = [Q[j * 2], Q[j * 2 + 1]], [dx, dz, L] = D[i]; if (L < .1) continue; const nx = dz, nz = -dx; if (hAt((a[0] + b[0]) / 2 + nx * .8, (a[1] + b[1]) / 2 + nz * .8) > y + .4) continue;
        m.quad([b[0], y, b[1]], [a[0], y, a[1]], [a[0], y + ph, a[1]], [b[0], y + ph, b[1]], [nx, 0, nz], [0, 0, L, 0, L, ph, 0, ph], pm); m.quad([b[0], y + ph, b[1]], [a[0], y + ph, a[1]], [O[i][0], y + ph, O[i][1]], [O[j][0], y + ph, O[j][1]], [0, 1, 0], null, pm);
        m.quad([O[i][0], y, O[i][1]], [O[j][0], y, O[j][1]], [O[j][0], y + ph, O[j][1]], [O[i][0], y + ph, O[i][1]], [-nx, 0, -nz], [0, 0, L, 0, L, ph, 0, ph], pm);
      }
    }
    if (!near || area < 220) continue; let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (let i = 0; i < R.length; i += 2) { a = Math.min(a, R[i]); b = Math.max(b, R[i]); c = Math.min(c, R[i + 1]); d = Math.max(d, R[i + 1]); }
    const ok = (x, z, q) => inside(x, z, R) && rings.every(Q => edgeDist(x, z, Q) > q) && !rings.slice(1).some(Q => inside(x, z, Q)) && Math.abs(hAt(x, z) - y) < .7;
    let put = 0; for (let i = 0; i < 60 && put < Math.min(5, area / 500); i++) { const x = a + r() * (b - a), z = c + r() * (d - c); if (!ok(x, z, 4.5)) continue; put++; if (put % 3 === 1 && y > 9) { m.box(x, y, z, 5.4, 2.7, 3.4, wallMat(10 | 64, 1, 1, 3)); m.box(x, y + 2.7, z, 5.9, .22, 3.9, rgb(0xbdbab2)); m.box(x, y, z + 1.72, .95, 2.05, .08, rgb(0x5b6670)); } else if (put % 3 === 2) { m.box(x, y + .5, z, 2.2, 1.5, 2.2, rgb(0xc3c7ca)); m.box(x, y, z, 1.8, .5, 1.8, rgb(0x7b7d7c)); } else for (let q = 0; q < 3; q++) m.box(x + q * 1.5, y, z, .7, .85, .7, rgb(0x9b9d9c), 0, 1); }
    for (let i = 0; i < area / 90; i++) { const x = a + r() * (b - a), z = c + r() * (d - c); if (ok(x, z, 1.4)) m.box(x, y, z, .28, .7, .28, rgb(0x8a8c8b), 0, 1); }
  }
  // sloped roofs: rectangle with a ridge along the longer side
  function hipped(cx, cz, w, d, yaw, h, rise, rf, over, hipIn) {
    const c = Math.cos(yaw), s = Math.sin(yaw), P = (a, y, b) => [cx + a * c - b * s, y, cz + a * s + b * c], X = w / 2 + over, Z = d / 2 + over, drop = rise * over / (d / 2), y0 = h - drop * .5, y1 = h + rise, R = Math.max(0, X - Z * hipIn), mt = (M.ROOF + rf) >>> 0;
    const nrm = (a, b, e) => { const u = b.map((v, i) => v - a[i]), v = e.map((q, i) => q - a[i]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], L = Math.hypot(...n) || 1; return n.map(q => q / L); };
    const A = P(-X, y0, Z), B = P(X, y0, Z), C2 = P(X, y0, -Z), D = P(-X, y0, -Z), E = P(-R, y1, 0), F = P(R, y1, 0), sl = Math.hypot(Z, y1 - y0);
    m.quad(A, B, F, E, nrm(A, B, F), [-X, 0, X, 0, R, sl, -R, sl], mt); m.quad(C2, D, E, F, nrm(C2, D, E), [-X, 0, X, 0, R, sl, -R, sl], mt);
    if (hipIn) { m.tri(B, C2, F, nrm(B, C2, F), [-Z, 0, Z, 0, 0, sl], mt); m.tri(D, A, E, nrm(D, A, E), [-Z, 0, Z, 0, 0, sl], mt); }
    m.quad(D, C2, B, A, [0, -1, 0], null, (M.TRIM | 0x6a625a << 8) >>> 0); return { P, y0, y1 };
  }
  const ringWalls = (P, w, d, lo, hi, id) => { const q = [P(-w / 2, 0, -d / 2), P(w / 2, 0, -d / 2), P(w / 2, 0, d / 2), P(-w / 2, 0, d / 2), P(-w / 2, 0, -d / 2)]; wallRun(q.flatMap(p => [p[0], p[2]]), lo, hi, id); };
  for (const [u0, v0, u1, v1, h, wl, rf, n] of G.hips) {
    if (gone('roofs', (u0 + u1) / 2, (v0 + v1) / 2, h, rf)) continue;
    const a = Math.min(u0, u1), b = Math.max(u0, u1), c = -Math.max(v0, v1), d = -Math.min(v0, v1), cx = (a + b) / 2, cz = (c + d) / 2, w = b - a, dd = d - c, lo = 0;
    if (w >= dd) { const o = hipped(cx, cz, w, dd, 0, h, n * .5 + .8, rf, .6, 1); ringWalls(o.P, w, dd, lo, h, wl); } else { const o = hipped(cx, cz, dd, w, Math.PI / 2, h, n * .5 + .8, rf, .6, 1); ringWalls(o.P, dd, w, lo, h, wl); }
  }
  for (const [cx, cv, w, d, an, h, rf] of G.gables) {
    let yaw = an * Math.PI / 180, a = w, b = d; if (a < b) { [a, b] = [b, a]; yaw += Math.PI / 2; } if (b < 2) continue;
    const rise = Math.min(2, b * .24), o = hipped(cx, -cv, a, b, yaw, h, rise, rf, .35, 0), P = o.P; ringWalls(P, a, b, 0, h, rf === 2 ? 8 : 7);
    for (const s of [-1, 1]) { const A = P(s * a / 2, h, b / 2), B = P(s * a / 2, h, -b / 2), T = P(s * a / 2, h + rise * .94, 0), n = [Math.cos(yaw) * s, 0, Math.sin(yaw) * s]; m.tri(...(s > 0 ? [A, B, T] : [B, A, T]), n, [0, 0, b, 0, b / 2, rise], wallMat((rf === 2 ? 8 : 7) | 64, 1, 1, 5)); }
  }
  for (const [u, v, rx, rz, base, k, rf] of G.domes) {
    if (gone('roofs', u, v, base, rf)) continue;
    const cz = -v, A = 28, B = 7, up = k > 0 ? k : 3.4, P = (i, j) => { const a = i / A * 6.28318, e = j / B * 1.5708, q = k > 0 ? Math.cos(e) : 1 - j / B; return [u + Math.cos(a) * rx * q, base + (k > 0 ? Math.sin(e) : j / B) * up, cz + Math.sin(a) * rz * q]; };
    for (let i = 0; i < A; i++) for (let j = 0; j < B; j++) { const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1), mx = (a[0] + c[0]) / 2 - u, mz = (a[2] + c[2]) / 2 - cz, n = k > 0 ? [mx / rx / rx, ((a[1] + c[1]) / 2 - base) / up / up, mz / rz / rz] : [mx / rx * up / rx, 1, mz / rz * up / rz], L = Math.hypot(...n); m.quad(b, a, d, c, n.map(q => q / L), [i + 1, j, i, j, i, j + 1, i + 1, j + 1], (M.ROOF + rf) >>> 0); }
  }
  // entrances: porch, steps, glass doors in the middle of long walls that face open ground
  const used = []; for (const D of doors.sort((a, b) => b.L - a.L)) {
    const [x, , z] = D.c; let open = !gone('doors', x, -z); for (const q of [3, 6, 10]) if (hAt(x + D.nx * q, z + D.nz * q) > .6) open = false; if (!open || used.some(p => Math.hypot(p[0] - x, p[1] - z) < 26)) continue; used.push([x, z]); const yaw = Math.atan2(D.nx, D.nz), at = (o, s = 0) => [x + D.nx * o - D.dx * s, z + D.nz * o - D.dz * s], B = (o, s, y, w, h, d, c, sm) => { const p = at(o, s); m.box(p[0], y, p[1], w, h, d, c, yaw, sm); };
    B(.09, 0, .3, 5.6, 2.75, .16, M.GLASSDOOR); B(1.5, 0, 3.25, 7.4, .34, 3.2, rgb(0xd8d2c4)); B(1.5, 0, 3.59, 7.0, .1, 2.8, rgb(0x8f8a80)); for (const s of [-3.2, 3.2]) B(2.75, s, .3, .34, 2.95, .34, rgb(0xcfc7b6)); B(1.6, 0, 0, 7.6, .3, 3.3, rgb(0xb9b2a4)); B(3.45, 0, 0, 7.6, .15, .42, rgb(0xaaa397));
  }

  // ------------------------------------------------------------------ small things
  await say?.(.35, '摆路灯、球门和校门');
  const solids = new Map(), solid = (x, z, w, d, y0, y1, yaw = 0) => { const c = Math.cos(yaw), s = Math.sin(yaw), rx = Math.abs(c * w / 2) + Math.abs(s * d / 2) + .3, rz = Math.abs(s * w / 2) + Math.abs(c * d / 2) + .3, o = [x, z, w / 2 + .24, d / 2 + .24, y0, y1, c, s]; for (let i = Math.floor(x - rx); i <= x + rx; i++) for (let j = Math.floor(z - rz); j <= z + rz; j++) { const k = i + ',' + j; solids.has(k) ? solids.get(k).push(o) : solids.set(k, [o]); } };
  const B = (x, y, z, w, h, d, c, yaw = 0, small) => { if (fixes.length && gone('props', x, -z, y)) return; if (lands.length) y += landAt(x, z); m.box(x, y, z, w, h, d, typeof c === 'string' ? rgb(hex(c)) : c, yaw, small); if (y < 4) solid(x, z, w, d, y, y + h, yaw); };
  C.lamps.forEach(([u, v]) => { B(u, 0, -v, .34, .5, .34, '#565c63'); B(u, .5, -v, .15, 7.1, .15, '#6d747c'); B(u, 7.5, -v, 1.7, .1, .12, '#6d747c'); for (const s of [-.75, .75]) { B(u + s, 7.42, -v, .6, .12, .28, '#4c5259'); B(u + s, 7.36, -v, .5, .06, .22, M.LAMP); } });
  C.goals.forEach(([u, v]) => { const w = 7.32; for (const s of [-1, 1]) { B(u + s * w / 2, 0, -v, .12, 2.44, .12, '#f2f2ee'); } B(u, 2.44, -v, w + .12, .12, .12, '#f2f2ee'); });
  C.hoops.forEach(([u, v, a]) => { const y = a * Math.PI / 180, c = Math.cos(y), s = Math.sin(y), P = (o, yy, w, h, d, k) => B(u + s * o, yy, -(v + c * o), w, h, d, k, y); P(-1.2, 0, .18, 3.4, .18, '#39465a'); P(-.6, 3.1, .12, .12, 1.3, '#39465a'); P(0, 2.9, 1.8, 1.05, .06, '#eef0f0'); P(-.035, 3.05, .6, .45, .02, '#c8452c'); P(.28, 3.0, .45, .04, .45, '#d9602c'); });
  C.nets.forEach(([a, b, c, d]) => { B((a + c) / 2, 0, -(b + d) / 2, c - a, .95, .05, '#dfe3e3'); B(a, 0, -b, .1, 1.07, .1, '#39465a'); B(c, 0, -d, .1, 1.07, .1, '#39465a'); });
  // no vehicles anywhere on the map
  for (let i = 0; i < 22; i++) B(-214 - i * .08, i * .95, -195 + i * .09, 3.4 - i * .135, .96, 1.5 - i * .045, i % 2 ? '#5d6b73' : '#66757e', .5 + i * .012);
  for (const s of [-1, 1]) { const u = -112 + s * 33; for (const o of [-4, 4]) { B(u + o, 0, -668, 2, 12, 2.4, '#a7a9a6'); B(u + o, 0, -668, 2.5, 1.1, 2.9, '#8c8f8d'); } B(u, 11.4, -668, 11.6, 2, 2.8, '#b4b6b2'); B(u, 13.4, -668, 12.4, .3, 3.4, '#cfd1cc'); B(u, 9.4, -668, 6, .5, 1.6, '#8c8f8d'); B(u + s * 13, 0, -667, 14, 2.6, .6, '#b06a55'); B(u + s * 13, 2.6, -667, 14.4, .25, .9, '#d8cfbd'); B(u + s * 13, 0, -667, 14.3, .4, .9, '#8b8478'); if (!gone('props', u + s * 13, 667, 1)) m.quad([u + s * 13 + 5.2, .75, -667.32], [u + s * 13 - 5.2, .75, -667.32], [u + s * 13 - 5.2, 2.24, -667.32], [u + s * 13 + 5.2, 2.24, -667.32], [0, 0, -1], [0, 0, 1, 0, 1, 1, 0, 1], M.SIGN); }
  B(-112, 0, -668, 5, 3, 3.4, '#c9cbc6'); B(-112, 3, -668, 6, .35, 4.4, '#8c8f8d'); for (const z of [-666.2, -669.8]) { B(-112, 1, z, 3.8, 1.1, .1, '#2f4758'); B(-112, 1, z, .12, 1.1, .16, '#e9e6dc'); } B(-109.45, .1, -668, .1, 2.1, 1, '#5a6b74');
  for (const s of [-1, 1]) for (let i = s > 0 ? 5 : 0; i < 14; i++) B(-112 + s * (3.6 + i * 1.7), .8, -668, 1.7, .14, .1, i % 2 ? '#d43c2c' : '#f1f1ec');
  for (const v of [-24, -44]) B(737, 0, -v, 2.4, 9, 2.4, '#a7a9a6'); B(737, 8.4, 34, 2.2, 1.4, 23, '#b4b6b2'); B(737, .8, 29, .15, .2, 8.6, '#d43c2c'); B(737, .8, 39, .15, .2, 8.6, '#d43c2c');
  for (const v of [24, 44]) B(-428, 0, -v, 1.6, 6, 1.6, '#a7a9a6'); B(-428, 5.6, -34, 1.5, .9, 21, '#b4b6b2');
  for (const s of [193.2, 196.8]) { for (let u = -118; u <= -92; u += 2) { const k = hAt(u + .5, -195); B(u, k, -s, .22, 1, .22, '#eceae2'); B(u, k + 1, -s, .3, .12, .3, '#d8d4c8'); } for (let i = 0; i < 13; i++) { const u = -117 + i * 2, k = hAt(u, -195); B(u, k + .62, -s, 2, .16, .14, '#eceae2'); B(u, k + .2, -s, 2, .28, .08, '#dcd9cf'); } }
  for (let y = 0; y < 34; y += 2) { B(-14, y, -384, 1.5, .16, 1.5, '#d8a11e'); } for (const a of [-.65, .65]) for (const b of [-.65, .65]) B(-14 + a, 0, -384 + b, .2, 35, .2, '#e0aa22'); B(-2, 34, -384, 42, .7, .8, '#e0aa22'); B(-24, 32.6, -384, 5, 2.2, 1.6, '#7b7d7c'); B(12, 14, -384, .06, 20, .06, '#333333'); B(-14, 35, -384, .8, 5, .8, '#e0aa22');
  const YURTS = [[553, -254], [561, -254], [568, -254], [576, -254], [550, -263], [558, -263], [566, -263], [574, -263], [540, -256]];
  const frustum = (x, z, y0, y1, r0, r1, c) => { const A = 14; for (let i = 0; i < A; i++) { const a = i / A * 6.28318, b = (i + 1) / A * 6.28318, P = (t, r, y) => [x + Math.cos(t) * r, y, z + Math.sin(t) * r], k = (a + b) / 2, sl = (r0 - r1) / (y1 - y0), L = Math.hypot(1, sl); m.quad(P(b, r0, y0), P(a, r0, y0), P(a, r1, y1), P(b, r1, y1), [Math.cos(k) / L, sl / L, Math.sin(k) / L], null, rgb(c)); } };
  for (const [u, v] of YURTS) { if (gone('props', u, v, 0)) continue; const x = u + .5, z = -v + .5; frustum(x, z, 0, .2, 3.4, 3.4, 0xb9a78a); frustum(x, z, .2, 1.72, 3.32, 3.32, 0xf1eee4); frustum(x, z, 1.72, 2.0, 3.38, 3.38, 0x2f63ab); frustum(x, z, 2.0, 3.15, 3.5, 1.0, 0xf4f2ea); frustum(x, z, 3.15, 3.35, .9, .7, 0x2f63ab); frustum(x, z, 3.35, 3.42, .7, .01, 0xd9d3c4); m.box(x, 0, z + 3.3, 1.3, 1.75, .22, rgb(0xa8442a)); m.box(x, .1, z + 3.42, .98, 1.5, .06, rgb(0xd08a3a)); }
  for (let a = 0; a < 12; a++) { const t = a / 12 * 6.283, x = -214 + Math.sin(t) * 22, z = -195 + Math.cos(t) * 22; bench(x, z, t); } for (let v = 145; v < 280; v += 17) for (const u of [-140, -70.5]) bench(u, -v, Math.PI / 2);
  function bench(x, z, yaw) { const c = Math.cos(yaw), s = Math.sin(yaw); for (const o of [-.17, 0, .17]) B(x + s * o, .4, z + c * o, 1.8, .05, .13, '#96683c', yaw); for (const o of [-.65, .65]) B(x + c * o, 0, z - s * o, .1, .4, .44, '#5f6467', yaw); }
  for (const [u0, v0, u1, v1, w] of C.lines) { const L = Math.hypot(u1 - u0, v1 - v0); if (L < .02 || gone('lines', (u0 + u1) / 2, (v0 + v1) / 2)) continue; const dx = (u1 - u0) / L, dz = -(v1 - v0) / L, ox = -dz * w / 2, oz = dx * w / 2, y = .012 + roadY((u0 + u1) / 2, -(v0 + v1) / 2); m.quad([u0 + ox, y, -v0 + oz], [u1 + ox, y, -v1 + oz], [u1 - ox, y, -v1 - oz], [u0 - ox, y, -v0 - oz], [0, 1, 0], [0, 0, L, 0, L, w, 0, w], M.LINE); }

  // ------------------------------------------------------------------ what was corrected from photos
  const deck = new Map(), loft = new Map(), signs = [], styles = [], extra = []; let seen = 0; // extra: trees seen in photos [x, z, kind, height, variant]
  const lights = C.lamps.filter(([u, v]) => !fixes.some(f => f.ownLights && f.props?.(u, v, 5))).map(([u, v]) => [u, 7.1, -v, 19]);
  for (const f of fixes) if (f.build) f.build(makeKit({ M, m, solid, deck, loft, signs, styles, earcut, U0, V1, W, H, K: G.K, hAt, landAt, addTree(...t) { extra.push(t); }, addLight(...t) { lights.push(t); }, setHeight(i, v) { if (height === RAW.h) height = RAW.h.slice(); height[i] = v; }, groundAt: i => ground1[i] & 31, fineAt: i => fine[i] & 31, setGround(i, v) { if (ground1 === RAW.g) ground1 = RAW.g.slice(); ground1[i] = v; }, setFine(i, v) { if (fine === RAW.f) fine = RAW.f.slice(); fine[i] = fine[i] & 224 | v; } }, seen++));

  // ------------------------------------------------------------------ trees
  await say?.(.45, '种 1.8 万棵树');
  const N0 = treeRaw.length / 4, N = N0 + extra.length, trees = new Float32Array(N * 8), treeH = new Float32Array(N), trunk = new Map(), canopy = new Uint8Array(W * H), tr = rnd(11), kinds = [0, 0, 0, 0, 0, 0];
  for (let i = 0; i < N; i++) {
    const e = i >= N0 && extra[i - N0], x = e ? e[0] : U0 + treeRaw[i * 4] / 10, z = e ? e[1] : -V1 + treeRaw[i * 4 + 1] / 10, kind = e ? e[2] : treeRaw[i * 4 + 2], h = e ? e[3] : treeRaw[i * 4 + 3] / 10, T = treeOf(kind, e?.[4]), sc = h / T.h, v = e?.[4] ?? Math.floor(tr() * T.variants), yaw = kind === 5 ? 0 : e?.[5] ?? tr() * 6.28318, cut = !e && fixes.length && gone('trees', x, -z, kind); kinds[kind]++;
    trees.set([x, cut ? 9000 : z, cut ? .01 : sc, yaw, kind * 4 + v, tr(), T.r * sc, landAt(x, z) - (e?.[6] || 0)], i * 8); treeH[i] = h; if (cut) continue;
    if (kind === 5) { const y = landAt(x, z); solid(x, z, 1.7, 1.7, y, y + h); } else { const k = Math.floor(x) + ',' + Math.floor(z); trunk.set(k, [x, z, T.trunk * sc * 2]); }
    const R = T.r * sc * 1.05, R2 = Math.ceil(R); for (let b = -R2; b <= R2; b++) for (let a = -R2; a <= R2; a++) { const k = cell(x + a, z + b), d = Math.hypot(a, b) / R; if (k >= 0 && d < 1) canopy[k] = Math.max(canopy[k], 255 * Math.min(1, (1 - d) * 1.6)); }
  }
  const chunks = []; const index = []; for (const c of m.chunks.values()) { const o = { b0: index.length }; for (const k of c.big) index.push(k); o.bn = index.length - o.b0; o.s0 = index.length; for (const k of c.small) index.push(k); o.sn = index.length - o.s0; let mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9]; for (let i = o.b0; i < index.length; i++) { const v = index[i] * 7; for (let q = 0; q < 3; q++) { const t = m.f[v + q]; if (t < mn[q]) mn[q] = t; if (t > mx[q]) mx[q] = t; } } o.min = mn; o.max = mx; chunks.push(o); o.src = c; } const rayIndex = index.length; for (const o of chunks) { o.g0 = index.length; for (const k of o.src.grass) index.push(k); o.gn = index.length - o.g0; delete o.src; } // the grass on slopes comes last: rays do not see it
  return { C, W, H, U0, V1, K: G.K, roadY, landAt, lands, levels, lights, rayIndex, treeH, ground: ground1, height, fine, cell, hAt, canopy, vertices: new Uint8Array(m.buf, 0, m.n * 28), f: m.f, u: m.u, vertexCount: m.n, index: new Uint32Array(index), chunks, trees, treeCount: N, trunk, solids, kinds, deck, loft, signs, styles, ownGround: fine !== RAW.f };
}

// opening of every wall kind: width, height, sill height, depth (also used by the shaders)
export const WIN = [[2.3, 2.0, .95, .24], [1.7, 1.75, .95, .2], [1.9, 2.35, .7, .3], [2.7, 3.2, .16, .1], [1.8, 1.65, .95, .2], [2.0, 1.9, .9, .24], [1.9, 1.6, .9, .2], [1.4, 1.35, 1.0, .18], [0, 0, 0, 0], [0, 0, 0, 0], [1.7, 1.3, 1.2, .16], [1.7, 1.9, .7, .22]];

// tree kinds: natural height, crown radius, trunk radius
export const TREE = [
  { h: 14, r: 1.9, trunk: .17, variants: 3 }, { h: 8, r: 3.6, trunk: .24, variants: 3 }, { h: 7.5, r: 2.9, trunk: .18, variants: 3 }, { h: 7, r: 2.1, trunk: .14, variants: 3 }, { h: 4, r: 1.9, trunk: .1, variants: 3 }, { h: 1.4, r: 1.15, trunk: .04, variants: 2 },
];
TREE.pine = { h: 9, r: 3.7, trunk: .16 }; // Chinese pine from photo no. 2 (kind 3, variant 3): bare trunk, spreading boughs with tufts of long needles
TREE.birch = { h: 8.4, r: 2.3, trunk: .07 }; // birch from photo no. 5 (kind 0, variant 3): three or four slender white stems from one foot
export const treeOf = (kind, v) => kind === 3 && v === 3 ? TREE.pine : kind === 0 && v === 3 ? TREE.birch : TREE[kind];
// crown = a few round clumps [x, y, z, radius, flattening]; the pictures, the shadows and the reflections all use the same clumps
export function clumps(kind, v) {
  const q = rnd(kind * 31 + v * 7 + 1), j = a => (q() - .5) * a, o = [];
  if (kind === 3 && v === 3) { o.push([.1, 7.7, .1, 1.35, .75], [0, 6, .1, 2.0, .6]); for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 + .4; o.push([Math.cos(a) * 1.9, 4.3 + (i % 2) * .9, Math.sin(a) * 1.9, 1.45, .5]); } }
  else if (kind === 0 && v === 3) { o.push([0, 7.2, .1, 1.1, 1.1]); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + .3, R = i % 2 ? 1.35 : 1.0; o.push([Math.cos(a) * R, i % 2 ? 4.5 : 5.9, Math.sin(a) * R, i % 2 ? 1.05 : 1.15, .95]); } }
  else if (kind === 0) { for (let i = 0; i < 7; i++) { const t = i / 6; o.push([j(.5), 3.6 + t * 9.2, j(.5), (1.55 - Math.abs(t - .3) * 1.35) * (.92 + q() * .16), 1.35]); } }
  else if (kind === 1) { o.push([j(.4), 6.6, j(.4), 1.9, .75]); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + j(.5), R = 1.9 + q() * .7; o.push([Math.cos(a) * R, 4.6 + j(.9), Math.sin(a) * R, 1.25 + q() * .3, 1.5]); } }
  else if (kind === 2) { o.push([j(.5), 5.9, j(.5), 1.6, .85]); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + j(.7), R = 1.3 + q() * .6; o.push([Math.cos(a) * R, 4.1 + j(1.4), Math.sin(a) * R, 1.25 + q() * .4, .85]); } }
  else if (kind === 3) { for (let i = 0; i < 6; i++) { const t = i / 5; o.push([j(.15), 1.15 + t * 5.1, j(.15), 1.9 * (1 - t * .82), .52]); } }
  else if (kind === 4) { for (let i = 0; i < 6; i++) { const a = i / 5 * 6.283 + j(.7), R = i ? .85 + q() * .4 : 0; o.push([Math.cos(a) * R, i ? 2.3 + j(.7) : 3.1, Math.sin(a) * R, .78 + q() * .25, .85]); } }
  else o.push([-.45, .72, -.45, .72, .95], [.45, .72, .45, .72, .95], [-.45, .72, .45, .72, .95], [.45, .72, -.45, .72, .95], [0, .8, 0, .72, .85]);
  return o;
}

// one piece of a branch as a tube; r is also stored, so that the picture can keep thin twigs at least one texel wide
const limbs = (push, idx, n) => (a, b, r0, r1, S, id = 0) => {
  const d = b.map((x, i) => x - a[i]), L = Math.hypot(...d) || 1, w = d.map(x => x / L), u = Math.abs(w[1]) > .9 ? [1, 0, 0] : [0, 1, 0]; let e = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]]; const l = Math.hypot(...e); e = e.map(x => x / l); const g = [w[1] * e[2] - w[2] * e[1], w[2] * e[0] - w[0] * e[2], w[0] * e[1] - w[1] * e[0]], s0 = n(), R = r => Math.min(1, r / .25);
  if (S === 2) { for (const [p, r, v] of [[a, r0, 0], [b, r1, 1]]) for (const sg of [-1, 1]) { const nn = e.map(x => x * sg); push(p.map((x, k) => x + nn[k] * r), nn, 1, sg > 0 ? 1 : 0, v, id, R(r)); } idx.push(s0, s0 + 1, s0 + 2, s0 + 2, s0 + 1, s0 + 3); return; } // a twig is one flat strip
  for (let i = 0; i <= S; i++) { const t = i / S * 6.28318, nn = [0, 1, 2].map(k => e[k] * Math.cos(t) + g[k] * Math.sin(t)); push(a.map((x, k) => x + nn[k] * r0), nn, 1, i / S, 0, id, R(r0)); push(b.map((x, k) => x + nn[k] * r1), nn, 1, i / S, Math.min(1, L / 4), id, R(r1)); }
  for (let i = 0; i < S; i++) { const k = s0 + i * 2; idx.push(k, k + 1, k + 2, k + 2, k + 1, k + 3); }
};
const packTree = (out, n, idx) => { const buf = new ArrayBuffer(n * 20), f = new Float32Array(buf), s8 = new Int8Array(buf), u8 = new Uint8Array(buf); out.forEach((p, i) => { f[i * 5] = p[0]; f[i * 5 + 1] = p[1]; f[i * 5 + 2] = p[2]; for (let k = 0; k < 4; k++) { s8[i * 20 + 12 + k] = Math.round(p[3 + k] * 127); u8[i * 20 + 16 + k] = Math.round(Math.max(0, Math.min(1, p[7 + k])) * 255); } }); return { vertices: u8, index: new Uint32Array(idx) }; };

// leafless tree for the winter: trunk, limbs, branches and twigs that really grow out of each other
export function bareMesh(kind, v, lod) {
  const T = treeOf(kind, v), q = rnd(kind * 53 + v * 17 + 3), out = [], idx = []; let n = 0; const push = (p, nn, bark, a, b, s, o) => { out.push([...p, nn[0], nn[1], nn[2], bark, a, b, s, o]); return n++; }, limb = limbs(push, idx, () => n);
  const unit = d => { const l = Math.hypot(...d) || 1; return d.map(x => x / l); }, along = (p, d, l) => p.map((x, i) => x + d[i] * l), bow = (d, a, up) => unit([d[0] + (q() - .5) * a, d[1] + (q() - .5) * a * .6 + up, d[2] + (q() - .5) * a]), side = (d, a, up) => { const t = q() * 6.283, u = unit(Math.abs(d[1]) > .9 ? [1, 0, 0] : [d[2], 0, -d[0]]), w = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]]; return unit(d.map((x, i) => x * Math.cos(a) + (u[i] * Math.cos(t) + w[i] * Math.sin(t)) * Math.sin(a) + (i === 1 ? up : 0))); };
  const sides = r => lod === 2 ? 2 : r > .07 ? (lod ? 4 : 6) : r > .018 ? 3 : 2, id = r => r > .05 ? 0 : .04 + q() * .96;
  // a branch in bent pieces; returns its points
  const branch = (p, d, len, r, bend, up, pieces) => { const o = [[p, d]]; for (let i = 0; i < pieces; i++) { const r0 = r * (1 - i / pieces * .5), r1 = r * (1 - (i + 1) / pieces * .5), e = along(p, d, len / pieces); limb(p, e, r0, r1, sides(r0), id(r0)); p = e; d = bow(d, bend, up); o.push([p, d]); } return o; };
  const grow = (p, d, len, r, k, ang, up) => { const pts = branch(p, d, len, r, .35, up, k > 1 && lod < 2 ? 2 : 1); if (!k) return; const m = [4, 3, 3][lod] + (q() < .5 ? 1 : 0); for (let i = 0; i < m; i++) { const t = i === 0 ? 1 : .35 + q() * .65, f = t * (pts.length - 1), a = Math.min(pts.length - 2, Math.floor(f)), at = pts[a][0].map((x, g) => x + (pts[a + 1][0][g] - x) * (f - a)); grow(at, side(pts[a][1], i === 0 ? ang * .4 : ang * (.75 + q() * .5), up), len * (.58 + q() * .16), Math.max(.0035, r * .5), k - 1, ang, up); } };
  const levels = [3, 2, 1][lod], r0 = T.trunk;
  if (kind === 0 && v === 3) { // birch: stems leaning apart, thin twigs hanging a little
    for (const st of birchStems()) { let p = st[0]; for (let i = 1; i < st.length; i++) { const a = r0 * (1.05 - (i - 1) / st.length), b = r0 * (1.05 - i / st.length); limb(p, st[i], a, b, sides(a), 0); if (i > 1) for (let j = 0, m = [7, 4, 2][lod]; j < m; j++) { const f = (j + q()) / m, at = p.map((x, k) => x + (st[i][k] - x) * f), az = q() * 6.283; grow(at, unit([Math.cos(az) * .8, .55, Math.sin(az) * .8]), .75 + q() * .5, .017, Math.max(0, levels - 1), .5, -.05); } p = st[i]; } }
  } else if (kind === 0) { // poplar: straight trunk, steep thin branches all the way up
    const top = 13.4; let p = [0, -.1, 0]; const pts = []; for (let i = 0; i < 6; i++) { const e = [(q() - .5) * .22, top * (i + 1) / 6, (q() - .5) * .22]; limb(p, e, r0 * (1.1 - i / 6), r0 * (1.1 - (i + 1) / 6) + .008, sides(r0 * (1.2 - i / 6)), 0); pts.push([p, e]); p = e; }
    const m = [58, 34, 20][lod]; for (let i = 0; i < m; i++) { const t = .14 + .84 * (i + q()) / m, f = t * 6, a = Math.min(5, Math.floor(f)), at = pts[a][0].map((x, g) => x + (pts[a][1][g] - x) * (f - a)), az = i * 2.4 + q(), d = unit([Math.cos(az) * .62, .9 + q() * .25, Math.sin(az) * .62]), len = (2.9 - Math.abs(t - .34) * 2.7) * (.75 + q() * .4); grow(at, d, len * .62, .028 * (1.25 - t), Math.max(0, levels - 1), .5, .16); }
  } else if (kind === 1) { // willow: arching limbs, long hanging twigs
    const fork = 2.5, tp = branch([0, -.1, 0], [0, 1, 0], fork, r0 * 1.1, .12, .4, lod === 2 ? 1 : 2).at(-1)[0], limbsN = 6; for (let i = 0; i < limbsN; i++) { const az = i / limbsN * 6.283 + q() * .7, pts = branch(tp, unit([Math.cos(az) * .62, 1, Math.sin(az) * .62]), 3.6 + q() * .9, r0 * .5, .3, -.1, lod === 2 ? 2 : 4), subs = [6, 4, 3][lod];
      for (let j = 0; j < subs; j++) { const f = (.4 + .6 * (j + q()) / subs) * (pts.length - 1), a = Math.min(pts.length - 2, Math.floor(f)), at = pts[a][0].map((x, g) => x + (pts[a + 1][0][g] - x) * (f - a)), b = az + (q() - .5) * 2.4, arc = branch(at, unit([Math.cos(b), .45, Math.sin(b)]), 1.5 + q() * .8, .03, .3, -.42, lod === 2 ? 1 : 3), hang = [7, 4, 2][lod]; for (let h = 0; h < hang; h++) { const w = arc[Math.min(arc.length - 1, 1 + Math.floor(q() * (arc.length - 1)))][0]; let p = [w[0] + (q() - .5) * .3, w[1], w[2] + (q() - .5) * .3], e = Math.max(.5, w[1] * (.35 + q() * .4)), len = p[1] - e, d = unit([Math.cos(b) * .25 + (q() - .5) * .3, -1, Math.sin(b) * .25 + (q() - .5) * .3]); const pcs = lod ? 1 : 2; for (let g = 0; g < pcs; g++) { const x = along(p, d, len / pcs); limb(p, x, .006, .004, 2, .04 + q() * .96); p = x; d = unit([d[0] * .3, -1, d[2] * .3]); } } } }
  } else { // elm and blossom trees: forks into a wide round crown
    const low = kind === 4, fork = low ? .8 : 2.1, H = low ? 3.4 : 6.6, tp = branch([0, -.1, 0], [0, 1, 0], fork, r0 * 1.15, .15, .3, lod === 2 ? 1 : 2).at(-1)[0], m = low ? 5 : 6; for (let i = 0; i < m; i++) { const az = i / m * 6.283 + q() * .6, sp = i === 0 ? .15 : .5 + q() * .35; grow(tp, unit([Math.cos(az) * sp, 1, Math.sin(az) * sp]), (H - fork) * .46, r0 * .55, levels, .62, low ? .02 : .1); }
  }
  return packTree(out, n, idx);
}
const birchStems = () => { const q = rnd(4242), o = []; for (let i = 0; i < 3; i++) { const a = i / 3 * 6.283 + q() * .8, l = .10 + q() * .13, top = 6.4 + q() * 1.5, P = [[Math.cos(a) * .19, -.1, Math.sin(a) * .19]]; for (let j = 1; j <= 4; j++) { const y = top * j / 4, r = .19 + y * l * (1 - .25 * j / 4); P.push([Math.cos(a) * r + (q() - .5) * .14, y, Math.sin(a) * r + (q() - .5) * .14]); } o.push(P); } return o; };
function pineMesh(lod) {
  const q = rnd(777), out = [], idx = []; let n = 0; const push = (p, nn, bark, a, b, s, o) => { out.push([...p, nn[0], nn[1], nn[2], bark, a, b, s, o]); return n++; }, limb = limbs(push, idx, () => n), S = [7, 4, 3][lod];
  const unit = d => { const l = Math.hypot(...d) || 1; return d.map(x => x / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], add = (p, d, l) => p.map((x, i) => x + d[i] * l);
  const T = [[0, -.1, 0], [.14, 2.6, .05], [.05, 5.4, .22], [.2, 8.3, .1]], R = [.19, .15, .1, .025], trunk = y => { let i = 0; while (i < 2 && y > T[i + 1][1]) i++; const f = (y - T[i][1]) / (T[i + 1][1] - T[i][1]); return T[i].map((x, k) => x + (T[i + 1][k] - x) * f); }; for (let i = 0; i < 3; i++) limb(T[i], T[i + 1], R[i], R[i + 1], S); if (!lod) limb([0, -.1, 0], [0, .3, 0], .27, .185, S);
  const tuft = (p, d, len, w) => { const lat = unit(cross(d, [0, 1, .01])), up = cross(lat, d), sd = q(), inner = Math.min(1, Math.hypot(p[0], p[2]) / 3); for (const L of lod === 0 ? [lat, up] : [lat]) { let prev = null; for (let g = 0; g <= (lod === 2 ? 1 : 2); g++) { const f = g / (lod === 2 ? 1 : 2), c = add(add(p, d, len * f), [0, 1, 0], f * f * len * .14), nn = unit([d[0] * .45, .8, d[2] * .45]), e = [-1, 1].map(x => push(add(c, L, x * w), nn, 0, (x + 1) / 2, .04 + f * .96, sd, .25 + .6 * inner)); if (prev) idx.push(prev[0], prev[1], e[1], prev[0], e[1], e[0]); prev = e; } } };
  const B = [34, 22, 12][lod], K = [15, 7, 3][lod], len0 = [.5, .8, 1.5][lod], w0 = [.165, .3, .6][lod];
  for (let i = 0; i < B; i++) { const t = i / (B - 1), y = 2.9 + t * 5.2, az = i * 2.4 + q() * .7, len = (t < .3 ? 2.7 + t * 2.6 : 3.5 * (1 - (t - .3) * 1.02)) * (.78 + q() * .36), a = trunk(y), h = [Math.cos(az), 0, Math.sin(az)], rise = -.06 + t * .55, m = add(add(a, h, len * .5), [0, 1, 0], len * (.10 + rise * .5)), e = add(add(a, h, len), [0, 1, 0], len * rise * .9), r = .05 * (1 - t * .55); if (lod < 2) { limb(a, m, r, r * .65, lod ? 3 : 5); limb(m, e, r * .65, .012, lod ? 2 : 4); }
    for (let j = 0; j < K; j++) { const f = .34 + .66 * (j + q() * .8) / K, p = f < .5 ? a.map((x, k) => x + (m[k] - x) * f * 2) : m.map((x, k) => x + (e[k] - x) * (f * 2 - 1)), sg = j % 2 ? 1 : -1, sp = (.35 + q() * .75) * (1.25 - f), side = [-h[2] * sg, 0, h[0] * sg], d = unit([h[0] + side[0] * sp * 1.6, .18 + q() * .5, h[2] + side[2] * sp * 1.6]), z = add(p, d, .28 + q() * .55 * (1.2 - f)); if (lod === 0) limb(p, z, .013, .007, 3); tuft(lod === 0 ? z : p, unit([d[0], d[1] + .15, d[2]]), len0 * (.8 + q() * .45), w0 * (.85 + q() * .3)); if (lod === 0 && q() < .75) tuft(add(p, d, .12), unit([h[0] - side[0] * .5, .35 + q() * .5, h[2] - side[2] * .5]), len0 * .8, w0 * .9); } }
  for (let i = 0, k = [9, 5, 2][lod]; i < k; i++) { const a = i / k * 6.283; tuft(add(T[3], [0, -1, 0], .25 + q() * .5), unit([Math.cos(a) * .6, .8, Math.sin(a) * .6]), len0, w0); }
  return packTree(out, n, idx);
}
// leaf cards and branches of one variant; lod 0 near, 1 middle, 2 far. Vertex: position 3f, normal snorm8x4 (w = bark), uv + seed + inner darkness unorm8x4 = 20 bytes
export function treeMesh(kind, v, lod) {
  if (kind === 3 && v === 3) return pineMesh(lod);
  const T = TREE[kind], C = clumps(kind, v), q = rnd(kind * 97 + v * 13 + 5), out = [], idx = []; let n = 0;
  const push = (p, nn, bark, a, b, s, o) => { out.push([...p, nn[0], nn[1], nn[2], bark, a, b, s, o]); return n++; };
  const total = C.reduce((s, c) => s + c[3] * c[3], 0), cards = kind === 5 ? [90, 30, 8][lod] : kind === 0 && v === 3 ? [420, 100, 22][lod] : [560, 120, 22][lod], size = kind === 5 ? [.38, .6, 1.0][lod] : [.56, 1.05, 2.05][lod] * (kind === 4 || kind === 0 && v === 3 ? .72 : kind === 3 ? .85 : 1), cy = C.reduce((s, c) => s + c[1] * c[3], 0) / C.reduce((s, c) => s + c[3], 0);
  if (kind === 3) {
    const tiers = [15, 9, 6][lod], ref = 1.98; for (let i = 0; i < tiers; i++) { const t = i / (tiers - 1), y = .62 + Math.pow(t, .92) * 5.9, R = ref * (1 - t * .9) * (.9 + q() * .2), m = Math.max(4, Math.round([12, 7, 5][lod] * (.42 + .58 * (1 - t)))), a0 = q() * 6.28;
      for (let j = 0; j < m; j++) { const az = a0 + (j + (q() - .5) * .5) / m * 6.283, r = R * (.84 + q() * .28), c = Math.cos(az), z = Math.sin(az), roll = (q() - .5) * .9, w = (.20 + r * .30) * [1, 1.35, 1.8][lod], sd = q(), dy = (q() - .5) * .22, up = t > .8 ? .5 : 0, P = f => [c * r * f, y + dy + .16 * r * (1 - f) + (up - .42) * r * f * f * .62 + .10 * r * Math.max(0, f - .7), z * r * f], lat = [-z * Math.cos(roll), Math.sin(roll), c * Math.cos(roll)];
        for (const flat of lod === 0 ? [1, 0] : [1]) { const L = flat ? lat : [-z * -Math.sin(roll) * .8, .8, c * -Math.sin(roll) * .8], W = flat ? w : w * .62, S = lod === 2 ? 1 : 2; let prev = null; for (let g = 0; g <= S; g++) { const f = .02 + .98 * g / S, p = P(f), nn = [c * (.35 + .4 * f), .78, z * (.35 + .4 * f)], l = Math.hypot(...nn); nn.forEach((_, k) => nn[k] /= l); const e = [-1, 1].map(x => push(p.map((h, k) => h + L[k] * x * W), nn, 0, (x + 1) / 2, f, sd, t)); if (prev) idx.push(prev[0], prev[1], e[1], prev[0], e[1], e[0]); prev = e; } } } }
  } else for (const c of C) for (let i = 0, k = Math.max(lod === 2 ? 2 : 4, Math.round(cards * c[3] * c[3] / total)); i < k; i++) {
    // even spread over the clump, a few inside
    const t = (i + .5) / k, ph = i * 2.39996 + q() * .6, y = 1 - 2 * t, s = Math.sqrt(1 - y * y), d = [Math.cos(ph) * s, y, Math.sin(ph) * s], R = c[3] * (lod === 2 ? .62 : .72 + q() * .28), p = [c[0] + d[0] * R, c[1] + d[1] * R * c[4], c[2] + d[2] * R]; if (p[1] < .15) p[1] = .15;
    const nn = [p[0] * .55 + d[0] * c[3], (p[1] - cy) * .22 + d[1] * c[3] * .8 + c[3] * .25, p[2] * .55 + d[2] * c[3]], L = Math.hypot(...nn) || 1; nn.forEach((_, a) => nn[a] /= L);
    // card plane: roughly facing outward, tilted at random
    let f = [d[0] + (q() - .5) * 1.3, d[1] * .6 + (q() - .5) * 1.1, d[2] + (q() - .5) * 1.3]; let l = Math.hypot(...f) || 1; f = f.map(a => a / l); let a = Math.abs(f[1]) < .9 ? [f[2], 0, -f[0]] : [1, 0, 0]; l = Math.hypot(...a) || 1; a = a.map(x => x / l); const b = [f[1] * a[2] - f[2] * a[1], f[2] * a[0] - f[0] * a[2], f[0] * a[1] - f[1] * a[0]];
    const sz = size * (.8 + q() * .4) / 2, sy = kind === 1 && lod < 2 ? 1.5 : 1, sd = q(), o = Math.max(0, Math.min(1, (R / c[3] - .7) * 2.2 + .35 + d[1] * .25)), e = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, z]) => push([0, 1, 2].map(g => p[g] + a[g] * x * sz + b[g] * z * sz * sy), nn, 0, (x + 1) / 2, (z + 1) / 2, sd, o)); idx.push(e[0], e[1], e[2], e[0], e[2], e[3]);
  }
  const limb = limbs(push, idx, () => n);
  if (kind === 0 && v === 3) { for (const st of birchStems()) for (let i = 1; i < st.length; i++) limb(st[i - 1], st[i], .064 * (1.08 - (i - 1) / 4 * .8), .064 * (1.08 - i / 4 * .8), lod === 2 ? 3 : lod ? 4 : 6); }
  else if (kind !== 5) {
    const top = kind === 0 ? 12.2 : kind === 3 ? 6.4 : cy * .82, r0 = T.trunk, S = lod ? 4 : 7, bend = [(q() - .5) * .3, 0, (q() - .5) * .3];
    if (lod < 2) { limb([0, -.1, 0], [bend[0], top * .5, bend[2]], r0 * 1.15, r0 * .78, S); limb([bend[0], top * .5, bend[2]], [0, top, 0], r0 * .78, r0 * .22, S); if (!lod) limb([0, -.1, 0], [0, .35, 0], r0 * 1.7, r0 * 1.1, S); } else limb([0, 0, 0], [0, top, 0], r0 * 1.3, r0 * .5, 3);
    if (lod < 2 && kind !== 3) for (const c of C) { const y0 = Math.max(top * .32, Math.min(top * .92, c[1] - Math.hypot(c[0], c[2]) * .9 - .5)), a = [bend[0] * .6, y0, bend[2] * .6], b = [c[0] * .95, c[1], c[2] * .95]; if (Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) < .4) continue; limb(a, b, r0 * .42, r0 * .14, lod ? 3 : 5); if (!lod) for (let i = 0; i < 3; i++) { const e = q() * 6.283, w = [b[0] + Math.cos(e) * c[3] * .7, b[1] + (q() * .9 - .1) * c[3] * c[4] * .8, b[2] + Math.sin(e) * c[3] * .7]; limb(a.map((x, k) => x + (b[k] - x) * (.55 + q() * .4)), w, r0 * .16, r0 * .05, 3); } }
  }
  return packTree(out, n, idx);
}
