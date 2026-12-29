{
  // 科技楼 behind the lake: east front from photo no. 34 (telephoto part of the picture, 330 m away), plan from two satellite pictures. Measures: data/job34/k34.py
  id: 'kejilou', name: '科技楼',
  walls: (u, v) => u > -418 && u < -334 && v > 138 && v < 262, roofs: (u, v) => u > -418 && u < -334 && v > 138 && v < 262, doors: (u, v) => u > -418 && u < -331 && v > 138 && v < 262, props: (u, v) => u > -418 && u < -334 && v > 138 && v < 262,
  trees: (u, v) => u > -416 && u < -352 && v > 143 && v < 249 && !(u < -357 && v > 163 && v < 229 && !(u > -385 && v > 189 && v < 209)),
  unsure: [[-337, 195, 6, '一层被树挡住了，门是猜的'], [-343, 234, 14, '塔楼上的竖排字太远看不清，照样子写的'], [-385, 162, 12, '院子里面和背面没有照片，照正面的窗户做的']],
  build(k) {
    const wall = k.tile('#7c4b42'), dark = k.plain('#5f3a34'), cap = k.plain('#8c5b50'), base = k.stone('#8f8078'), pale = k.plain('#cfd3d2'), roof = k.roof(0), HA = 20.3, HB = 16, HT = 24.3;
    const win = { cols: 2, bars: .7, bar: .09, depth: .2, frame: '#d4d7d6', glass: [.42, .50, .54], side: '#5a3832', curtain: .3 }, green = { cols: 4, bars: 6, bar: .09, depth: .3, frame: '#6f8580', glass: [.38, .55, .50], side: '#5a3832', curtain: 0 }, slit = { cols: 1, bars: .5, bar: .08, depth: .2, frame: '#c4c8c8', glass: [.50, .57, .60], side: '#5a3832', curtain: 0 };
    k.height([[-418, 138], [-334, 138], [-334, 262], [-418, 262]], 0);
    const rim = (F, H) => { k.bar(F, -.05, F.L + .05, H - .35, H, .08, cap, -.4); k.bar(F, 0, F.L, 0, 1.4, .1, base, -.05); for (const y of [5.6, 9.8, 14]) if (y < H - 1.5) k.bar(F, 0, F.L, y, y + .07, .008, dark, 0); };
    // rows of windows in pairs every 8.35 m (ys = lower edges)
    const rows = (F, H, ys, step = 8.35) => { const n = Math.max(1, Math.floor((F.L - 1) / step)), o = (F.L - n * step) / 2 + .9; k.wall(F, 0, H, wall, F.L < 6 ? [] : Array.from({ length: n }, (_, i) => ys.flatMap(y => [{ s: o + i * step, y, w: 3.1, h: 2.1, ...win }, { s: o + i * step + 3.45, y, w: 3.1, h: 2.1, ...win }])).flat()); rim(F, H); };
    const block = (P, H, ys = [3.7, 7.9, 12, 16.2]) => { P.forEach((p, i) => { const q = P[(i + 1) % P.length], F = k.face(p, q); rows(F, H, ys.filter(y => y + 2.6 < H)); }); k.lid(P, H - .35, roof); k.height(P, H); }, rect = (a, b, c, d) => [[a, b], [c, b], [c, d], [a, d]];
    block(rect(-409, 143.5, -348, 149), HB); block(rect(-413, 149, -352, 161), HA); block(rect(-409, 243, -348, 248.5), HB); block(rect(-413, 231, -352, 243), HA); block(rect(-382, 191, -356, 207), HA);

    // towers: thin strips of glass that hang from a glass band, corner glass beside them
    for (const [v0, v1, north] of [[153.4, 160.6, 0], [230.4, 237.8, 1]]) { const P = rect(-353, v0, -343.5, v1), w = v1 - v0; for (const i of [0, 2, 3]) { const F = k.face(P[i], P[(i + 1) % 4]); k.wall(F, 0, HT, wall); rim(F, HT); } k.lid(P, HT - .35, roof); k.height(P, HT);
      const F = k.face(P[1], P[2]), g = { ...green, cols: 1, bars: 1, frame: '#8fa5a2', glass: [.55, .68, .66], depth: .12 }, m = w / 2, H = [{ s: m - 2.9, y: 21.7, w: 5.8, h: .8, ...g, cols: 7 }, { s: m - 2.9, y: 19.7, w: .55, h: 2, ...g }, { s: m + 2.35, y: 19.7, w: .55, h: 2, ...g }]; for (const [d, y] of [[-1.72, 17.6], [-.86, 2.2], [0, 2.2], [.86, 2.2], [1.72, 17.6]]) H.push({ s: m + d - .1, y, w: .2, h: 21.7 - y, ...g, bars: 5 }); k.wall(F, 0, HT, wall, H); rim(F, HT);
      for (const s of [.08, F.L - .08]) k.bar(F, s - .06, s + .06, 1.4, HT, .1, pale, 0, 1);
      if (north) k.text(F, .95, 11.6, 1.05, '科技实验楼', { up: true, gap: 1.55, color: '#dfe2e0', font: '"SimHei",sans-serif', weight: 'bold', out: .12 }); }

    // middle: four storeys, in front of it a range of three storeys with grouped windows
    { const F = k.face([-345.5, 160.6], [-345.5, 230.4]), L = F.L, H = []; for (let i = 0; i < 7; i++) for (const d of [0, 3.45]) H.push({ s: 7.7 + i * 8.35 + d, y: 16.2, w: 3.1, h: 2.1, ...win, cols: 4 }); for (const a of [.7, L - 5.7]) for (let i = 0; i < 5; i++) H.push({ s: a + i * 1.05, y: 15.9, w: .7, h: 2.7, ...slit });
      k.wall(F, 0, HA, wall, H.concat([{ s: .4, y: 1.4, w: 5.2, h: 12.7, ...green }, { s: L - 5.8, y: 1.4, w: 5.4, h: 12.7, ...green }])); rim(F, HA); const B = k.face([-356, 230.4], [-356, 160.6]); rows(B, HA, [3.7, 7.9, 12, 16.2]); const P = rect(-356, 160.6, -345.5, 230.4); k.lid(P, HA - .35, roof); k.height(P, HA); k.box(-350, 211, HA - .3, 4, 2.6, 3.4, k.plaster('#c9c6c0')); k.box(-350, 208, HA - .3, 3, 1.2, 2.6, k.plaster('#bdbab4')); }
      { const Q = k.face([-350.7, 194], [-350.7, 196]), S = (...a) => String.fromCodePoint(...a); k.box(-351, 195, HA - .35, .6, .75, 1.6, k.plain('#8d9093')); k.text(Q, 1, HA + .22, .17, S(119, 117, 111, 100, 109, 109, 45, 115, 116, 97, 114), { color: '#e8e6df', out: .012, gap: .66 }); k.text(Q, 1, HA - .06, .17, S(25105, 24178, 30340), { color: '#e8e6df', out: .012, gap: 1.1 }); } // air vent
    { const P = rect(-345.5, 167, -337, 223.6), F = k.face(P[1], P[2]), H = []; for (let i = 0; i < 6; i++) { const s = 2.2 + i * 9.05; for (const y of [3.7, 7.9, 12]) { if (y < 5 && (i === 2 || i === 3)) continue; H.push({ s, y: y + .25, w: .75, h: 1.7, ...slit }, { s: s + 1.35, y, w: 4.5, h: 2.1, ...win, cols: 5 }, { s: s + 6.45, y: y + .25, w: .75, h: 1.7, ...slit }); } }
      H.push({ s: 21.4, y: .3, w: 13, h: 5.6, cols: 8, bars: 2, bar: .1, depth: .5, frame: '#5b6664', glass: [.34, .46, .46], side: '#5a3832', curtain: 0 }); k.wall(F, 0, HB, wall, H); rim(F, HB); for (const [s, e] of [[-.02, 0], [F.L, 0]]) void s; for (const i of [1, 4]) k.bar(F, i * 9.05 + 1.1, i * 9.05 + 1.24, 1.4, HB - .4, .12, pale, 0, 1);
      for (const i of [0, 2]) { const S = k.face(P[i], P[i + 1]); k.wall(S, 0, HB, wall, [{ s: 2.4, y: 7.9, w: 3.1, h: 2.1, ...win }, { s: 2.4, y: 12, w: 3.1, h: 2.1, ...win }]); rim(S, HB); } k.lid(P, HB - .35, roof); k.height(P, HB);
      k.bar(F, 20.6, 35.2, 6, 6.6, 3.2, k.stone('#b9aca2'), -.1); for (const s of [21.2, 34.6]) k.bar(F, s - .35, s + .35, 0, 6, 2.9, wall, 2.2); k.bar(F, 20, 35.8, 0, .15, 3.6, base, 0); }
    for (const [u, v, w, d] of [[-383, 155, 61, 12], [-378, 146, 61, 5.5], [-383, 237, 61, 12], [-378, 246, 61, 5.5], [-350.7, 195.5, 10.5, 70], [-341.2, 195.3, 8.5, 56.6], [-369, 199, 26, 16], [-348.2, 157, 9.5, 7.2], [-348.2, 234.1, 9.5, 7.4]]) k.solid(u, v, w, d, 0, 4);
  },
}
