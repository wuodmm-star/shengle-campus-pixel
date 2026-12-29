{
  // 师盛湖: camera, bridge, boulders, paving and rockery measured in photo no. 4 (data/lake4), outlines from two satellite pictures
  id: 'shishenghu', name: '师盛湖',
  walls: (u, v) => u > -124 && u < -86 && v > 188 && v < 202, roofs: (u, v) => u > -124 && u < -86 && v > 188 && v < 202,
  props: (u, v) => u > -147 && u < -54 && v > 113 && v < 281 && !(u > -60 && u < -54 && v > 281),
  trees: (u, v, kind) => u > -146.5 && u < -63 && v > 113.5 && v < 289 || u > -53.5 && u < -48 && v > 113 && v < 260,
  unsure: [[-111, 134, 6, '假山西半边没拍到，是照卫星图猜的'], [-104.8, 121, 4, '圆广场没有照片，按卫星图做的'], [-86, 195, 3, '东半边的平台离得远，按卫星图做的']],
  build(k) {
    const rn = (s => () => (s = Math.imul(s ^ s >>> 15, 0x2c1b3c6d) + 0x9e3779b9 | 0, (s >>> 0) / 4294967296))(4), UC = -104.7, mir = p => [2 * UC - p[0], p[1]];
    const conc = k.stone('#c4bcac'), gran = k.stone('#c0bcb1'), dark = k.paver('#9a9c96'), light = k.paver('#e2decf'), pave = k.stone('#cbc3b3'), wet = k.stone('#6f6a5f'), white = k.plain('#f1f0ec'), whiteS = k.stone('#e6e4de'), grey = k.stone('#a3a5a4'), hedge = k.hedge('#456');
    // ---------------------------------------------------------------- ground: lawn, water, paths
    k.height([[-146, 113.5], [-66, 113.5], [-66, 289], [-146, 289]], 0); k.ground([[-145.6, 114], [-67.4, 114], [-67.4, 288.8], [-145.6, 288.8]], 1);
    const W0 = [[-133.8, 280.7], [-133.8, 240], [-133.8, 200], [-133.8, 160], [-133.8, 150], [-133.5, 144.8], [-132.7, 140.2], [-130.5, 136.4], [-127.3, 133.6], [-123.6, 131.9], [-119.5, 131.3], [-115.5, 131.3]], west = k.curve(W0), east = k.curve(W0.map(mir)).reverse(); // east runs from the plaza to the north
    const off = (L, o) => L.map((p, i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [p[0] + (b[1] - a[1]) / l * o, p[1] - (b[0] - a[0]) / l * o]; });
    // both shores run with the land on the right hand side when walked south (west shore) or north (east shore)
    k.ground([...off(west, 2.4), ...off(east, 2.4)], 20); k.ground([...off(west, .3), [-112, 130.6], [-97, 130.6], ...off(east, .3), [-75.4, 281], [-134, 281]], 6);
    for (const L of [west, east]) {
      k.strip(L, [0, -.6], [0, .05], wet); k.strip(L, [0, .05], [.55, .05], conc); k.strip(L, [.55, .052], [.75, .052], gran, [2.4, 1]); k.strip(L, [.75, .05], [1.1, .05], dark, [.115 / .175, .21 / .175]); k.strip(L, [1.1, .05], [2.36, .05], light); k.strip(L, [2.36, .07], [2.52, .07], gran, [1.2, 1]); k.strip(L, [2.52, .07], [2.52, -.02], gran); k.deck([...L, ...off(L, 2.5).reverse()], .05);
    }
    // north shore: a broad stone edge
    k.slab([[-136.3, 280.7], [-73.1, 280.7], [-73.1, 283.4], [-136.3, 283.4]], -.6, .05, wet, pave);

    // ---------------------------------------------------------------- terraces in the lake with clipped hedges and heaps of white stones
    const plat = [[-134.2, 189.6], [-113.6, 189.6], [-111.9, 190.8], [-112.3, 193], [-112.3, 197], [-113.4, 199.4], [-115, 200.4], [-134.2, 200.4]], platE = [[-97.6, 193], [-97.8, 190.8], [-96.2, 189.7], [-75.2, 189.7], [-75.2, 201], [-96.4, 200.6], [-97.7, 199], [-97.6, 197]];
    for (const p of [plat, platE]) { k.slab(p, -.6, .1, wet, pave); k.deck(p, .1); } k.ground([[-134.6, 190.2], [-113.6, 190.2], [-113.2, 199.6], [-134.6, 199.6]], 20); k.ground([[-96.8, 190.3], [-75, 190.3], [-75, 200.4], [-96.8, 200]], 20);
    for (const [u, v] of [[-130.1, 197.5], [-126, 197.5], [-121.6, 197.5], [-117.2, 197.5], [-130.1, 191.9], [-126, 191.9], [-121.6, 191.9], [-117.2, 191.9], [-93.6, 198.2], [-88.6, 198.2], [-83.7, 198.2], [-78.8, 198.2], [-93.6, 192.1], [-88.6, 192.1], [-83.7, 192.1], [-78.8, 192.1]]) { k.box(u, v, .1, 2.7, .12, 2.7, gran); k.box(u, v, .1, 2.45, .72, 2.45, hedge); }
    const wst = ['#e3e2dc', '#d6d6d1', '#c6c8c5', '#eceae3'].map(k.rocky), heap = (u, v, w, h, n) => { for (let i = 0; i < n; i++) { const t = n > 1 ? i / (n - 1) - .5 : 0, e = 1 - Math.abs(t) * .9; k.rock(u + t * w, v + (rn() - .5) * .5, -.3, .7 + rn() * .7, .3 + h * e * (.65 + rn() * .5), .6 + rn() * .4, wst[Math.floor(rn() * 4)], { seed: rn() * 90, yaw: rn() * 3, round: 4 }); } };
    heap(-132.4, 189.5, 2.4, .75, 4); heap(-128.9, 189.4, 1.8, .4, 3); heap(-124.2, 189.3, 5.2, .6, 7); heap(-118.6, 189.4, 1.6, .3, 2); heap(-112.4, 191, 3, .85, 6); heap(-94.5, 189.5, 4.4, .45, 5); heap(-88, 189.5, 3.6, .35, 4); heap(-80, 189.5, 5, .4, 5);
    heap(-130, 200.6, 3, .5, 4); heap(-122, 200.6, 4, .4, 5); heap(-114, 200, 2, .6, 3); heap(-95, 200.8, 3, .5, 4); heap(-84, 201, 5, .4, 5);
    // ways from the two roads to the terraces
    for (const [a, b] of [[-145.7, -136], [-73.4, -67.3]]) { k.ground([[a, 193.6], [b, 193.6], [b, 196.4], [a, 196.4]], 20); k.lid([[a, 193.6], [b, 193.6], [b, 196.4], [a, 196.4]], .04, pave); for (const v of [193.52, 196.48]) k.beam([a, v, .04], [b, v, .04], .16, .12, gran); }

    // ---------------------------------------------------------------- stone bridge with three arches
    { const uc = -104.95, v0 = 193.6, v1 = 196.4, yW = -.6, prof = [[0, 2.04], [.83, 2.04], [2.1, 1.84], [3.35, 1.5], [4.6, 1.16], [5.8, .84], [7.05, .5], [8.35, .12]], top = d => { d = Math.abs(d); for (let i = 1; i < prof.length; i++) if (d <= prof[i][0]) { const [a, p] = prof[i - 1], [b, q] = prof[i]; return p + (q - p) * (d - a) / (b - a); } return .1; };
      const F = k.face([uc - 8.35, v0], [uc + 8.35, v0]), B = k.face([uc + 8.35, v1], [uc - 8.35, v1]), S = d => 8.35 + d, arch = [[-3.35, 1.0, -.25], [0, 1.42, -.12], [3.35, 1.0, -.25]], N = 14, pts = [[0, yW]];
      for (const [d, r, y] of arch) { pts.push([S(d - r), yW]); for (let i = 0; i <= N; i++) { const a = Math.PI * (1 - i / N); pts.push([S(d + Math.cos(a) * r), y + Math.sin(a) * r]); } pts.push([S(d + r), yW]); } pts.push([16.7, yW]); for (let i = prof.length - 1; i > -prof.length; i--) { const q = prof[Math.abs(i)]; pts.push([S(Math.sign(i) * q[0]), q[1]]); } // back along the top; the middle point once
      k.panel(F, pts, -(v1 - v0), 0, grey);
      for (const G of [F, B]) for (const [d, r, y] of arch) for (let i = 0; i < N; i++) { const a = Math.PI * i / N, b = Math.PI * (i + 1) / N, q = (t, R) => [S(d + Math.cos(t) * R), y + Math.sin(t) * R]; k.panel(G, [q(a, r), q(a, r + .17), q(b, r + .17), q(b, r)], -.02, .05, white); }
      const line = [...prof].reverse().map(q => [-q[0], q[1]]).concat(prof.slice(1)); for (let i = 0; i + 1 < line.length; i++) { const [a, p] = line[i], [b, q] = line[i + 1]; if (b - a < .01) continue; k.poly([[uc + a, v0, p + .02], [uc + b, v0, q + .02], [uc + b, v1, q + .02], [uc + a, v1, p + .02]], whiteS); for (const v of [v0 + .02, v1 - .02]) k.beam([uc + a, v, p + .04], [uc + b, v, q + .04], .3, .16, white, 0); }
      k.deck([[uc - 8.5, v0], [uc + 8.5, v0], [uc + 8.5, v1], [uc - 8.5, v1]], u => top(u - uc) + .02);
      const P = [.83, 2.1, 3.35, 4.6, 5.8, 7.05, 8.3], posts = [...P].reverse().map(d => -d).concat(P); for (const v of [v0 + .1, v1 - .1]) posts.forEach((d, i) => { const y = top(d); k.box(uc + d, v, y, .2, .98, .2, white); k.box(uc + d, v, y + .98, .15, .06, .15, white, 0, 1); k.ball(uc + d, v, y + 1.02, .1, .16, white, 7, 4); if (i + 1 === posts.length) return; const e = posts[i + 1], z = top(e), A = (t, h) => [uc + d + (e - d) * t, v, y + (z - y) * t + h]; k.beam(A(0, .8), A(1, .8), .16, .13, white); k.beam(A(0, .34), A(1, .34), .09, .52, whiteS); for (const t of [.33, .67]) k.beam(A(t, .56), A(t, .78), .09, .09, white); k.solid(uc + (d + e) / 2, v, e - d, .14, Math.min(y, z), Math.max(y, z) + 1); });
      for (const s of [-1, 1]) for (const v of [v0 + .1, v1 - .1]) { k.beam([uc + s * 8.35, v, .5], [uc + s * 9.3, v, .3], .16, .5, white, 0); } }

    // ---------------------------------------------------------------- boulders on the edge of the path, measured one by one
    const st = ['#c9b18d', '#cfb794', '#b7ad9c', '#9c9685', '#a59d8a'].map(k.rocky);
    k.rock(-134.0, 146.3, .03, .5, .56, .85, st[0], { seed: 3, yaw: -.25, round: 2.6, lean: [.12, .28], A: 16, B: 10, rough: .05, soft: 1.3 }); k.rock(-133.9, 145.05, .02, .66, .68, .98, st[1], { seed: 8, yaw: .35, round: 2.6, A: 18, B: 11, rough: .045, soft: 1.3 }); k.rock(-133.55, 143.55, .02, .72, .62, .82, st[2], { seed: 21, yaw: .5, round: 3.1, lean: [.05, .12], A: 16, B: 10, rough: .05, soft: 1 });
    k.rock(-134.05, 160.4, .02, .62, .42, .85, st[3], { seed: 5, yaw: .2, round: 2.5, A: 15, B: 9, rough: .05, soft: 1.3 }); k.rock(-134.1, 176, .02, .66, .52, .7, st[4], { seed: 13, yaw: .8, round: 3, A: 15, B: 9, rough: .06, soft: 1.1 });

    // broken block of stone with a flat top; round < 4: rounder
    const slabby = (u, v, y0, y1, w, d, yaw, s, m, { A = 11, rough = .1, round = 6, free } = {}) => { const rr = (i, j) => { const x = Math.sin(s * 12.9898 + i * 78.233 + j * 37.719) * 43758.5453; return x - Math.floor(x); }, c = Math.cos(yaw), q = Math.sin(yaw), H = y1 - y0, soft = round < 4, lev = soft ? [[0, .8], [.3, 1], [.7, .95], [1, .68]] : H > .7 ? [[0, .9], [.22, 1], [.45, .9], [.62, 1], [.86, .97], [1, .84]] : [[0, .9], [.4, 1], [.8, .97], [1, .85]], tx = (rr(1, 60) - .5) * .1 * Math.min(1, H), tz = (rr(2, 60) - .5) * .1 * Math.min(1, H), P = (i, j) => { i = (i + A) % A; const a = (i + (rr(i, 50) - .5) * .7) / A * 6.28318, e = Math.pow(Math.pow(Math.abs(Math.cos(a)), 4) + Math.pow(Math.abs(Math.sin(a)), 4), -.25), k = lev[j][1] * (1 - rough + 2 * rough * rr(i, 7)) * (1 + (rr(i, j + 11) - .5) * rough * .9), x = Math.cos(a) * e * k, z = Math.sin(a) * e * k, t = j === lev.length - 1 ? H + x * tx + z * tz - (rr(i, 31) > .72 ? .12 * Math.min(.6, H) : 0) : H * (lev[j][0] + (j ? (rr(i, j + 70) - .5) * .1 : 0)); return [u + x * w / 2 * c - z * d / 2 * q, v + x * w / 2 * q + z * d / 2 * c, y0 + t]; }, n = lev.length - 1;
      for (let j = 0; j < n; j++) for (let i = 0; i < A; i++) { const a = P(i, j), b = P(i + 1, j), g = P(i + 1, j + 1), f = P(i, j + 1); if ((i + j) % 2) { k.poly([a, b, g], m); k.poly([a, g, f], m); } else { k.poly([a, b, f], m); k.poly([b, g, f], m); } } for (let i = 0; i < A; i++) { k.poly([P(i, n), P(i + 1, n), [u, v, y1 + (soft ? H * .05 : 0)]], m); if (y0 > .1) k.poly([P(i + 1, 0), P(i, 0), [u, v, y0]], m); } if (!free && y0 < 1.9) k.solid(u, v, w * .82, d * .82, y0, y1, yaw); };

    // ---------------------------------------------------------------- round plaza between the lake and the library square
    { const C = [UC - .1, 121], R = 12.8, circ = (r, a0, a1, n) => [...Array(n + 1).keys()].map(i => { const a = a0 + (a1 - a0) * i / n; return [C[0] + Math.cos(a) * r, C[1] + Math.sin(a) * r]; }), a = -.565, out = [...circ(R, a, Math.PI - a, 48)].filter(p => p[1] > 114); out.unshift([C[0] + 10.8, 113.9]); out.push([C[0] - 10.8, 113.9]);
      k.ground(out, 20); k.lid(out, .035, pave); const seam = k.stone('#8a8478'); for (let i = 0; i < 12; i++) { const t = i / 12 * 6.28318, c = Math.cos(t), s = Math.sin(t), l = s < -.2 ? Math.min(R, 7 / -s) : s > .4 ? 9.2 : R - .2, q = (r, w) => [C[0] + c * r - s * w, C[1] + s * r + c * w]; if (l > 3.6) k.lid([q(2.6, -.11), q(l, -.11), q(l, .11), q(2.6, .11)], .045, seam); }
      for (const [x, y] of [[-.56, .47], [Math.PI - .47, Math.PI + .56]]) { const L = circ(R + .2, x, y, 16); for (let i = 0; i < 16; i++) { const p = L[i], q = L[i + 1], g = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], t = Math.atan2(q[1] - p[1], q[0] - p[0]), n = [Math.sin(t) * .75, -Math.cos(t) * .75]; k.box(g[0], g[1], 0, .98, .42, .36, whiteS, t); k.box(g[0] + n[0], g[1] + n[1], 0, 1.04, .7, 1.1, hedge, t); } }
      for (let i = 0; i < 14; i++) { if (i > 2 && i < 11) continue; const t = .95 + (Math.PI - 1.9) * i / 13, g = [C[0] + Math.cos(t) * 12.2, 118.6 + Math.sin(t) * 12.2]; k.box(g[0], g[1], 0, .95, .5, 1.0, hedge, t + Math.PI / 2); }
      const D = 2.55, dia = [[C[0], C[1] - D], [C[0] + D, C[1]], [C[0], C[1] + D], [C[0] - D, C[1]]]; k.slab(dia, 0, .4, whiteS); k.slab(dia.map(p => [C[0] + (p[0] - C[0]) * .86, C[1] + (p[1] - C[1]) * .86]), .3, .46, hedge); k.solid(C[0], C[1], 3.4, 3.4, 0, .5, Math.PI / 4); for (const [a, b, r] of [[0, 0, 1.15], [1.1, .2, .7], [-1.05, -.1, .75], [.1, 1.15, .7], [-.1, -1.1, .7]]) k.bush(C[0] + a, C[1] + b, r, 0, a); }

    // ---------------------------------------------------------------- rockery between the lake and the round plaza, stone by stone from photos no. 9, 15 and 17: fluted pale slabs in the north, waterfall with the name of the lake in the south
    { const lt = ['#c9cecf', '#b9c0c4', '#d6d2c8', '#c0c6c8'].map(k.plaster), br = ['#a99078', '#8d7864', '#b9a48c'].map(k.rocky), dk = ['#4a4844', '#3b3a38'].map(k.rocky), bl = k.rocky('#232323');
      const rd = (s, i, j = 0) => { const x = Math.sin(s * 12.9898 + i * 78.233 + j * 37.719) * 43758.5453; return x - Math.floor(x); };
      // standing slab with upright ribs: from y0 to y1, w wide, d deep; peak = where the crest is highest (-1..1), drop = how much the crest falls to the sides, foot / top = width there
      const crag = (u, v, y0, y1, w, d, yaw, s, m, { peak = 0, crest, foot = 1, top = .86, rib = .17, lean = 0 } = {}) => { const n = Math.min(26, Math.max(10, Math.round((w + d) * 8))), H = y1 - y0, L = Math.max(3, Math.round(H / .8)), c = Math.cos(yaw), q = Math.sin(yaw), g = crest || [-1, -.6, -.2, .2, .6, 1].map((x, i) => 1 - (Math.abs(x - peak) < .35 ? 0 : (.05 + rd(s, i, 77) * .16) * Math.abs(x - peak) * Math.min(1, 3 / H) * 1.5)), prof = x => { const t = Math.min(.999, Math.max(0, (x + 1) / 2)) * (g.length - 1), i = Math.floor(t); return y0 + H * (g[i] + (g[i + 1] - g[i]) * (t - i)); };
        const at = (x, z, y) => [u + (x * w / 2 + lean * (y - y0) / H) * c - z * d / 2 * q, v + (x * w / 2 + lean * (y - y0) / H) * q + z * d / 2 * c, y], P = (i, j) => { i = (i + n) % n; const t = j / L, a = (i + (rd(s, i) - .5) * .55) / n * 6.28318, e = Math.pow(Math.pow(Math.abs(Math.cos(a)), 4) + Math.pow(Math.abs(Math.sin(a)), 4), -.25), x0 = Math.cos(a) * e, z0 = Math.sin(a) * e, r = (1 - (i % 2 ? rib * (.5 + rd(s, i, 5)) : 0) - rd(s, i, 9) * .07) * (foot + (1 - foot) * Math.min(1, t * 2.6)) * (1 - (1 - top) * t * t) * (1 + (rd(s, i, j + 20) - .5) * .08) * (j === L ? .93 : 1), h = prof(x0) - Math.abs(z0) * .16 * Math.min(1, H / 2) - Math.floor(rd(s, i, 3) * 3) * .04; return at(x0 * r, z0 * r, y0 + (h - y0) * t); }, R = i => { i = (i + n) % n; const a = (i + (rd(s, i) - .5) * .55) / n * 6.28318, x0 = Math.max(-1, Math.min(1, Math.cos(a) * 1.15)); return at(x0 * top * .74, 0, prof(x0) + .02); };
        for (let j = 0; j < L; j++) for (let i = 0; i < n; i++) { const A = P(i, j), B = P(i + 1, j), C = P(i + 1, j + 1), D = P(i, j + 1); if ((i + j) % 2) { k.poly([A, B, C], m); k.poly([A, C, D], m); } else { k.poly([A, B, D], m); k.poly([B, C, D], m); } }
        for (let i = 0; i < n; i++) { const A = P(i, L), B = P(i + 1, L), C = R(i + 1), D = R(i); k.poly([A, B, C], m); if (Math.hypot(C[0] - D[0], C[1] - D[1]) > .02) k.poly([A, C, D], m); } if (y0 > .1) for (let i = 0; i < n; i++) k.poly([P(i + 1, 0), P(i, 0), [u, v, y0]], m); if (y0 < 1.9) k.solid(u, v, w * .8, d * .8, y0, y1, yaw); };
      const flat = slabby;
      const W0 = -.75;
      // core: nobody looks through between the slabs
      for (const [u, v, h, w, d, s] of [[-101, 134.6, 3.6, 2.4, 1.8, 1], [-103.2, 134.9, 3.2, 2.6, 1.2, 2], [-108.3, 134.7, 3.5, 2.2, 1.9, 4], [-110.2, 134.4, 2.3, 2, 1.6, 5], [-99, 134.9, 1.9, 2, 1.6, 6], [-96.5, 134.6, 1.1, 2.6, 1.6, 7], [-111.7, 134.6, 1.5, 1.8, 1.8, 8]]) flat(u, v, W0, h, w, d, .1, s, dk[s % 2]);
      // ---- north side, from the east (left in the photo) to the west
      flat(-92.9, 136.1, W0, 1.75, 2.0, 1.3, .1, 11, lt[1], { A: 11, B: 5, rough: .2, round: 3.4 }); flat(-93.5, 135.4, W0, 2.25, 1.5, 1.2, .5, 12, lt[0], { A: 10, B: 5, rough: .2, round: 3.4 }); crag(-95.1, 135.9, W0, 2.45, 1.7, 1.2, -.15, 13, lt[0], { drop: .16, rib: .2, top: .8 }); crag(-94.6, 136.7, W0, 1.45, 1.2, .8, .1, 14, lt[2], { rib: .2 }); crag(-95.9, 135.2, W0, 1.7, 1.2, 1, 0, 15, lt[1]); crag(-91.6, 135.6, W0, .75, 1.1, .9, 0, 16, lt[3]);
      crag(-97.3, 135.9, W0, 2.85, 1.0, 1.1, .1, 21, lt[1], { peak: -.3 }); crag(-98.15, 135.6, W0, 3.5, 1.15, 1.2, 0, 22, lt[0], { peak: .1 }); crag(-98.9, 136.4, W0, 2.35, .8, .8, .2, 23, lt[2], { peak: .4, drop: .3 }); crag(-99.85, 136.2, W0, 2.75, 1.4, 1.1, -.05, 24, lt[1], { drop: .15 });
      crag(-100.85, 135.8, W0, 5.7, 1.6, 1.2, .05, 31, lt[1], { peak: -.05, drop: .15, top: .66 }); crag(-102.05, 135.9, W0, 5.15, 1.05, 1.15, 0, 32, lt[2], { peak: .1, drop: .1 }); crag(-101.3, 136.75, W0, 3.45, .42, .5, .1, 33, lt[0], { top: .5 }); crag(-101.95, 136.8, W0, 2.8, .8, .7, -.1, 34, lt[2], { peak: .3 }); crag(-102.95, 136.6, W0, 4.25, 1.05, .95, .08, 35, lt[0], { peak: .3, drop: .14, foot: .8 });
      flat(-104.6, 135.9, 1.35, 3.6, 2.7, 1.5, 0, 41, br[1]); flat(-104.7, 136.6, 1.7, 2.3, 1.5, .6, .1, 42, bl); flat(-105.2, 136.8, W0, 1.65, 3.3, 1.7, -.05, 43, br[0], { A: 12, rough: .16 }); flat(-103.65, 137.4, W0, 1.0, 1.1, .8, .3, 44, br[1], { round: 3.4 }); flat(-105.9, 137.4, W0, .6, 1.8, .9, .1, 45, br[2], { round: 3.4 });
      flat(-103.9, 135.6, 3.65, 5.75, 3.0, 2.7, .1, 51, lt[2], { A: 15, B: 5, rough: .12, lean: [.2, -.1] }); flat(-105.35, 135.7, 3.3, 4.7, 1.9, 2.3, -.2, 52, lt[0], { A: 12, B: 5 }); flat(-104.2, 136.2, 3.3, 3.9, 2.7, 1.5, .05, 53, lt[2]); flat(-103.3, 135.5, 5.68, 6.05, 2.1, 1.5, .25, 54, lt[3], { rough: .2 });
      crag(-106.95, 135.9, .5, 5.35, 1.25, 1.2, .1, 61, lt[0], { peak: .1, drop: .25, foot: .8, top: .55 }); crag(-107.9, 136.1, .3, 4.65, 1.4, 1.2, -.1, 62, lt[1], { drop: .13, rib: .2 }); crag(-107.1, 136.7, .35, 3.3, .75, .7, .1, 63, lt[2], { foot: .6 }); crag(-108.7, 135.7, W0, 3.95, 1.0, 1.1, 0, 64, lt[1], { peak: .2 }); flat(-107.9, 137, W0, .55, 2.6, 1.3, .05, 65, lt[1], { round: 3.4, rough: .18 });
      crag(-109.45, 136.6, W0, 3.45, 1.1, .95, .05, 71, lt[0], { peak: .3, drop: .18, rib: .2 }); crag(-110.4, 136.4, W0, 2.75, 1.0, 1, -.1, 72, lt[1], { drop: .12, rib: .2 }); crag(-110.75, 135.5, W0, 4.1, .8, .9, .1, 73, lt[0], { drop: .25 }); flat(-111.3, 136.5, W0, 1.6, 1.0, 1, 0, 74, br[0], { round: 3.4 }); crag(-112.1, 136.3, W0, 3.0, 1.15, 1.0, .1, 75, lt[1], { peak: .2 }); crag(-113.3, 135.2, W0, 2.6, 1.1, 1, .3, 76, lt[0]); crag(-114.3, 134.3, W0, 1.35, 1.1, 1, .3, 77, lt[3]);
      // ---- south side, from the west (left in the photo) to the waterfall; crests traced from the photo
      crag(-111.1, 132.6, W0, 2.35, .85, 1, 0, 81, lt[0], { crest: [.8, .86, .98, 1], rib: .12 }); crag(-110.65, 132.1, W0, 1.85, .85, .8, .05, 82, lt[2], { crest: [.8, 1, .98, .8], rib: .1 }); crag(-110.55, 132.9, W0, 3.05, .7, .9, 0, 83, lt[0], { crest: [.94, 1, 1, .97], rib: .1 }); crag(-110.1, 133.2, W0, 3.85, .8, 1, .05, 84, lt[2], { crest: [.98, 1, .98, .92, .88], rib: .1 }); crag(-109.35, 132.9, .15, 4.75, 1.3, 1.1, 0, 85, lt[0], { rib: .1, crest: [.6, .82, .93, .96, 1, 1], foot: .85 }); crag(-109.45, 132.3, .1, 3.4, .75, .5, 0, 86, lt[2], { rib: .1, foot: .75 }); flat(-109.6, 132.8, W0, .5, 1.9, 1.2, 0, 87, dk[0]);
      crag(-108.1, 133.2, .4, 5.45, 1.25, 1.1, 0, 88, lt[0], { rib: .1, crest: [.85, .89, .98, 1, .97, .8] }); crag(-108.2, 132.35, .12, 4.2, 1.62, .9, 0, 89, lt[2], { rib: .05, crest: [.72, .9, 1, .97, .85, .8], foot: .76, top: .94 }); crag(-107.6, 132.55, .5, 3.35, .55, .9, 0, 90, lt[0], { rib: .1, foot: .6 });
      { const N = k.face([-108.75, 131.84], [-107.65, 131.84]); k.panel(N, [[.22, .9], [.88, .9], [.98, 1.6], [.92, 3.1], [.6, 3.45], [.24, 3.1], [.14, 1.6]], -.35, .02, lt[2]); k.text(N, .55, 2.38, .3, '师盛湖', { up: true, gap: 1.32, color: '#7a2622', font: '"LiSu","STLiti","KaiTi","SimHei",serif', out: .04 }); }
      flat(-106.75, 133.1, 3.3, 4.45, 1.7, 2.4, 0, 91, lt[0], { rough: .14 }); flat(-105.5, 132.8, 3.3, 4.3, 2.1, 2.2, .04, 92, lt[2]); flat(-106.1, 132.9, 3.45, 4.35, .9, 2.4, .1, 93, lt[0]); flat(-104.4, 132.9, 3.95, 4.75, 2.9, 2.6, .02, 94, lt[2]); flat(-104.3, 133.2, 4.7, 5.12, 3.0, 2.3, -.03, 95, lt[0]); flat(-103.9, 133.5, 5.05, 5.5, 2.4, 2.1, .1, 96, lt[2]); flat(-103.5, 133.6, 5.42, 5.85, 2.3, 1.8, -.1, 97, lt[0]);
      k.box(-106.1, 134.05, W0, 3.6, 4.5, .4, bl); for (const [u, w, h] of [[-106.9, .8, 1.5], [-106.2, .7, 2.4], [-105.5, .8, 1.3], [-105.2, .7, 2.9]]) flat(u, 133.75, W0, h, w, .7, 0, u * 7, bl); // wet black wall
      crag(-104.4, 132.8, 1.4, 4.1, 1.0, 1.2, 0, 101, lt[0], { rib: .1, foot: .7, drop: .06, top: .95 }); crag(-103.5, 132.7, 1.5, 3.9, 1.1, 1.2, 0, 102, lt[2], { rib: .1, drop: .1, top: .9 }); flat(-104, 132.4, .95, 1.75, 2.6, 1.6, .06, 103, lt[2], { A: 11, rough: .2 }); crag(-103.7, 132.6, W0, 1.1, 1.5, 1.2, 0, 104, lt[0], { rib: .1 }); flat(-104.9, 132.9, 1.3, 1.95, .6, .7, 0, 105, br[1]);
      crag(-102.6, 132.9, W0, 4.5, 1.2, 1.1, .05, 106, lt[0], {}); crag(-101.6, 132.8, W0, 3.6, 1.1, 1, 0, 107, lt[2], {}); crag(-100.7, 132.9, W0, 4.2, 1.0, 1, -.05, 108, lt[0], {}); crag(-99.8, 132.8, W0, 2.7, 1.1, 1, 0, 109, lt[2], {}); crag(-98.8, 133, W0, 2.1, 1.0, 1, .1, 110, lt[0], {}); crag(-97.8, 133.3, W0, 1.4, 1.1, 1, .1, 111, lt[2], {}); flat(-96.4, 133.6, W0, .8, 1.8, 1.1, .2, 112, lt[0]);
      // falling water: broken threads
      const wa = k.plain('#e4eef0'); for (let i = 0; i < 420; i++) { const z = rd(5, i), t = rd(6, i), u = z < .12 ? -106.75 + rd(7, i) * .05 : z < .3 ? -106.4 + rd(7, i) * .16 : -106.05 + (rd(7, i) + rd(8, i)) * .3, l = .04 + rd(9, i) * (z < .3 ? .22 : .12); k.box(u, 133.25 - rd(10, i) * .25, -.3 + t * 3.5, .025, l, .025, wa, 0, 1); }
      // pool, stones in front of it
      k.ground([[-110.4, 130.6], [-109, 129.9], [-105, 129.9], [-102.6, 130.6], [-102.6, 134], [-110.4, 134]], 6);
      flat(-108.7, 130.3, -.3, .5, 1.9, 1.1, -.25, 121, lt[2], { A: 12, rough: .22, round: 3.4, lean: [-.15, .1] }); flat(-108.3, 129.85, -.1, .28, 2.0, .9, -.1, 122, lt[0], { A: 12, rough: .2 }); flat(-107.7, 131.1, -.4, .72, 1.4, .8, .2, 123, br[2], { round: 3.4 }); flat(-107.38, 129.4, 0, .34, .5, .44, .1, 124, br[2], { round: 2.6, soft: 1, rough: .05 }); flat(-106.45, 129.8, -.1, .36, 1.5, .85, .05, 125, lt[2], { rough: .2 }); flat(-105.65, 129.15, 0, .36, .5, .46, .3, 126, br[1], { round: 2.6, soft: 1, rough: .05 }); flat(-104.8, 129.8, -.1, .5, 1.3, .8, .1, 127, lt[0], { rough: .2 }); flat(-103.5, 130.1, -.1, .42, 1.4, .8, .3, 128, lt[2], { rough: .2 }); flat(-110.1, 130.4, -.05, .4, .6, .55, 0, 129, br[0], { round: 2.6, soft: 1, rough: .05 });
      k.beam([-107.9, 129.75, .1], [-105, 129.75, .1], .22, .26, k.stone('#8f8a7e'), 0);
      // low stones along the shore on both sides
      for (const [u, v, w, h, d, s] of [[-83.2, 135.2, 2.2, .55, 1.2, 1], [-85.2, 134.4, 2.6, .4, 1.1, 2], [-87.3, 134.2, 2.0, .5, 1.1, 3], [-89.2, 134.6, 2.3, .45, 1.0, 4], [-90.7, 135.1, 1.6, .6, 1.1, 5], [-115.6, 134.5, 2, .5, 1.1, 6], [-117.6, 135, 2.2, .4, 1, 7], [-119.8, 135.8, 1.8, .5, 1, 8]]) flat(u, v, -.35, h, w, d, s, 130 + s, lt[s % 4], { rough: .22, round: 3.6 }); }

    // pump house with sign, floating house of the ducks (both by agy), white bench
    { const G = ({
      hut: (k, U, V, T = 0) => {
        const c = Math.cos(T), s = Math.sin(T);
        const p2 = (x, y) => [U + x * c - y * s, V + x * s + y * c];
        const p3 = (x, y, h) => [U + x * c - y * s, V + x * s + y * c, h];
        const wh = k.plaster('#eceee9'), roofM = k.metal('#a52a35'), dark = k.plain('#1b1d20');
    
        const hw = 1.3, hd = .75, whH = 1.35;
        const Ff = k.face(p2(-hw, -hd), p2(hw, -hd));
        const Fb = k.face(p2(hw, hd), p2(-hw, hd));
        const Fr = k.face(p2(hw, -hd), p2(hw, hd));
        const Fl = k.face(p2(-hw, hd), p2(-hw, -hd));
        k.wall(Ff, 0, whH, wh, [{ s: 1.05, y: 0, w: .5, h: .85, void: true }]);
        k.wall(Fb, 0, whH, wh);
        k.wall(Fr, 0, whH, wh);
        k.wall(Fl, 0, whH, wh);
        k.solid(U, V, 2.6, 1.5, 0, 1.4, T);
    
        const dx = .25, dy0 = -hd, dy1 = .4, dh = .85;
        k.poly([p3(-dx, dy1, .01), p3(dx, dy1, .01), p3(dx, dy1, dh), p3(-dx, dy1, dh)], dark);
        k.poly([p3(-dx, dy0, .01), p3(-dx, dy1, .01), p3(-dx, dy1, dh), p3(-dx, dy0, dh)], dark);
        k.poly([p3(dx, dy1, .01), p3(dx, dy0, .01), p3(dx, dy0, dh), p3(dx, dy1, dh)], dark);
        k.poly([p3(-dx, dy0, dh), p3(-dx, dy1, dh), p3(dx, dy1, dh), p3(dx, dy0, dh)], dark);
        k.poly([p3(-dx, dy0, .01), p3(dx, dy0, .01), p3(dx, dy1, .01), p3(-dx, dy1, .01)], dark);
    
        const ridgeY = 1.95;
        k.poly([p3(hw, -hd, whH), p3(hw, hd, whH), p3(hw, 0, ridgeY)], wh);
        k.poly([p3(-hw, hd, whH), p3(-hw, -hd, whH), p3(-hw, 0, ridgeY)], wh);
    
        const rx = hw + .06, ry = hd + .08, ey = 1.31;
        k.poly([p3(-rx, -ry, ey), p3(rx, -ry, ey), p3(rx, 0, ridgeY), p3(-rx, 0, ridgeY)], roofM);
        k.poly([p3(-rx, 0, ridgeY - .03), p3(rx, 0, ridgeY - .03), p3(rx, -ry, ey - .03), p3(-rx, -ry, ey - .03)], wh);
        k.poly([p3(rx, ry, ey), p3(-rx, ry, ey), p3(-rx, 0, ridgeY), p3(rx, 0, ridgeY)], roofM);
        k.poly([p3(rx, 0, ridgeY - .03), p3(-rx, 0, ridgeY - .03), p3(-rx, ry, ey - .03), p3(rx, ry, ey - .03)], wh);
        k.beam(p3(-rx - .01, -ry - .01, ey), p3(rx + .01, -ry - .01, ey), .06, .06, wh);
        k.beam(p3(-rx - .01, ry + .01, ey), p3(rx + .01, ry + .01, ey), .06, .06, wh);
        k.beam(p3(-rx - .01, 0, ridgeY + .01), p3(rx + .01, 0, ridgeY + .01), .07, .06, wh);
        for (const sx of [-rx + .01, rx - .01]) {
          k.beam(p3(sx, -ry, ey + .01), p3(sx, 0, ridgeY + .01), .06, .06, wh);
          k.beam(p3(sx, ry, ey + .01), p3(sx, 0, ridgeY + .01), .06, .06, wh);
        }
    
        const cab = k.metal('#8f9396'), cabTop = k.metal('#a6aaad'), yel = k.plain('#e6c229');
        k.box(...p2(1.9, 0), 0, .75, 1.56, .6, cab, T);
        k.box(...p2(1.9, 0), 1.56, .79, .05, .64, cabTop, T, 1);
        const cy = -.31;
        k.poly([p3(1.78, cy, 1.15), p3(2.02, cy, 1.15), p3(1.9, cy, 1.36)], dark, 1);
        k.poly([p3(1.82, cy - .005, 1.175), p3(1.98, cy - .005, 1.175), p3(1.9, cy - .005, 1.32)], yel, 1);
        k.poly([p3(1.81, cy, 1.07), p3(1.99, cy, 1.07), p3(1.99, cy, 1.13), p3(1.81, cy, 1.13)], yel, 1);
    
        const postM = k.metal('#7a8085'), frameM = k.metal('#a8adb0'), yg = k.plain('#9db844'), redS = k.plain('#8c2b30');
        for (const px of [2.54, 3.26]) k.box(...p2(px, 0), 0, .045, .72, .045, postM, T, 1);
        k.box(...p2(2.9, 0), .7, 1.2, .75, .04, frameM, T, 1);
        const sy = -.025;
        k.poly([p3(2.33, sy, .85), p3(3.47, sy, .85), p3(3.47, sy, 1.42), p3(2.33, sy, 1.42)], yg, 1);
        k.poly([p3(2.33, sy, .73), p3(3.47, sy, .73), p3(3.47, sy, .85), p3(2.33, sy, .85)], redS, 1);
        const Fs = k.face(p2(2.3, -.02), p2(3.5, -.02));
        k.text(Fs, .6, 1.29, .11, '温馨提示', { color: '#1d2418', out: .012 });
        k.text(Fs, .6, 1.11, .08, '水深危险', { color: '#1d2418', out: .012 });
        k.text(Fs, .6, .97, .08, '请勿靠近', { color: '#1d2418', out: .012 });
      },
    
      netbox: (k, U, V, T = 0) => {
        const c = Math.cos(T), s = Math.sin(T);
        const p2 = (x, y) => [U + x * c - y * s, V + x * s + y * c];
        const p3 = (x, y, h) => [U + x * c - y * s, V + x * s + y * c, h];
        const raftM = k.plain('#76674d'), wood = k.plain('#8a7a5c'), wallM = k.plain('#4d5a52'), dark = k.plain('#1b201e'), net = k.plain('#1f8f4a');
    
        k.box(U, V, -.02, 2.9, .12, 1.8, raftM, T, 1);
    
        const hw = 1.2, hd = .65, y0 = .1, y1 = 1.3;
        const Ff = k.face(p2(-hw, -hd), p2(hw, -hd));
        const Fb = k.face(p2(hw, hd), p2(-hw, hd));
        const Fr = k.face(p2(hw, -hd), p2(hw, hd));
        const Fl = k.face(p2(-hw, hd), p2(-hw, -hd));
        k.wall(Ff, y0, y1, wallM, [{ s: .925, y: .14, w: .55, h: .8, void: true }]);
        k.wall(Fb, y0, y1, wallM);
        k.wall(Fr, y0, y1, wallM);
        k.wall(Fl, y0, y1, wallM);
    
        k.bar(Ff, .88, 1.52, .94, .985, .035, wood, 0, 1);
        k.bar(Ff, .88, 1.52, .1, .14, .035, wood, 0, 1);
        k.bar(Ff, .88, .925, .14, .94, .035, wood, 0, 1);
        k.bar(Ff, 1.475, 1.52, .14, .94, .035, wood, 0, 1);
    
        const dx = .275, dy0 = -hd, dy1 = .35, d0 = .14, d1 = .94;
        k.poly([p3(-dx, dy1, d0), p3(dx, dy1, d0), p3(dx, dy1, d1), p3(-dx, dy1, d1)], dark);
        k.poly([p3(-dx, dy0, d0), p3(-dx, dy1, d0), p3(-dx, dy1, d1), p3(-dx, dy0, d1)], dark);
        k.poly([p3(dx, dy1, d0), p3(dx, dy0, d0), p3(dx, dy0, d1), p3(dx, dy1, d1)], dark);
        k.poly([p3(-dx, dy0, d1), p3(-dx, dy1, d1), p3(dx, dy1, d1), p3(dx, dy0, d1)], dark);
        k.poly([p3(-dx, dy0, d0), p3(dx, dy0, d0), p3(dx, dy1, d0), p3(-dx, dy1, d0)], dark);
    
        for (const sx of [-1.18, 1.18]) for (const sy of [-.63, .63]) {
          k.box(...p2(sx, sy), y0, .08, 1.22, .08, wood, T, 1);
        }
    
        const rx = hw + .07, ry = hd + .07, ryTop = 1.48, eaveY = 1.3;
        k.poly([p3(-rx, -ry, eaveY), p3(rx, -ry, eaveY), p3(rx, 0, ryTop), p3(-rx, 0, ryTop)], net);
        k.poly([p3(rx, ry, eaveY), p3(-rx, ry, eaveY), p3(-rx, 0, ryTop), p3(rx, 0, ryTop)], net);
        k.poly([p3(rx, -ry, eaveY), p3(rx, ry, eaveY), p3(rx, 0, ryTop)], net);
        k.poly([p3(-rx, ry, eaveY), p3(-rx, -ry, eaveY), p3(-rx, 0, ryTop)], net);
    
        const fw = [.02, -.025, .03, -.02, .025, -.015], sw = [.025, -.02];
        const skirt = (pts, nx, ny) => {
          for (let i = 0; i + 1 < pts.length; i++) {
            const [ax, ay, aw] = pts[i], [bx, by, bw] = pts[i + 1];
            k.poly([p3(ax, ay, eaveY - .12 + aw), p3(bx, by, eaveY - .12 + bw), p3(bx, by, eaveY), p3(ax, ay, eaveY)], net, 1);
            k.poly([p3(bx - nx * .03, by - ny * .03, eaveY - .12 + bw), p3(ax - nx * .03, ay - ny * .03, eaveY - .12 + aw), p3(ax - nx * .03, ay - ny * .03, eaveY), p3(bx - nx * .03, by - ny * .03, eaveY)], net, 1);
          }
        };
        const fPts = [], rPts = [], bPts = [], lPts = [];
        for (let i = 0; i <= 5; i++) fPts.push([-rx + 2 * rx * i / 5, -ry, fw[i]]);
        for (let i = 0; i <= 3; i++) rPts.push([rx, -ry + 2 * ry * i / 3, i === 0 ? fw[5] : i === 3 ? fw[5] : sw[i - 1]]);
        for (let i = 0; i <= 5; i++) bPts.push([rx - 2 * rx * i / 5, ry, fw[5 - i]]);
        for (let i = 0; i <= 3; i++) lPts.push([-rx, ry - 2 * ry * i / 3, i === 0 ? fw[0] : i === 3 ? fw[0] : -sw[i - 1]]);
        skirt(fPts, 0, -1);
        skirt(rPts, 1, 0);
        skirt(bPts, 0, 1);
        skirt(lPts, -1, 0);
      },
    });
      G.hut(k, -88.6, 132.3, Math.PI); G.netbox(k, -96.9, 138.7, Math.PI - .12); for (const [u, v, t] of [[-79.4, 135.8, 2.45]]) { const F = (x, z) => [u + x * Math.cos(t) + z * Math.sin(t), v + x * Math.sin(t) - z * Math.cos(t)], w = k.plain('#efece4'); for (let i = 0; i < 4; i++) { const c = F(0, -.18 + i * .13); k.box(c[0], c[1], .42, 1.6, .035, .1, w, t, 1); } for (let i = 0; i < 4; i++) { const c = F(0, -.27 - i * .02); k.box(c[0], c[1], .5 + i * .11, 1.6, .08, .035, w, t, 1); } for (const x of [-.72, .72]) { const c = F(x, 0); k.box(c[0], c[1], 0, .07, .42, .5, w, t, 1); const d = F(x, -.3); k.box(d[0], d[1], 0, .06, .95, .05, w, t, 1); } k.solid(u, v, 1.6, .5, 0, .5, t); } }

    // ---------------------------------------------------------------- big stones at the edge of the eastern terrace (photo no. 9), smaller ones around both terraces
    { const g = ['#a39b90', '#938b80', '#b3aca1', '#c3c6c6'].map(k.plaster), f = slabby;
      const t9 = 2.68, D = (u, v) => [u + .55, v + 1.5];
      for (const [u, v, y0, y1, w, d, m, sd, o] of [[-85.35, 186.3, -.6, .22, .95, .8, 2, 401, {}], [-86.9, 186.7, -.12, .48, 1.25, .85, 0, 402, {}], [-86.3, 186.75, -.7, -.05, 2.5, 1.4, 1, 403, {}], [-83.8, 186.2, -.7, -.14, 1.25, .9, 0, 404, {}], [-84.7, 186.0, -.7, -.2, 1.4, 1, 1, 405, {}], [-87.85, 186.95, -.5, .16, .55, .5, 1, 406, {}], [-88.45, 187.1, -.5, .1, .7, .6, 0, 407, {}], [-90.1, 186.45, -.7, .3, 2.2, 1.3, 3, 408, { rough: .16 }], [-90.4, 186.6, .1, .6, 1.7, 1.1, 3, 409, { rough: .14 }]]) f(...D(u, v), y0, y1, w, d, t9, sd, g[m], o);
      for (const [u, v, r] of [[-85.5, 187.75, .42], [-86.2, 188.05, .5], [-87, 188.35, .55], [-87.9, 188.6, .5], [-88.8, 188.75, .5], [-86.7, 188.9, .45], [-89.7, 188.9, .5]]) k.bush(...D(u, v), r, 0, u);
      const R = rn, edge = (a, b, v, s) => { for (let u = a; u < b; u += .8 + R() * .7) { const w = .8 + R() * .7; f(u, v + s * (.15 + R() * .4), -.6, -.08 + R() * .3, w, .7 + R() * .4, R() * .5 - .25, 300 + u * 7, g[Math.floor(R() * 4)], { rough: .14 }); } };
      edge(-97.5, -88.5, 189.6, -1); edge(-97, -77, 201.3, 1); edge(-133, -112.5, 189.6, -1); edge(-133, -112.5, 201.3, 1); }

    // ---------------------------------------------------------------- lotus in the corners (green in summer, dry and brown in winter)
    for (const [u, v, a, b, n] of [[-128, 274.5, 5.2, 5.6, 90], [-107, 275.5, 17, 4.6, 230], [-85, 271, 7, 8, 150], [-82, 262, 4, 6, 50], [-127.8, 210.5, 5, 9, 120], [-83, 210.5, 6.5, 8.5, 130], [-129, 184, 4.5, 4.5, 60], [-90, 183, 11, 5, 130], [-82, 176, 4.5, 6, 60], [-126.5, 141.5, 5.5, 6, 100], [-84.5, 140.5, 5.5, 6, 100], [-111, 203, 3, 1.6, 16], [-101, 203, 3, 1.6, 16]]) for (let i = 0; i < n * 2.4; i++) { const t = rn() * 6.283, q = Math.sqrt(rn()), x = u + Math.cos(t) * q * a, y = v + Math.sin(t) * q * b, r = .1 + rn() * .14, h = rn() < .4 ? -.4 : -.35 + rn() * .75, e = (rn() - .5) * .5, f = (rn() - .5) * .5; if (x < -133.3 || x > -76.1 || v > 201 && y < 201.6 || v < 190 && y > 188.6 || Math.hypot(x + 104.7, y - 158) > 34 && y < 150 && Math.abs(x + 104.7) > 27) continue;
      k.poly([...Array(7).keys()].map(j => { const g = j / 7 * 6.283 + t, c = Math.cos(g) * r, s = Math.sin(g) * r; return [x + c, y + s, h + (h > -.3 ? c * e + s * f : 0)]; }), k.lotus); }

    // ---------------------------------------------------------------- what stands on the lawn in the east: white stone bench, bins, small red sign
    k.box(-72.9, 156.4, 0, .5, .42, 1.9, whiteS); k.box(-72.6, 156.4, .42, .12, .4, 1.9, whiteS); for (const v of [174.75, 175.45]) { k.box(-73.1, v, .12, .42, .72, .5, k.plain('#dfe3e4')); k.box(-73.1, v, .84, .5, .08, .58, k.plain('#3c5a78')); } k.box(-73.2, 145.2, .15, .05, .42, .95, k.plain('#c2473f')); for (const v of [144.85, 145.55]) k.box(-73.2, v, 0, .05, .2, .05, k.plain('#8f9294'));
    for (const [u, v] of [[-72.4, 160], [-71.8, 166.5], [-72.3, 171.5], [-71.5, 178.5], [-72, 187], [-71.7, 147.5], [-71.9, 137.5], [-71.9, 206], [-71.6, 215], [-72, 226], [-72, 237], [-71.8, 249], [-71.8, 262]]) k.ball(u, v, .05, .75 + rn() * .3, 1.2 + rn() * .3, hedge, 10, 6);

    // ---------------------------------------------------------------- trees: willows over the water, pines and elms between them; the ones that can be told apart in the photo stand where they stand
    k.tree(-138.2, 151.6, 1, 13.4, 0, 2.2); k.tree(-138.4, 158.2, 1, 12.6, 2, .8); k.tree(-73.3, 140.9, 2, 12.6, 1); k.pine(-72.9, 150.3, 5.6); k.tree(-70.4, 161.8, 1, 9.4, 1); k.tree(-71, 157.3, 2, 8.2, 2); k.pine(-70.2, 154.4, 7.4); k.tree(-70.3, 170.9, 1, 10.6, 2); k.tree(-71.8, 175.9, 1, 9.6, 0); k.tree(-69.9, 182.8, 1, 10, 1); k.pine(-71, 165.6, 7.6); k.pine(-70, 178.9, 7.8); k.tree(-70.8, 185.4, 1, 10.8, 2); // photo no. 34: trees on the east shore north of the bridge
    k.tree(-70.2, 211.4, 1, 7.4, 0); k.tree(-71, 224.8, 1, 9.6, 1); k.tree(-69.6, 230.5, 1, 11, 0); k.tree(-71.2, 238, 1, 8.6, 2); k.tree(-68, 235.6, 3, 3.4, 1, 1); k.tree(-71, 134.6, 2, 5.8, 0); k.pine(-68.9, 144.6, 6.4);
    const row = (u, a, b, kinds, from = -999, to = 999) => { const K = k; let i = 0; for (let v = a; v < b; v += 5.6 + rn() * 1.6) { if (Math.abs(v - 195) < 3.4) continue; const q = kinds[i++ % kinds.length], x = u + (rn() - .5) * 1.4; const k = v < from || v > to ? { pine() {}, tree() {} } : K; if (q === 'p') k.pine(x, v, 6.6 + rn() * 2); else k.tree(x, v, q, q === 1 ? 9.6 + rn() * 3 : 8 + rn() * 3, Math.floor(rn() * 3)); } }; // from..to: outside it nothing is planted
    row(-71, 202, 206, [1], 999); row(-71, 214, 284, [1, 1, 2, 1, 'p'], 243); row(-138.6, 202, 284, [1, 1, 2, 1], 206); row(-138.8, 165, 190, [1, 2, 1]); row(-143, 118, 284, ['p', 1, 2, 'p', 2]); for (const [u, v, q, h] of [[-139, 141, 1, 10.5], [-136.6, 133.6, 1, 11], [-132.5, 128, 2, 9], [-126.5, 124.5, 1, 10], [-138.5, 124, 'p', 7.6], [-133, 119.5, 2, 8], [-124, 118, 'p', 7], [-139.2, 146.8, 2, 8.6], [-72.8, 131.2, 1, 6], [-68.3, 126, 2, 5.9], [-84, 124.4, 1, 5.2], [-76.5, 121.6, 'p', 5.2], [-79, 118.8, 2, 4.8], [-73.4, 127.4, 'p', 6.6]]) q === 'p' ? k.pine(u, v, h) : k.tree(u, v, q, h, Math.floor(rn() * 3));
    for (let v = 115; v < 259; v += 5.1) { const a = rn(), b = rn(), c = rn(); if (v < 128) k.tree(v < 117 ? -46.6 : -46.9, v, 3, 6.4 + a * 2.2 + (v < 117 ? 2.6 : 1.4), Math.floor(c * 3)); } // photo no. 31; north of here the yard trees of photo no. 34 (data/job34/xi.js)

    // ---------------------------------------------------------------- the same white lamps as at the crossing, on both roads
    const wt = k.plain('#e9e9e6'), red = k.plain('#b53a33'), lamp = (u, v) => { k.box(u, v, 0, .42, .5, .42, k.plain('#c9c9c5')); k.column(u, v, .5, 9.4, .095, wt, .06, 8); for (const s of [-1, 1]) { k.beam([u, v, 9.25], [u + s * .5, v, 9.6], .07, .07, wt); k.beam([u + s * .5, v, 9.6], [u + s * 1.75, v, 9.75], .07, .07, wt); k.box(u + s * 1.6, v, 9.66, .75, .1, .26, wt); k.box(u + s * 1.6, v, 9.62, .6, .05, .2, k.M.LAMP); k.box(u + s * .42, v, 1.75, .56, 1.9, .04, red); k.box(u + s * .42, v, 1.7, .64, .04, .05, wt, 0, 1); k.box(u + s * .42, v, 3.65, .64, .04, .05, wt, 0, 1); } };
    for (const v of [120, 151.3, 182, 221, 260]) { lamp(-66.9, v); lamp(-55.5, v); lamp(-146.1, v - 2); lamp(-158.7, v - 2); }
  },
}
