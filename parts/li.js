{
  // science building A and B, rebuilt from photo no. 25 (B's north side, the great steps: data/try/c25.py, s25*.py, m25.py), photo no. 8 (A, both east ends: data/try/a8.py) and both satellite pictures (plan, south sides)
  id: 'ligong', name: '理工楼 A 座、B 座和大台阶',
  walls: (u, v) => u > -390 && u < -262 && v > -256 && v < -140, roofs: (u, v) => u > -390 && u < -262 && v > -256 && v < -140, doors: (u, v) => u > -390 && u < -258 && v > -260 && v < -136, props: (u, v) => u > -376 && u < -238 && v > -236 && v < -142,
  trees: (u, v) => u > -384 && v > -244 && v < -138 && u < -258 - (v + 140) * -.42,
  unsure: [[-299.8, -188, 3, '平台西边的墙是猜的'], [-291, -163, 7.5, '平台通向 A 座的门是猜的'], [-287, -211.6, 7.5, '平台通向 B 座的门是猜的'], [-354, -188, 7, '西边低楼的窗户是猜的'], [-325, -230.8, 3, 'B 座南面一楼是猜的']],
  build(k) {
    const { PI } = Math, wallMat = k.tile('#93513f'), wallIn = k.tile('#a85a46'), darkGrey = k.tile('#5b5a5c'), roofMat = k.stone('#b9ae9c'), pave = k.stone('#cbbba0'), grey = k.tile('#8f9496'), metalGrey = k.metal('#7e8388'), stone = k.stone('#a3a5a4'), stoneD = k.stone('#7d807f'), stoneL = k.stone('#b7b9b7'), tread = k.plain('#eceeea'), riser = k.plain('#83888a'), wing = k.stone('#c5c2bc'), trim = k.plain('#9fa2a6'), cFrame = k.plain('#cfd9de'), white = k.plain('#f4f5f2'), emblemGreen = k.plain('#1b5b3c'), hv = k.metal('#8b9094'), pipe = k.plain('#c9c6bd'), dark = k.plain('#2c2f33'), joint = k.plain('#6d706f');
  const arc = (cx, cy, r, a0, a1, n = 16) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180;
      return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
    });

  // Simplified inner motif of the university emblem (centred at 0,0, radius ~0.52)
  const EMB_HEAD = [[-0.19, 0.44], [-0.15, 0.52], [0.02, 0.54], [0.16, 0.47], [0.20, 0.36], [0.16, 0.27], [-0.17, 0.28]];
  const EMB_BODY = [[-0.17, 0.25], [0.15, 0.23], [0.11, 0.05], [0.16, -0.05], [0.04, -0.08], [-0.15, -0.06], [-0.17, 0.08]];
  const EMB_BASE = [[-0.25, -0.15], [0.24, -0.15], [0.27, -0.28], [0.20, -0.44], [0.00, -0.50], [-0.21, -0.43], [-0.27, -0.28], [-0.14, -0.28], [-0.07, -0.37], [0.08, -0.37], [0.16, -0.27]];

  const drawEmblem = (F, cs, cy, R, o, detailed = true) => {
    // White backing disc
    k.panel(F, arc(cs, cy, R, 0, 360, detailed ? 28 : 20).slice(0, -1), o, o + 0.045, white);
    // Outer & inner dark green rings (split into two halves for clean earcut triangulation)
    const ring = (r1, r0, seg) => {
      for (const h of [0, 180]) {
        k.panel(F, [...arc(cs, cy, r1, h, h + 180, seg), ...arc(cs, cy, r0, h + 180, h, seg)], o + 0.045, o + 0.068, emblemGreen);
      }
    };
    ring(R * 0.94, R * 0.89, detailed ? 14 : 10);
    ring(R * 0.62, R * 0.57, detailed ? 12 : 9);
    // Central dark green emblem sign
    const sc = pts => pts.map(([x, y]) => [cs + x * R * 0.95, cy + y * R * 0.95]);
    for (const part of [EMB_HEAD, EMB_BODY, EMB_BASE]) {
      k.panel(F, sc(part), o + 0.045, o + 0.072, emblemGreen);
    }
    if (detailed) {
      // Ring of dark green letters around the white annulus
      const at = (deg, r, flip, add = 0) => {
        const a = deg * Math.PI / 180, cx = cs + Math.sin(a) * r, cz = cy + Math.cos(a) * r;
        const t = -a + (flip ? Math.PI : 0) + add, c = Math.cos(t), sn = Math.sin(t);
        return { ...F, P: (s, y, oo) => F.P(cx + s * c - y * sn, cz + s * sn + y * c, oo) };
      };
      const ink = { color: '#1b5b3c', out: o + 0.076, gap: 1.05, weight: 'bold' };
      [...'内蒙古师范大学'].forEach((ch, i) =>
        k.text(at([-112, -92, -72, -52, -33, -15, 3][i], R * 0.76), 0, 0, R * 0.16, ch, { ...ink, font: '"STKaiti","KaiTi",serif' })
      );
      ['ᠥᠪᠥᠷ', 'ᠮᠣᠩᠭᠣᠯ', 'ᠤᠨ', 'ᠪᠠᠭᠰᠢ', 'ᠶᠢᠨ', 'ᠶᠡᠬᠡ'].forEach((w, i) =>
        k.text(at([24, 42, 58, 74, 92, 110][i], R * 0.76, false, -Math.PI / 2), 0, 0, R * 0.13, w, { ...ink, font: '"Mongolian Baiti",serif', whole: true, gap: 0.28 / [...w].length * 2.4 })
      );
      // Bottom English arc suggested by compact dark green letter blocks
      for (let i = 0; i < 11; i++) {
        const deg = 138 + i * 8.4, a = deg * Math.PI / 180;
        const cx = cs + Math.sin(a) * R * 0.76, cz = cy + Math.cos(a) * R * 0.76;
        k.bar(F, cx - R * 0.025, cx + R * 0.025, cz - R * 0.035, cz + R * 0.035, o + 0.07, emblemGreen, o + 0.045);
      }
    } else {
      // Compact green letter ticks around the small emblem ring
      for (let i = 0; i < 16; i++) {
        const a = i / 16 * Math.PI * 2;
        const cx = cs + Math.cos(a) * R * 0.75, cz = cy + Math.sin(a) * R * 0.75;
        k.bar(F, cx - R * 0.045, cx + R * 0.045, cz - R * 0.045, cz + R * 0.045, o + 0.068, emblemGreen, o + 0.045);
      }
    }
  };

    // every storey is 4.134 m; window tops hang from the roof line
    const H = 4.134, SIDE = '#6b3a2a', G1 = { cols: 1, bars: 3, bar: .05, depth: .3, frame: '#343c44', glass: [.07, .1, .13], side: SIDE, curtain: .3 }, G2 = { cols: 2, bars: 3, bar: .055, depth: .53, frame: '#343c44', glass: [.06, .09, .12], side: SIDE, curtain: .3 }, GS = { cols: 2, bars: 3, bar: .07, depth: .45, frame: '#59636a', glass: [.72, .78, .8], side: SIDE, curtain: 0 }, GC = { cols: 1, bars: 1, bar: .05, depth: .06, frame: '#cfd9de', glass: [.5, .64, .72], side: '#b8c4ca', curtain: .04 }, GD = { cols: 1, bars: 1, bar: .05, depth: .06, frame: '#4b555c', glass: [.2, .27, .34], side: '#3b4349', curtain: .06 };
    const EDGE = [[1.331, 1.478, 2], [3.372, .64, 1], [4.374, 1.481, 2], [6.424, .631, 1]]; // one group of windows, counted from its western end
    const top = (T, r) => T - 5.34 - H * r;
    // a long side. F = face, W = length, west = +1 when s runs to the west. g = starts of the groups measured from the western corner
    const long = (F, T, n, g, { flip, cols = [], stairs = [], strips = [], skip = () => 0, s0 = 0, s1 = F.L, cut = [] }) => {
      const S = (a, w) => flip ? F.L - a - w : a, holes = [], put = (a, w, r, o, h = 2.347) => { const y = top(T, r) - h; if (y > .2 && !skip(a, y)) holes.push({ s: S(a, w), y, w, h, ...o }); };
      for (let r = 0; r < n; r++) { for (const a of g) for (const [e, w, t] of EDGE) put(a + e, w, r, t > 1 ? G2 : G1); for (const [a, w] of cols) put(a, w, r, G1); for (const a of stairs) put(a, 2.4, r, GS, 2.25); } for (const a of stairs) holes.push({ s: S(a, 2.4), y: top(T, -1) - 2.25, w: 2.4, h: 2.25, ...GS });
      return { holes, S };
    };
    const bands = (F, T, a = 0, b = F.L, skip) => { for (let y = T - 4.52, i = 0; y > 6; y -= 2 * H, i++) k.bar(F, a, b, y, y + .6, .03, darkGrey, 0, 0); };
    // the frame on top: wall with long openings, .45 m thick, dark coping
    const frame = (F, T, slots, a = 0, b = F.L) => { const D = .3; const seg = [...slots].sort((x, y) => x[0] - y[0]); k.bar(F, a, b, T - 1.6, T, 0, wallMat, -D, 0); k.bar(F, a, b, T - .78, T, .04, darkGrey, 0, 0); let c = a; for (const [x, y] of [...seg, [b, b]]) { if (x > c + .02) k.bar(F, c, x, T - 2.72, T - 1.6, 0, wallMat, -D, 0); c = Math.max(c, y); } k.bar(F, a, b, T - 4, T - 2.72, 0, wallMat, -D, 0); };
    // roof: deck, low walls across every 8.4 m, beams to the frame, stair rooms, machines
    const roof = (P, T, vs, vm, vn, lines, rooms, seed) => { k.lid(P, T - 3.6, roofMat); for (const [u, a, b] of lines) { k.box(u, (a + b) / 2, T - 3.6, .3, 1, b - a, pipe, 0, 0); k.box(u, vs + 1.2, T - 1.5, .35, .5, 2.4, wallIn, 0, 0); k.box(u, vn - 1.2, T - 1.5, .35, .5, 2.4, wallIn, 0, 0); } const u0 = Math.min(...P.map(p => p[0])), u1 = Math.max(...P.map(p => p[0])); k.box((u0 + u1) / 2, vm, T - 3.6, u1 - u0 - 8, .8, .3, pipe, 0, 0); for (const [a, b, c, d, h] of rooms) k.slab([[a, c], [b, c], [b, d], [a, d]], T - 3.6, T + h, wallMat, roofMat); let q = seed; const rn = () => (q = q * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 26; i++) { const u = u0 + 10 + rn() * (u1 - u0 - 20), v = i % 2 ? vm + 1.6 + rn() * 3.6 : vm - 1.8 - rn() * 3.4; k.box(u, v, T - 3.6, 1.2 + rn() * 1.4, .9 + rn() * .9, 1 + rn() * .5, i % 3 ? hv : pipe, 0, 0); } };
    const curtain = (F, a, b, y0, y1, o, st, fr, step = 1.35, sh = 2.067) => { const n = Math.max(1, Math.round((b - a) / step)), w = (b - a) / n, m = Math.round((y1 - y0) / sh), h = (y1 - y0) / m; k.wall(F, y0, y1, fr, k.grid({ s: a, step: w, n, ys: [...Array(m).keys()].map(i => y0 + i * h), w, h, ...st }), { s0: a, s1: b, out: o }); };
    k.height([[-390, -256], [-262, -256], [-262, -140], [-390, -140]], 0); k.height([[-370, -230], [-283, -230], [-283, -212], [-370, -212]], 47); k.height([[-373, -162], [-283, -162], [-283, -146], [-373, -146]], 55); k.height([[-359, -212], [-349, -212], [-349, -163], [-359, -163]], 14);
    const TER = 5.7, TW = -299.4, TE = -282.4;

    // ================= slab B
    { const T = 47, NV = -212, SV = -230.5, MV = -221.7, W0 = -365.7, W1 = -369.3, E0 = -282.4, N = k.face([E0, NV], [W0, NV]), g = [0, 8.4, 16.8, 33.48, 41.88, 50.28, 58.68], wingB = (a, y) => a > 4.6 && a < 17.6 && y < 14.3 || a > 65.2 && y < TER + .2;
      const { holes, S } = long(N, T, 10, g, { flip: 1, cols: [[76.6, .92], [80.64, .95]], stairs: [28.07], skip: wingB });
      const e0 = N.L - 74.28, e1 = N.L - 66.16; k.wall(N, 0, T - 4, wallMat, holes.filter(h => h.s < e0), { s0: 0, s1: e0 }); k.wall(N, 0, T - 4, wallMat, holes.filter(h => h.s > e0), { s0: e1 }); k.wall(N, T - 4.4, T - 4, wallMat, [], { s0: e0, s1: e1 }); k.wall(N, 0, TER, wallMat, [], { s0: e0, s1: e1 }); curtain(N, e0, e1, TER, T - 4.4, -.05, GC, cFrame, 1.35);
      k.wall(N, T - 4.0, T - 1.6, wallMat, [{ s: S(28.07, 2.4), y: T - 3.55, w: 2.4, h: 1.95, void: true }].slice(1), { s0: 0, s1: 0 });
      bands(N, T, 0, e0); bands(N, T, e1); for (const [a, w] of [[31.88, 1.34], [25.04, 1.45]]) k.bar(N, S(a, w), S(a, w) + w, 0, T - 5.36, .034, darkGrey, 0, 0);
      const sl = [[1.26, 7.96], [8.77, 16.4], [17.13, 24.8], [33.96, 41.46], [42.35, 49.8], [50.75, 58.2], [59.1, 66.5], [67.1, 74.4], [75.2, 81.6]].map(([a, b]) => [N.L - b, N.L - a]); frame(N, T, sl); { const s = S(28.07, 2.4), y = T - 3.55; k.bar(N, s, s + 2.4, y, y + 2.25, .012, k.plain('#59636a'), 0, 0); for (const i of [0, 1]) for (const j of [0, 1, 2]) k.bar(N, s + .1 + i * 1.13, s + 1.16 + i * 1.13, y + .08 + j * .72, y + .7 + j * .72, .02, k.glow ? k.plain('#c9d2d3') : white, .012, 1); }
      // south side
      const Q = k.face([W1, SV], [E0, SV]), gs = [21.2, 29.6, 38, 46.4, 54.8, 63.2, 71.6, 79.9].map(a => a), hs = long(Q, T, 10, gs, { skip: (a) => a > Q.L - 1.4 }).holes; k.wall(Q, 0, T - 4, wallMat, hs, { s0: 20.8 }); k.wall(Q, 0, T - 4, grey, [], { s0: 0, s1: 11.8 }); for (let y = 2.07; y < T - 4; y += 2.067) k.bar(Q, 0, 11.8, y, y + .05, .02, trim, 0, 1); for (let a = 1.31; a < 11.8; a += 1.31) k.bar(Q, a - .025, a + .025, 0, T - 4, .02, trim, 0, 1); curtain(Q, 11.8, 20.8, 4.4, 39.3, -.3, GD, dark, 1.3); k.wall(Q, 39.3, T - 4, wallMat, [], { s0: 11.8, s1: 20.8 }); curtain(Q, 11.8, 20.8, .3, 4.4, -.3, { ...GD, glass: [.34, .42, .47] }, dark, 1.5, 2.05); bands(Q, T, 20.8); frame(Q, T, [[.8, 7.4], ...[...Array(9).keys()].map(i => [9.2 + i * 8.4, 16.8 + i * 8.4])].map(([a, b]) => [a, Math.min(b, Q.L - 1.2)]));
      k.slab([[-358, -233.4], [-348.2, -233.4], [-348.2, SV], [-358, SV]], 4.1, 4.6, white, k.plain('#dfe3e4')); for (const u of [-357.2, -349]) k.column(u, -232.8, 0, 4.1, .2, metalGrey, .2, 12); k.ground([[-358, -238.5], [-348.2, -238.5], [-348.2, SV], [-358, SV]], 26); k.light(-353, -232, 3.8, 10);
      // west end (two steps)
      for (const [a, b] of [[[W0, NV], [W0, MV]], [[W1, MV], [W1, SV]]]) { const F = k.face(a, b), h = []; for (let r = 0; r < 10; r++) h.push({ s: F.L / 2 - .4, y: top(T, r) - 2.347, w: .8, h: 2.347, ...G1 }); k.wall(F, 0, T, wallMat, h); bands(F, T); k.bar(F, 0, F.L, T - .78, T, .04, darkGrey, 0, 0); } { const F = k.face([W0, MV], [W1, MV]); k.wall(F, 0, T, wallMat); k.wall(k.face([W1 + .3, SV + .3], [W1 + .3, MV - .3]), T - 3.6, T, wallMat); k.wall(k.face([W0 + .3, MV], [W0 + .3, NV - .5]), T - 3.6, T, wallMat); }
      // east end: the wall with the letters, then walls one in front of the other
      const E = k.face([E0, SV], [E0, NV]); k.wall(E, 0, T, wallMat); k.wall(k.face([E0 - .3, NV - .5], [E0 - .3, SV + .5]), T - 3.6, T, wallMat); bands(E, T); k.bar(E, 0, E.L, T - .78, T, .04, darkGrey, 0, 0); k.text(E, 15.9, 30, 2, 'B座', { color: '#f4f5f2', font: '"STSong","SimSun","Times New Roman",serif', weight: 'bold', out: .1, gap: 1.05 });
      const block = (u0, u1, v0, v1, h, m, tm = roofMat) => { k.slab([[u0, v0], [u1, v0], [u1, v1], [u0, v1]], 0, h, m, tm); k.solid((u0 + u1) / 2, (v0 + v1) / 2, u1 - u0, v1 - v0, 0, 3); }; block(E0, -279.5, -219.7, -217.4, 48.9, wallMat); block(E0, -280.4, SV, -219.7, 48.2, grey); block(-280, -277, -224.6, -218.8, 48.2, darkGrey); block(-280, -276.6, SV, -225.6, 48.2, wallMat); { const F = k.face([-276.6, SV], [-276.6, -225.6]); k.bar(F, 0, F.L, 0, 48.2, .25, darkGrey, 0, 0); } block(-278, -275.6, -225.6, -221.5, 1, cFrame);
      for (const [a, b] of [[[-275.6, -225.6], [-275.6, -221.5]], [[-275.6, -221.5], [-278, -221.5]], [[-278, -225.6], [-275.6, -225.6]]]) { const F = k.face(a, b); curtain(F, 0, F.L, 1, 49.4, 0, a[1] === b[1] ? GD : GC, cFrame, 1.36, 2.02); } k.lid([[-278, -225.6], [-275.6, -225.6], [-275.6, -221.5], [-278, -221.5]], 49.4, cFrame);
      roof([[W0, NV], [W0, MV], [W1, MV], [W1, SV], [E0, SV], [E0, NV]], T, SV, MV, NV, [...Array(9).keys()].map(i => [-357.6 + i * 8.32, SV + 2.2, NV - 2.2]), [[-340.6, -333, MV, NV - 1, .5], [-368.6, -361, SV + 1, MV - .5, .5]], 25);
    }
    // ================= slab A
    { const T = 55.27, NV = -145.5, SV = -162.7, MV = -154.4, W0 = -374.2, W1 = -370.5, E0 = -283.2, EN = -283.2, N = k.face([EN, NV], [W0, NV]), len = N.L, S = (a, w) => a, inW = e => len - e;
      // e = metres west of the eastern corner; groups start (seen from the east) at 8.6 + 8.4 k
      const g = [8.6, 17, 25.4, 33.8, 50.4, 58.8].map(e => len - e - 7.055 - 0), hs = long(N, T, 12, g, { flip: 1, cols: [[len - 2.4, .8], [len - 6.4, .8], [len - 69.3, .64]], stairs: [len - 46.1], skip: (a, y) => y < 6 && a > len - 52 && a < len - 40 }).holes;
      k.wall(N, 5, T - 4, wallMat, hs.filter(h => h.y > 5), { s0: 0, s1: 73 }); k.wall(N, 0, 5, wallMat, hs.filter(h => h.y < 5 && h.s < 40), { s0: 0, s1: 40.6 }); k.wall(N, 0, 5, wallMat, hs.filter(h => h.y < 5 && h.s > 50), { s0: 49.6, s1: 73 }); k.wall(N, 0, 5, wallMat, [{ s: 41, y: .45, w: 8.2, h: 3.6, cols: 6, bars: .78, bar: .08, depth: .3, frame: '#c4ccd0', glass: [.32, .44, .52], side: '#888e92', curtain: 0 }], { s0: 40.6, s1: 49.6 });
      k.wall(N, 0, 43.5, darkGrey, [...Array(9).keys()].map(r => ({ s: 74.2, y: top(T, r + 1) - 2.347, w: 1.48, h: 2.347, ...G2 })).filter(h => h.y + h.h < 43), { s0: 73, s1: 82, out: -.8 }); k.wall(k.face(N.at(73, 0), N.at(73, -.8)), 0, 43.5, wallMat); k.wall(k.face(N.at(82, -.8), N.at(82, 0)), 0, 43.5, wallMat); k.wall(N, 43.5, T - 4, wallMat, [], { s0: 73, s1: 82 }); k.wall(N, 0, T - 4, wallMat, [], { s0: 82 });
      { const a = 74.5, b = 81.3, P = [N.at(a, 0), N.at(b, 0), N.at(b, .9), N.at(a, .9)], F = k.face(N.at(a, .9), N.at(b, .9)); curtain(F, 0, F.L, 43.4, 50, 0, GC, cFrame, 1.36, 2.2); k.wall(k.face(N.at(a, 0), N.at(a, .9)), 43.4, 50, cFrame); k.wall(k.face(N.at(b, .9), N.at(b, 0)), 43.4, 50, cFrame); k.lid(P, 50, cFrame); k.lid(P, 43.4, cFrame, true); }
      bands(N, T, 0, 73); bands(N, T, 82); for (const a of [40.9, 47.8]) k.bar(N, a, a + 1.35, 5, T - 5.36, .034, darkGrey, 0, 0);
      frame(N, T, [[8.8, 16.4], [17.2, 24.8], [25.6, 33.2], [34, 41.6], [58.4, 66.2], [66.9, 71.6], [72.1, 82.9]]); { const s = 43.7, y = T - 3.55; k.bar(N, s, s + 2.4, y, y + 2.25, .012, k.plain('#59636a'), 0, 0); for (const i of [0, 1]) for (const j of [0, 1, 2]) k.bar(N, s + .1 + i * 1.13, s + 1.16 + i * 1.13, y + .08 + j * .72, y + .7 + j * .72, .02, k.plain('#c9d2d3'), .012, 1); }
      const kai = '"STKaiti","KaiTi","STXingkai",serif'; drawEmblem(N, 86.5, 49.8, 1.15, 0, false); ['理', '工', '楼'].forEach((w, i) => k.text(N, 86.5, 45.6 - i * 2.3, 1.9, w, { color: '#f4f5f2', font: kai, weight: 'bold', out: .08 }));
      { const P = [N.at(39.6, 0), N.at(50.6, 0), N.at(50.6, 4), N.at(39.6, 4)]; k.slab(P, 0, .45, stone, stone); k.deck(P, .45); k.stairs(N, 39.6, 50.6, .45, 3, .42, stone, { out: 4 }); k.slab(P, 4.35, 4.8, metalGrey, k.plain('#9ca3a8')); for (const d of [40.4, 49.8]) { const p = N.at(d, 3.4); k.column(p[0], p[1], .45, 4.35, .28, k.plain('#d5d7da'), .28, 14); } for (const d of [42.2, 45.1, 48]) { const p = N.at(d, 2.1); k.box(p[0], p[1], 4.31, .6, .04, .35, k.M.LAMP, N.yaw, 1); } k.light(...N.at(45.1, 2.4), 3.8, 12); }
      // south side: grey panels, brown wall with seven groups, big dark glass above the terrace
      const Q = k.face([W1, SV], [E0, SV]), a0 = 71, a1 = Q.L - .4, wingA = (a, y) => a > 9.6 && a < 23.2 && y < 14.4, hq = long(Q, T, 12, [14.1, 22.4, 30.8, 39.1, 47.4, 55.8, 64.2], { skip: wingA }).holes; k.wall(Q, 0, T - 4, wallMat, hq.filter(h => h.s + h.w < a0), { s0: 9.5, s1: a0 }); k.wall(Q, 0, T - 4, grey, [], { s0: 0, s1: 9.5 }); for (let y = 2.07; y < T - 4; y += 2.067) k.bar(Q, 0, 9.5, y, y + .05, .02, trim, 0, 1); for (let a = 1.36; a < 9.4; a += 1.36) k.bar(Q, a - .025, a + .025, 0, T - 4, .02, trim, 0, 1); k.wall(Q, 0, TER, wallMat, [], { s0: a0 }); k.wall(Q, 50.4, T - 4, wallMat, [], { s0: a0 }); curtain(Q, a0, a1, TER, 50.4, -.12, GD, dark, 1.38, 2.05); k.wall(Q, TER, 50.4, wallMat, [], { s0: a1 }); bands(Q, T, 9.5, a0); frame(Q, T, [...Array(10).keys()].map(i => [1.4 + i * 8.4, 9 + i * 8.4]).map(([a, b]) => [a, Math.min(b, Q.L - 1.2)]));
      { const P = [Q.at(a0 + .2, 0), Q.at(a0 + 8.4, 0), Q.at(a0 + 8.4, 2.2), Q.at(a0 + .2, 2.2)]; k.slab(P, TER + 2.7, TER + 3, white, white); k.light(...Q.at(a0 + 4.3, 1.4), TER + 2.4, 9); } k.bar(Q, 23.4, 69.6, 0, .32, 1.7, stoneL, 0, 0);
      for (const [a, b] of [[[W0, NV], [W0, MV]], [[W1, MV], [W1, SV]]]) { const F = k.face(a, b), h = []; for (let r = 0; r < 12; r++) h.push({ s: F.L / 2 - .4, y: top(T, r) - 2.347, w: .8, h: 2.347, ...G1 }); k.wall(F, 0, T, wallMat, h); bands(F, T); k.bar(F, 0, F.L, T - .78, T, .04, darkGrey, 0, 0); } { const F = k.face([W0, MV], [W1, MV]); k.wall(F, 0, T, wallMat); k.wall(k.face([W0 + .3, MV], [W0 + .3, NV - .5]), T - 3.6, T, wallMat); k.wall(k.face([W1 + .3, SV + .5], [W1 + .3, MV]), T - 3.6, T, wallMat); }
      // east end: glass strip, tower with the name
      const E = k.face([-281.4, SV], [-281.4, -158.7]); k.slab([[E0, SV], [-281.4, SV], [-281.4, -158.6], [E0, -158.6]], 0, T, wallMat, roofMat); curtain(E, 0, 4, 1.5, 52, .06, GC, cFrame, 1.33, 2.02); k.bar(E, 0, 4, 0, 1.5, .1, cFrame, 0, 0); k.bar(E, 0, 4, T - .78, T, .1, darkGrey, 0, 0);
      k.wall(k.face([E0, SV + .5], [E0, NV]), 0, T, wallMat); { const x0 = -281.4, x1 = -277.3, v0 = -158.7, v1 = -145.4; k.slab([[x0, v0], [x1, v0], [x1, v1], [x0, v1]], 0, 58.5, wallMat, roofMat); k.solid((x0 + x1) / 2, (v0 + v1) / 2, x1 - x0, v1 - v0, 0, 3); const F = k.face([x1, v0], [x1, v1]), FN = k.face([x1, v1], [x0, v1]), FS = k.face([x0, v0], [x1, v0]); for (const f of [F, FN, FS]) { k.bar(f, -.03, f.L + .03, 56.6, 58.5, .04, darkGrey, 0, 0); for (let y = 52.4; y > 6; y -= 2 * H) k.bar(f, 0, f.L, y - .18, y + .18, .03, darkGrey, 0, 0); } for (let r = -1; r < 12; r++) { const y = top(T, r) - 2.347; if (y > .3) { k.bar(FN, 1.5, 2.3, y, y + 2.35, .02, k.plain('#23282e'), 0, 0); } }
        const m = F.L / 2 + .5; drawEmblem(F, m, 50.2, 1.85, .02, true); [['理', 45.9], ['工', 43], ['楼', 40.1]].forEach(([w, y]) => k.text(F, m, y, 2.4, w, { color: '#f4f5f2', font: kai, weight: 'bold', out: .1 })); k.text(F, m, 36.9, 2.1, 'A座', { color: '#f4f5f2', font: '"STSong","SimSun","Times New Roman",serif', weight: 'bold', out: .1, gap: 1.05 }); const mn = 'ᠰᠢᠨᠵᠢᠯᠡᠬᠦ ᠤᠬᠠᠭᠠᠨ ᠤ ᠠᠰᠠᠷ', en = 'SCIENCE AND ENGINEERING BUILDING'; k.text(F, m - 1.95, 43, .9, mn, { color: '#f4f5f2', font: '"Mongolian Baiti",serif', weight: 'bold', out: .1, up: 'mn', whole: true, gap: 8 / (.9 * [...mn].length) }); k.text(F, m + 1.75, 43, .45, en, { color: '#f4f5f2', font: '"Arial",sans-serif', weight: 'bold', out: .1, up: 'mn', whole: true, gap: 8 / (.45 * [...en].length) }); }
      roof([[W0, NV], [W0, MV], [W1, MV], [W1, SV], [E0, SV], [E0, NV]], T, SV, MV, NV, [...Array(10).keys()].map(i => [-366 + i * 8.32, SV + 2.2, NV - 2.2]), [[-373.6, -366.6, MV, NV - 1, .5], [-341.6, -327.5, MV + 2, NV - 1, .5], [-291.2, -284, SV + 1, MV - .4, .5]], 8);
    }
    // ================= the great steps between the two: 15 + 15 + 8 steps, two landings, terrace at 5.7 m
    { const v0 = -211.98, v1 = -162.72, F = k.face([TW, v0], [TW, v1]), O = u => u - TW, R = .29, r = .15, st = []; let u = -279.65, y = 0; for (const [n, land] of [[15, 1.82], [15, 1.82], [8, 0]]) { for (let i = 0; i < n; i++) { y += r; st.push([u, y, i === n - 1 ? R + land - .0 : R]); u -= i === n - 1 ? land : R; } }
      const q = (s0, s1, y0, y1, o0, o1, m) => k.bar(F, s0, s1, y0, y1, o1, m, o0, 0), L = F.L;
      st.forEach(([a, h, d], i) => { const o = O(a), last = i === st.length - 1, back = last ? 0 : O(st[i + 1][0]) - .02; { const A = F.at(0, o + .02), B2 = F.at(L, o + .02), C = F.at(L, back), D = F.at(0, back); k.poly([[...A, h], [...B2, h], [...C, h], [...D, h]], tread); q(0, L, h - .075, h, o - .03, o + .02, tread); } k.bar(F, 0, L, h - r, h - .075, o - .01, riser, o - .05, 0); });
      for (const v of [v0, v1]) { const P = []; st.forEach(([a, h]) => { P.push([O(a) - .01, h - r], [O(a) - .01, h]); }); const G = v === v0 ? k.face([TW, v], [-279.6, v]) : k.face([-279.6, v], [TW, v]), X = v === v0 ? x => x : x => G.L - x; k.panel(G, [[X(0), 0], ...P.map(([x, h]) => [X(x), Math.max(0, h - .02)]), [X(0), TER - .02]], -.02, 0, stone); }
      const yAt = o => { let h = 0; for (const [a, H2] of st) if (o <= O(a)) h = H2; return h; }; k.floor(F, 0, L, 0, O(-279.65), yAt);
      const B = k.face([TW, v1], [TW, v0]); k.wall(B, 0, TER, wing, k.grid({ s: 6, step: 7.6, n: 6, ys: [1], w: 3, h: 2.2, cols: 3, bars: 2, bar: .06, depth: .2, frame: '#8d9599', glass: [.4, .48, .52], side: '#9ea2a6', curtain: 0 })); k.bar(B, 0, B.L, TER - .5, TER + .12, .12, trim, -.3, 0); for (let s = .3; s < B.L; s += 1.62) k.bar(B, s - .03, s + .03, TER, TER + 1.12, -.1, metalGrey, -.16, 1); k.bar(B, .1, B.L - .1, TER + 1.08, TER + 1.15, -.09, metalGrey, -.17, 1); for (const h of [.3, .55, .8]) k.bar(B, .1, B.L - .1, TER + h, TER + h + .03, -.115, metalGrey, -.145, 1); k.solid((TW + TE) / 2, v1 + .25, TE - TW + 1, .5, 0, 9); k.solid((TW + TE) / 2, v0 - .25, TE - TW + 1, .5, 0, 9); k.solid(TW + .2, (v0 + v1) / 2, .25, v1 - v0, TER, TER + 1.2);
    }
    // ================= low building on the west side of the yard, round hall
    { const H0 = 14, u0 = -359.5, u1 = -348.5, v0 = -212, v1 = -162.7, W = { w: 2.6, h: 2.6, cols: 2, bars: .75, bar: .055, depth: .16, frame: '#b4bcc2', glass: [.42, .5, .55], side: '#9ea2a6', curtain: .2 }; for (const [F, skip] of [[k.face([u1, v0], [u1, v1]), null], [k.face([u0, v1], [u0, v0]), [15, 33]]]) { k.wall(F, 0, H0 - .5, wing, k.grid({ s: 2.2, step: 4.2, n: 11, ys: [1.2, 5.4, 9.6], ...W, skip: skip ? i => 2.2 + i * 4.2 + 2.6 > skip[0] && 2.2 + i * 4.2 < skip[1] : undefined })); for (const y of [4.6, 8.8]) k.bar(F, 0, F.L, y, y + .3, .12, trim, 0, 0); k.bar(F, 0, F.L, H0 - .5, H0 + .3, .15, trim, -.3, 0); } k.lid([[u0, v0], [u1, v0], [u1, v1], [u0, v1]], H0 - .4, roofMat);
      const CU = -369, CV = -187.2, R = 8.2, P = arc(CU, CV, R, 0, 360, 22).slice(0, -1); P.forEach((p, i) => { const q = P[(i + 1) % P.length], F = k.face(p, q), m = (p[0] + q[0]) / 2; k.wall(F, 0, H0, wing, m > -362 ? [] : [1.2, 5.4, 9.6].map(y => ({ ...W, s: .22, y, w: F.L - .44, h: 2.8 }))); for (const y of [4.6, 8.8]) k.bar(F, -.02, F.L + .02, y, y + .3, .12, trim, 0, 0); k.bar(F, -.02, F.L + .02, H0 - .45, H0, .16, trim, 0, 0); }); k.box(-360.6, CV, 0, 2.6, H0 - .2, 11, wing); k.lid(P, H0, pave); k.solid(CU, CV, R * 1.5, R * 1.5, 0, 4); }
    // ================= ground
    { const g = (P, c) => k.ground(P, c), R = (a, b, c, d, m) => g([[a, b], [c, b], [c, d], [a, d]], m), rr = (a, b, c, d, r) => { const o = []; for (const [x, y, t] of [[c - r, d - r, 0], [a + r, d - r, 90], [a + r, b + r, 180], [c - r, b + r, 270]]) for (let i = 0; i <= 5; i++) { const w = (t + i * 18) * PI / 180; o.push([x + Math.cos(w) * r, y + Math.sin(w) * r]); } return o; }, line = (a, b) => k.beam([...a, .006], [...b, .006], .04, .02, k.plain('#8d908e'), 1);
      const er = v => -262 + (v + 140) * -.455; // western kerb of the campus road
      R(-388, -164.5, -300, -212, 26); R(-348.5, -169.2, -299.6, -164.2, 2); R(-344.5, -211.8, -339.6, -165, 2); R(-308, -211.8, -303.2, -165, 2); g(rr(-339.6, -206.5, -308, -169.6, 4.5), 26); for (const u of [-333.5, -327.3, -321, -314.8]) line([u, -206], [u, -170]); for (const v of [-175, -181.2, -187.4, -193.6, -199.8]) line([-339.3, v], [-308.3, v]);
      g([[-280.6, -206.4], [er(-206.4), -206.4], [er(-168), -168], [-280.6, -168]], 26); g([[-280.6, -163.2], [er(-163.2), -163.2], [er(-141), -141], [-276, -141], [-276, -145], [-280.6, -160]], 26); R(-282.4, -212, -279, -162.7, 26); g([[-280.6, -168], [er(-168), -168], [er(-163.2), -163.2], [-280.6, -163.2]], 2); g([[-268.4, -238], [-262.4, -238], [-262.4, -213], [er(-212.5), -212.5], [er(-206.4), -206.4], [-280.6, -206.4], [-275.4, -211.4], [-268.4, -211.4]], 2); R(-282.4, -211.9, -275.4, -206.4, 26); g(rr(-282, -237.6, -268.4, -211.4, 3), 26); R(-370, -237.6, -275, -230.5, 26); R(-385, -243.4, -262, -237.8, 2); R(-385, -248.4, -232, -243.6, 26); k.ground([[-386, -121.2], [-264, -121.2], [-264, -110.6], [-386, -110.6]], 2, [0, 1, 3, 11, 13, 14, 19, 28]); k.ground([[-384, -145.4], [-270, -145.4], [-262, -140], [-268, -121], [-384, -121]], 26, [0, 1, 3, 11, 13, 14, 19, 28]);
      for (let u = -274.4; u < -236; u += 6.2) { const v0 = -206.2, v1 = u < er(-168) ? -168.2 : -140 - (u + 262) / -.455 * -1; const vt = u < er(-168) ? -168.2 : -140 + (u + 262) / -.455; line([u, v0], [u, Math.max(v0 + .5, vt - .3)]); } for (const v of [-175.2, -181.4, -187.6, -193.8, -200]) line([-280.4, v], [er(v) - .3, v]); for (const v of [-145.2, -151.4, -157.6]) line([-275.8, v], [er(v) - .3, v]);
      const kerb = (P) => { for (let i = 0; i + 1 < P.length; i++) k.beam([...P[i], -.02], [...P[i + 1], -.02], .16, .22, stoneL, 1); }; kerb([[-279.4, -206.4], [er(-206.4), -206.4]]); kerb([[er(-206.4), -206.4], [er(-168), -168]]); kerb([[-280.4, -168], [er(-168), -168]]); kerb([[-280.4, -163.2], [er(-163.2), -163.2], [er(-141), -141]]); { const p = rr(-339.6, -206.5, -308, -169.6, 4.5); kerb([...p, p[0]]); }
      for (const [u, v, r] of [[-332, -172.4, 1.35], [-327, -171.4, 1.7], [-314.6, -172.2, 1.5]]) k.bush(u, v, r, 0, u); for (const u of [-336, -329.5, -323.6, -321, -318, -312]) k.bush(u, -173.2, .5, 1, u);
      for (const [u, v, h] of [[-263, -154, 7.2], [-265.4, -159.4, 6.4], [-261.8, -171, 6.6], [-254.6, -171, 7.4], [-269.6, -170.6, 5.6], [-262, -203, 7], [-254.5, -203, 6.4]]) k.tree(u, v, 2, h, Math.floor(-u) % 3, u); }
  }
}
