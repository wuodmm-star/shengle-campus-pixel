{ // the yard of 行知楼, from photo no. 33: wooden bridge over the pond, cobble rim, garden lamp, paths, porch in the north-west corner
  id: 'xzyuan', name: '行知楼院子', job: 33,
  trees: (u, v) => u > -4 && u < 97 && v > 186 && v < 237,
  unsure: [[50, 217, 3, '院子东半边的水池和小路只有卫星图，没有照片'], [18.6, 200, 2, '石台往南的一段没拍到'], [2.5, 224.5, 9, '门廊上面几层被树挡住了，是猜的']],
  build(k) {
    const { sin, cos, PI, hypot, floor } = Math, IN = [4];
    const conc = k.plain('#85796a'), kerb = k.stone('#a79c8d'), wall = k.stone('#cbbfb0'), cap = k.plain('#d9cfc2'), white = k.plain('#f0ebe0'), tile = k.stone('#d9cebf'), stoneC = ['#8f7f6a', '#75685a', '#a08f78', '#665a4e', '#82766a'].map(c => k.plain(c));
    let r = 33; const rnd = () => (r = r * 16807 % 2147483647) / 2147483647;

    // paving of the whole yard, lawns, paths
    k.ground([[-5.2, 185], [98.3, 185], [98.3, 237.2], [-5.2, 237.2]], 29, IN);
    const lawn = p => { k.ground(p, 1); p.forEach((a, i) => { const b = p[(i + 1) % p.length]; k.beam([...a, .03], [...b, .03], .12, .14, kerb, 1); }); };
    lawn([[16.2, 207.1], [21, 207.1], [21, 227.2], [10.5, 227.2], [10.3, 210.75], [16.2, 210.75]]);
    lawn([[73.6, 200], [77, 200], [77, 210.75], [82.8, 210.75], [82.8, 226.5], [73.6, 226.5]]);
    lawn([[24.7, 200], [69.6, 200], [69.6, 227.3], [24.7, 227.3]]);
    const way = (line, w, cls) => { const L = k.curve(line, .6); for (let i = 0; i + 1 < L.length; i++) { const [a, b] = [L[i], L[i + 1]], l = hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [-(b[1] - a[1]) / l * w / 2, (b[0] - a[0]) / l * w / 2], e = [(b[0] - a[0]) / l * .15, (b[1] - a[1]) / l * .15]; k.ground([[a[0] + n[0] - e[0], a[1] + n[1] - e[1]], [a[0] - n[0] - e[0], a[1] - n[1] - e[1]], [b[0] - n[0] + e[0], b[1] - n[1] + e[1]], [b[0] + n[0] + e[0], b[1] + n[1] + e[1]]], cls); } };
    way([[24.6, 208.6], [26, 210.2], [27.5, 212.2], [28.7, 214.2], [29.35, 216], [29.5, 218], [29.7, 220.5], [30.4, 223.4], [31.6, 227.4]], 1.6, 19);
    way([[39.5, 227.4], [39.5, 219], [39.5, 211], [40.6, 207.8], [42.5, 205], [43, 200]], 1.1, 31); way([[34.6, 215.8], [37, 215.6], [39.5, 214.6]], 1.5, 19);
    way([[40, 209.4], [44, 209.4], [48, 211.6], [52, 211.2], [56, 211.8]], 1.3, 31); k.ground([[39, 206.2], [42, 205.4], [46, 207], [46.8, 209.6], [43, 211], [39.4, 210.6]], 31);
    const disc = (u, v, a, b, cls) => k.ground(Array.from({ length: 20 }, (_, i) => [u + cos(i / 10 * PI) * a, v + sin(i / 10 * PI) * b]), cls); disc(49.6, 213.2, 2.6, 2, 31); disc(57.7, 212, 1.7, 1.6, 31);

    k.ground([[33.4, 214.6], [35.4, 214.6], [35.4, 217.1], [33.4, 217.1]], 19);
    // two ponds with a rim of concrete and round stones
    const closed = P => { const n = P.length, o = []; for (let i = 0; i < n; i++) { const p = [P[(i + n - 1) % n], P[i], P[(i + 1) % n], P[(i + 2) % n]], m = Math.max(1, Math.round(hypot(p[2][0] - p[1][0], p[2][1] - p[1][1]) / .55)); for (let j = 0; j < m; j++) { const t = j / m; o.push([0, 1].map(c => .5 * (2 * p[1][c] + (p[2][c] - p[0][c]) * t + (2 * p[0][c] - 5 * p[1][c] + 4 * p[2][c] - p[3][c]) * t * t + (3 * p[1][c] - p[0][c] - 3 * p[2][c] + p[3][c]) * t * t * t))); } } return o; };
    const pond = (P, near) => { let L = closed(P), a = 0; L.forEach((p, i) => { const q = L[(i + 1) % L.length]; a += p[0] * q[1] - q[0] * p[1]; }); if (a < 0) L.reverse(); const n = L.length;
      const off = (i, d) => { const p = L[(i + n - 1) % n], q = L[(i + 1) % n], l = hypot(q[0] - p[0], q[1] - p[1]) || 1; return [L[i % n][0] + (q[1] - p[1]) / l * d, L[i % n][1] - (q[0] - p[0]) / l * d]; }; // d > 0 = away from the water
      for (let i = 0; i < n; i++) k.ground([off(i, -.3), off(i, .42), off(i + 1, .42), off(i + 1, -.3)], 19); k.ground(L, 6);
      const ring = (d0, y0, d1, y1) => { for (let i = 0; i < n; i++) { const g = L[i], h = L[(i + 1) % n]; if (y1 > -.02 && Math.max(g[0], h[0]) > 33.1 && Math.min(g[0], h[0]) < 34.7 && Math.max(g[1], h[1]) > 214.95 && Math.min(g[1], h[1]) < 216.8) continue; const A = off(i, d0), B = off(i + 1, d0), C = off(i + 1, d1), D = off(i, d1); k.poly([[...D, y1], [...C, y1], [...B, y0], [...A, y0]], conc); } };
      ring(.02, -.8, .02, .06); ring(.02, .06, .1, .13); ring(.1, .13, .3, .13); ring(.3, .13, .4, .0);
      for (let i = 0; i < n; i++) { const c = L[i], w = near(c); if (!w) continue; const m = w > 1 ? 4 : 2; for (let j = 0; j < m; j++) { const t = j / m, A = off(i, .05), B = off(i + 1, .05), A2 = off(i, .22), B2 = off(i + 1, .22), s = .05 + rnd() * .025, h = s * 1.5; k.ball(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, .085 - h / 2, s, h, stoneC[floor(rnd() * 5)], 6, 3); if (j % 2) k.ball(A2[0] + (B2[0] - A2[0]) * t, A2[1] + (B2[1] - A2[1]) * t, .15 - h, s * 1.2, h, stoneC[floor(rnd() * 5)], 6, 3); } } };
    const inBridge = c => c[1] > 214.8 && c[1] < 216.9 && c[0] < 35.5;
    pond([[38, 206.8], [35, 207.4], [32.6, 209.6], [31.35, 212.4], [30.95, 214.9], [30.8, 217.2], [31.25, 218.4], [32.2, 219.8], [34, 221.4], [36.6, 222.2], [38.3, 221.3], [38, 219.9], [36, 219.4], [34.5, 218], [34, 216.6], [34, 214.6], [34.6, 212.4], [36, 210.4], [38.1, 208.8]], c => inBridge(c) ? 0 : c[0] < 34.2 && c[1] > 210 ? 2 : 1);
    pond([[41, 213.4], [40.7, 216.4], [42.6, 219], [46.5, 220], [51.5, 219], [55.5, 217.4], [59, 217.2], [61.3, 215.2], [62.1, 212.4], [61.7, 209.6], [60.7, 208.2], [60.1, 209.6], [60.2, 212.2], [59, 214.1], [56.6, 214.9], [54.2, 214.9], [52.3, 216], [49.6, 216.9], [47.2, 216.3], [45.8, 213.8], [44.2, 211.9], [42.2, 211.9]], () => 1);

    // the bridge: planks across, low posts with one rail, a step down at the eastern end
    { const y = .19, v0 = 214.95, v1 = 216.72, wood = ['#b0602c', '#a45526', '#984d25', '#b96a30', '#8d4722'].map(c => k.plain(c)), dk = k.plain('#5a3517'), post = k.plain('#bb662b'), topw = k.plain('#94521f'), gap = k.plain('#3b2211');
      const planks = (u0, u1, y, a, b) => { for (let u = u0; u < u1 - .05; u += .163) k.beam([u + .0815, a - rnd() * .02, y - .025], [u + .0815, b + rnd() * .02, y - .025], .14, .05, wood[floor(rnd() * 5)], 0); for (let u = u0; u < u1; u += .163) k.poly([[u - .017, a, y + .003], [u + .017, a, y + .003], [u + .017, b, y + .003], [u - .017, b, y + .003]], gap); };
      planks(29.95, 33.2, y, v0, v1); for (const v of [v0 + .06, (v0 + v1) / 2, v1 - .06]) k.beam([29.95, v, y - .115], [33.2, v, y - .115], .1, .13, dk, 0); k.beam([31.5, v0 + .1, y - .06], [31.5, v1 - .1, y - .07], 3.2, .02, dk, 0);
      for (const v of [v0 + .15, v1 - .15]) for (const u of [31, 32.4]) k.box(u, v, -.8, .12, .85, .12, dk, 0, 1);
      k.beam([33.24, v0 - .02, y - .085], [33.24, v1 + .02, y - .085], .07, .17, k.plain('#a35f25'), 0); planks(33.3, 34.5, .055, v0, v1 + .08); k.beam([34.52, v0, -.02], [34.52, v1 + .08, -.02], .06, .15, k.plain('#8d4f20'), 0);
      for (const v of [v0 + .08, v1 - .1]) { const P = [30.12, 31.14, 32.13, 33.08]; for (const u of P) { k.box(u, v, y, .115, .31, .115, post, 0, 1); k.poly([[u - .057, v - .057, y + .31], [u + .057, v - .057, y + .31], [u + .03, v - .03, y + .335], [u - .03, v - .03, y + .335]], topw); k.box(u, v, y + .31, .075, .025, .075, topw, 0, 1); } for (let i = 0; i < 3; i++) k.beam([P[i] + .05, v, y + .19], [P[i + 1] - .05, v, y + .19], .055, .1, post, 0); k.solid(31.6, v, 3.1, .1, y, y + .35); }
      const S = (a, b, c) => [[a, v0], [b, v0], [b, v1], [a, v1]]; k.deck(S(29.9, 33.3), y); k.deck(S(33.3, 34.6), .055); }

    // garden lamps: thin black post, square glass under a round hat
    const lamp = (u, v) => { const b = k.plain('#23292b'), hat = k.plain('#8b8a80'), g = k.M.LAMP; k.column(u, v, 0, .22, .075, b, .065, 10); k.column(u, v, .22, 2.12, .045, b, .045, 10); k.column(u, v, 2.1, 2.16, .1, b, .1, 10); k.box(u, v, 2.16, .17, .34, .17, g, .3, 1); for (const [a, c] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const q = [a * .09, c * .09]; k.box(u + q[0] * cos(.3) - q[1] * sin(.3), v + q[0] * sin(.3) + q[1] * cos(.3), 2.16, .025, .34, .025, b, .3, 1); } k.column(u, v, 2.46, 2.53, .31, hat, .1, 14); k.lid(Array.from({ length: 14 }, (_, i) => [u + cos(i / 7 * PI) * .31, v + sin(i / 7 * PI) * .31]), 2.46, b, true); k.column(u, v, 2.53, 2.6, .1, hat, .09, 10); k.solid(u, v, .2, .2, 0, 2.5); k.light(u, v, 2.3, 10); };
    lamp(29.69, 213.05); for (const [u, v] of [[29.4, 224.4], [41.2, 223.2], [54.5, 220.6], [64.2, 212.4], [47.5, 206.2]]) lamp(u, v);

    // stone terrace along the wall in the west
    { const p = [[16.05, 192.2], [21.35, 192.2], [21.35, 207.65], [16.05, 206.95]]; k.slab(p, 0, .52, wall, k.stone('#c9beb0')); p.slice(1).forEach((a, i) => { const b = p[(i + 2) % 4]; k.beam([...a, .58], [...b, .58], .4, .13, cap, 0); }); k.deck(p, .52); const F = k.face([16.05, 192.2], [21.35, 192.2]); k.stairs(F, .4, F.L - .4, .52, 3, .32, wall); }

    // porch at the north end of the west wing and the steps to the door between the wings
    { const y0 = .62, U = 10.35, V0 = 223, V1 = 225.65, brown = k.stone('#a98a72');
      const fl = [[-5.2, V0], [U, V0], [U, 227.3], [.35, 227.3], [.35, 237.15], [-5.2, 237.15]]; k.slab(fl, 0, y0, wall, k.stone('#cfc4b6')); k.deck(fl, y0, true); k.beam([U - .1, V0, y0 - .04], [U - .1, 227.3, y0 - .04], .3, .1, cap, 0); k.beam([U, 227.2, y0 - .04], [.35, 227.2, y0 - .04], .3, .1, cap, 0);
      const S = k.face([.35, 227.4], [.35, 237.1]); k.stairs(S, 0, S.L, y0, 4, .33, k.stone('#b9ab9b'));
      for (const u of [9.72, 4.6, -.6]) { k.box(u, 225.05, y0, .84, 3.1, 1.2, tile); } k.wall(k.face([U - .2, V0 + .02], [-5.2, V0 + .02]), y0, 3.72, brown);
      const E = k.face([10.14, V0], [10.14, V1]), N = k.face([10.14, V1], [-5.2, V1]), w = { cols: 2, bars: .73, bar: .06, depth: .2, frame: '#66716f', glass: [.36, .42, .44], side: '#a99f92', curtain: .5 };
      k.wall(E, 3.72, 15.4, tile, [6, 9.9, 13].map((y, i) => ({ s: .5, y, w: 1.6, h: i < 2 ? 2.1 : 1.6, ...w }))); k.wall(N, 3.72, 15.4, tile, k.grid({ s: 1.6, step: 3.4, n: 4, ys: [6, 9.9], w: 2, h: 2.1, ...w })); k.lid([[-5.2, V0], [10.14, V0], [10.14, V1], [-5.2, V1]], 3.72, k.plain('#cfc6ba'), true); k.lid([[-5.2, V0], [10.14, V0], [10.14, V1], [-5.2, V1]], 15.1, k.plain('#9b9a96'));
      const D = k.face([-5.14, 233], [-5.14, 237.1]); k.bar(D, .3, 3.6, y0, 3.96, .1, tile, 0); k.bar(D, .7, 3.2, y0, 3.3, .16, k.plain('#5d666a'), .08); for (const s of [.7, 1.92, 3.14]) k.bar(D, s, s + .07, y0, 3.3, .2, white, .14); k.bar(D, .7, 3.2, 2.75, 2.85, .2, white, .14); k.bar(D, .1, 3.8, 3.96, 4.2, 1.1, cap, 0); }
    for (const u of [9.8, 26.2]) k.column(u, 237.08, .3, 15.6, .07, white, .07, 8); // rain pipes

    // rock at the pond, shrubs, trees
    k.rock(31.05, 220.6, -.2, 2.7, .85, 1.5, k.rocky('#4b433b'), { seed: 7, yaw: 1.2 }); k.rock(35.3, 217.5, -.15, 1.1, .4, .8, k.rocky('#b5ab9e'), { seed: 3, yaw: .4 });
    k.pine(26.3, 214.9, 8.6, 2.2); k.tree(25.4, 225.3, 1, 8.4, 1, .6);
    for (const [u, v, a] of [[13.5, 215.1, 2.1], [13.3, 219, 2], [12.7, 221.6, 1.1], [79.5, 214.5, 1.5], [79.8, 219, 1.4], [49.2, 225.6, 1.6], [44.4, 224, 1], [63.6, 208.2, 1.1]]) k.bush(u, v, a, floor(rnd() * 3), rnd() * 6);
    for (const [u, v, h] of [[17.7, 218.5, 4.3], [17.7, 220.4, 4.9]]) k.birch(u, v, h, rnd() * 6);
    for (const [u, v, q, h] of [[27.4, 205.4, 3, 7], [31, 203.4, 2, 7.4], [28.6, 202.2, 2, 6.6], [35.4, 204.6, 2, 7.6], [33.6, 225, 2, 7.6], [37, 225.4, 1, 8], [42.6, 222.6, 2, 6.8], [41, 211.7, 1, 7.4], [55, 223.6, 3, 9.5], [59.8, 224.3, 2, 5.6], [54, 217.9, 2, 5.4], [50.4, 207.2, 2, 6.6], [55.2, 207, 3, 7.2], [59.4, 205.6, 2, 6.2], [66.4, 222.2, 1, 7.6], [66.6, 206.4, 3, 6.2], [79, 223.6, 2, 6.4], [37.9, 202.4, 4, 4.4]]) k.tree(u, v, q, h, floor(rnd() * 3), rnd() * 6);
  },
}
