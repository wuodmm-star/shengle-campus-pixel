{
  // Flower strip and grove west of the library: camera, trees, kerb and flowers from photo no. 5 (data/hua5), road and tree rows from two satellite pictures. The person in the photo is not modelled
  id: 'huadai', name: '西路花带和小树林',
  trees: (u, v, kind) => u > -211 && u < -196 && v > 44 && v < 111 || u > -262 && u < -205 && v > 44 && v < 55 || kind === 3 && u > -187 && u < -179 && v > 20 && v < 93 || u > -229 && u < -204 && v > 55 && v < 82,
  unsure: [[-235, 58, 3.2, '红色雕塑只从树缝里看到一点，形状是猜的'], [-197.4, 58, 1.3, '花带有多长是猜的']],
  build(k) {
    const rn = (s => () => (s = Math.imul(s ^ s >>> 15, 0x2c1b3c6d) + 0x9e3779b9 | 0, (s >>> 0) / 4294967296))(5);
    // the road is nine metres wide, not sixteen
    k.ground([[-202, 47], [-196.6, 47], [-196.6, 109], [-202, 109]], 1); k.ground([[-187.6, 47], [-184.6, 47], [-184.6, 90], [-187.6, 90]], 1);
    // lawn between the pink path and the road as in the newest satellite picture, with the curved light path through it
    k.ground([[-245, 124], [-243, 113], [-243, 107], [-247, 98], [-249, 92], [-251, 86], [-253, 80], [-253, 71], [-251, 65], [-251, 54], [-202, 54], [-202, 109], [-207, 112], [-207, 124]], 0);
    { const way = (L, w) => { const p = k.curve(L, 1), A = [], B = []; p.forEach((q, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = -(b[1] - a[1]) / l * w, y = (b[0] - a[0]) / l * w; A.push([q[0] + x, q[1] + y]); B.unshift([q[0] - x, q[1] - y]); }); k.ground([...A, ...B], 4); };
      way([[-254, 75.6], [-247, 76.2], [-240, 77.6], [-234.5, 81.6], [-229.5, 87.6], [-225, 94], [-220, 100.6], [-215, 106], [-209, 109.4], [-203, 110.6]], .85); way([[-244.6, 124], [-238, 119], [-229.5, 112.6], [-222, 110], [-214.5, 107]], .55); }
    const gr = k.plain('#bdbcb6'), kerb = (u, a, b) => { for (let v = a; v < b; v += 1.02) k.box(u, Math.min(b - .5, v + .5), -.2, .2, .32, 1, gr); }; kerb(-196.5, 48, 108); kerb(-187.5, 47.5, 90);

    // ---------------------------------------------------------------- yellow flowers (coreopsis) behind the kerb: thin leaves, long stems leaning to the road
    const green = k.blade('#4a8038'), yel = ['#f6c81e', '#f9d638', '#eeb714'].map(k.flower), eye = k.flower('#b9741c'), up = [0, 0, 1];
    for (let v = 52.5; v < 100; v += .085) { const thick = .55 + .45 * Math.sin(v * .8) * Math.sin(v * .31 + 1); // leaves in tufts
      for (let i = 0; i < 6; i++) { const u = -196.62 - rn() * 1.6, w = v + rn() * .09, a = rn() * 6.283, h = (.26 + rn() * .3) * (.7 + .5 * thick), l = .10 + rn() * .16, c = Math.cos(a), s = Math.sin(a), b = .009 + rn() * .010; k.leaf([u - s * b, w + c * b, 0], [u + s * b, w - c * b, 0], [u + c * l + .05, w + s * l, h], [c * .4, s * .4, .8], green); if (i < 2) k.leaf([u - s * b, w + c * b, h * .3], [u + s * b, w - c * b, h * .3], [u - c * l * 1.2, w - s * l * 1.2, h * .75], [-c * .4, -s * .4, .8], green); }
      for (let i = 0; i < 4; i++) if (rn() < .6 * thick + .3) { const u = -196.78 - rn() * 1.4, w = v + rn() * .09, h = .42 + rn() * .38, lx = .06 + rn() * .2, ly = (rn() - .5) * .2, x = u + lx, y = w + ly, r = .032 + rn() * .018, t = (rn() - .5) * 3, tl = .35 + rn() * 1.2, ax = Math.cos(t) * tl, ay = Math.sin(t) * tl, col = yel[Math.floor(rn() * 3)], N = [ax * .7, ay * .7, .75];
        k.leaf([u, w - .005, .05], [u, w + .005, .05], [x, y, h], up, green); const P = (g, q) => { const c = Math.cos(g) * q, s = Math.sin(g) * q; return [x + c, y + s, h - (c * ax + s * ay) * .9]; }; for (let j = 0; j < 8; j++) { const g = j / 8 * 6.283 + t; k.leaf(P(g + .27, .004), P(g, r), P(g + .54, r), N, col); } const O = [x + ax * .008, y + ay * .008, .006], z = g => { const p = P(g, r * .32); return [p[0] + O[0] - x, p[1] + O[1] - y, p[2] + O[2]]; }; k.leaf(z(0), z(2.09), z(4.19), N, eye); }
    }

    // ---------------------------------------------------------------- tall spruces in two rows with the lower boughs cut off, birches behind them
    const rt = (s => () => (s = Math.imul(s ^ s >>> 15, 0x2c1b3c6d) + 0x9e3779b9 | 0, (s >>> 0) / 4294967296))(23);
    for (const [u, v, h] of [[-200.1, 80.5, 11.6], [-202.7, 77.8, 11], [-202.9, 72.5, 11.4], [-200.4, 74, 12], [-202.7, 67.8, 10.6]]) k.tallSpruce(u, v, h, rt() * 6);
    for (let v = 86; v < 109; v += 5.6) k.tallSpruce(-200.3 + (rt() - .5) * .5, v + rt() * .6, 10 + rt() * 2.2, rt() * 6); for (let v = 83; v < 109; v += 5.4) k.tallSpruce(-203 + (rt() - .5) * .5, v + rt() * .6, 10 + rt() * 2.2, rt() * 6);
    for (let v = 68; v > 49; v -= 5.7) k.tallSpruce(-200.4 + (rt() - .5) * .5, v - rt() * .5, 10 + rt() * 2.2, rt() * 6); for (let v = 62.4; v > 52; v -= 5.2) k.tallSpruce(-202.9 + (rt() - .5) * .5, v, 10 + rt() * 2, rt() * 6);
    for (let u = -206; u > -260; u -= 5.4) { k.tallSpruce(u - rt(), 47.6 + (rt() - .5) * .5, 9.4 + rt() * 2.4, rt() * 6); k.tallSpruce(u - 2.6 - rt(), 52 + (rt() - .5) * .6, 9 + rt() * 2.4, rt() * 6); }
    for (let v = 22; v < 92; v += 5.3) { k.tallSpruce(-184.9 + (rt() - .5) * .4, v + rt() * .6, 9.4 + rt() * 2, rt() * 6); k.tallSpruce(-181.4 + (rt() - .5) * .4, v + 2.6 + rt() * .6, 9 + rt() * 2, rt() * 6); }
    for (const [u, v, h] of [[-206.6, 70, 9], [-207.4, 75.2, 8.6], [-210.2, 78.8, 8.2], [-207.6, 65.1, 9.2], [-208.6, 59.9, 8.4], [-205.4, 63.6, 7.8], [-210.9, 68.2, 8.8], [-224.9, 59.4, 9.4], [-227, 57.2, 8.8], [-206.4, 81.4, 8.4], [-208.8, 87, 9], [-206.2, 93.6, 8.2], [-215.6, 61, 8.8], [-219, 57.8, 8], [-213.4, 73.6, 9.2]]) k.birch(u, v, h, rt() * 6);
    for (const [u, v, h] of [[-222.5, 67.2, 8.4], [-215, 79.5, 7.6], [-221.5, 72, 7.8]]) k.tree(u, v, 2, h, Math.floor(rt() * 3));

    // ---------------------------------------------------------------- red sculpture on a low stone base: three thick petals curling inwards
    { const red = k.plain('#d8301f'), edge = k.plain('#e8503c'), O = [-235, 58, 1.3]; k.box(-235, 58, 0, 2.3, .4, 1.7, k.stone('#c9c7c0'), .5);
      const at = (a0, d, t, r) => { const rim = .75 + 1.55 * (1 - Math.abs(d) ** 2.4), f = t * rim + .02, a = a0 + d * (.95 - .22 * t) + t * .55, s = Math.sin(f); return [O[0] + Math.cos(a) * s * 1.04 * r, O[1] + Math.sin(a) * s * 1.04 * r, O[2] - Math.cos(f) * .92 * r]; };
      for (const a0 of [.35, 2.45, 4.5]) { const nd = 14, nt = 10, P = (i, j, r) => at(a0, i / nd * 2 - 1, j / nt, r), N = (i, j, s) => { const p = P(i, j, 1); return [(p[0] - O[0]) * s, (p[1] - O[1]) * s, (p[2] - O[2]) * s]; }, quad = (a, b, c, d, n, m) => { k.leaf(a, b, c, n, m); k.leaf(a, c, d, n, m); };
        for (let i = 0; i < nd; i++) { for (let j = 0; j < nt; j++) for (const [r, s] of [[1, 1], [.87, -1]]) quad(P(i, j, r), P(i + 1, j, r), P(i + 1, j + 1, r), P(i, j + 1, r), N(i + .5, j + .5, s), red); quad(P(i, nt, 1), P(i + 1, nt, 1), P(i + 1, nt, .87), P(i, nt, .87), [0, 0, 1], edge); }
        for (const i of [0, nd]) for (let j = 0; j < nt; j++) quad(P(i, j, 1), P(i, j + 1, 1), P(i, j + 1, .87), P(i, j, .87), [Math.cos(a0 + (i ? 1.6 : -1.6)), Math.sin(a0 + (i ? 1.6 : -1.6)), .3], edge); }
      k.solid(-235, 58, 2.0, 2.0, 0, 2.2, 0); }
  }
}
