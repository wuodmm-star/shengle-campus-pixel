{
  // main entrance of the library (photos no. 8 and 11). Cameras of both photos and the satellite pictures solved together: data/li8/fit8.py, places read off with data/li8/bp.py. Lamps, bins: agy
  id: 'tuzheng', name: '图书馆正门',
  props: (u, v) => u > -172 && u < -38 && v > -109.5 && v < -69, trees: (u, v) => u > -174 && u < -36 && v > -109.5 && v < -69,
  unsure: [[-60, -70, 20, '东半边没拍到，照西半边对称做的'], [-150, -70.5, 3, '一层被台阶墙挡住了，是猜的'], [-150, -83, 1, '广场砖的大小是照台阶前那一片做的']],
  build(k) {
    const P = 4.45, UC = -105.15, V = -69.3, { sin, cos, PI, hypot, atan2, abs, max, min, floor } = Math, H = 27.5, R0 = 61.85, F = k.face([UC - R0, V], [UC + R0, V]), S = r => r + R0, rn = (s => () => (s = Math.imul(s ^ s >>> 15, 0x2c1b3c6d) + 0x9e3779b9 | 0, (s >>> 0) / 4294967296))(8);
    const brick = k.tile('#a3523f'), dark = k.tile('#77463b'), band = k.tile('#e0906f'), carve = '#6d3227', grey = k.plain('#aaa59c'), granite = k.plaster('#a65a4b'), deep = k.plain('#8f4335'), beige = k.stone('#d9c7a8'), coping = k.plain('#e9dcc4'), step = k.stone('#cdbda2'), black = k.metal('#2b2f33'), metal = k.metal('#5c6a69');
    const W = (r0, r1, y0, y1, m, holes = [], out = 0) => k.wall(F, y0, y1, m, holes.map(h => ({ ...h, s: S(h.s) })), { s0: S(r0), s1: S(r1), out }), B = (r0, r1, y0, y1, o1, m, o0 = 0) => k.bar(F, S(r0), S(r1), y0, y1, o1, m, o0);
    const glass = { bar: .08, depth: .18, frame: '#39434a', glass: [.36, .47, .54], side: '#5b352d', curtain: 0 }, PIT = -1.4;

    // ---------------------------------------------------------------- the front
    W(-R0, R0, 22.5, H, brick); B(-R0 - .04, R0 + .04, H - .9, H + .06, .05, brick, -.4); B(-12.2, 12.2, 22.3, 22.5, 0, dark, PIT);
    for (const sg of [-1, 1]) { const r = (a, b) => sg < 0 ? [a, b] : [-b, -a], M = (x, w = 0) => sg < 0 ? x : -x - w;
      // corner: narrow pier, glass strip, open loggia above it
      W(...r(-R0, -59.7), 0, 19.5, brick); W(...r(-R0, -61.1), 19.5, 22.5, brick); W(...r(-59.7, -54.4), 0, 19.5, brick, [{ s: M(-59.5, 4.9), y: 1.2, w: 4.9, h: 18, cols: 4, bars: 10, ...glass, glass: [.40, .56, .62] }]); B(...r(-59.8, -54.4), 19.35, 19.55, .12, k.plain('#7d8a8c'), -3);
      W(...r(-61.1, -54.4), 19.5, 22.5, dark, [], -3); for (const x of [-61.1, -54.45]) B(...r(x, x + .05), 19.5, 22.5, 0, dark, -3); B(...r(-61.1, -54.4), 22.35, 22.5, 0, dark, -3);
      for (const [a, b, y] of [[-61, -58.5, 26], [-59.8, -59.1, 24.55], [-60.4, -57.9, 22.95]]) B(...r(a, b), y - .05, y + .05, .012, k.plain('#3a1f1a'));
      // pier with light bands, wall with the pairs of square holes
      W(...r(-54.4, -48.4), 0, 22.5, brick); B(...r(-48.45, -48.4), 5.2, 22.4, 0, brick, -.5);
      const holes = []; for (const x of [-19.2, -17.9, -16.6, -15.3, -14]) for (const y of [21.75, 20.4, 17.25, 15.9, 12.7, 11.35, 8.18, 6.82, 3.7, 2.35]) holes.push({ s: M(x - .19, .38), y: y - .19, w: .38, h: .38, cols: 1, bars: 1, bar: .01, depth: .4, frame: '#2b1712', glass: [.10, .07, .07], side: '#5a2c22', curtain: 0 });
      W(...r(-21.35, -12.2), 0, 22.5, brick, holes); B(...r(-21.35, -21.3), 5.2, 22.4, 0, brick, -.5); B(...r(-12.25, -12.2), 0, 22.5, 0, brick, PIT);
      for (const y of [22.42, 18.35, 14.1, 9.8, 5.45]) { B(...r(-54.4, -48.4), y - .56, y, .05, band); B(...r(-21.3, -12.2), y - .56, y, .05, band); B(...r(-48.42, -48.38), y - .56, y, .05, band, -.45); B(...r(-12.24, -12.19), y - .56, y, .05, band, PIT); }
      // thirteen fins, carved at both ends, tall narrow windows between them
      const strips = []; for (let i = 0; i < 13; i++) { const x = -47.95 + i * 2.1; k.bar(F, S(r(x, x + 1.15)[0]), S(r(x, x + 1.15)[1]), 5.2, 22.12, 0, brick, -.46); for (const y of [21.1, 6.35]) k.text(F, S(r(x, x + 1.15)[0]) + .575, y, .9, '回回', { up: true, gap: 1.02, color: carve, font: '"SimHei",sans-serif', weight: 'bold', out: .02 }); if (i < 12) { strips.push({ s: M(x + 1.24, .78), y: 5.5, w: .78, h: 16.5, cols: 1, bars: 13, ...glass, bar: .06, depth: .12, glass: [.30, .36, .40] }); for (const y of [19.2, 14.8, 10.4]) if (rn() < .5) { const a = S(r(x + 1.24, x + 2.02)[0]) + .04; k.poly([F.P(a, y, -.1), F.P(a + .7, y, -.1), F.P(a + .7, y + .8, -.4), F.P(a, y + .8, -.4)].map(q => [q[0], -q[2], q[1]]), k.metal('#8fa3ad')); k.poly([F.P(a + .7, y, -.1), F.P(a, y, -.1), F.P(a, y + .8, -.4), F.P(a + .7, y + .8, -.4)].map(q => [q[0], -q[2], q[1]]), black); } } }
      W(...r(-48.4, -21.35), 5.2, 22.4, dark, strips, -.46); B(...r(-48.4, -21.35), 22.1, 22.5, 0, brick, -.5); B(...r(-48.4, -21.35), 5, 5.2, .06, brick, -.5);
      const low = []; for (let i = 0; i < 6; i++) low.push({ s: M(-46.9 + i * 4.3, 2.9), y: 1.3, w: 2.9, h: 2.7, cols: 3, bars: 1.4, ...glass }); W(...r(-48.4, -21.35), 0, 5.2, brick, low);
      B(...r(-R0 - .04, -12.2), 0, .95, .07, k.stone('#b9a89a'));
      // carved band high up
      k.text(F, S(r(-49.5, -21.1)[0]) + 14.2, 24.65, .86, '回'.repeat(33), { color: carve, font: '"SimHei",sans-serif', weight: 'bold', out: .02, gap: 1 }); for (const y of [25.12, 24.14]) B(...r(-49.5, -21.1), y, y + .06, .05, deep);
    }
    // university emblem
    { const D = (rr, o0, o1, m) => k.panel(F, Array.from({ length: 36 }, (_, i) => [S(0) + cos(i / 18 * PI) * rr, 24.72 + sin(i / 18 * PI) * rr]), o0, o1, m), at = (deg, rr, flip) => { const a = deg * PI / 180, x = S(0) + sin(a) * rr, y = 24.72 + cos(a) * rr, t = -a + (flip ? PI : 0), c = cos(t), s = sin(t); return { ...F, P: (p, q, o) => F.P(x + p * c - q * s, y + p * s + q * c, o) }; };
      D(1.64, 0, .12, k.plain('#66746f')); D(1.54, .12, .125, deep); D(1.08, .12, .2, k.plain('#66746f')); D(1.0, .2, .205, k.plain('#4b5857')); [...'内蒙古师范大学'].forEach((c, i) => k.text(at(-104 + i * 16, 1.31), 0, 0, .3, c, { color: '#5f6e6c', font: '"STKaiti","KaiTi",serif', out: .15 })); ['ᠥᠪᠥᠷ', 'ᠮᠣᠩᠭᠣᠯ', 'ᠤᠨ', 'ᠪᠠᠭᠰᠢ', 'ᠶᠢᠨ', 'ᠶᠡᠬᠡ'].forEach((w, i) => k.text(at(16 + i * 17, 1.31), 0, 0, .2, w, { color: '#5f6e6c', font: '"Mongolian Baiti",serif', whole: true, out: .15, gap: .3 / ([...w].length * .2) })); [...'INNER MONGOLIA NORMAL UNIVERSITY'].forEach((c, i) => c !== ' ' && k.text(at(180 + 58 - i * 3.75, 1.31, true), 0, 0, .17, c, { color: '#5f6e6c', font: 'Arial,sans-serif', out: .15 }));
      const Z = pts => pts.map(([x, y]) => [S(0) + x * .86, 24.72 + y * .86]), sg = k.plain('#a2503f'); const SIGN_TOP = Z([ [-.31, .65], [-.31, .78], [-.22, .91], [-.08, 1.02], [.08, 1.02], [.22, .92], [.31, .78], [.31, .60], [.23, .49], [.13, .44], [.04, .56], [.11, .65], [.11, .76], [.03, .83], [-.12, .83], [-.19, .76], [-.19, .65] ]); const SIGN_BRIDGE = Z([ [-.31, .65], [-.19, .65], [-.15, .61], [.02, .61], [.04, .56], [.13, .44], [-.14, .44], [-.25, .50], [-.31, .57] ]); const SIGN_MAIN = Z([ [-.14, .44], [.13, .44], [.13, .02], [.24, 0], [.30, -.06], [.30, -.16], [.24, -.21], [.06, -.22], [.06, -.32], [.24, -.33], [.38, -.40], [.44, -.52], [.40, -.66], [.28, -.76], [.22, -.84], [.12, -.95], [0, -1.03], [-.12, -.95], [-.24, -.84], [-.36, -.72], [-.41, -.62], [-.27, -.62], [-.22, -.71], [-.12, -.78], [0, -.83], [.11, -.76], [.18, -.64], [.16, -.53], [-.40, -.53], [-.38, -.43], [-.25, -.36], [-.14, -.34], [-.14, -.27], [-.28, -.27], [-.28, -.19], [-.14, -.19], [-.14, -.13], [-.28, -.13], [-.28, -.05], [-.14, -.05], [-.14, .01], [-.28, .01], [-.28, .09], [-.14, .09], [-.14, .15], [-.28, .15], [-.28, .23], [-.14, .23], [-.14, .29], [-.28, .29], [-.28, .37], [-.14, .37] ]); for (const p of [SIGN_TOP, SIGN_BRIDGE, SIGN_MAIN]) k.panel(F, p, .2, .26, sg); }

    // ---------------------------------------------------------------- middle: tall glass set back 1.4 m, doors below, canopy between front wall and glass
    const G = [{ s: -12, y: 10.9, w: 24, h: 11.3, cols: 20, bars: 9, ...glass, frame: '#6d7a80', glass: [.42, .60, .68] }, { s: -12, y: 4.5, w: 9.9, h: 3.5, cols: 7, bars: .72, ...glass }, { s: 2.7, y: 4.5, w: 9.3, h: 3.5, cols: 6, bars: .72, ...glass }, { s: -2, y: 4.5, w: 4.6, h: 3.5, cols: 3, bars: .72, ...glass }];
    W(-12.2, 12.2, 0, 22.4, dark, G, PIT); B(-12.2, 12.2, 8, 9.14, .06 + PIT, grey, PIT);
    B(-13.2, 13.2, 9.14, 10.8, 5.85, deep, 0); B(-12.2, 12.2, 9.14, 10.8, 0, deep, PIT); B(-13.1, 13.1, 9.1, 9.15, 5.85, k.plain('#c9c4ba'), PIT); B(-13.2, 13.2, 10.78, 10.84, 5.86, k.plaster('#d9d2c6'), -.0);
    const BX = Array.from({ length: 9 }, (_, i) => (i - 4) * 3.17), sq = (r, o, a, y, m, down) => { const q = [[r - a, o - a], [r + a, o - a], [r + a, o + a], [r - a, o + a]].map(([x, z]) => F.P(S(x), y, z)).map(q => [q[0], -q[2], q[1]]); k.poly(down ? q : q.reverse(), m); };
    for (let i = 0; i < 8; i++) { const r = BX[i] + 1.585; for (const o of [3.9, .85]) { sq(r, o, .56, 9.085, k.plain('#5d6a70'), 1); for (const [a, b, c, d] of [[-.6, .6, .54, .6], [-.6, .6, -.6, -.54], [-.6, -.54, -.6, .6], [.54, .6, -.6, .6]]) k.bar(F, S(r + a), S(r + b), 9.0, 9.1, o + d, k.plain('#dcd8cf'), o + c); } sq(r, 3.4, .6, 10.86, k.metal('#4d5c66')); for (const o of [5.2, 2.4, -.6]) { sq(r - .9, o, .07, 9.08, k.M.LAMP, 1); sq(r + .9, o, .07, 9.08, k.M.LAMP, 1); } }
    sq(12.68 + .55, 3.4, .01, 10.86, black);
    for (const r of BX) { const m = k.plain('#7a2f25'), e = k.plain('#a8503c'); B(r - .32, r + .32, 8.52, 9.12, 6.72, m, PIT + .1); for (const [a, b, c, d] of [[-.34, .34, 8.5, 8.58], [-.34, .34, 9.06, 9.12], [-.34, -.25, 8.5, 9.12], [.25, .34, 8.5, 9.12]]) B(r + a, r + b, c, d, 6.86, e, 6.6); B(r - .18, r + .18, 8.66, 8.98, 6.73, k.plain('#4a1c16'), 6.7); }
    // revolving door
    { const c = F.at(S(.3), PIT + .3), n = 12, q = i => { const a = PI + PI * i / n; return [c[0] + cos(a) * 1.75, c[1] + sin(a) * 1.75]; }; for (let i = 0; i < n; i++) { const E = k.face(q(i), q(i + 1)), open = i === 5 || i === 6; if (!open) k.wall(E, P, 7.3, black, [{ s: .03, y: P + .08, w: E.L - .06, h: 2.7, cols: 1, bars: .5, ...glass, bar: .03, depth: .05, glass: [.46, .58, .64] }]); else k.bar(E, 0, E.L, P, 7.3, -.9, k.plain('#20262b'), -.95); k.bar(E, -.02, E.L + .02, 7.3, 7.85, .08, k.plain('#3a4147'), -.3); if (!open) k.bar(E, 0, E.L, 5.5, 5.8, .015, k.plain('#c02a2e'), 0); }
      k.lid(Array.from({ length: n + 1 }, (_, i) => q(i)), 7.85, k.plain('#3a4045')); k.solid(c[0], c[1] - .4, 3.4, 2, P, 7.8); const E = k.face(q(1.4), q(2.6)); k.bar(E, .1, .5, 5.9, 7.1, .05, k.plain('#eef0ee'), .02); k.text(E, .3, 6.5, .26, '入馆扫码', { up: true, color: '#b5322d', out: .06 }); k.light(c[0], c[1] - 4, 8.4, 15); k.light(c[0] - 8, c[1] - 4, 8.4, 13); k.light(c[0] + 8, c[1] - 4, 8.4, 13); }

    // ---------------------------------------------------------------- the free red granite wall with the name (traced from the photo)
    const o0 = 5.85, o1 = 6.9; B(-19.1, 19.1, 9.02, 13.95, o1, granite, o0); for (const sg of [-1, 1]) { const a = sg < 0 ? -18 : 13.4; B(a, a + 4.6, 0, 9.02, o1, granite, o0); const p = F.at(S(a + 2.3), 6.38); k.solid(p[0], p[1], 4.6, 1.05, 0, 13.9); }
    const joint = k.plain('#8a4a3d'); for (const y of [10.05, 11.08, 12.11, 13.1]) B(-19.1, 19.1, y - .012, y + .012, o1 + .004, joint, o1); for (let j = 0; j < 5; j++) for (let x = -19.1 + (j % 2 ? .45 : .9); x < 19; x += .9 + (floor(x * 7 + j) % 3) * .02) B(x - .01, x + .01, 9.02 + j * 1.03, min(13.95, 10.05 + j * 1.03), o1 + .004, joint, o1);
    for (const [a, b, c, d] of [[-3.52,-3.48,12.68,12.72],[-3.6,-3.44,12.6,12.68],[6.96,7.24,12.64,12.68],[6.92,7.32,12.6,12.64],[-3.64,-3.4,12.56,12.6],[-3.16,-3.0,12.56,12.6],[6.92,7.36,12.56,12.6],[-3.64,-2.92,12.52,12.56],[0.28,0.72,12.52,12.56],[6.96,7.68,12.52,12.56],[-9.96,-9.84,12.48,12.52],[-9.04,-8.88,12.44,12.52],[-3.68,-2.92,12.48,12.52],[0.2,0.8,12.48,12.52],[6.2,6.32,12.44,12.52],[7.0,7.8,12.48,12.52],[-9.96,-9.72,12.44,12.48],[-3.68,-2.96,12.44,12.48],[0.12,0.24,12.44,12.48],[0.6,0.84,12.44,12.48],[7.0,7.84,12.44,12.48],[-9.96,-9.64,12.36,12.44],[-9.08,-8.84,12.36,12.44],[-3.68,-3.0,12.4,12.44],[0.04,0.16,12.4,12.44],[0.68,0.88,12.4,12.44],[2.88,3.04,12.36,12.44],[6.16,6.32,12.36,12.44],[6.84,7.32,12.4,12.44],[7.48,7.88,12.4,12.44],[-3.64,-3.04,12.36,12.4],[0.0,0.12,12.36,12.4],[0.72,0.88,12.36,12.4],[6.76,7.24,12.36,12.4],[7.44,7.92,12.36,12.4],[-9.92,-9.64,12.32,12.36],[-9.12,-8.84,12.32,12.36],[-6.64,-6.4,12.32,12.36],[-3.64,-3.08,12.32,12.36],[-0.08,0.04,12.32,12.36],[0.76,0.92,12.32,12.36],[2.84,3.04,12.2,12.36],[6.16,6.28,12.28,12.36],[6.72,7.08,12.32,12.36],[7.4,7.88,12.32,12.36],[-9.96,-9.64,12.24,12.32],[-9.28,-8.8,12.28,12.32],[-6.68,-6.36,12.28,12.32],[-3.6,-3.12,12.28,12.32],[-0.12,0.0,12.28,12.32],[0.8,0.92,12.0,12.32],[6.68,6.96,12.28,12.32],[7.4,7.6,12.28,12.32],[-9.32,-8.8,12.24,12.28],[-6.76,-6.36,12.24,12.28],[-3.52,-3.44,12.24,12.28],[-3.4,-3.12,12.24,12.28],[-0.16,-0.08,12.24,12.28],[6.12,6.28,12.24,12.28],[6.64,6.92,12.24,12.28],[7.36,7.48,12.24,12.28],[-9.92,-9.68,12.2,12.24],[-9.36,-8.84,12.2,12.24],[-6.8,-6.36,12.2,12.24],[-3.4,-3.16,12.2,12.24],[0.12,0.16,12.2,12.24],[6.12,6.24,12.2,12.24],[6.64,6.88,12.2,12.24],[-9.36,-8.88,12.16,12.2],[-6.84,-6.36,12.16,12.2],[-3.44,-3.2,12.16,12.2],[0.08,0.16,12.16,12.2],[2.84,3.36,12.16,12.2],[6.08,6.24,12.16,12.2],[6.4,6.84,12.16,12.2],[-9.56,-8.96,12.12,12.16],[-6.88,-6.68,12.12,12.16],[-6.64,-6.36,12.08,12.16],[-3.48,-3.24,12.12,12.16],[-0.36,-0.32,12.08,12.16],[0.08,0.24,12.12,12.16],[2.84,3.4,12.08,12.16],[6.08,6.84,12.12,12.16],[-9.64,-9.0,12.08,12.12],[-6.92,-6.72,12.08,12.12],[-3.52,-3.28,12.08,12.12],[0.04,0.4,12.04,12.12],[6.04,6.84,12.08,12.12],[-9.68,-9.04,12.04,12.08],[-6.96,-6.72,12.04,12.08],[-6.64,-6.4,12.04,12.08],[-3.56,-3.32,11.96,12.08],[-0.4,-0.32,12.0,12.08],[2.8,3.4,12.04,12.08],[6.04,6.28,12.04,12.08],[6.4,6.84,12.04,12.08],[7.2,7.36,12.04,12.08],[-9.68,-9.08,12.0,12.04],[-6.96,-6.76,12.0,12.04],[-6.68,-6.4,12.0,12.04],[0.0,0.4,12.0,12.04],[2.72,3.4,12.0,12.04],[3.8,3.92,12.0,12.04],[6.04,6.2,12.0,12.04],[6.36,6.6,12.0,12.04],[6.68,6.8,12.0,12.04],[7.04,7.08,12.0,12.04],[7.16,7.36,12.0,12.04],[-9.68,-9.4,11.96,12.0],[-9.32,-9.08,11.96,12.0],[-7.0,-6.4,11.92,12.0],[-0.4,-0.36,11.92,12.0],[0.0,0.36,11.96,12.0],[0.84,0.92,11.92,12.0],[2.64,3.36,11.96,12.0],[3.8,3.96,11.96,12.0],[6.0,6.16,11.92,12.0],[6.36,6.56,11.96,12.0],[7.0,7.36,11.96,12.0],[-9.68,-9.44,11.92,11.96],[-9.32,-9.12,11.92,11.96],[-3.56,-3.28,11.92,11.96],[0.0,0.12,11.92,11.96],[0.2,0.32,11.88,11.96],[2.64,3.32,11.92,11.96],[3.8,4.0,11.92,11.96],[6.32,6.48,11.92,11.96],[6.96,7.36,11.88,11.96],[-9.72,-9.48,11.8,11.92],[-9.36,-9.12,11.88,11.92],[-7.0,-6.44,11.88,11.92],[-3.52,-3.28,11.88,11.92],[0.84,0.88,11.68,11.92],[2.64,3.28,11.88,11.92],[3.8,4.04,11.88,11.92],[5.96,6.12,11.84,11.92],[6.28,6.44,11.88,11.92],[-9.4,-9.12,11.84,11.88],[-7.04,-6.44,11.8,11.88],[-3.52,-3.32,11.84,11.88],[0.16,0.32,11.84,11.88],[2.64,3.24,11.84,11.88],[3.8,4.0,11.84,11.88],[6.24,6.4,11.84,11.88],[6.96,7.12,11.84,11.88],[7.16,7.32,11.8,11.88],[-9.36,-9.12,11.8,11.84],[-3.52,-3.28,11.72,11.84],[0.12,0.6,11.8,11.84],[2.68,3.24,11.8,11.84],[3.84,4.0,11.8,11.84],[5.96,6.08,11.8,11.84],[6.2,6.36,11.8,11.84],[6.92,7.08,11.8,11.84],[-9.72,-9.44,11.76,11.8],[-9.4,-9.12,11.76,11.8],[-7.0,-6.44,11.76,11.8],[-0.48,-0.4,11.68,11.8],[0.08,0.6,11.76,11.8],[2.72,3.24,11.76,11.8],[3.36,3.56,11.76,11.8],[3.88,3.92,11.76,11.8],[5.92,6.08,11.72,11.8],[6.2,6.32,11.76,11.8],[6.92,7.32,11.72,11.8],[-9.72,-9.12,11.68,11.76],[-7.0,-6.48,11.72,11.76],[0.04,0.28,11.72,11.76],[0.32,0.36,11.72,11.76],[0.44,0.56,11.72,11.76],[2.76,3.64,11.72,11.76],[6.16,6.28,11.48,11.76],[-8.84,-8.8,11.68,11.72],[-7.0,-6.44,11.68,11.72],[-3.48,-3.28,11.68,11.72],[-0.12,0.2,11.68,11.72],[0.4,0.52,11.68,11.72],[2.76,3.68,11.64,11.72],[5.88,6.04,11.64,11.72],[6.92,7.28,11.68,11.72],[-9.68,-9.12,11.64,11.68],[-8.92,-8.68,11.64,11.68],[-6.92,-6.44,11.64,11.68],[-3.52,-3.28,11.64,11.68],[-0.52,-0.36,11.56,11.68],[-0.24,0.12,11.64,11.68],[0.32,0.48,11.64,11.68],[0.84,0.92,11.28,11.68],[6.92,7.08,11.64,11.68],[7.12,7.24,11.64,11.68],[-9.64,-9.08,11.6,11.64],[-9.04,-8.64,11.6,11.64],[-6.84,-6.76,11.6,11.64],[-6.72,-6.44,11.6,11.64],[-3.52,-3.32,11.6,11.64],[-0.12,0.08,11.6,11.64],[2.76,3.64,11.6,11.64],[5.84,6.0,11.6,11.64],[6.92,7.04,11.44,11.64],[-9.6,-8.64,11.56,11.6],[-6.68,-6.48,11.56,11.6],[-5.88,-5.8,11.56,11.6],[-3.48,-3.28,11.56,11.6],[-0.08,0.04,11.56,11.6],[2.72,3.64,11.52,11.6],[5.8,5.96,11.56,11.6],[-9.52,-8.68,11.52,11.56],[-6.72,-6.44,11.44,11.56],[-5.92,-5.8,11.48,11.56],[-3.44,-3.28,11.52,11.56],[-0.52,-0.4,11.52,11.56],[-0.2,-0.04,11.52,11.56],[5.76,5.92,11.48,11.56],[-9.36,-8.72,11.48,11.52],[-3.44,-3.24,11.48,11.52],[-0.52,-0.36,11.48,11.52],[-0.28,-0.08,11.48,11.52],[2.68,3.28,11.48,11.52],[3.36,3.64,11.48,11.52],[7.32,7.56,11.48,11.52],[-9.36,-9.04,11.44,11.48],[-8.96,-8.76,11.44,11.48],[-5.96,-5.8,11.44,11.48],[-3.48,-3.16,11.4,11.48],[-0.52,-0.16,11.44,11.48],[0.12,0.2,11.44,11.48],[2.64,3.16,11.4,11.48],[3.36,3.6,11.44,11.48],[5.72,5.88,11.4,11.48],[6.12,6.28,11.44,11.48],[7.2,7.64,11.44,11.48],[-9.4,-9.12,11.4,11.44],[-8.96,-8.8,11.4,11.44],[-6.68,-6.4,11.36,11.44],[-6.0,-5.84,11.4,11.44],[-0.52,-0.24,11.4,11.44],[0.08,0.24,11.36,11.44],[3.32,3.6,11.36,11.44],[6.12,6.24,11.32,11.44],[6.92,7.64,11.4,11.44],[-9.36,-9.12,11.28,11.4],[-9.0,-8.88,11.36,11.4],[-8.64,-8.6,11.36,11.4],[-6.04,-5.88,11.36,11.4],[-3.48,-3.2,11.36,11.4],[-0.52,-0.36,11.36,11.4],[2.6,3.16,11.36,11.4],[5.72,5.84,11.36,11.4],[6.92,7.6,11.36,11.4],[-8.72,-8.56,11.32,11.36],[-6.68,-6.36,11.32,11.36],[-6.08,-5.88,11.32,11.36],[-3.44,-3.2,11.32,11.36],[-0.56,-0.4,11.28,11.36],[0.08,0.28,11.32,11.36],[2.56,3.56,11.24,11.36],[5.72,5.8,11.32,11.36],[6.88,7.6,11.32,11.36],[-8.8,-8.56,11.28,11.32],[-6.68,-6.32,11.28,11.32],[-6.12,-5.92,11.28,11.32],[-3.48,-3.24,11.28,11.32],[0.2,0.28,11.24,11.32],[6.12,6.36,11.28,11.32],[6.88,7.24,11.28,11.32],[7.32,7.56,11.24,11.32],[-9.36,-9.08,11.24,11.28],[-8.84,-8.6,11.2,11.28],[-6.64,-6.24,11.24,11.28],[-6.2,-5.96,11.24,11.28],[-3.48,-3.28,11.24,11.28],[-0.56,-0.44,11.12,11.28],[0.84,0.96,11.04,11.28],[6.12,6.32,11.24,11.28],[6.88,7.08,11.24,11.28],[-9.36,-9.0,11.2,11.24],[-6.6,-5.96,11.2,11.24],[-3.52,-3.28,11.2,11.24],[0.2,0.32,11.2,11.24],[2.56,2.88,11.2,11.24],[2.92,3.52,11.2,11.24],[6.08,6.32,11.2,11.24],[6.88,7.04,11.04,11.24],[7.28,7.52,11.2,11.24],[-9.36,-8.96,11.16,11.2],[-8.92,-8.64,11.16,11.2],[-6.6,-6.0,11.16,11.2],[-3.56,-3.32,11.16,11.2],[0.24,0.32,11.16,11.2],[2.56,2.84,11.16,11.2],[2.92,3.12,11.12,11.2],[3.16,3.48,11.16,11.2],[6.08,6.28,11.12,11.2],[7.24,7.52,11.16,11.2],[-9.36,-8.68,11.12,11.16],[-6.56,-6.04,11.12,11.16],[-3.56,-3.36,11.12,11.16],[2.56,2.76,11.12,11.16],[3.2,3.44,11.12,11.16],[7.2,7.52,11.12,11.16],[-9.32,-8.72,11.08,11.12],[-6.52,-6.08,11.08,11.12],[-3.6,-3.36,11.08,11.12],[-0.52,-0.44,10.96,11.12],[2.56,2.72,11.08,11.12],[2.92,3.08,11.0,11.12],[3.28,3.36,11.08,11.12],[6.08,6.24,11.0,11.12],[7.12,7.56,11.08,11.12],[-9.32,-8.76,11.04,11.08],[-6.52,-6.12,11.04,11.08],[-3.64,-3.4,11.04,11.08],[0.24,0.56,11.04,11.08],[2.56,2.68,11.04,11.08],[7.08,7.56,11.04,11.08],[-9.28,-8.8,11.0,11.04],[-6.44,-6.2,11.0,11.04],[-3.68,-3.4,11.0,11.04],[0.04,0.68,11.0,11.04],[0.8,0.96,10.96,11.04],[6.88,7.52,11.0,11.04],[-9.24,-8.84,10.96,11.0],[-6.4,-6.28,10.96,11.0],[-3.72,-3.44,10.96,11.0],[-0.12,0.28,10.96,11.0],[0.32,0.76,10.96,11.0],[2.92,3.04,10.84,11.0],[6.12,6.24,10.96,11.0],[6.88,7.48,10.96,11.0],[-9.2,-8.92,10.92,10.96],[-3.76,-3.44,10.92,10.96],[-0.24,0.04,10.92,10.96],[0.6,0.96,10.92,10.96],[6.12,6.2,10.92,10.96],[6.88,7.04,10.8,10.96],[-9.08,-9.0,10.88,10.92],[-3.8,-3.48,10.88,10.92],[-0.32,-0.12,10.88,10.92],[0.64,0.92,10.84,10.92],[-3.88,-3.52,10.84,10.88],[-3.92,-3.52,10.8,10.84],[0.68,0.88,10.68,10.84],[-4.0,-3.56,10.76,10.8],[6.88,7.0,10.72,10.8],[-4.08,-3.56,10.72,10.76],[-4.16,-3.6,10.68,10.72],[6.92,6.96,10.68,10.72],[-4.24,-3.68,10.64,10.68],[0.72,0.88,10.64,10.68],[-4.24,-3.96,10.6,10.64],[-3.92,-3.88,10.6,10.64],[0.76,0.84,10.6,10.64]]) B(a + .52, b + .52, c, d, o1 + .13, k.plain('#5d6b6a'), o1);
    for (const [c, y] of [['赵', 11.55], ['樸', 10.65], ['初', 9.85]]) k.text(F, S(9.92), y, .8, c, { color: '#4d5a59', font: '"STXingkai","华文行楷","STKaiti","KaiTi",serif', out: o1 + .1 });

    // ---------------------------------------------------------------- three flights of steps, landings, stepped beige walls
    const flight = (w, oa, ya, ob, yb) => { const n = Math.round((ya - yb) / .15), h = (ya - yb) / n, run = (ob - oa) / n; for (let i = 1; i < n; i++) { B(-w, w, ya - (i + 1) * h, ya - i * h, oa + (i + .0) * run + run, step, oa); B(-w, w, ya - i * h - .035, ya - i * h, oa + (i + 1) * run + .03, coping, oa + (i + 1) * run - .02); } k.floor(F, S(-w), S(w), oa, ob, o => max(yb, ya - floor((o - oa) / run + 1) * h)); }, flat = (w, oa, ob, y) => { B(-w, w, max(0, y - 1.7), y, ob, step, oa); k.floor(F, S(-w), S(w), oa, ob, y); };
    B(-13.2, 13.2, 4.2, P, 3.2, step, 0); B(-12.2, 12.2, 4.2, P, 0, step, PIT); k.floor(F, S(-13), S(13), PIT + .1, 3.2, P); flight(12.9, 3.2, P, 6.6, 3); flat(12.9, 6.6, 8.7, 3); flight(12.9, 8.7, 3, 12.4, 1.35); flat(16.9, 11.6, 14.6, 1.35); flight(16.9, 14.6, 1.35, 18.4, 0);
    for (const sg of [-1, 1]) { const wall = (r, pts, door) => { const x = UC + sg * r, e = sg > 0, vs = pts.map(p => V - p[0]), lo = min(...vs), hi = max(...vs), E = e ? k.face([x, lo], [x, hi]) : k.face([x, hi], [x, lo]), X = o => e ? V - o - lo : hi - V + o, q = pts.map(([o, y]) => [X(o), y]); k.panel(E, [...q, [X(pts[pts.length - 1][0]), 0], [X(pts[0][0]), 0]], -.55, 0, beige);
        for (let i = 0; i + 1 < pts.length; i++) { const [a, b] = [pts[i], pts[i + 1]], m = x - sg * .275; k.beam([m, V - a[0], a[1] + .05], [m, V - b[0], b[1] + .05], .68, .12, coping); }
        for (let i = 0; i + 1 < pts.length; i++) { const a = pts[i], b = pts[i + 1], n = max(1, Math.round(abs(a[0] - b[0]))); for (let j = 0; j < n; j++) { const o = a[0] + (b[0] - a[0]) * (j + .5) / n, y = a[1] + (b[1] - a[1]) * (j + .5) / n; k.solid(x - sg * .275, V - o, .55, abs(a[0] - b[0]) / n + .05, 0, y); } }
        if (door) k.bar(E, X(door[1]), X(door[0]), 0, 2.55, .02, k.plain('#1c1a1c'), -.02); return E; };
      wall(17.45, [[18.5, .85], [18.05, .85], [14.6, 2.3], [11.5, 2.3]]); wall(13.45, [[12.4, 2.45], [8.75, 4.12], [6.6, 4.12], [3.1, 5.65], [0, 5.65]], e2(sg));
      { const a = sg < 0 ? -17.45 : 13.45; B(a, a + 4, 0, 2.3, 12.05, beige, 11.5); B(a - .05, a + 4.05, 2.28, 2.4, 12.12, coping, 11.43); const p = F.at(S(a + 2), 11.78); k.solid(p[0], p[1], 4, .55, 0, 2.3); }
      // black railing beside the wall
      const r = UC + sg * 15, top = o => o > 8.3 ? .95 + (11.4 - o) / 3.1 * .85 : 1.8; for (let o = .1; o < 11.4; o += .16) if (o < 5.7 || o > 7.05) k.box(r, V - o, .05, .035, top(o) - .05, .035, black, 0, 1); for (const [a, b] of [[.1, 5.8], [7, 8.3], [8.3, 11.4]]) { k.beam([r, V - a, top(a)], [r, V - b, top(b)], .06, .06, black); k.beam([r, V - a, .16], [r, V - b, .16], .04, .04, black); } k.solid(r, V - 5.7, .1, 11.4, 0, 1.6);
    }
    function e2(sg) { return [3.9, 1.6]; }

    // ---------------------------------------------------------------- forecourt: slabs, grey diamonds, stone balls, golden lamps, bins, pines
    k.ground([[-172, -92.6], [-38, -92.6], [-38, -69], [-172, -69]], 16); k.ground([[-120, -109.6], [-91.4, -109.6], [-91.4, -92], [-120, -92]], 16); for (const [u, v] of [[-158.5, -82], [-131, -82.5], [-81, -82.5], [-53.5, -82.5]]) k.ground([[u - 3, v], [u, v - 3], [u + 3, v], [u, v + 3]], 22);
    const pines = []; for (const [a, b, u0, sg] of [[-173, -118, -120.1, -1], [-95, -37, -91.4, 1]]) { const Z = (v0, v1, c) => k.ground([[a, v0], [b, v0], [b, v1], [a, v1]], c), kb = k.plain('#b9b4aa'); // photo no. 16: dark red path, strip of basket bricks with trees in small squares of grass, pine wood behind
      Z(-97.3, -92.4, 16); Z(-99.7, -97.3, 27); Z(-102.7, -99.8, 25); Z(-109.4, -102.8, 28); for (const v of [-97.25, -99.75, -102.75]) k.beam([a, v, .02], [b, v, .02], .13, .09, kb, 1);
      for (let i = 0, u = u0; u > a + 1 && u < b - 1; i++, u = u0 + sg * i * 4.75) { k.ground([[u - 1.15, -99.7], [u + 1.15, -99.7], [u + 1.15, -97.35], [u - 1.15, -97.35]], 1); pines.push([u + (rn() - .5) * .5, -99.1 + rn() * .35, 8.2 + rn() * 2.2]); pines.push([u + sg * 2.4 + (rn() - .5) * .7, -103.75 + (rn() - .5) * .4, 8 + rn() * 2.4]); if (rn() < .75) pines.push([u + sg * 2 + (rn() - .5), -107.7 + (rn() - .5) * 1.2, 7.6 + rn() * 2.4]); } }
    const L = // Five campus fixtures: golden torch lamp, twin-post Y lamp, three-bin litter station, lake pump hut with cabinet and sign, floating duck house.
({
  // 1. Golden monumental torch lamp (torch.jpg), 11.0 m high
  torch: (k, U, V) => {
    const gold = k.metal('#c98a1e'), goldL = k.metal('#dca437'), bulb = k.M.LAMP, TAU = Math.PI * 2;
    const lathe = (cx, cy, prof, n, mat) => {
      const P = (a, r, y) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r, y];
      for (let j = 0; j + 1 < prof.length; j++) {
        const [r0, y0] = prof[j], [r1, y1] = prof[j + 1];
        if (r0 < 1e-4 && r1 < 1e-4) continue;
        for (let i = 0; i < n; i++) {
          const a0 = i / n * TAU, a1 = (i + 1) / n * TAU;
          if (r0 < 1e-4) k.poly([P(a0, 0, y0), P(a1, r1, y1), P(a0, r1, y1)], mat, 1);
          else if (r1 < 1e-4) k.poly([P(a0, r0, y0), P(a1, r0, y0), P(a0, 0, y1)], mat, 1);
          else k.poly([P(a0, r0, y0), P(a1, r0, y0), P(a1, r1, y1), P(a0, r1, y1)], mat, 1);
        }
      }
    };
    const ptR = (a, r, y) => [U + Math.cos(a) * r, V + Math.sin(a) * r, y];

    // Square golden tapered foot (1.1 m at ground -> 0.5 m at y = 1.7) + cap plate
    const f0 = .55, f1 = .25;
    const c0 = [[U - f0, V - f0, 0], [U + f0, V - f0, 0], [U + f0, V + f0, 0], [U - f0, V + f0, 0]];
    const c1 = [[U - f1, V - f1, 1.7], [U + f1, V - f1, 1.7], [U + f1, V + f1, 1.7], [U - f1, V + f1, 1.7]];
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; k.poly([c0[i], c0[j], c1[j], c1[i]], gold); }
    k.poly(c1, gold);
    k.box(U, V, 1.7, .6, .1, .6, goldL, 0, 1);
    k.solid(U, V, 1.1, 1.1, 0, 1.8);

    // Round golden pole (r 0.17 -> 0.13 at y = 6.3) and upper tapered core up to the collar ring
    k.column(U, V, 1.78, 6.3, .17, gold, .13, 12);
    k.column(U, V, 6.3, 7.58, .13, gold, .17, 8);
    // Lower collar at y = 6.3 and holding ring at y = 7.5
    lathe(U, V, [[.12, 6.26], [.19, 6.26], [.19, 6.35], [.12, 6.35], [.12, 6.26]], 10, goldL);
    lathe(U, V, [[.23, 7.43], [.35, 7.43], [.35, 7.58], [.23, 7.58], [.23, 7.43]], 10, goldL);

    // Bundle of 12 leaning stalks from y = 6.3 to 7.6
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * TAU;
      k.beam(ptR(a, .145, 6.3), ptR(a, .3, 7.58), .045, .045, goldL);
    }

    // 8 short curved stalks ending in round milk-white balls (dia 0.42) on r = 0.95 at y = 8.2
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * TAU;
      k.beam(ptR(a, .24, 7.52), ptR(a, .62, 7.82), .045, .045, gold);
      k.beam(ptR(a, .62, 7.82), ptR(a, .92, 8.12), .04, .04, gold);
      k.ball(U + Math.cos(a) * .95, V + Math.sin(a) * .95, 8.2 - .21, .21, .42, bulb, 8, 5);
    }

    // 8 long curved golden leaves (1.4 m long, 0.35 m wide) arching out to r = 1.5 at y = 9.0
    const leafProf = [
      [.24, 7.55, .03, .03],
      [.45, 8.15, .09, .028],
      [.8, 8.65, .175, .024],
      [1.18, 8.93, .135, .02],
      [1.5, 9.0, .025, .016],
    ];
    for (let i = 0; i < 8; i++) {
      const a = (i + .5) / 8 * TAU, rx = Math.cos(a), ry = Math.sin(a), tx = -ry, ty = rx;
      const rings = leafProf.map(([r, y, hw, th]) => {
        const mk = (sn, st) => [U + rx * r + tx * st * hw, V + ry * r + ty * st * hw, y + sn * th];
        return [mk(1, 1), mk(1, -1), mk(-1, -1), mk(-1, 1)]; // [TL, TR, BR, BL]
      });
      for (let j = 0; j + 1 < rings.length; j++) {
        const A = rings[j], B = rings[j + 1];
        k.poly([A[1], B[1], B[0], A[0]], goldL, 1); // top
        k.poly([A[3], B[3], B[2], A[2]], gold, 1);  // bottom
        k.poly([A[2], B[2], B[1], A[1]], goldL, 1); // right edge
        k.poly([B[3], A[3], A[0], B[0]], goldL, 1); // left edge
      }
      const F0 = rings[0], F1 = rings[rings.length - 1];
      k.poly([F0[3], F0[2], F0[1], F0[0]], gold, 1);
      k.poly([F1[2], F1[3], F1[0], F1[1]], goldL, 1);
    }

    // 5 outer torches on r = 0.75: golden cup at y = 9.05 + pointed candle-flame bulb (0.36 wide, 0.8 high)
    const cupAt = (cx, cy, y0, sc = 1, n = 8) => lathe(cx, cy, [
      [0, y0 - .18], [.08 * sc, y0 - .14], [.17 * sc, y0], [.22 * sc, y0 + .14], [.16 * sc, y0 + .16], [0, y0 + .1],
    ], n, goldL);
    const flameAt = (cx, cy, y0, r, h, n = 8) => lathe(cx, cy, [
      [0, y0], [r * .68, y0 + h * .1], [r, y0 + h * .3], [r * .92, y0 + h * .55], [r * .55, y0 + h * .8], [0, y0 + h],
    ], n, bulb);
    for (let i = 0; i < 5; i++) {
      const a = i / 5 * TAU, cx = U + Math.cos(a) * .75, cy = V + Math.sin(a) * .75;
      k.beam(ptR(a, .18, 7.52), ptR(a, .52, 8.32), .045, .045, gold);
      k.beam(ptR(a, .52, 8.32), [cx, cy, 8.9], .045, .045, gold);
      cupAt(cx, cy, 9.05, 1, 8);
      flameAt(cx, cy, 9.08, .18, .8, 8);
    }

    // Central top torch: thin stem + cup + flame bulb from y = 10.1 to 11.0
    k.column(U, V, 7.5, 10.02, .08, gold, .055, 8);
    cupAt(U, V, 10.08, 1.05, 8);
    flameAt(U, V, 10.1, .19, .9, 10);
  },

  // 2. Modern twin-post Y street lamp (twin.jpg), dark blue-grey, 6.6 m high
  twin: (k, U, V, T = 0) => {
    const c = Math.cos(T), s = Math.sin(T);
    const p2 = (x, y) => [U + x * c - y * s, V + x * s + y * c];
    const p3 = (x, y, h) => [U + x * c - y * s, V + x * s + y * c, h];
    const mat = k.metal('#2f3a46');

    // Foot plate 0.5 x 0.5 x 0.06
    k.box(U, V, 0, .5, .06, .5, mat, T, 1);

    // Two flat parallel posts 0.09 x 0.16 m, 0.22 m apart, straight up to y = 5.2
    for (const sg of [-1, 1]) k.box(...p2(sg * .11, 0), .06, .09, 5.18, .16, mat, T, 1);

    // Small cross pieces every 1.2 m (4 open-ended quads each; ends sit inside the two posts)
    for (const y of [1.2, 2.4, 3.6, 4.8]) {
      const hx = .068, hy = .065, y0 = y - .03, y1 = y + .03;
      k.poly([p3(-hx, -hy, y0), p3(hx, -hy, y0), p3(hx, -hy, y1), p3(-hx, -hy, y1)], mat, 1);
      k.poly([p3(hx, hy, y0), p3(-hx, hy, y0), p3(-hx, hy, y1), p3(hx, hy, y1)], mat, 1);
      k.poly([p3(-hx, -hy, y1), p3(hx, -hy, y1), p3(hx, hy, y1), p3(-hx, hy, y1)], mat, 1);
      k.poly([p3(-hx, hy, y0), p3(hx, hy, y0), p3(hx, -hy, y0), p3(-hx, -hy, y0)], mat, 1);
    }

    // Y-arms: 35 degrees above horizon, 1.5 m long, two parallel bars each, level head + lamp strip
    const ang = 35 * Math.PI / 180, ca = Math.cos(ang), sa = Math.sin(ang);
    for (const sg of [-1, 1]) {
      const lx0 = sg * .11, lx1 = sg * (.11 + 1.5 * ca), ly0 = 5.2, ly1 = 5.2 + 1.5 * sa;
      // Lower bar of the arm (beam width w = 0.16 front-to-back, height h = 0.09 in Y-plane)
      k.beam(p3(lx0, 0, ly0), p3(lx1, 0, ly1), .16, .09, mat);
      // Upper parallel bar (0.22 m perpendicular above lower bar, joined cleanly across x = 0)
      k.beam(p3(-sg * .03 * ca, 0, 5.39 - .03 * sa), p3(sg * 1.54 * ca, 0, 5.39 + 1.54 * sa), .16, .09, mat);
      // Flat level lamp panel 0.7 m long, 0.3 wide, 0.06 thick
      const hx = sg * 1.55, py = 6.24;
      k.box(...p2(hx, 0), py, .7, .06, .3, mat, T, 1);
      // Glowing k.M.LAMP strip on underside (0.58 x 0.20 x 0.03, 5 visible faces)
      const x0 = hx - .29, x1 = hx + .29, d0 = -.1, d1 = .1, z0 = py - .03, z1 = py;
      k.poly([p3(x0, d1, z0), p3(x1, d1, z0), p3(x1, d0, z0), p3(x0, d0, z0)], k.M.LAMP, 1); // bottom
      k.poly([p3(x0, d0, z0), p3(x1, d0, z0), p3(x1, d0, z1), p3(x0, d0, z1)], k.M.LAMP, 1); // front
      k.poly([p3(x1, d1, z0), p3(x0, d1, z0), p3(x0, d1, z1), p3(x1, d1, z1)], k.M.LAMP, 1); // back
      k.poly([p3(x1, d0, z0), p3(x1, d1, z0), p3(x1, d1, z1), p3(x1, d0, z1)], k.M.LAMP, 1); // right
      k.poly([p3(x0, d1, z0), p3(x0, d0, z0), p3(x0, d0, z1), p3(x0, d1, z1)], k.M.LAMP, 1); // left
    }
  },

  // 3. Three-bin litter station (bottom right in torch.jpg)
  bins: (k, U, V, T = 0) => {
    const c = Math.cos(T), s = Math.sin(T);
    const p2 = (x, y) => [U + x * c - y * s, V + x * s + y * c];
    const blk = k.metal('#22262a'), lidM = k.metal('#2d3238'), wh = k.plain('#f2f3f0');

    // Black frame 1.75 m long, 0.55 deep, 1.25 high: base bar, 4 corner posts, thin flat roof bar
    k.box(U, V, 0, 1.75, .04, .55, blk, T, 1);
    for (const sx of [-.85, .85]) for (const sy of [-.25, .25]) {
      k.box(...p2(sx, sy), .04, .05, 1.17, .05, blk, T, 1);
    }
    k.box(U, V, 1.21, 1.75, .04, .55, blk, T, 1);

    // Three bins side by side (0.5 x 0.45 x 0.85 m) with dark lids and white labelled signs
    const F = k.face(p2(-.875, -.225), p2(.875, -.225));
    const specs = [
      [-.55, '#e0b23a', '可回收'],
      [0, '#1f5fb0', '其他'],
      [.55, '#a3263a', '有害'],
    ];
    for (const [bx, col, label] of specs) {
      k.box(...p2(bx, 0), .04, .5, .85, .45, k.plain(col), T);
      k.box(...p2(bx, 0), .89, .52, .05, .47, lidM, T, 1);
      const sx = bx + .875;
      k.bar(F, sx - .2, sx + .2, .54, .78, .03, wh, 0, 1);
      k.text(F, sx, .66, .09, label, { color: '#1f2328', out: .036 });
    }
  },

  // 4. Tiny white lake pump house + grey steel cabinet + yellow-green sign board (hut.jpg)
  hut: (k, U, V, T = 0) => {
    const c = Math.cos(T), s = Math.sin(T);
    const p2 = (x, y) => [U + x * c - y * s, V + x * s + y * c];
    const p3 = (x, y, h) => [U + x * c - y * s, V + x * s + y * c, h];
    const wh = k.plaster('#eceee9'), roofM = k.metal('#a52a35'), dark = k.plain('#1b1d20');

    // Pump house walls: 2.6 x 1.5 m, height 1.35 m, with 0.5 x 0.85 real front door opening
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

    // Dark interior recess behind the real door opening (5 inward-facing quads)
    const dx = .25, dy0 = -hd, dy1 = .4, dh = .85;
    k.poly([p3(-dx, dy1, .01), p3(dx, dy1, .01), p3(dx, dy1, dh), p3(-dx, dy1, dh)], dark);
    k.poly([p3(-dx, dy0, .01), p3(-dx, dy1, .01), p3(-dx, dy1, dh), p3(-dx, dy0, dh)], dark);
    k.poly([p3(dx, dy1, .01), p3(dx, dy0, .01), p3(dx, dy0, dh), p3(dx, dy1, dh)], dark);
    k.poly([p3(-dx, dy0, dh), p3(-dx, dy1, dh), p3(dx, dy1, dh), p3(dx, dy0, dh)], dark);
    k.poly([p3(-dx, dy0, .01), p3(dx, dy0, .01), p3(dx, dy1, .01), p3(-dx, dy1, .01)], dark);

    // Gable triangles on left and right ends up to ridge at y = 1.95
    const ridgeY = 1.95;
    k.poly([p3(hw, -hd, whH), p3(hw, hd, whH), p3(hw, 0, ridgeY)], wh);
    k.poly([p3(-hw, hd, whH), p3(-hw, -hd, whH), p3(-hw, 0, ridgeY)], wh);

    // Red metal gable roof (top + underside) with white eaves, ridge, and gable edges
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

    // Grey steel cabinet at local x = +1.9 (0.75 x 0.6 x 1.6 m) with yellow warning triangle
    const cab = k.metal('#8f9396'), cabTop = k.metal('#a6aaad'), yel = k.plain('#e6c229');
    k.box(...p2(1.9, 0), 0, .75, 1.56, .6, cab, T);
    k.box(...p2(1.9, 0), 1.56, .79, .05, .64, cabTop, T, 1);
    const cy = -.31;
    k.poly([p3(1.78, cy, 1.15), p3(2.02, cy, 1.15), p3(1.9, cy, 1.36)], dark, 1);
    k.poly([p3(1.82, cy - .005, 1.175), p3(1.98, cy - .005, 1.175), p3(1.9, cy - .005, 1.32)], yel, 1);
    k.poly([p3(1.81, cy, 1.07), p3(1.99, cy, 1.07), p3(1.99, cy, 1.13), p3(1.81, cy, 1.13)], yel, 1);

    // Yellow-green sign board at local x = +2.9 (1.2 x 0.75 m, top at 1.45 m) on two thin posts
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

  // 5. Floating duck house on a wooden raft (netbox.jpg)
  netbox: (k, U, V, T = 0) => {
    const c = Math.cos(T), s = Math.sin(T);
    const p2 = (x, y) => [U + x * c - y * s, V + x * s + y * c];
    const p3 = (x, y, h) => [U + x * c - y * s, V + x * s + y * c, h];
    const raftM = k.plain('#76674d'), wood = k.plain('#8a7a5c'), wallM = k.plain('#4d5a52'), dark = k.plain('#1b201e'), net = k.plain('#1f8f4a');

    // Wooden raft 2.9 x 1.8 m, 0.12 thick, top at y = 0.10 (y = 0 is water)
    k.box(U, V, -.02, 2.9, .12, 1.8, raftM, T, 1);

    // House walls: 2.4 x 1.3 m, 1.2 m high (y = 0.10 to 1.30), framed door hole 0.55 x 0.8 in middle of front
    const hw = 1.2, hd = .65, y0 = .1, y1 = 1.3;
    const Ff = k.face(p2(-hw, -hd), p2(hw, -hd));
    const Fb = k.face(p2(hw, hd), p2(-hw, hd));
    const Fr = k.face(p2(hw, -hd), p2(hw, hd));
    const Fl = k.face(p2(-hw, hd), p2(-hw, -hd));
    k.wall(Ff, y0, y1, wallM, [{ s: .925, y: .14, w: .55, h: .8, void: true }]);
    k.wall(Fb, y0, y1, wallM);
    k.wall(Fr, y0, y1, wallM);
    k.wall(Fl, y0, y1, wallM);

    // Wooden door frame around the 0.55 x 0.8 opening
    k.bar(Ff, .88, 1.52, .94, .985, .035, wood, 0, 1);
    k.bar(Ff, .88, 1.52, .1, .14, .035, wood, 0, 1);
    k.bar(Ff, .88, .925, .14, .94, .035, wood, 0, 1);
    k.bar(Ff, 1.475, 1.52, .14, .94, .035, wood, 0, 1);

    // Dark interior behind the doorway (5 inward-facing quads)
    const dx = .275, dy0 = -hd, dy1 = .35, d0 = .14, d1 = .94;
    k.poly([p3(-dx, dy1, d0), p3(dx, dy1, d0), p3(dx, dy1, d1), p3(-dx, dy1, d1)], dark);
    k.poly([p3(-dx, dy0, d0), p3(-dx, dy1, d0), p3(-dx, dy1, d1), p3(-dx, dy0, d1)], dark);
    k.poly([p3(dx, dy1, d0), p3(dx, dy0, d0), p3(dx, dy0, d1), p3(dx, dy1, d1)], dark);
    k.poly([p3(-dx, dy0, d1), p3(-dx, dy1, d1), p3(dx, dy1, d1), p3(dx, dy0, d1)], dark);
    k.poly([p3(-dx, dy0, d0), p3(dx, dy0, d0), p3(dx, dy1, d0), p3(-dx, dy1, d0)], dark);

    // Wooden corner posts
    for (const sx of [-1.18, 1.18]) for (const sy of [-.63, .63]) {
      k.box(...p2(sx, sy), y0, .08, 1.22, .08, wood, T, 1);
    }

    // Low pitched roof covered with bright green net overhanging 0.12 m with a slightly wavy border
    const rx = hw + .07, ry = hd + .07, ryTop = 1.48, eaveY = 1.3;
    k.poly([p3(-rx, -ry, eaveY), p3(rx, -ry, eaveY), p3(rx, 0, ryTop), p3(-rx, 0, ryTop)], net);
    k.poly([p3(rx, ry, eaveY), p3(-rx, ry, eaveY), p3(-rx, 0, ryTop), p3(rx, 0, ryTop)], net);
    k.poly([p3(rx, -ry, eaveY), p3(rx, ry, eaveY), p3(rx, 0, ryTop)], net);
    k.poly([p3(-rx, ry, eaveY), p3(-rx, -ry, eaveY), p3(-rx, 0, ryTop)], net);

    // Hanging green net skirt (flat vertical wavy quads on all 4 sides, outer + inner faces)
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
}), sized = (U, Q, s) => { const p = q => [U + (q[0] - U) * s, Q + (q[1] - Q) * s, (q[2] || 0) * s]; return { ...k, box: (u, v, y, w, h, d, m, a, c) => k.box(...p([u, v]).slice(0, 2), y * s, w * s, h * s, d * s, m, a, c), solid: () => {}, poly: (a, m) => k.poly(a.map(p), m), beam: (a, b, w, h, m) => k.beam(p(a), p(b), w * s, h * s, m), column: (u, v, y0, y1, r0, m, r1 = r0, n) => k.column(...p([u, v]).slice(0, 2), y0 * s, y1 * s, r0 * s, m, r1 * s, n), ball: (u, v, y, r, h, m, a, b) => k.ball(...p([u, v]).slice(0, 2), y * s, r * s, h * s, m, a, b), face: (a, b) => { const T = k.face(p(a).slice(0, 2), p(b).slice(0, 2)); return { ...T, P: (q, y, o = 0) => T.P(q * s, y * s, o * s) }; }, leaf: (a, b, c, n, m) => k.leaf(p(a), p(b), p(c), n, m) }; };
    for (const [u, v] of [[-119, -106.2], [-91.95, -107.3]]) { L.torch(sized(u, v, .79), u, v); k.solid(u, v, .9, .9, 0, 5); k.light(u, v + 1.2, 6.8, 24); }
    L.bins(k, -118.2, -103.6, PI / 2); L.bins(k, -92.75, -105, -PI / 2); for (const [u, v, T] of [[-121.9, -98.2, PI / 2], [-78, -98.4, PI / 2], [-150, -98.3, PI / 2], [-52, -98.4, PI / 2], [-121.2, -129, 0]]) { L.twin(sized(u, v, v < -120 ? .99 : .86), u, v, T); k.solid(u, v, .3, .3, 0, 4); k.light(u, v + .6, 4.9, 15); }
    const st = k.stone('#d6cfc2'); for (const u of [-93.15, -95.3, -97.35, -99.7, -102, -103.95, -106.05, -108.2, -110.3, -112.3, -114.35, -116.5]) { k.ball(u, -109.15, .1, .235, .47, st, 12, 7); k.column(u, -109.15, 0, .12, .2, st, .15, 10); k.solid(u, -109.15, .5, .5, 0, .55); } // photo no. 22
    for (const [u, v, h] of pines) if (u > -172 && u < -38) k.pine(u > -92.8 && u < -88 ? u + 1.7 : u, v, h, rn() * 6.28);
    for (const [u, v, r] of [[-121.2, -106.9, 1.3], [-124.8, -107.9, .9]]) k.bush(u, v, r, floor(rn() * 3), rn() * 6);
  }
}
