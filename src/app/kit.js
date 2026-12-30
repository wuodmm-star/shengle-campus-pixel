// Parts for buildings that are rebuilt from photos. Everything is in metres; a place on the map is [u, v] (see world.js: x = u, z = -v), y = height above the ground.
const hex = s => typeof s === 'number' ? s : parseInt(s.length === 4 ? [...s.slice(1)].map(c => c + c).join('') : s.slice(1), 16), rgb01 = s => { const c = hex(s); return [c >> 16, c >> 8 & 255, c & 255].map(v => v / 255); };

// what lies inside an outline, row by row: the places where the outline crosses the row; a point is inside if an odd number of them lie to the right of it
const span = p => { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const [u, v] of p) { a = Math.min(a, u); b = Math.max(b, u); c = Math.min(c, v); d = Math.max(d, v); } return [a, b, c, d]; };
const cuts = (p, y) => { const l = []; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y)) l.push((p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]); return l; };
const odd = (l, x) => { let c = false; for (let i = 0; i < l.length; i++) if (x < l[i]) c = !c; return c; };
export const spot = (i, j) => (i + 8192) * 16384 + j + 8192; // key of a square of 0.25 m

export function makeKit(W, order) {
  const { M, m, loft, signs, styles, earcut } = W; let count = 0;
  const solid = (x, z, w, d, y0, y1, ...o) => W.solid(x, z, w, d, y0 + m.oy, y1 + m.oy, ...o), deck = { get: k => { const h = W.deck.get(k); return h === undefined ? h : h - m.oy; }, set: (k, h) => W.deck.set(k, h + m.oy) };
  const of = id => c => (id | hex(c) << 8) >>> 0;
  const k = {
    // surfaces: plain colour, bricks, stone slabs, plaster, small tiles, ribbed metal
    plain: of(M.RGB), brick: of(M.BRICK), stone: of(M.STONE), plaster: of(M.PLASTER), tile: of(M.TILE), metal: of(M.METAL), glow: of(M.GLOW), turf: of(M.TURF), hedge: of(M.HEDGE), paver: of(M.PAVER), rocky: of(M.ROCK), lotus: M.LOTUS, flower: of(M.FLOWER), blade: of(M.BLADE), roof: n => M.ROOF + n, M,
    hAt: (u, v) => W.hAt(u, -v), land: (u, v) => W.landAt(u, -v), // land: height of the soil where a valley was dug (0 elsewhere)

    // a face of a building (lean: [height, outward metres per metre of height] for a front that tips forward): from a to b as seen by someone standing in front of it (left to right)
    face(a, b, { lean } = {}) { const [ly, lk] = lean || [0, 0], L = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dz = -(b[1] - a[1]) / L, nx = -dz, nz = dx; return { a, b, L, dx, dz, nx, nz, yaw: Math.atan2(nx, nz), P: (s, y, o = 0) => { if (lk) o += (y - ly) * lk; return [a[0] + dx * s + nx * o, y, -a[1] + dz * s + nz * o]; }, at: (s, o = 0) => [a[0] + dx * s + nx * o, a[1] - dz * s - nz * o] }; },

    // what an opening looks like. depth = how far the glass sits behind the wall, cols = panes side by side, bars = one bar at this part of the height (below 1) or this many equal rows (1 and more)
    style(o) { const q = { w: 1.5, h: 1.5, depth: .2, cols: 2, frame: '#e6e4dd', bar: .055, bars: .68, glass: [.42, .52, .56], side: '#ccc7ba', curtain: .55, ...o }, key = JSON.stringify(q); let i = styles.findIndex(s => s.key === key); if (i < 0) { i = styles.length; if (i > 255) throw new Error('too many window styles'); styles.push({ key, data: [q.w, q.h, q.depth, q.cols, ...rgb01(q.frame), q.bar, ...q.glass, q.bars, ...rgb01(q.side), q.curtain] }); } return i; },

    // openings in a regular grid: n of them, first one starting at s, one every step; ys = heights of the lower edges
    grid({ s, step, n, ys, w, h, skip, ...o }) { const l = []; for (const [j, y] of ys.entries()) for (let i = 0; i < n; i++) if (!skip?.(i, j)) l.push({ s: s + i * step, y, w, h, ...o }); return l; },

    // wall with real holes: holes = [{ s, y, w, h, ...style }]; a hole with void: true stays open. The rest of the wall is cut into rectangles around them
    wall(F, y0, y1, mat, holes = [], { out = 0, s0 = 0, s1 = F.L, sill, lintel } = {}) {
      const cut = (v, a, b) => [...new Set([a, ...v.filter(x => x > a + .001 && x < b - .001).map(x => +x.toFixed(3)), b])].sort((p, q) => p - q), ys = cut(holes.flatMap(h => [h.y, h.y + h.h]), y0, y1), N = [F.nx, 0, F.nz];
      for (let j = 0; j + 1 < ys.length; j++) { // row by row, neighbours joined
        const a = ys[j], b = ys[j + 1], mid = (a + b) / 2, row = holes.filter(h => h.y < mid && h.y + h.h > mid).sort((p, q) => p.s - q.s); let s = s0; const put = (p, q) => { if (q - p < .002) return; const n = Math.max(1, Math.ceil((q - p) / 40)); for (let i = 0; i < n; i++) { const e = p + (q - p) * i / n, f = p + (q - p) * (i + 1) / n; m.quad(F.P(e, a, out), F.P(f, a, out), F.P(f, b, out), F.P(e, b, out), N, [e, a, f, a, f, b, e, b], mat); } };
        for (const h of row) { put(s, h.s); s = Math.max(s, h.s + h.w); } put(s, s1);
      }
      if (y0 < 1.9 && y1 > y0 + 1 && !holes.some(h => h.void && h.y < 1)) for (let i = 0, n = Math.max(1, Math.ceil((s1 - s0) / 4)); i < n; i++) { const c = F.P(s0 + (i + .5) * (s1 - s0) / n, 0, out - .15); solid(c[0], c[2], (s1 - s0) / n, .3, y0, y1, F.yaw); } // nobody walks through it
      for (const h of holes) {
        const { s, y, w, h: hh } = h; if (!h.void) { const i = k.style({ ...h, s: undefined, y: undefined }); m.quad(F.P(s, y, out), F.P(s + w, y, out), F.P(s + w, y + hh, out), F.P(s, y + hh, out), N, [0, 0, w, 0, w, hh, 0, hh], (M.OPEN | i << 8 | (count++ & 255) << 16 | (order * 37 + 11 & 255) << 24) >>> 0); }
        const L = h.lintel ?? lintel, S = h.sill ?? sill; if (S) k.bar(F, s - .08, s + w + .08, y - S[0], y, out + S[1], S[2], out); if (L) k.bar(F, s - .12, s + w + .12, y + hh, y + hh + L[0], out + L[1], L[2], out);
      }
    },

    // a bar, pillar, ledge or slab standing out of a face, from distance o0 to o1 in front of it
    bar(F, s0, s1, y0, y1, o1, mat, o0 = 0, small = 1) {
      const P = F.P, N = [F.nx, 0, F.nz], T = [F.dx, 0, F.dz], d = o1 - o0, sm = small && (y1 - y0 < 1.2 || s1 - s0 < .3) ? 1 : 0;
      m.quad(P(s0, y0, o1), P(s1, y0, o1), P(s1, y1, o1), P(s0, y1, o1), N, [s0, y0, s1, y0, s1, y1, s0, y1], mat, sm); m.quad(P(s0, y1, o1), P(s1, y1, o1), P(s1, y1, o0), P(s0, y1, o0), [0, 1, 0], [s0, 0, s1, 0, s1, d, s0, d], mat, sm); if (y0 > .02) m.quad(P(s0, y0, o0), P(s1, y0, o0), P(s1, y0, o1), P(s0, y0, o1), [0, -1, 0], [s0, 0, s1, 0, s1, d, s0, d], mat, sm);
      m.quad(P(s0, y0, o0), P(s0, y0, o1), P(s0, y1, o1), P(s0, y1, o0), T.map(v => -v), [0, y0, d, y0, d, y1, 0, y1], mat, sm); m.quad(P(s1, y0, o1), P(s1, y0, o0), P(s1, y1, o0), P(s1, y1, o1), T, [0, y0, d, y0, d, y1, 0, y1], mat, sm);
      if (y0 < 1.9 && d > .3) { const c = P((s0 + s1) / 2, 0, (o0 + o1) / 2); solid(c[0], c[2], s1 - s0, d, y0, y1, F.yaw); }
    },
    box(u, v, y, w, h, d, mat, yaw = 0, small = 0) { m.box(u, y, -v, w, h, d, mat, yaw, small); if (y < 1.9) solid(u, -v, w, d, y, y + h, yaw); },

    // round column, tapering from r0 to r1
    column(u, v, y0, y1, r0, mat, r1 = r0, n = 14) { for (let i = 0; i < n; i++) { const a = i / n * 6.28318, b = (i + 1) / n * 6.28318, P = (t, r, y) => [u + Math.cos(t) * r, y, -v - Math.sin(t) * r], q = (a + b) / 2, l = r0 * 6.28318; m.quad(P(a, r0, y0), P(b, r0, y0), P(b, r1, y1), P(a, r1, y1), [Math.cos(q), 0, -Math.sin(q)], [l * i / n, y0, l * (i + 1) / n, y0, l * (i + 1) / n, y1, l * i / n, y1], mat); } k.lid([...Array(n).keys()].map(i => [u + Math.cos(i / n * 6.28318) * r1, v + Math.sin(i / n * 6.28318) * r1]), y1, mat); if (y0 < 1.9) solid(u, -v, r0 * 1.8, r0 * 1.8, y0, y1); },

    // flat area seen from above (or from below), and a slab with sides. The outline is a list of [u, v]
    lid(poly, y, mat, down) { const f = poly.flat(), t = earcut(f); for (let i = 0; i < t.length; i += 3) { const q = [t[i], t[i + 1], t[i + 2]].map(j => [poly[j][0], y, -poly[j][1]]), cr = (q[1][0] - q[0][0]) * (q[2][2] - q[0][2]) - (q[1][2] - q[0][2]) * (q[2][0] - q[0][0]); if (cr > 0 !== !!down) q.reverse(); m.tri(...q, [0, down ? -1 : 1, 0], q.flatMap(p => [p[0], p[2]]), mat); } },
    slab(poly, y0, y1, side, top = side) { let a = 0; poly.forEach((p, i) => { const q = poly[(i + 1) % poly.length]; a += p[0] * q[1] - q[0] * p[1]; }); const R = a > 0 ? poly : [...poly].reverse(); R.forEach((p, i) => { const F = k.face(p, R[(i + 1) % R.length]); if (F.L > .01) k.wall(F, y0, y1, side); }); k.lid(poly, y1, top); if (y0 > .05) k.lid(poly, y0, side, true); },

    // steps going down away from a face, starting at height top; people can walk up them. rails = distance between the handrails (0 = none)
    stairs(F, s0, s1, top, n, run, mat, { out = 0, sides, rail } = {}) {
      const rise = top / n; for (let i = 0; i < n; i++) { const y = top - i * rise, o = out + i * run; m.quad(F.P(s0, y, o + run), F.P(s1, y, o + run), F.P(s1, y, o), F.P(s0, y, o), [0, 1, 0], [s0, 0, s1, 0, s1, run, s0, run], mat, 0); m.quad(F.P(s0, y - rise, o + run), F.P(s1, y - rise, o + run), F.P(s1, y, o + run), F.P(s0, y, o + run), [F.nx, 0, F.nz], [s0, y - rise, s1, y - rise, s1, y, s0, y], mat, 0); for (const [s, e] of [[s0, -1], [s1, 1]]) { const q = [F.P(s, 0, o), F.P(s, 0, o + run), F.P(s, y, o + run), F.P(s, y, o)]; if (e > 0) q.reverse(); m.quad(...q, [F.dx * e, 0, F.dz * e], [0, 0, run, 0, run, y, 0, y], mat, 0); } }
      k.floor(F, s0, s1, out, out + n * run, o => top - Math.floor((o - out) / run) * rise);
      if (sides) for (const s of [s0 - sides[0], s1]) k.bar(F, s, s + sides[0], 0, top + sides[1], out + n * run, sides[2], out, 0);
      if (rail) for (const s of rail.at) for (let i = 0; i <= n; i += rail.every || 4) { const o = out + i * run, y = top - i * rise, p = F.at(s, o); m.box(p[0], Math.max(0, y), -p[1], .05, .95, .05, rail.mat, F.yaw, 1); if (i + (rail.every || 4) <= n) { const j = rail.every || 4, y2 = top - (i + j) * rise, A = F.P(s - .03, y + .95, o), B = F.P(s + .03, y + .95, o), C = F.P(s + .03, y2 + .95, o + j * run), D = F.P(s - .03, y2 + .95, o + j * run); m.quad(D, C, B, A, [0, 1, 0], null, rail.mat, 1); m.quad(...[D, C, B, A].map(q => [q[0], q[1] - .05, q[2]]).reverse(), [0, -1, 0], null, rail.mat, 1); for (const [p, q, e] of [[A, D, -1], [C, B, 1]]) m.quad(p, q, [q[0], q[1] - .05, q[2]], [p[0], p[1] - .05, p[2]], [F.dx * e, 0, F.dz * e], null, rail.mat, 1); } }
    },
    // a raised floor people can stand on (0.25 m raster)
    floor(F, s0, s1, o0, o1, y) { for (let s = s0 + .06; s < s1; s += .12) for (let o = o0 + .06; o < o1; o += .12) { const p = F.P(s, 0, o), i = spot(Math.floor(p[0] * 4), Math.floor(p[2] * 4)), h = typeof y === 'function' ? y(o, s) : y; if (!(deck.get(i) > h)) deck.set(i, h); } },

    // any flat piece, corners [u, v, y] counter-clockwise as seen from its front
    poly(pts, mat, small = 0) { const q = pts.map(p => [p[0], p[2], -p[1]]), n = [0, 0, 0]; q.forEach((a, i) => { const b = q[(i + 1) % q.length]; n[0] += (a[1] - b[1]) * (a[2] + b[2]); n[1] += (a[2] - b[2]) * (a[0] + b[0]); n[2] += (a[0] - b[0]) * (a[1] + b[1]); }); const l = Math.hypot(...n) || 1; n.forEach((v, i) => n[i] = v / l); const t = Math.hypot(n[0], n[2]) || 1, uv = p => Math.abs(n[1]) > .7 ? [p[0], p[2]] : [(p[0] * n[2] - p[2] * n[0]) / t, p[1]]; if (q.length === 4) return m.quad(...q, n, q.flatMap(uv), mat, small); for (let i = 1; i + 1 < q.length; i++) { const r = [q[0], q[i], q[i + 1]]; m.tri(...r, n, r.flatMap(uv), mat); } },
    // straight bar between two points [u, v, y], w wide and h high, may slope
    beam(A, B, w, h, mat, small = 1) { const a = [A[0], A[2], -A[1]], b = [B[0], B[2], -B[1]], d = b.map((v, i) => v - a[i]), l = Math.hypot(...d) || 1; d.forEach((v, i) => d[i] = v / l); const hl = Math.hypot(d[0], d[2]), s = hl < .01 ? [1, 0, 0] : [-d[2] / hl, 0, d[0] / hl], u = [s[1] * d[2] - s[2] * d[1], s[2] * d[0] - s[0] * d[2], s[0] * d[1] - s[1] * d[0]], P = (e, i, j) => e.map((v, k) => v + s[k] * i * w / 2 + u[k] * j * h / 2), neg = v => v.map(x => -x);
      m.quad(P(a, 1, -1), P(b, 1, -1), P(b, 1, 1), P(a, 1, 1), s, [0, 0, l, 0, l, h, 0, h], mat, small); m.quad(P(b, -1, -1), P(a, -1, -1), P(a, -1, 1), P(b, -1, 1), neg(s), [0, 0, l, 0, l, h, 0, h], mat, small); m.quad(P(a, 1, 1), P(b, 1, 1), P(b, -1, 1), P(a, -1, 1), u, [0, 0, l, 0, l, w, 0, w], mat, small); m.quad(P(a, -1, -1), P(b, -1, -1), P(b, 1, -1), P(a, 1, -1), neg(u), [0, 0, l, 0, l, w, 0, w], mat, small);
      m.quad(P(a, -1, -1), P(a, 1, -1), P(a, 1, 1), P(a, -1, 1), neg(d), [0, 0, w, 0, w, h, 0, h], mat, small); m.quad(P(b, 1, -1), P(b, -1, -1), P(b, -1, 1), P(b, 1, 1), d, [0, 0, w, 0, w, h, 0, h], mat, small); },
    // a plate of any outline [[s, y], ...] standing in a face, from o0 to o1 in front of it
    panel(F, pts, o0, o1, mat) { let a = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; }); const R = a > 0 ? pts : [...pts].reverse(), t = earcut(R.flat()), N = [F.nx, 0, F.nz]; for (let i = 0; i < t.length; i += 3) { const q = [t[i], t[i + 1], t[i + 2]].map(j => R[j]), c = (q[1][0] - q[0][0]) * (q[2][1] - q[0][1]) - (q[1][1] - q[0][1]) * (q[2][0] - q[0][0]); if (c < 0) q.reverse(); m.tri(...q.map(p => F.P(p[0], p[1], o1)), N, q.flat(), mat); q.reverse(); m.tri(...q.map(p => F.P(p[0], p[1], o0)), [-F.nx, 0, -F.nz], q.flat(), mat); }
      R.forEach((p, i) => { const q = R[(i + 1) % R.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l < .001) return; const x = (q[1] - p[1]) / l, y = -(q[0] - p[0]) / l; m.quad(F.P(p[0], p[1], o1), F.P(p[0], p[1], o0), F.P(q[0], q[1], o0), F.P(q[0], q[1], o1), [F.dx * x, y, F.dz * x], Math.abs(y) > .5 ? [p[0], 0, p[0], o1 - o0, q[0], o1 - o0, q[0], 0] : [0, p[1], o1 - o0, p[1], o1 - o0, q[1], 0, q[1]], mat); }); },
    // a cushion of any outline [[s, y], ...] standing in a face, middle at o, thick t, edges rounded over b. Works from both sides
    puff(F, pts, o, t, b, mat) {
      let a = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; }); const R = a > 0 ? pts : [...pts].reverse(), n = R.length, dir = (p, q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; };
      const inset = e => R.map((p, i) => { const d0 = dir(R[(i + n - 1) % n], p), d1 = dir(p, R[(i + 1) % n]), n0 = [-d0[1], d0[0]], n1 = [-d1[1], d1[0]], q = [n0[0] + n1[0], n0[1] + n1[1]], l2 = Math.max(.6, (q[0] * q[0] + q[1] * q[1]) / 2); return [p[0] + q[0] / l2 * e, p[1] + q[1] / l2 * e]; });
      const rows = [[R, t / 2 - b], [inset(b * .3), t / 2 - b * .3], [inset(b), t / 2]], put = (A, oa, B, ob, sg) => A.forEach((p, i) => { const j = (i + 1) % n, q = [F.P(...p, o + oa * sg), F.P(...A[j], o + oa * sg), F.P(...B[j], o + ob * sg), F.P(...B[i], o + ob * sg)]; if (sg < 0) q.reverse(); const e = [0, 1, 2].map(k => q[1][k] - q[0][k]), f = [0, 1, 2].map(k => q[3][k] - q[0][k]), N = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]], l = Math.hypot(...N); if (l < 1e-7) return; m.quad(...q, N.map(v => v / l), [p[0], p[1], A[j][0], A[j][1], B[j][0], B[j][1], B[i][0], B[i][1]], mat, 0); });
      put(R, -(t / 2 - b), R, t / 2 - b, 1); for (const sg of [1, -1]) { put(rows[0][0], rows[0][1], rows[1][0], rows[1][1], sg); put(rows[1][0], rows[1][1], rows[2][0], rows[2][1], sg); const L = rows[2][0], T = earcut(L.flat()); for (let i = 0; i < T.length; i += 3) { let q = [T[i], T[i + 1], T[i + 2]].map(j => L[j]); const c = (q[1][0] - q[0][0]) * (q[2][1] - q[0][1]) - (q[1][1] - q[0][1]) * (q[2][0] - q[0][0]); if (c > 0 !== sg > 0) q.reverse(); m.tri(...q.map(p => F.P(...p, o + t / 2 * sg)), [F.nx * sg, 0, F.nz * sg], q.flat(), mat); } }
    },
    // a strip along a line [[u, v], ...]: from o0 metres to the right of it at height y0 to o1 metres at height y1 (seen from above when o0 < o1). uv = metres along and across, times the scale
    strip(line, [o0, y0], [o1, y1], mat, sc = [1, 1], closed) {
      const n = line.length, D = line.map((p, i) => { const a = line[i ? i - 1 : closed ? n - 1 : 0], b = line[i + 1 < n ? i + 1 : closed ? 0 : n - 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; }), P = (i, o, y) => [line[i][0] + D[i][0] * o, y, -line[i][1] - D[i][1] * o]; let s = 0;
      for (let i = 0; i < (closed ? n : n - 1); i++) { const j = (i + 1) % n, l = Math.hypot(line[j][0] - line[i][0], line[j][1] - line[i][1]), q = [P(i, o0, y0), P(i, o1, y1), P(j, o1, y1), P(j, o0, y0)], e = [0, 1, 2].map(k => q[1][k] - q[0][k]), f = [0, 1, 2].map(k => q[3][k] - q[0][k]), N = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]], L = Math.hypot(...N) || 1, w = Math.hypot(o1 - o0, y1 - y0); m.quad(...q, N.map(v => v / L), [s * sc[0], 0, s * sc[0], w * sc[1], (s + l) * sc[0], w * sc[1], (s + l) * sc[0], 0], mat, 0); s += l; }
    },
    // smooth line through points, one point about every `step` metres
    curve(pts, step = .8) { const o = []; for (let i = 0; i + 1 < pts.length; i++) { const p = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(pts.length - 1, i + 2)]], n = Math.max(1, Math.round(Math.hypot(p[2][0] - p[1][0], p[2][1] - p[1][1]) / step)); for (let j = 0; j < n; j++) { const t = j / n; o.push([0, 1].map(k => .5 * (2 * p[1][k] + (p[2][k] - p[0][k]) * t + (2 * p[0][k] - 5 * p[1][k] + 4 * p[2][k] - p[3][k]) * t * t + (3 * p[1][k] - p[0][k] - 3 * p[2][k] + p[3][k]) * t * t * t))); } } o.push(pts[pts.length - 1]); return o; },
    // natural stone: w wide, h high, d deep, standing at height y. round 2 = pebble, 8 = block; seed changes the shape; lean = how far the top is moved [u, v]; free = nobody bumps into it
    rock(u, v, y, w, h, d, mat, { seed = 1, yaw = 0, round = 4, lean = [0, 0], A = 9, B = 5, rough = .16, free, soft = 0 } = {}) {
      const r = (i, j) => { const x = Math.sin(seed * 12.9898 + i * 78.233 + j * 37.719) * 43758.5453; return x - Math.floor(x); }, c = Math.cos(yaw), s = Math.sin(yaw), V = (i, j) => { i %= A; const t = j / B, e = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(2 * t - 1), round)), 1 / round), k = (j === 0 || j === B ? Math.max(.35, e) * (round > 3 ? .72 : .4) : e) * (1 - rough + 2 * rough * r(i, j)), a = (i + (r(i, j + 50) - .5) * .5) / A * 6.28318, q = Math.pow(Math.pow(Math.abs(Math.cos(a)), 3) + Math.pow(Math.abs(Math.sin(a)), 3), -1 / 3), x = Math.cos(a) * q * w / 2 * k, z = Math.sin(a) * q * d / 2 * k; return [u + x * c - z * s + lean[0] * t, y + h * Math.min(1, Math.max(0, t + (j && j < B ? (r(i, j + 90) - .5) * .5 / B : j === B ? -r(i, 7) * .06 : 0))), -(v + x * s + z * c + lean[1] * t)]; };
      const tri = (a, b, g) => { const e = b.map((q, i) => q - a[i]), f = g.map((q, i) => q - a[i]), n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]], l = Math.hypot(...n); if (l < 1e-7) return; const mid = [u + lean[0] / 2, y + h * .4, -v - lean[1] / 2], o = [0, 1, 2].map(i => (a[i] + b[i] + g[i]) / 3 - mid[i]), ol = Math.hypot(...o) || 1, N = n.map((q, i) => q / l + o[i] / ol * soft), nl = Math.hypot(...N); m.tri(a, b, g, N.map(q => q / nl), null, mat); }; // soft: rounder look
      for (let j = 0; j < B; j++) for (let i = 0; i < A; i++) { const a = V(i, j), b = V(i + 1, j), g = V(i + 1, j + 1), f = V(i, j + 1); if ((i + j) % 2) { tri(a, b, g); tri(a, g, f); } else { tri(a, b, f); tri(b, g, f); } } const T = [0, 0, 0]; for (let i = 0; i < A; i++) V(i, B).forEach((q, k) => T[k] += q / A); T[1] += h * .02; for (let i = 0; i < A; i++) tri(V(i, B), V(i + 1, B), T); if (y > .1) { const G = [T[0] - lean[0], y, T[2] + lean[1]]; for (let i = 0; i < A; i++) tri(V(i + 1, 0), V(i, 0), G); }
      if (!free && y < 1.9) solid(u + lean[0] / 2, -v - lean[1] / 2, w * .8, d * .8, y, y + h, yaw);
    },
    // round thing (clipped bush, stone ball)
    ball(u, v, y, r, h, mat, A = 9, B = 5) { const P = (i, j) => { const a = i / A * 6.28318, e = (j / B - .5) * Math.PI; return [Math.cos(a) * Math.cos(e), Math.sin(e), -Math.sin(a) * Math.cos(e)]; }, W3 = p => [u + p[0] * r, y + h / 2 + p[1] * h / 2, -v + p[2] * r]; for (let i = 0; i < A; i++) for (let j = 0; j < B; j++) { const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1), n = [0, 1, 2].map(q => a[q] + b[q] + c[q] + d[q]), l = Math.hypot(...n); m.quad(W3(a), W3(b), W3(c), W3(d), n.map(q => q / l), null, mat, 0); } if (y < 1) solid(u, -v, r * 1.6, r * 1.6, y, y + h); },
    // a tree: kind as in palette.js LEAF (0 poplar, 1 willow, 2 elm, 3 spruce, 4 blossom, 5 hedge); pine = Chinese pine
    bush(u, v, r, variant = 0, yaw = 0) { W.addTree(u, -v, 2, r * 2.59, variant, yaw, r * .93); solid(u, -v, r * 1.3, r * 1.3, W.landAt(u, -v), W.landAt(u, -v) + r * 1.4, 0); },
    tree(u, v, kind, h, variant = 0, yaw) { W.addTree(u, -v, kind, h, variant, yaw); }, slimPoplar(u, v, h, yaw = 0) { W.addTree(u, -v, 0, h, Math.abs(Math.floor(u * 7 + v * 3)) % 3, 201 + yaw); }, pine(u, v, h, yaw) { W.addTree(u, -v, 3, h, 3, yaw); }, birch(u, v, h, yaw) { W.addTree(u, -v, 0, h, 3, yaw); }, tallSpruce(u, v, h, yaw = 0) { W.addTree(u, -v, 3, h, Math.abs(Math.floor(u * 7 + v * 3)) % 3, 100 + yaw); }, // a turn above 50 marks a spruce whose lower boughs were cut off (photo no. 5)
    // both sides of a thin triangle, corners [u, v, y]
    leaf(a, b, c, n, mat) { const q = [a, b, c].map(p => [p[0], p[2], -p[1]]), N = [n[0], n[2], -n[1]]; m.tri(...q, N, null, mat); m.tri(q[0], q[2], q[1], N, null, mat); },
    light(u, v, y, range = 19) { W.addLight(u, y + m.oy, -v, range); }, raise(h, fn) { const o = m.oy; m.oy += h; fn(); m.oy = o; }, // warm light at night
    solid(u, v, w, d, y0, y1, yaw = 0) { solid(u, -v, w, d, y0, y1, yaw); },
    // height people stand on inside an outline (0.25 m raster); y = number or (u, v) => number
    deck(pts, y, over) {
      const [u0, u1, v0, v1] = span(pts), j0 = Math.floor(-v1 * 4), rows = []; for (let j = j0; j <= -v0 * 4; j++) rows.push(cuts(pts, -(j + .5) / 4));
      for (let i = Math.floor(u0 * 4); i <= u1 * 4; i++) for (let n = 0; n < rows.length; n++) {
        const u = (i + .5) / 4; if (!odd(rows[n], u)) continue; const j = j0 + n, k = spot(i, j), h = (typeof y === 'function' ? y(u, -(j + .5) / 4) : y) + (over ? m.oy : 0);
        if (over) { const l = loft.get(k); if (!l) loft.set(k, [h]); else if (!l.includes(h)) l.push(h); } else if (!(deck.get(k) > h)) deck.set(k, h);
      }
    },

    // raised letters: centre s, middle height y, letter height h
    text(F, s, y, h, words, { color = '#c9a24a', font = '"SimHei","Microsoft YaHei",sans-serif', weight = 'bold', out = .06, gap = 1.12, board, whole, up } = {}) { const w = up ? h : [...words].length * h * gap, g = { words, color, font, weight, gap, whole, up }; if (up) h *= [...words].length * gap; signs.push(g); g.quad = m.n; const P = (a, b) => F.P(a, b, out); m.quad(P(s - w / 2, y - h / 2), P(s + w / 2, y - h / 2), P(s + w / 2, y + h / 2), P(s - w / 2, y + h / 2), [F.nx, 0, F.nz], [0, 1, 1, 1, 1, 0, 0, 0], M.TEXT, 0); if (board) k.bar(F, s - w / 2 - h * .3, s + w / 2 + h * .3, y - h * .75, y + h * .75, out - .02, board); return w; },

    // ground class inside an outline (numbers in palette.js), and the height people stand on (whole metres raster, half-metre steps)
    ground(poly, cls, only) {
      const [u0, u1, v0, v1] = span(poly), each = (K, set, now) => {
        const X = W.W * K, i0 = Math.max(0, Math.floor((u0 - W.U0) * K)), i1 = Math.min(X - 1, Math.floor((u1 - W.U0) * K));
        for (let j = Math.max(0, Math.floor((W.V1 - v1) * K)); j <= (W.V1 - v0) * K && j < W.H * K; j++) { const row = cuts(poly, W.V1 - (j + .5) / K); if (row.length) for (let i = i0; i <= i1; i++) if (odd(row, (i + .5) / K + W.U0) && (!only || only.includes(now(j * X + i)))) set(j * X + i, cls); }
      }; each(W.K, W.setFine, W.fineAt); each(1, W.setGround, W.groundAt);
    }, // only: paint just over these kinds of ground
    height(poly, y) { const [u0, u1, v0, v1] = span(poly); for (let v = Math.floor(v0); v < v1; v++) { const row = cuts(poly, v + .5), j = Math.floor(W.V1 - v - .5); for (let u = Math.floor(u0); u < u1; u++) if (odd(row, u + .5)) W.setHeight(j * W.W + Math.floor(u + .5 - W.U0), Math.round(y * 2)); } },
  };
  return k;
}
