{
  // 行知楼: south-east corner measured in photo no. 2 (data/bld2/fit2.py), the rest from two satellite pictures; the building is symmetric about u = 46.55
  id: 'xingzhi', name: '行知楼',
  walls: (u, v) => u > -30 && u < 120.5 && v > 157 && v < 262,
  roofs: (u, v) => u > -30 && u < 120.5 && v > 157 && v < 262,
  doors: (u, v) => u > -32 && u < 122 && v > 155 && v < 266,
  props: (u, v) => u > -26 && u < 119 && v > 157 && v < 260,
  trees: (u, v) => u > -26 && u < 119 && v > 129 && v < 260,
  unsure: [[46.5, 260, 9, '北面的正门照着南面做的'], [119, 175, 11, '东侧没有照片，照着西侧对称做的'], [70, 258, 12, '北面只有西半边远远拍到过，东半边照着它做的']],
  build(k) {
    const UC = 46.55, mir = p => [2 * UC - p[0], p[1]], P = 3.275, WW = 1.968;
    const red = k.plaster('#962e30'), dark = k.plain('#7b2628'), stone = k.stone('#c2b7ab'), cope = k.plain('#d8cfc4'), white = k.plain('#fbf7ec'), metal = k.plain('#c4c5c2'), step = k.stone('#9a8d81'), pave = k.stone('#b7a79a'), roof = k.roof(0), fin = k.tile('#cbbfa9'), steel = k.plain('#8f989a');
    const win = { cols: 2, bars: .73, bar: .06, depth: .24, frame: '#66716f', glass: [.36, .42, .44], side: '#7f3631', curtain: .5 }, slim = { cols: 2, bars: .27, bar: .055, depth: .24, frame: '#5d6766', glass: [.44, .50, .51], side: '#7f3631', curtain: .35 };
    const GR = [3.38, 4.95, 6.97, 8.57, 10.6, 12.17, 13.9, 15.55];
    k.height([[-30, 157], [120.5, 157], [120.5, 262], [-30, 262]], 0); k.ground([[-25, 163], [118, 163], [118, 262], [-25, 262]], 4);

    // a wall from a to b as seen from outside; sg = -1 builds its mirror image
    const side = (sg, a, b) => { const F = sg > 0 ? k.face(a, b) : k.face(mir(b), mir(a)), X = (s, w = 0) => sg > 0 ? s : F.L - s - w; return { F, L: F.L, wall: (y0, y1, m, h = []) => k.wall(F, y0, y1, m, h.map(q => ({ ...q, s: X(q.s, q.w) }))), bar: (s0, s1, y0, y1, o1, m, o0 = 0) => k.bar(F, X(s0, s1 - s0), X(s0, s1 - s0) + s1 - s0, y0, y1, o1, m, o0) }; };
    const finish = (W, H, p) => { for (const y of GR) if (y < H - .5 && !(p === 1.31 && y === 13.9)) W.bar(0, W.L, y - .017, y + .017, .006, dark); W.bar(-.1, W.L + .1, 0, p - .14, .1, stone, -.05); W.bar(-.14, W.L + .14, p - .14, p, .15, cope, -.05); W.bar(-.07, W.L + .07, H - .17, H, .08, metal, -.4); };
    // the usual wall: windows with white sills, white upright strips between them
    const usual = (W, H, { first, n, step: st = P, rows = 4, strips = 1 }) => { const ys = [1.31, 4.93, 8.54, 12.2, 15.85].slice(0, rows); W.wall(0, H, red, k.grid({ s: first, step: st, n, ys, w: WW, h: 2, ...win }));
      for (let i = 0; i < n; i++) { const s = first + i * st; for (const y of ys.slice(1)) W.bar(s - .04, s + WW + .04, y - .18, y, .07, white); if (strips && i + 1 < n) { const c = s + (WW + st) / 2; W.bar(c - .095, c + .095, 4.97, 9.75, .05, white); W.bar(c - .1, c + .1, 10.06, 10.26, .05, white); } } finish(W, H, 1.31); };
    const plain = (W, H, cols = [], rows = [[2.07, 4.72], [6.02, 8.66], [9.9, 12.58], [14.05, 15.95]], p = 1.8) => { W.wall(0, H, red, cols.flatMap(s => rows.filter(r => r[1] < H - .6).map(([a, b]) => ({ s, y: a, w: 1.065, h: b - a, ...slim })))); finish(W, H, p); };
    const top = (pts, H, sg = 1) => { const Q = sg > 0 ? pts : pts.map(mir).reverse(); k.lid(Q, H - .3, roof); k.height(Q, H); };
    const fit = L => { const n = Math.max(0, Math.floor((L - 1.2 - WW) / P) + 1); return { n, first: (L - (n - 1) * P - WW) / 2 }; };

    // corner block with the decorated front: five columns of tall windows, white fields between the floors, white upright lines
    const deco = (W, H) => { const c = [[.8, 2.1], [3.6, 5.4], [7.3, 9.05], [10.85, 12.55], [14.5, 16.2]], r = [[1.8, 4.5], [5.6, 8.33], [9.38, 12.3], [13.65, 16]]; W.wall(0, H, red, c.flatMap(([a, b]) => r.map(([y, z], j) => ({ s: a, y, w: b - a, h: z - y, ...win, bars: j === 3 ? .7 : .74, depth: .3 }))));
      for (const [a, b] of c) for (const [y, z] of [[4.5, 5.6], [8.33, 9.38]]) W.bar(a, b, y, z, .03, white); const e = [0, ...c.flat(), W.L]; for (let i = 0; i < e.length; i += 2) { W.bar(e[i], e[i + 1], 1.8, 16.35, .09, red); W.bar(e[i], e[i + 1], 0, 1.66, .2, stone, 0); W.bar(e[i], e[i + 1], 1.66, 1.8, .24, cope, 0); }
      for (const s of [2.88, 6.5, 10.26, 13.94]) { W.bar(s - .14, s + .14, 1.8, 16.35, .13, white); W.bar(s - .045, s + .045, 0, 1.6, .22, k.plain('#8f867c')); } finish(W, H, 1.8); };

    const HB = 18.41, HM = 17.61, HR = 16.13, HC = 19.6, HN = 16.2, HE = 13.2, HCN = 18.1, HW = 18.65, HL = 15, CC = [26.6, 66.5];
    for (const sg of [1, -1]) {
      const S = (a, b) => side(sg, a, b);
      // south-east corner block
      const a = [98.575, 163.37], b = [116.64, 163.37], c = [116.64, 181.7], d = [98.575, 181.7]; deco(S(a, b), HB); { // west end as in photo no. 4: windows in groups under white lines
        const W = S(b, c), g = [[1.24, 1.8, 0], [4.47, 1.75, 0], [8.3, 1.53, -.56], [12, 2.05, 0], [14.6, 1.9, 0]], rows = [3.14, 7.07, 11, 14.93]; W.wall(0, HM, red, g.flatMap(([s, w, e]) => rows.map(y => ({ s, y: y + e, w, h: 1.54, ...win, bars: 0 })))); for (const y of rows) for (const [p, q, e] of [[1, 6.5, 0], [8, 10.15, -.5], [11.75, 16.8, 0]]) W.bar(p, q, y + 1.64 + e, y + 1.82 + e, .1, white); finish(W, HM, 1.8);
        const pn = (F, q, o0, o1, m) => k.panel(F.F, sg > 0 ? q : q.map(([s, y]) => [F.L - s, y]), o0, o1, m), T = d => [[0, HM - .02], [11.8, HM + d], [3.6, HB + d], [0, HB + d]]; pn(W, T(0), -.3, 0, red); pn(W, [[0, HB - .17], [3.6, HB - .17], [11.8, HM - .17], [11.8, HM], [3.6, HB], [0, HB]], -.4, .08, metal); const A = S(a, b), D = S(d, a); A.bar(0, A.L, HM, HB - .01, -.02, red, -.3); D.bar(D.L - 3.6, D.L, HM - .1, HB, .02, red, -.3); }
      plain(S(c, d), HM, [3, 8, 13]); plain(S(d, a), HM, [10.97]); top([a, b, c, d], HM, sg);
      // south range between corner block and middle, and its side towards the yard
      { const W = S([66.5, 170.843], [98.575, 170.843]); usual(W, HR, { first: W.L - 2.453 - WW - 8 * P, n: 9 }); const B = S([83, 185], [66.5, 185]); usual(B, HR, fit(B.L)); top([[66.5, 170.84], [98.575, 170.84], [98.575, 185], [66.5, 185]], HR, sg); }
      // east wing with its part towards the yard, link to the north
      const E = [[83, 185], [101.9, 185], [101.9, 223], [83, 223], [83, 210.6], [77.1, 210.6], [77.1, 191], [83, 191]]; E.forEach((p, i) => { const W = S(p, E[(i + 1) % E.length]); if (i === 1) { const g = [4.3, 9.8, 15.75, 22, 28.1, 33.7], rows = [3, 6.94, 10.87, 14.8]; W.wall(0, HW, red, g.flatMap(s => rows.map(y => ({ s: s - 1.75, y, w: 3.5, h: 1.7, ...win, cols: 4 })))); for (const y of rows.slice(0, 3)) for (const s of g) W.bar(s - 2, s + 2, y + 1.8, y + 1.97, .1, white); return finish(W, HW, 1.31); } // photo no. 4
        if (i === 3) { const g = [[1.6, 1.65], [4.5, 1.9], [7.9, 1.75], [10.4, 1.7]], b = [1.63, 5.66, 9.68, 13.7]; W.wall(0, HW, red, g.flatMap(([s, w]) => b.flatMap(y => [{ s, y, w, h: 1.62, ...win }, { s, y: y + 1.62, w, h: .55, ...win, curtain: 0 }]))); for (const y of b) for (const [p, q] of [[1.2, 6.8], [7.5, 12.3]]) W.bar(p, q, y + 1.5, y + 1.74, .16, white); W.bar(-.1, W.L, 0, 1.5, .1, stone, -.05); W.bar(-.1, W.L, 1.5, 1.6, .14, cope, -.05); W.bar(-.07, W.L + .07, HW - .17, HW, .08, metal, -.4); for (const s of [.12, 12.1]) W.bar(s, s + .13, .5, HW - .5, .2, white, .06); return; } // photo no. 33: four storeys, pairs of windows with a white bar across
        if (i === 5) { const st = [[2.92, .98], [4.77, 1.28], [6.95, .98], [8.8, 1.28], [10.98, .98], [12.83, 1.28], [15.01, .98]], b = [1.63, 5.66, 9.68, 13.7]; W.wall(0, HW, red, [...st.map(([y, h]) => ({ s: .85, y, w: 2, h, ...win })), ...[8.6, 11.9, 15.2].flatMap(s => b.map(y => ({ s, y, w: WW, h: 2.1, ...win })))]); for (const y of [3.9, 5.7, 7.97, 9.75, 12, 13.8, 16]) W.bar(3, 8.3, y - .017, y + .017, .006, dark); W.bar(-.1, W.L, 0, 1.5, .1, stone, -.05); W.bar(-.16, .5, 0, 1.5, .17, stone, -.05); W.bar(-.14, W.L, 1.5, 1.6, .15, cope, -.05); for (const s of [8.6, 11.9, 15.2]) for (const y of b.slice(1)) W.bar(s - .05, s + WW + .05, y - .18, y, .07, white); W.bar(-.07, W.L + .07, HW - .17, HW, .08, metal, -.4); W.bar(.48, .61, .5, HW - .5, .2, white, .06); return; } // stairs next to the corner, blank wall, windows further on
        i === 0 || W.L < 8 ? plain(W, HW, [], [], 1.31) : usual(W, HW, { ...fit(W.L), rows: 5 }); }); top(E, HW, sg);
      { const L = [[98.575, 181.7], [101.9, 181.7], [101.9, 185], [98.575, 185]]; plain(S(L[1], L[2]), HR, [], [], 1.31); top(L, HR, sg); const K = [[98.3, 223], [101.9, 223], [101.9, 253], [98.3, 253]]; for (const i of [1, 3]) { const W = S(K[i], K[(i + 1) % 4]); usual(W, HL, { ...fit(W.L), strips: 0 }); } top(K, HL, sg); }
      // north range, north-east block
      { const W = S([66.5, 237.2], [98.3, 237.2]), B = S([98.3, 252], [66.5, 252]); usual(W, HN, fit(W.L)); usual(B, HN, fit(B.L)); top([[66.5, 237.2], [98.3, 237.2], [98.3, 252], [66.5, 252]], HN, sg); }
      { // north-east block, photo no. 23: eaves that come down to the south, white slabs across the windows in the east, tall slots in the north, behind it a narrow link set back 30 cm
        const N = [[101.4, 240.6], [116.65, 240.6], [116.65, 258.3], [98.3, 258.3], [98.3, 252], [101.4, 252]], HA = 13.2, HB1 = 12.1, HL2 = 13.12, J = [2.98, 4.44, 6.28, 7.78, 9.62, 11.09, 12.04], grey = k.stone('#b9b3a8'), line = k.plain('#e4e2de'), g3 = { ...win, cols: 3, bars: 1.42, depth: .2, frame: '#46525f' };
        const pn = (W, q, m, o1 = 0, o0 = -.3) => k.panel(W.F, sg > 0 ? q : q.map(([x, y]) => [W.L - x, y]).reverse(), o0, o1, m);
        const foot = (W, H, p) => { for (const y of J) if (y < H - .5 && y > p) W.bar(0, W.L, y - .017, y + .017, .006, dark); W.bar(-.08, W.L + .08, 0, p, .08, grey, -.05); W.bar(-.1, W.L + .1, p - .05, p + .02, .11, cope, -.05); };
        { const W = S(N[0], N[1]); W.wall(0, HB1, red); foot(W, HB1, 1.31); W.bar(-.06, W.L + .06, HB1 - .16, HB1, .07, line, -.3); for (let x = 3.3; x < W.L; x += 3.3) W.bar(x - .015, x + .015, 1.4, HB1 - .16, .006, dark); W.bar(W.L - .52, W.L - .4, .3, 11.3, .14, white, .03); W.bar(W.L - .52, W.L - .4, 11.2, 11.32, .14, white, -.02); }
        { const W = S(N[1], N[2]), E = [[11.67, 0], [14.24, 0], [8.09, -.69], [4.4, -.69], [1.83, -.69]]; W.wall(0, HB1, red, E.flatMap(([x, d]) => [11.05, 7.456, 3.862].map(t => ({ s: x, y: t + d - 1.977, w: 1.83, h: 1.977, ...g3 })))); pn(W, [[6.3, HB1], [W.L, HB1], [W.L, HA], [13.5, HA]], red); foot(W, HA, 1.85); W.bar(6.3 + 5.7, W.L, 12.02, 12.055, .006, dark);
          for (const t of [11.05, 7.456, 3.862]) for (const [x0, x1, d] of [[11.26, 16.37, 0], [7.61, 10.4, -.69], [1.4, 6.6, -.69]]) W.bar(x0, x1, t + d - .62, t + d - .39, .2, line, .02);
          const Q = [[0, HB1], [6.3, HB1], [13.5, HA], [W.L, HA]]; for (let i = 0; i < 3; i++) { const [x, y] = Q[i], [X, Y] = Q[i + 1]; pn(W, [[x, y - .16], [X, Y - .16], [X, Y], [x, y]], line, .07); } }
        { const W = S(N[2], N[3]), E = [[.26, 2.06], [3.66, 2.08], [7.12, 2.05], [10.84, 1.98], [14.21, 1.7]]; W.wall(0, HA, red, E.flatMap(([x, w]) => [{ s: x, y: 9.1, w, h: 2.03, ...g3, cols: 2, side: '#7a2325' }, { s: x, y: 1.87, w, h: 5.8, ...g3, cols: 2, bars: 1.95, side: '#7a2325', depth: .24 }])); foot(W, HA, 1.85); W.bar(-.07, W.L, HA - .16, HA, .07, line, -.3);
          for (const [x, w] of E) { W.bar(x, x + w, 3.9, 5.55, -.12, k.plain('#8a2a2c'), -.23); W.bar(x + .04, x + 1.24, 4.07, 5.02, .05, line, -.1); } }
        { const W = S(N[3], N[4]); W.wall(0, HA, red); const X = S(N[4], N[5]); X.wall(0, HB1, red); const Y = S(N[5], N[0]); Y.wall(0, HB1, red, [{ s: 2.2, y: 8.3, w: 1.83, h: 1.9, ...g3 }, { s: 6.4, y: 8.3, w: 1.83, h: 1.9, ...g3 }]); foot(Y, HB1, 1.31); Y.bar(0, Y.L, HB1 - .16, HB1, .07, line, -.3); }
        { const f = p => sg > 0 ? p : [2 * UC - p[0], p[1], p[2]], rf = q => { const r = q.map(f); k.poly(sg > 0 ? r : r.reverse(), roof); }; rf([[101.4, 240.6, HB1 - .3], [116.65, 240.6, HB1 - .3], [116.65, 246.9, HB1 - .3], [101.4, 246.9, HB1 - .3]]); rf([[101.4, 246.9, HB1 - .3], [116.65, 246.9, HB1 - .3], [116.65, 254.1, HA - .3], [101.4, 254.1, HA - .3]]); rf([[98.3, 252, HA - .32], [116.65, 252, HA - .32], [116.65, 258.3, HA - .32], [98.3, 258.3, HA - .32]].map(([u, v, y]) => [u, Math.max(v, 254.1), HA - .3])); rf([[98.3, 252, HB1 - .1], [101.4, 252, HB1 - .1], [101.4, 254.1, HA - .3], [98.3, 254.1, HA - .3]]); const h = N.map(p => sg > 0 ? p : mir(p)); k.height(sg > 0 ? h : h.reverse(), HA); }
        { const A = [98.3, 258], B = [89.8, 258], D = [89.8, 252], W = S(A, B), Z = S(B, D), rows = [[9.6, 2.45], [6.05, 2.35], [3.5, 1.6]]; W.wall(0, HL2, red, [3.7, 5.4, 7.1].flatMap(x => rows.map(([y, h]) => ({ s: x, y, w: .95, h, ...win, cols: 1, side: '#7a2325' })))); foot(W, HL2, 1.31); W.bar(0, W.L + .07, HL2 - .16, HL2, .07, line, -.3); for (const x of [3.7, 5.4, 7.1]) for (const [y] of rows) W.bar(x - .06, x + 1.01, y - .2, y, .09, line, -.05); Z.wall(0, HL2, red); foot(Z, HL2, 1.31); Z.bar(-.07, Z.L, HL2 - .16, HL2, .07, line, -.3); top([D, [98.3, 252], A, B], HL2, sg); } }

      // middle parts: five floors, white fins, glass between them; the same thing in the south and in the north
      const cs = S([56.95, 169.85], [66.5, 169.85]), cn = S([66.5, 256.5], [56.95, 256.5]); usual(cs, HC, { first: .55, n: 3, step: 3.2, rows: 5 }); usual(cn, HCN, { first: .55, n: 3, step: 3.2, rows: 4 });
      for (const [p, q] of [[[66.5, 169.85], [66.5, 185]], [[66.5, 185], [61.5, 185]], [[61.5, 185], [61.5, 192]], [[66.5, 236.4], [66.5, 256.5]]]) plain(S(p, q), p[1] > 236 ? HCN : HC, [], [], 1.31);
      { const u = UC + sg * 9.74, m = k.stone('#d9d2c6'); k.box(u, 172.95, 0, 1.12, 23.7, 10.1, m); k.box(u, 172.95, 23.7, 1.2, .1, 10.18, metal); k.box(u, 252.31, 17.8, 1.12, 5.1, 12.7, m); k.box(u, 251.66, 0, 1.12, 16.7, 11.4, m); k.box(u, 251, 16.7, .8, 1.1, 10, k.plain('#8f8a83')); k.box(u, 252.31, 22.9, 1.2, .1, 12.78, metal); }
    }
    { const W = side(1, [61.5, 192], [31.5, 192]); usual(W, HC, { ...fit(W.L), rows: 5 }); k.lid([[26.6, 169.85], [36, 169.85], [36, 171.4], [57.1, 171.4], [57.1, 169.85], [66.5, 169.85], [66.5, 185], [61.5, 185], [61.5, 192], [31.5, 192], [31.5, 185], [26.6, 185]], HC - .3, roof); k.height([[26.6, 169.9], [66.5, 169.9], [66.5, 185], [61.5, 185], [61.5, 192], [31.5, 192], [31.5, 185], [26.6, 185]], HC); }
    { // yard side of the northern middle part: large windows with white fields
      const W = side(1, [26.6, 236.4], [66.5, 236.4]), g = []; for (let i = 0; i < 12; i++) for (const y of [1.31, 4.93, 8.54, 12.2, 15.85]) g.push({ s: 1 + i * 3.25, y, w: WW + .2, h: 2, ...win }); W.wall(0, HCN, red, g); for (let i = 0; i < 12; i++) for (const y of [4.93, 8.54, 12.2, 15.85]) W.bar(1 + i * 3.25, 3.17 + i * 3.25, i > 2 && i < 9 ? y - 1.45 : y - .18, y, .05, white); finish(W, HCN, 1.31);
      k.lid([[26.6, 236.4], [66.5, 236.4], [66.5, 256.5], [57.1, 256.5], [57.1, 254.9], [36, 254.9], [36, 256.5], [26.6, 256.5]], HCN - .3, roof); k.height([[26.6, 236.4], [66.5, 236.4], [66.5, 256.5], [26.6, 256.5]], HCN); }
    // photo no. 13: glass between the fins, red granite block with the name of the building, canopy on rods, dark ground floor
    for (const north of [0, 1]) { const VF = 168.7, V = v => north ? 426.3 - v : v, fc = (u0, u1, v) => north ? k.face([2 * UC - u0, V(v)], [2 * UC - u1, V(v)]) : k.face([u0, v], [u1, v]); // the north front is the same front turned round
      const gran = k.stone('#97564c'), light = k.plain('#c48f80'), glz = { cols: 4, bars: 6, bar: .075, depth: .14, frame: '#3f4a52', glass: [.30, .46, .56], side: '#4b3a38', curtain: 0 }, low = { cols: 4, bars: .8, bar: .07, depth: .5, frame: '#2e3236', glass: [.16, .20, .22], side: '#5a3a36', curtain: 0 };
      const G = fc(36.95, 56.15, 170.8), L = G.L, gs = [.42, L - .42 - 4.1]; k.wall(G, 0, 20.75, gran, gs.flatMap(s => [{ s, y: 3.55, w: 4.1, h: 7.3, ...glz }, { s, y: 12.7, w: 4.1, h: 7.85, ...glz }, { s, y: .75, w: 4.1, h: 2.6, ...low }]));
      for (const s of gs) { k.bar(G, s - .1, s + 4.2, 10.85, 12.7, .16, gran, -.05); k.bar(G, s - .1, s + 4.2, 3.36, 3.55, .2, k.plain('#dcd8d2'), -.05); k.bar(G, s - .1, s + 4.2, 20.55, 20.8, .16, k.plain('#4b565d'), -.3); }
      const B = fc(41.5, 51.6, VF), b0 = { ...glz, frame: '#36424b' }; k.wall(B, 0, 21.24, gran, [{ s: 1.3, y: 3.45, w: 7.5, h: 10.5, ...b0, cols: 8, bars: 8 }, { s: 2.3, y: 16.45, w: 5.5, h: 3.6, ...b0, cols: 6, bars: 3 }, { s: 4.3, y: 15.2, w: 1.5, h: 1.2, ...b0, cols: 2, bars: 1 }, { s: 1.3, y: .42, w: 7.5, h: 2.8, ...low, cols: 4, bars: .78 }]);
      k.bar(B, 1.25, 8.85, 3.22, 3.45, .12, k.plain('#dcd8d2'), -.05); for (const y of [20.72, 20.16]) k.bar(B, 0, B.L, y, y + .15, .02, light, 0); for (const y of [19.2, 17.12]) for (const [a, b] of [[0, 2.22], [7.88, B.L]]) k.bar(B, a, b, y, y + .15, .02, light, 0);
      k.text(B, 7.42, 14.55, .84, '行知教学楼', { color: '#f3f0ea', out: .1, gap: 1.12, font: '"KaiTi","SimKai","SimHei",serif' });
      { const w = k.plain('#f3f0ea'), g = (a, b, c, d) => k.bar(B, a, b, 14.55 + c, 14.55 + d, .1, w, 0); [[.35, .78, 5], [1.25, .4, 2], [2.1, .86, 6], [3.2, .34, 2], [4.0, .8, 5]].forEach(([s, h, n], q) => { g(s - .04, s + .05, -h / 2, h / 2); for (let i = 0; i < n; i++) { const y = h / 2 - (i + .5) * h / n; g(s - (i % 2 ? .24 : .17), s, y - .035, y + .035); if ((i + q) % 3 === 0) { g(s, s + .16, y - .03, y + .03); g(s + .1, s + .16, y - .1, y + .03); } } g(s - .2, s + .05, -h / 2 - .06, -h / 2 + .02); }); }
      { const y0 = Math.min(V(VF), V(178.5)), y1 = Math.max(V(VF), V(178.5)); for (const u of [41.5, 51.6]) { const Q = u < 45 ? k.face([u, y1], [u, y0]) : k.face([u, y0], [u, y1]); k.wall(Q, 0, 21.24, gran); } k.slab([[41.5, y0], [51.6, y0], [51.6, y1], [41.5, y1]], 21, 21.3, gran, roof); const R = north ? k.face([41.5, V(178.5)], [51.6, V(178.5)]) : k.face([51.6, 178.5], [41.5, 178.5]); k.wall(R, (north ? HCN : HC) - .4, 21.24, red); }
      { const w = k.plain('#d9dcda'), a = [42.65, V(166)], b = [50.45, V(VF)], q = [[a[0], Math.min(a[1], b[1])], [b[0], Math.min(a[1], b[1])], [b[0], Math.max(a[1], b[1])], [a[0], Math.max(a[1], b[1])]]; k.slab(q, 7.05, 7.35, w, k.plain('#b9c6ca')); const C = fc(42.6, 50.5, 165.95); k.bar(C, 0, C.L, 6.72, 7.42, .06, w, -.12); for (let i = 0; i <= 6; i++) { const u = 42.9 + i * 1.217; k.beam([u, V(166.05), 6.85], [u, V(VF), 6.35], .09, .3, k.plain('#5c676c'), 0); } for (const u of [43.4, 45.4, 47.7, 49.7]) k.beam([u, V(166.3), 7.4], [u, V(VF), 11.6], .06, .06, k.plain('#4a5459'), 0); }
      if (!north) { k.box(46.9, 173, 21.3, .06, 3.2, .06, metal, 0, 1); k.box(46.9, 173, 23.4, .9, .04, .04, metal, .5, 1); k.box(46.9, 173, 22.7, .7, .04, .04, metal, -.4, 1); } }

    // ---------------------------------------------------------------- ground: raised pavement in front of the south range, steps, path with the wave, kerb
    const T0 = 163.15; { const t = [[2 * UC - 98.575, T0], [98.575, T0], [98.575, 170.9], [2 * UC - 98.575, 170.9]]; k.slab(t, 0, .4, step, pave); k.deck(t, .4); const F = k.face([36.4, T0], [56.7, T0]); k.bar(F, 0, F.L, 0, .2, .36, step); k.floor(F, 0, F.L, 0, .36, .2); }
    { const t = [[36.4, 254.8], [56.7, 254.8], [56.7, 260.5], [36.4, 260.5]]; k.slab(t, 0, .4, step, pave); k.deck(t, .4); const F = k.face([56.7, 260.5], [36.4, 260.5]); k.bar(F, 0, F.L, 0, .2, .36, step); k.floor(F, 0, F.L, 0, .36, .2); }
    const M = p => p.map(mir), both = f => { f(p => p, 1); f(M, -1); };
    both(m => { k.ground(m([[56.5, 155.5], [125, 155.5], [125, 163.1], [56.5, 163.1]]), 22); k.ground(m([[106.2, 129.5], [125, 129.5], [125, 156], [106.2, 156]]), 22); k.ground(m([[56, 128.6], [107, 128.6], [107, 134.4], [56, 134.4]]), 22); k.ground(m([[57, 134.6], [106, 134.6], [106, 155.5], [57, 155.5]]), 14); }); k.ground([[37, 113.5], [56.6, 113.5], [56.6, 163.1], [37, 163.1]], 24);
    { // dark band that swings along the path; measured from u = 80 to 105, repeated further on
      const c = [[80.4, 158.25], [82, 158.75], [83.2, 158.78], [85, 158.3], [86.7, 158.8], [89.2, 160.05], [90.9, 160.5], [92.4, 160.1], [94.4, 158], [96.4, 157.3], [98.2, 157.45], [100.4, 158.05], [103, 158.6], [105.2, 158.75]], ce = u => { while (u < 80.4) u += 14; while (u > 105.2) u -= 14; let i = 0; while (i < c.length - 2 && u > c[i + 1][0]) i++; const f = (u - c[i][0]) / (c[i + 1][0] - c[i][0]), g = f * f * (3 - 2 * f) * .5 + f * .5; return c[i][1] + (c[i + 1][1] - c[i][1]) * g; }, sm = u => (ce(u - .7) + ce(u - .35) + ce(u) * 2 + ce(u + .35) + ce(u + .7)) / 6, band = k.plaster('#5d5c6d');
      both((m, sg) => { let q = null; for (let u = 57.5; u <= 106.01; u += .35) { const s = (sm(u + .1) - sm(u - .1)) / .2, l = Math.hypot(1, s), n = [-s / l * .58, .58 / l], e = m([[u + n[0], sm(u) + n[1]], [u - n[0], sm(u) - n[1]]]); if (q) k.poly((sg > 0 ? [q[1], e[1], e[0], q[0]] : [q[0], e[0], e[1], q[1]]).map(p => [...p, .03]), band); q = e; } }); }
    both((m, sg) => { const l = m([[57, 155.5], [106, 155.5], [106, 134.6], [57, 134.6]]); l.forEach((p, i) => k.beam([...p, .05], [...l[(i + 1) % 4], .05], .14, .16, k.plain('#8b8278'), 1)); });

    // ---------------------------------------------------------------- pines along the path, garden in the yard
    let r = 7; const rnd = () => (r = r * 16807 % 2147483647) / 2147483647, seen = [92.63, 97.08, 100.73]; both((m, sg) => { const pine = (u, v, h, yaw = rnd() * 6.28) => { const [[x, y]] = m([[u, v]]); k.pine(x, y, h, yaw); };
      pine(75.2, 153.4, 11, 1.2); pine(79.6, 154.9, 12, 0); for (const u of [59.8, 63.9, 68, 72.1, 84.4, 88.5, 92.63, 97.08, 100.73, 104.2]) pine(u, 153.8 + (seen.includes(u) ? 0 : (rnd() - .5) * .5), 8.6 + rnd() * 1.8); for (let i = 0; i < 11; i++) { pine(61.5 + i * 4.15 + (rnd() - .5) * .8, 150.6 + (rnd() - .5) * .8, 8.2 + rnd() * 2); pine(59.6 + i * 4.3 + (rnd() - .5) * .8, 147 + (rnd() - .5) * .8, 7.6 + rnd() * 2); }
      for (let i = 0; i < 16; i++) { pine(59 + i * 4.3 + (rnd() - .5), 125.4 + (rnd() - .5) * .8, 7.6 + rnd() * 2); pine(61 + i * 4.3 + (rnd() - .5), 121.8 + (rnd() - .5) * .8, 7.6 + rnd() * 2); } });
    // the garden in the yard is a part of its own now: photo no. 33 (yuan33.js)


    // ---------------------------------------------------------------- small things in the photo: low stone wall, stone balls, notice board, bin, manhole, mast
    { k.box(124.71, 148, 0, .42, .72, 36, k.stone('#bfb4a7')); k.box(124.71, 148, .72, .54, .1, 36.1, cope); for (const [u, v] of [[118.2, 162.7], [120.2, 162.4], [122.2, 162.1]]) k.ball(u, v, 0, .29, .56, k.plain('#d6cdb9')); }
    { // notice board: dark frame, yellow boards with sheets of paper, stone pillar in the middle, flat roof
      const F = k.face([127.6, 161.5], [127.6, 157.3]), w = F.L, fr = k.plain('#4b4842'), pa = ['#f1eee2', '#e4e0cf', '#d9e3e6', '#efe3c4'].map(c => k.plain(c)); k.box(127.9, 159.4, .12, .5, 2.83, w, fr); k.box(127.9, 158.95 + .36, 0, .72, 2.95, .62, k.stone('#a9a39a')); k.box(127.85, 159.4, 2.95, 1.25, .17, w + .5, k.plain('#8d9092')); k.box(127.85, 159.4, 3.12, .95, .13, w + .2, k.plain('#9a9d9f'));
      let q = 5; const rn = () => (q = q * 16807 % 2147483647) / 2147483647; for (const [a, b] of [[.12, 1.8], [2.56, w - .12]]) { k.bar(F, a, b, 1, 2.75, .06, k.plain('#b4a53c'), 0); for (let r = 0; r < 3; r++) for (let x = a + .1; x < b - .3;) { const g = .2 + rn() * .16; if (rn() < .8) k.bar(F, x, x + g, 1.1 + r * .55, 1.1 + r * .55 + .3 + rn() * .12, .075, pa[Math.floor(rn() * 4)], .06); x += g + .07 + rn() * .1; } k.bar(F, (a + b) / 2 - .03, (a + b) / 2 + .03, 1, 2.75, .1, fr, .06); } }
    k.box(103.4, 162.75, 0, .5, .86, .38, k.plain('#5a5f61')); k.box(103.4, 162.75, .86, .62, .12, .48, k.plain('#e4e5e2')); k.box(103.4, 162.55, .5, .36, .2, .03, k.plain('#2e3234'), 0, 1);
    for (const [u, v, w, d] of [[86.85, 156.25, .74, .05], [86.85, 157, .74, .05], [86.5, 156.62, .05, .75], [87.2, 156.62, .05, .75]]) k.box(u, v, .005, w, .03, d, k.plain('#5f636b'), 0, 1);
    k.box(105.3, 166.8, HB - 1.12, .09, 5.42, .09, metal, 0, 1); k.box(105.6, 166.8, HB - 1.12, .07, 4.42, .07, metal, 0, 1); k.box(105.45, 166.8, HB + 2.8, .5, .05, .05, metal, 0, 1);
    k.light(46.6, 138.6, 2.2, 13);
    // notice boards on both sides of the statue (photo no. 13): two fields each, blue strip above, poster below
    for (const [F, tint] of [[k.face([35.6, 144.9], [35.6, 150.7]), ['#f3dfe2', '#e9b9cf', '#d98a4a']], [k.face([57.9, 152.05], [57.9, 146.25]), ['#d9dfe4', '#8d2f3a', '#b33a46']]]) {
      const post = k.plain('#5b4c42'), b = F.L / 2, r = (a, c, y, h, o, m) => k.bar(F, a, c, y, y + h, o, k.plain(m), o - .03, 1);
      for (const s of [0, b, F.L]) k.bar(F, s - .07, s + .07, 0, 2.86, .08, post, -.08); for (const y of [.5, 1.66, 2.68]) k.bar(F, 0, F.L, y, y + .09, .06, post, -.06); k.bar(F, -.12, F.L + .12, 2.84, 2.94, .2, post, -.2); k.bar(F, .05, F.L - .05, .55, 2.7, -.01, k.plain('#8a8f94'), -.04);
      for (let i = 0; i < 2; i++) { const s = i * b + .1, e = (i + 1) * b - .1; r(s, e, 1.77, .9, .02, '#1c5fb8'); r(s + .12, e - .5, 2.4, .07, .035, '#dfeaf6'); r(s + .12, s + .75, 1.9, .3, .035, '#5b98dc'); for (let j = 0; j < 4; j++) r(s + .9, e - .2 - (j * 37 % 5) * .1, 1.92 + j * .1, .035, .035, '#a9c8ec'); r(s, e, .61, 1.03, .02, tint[0]); r(s, e, .61, .22, .03, tint[1]); r(s + .7, e - .7, 1.4, .1, .035, tint[2]); for (let j = 0; j < 5; j++) r(s + .25, e - .3 - (j * 53 % 7) * .09, .92 + j * .085, .035, .035, '#8d8a92'); }
      k.solid((F.A ? 0 : 0) + F.at(F.L / 2, 0)[0], F.at(F.L / 2, 0)[1], F.L, .3, 0, 2.9, F.yaw); }
    k.tree(33.2, 143.4, 2, 13, 1, 2); k.tree(33.6, 151.5, 2, 12, 2, 4); // locust trees by the left board
    { // statue of Tao Xingzhi (figure by agy)
      const U = 46.6, Q = 142.3, f = y => y <= 1.811 ? 1.2 : 1.31, Y = y => y <= 1.811 ? y * .88 : 1.594 + (y - 1.811) * 1.31, P = p => { const t = f(p[2] ?? 0); return [U + (p[0] - U) * t, Q + (p[1] - Q) * t, Y(p[2] ?? 0)]; };
      const z = { ...k, poly: (a, m, c) => k.poly(a.map(P), m, c), beam: (a, b, w, h, m, c) => k.beam(P(a), P(b), w * 1.31, h * 1.31, m, c), solid: () => {}, box: (u, v, y, w, h, d, m, a, c) => { const q = P([u, v, y]), t = f(y); k.box(q[0], q[1], q[2], w * t, Y(y + h) - q[2], d * t, m, a, c); }, face: () => k.face([U - 1.41, Q - 1.375], [U + 1.41, Q - 1.375]), text: (F, a, y, h, w, o) => k.text(F, F.L / 2 + (a - F.L / 2) * 1.2, Y(1.28), h * 1.12, w, { ...o, out: .05 }) };
      k.solid(U, Q, 2.98, 2.98, 0, .3); k.solid(U, Q, 2.75, 2.75, .3, 4.9); (
// Bronze statue of Tao Xingzhi (陶行知) on a tapered granite pedestal
(k, U, V, T) => {
  const TAU = Math.PI * 2, cT = Math.cos(T), sT = Math.sin(T);
  const P2 = (x, z) => [U + x * cT + z * sT, V + x * sT - z * cT];
  const P3 = (x, y, z) => [U + x * cT + z * sT, V + x * sT - z * cT, y];
  const poly = (pts, mat, sm = 0) => k.poly(pts.map(p => P3(p[0], p[1], p[2])), mat, sm);

  const stone = k.stone('#cbb9ab');
  const br = k.metal('#694638'), brHi = k.metal('#744d3d'), brDk = k.metal('#5c3f35');
  const brDark = k.metal('#3a261d'), brInk = k.metal('#2c1d16');
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
  const angD = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
  const gauss = (a, c, w) => { const d = angD(a, c) / w; return Math.exp(-d * d); };
  const lerp = (a, b, t) => a + (b - a) * t;
  const box3 = (x0, y0, z0, x1, y1, z1, mat, xf = p => p, sm = 1) => {
    const q = pts => poly(pts.map(xf), mat, sm);
    q([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]]); // front +z
    q([[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]]); // back -z
    q([[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]]); // right +x
    q([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]]); // left -x
    q([[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]]); // top +y
    q([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]]); // bottom -y
  };
  const frustum = (w0, d0, y0, w1, d1, y1, mat, top = false, bot = false) => {
    const x0 = w0 / 2, z0 = d0 / 2, x1 = w1 / 2, z1 = d1 / 2;
    poly([[-x0, y0, z0], [x0, y0, z0], [x1, y1, z1], [-x1, y1, z1]], mat);
    poly([[x0, y0, z0], [x0, y0, -z0], [x1, y1, -z1], [x1, y1, z1]], mat);
    poly([[x0, y0, -z0], [-x0, y0, -z0], [-x1, y1, -z1], [x1, y1, -z1]], mat);
    poly([[-x0, y0, -z0], [-x0, y0, z0], [-x1, y1, z1], [-x1, y1, -z1]], mat);
    if (top) poly([[-x1, y1, z1], [x1, y1, z1], [x1, y1, -z1], [-x1, y1, -z1]], mat);
    if (bot) poly([[-x0, y0, -z0], [x0, y0, -z0], [x0, y0, z0], [-x0, y0, z0]], mat);
  };
  const loft = (rings, matFn, capBot = null, capTop = null, sm = 0) => {
    const N = rings[0].length;
    for (let r = 0; r + 1 < rings.length; r++) {
      const A = rings[r], B = rings[r + 1];
      for (let i = 0; i < N; i++) {
        const j = (i + 1) % N;
        const m = typeof matFn === 'function' ? matFn(r, i) : matFn;
        poly([A[i], A[j], B[j], B[i]], m, sm);
      }
    }
    if (capBot) {
      const R = rings[0], c = capBot.c, m = capBot.mat;
      for (let i = 0; i < N; i++) poly([c, R[(i + 1) % N], R[i]], m, sm);
    }
    if (capTop) {
      const R = rings[rings.length - 1], c = capTop.c, m = capTop.mat;
      for (let i = 0; i < N; i++) poly([c, R[i], R[(i + 1) % N]], m, sm);
    }
  };
  const tube = (pts, S, matFn, { cap0 = true, cap1 = true, sm = 1 } = {}) => {
    const M = pts.length, tangs = [], rings = [];
    for (let i = 0; i < M; i++) {
      let t;
      if (i === 0) t = norm(sub(pts[1].p, pts[0].p));
      else if (i === M - 1) t = norm(sub(pts[M - 1].p, pts[M - 2].p));
      else {
        const d0 = norm(sub(pts[i].p, pts[i - 1].p)), d1 = norm(sub(pts[i + 1].p, pts[i].p));
        t = norm([d0[0] + d1[0], d0[1] + d1[1], d0[2] + d1[2]]);
      }
      tangs.push(t);
    }
    const ref = Math.abs(tangs[0][2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    let Uv = norm(cross(ref, tangs[0])), Vv = norm(cross(tangs[0], Uv));
    for (let i = 0; i < M; i++) {
      if (i > 0) {
        const d = dot(Uv, tangs[i]);
        Uv = norm([Uv[0] - d * tangs[i][0], Uv[1] - d * tangs[i][1], Uv[2] - d * tangs[i][2]]);
        Vv = norm(cross(tangs[i], Uv));
      }
      const { p, rx, rz = rx } = pts[i], ring = [];
      for (let s = 0; s < S; s++) {
        const a = s / S * TAU, ca = Math.cos(a) * rx, sa = Math.sin(a) * rz;
        ring.push([p[0] + ca * Uv[0] + sa * Vv[0], p[1] + ca * Uv[1] + sa * Vv[1], p[2] + ca * Uv[2] + sa * Vv[2]]);
      }
      rings.push(ring);
    }
    for (let i = 0; i + 1 < M; i++) {
      const A = rings[i], B = rings[i + 1];
      for (let s = 0; s < S; s++) {
        const s2 = (s + 1) % S;
        const m = typeof matFn === 'function' ? matFn(i, s) : matFn;
        poly([A[s], A[s2], B[s2], B[s]], m, sm);
      }
    }
    if (cap0) {
      const c = pts[0].p, m = typeof matFn === 'function' ? matFn(0, 0) : matFn;
      for (let s = 0; s < S; s++) poly([c, rings[0][(s + 1) % S], rings[0][s]], m, sm);
    }
    if (cap1) {
      const c = pts[M - 1].p, m = typeof matFn === 'function' ? matFn(M - 1, 0) : matFn;
      for (let s = 0; s < S; s++) poly([c, rings[M - 1][s], rings[M - 1][(s + 1) % S]], m, sm);
    }
  };
  frustum(2.75, 2.75, 0, 2.75, 2.75, 0.30, stone, false, false);
  frustum(2.83, 2.83, 0.30, 2.83, 2.83, 0.35, stone, true, true);
  frustum(2.35, 2.35, 0.35, 2.20, 2.20, 1.75, stone, false, false);
  frustum(2.20, 2.20, 1.75, 1.20, 1.00, 1.81, stone, true, false);
  frustum(1.20, 1.00, 1.81, 1.20, 1.00, 1.92, brDark, true, false);
  k.solid(U, V, 2.83, 2.83, 0, 0.35, T);
  k.solid(U, V, 2.35, 2.35, 0.35, 1.92, T);
  const frontFace = k.face(P2(-1.175, 1.175), P2(1.175, 1.175), { lean: [0.35, -0.075 / 1.4] });
  const textOpt = { color: '#c9a24a', font: '"STKaiti","KaiTi","STSong","SimSun",serif', weight: 600, out: 0.02 };
  ['陶', '行', '知'].forEach((ch, i) => k.text(frontFace, frontFace.L / 2 + (i - 1) * 0.52, 1.28, 0.27, ch, textOpt));
  const makeShoe = (cx, cz, yaw) => {
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const S3 = (sx, y, sz) => [cx + sx * cy + sz * sy, y, cz - sx * sy + sz * cy];
    const secs = [
      [-0.15, 0.052, 0.095],
      [-0.08, 0.062, 0.115],
      [0.01, 0.065, 0.118],
      [0.09, 0.062, 0.088],
      [0.15, 0.036, 0.055],
    ];
    const N = 8, rings = secs.map(([sz, hw, hh]) => {
      const ring = [];
      for (let i = 0; i < N; i++) {
        const a = i / N * TAU;
        const px = Math.cos(a) * hw;
        const py = 1.92 + (Math.sin(a) > 0 ? 0.03 + Math.sin(a) * (hh - 0.03) : 0.03 * (1 + Math.sin(a)));
        ring.push(S3(px, Math.max(1.92, py), sz));
      }
      return ring;
    });
    for (let r = 0; r + 1 < rings.length; r++) {
      const A = rings[r], B = rings[r + 1];
      for (let i = 0; i < N; i++) {
        const j = (i + 1) % N;
        poly([A[i], A[j], B[j], B[i]], brDark, 1);
      }
    }
    const cHeel = S3(0, 1.965, -0.15), cToe = S3(0, 1.945, 0.15);
    for (let i = 0; i < N; i++) {
      const j = (i + 1) % N;
      poly([cHeel, rings[0][j], rings[0][i]], brDark, 1);
      poly([cToe, rings[rings.length - 1][i], rings[rings.length - 1][j]], brDark, 1);
    }
    tube([
      { p: S3(0, 1.99, -0.06), rx: 0.055 },
      { p: S3(0, 2.16, -0.05), rx: 0.058 },
    ], 8, brDark, { cap0: false, cap1: false });
  };
  makeShoe(-0.21, 0.20, -0.10); // viewer's left shoe, pointing forward / slightly left
  makeShoe(0.24, 0.16, 0.56);   // viewer's right shoe, turned outward to viewer's right
  const GN = 24;
  const gownSpec = [
    [2.10, 0.490, 0.310, -0.045, 0.015], // hem: 0.98 x 0.62, flared left
    [2.24, 0.475, 0.302, -0.040, 0.014],
    [2.40, 0.456, 0.292, -0.034, 0.012],
    [2.56, 0.440, 0.282, -0.028, 0.010],
    [2.70, 0.430, 0.275, -0.022, 0.010], // knees: 0.86 x 0.55
    [2.85, 0.402, 0.258, -0.015, 0.012],
    [2.98, 0.378, 0.242, -0.009, 0.014],
    [3.10, 0.360, 0.230, -0.004, 0.016], // hips: 0.72 x 0.46
    [3.24, 0.356, 0.226,  0.000, 0.020], // belly / fold origin
    [3.38, 0.360, 0.224,  0.000, 0.022],
    [3.52, 0.366, 0.222,  0.000, 0.020],
    [3.65, 0.370, 0.220,  0.000, 0.016], // chest: 0.74 x 0.44
    [3.78, 0.392, 0.205,  0.000, 0.008],
    [3.88, 0.415, 0.188,  0.000, 0.000],
    [3.92, 0.420, 0.180,  0.000, -0.005], // shoulders: 0.84 x 0.36
    [3.97, 0.290, 0.158,  0.000, -0.005], // rounded shoulder slope
    [4.01, 0.150, 0.135,  0.000,  0.004], // upper shoulder to collar
    [4.03, 0.115, 0.117,  0.000,  0.008], // tucked cleanly inside standing collar
  ];

  const gownFold = (a, y) => {
    const t = Math.max(0, Math.min(1, (3.35 - y) / 1.25));
    const amp = Math.pow(t, 1.15);
    let f = 0;
    if (amp > 0) {
      f += 0.072 * amp * gauss(a, -0.04 - 0.64 * t, 0.23);
      f -= 0.062 * amp * gauss(a, -0.32 - 0.65 * t, 0.19); // deep shadow trough beside it
      f -= 0.058 * amp * gauss(a,  0.14 - 0.10 * t, 0.23); // central valley between legs
      f += 0.064 * amp * gauss(a,  0.26 + 0.36 * t, 0.24); // front-right sweeping ridge
      f -= 0.048 * amp * gauss(a,  0.72 + 0.22 * t, 0.19); // right-front valley
      f += 0.054 * amp * gauss(a,  1.12 + 0.16 * t, 0.24); // right side fold
      f += 0.056 * amp * gauss(a, -1.16 - 0.16 * t, 0.24); // viewer's left flare fold
      f -= 0.042 * amp * gauss(a, -1.62 - 0.10 * t, 0.20); // left-back valley
      f += 0.045 * amp * Math.cos(3 * (a - Math.PI)) * gauss(a, Math.PI, 1.25); // back folds
    }
    if (y > 3.30 && y < 3.98) {
      f += 0.012 * Math.exp(-Math.pow((y - 3.62) / 0.26, 2)) * Math.max(0, Math.cos(a));
      if (y > 3.74) {
        const py = (4.00 - y) / 0.22;
        f += 0.009 * gauss(a, -0.45 * py, 0.14) * Math.max(0, 1 - Math.abs(py - 0.5) * 1.4);
      }
    }
    return f;
  };

  const gownRings = [], gownFolds = [];
  for (let r = 0; r < gownSpec.length; r++) {
    const [y, rx, rz, cx, cz] = gownSpec[r];
    const ring = [], fvals = [];
    for (let i = 0; i < GN; i++) {
      const a = i / GN * TAU; // a=0 front (+z), +pi/2 right (+x), -pi/2 left (-x), pi back (-z)
      const f = gownFold(a, y);
      const ex = rx * Math.sin(a), ez = rz * Math.cos(a);
      const rl = Math.hypot(ex, ez) || 1;
      const dy = r === 0 ? -f * 0.22 : 0;
      ring.push([cx + ex + (ex / rl) * f, y + dy, cz + ez + (ez / rl) * f]);
      fvals.push(f);
    }
    gownRings.push(ring);
    gownFolds.push(fvals);
  }

  loft(gownRings, (r, i) => {
    const j = (i + 1) % GN;
    const fAvg = (gownFolds[r][i] + gownFolds[r][j] + gownFolds[r + 1][i] + gownFolds[r + 1][j]) * 0.25;
    if (fAvg > 0.022) return brHi;
    if (fAvg < -0.018) return brDk;
    return br;
  }, null, null, 0);
  const hemInner = gownRings[0].map(([x, y, z]) => {
    const dx = x + 0.045, dz = z - 0.015, d = Math.hypot(dx, dz) || 1;
    return [x - (dx / d) * 0.06, 2.13, z - (dz / d) * 0.06];
  });
  const hemCenter = [-0.045, 2.14, 0.015];
  for (let i = 0; i < GN; i++) {
    const j = (i + 1) % GN;
    poly([gownRings[0][i], hemInner[i], hemInner[j], gownRings[0][j]], brDk, 0);
    poly([hemCenter, hemInner[j], hemInner[i]], brDark, 0);
  }
  const neckRings = [
    [3.98, 0.095, 0.098, 0.006],
    [4.06, 0.082, 0.088, 0.008],
    [4.14, 0.076, 0.084, 0.004],
    [4.18, 0.072, 0.080, 0.000],
  ].map(([y, rx, rz, cz]) =>
    Array.from({ length: 14 }, (_, i) => { const a = i / 14 * TAU; return [rx * Math.sin(a), y, cz + rz * Math.cos(a)]; })
  );
  loft(neckRings, brDk, null, null, 1);
  const CN = 16;
  const colOuter = [4.00, 4.09].map((y, idx) => Array.from({ length: CN }, (_, i) => {
    const a = i / CN * TAU, notch = idx === 1 ? 0.022 * gauss(a, 0, 0.24) : 0;
    return [0.120 * Math.sin(a), y - notch, 0.008 + 0.122 * Math.cos(a)];
  }));
  const colInner = [4.00, 4.09].map((y, idx) => Array.from({ length: CN }, (_, i) => {
    const a = i / CN * TAU, notch = idx === 1 ? 0.022 * gauss(a, 0, 0.24) : 0;
    return [0.092 * Math.sin(a), y - notch, 0.008 + 0.094 * Math.cos(a)];
  }));
  loft(colOuter, (_, i) => (i < 4 || i > CN - 4) ? brHi : br, null, null, 1);
  for (let i = 0; i < CN; i++) {
    const j = (i + 1) % CN;
    poly([colOuter[1][i], colOuter[1][j], colInner[1][j], colInner[1][i]], brHi, 1);
    poly([colInner[0][j], colInner[0][i], colInner[1][i], colInner[1][j]], brDk, 1);
  }
  k.beam(P3(-0.04, 3.98, 0.142), P3(-0.17, 3.84, 0.192), 0.032, 0.032, brHi, 1);
  box3(-0.205, 3.815, 0.170, -0.145, 3.855, 0.212, brHi); // knot loop on viewer's left chest
  box3(-0.185, 3.820, 0.196, -0.155, 3.850, 0.226, brDk); // central knot bead
  box3(-0.045, 3.975, 0.122, -0.010, 4.005, 0.155, brHi); // small collar clasp button
  const leftArmPts = [
    { p: [-0.32, 3.85, -0.01], rx: 0.135, rz: 0.135 },
    { p: [-0.41, 3.79,  0.00], rx: 0.138, rz: 0.136 },
    { p: [-0.47, 3.66,  0.01], rx: 0.124, rz: 0.124 },
    { p: [-0.50, 3.55,  0.02], rx: 0.138, rz: 0.136 }, // wrinkle 1 ridge
    { p: [-0.51, 3.49, 0.025], rx: 0.112, rz: 0.112 }, // wrinkle 1 valley
    { p: [-0.53, 3.41,  0.03], rx: 0.136, rz: 0.134 }, // wrinkle 2 ridge (elbow)
    { p: [-0.535, 3.35, 0.06], rx: 0.110, rz: 0.110 }, // wrinkle 2 valley
    { p: [-0.535, 3.27, 0.10], rx: 0.130, rz: 0.128 }, // wrinkle 3 ridge
    { p: [-0.53, 3.21,  0.14], rx: 0.106, rz: 0.106 }, // wrinkle 3 valley
    { p: [-0.525, 3.14, 0.185], rx: 0.112, rz: 0.112 }, // sleeve cuff
    { p: [-0.52, 3.13,  0.19], rx: 0.060, rz: 0.060 }, // cuff inner step
    { p: [-0.52, 3.09,  0.21], rx: 0.052, rz: 0.052 }, // wrist into hand
  ];
  tube(leftArmPts, 12, i => (i === 3 || i === 5 || i === 7) ? brHi : (i === 4 || i === 6 || i === 8 || i === 9) ? brDk : br, { cap0: true, cap1: true });
  box3(-0.575, 3.035, 0.175, -0.465, 3.115, 0.255, br); // palm / back of fist
  for (let i = 0; i < 4; i++) {
    const fx = -0.578 + i * 0.029;
    box3(fx, 3.012, 0.232, fx + 0.030, 3.095, 0.268, i % 2 ? brHi : br); // 4 curled fingers
  }
  box3(-0.475, 3.030, 0.195, -0.442, 3.085, 0.248, brHi); // thumb wrapping inner side
  const stickPts = [
    { p: [-0.42, 1.92, 0.36], rx: 0.0225 },
    { p: [-0.453, 2.30, 0.313], rx: 0.0225 },
    { p: [-0.487, 2.69, 0.267], rx: 0.0225 },
    { p: [-0.52, 3.07, 0.22], rx: 0.023 },
    { p: [-0.52, 3.11, 0.19], rx: 0.023 },
    { p: [-0.52, 3.10, 0.14], rx: 0.022 }, // short curved grip handle behind hand
  ];
  tube(stickPts, 10, i => i >= 3 ? br : brDk, { cap0: true, cap1: true });
  const rightArmPts = [
    { p: [0.32, 3.85, -0.01], rx: 0.135, rz: 0.135 },
    { p: [0.41, 3.79, -0.015], rx: 0.136, rz: 0.134 },
    { p: [0.46, 3.63, -0.025], rx: 0.122, rz: 0.122 },
    { p: [0.49, 3.47, -0.035], rx: 0.132, rz: 0.130 }, // upper elbow wrinkle
    { p: [0.50, 3.38, -0.045], rx: 0.112, rz: 0.112 }, // elbow crease
    { p: [0.50, 3.30, -0.050], rx: 0.130, rz: 0.128 }, // elbow point
    { p: [0.44, 3.22, -0.140], rx: 0.116, rz: 0.116 }, // forearm curving behind
    { p: [0.32, 3.15, -0.230], rx: 0.105, rz: 0.105 },
    { p: [0.16, 3.12, -0.270], rx: 0.098, rz: 0.098 }, // cuff behind back
    { p: [0.13, 3.11, -0.275], rx: 0.055, rz: 0.055 },
    { p: [0.02, 3.10, -0.280], rx: 0.056, rz: 0.052 }, // hand resting behind back
  ];
  tube(rightArmPts, 12, i => (i === 3 || i === 5) ? brHi : (i === 4 || i >= 8) ? brDk : br, { cap0: true, cap1: true });
  const hYaw = -0.18, cH = Math.cos(hYaw), sH = Math.sin(hYaw);
  const H3 = p => [p[0] * cH + p[2] * sH, p[1], 0.01 - p[0] * sH + p[2] * cH];
  const headSpec = [
    [4.100, 0.042, 0.048,  0.052], // chin
    [4.128, 0.078, 0.095,  0.032], // lower jaw
    [4.165, 0.102, 0.125,  0.016], // jaw / lower lip
    [4.202, 0.114, 0.136,  0.010], // mouth / lower cheek
    [4.245, 0.123, 0.142,  0.005], // cheekbones
    [4.290, 0.123, 0.143,  0.000], // eye sockets
    [4.328, 0.125, 0.145,  0.004], // brow ridge (0.25 x 0.29)
    [4.372, 0.122, 0.142, -0.005], // forehead
    [4.415, 0.112, 0.132, -0.012], // upper cranium
    [4.442, 0.080, 0.096, -0.016], // top dome
    [4.458, 0.034, 0.040, -0.018], // crown under hair
  ];

  const faceMod = (a, y) => {
    let d = 0;
    d += 0.012 * Math.exp(-Math.pow((y - 4.130) / 0.028, 2)) * gauss(a, 0, 0.35); // chin
    d += 0.010 * Math.exp(-Math.pow((y - 4.248) / 0.038, 2)) * (gauss(a, 0.55, 0.30) + gauss(a, -0.55, 0.30)); // cheeks
    d -= 0.014 * Math.exp(-Math.pow((y - 4.292) / 0.026, 2)) * (gauss(a, 0.38, 0.24) + gauss(a, -0.38, 0.24)); // eye sockets
    d += 0.012 * Math.exp(-Math.pow((y - 4.328) / 0.024, 2)) * gauss(a, 0, 0.65); // brow ridge
    return d;
  };

  const HN = 20;
  const headRings = headSpec.map(([y, rx, rz, cz]) => Array.from({ length: HN }, (_, i) => {
    const a = i / HN * TAU, mod = faceMod(a, y);
    const ex = rx * Math.sin(a), ez = rz * Math.cos(a), rl = Math.hypot(ex, ez) || 1;
    return H3([ex + (ex / rl) * mod, y, cz + ez + (ez / rl) * mod]);
  }));
  loft(headRings, (r, i) => {
    const a = (i + 0.5) / HN * TAU, y = headSpec[r][0];
    if (y > 4.27 && y < 4.31 && (gauss(a, 0.38, 0.22) > 0.45 || gauss(a, -0.38, 0.22) > 0.45)) return brDk; // eye sockets
    if (y >= 4.32 && y <= 4.38 && Math.abs(angD(a, 0)) < 0.7) return brHi; // brow & forehead highlight
    if (r === 4 && Math.abs(angD(a, 0)) < 0.85) return brHi; // cheek highlight
    return br;
  }, { c: H3([0, 4.098, 0.048]), mat: brDk }, { c: H3([0, 4.460, -0.018]), mat: brDark }, 1);
  const skullAt = y => {
    if (y <= headSpec[0][0]) return headSpec[0];
    for (let i = 0; i + 1 < headSpec.length; i++) {
      const A = headSpec[i], B = headSpec[i + 1];
      if (y <= B[0]) {
        const t = (y - A[0]) / (B[0] - A[0]);
        return [y, lerp(A[1], B[1], t), lerp(A[2], B[2], t), lerp(A[3], B[3], t)];
      }
    }
    return headSpec[headSpec.length - 1];
  };
  const yHairBase = a => 4.310 + 0.088 * Math.cos(a) - 0.014 * Math.cos(2 * a) + 0.014 * gauss(a, -0.45, 0.32);
  const hairUs = [0, 0.22, 0.48, 0.74, 0.94];
  const hairRings = hairUs.map(u => Array.from({ length: HN }, (_, i) => {
    const a = i / HN * TAU;
    const y0 = yHairBase(a);
    const y = lerp(y0, 4.470, Math.sin(u * Math.PI * 0.5));
    const [, rx, rz, cz] = skullAt(Math.min(y, 4.458));
    const part = -0.008 * gauss(a, -0.45, 0.16) * Math.sin(u * Math.PI);
    const sweep = 0.005 * gauss(a, 0.35, 0.75) * Math.sin(u * Math.PI);
    const thick = (u === 0 ? 0.014 : 0.016) + part + sweep;
    const ex = rx * Math.sin(a), ez = rz * Math.cos(a), rl = Math.hypot(ex, ez) || 1;
    return H3([ex + (ex / rl) * thick, y, cz + ez + (ez / rl) * thick]);
  }));
  const hairRimIn = Array.from({ length: HN }, (_, i) => {
    const a = i / HN * TAU, y = yHairBase(a);
    const [, rx, rz, cz] = skullAt(y);
    return H3([rx * Math.sin(a) * 0.98, y, cz + rz * Math.cos(a) * 0.98]);
  });
  loft([hairRimIn, ...hairRings], brDark, null, { c: H3([0, 4.470, -0.018]), mat: brDark }, 1);
  {
    const nb = (x, y, z) => H3([x, y, z]);
    const tL = nb(-0.012, 4.320, 0.158), tR = nb(0.012, 4.320, 0.158);
    const bL = nb(-0.018, 4.240, 0.178), bR = nb(0.018, 4.240, 0.178);
    const btL = nb(-0.014, 4.320, 0.135), btR = nb(0.014, 4.320, 0.135);
    const bbL = nb(-0.020, 4.228, 0.140), bbR = nb(0.020, 4.228, 0.140);
    poly([bL, bR, tR, tL], brHi, 1);   // front nose bridge
    poly([bbL, bbR, bR, bL], brDk, 1); // nose underside
    poly([bbL, bL, tL, btL], br, 1);   // viewer's left side
    poly([bR, bbR, btR, tR], br, 1);   // viewer's right side
    poly([tL, tR, btR, btL], brHi, 1); // top bridge join
  }
  for (const s of [-1, 1]) {
    const ex0 = s < 0 ? -0.152 : 0.118, ex1 = s < 0 ? -0.118 : 0.152;
    box3(ex0, 4.230, -0.032, ex1, 4.322, 0.008, br, H3, 1);
    box3(s < 0 ? -0.148 : 0.122, 4.215, -0.022, s < 0 ? -0.122 : 0.148, 4.240, 0.004, brDk, H3, 1); // lobe
  }
  k.beam(P3(...H3([-0.034, 4.183, 0.139])), P3(...H3([0.0, 4.186, 0.148])), 0.012, 0.010, brInk, 1);
  k.beam(P3(...H3([0.0, 4.186, 0.148])), P3(...H3([0.034, 4.183, 0.139])), 0.012, 0.010, brInk, 1);
  const glassRing = (cx, cy, cz, R, r) => {
    const NU = 12, NV = 6, grid = [];
    for (let i = 0; i < NU; i++) {
      const u = i / NU * TAU, cu = Math.cos(u), su = Math.sin(u), ring = [];
      for (let j = 0; j < NV; j++) {
        const v = j / NV * TAU, rr = R + r * Math.sin(v);
        ring.push(H3([cx + rr * cu, cy + rr * su, cz + r * Math.cos(v)]));
      }
      grid.push(ring);
    }
    for (let i = 0; i < NU; i++) {
      const A = grid[i], B = grid[(i + 1) % NU];
      for (let j = 0; j < NV; j++) {
        const j2 = (j + 1) % NV;
        poly([A[j], A[j2], B[j2], B[j]], brInk, 1);
      }
    }
  };
  glassRing(-0.054, 4.292, 0.154, 0.045, 0.006); // viewer's left lens ring
  glassRing( 0.054, 4.292, 0.154, 0.045, 0.006); // viewer's right lens ring
  k.beam(P3(...H3([-0.013, 4.297, 0.158])), P3(...H3([0.0, 4.302, 0.167])), 0.012, 0.012, brInk, 1);
  k.beam(P3(...H3([0.0, 4.302, 0.167])), P3(...H3([0.013, 4.297, 0.158])), 0.012, 0.012, brInk, 1);
  k.beam(P3(...H3([-0.098, 4.296, 0.154])), P3(...H3([-0.128, 4.304, -0.008])), 0.010, 0.010, brInk, 1);
  k.beam(P3(...H3([ 0.098, 4.296, 0.154])), P3(...H3([ 0.128, 4.304, -0.008])), 0.010, 0.010, brInk, 1);
}
)(z, U, Q, 0); }
  }
}
