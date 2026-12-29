(() => { const old = (u, v) => u > 80 && u < 100.5 && v > 508 && v < 528 || u > -17 && u < 144 && v > 571 && v < 651, zone = (u, v) => u > -18 && u < 148 && v > 566 && v < 655 || u > 75.6 && u < 148.4 && v > 474 && v < 560.6 || u > 131 && u < 160 && v > 459 && v < 572; return {
  // white bell tower in front of the office building (photo no. 7, place told by the user). Model: agy/tower/tower.js; camera, size and place: data/try/c7.py
  id: 'zhonglou', name: '钟楼和党政办公楼',
  walls: old, roofs: old, doors: old,
  trees: (u, v) => zone(u, v), props: (u, v) => zone(u, v),
  unsure: [[89.4, 515.6, 2.4, '台阶朝哪边照片里看不到，按卫星图上的小路放在南面'], [80, 577, 6, '党政办公楼的大门和窗户是按卫星图做的，没有近照']],
  build(k) {
    let r = 5; const rnd = () => (r = r * 16807 % 2147483647) / 2147483647, floor = Math.floor;
    const R = (a, b, c, d, g) => k.ground([[a, b], [c, b], [c, d], [a, d]], g), U = 89.4, V = 522.3, S = 1.162;
    k.height([[80, 508], [100.5, 508], [100.5, 528], [80, 528]], 0); k.height([[-17, 571], [144, 571], [144, 651], [-17, 651]], 0);
    R(75.4, 503, 111, 560.4, 1); R(77, 475, 148, 500.6, 1); R(132, 461.4, 148, 475, 1); R(76, 500.6, 148, 503.2, 3);
    // car park and the road beside it (satellite pictures): the road is 6 m wide, kerbs at u 148 and 154
    R(111, 503.2, 148, 560.4, 1); R(111, 503.6, 116.6, 557.4, 5); R(116.6, 503.2, 123.2, 557.4, 3); R(123.2, 509, 134.4, 557.4, 5); R(134.4, 503.2, 141, 557.4, 3); R(141, 509, 146, 557.4, 5); R(121.6, 557.4, 122.8, 560.4, 3); R(135, 557.4, 136.2, 560.4, 3);
    R(148, 460, 154, 572, 2); R(154, 471, 157.6, 500.6, 1); R(157.6, 471, 159.6, 503, 3); R(154, 500.6, 160, 503, 3); R(154, 503, 157.6, 546, 1); R(157.6, 503, 159.2, 546, 3); R(154, 546, 160, 572, 3); R(154, 460, 172, 471, 3);
    const kerb = k.stone('#d8d8d4'); for (const [u, a, b] of [[148, 461.4, 560.4], [154, 471, 572]]) for (let v = a; v < b; v += 12) k.box(u, (v + Math.min(b, v + 12)) / 2, -.13, .15, .17, Math.min(12, b - v), kerb, 0);
    for (let v = 505; v < 545; v += 1.05) k.bush(147.1, v, .62, floor(v) % 3, v); for (const [a, b] of [[124, 134], [141.6, 146]]) for (let u = a; u < b; u += 1.15) for (const v of [505, 506.6]) k.bush(u, v + rnd() * .3, .7, floor(u) % 3, u);
    k.ground([[-10, -4.2], [-4.2, -10], [4.2, -10], [10, -4.2], [10, 4.2], [4.2, 10], [-4.2, 10], [-10, 4.2]].map(([x, y]) => [U + x, V + y]), 26); R(75, 521.4, 80, 523.2, 3); R(99, 521.4, 111, 523.2, 3); R(88.4, 502.4, 90.4, 513, 3);
    const band = (L, w, g) => { const p = k.curve(L, 1), A = [], B = []; p.forEach((q, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = -(b[1] - a[1]) / l * w, y = (b[0] - a[0]) / l * w; A.push([q[0] + x, q[1] + y]); B.unshift([q[0] - x, q[1] - y]); }); k.ground([...A, ...B], g); };
    band([[75, 553], [82, 549], [90, 545.4], [100, 545.6], [111, 547.4]], .95, 20); band([[75.5, 541.5], [80, 537.5], [83, 531.5]], .8, 20); band([[90, 545.4], [89.6, 538], [89.4, 532]], .8, 20);
    const hedge = L => { for (const [i, p] of k.curve(L, 1.15).entries()) k.bush(p[0], p[1], .62 + (i * 7 % 5) * .05, i % 3, i * 1.7); }; hedge([[77, 557.6], [83, 552.6], [91, 550], [100, 551.4], [105, 554.6], [110, 558.6]]); hedge([[78, 549], [84, 544.6], [87, 540]]);
    // the tower: 16 % larger than agy's drawing, ground floor lower
    const Y = y => (y <= 1 ? y * .53 : y <= 5.6 ? .53 + (y - 1) * 4.17 / 4.6 : y - .9) * S, P = q => [U + (q[0] - U) * S, V + (q[1] - V) * S, Y(q[2] || 0)], p2 = q => P(q).slice(0, 2);
    const z = { ...k, poly: (a, m, c) => k.poly(a.map(P), m, c), beam: (a, b, w, h, m, c) => k.beam(P(a), P(b), w * S, h * S, m, c), box: (u, v, y, w, h, d, m, a, c) => k.box(...p2([u, v]), Y(y), w * S, Y(y + h) - Y(y), d * S, m, a, c), solid: (u, v, w, d, a, b, t) => k.solid(...p2([u, v]), w * S, d * S, Y(a), Y(b), t), deck: (a, y, o) => k.deck(a.map(p2), Y(y), o), floor: (F, s0, s1, o0, o1, y) => k.floor(k.face(p2(F.at(s0, 0)), p2(F.at(s1, 0))), 0, (s1 - s0) * S, o0 * S, o1 * S, typeof y === 'function' ? o => Y(y(o / S)) : Y(y)) };
    ((k, U, V, T) => {
  const TAU = Math.PI * 2, D = Math.PI / 180;
  const cT = Math.cos(T), sT = Math.sin(T);
  const at = (x, z) => [U + x * cT - z * sT, V + x * sT + z * cT];
  const pt = (x, z, y) => { const p = at(x, z); return [p[0], p[1], y]; };
  const pol = (r, a) => [U + Math.cos(a + T) * r, V + Math.sin(a + T) * r];
  const pol3 = (r, a, y) => [U + Math.cos(a + T) * r, V + Math.sin(a + T) * r, y];

  // Daylight materials
  const WH = k.plain('#eceae4');
  const SH = k.plain('#dcd9d1');
  const ST = k.stone('#dcd9d1');
  const BRZ = k.plain('#4b4136');
  const BRZ2 = k.plain('#332b23');
  const RED = k.plain('#8c2824');
  const DRK = k.metal('#3a3836');
  const NDL = k.metal('#8c8982');

  // Lathe around local axis (cx, cz): prof = [[r, y], ...] bottom to top, outside visible
  const lathe = (cx, cz, prof, mat, n = 24, small = 0) => {
    const P = (r, a, y) => pt(cx + Math.cos(a) * r, cz + Math.sin(a) * r, y);
    for (let j = 0; j + 1 < prof.length; j++) {
      const [r0, y0] = prof[j], [r1, y1] = prof[j + 1];
      if (r0 < 1e-4 && r1 < 1e-4) continue;
      for (let i = 0; i < n; i++) {
        const a = i / n * TAU, b = (i + 1) / n * TAU;
        if (r0 < 1e-4) k.poly([P(0, 0, y0), P(r1, b, y1), P(r1, a, y1)], mat, small);
        else if (r1 < 1e-4) k.poly([P(r0, a, y0), P(r0, b, y0), P(0, 0, y1)], mat, small);
        else k.poly([P(r0, a, y0), P(r0, b, y0), P(r1, b, y1), P(r1, a, y1)], mat, small);
      }
    }
  };

  // Horizontal ring sector (down = true for ceiling undersides)
  const ringSec = (r0, r1, a0, a1, y, n, mat, down = false) => {
    for (let i = 0; i < n; i++) {
      const t0 = a0 + (a1 - a0) * i / n, t1 = a0 + (a1 - a0) * (i + 1) / n;
      if (r0 < 1e-4) {
        if (down) k.poly([pol3(0, 0, y), pol3(r1, t1, y), pol3(r1, t0, y)], mat);
        else k.poly([pol3(r1, t0, y), pol3(r1, t1, y), pol3(0, 0, y)], mat);
      } else if (down) {
        k.poly([pol3(r0, t0, y), pol3(r0, t1, y), pol3(r1, t1, y), pol3(r1, t0, y)], mat);
      } else {
        k.poly([pol3(r1, t0, y), pol3(r1, t1, y), pol3(r0, t1, y), pol3(r0, t0, y)], mat);
      }
    }
  };

  // Arc point list [u, v] for k.deck
  const arcPts = (r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => pol(r, a0 + (a1 - a0) * i / n));

  // ---------------------------------------------------------------- Base podium (y = 0 to 1.0) & front entrance steps
  lathe(0, 0, [
    [5.04, 0], [5.04, 0.22], [4.94, 0.26], [4.94, 0.88], [5.00, 1.00]
  ], WH, 24);
  ringSec(0, 5.00, 0, TAU, 1.00, 24, ST, false);
  k.deck(arcPts(4.75, 0, TAU, 24).slice(0, -1), 1.00);

  // Front entrance stairs centred at -90 deg (between front-left & front-right posts)
  {
    const F = k.face(at(-1.50, -4.45), at(1.50, -4.45));
    const fpt = (s, o, y) => { const p = F.at(s, o); return [p[0], p[1], y]; };
    const W = 3.00, oLand = 0.60, nStep = 5, run = 0.30, rise = 1.00 / nStep;
    // Top landing bridging round podium to first step
    k.poly([fpt(0, oLand, 1), fpt(W, oLand, 1), fpt(W, 0, 1), fpt(0, 0, 1)], ST);
    for (let i = 0; i < nStep; i++) {
      const o0 = oLand + i * run, o1 = o0 + run;
      const yTop = 1.00 - i * rise, yBot = yTop - rise;
      k.poly([fpt(0, o1, yTop), fpt(W, o1, yTop), fpt(W, o0, yTop), fpt(0, o0, yTop)], ST);
      k.poly([fpt(0, o1, yBot), fpt(W, o1, yBot), fpt(W, o1, yTop), fpt(0, o1, yTop)], SH);
    }
    k.floor(F, 0, W, 0, oLand + nStep * run, o => o < oLand ? 1.00 : Math.max(0, 1.00 - Math.floor((o - oLand) / run) * rise));
    // Two sloped white cheek walls flanking the steps
    const oA = -0.20, oB = oLand + nStep * run, yA = 1.65, yB = 0.45;
    for (const [s0, s1] of [[-0.22, 0], [W, W + 0.22]]) {
      k.poly([fpt(s0, oA, 0), fpt(s0, oB, 0), fpt(s0, oB, yB), fpt(s0, oA, yA)], WH);
      k.poly([fpt(s1, oB, 0), fpt(s1, oA, 0), fpt(s1, oA, yA), fpt(s1, oB, yB)], WH);
      k.poly([fpt(s0, oB, 0), fpt(s1, oB, 0), fpt(s1, oB, yB), fpt(s0, oB, yB)], WH);
      k.poly([fpt(s1, oA, 1), fpt(s0, oA, 1), fpt(s0, oA, yA), fpt(s1, oA, yA)], WH);
      k.poly([fpt(s0, oB, yB), fpt(s1, oB, yB), fpt(s1, oA, yA), fpt(s0, oA, yA)], SH);
      const mid = F.at((s0 + s1) / 2, (oA + oB) / 2);
      k.solid(mid[0], mid[1], s1 - s0, oB - oA, 0, yA, F.yaw);
    }
  }

  // ---------------------------------------------------------------- Upper floor moulded rings, slabs & ceilings
  const A_STAIR0 = 155 * D, A_STAIR1 = 295 * D;
  const A_OPEN0 = 185 * D, A_OPEN1 = 295 * D;
  const R_OPEN0 = 2.25, R_OPEN1 = 3.55;

  for (const yTop of [5.6, 9.9]) {
    const yBot = yTop - 1.1;
    // Outer moulded profile: soft quarter-round (4.95 -> 5.00 -> 4.66), narrow groove, straight band (4.75)
    lathe(0, 0, [
      [4.95, yBot], [5.00, yBot + 0.12], [4.92, yBot + 0.34], [4.80, yBot + 0.48], [4.66, yBot + 0.56]
    ], WH, 24);
    lathe(0, 0, [
      [4.66, yBot + 0.56], [4.66, yBot + 0.66]
    ], SH, 24);
    lathe(0, 0, [
      [4.66, yBot + 0.66], [4.76, yBot + 0.72], [4.75, yTop]
    ], WH, 24);

    // Floor slab (ring segments leaving stairwell opening) & flat white ceiling underside
    ringSec(0, R_OPEN0 + .1, 0, TAU, yTop - .012, 24, ST, false);
    ringSec(0, R_OPEN0 + .1, 0, TAU, yBot + .012, 24, SH, true);
    ringSec(R_OPEN1, 4.75, 0, TAU, yTop, 24, ST, false);
    ringSec(R_OPEN1, 4.95, 0, TAU, yBot, 24, SH, true);
    ringSec(R_OPEN0, R_OPEN1 + .1, A_OPEN1, A_OPEN0 + TAU, yTop - .006, 24, ST, false);
    ringSec(R_OPEN0, R_OPEN1 + .1, A_OPEN1, A_OPEN0 + TAU, yBot + .006, 24, SH, true);

    // Vertical lining walls around the stairwell opening
    const nL = 5;
    for (let i = 0; i < nL; i++) {
      const a0 = A_OPEN0 + (A_OPEN1 - A_OPEN0) * i / nL;
      const a1 = A_OPEN0 + (A_OPEN1 - A_OPEN0) * (i + 1) / nL;
      // Inner curved edge facing outward into opening (+r)
      k.poly([pol3(R_OPEN0, a0, yBot), pol3(R_OPEN0, a1, yBot), pol3(R_OPEN0, a1, yTop), pol3(R_OPEN0, a0, yTop)], WH);
      // Outer curved edge facing inward into opening (-r)
      k.poly([pol3(R_OPEN1, a1, yBot), pol3(R_OPEN1, a0, yBot), pol3(R_OPEN1, a0, yTop), pol3(R_OPEN1, a1, yTop)], WH);
    }
    // Radial end walls of opening (at A_OPEN0 facing +a, at A_OPEN1 facing -a)
    k.poly([pol3(R_OPEN1, A_OPEN0, yBot), pol3(R_OPEN0, A_OPEN0, yBot), pol3(R_OPEN0, A_OPEN0, yTop), pol3(R_OPEN1, A_OPEN0, yTop)], WH);
    k.poly([pol3(R_OPEN0, A_OPEN1, yBot), pol3(R_OPEN1, A_OPEN1, yBot), pol3(R_OPEN1, A_OPEN1, yTop), pol3(R_OPEN0, A_OPEN1, yTop)], WH);

    // Walkable decks for upper floor (excluding stairwell opening)
    k.deck(arcPts(R_OPEN0 + 0.03, 0, TAU, 16).slice(0, -1), yTop, true);
    k.deck([...arcPts(4.60, 0, Math.PI, 12), ...arcPts(R_OPEN1 - 0.03, Math.PI, 0, 12)], yTop, true);
    k.deck([...arcPts(4.60, Math.PI, TAU, 12), ...arcPts(R_OPEN1 - 0.03, TAU, Math.PI, 12)], yTop, true);
    k.deck([...arcPts(R_OPEN1 + 0.02, A_OPEN1, A_OPEN0 + TAU, 14), ...arcPts(R_OPEN0 - 0.02, A_OPEN0 + TAU, A_OPEN1, 14)], yTop, true);
  }

  // ---------------------------------------------------------------- 8 Round columns across all three storeys
  const COL_R = 3.85;
  const colAng = i => (i + 0.5) * TAU / 8;
  for (const [y0, y1] of [[1.0, 4.5], [5.6, 8.8], [9.9, 12.7]]) {
    for (let i = 0; i < 8; i++) {
      const a = colAng(i), cx = Math.cos(a) * COL_R, cz = Math.sin(a) * COL_R;
      lathe(cx, cz, [
        [0.29, y0], [0.22, y0 + 0.16], [0.22, y1 - 0.16], [0.29, y1]
      ], WH, 8);
      const p = at(cx, cz);
      k.solid(p[0], p[1], 0.48, 0.48, y0, y1, T);
    }
  }

  // ---------------------------------------------------------------- Balustrades (base low + two upper floors)
  const buildBalustrade = (yBase, h, openFront, nBal, turned) => {
    const R = 4.60, yCurb = yBase + 0.08, yRail0 = yBase + h - 0.09, yRail1 = yBase + h;
    // 8 small round posts every 45 deg
    for (let i = 0; i < 8; i++) {
      const a = colAng(i), cx = Math.cos(a) * R, cz = Math.sin(a) * R;
      lathe(cx, cz, [
        [0.085, yBase], [0.085, yRail1 + 0.03], [0, yRail1 + 0.08]
      ], WH, 5, 1);
    }
    // Bays between posts (bay 5 = 247.5..292.5 deg is the front entrance bay)
    for (let bay = 0; bay < 8; bay++) {
      if (openFront && bay === 5) continue;
      const a0 = colAng(bay), a1 = colAng(bay + 1);
      const nSeg = 3;
      // Bottom curb & top handrail segments
      for (let s = 0; s < nSeg; s++) {
        const t0 = a0 + (a1 - a0) * s / nSeg, t1 = a0 + (a1 - a0) * (s + 1) / nSeg;
        // Curb (outer, top, inner)
        k.poly([pol3(R + 0.07, t0, yBase), pol3(R + 0.07, t1, yBase), pol3(R + 0.07, t1, yCurb), pol3(R + 0.07, t0, yCurb)], WH, 1);
        k.poly([pol3(R + 0.07, t0, yCurb), pol3(R + 0.07, t1, yCurb), pol3(R - 0.07, t1, yCurb), pol3(R - 0.07, t0, yCurb)], WH, 1);
        k.poly([pol3(R - 0.07, t1, yBase), pol3(R - 0.07, t0, yBase), pol3(R - 0.07, t0, yCurb), pol3(R - 0.07, t1, yCurb)], WH, 1);
        // Handrail (outer, top, inner, underside)
        k.poly([pol3(R + 0.09, t0, yRail0), pol3(R + 0.09, t1, yRail0), pol3(R + 0.09, t1, yRail1), pol3(R + 0.09, t0, yRail1)], SH, 1);
        k.poly([pol3(R + 0.09, t0, yRail1), pol3(R + 0.09, t1, yRail1), pol3(R - 0.09, t1, yRail1), pol3(R - 0.09, t0, yRail1)], SH, 1);
        k.poly([pol3(R - 0.09, t1, yRail0), pol3(R - 0.09, t0, yRail0), pol3(R - 0.09, t0, yRail1), pol3(R - 0.09, t1, yRail1)], SH, 1);
        k.poly([pol3(R - 0.09, t0, yRail0), pol3(R - 0.09, t1, yRail0), pol3(R + 0.09, t1, yRail0), pol3(R + 0.09, t0, yRail0)], SH, 1);
      }
      // Slim turned balusters
      const pad = 0.032; // radians clearance from post centres
      const b0 = a0 + pad, b1 = a1 - pad;
      const yMid = yCurb + (yRail0 - yCurb) * 0.44;
      for (let j = 0; j < nBal; j++) {
        const a = b0 + (b1 - b0) * (j + 0.5) / nBal;
        const cx = Math.cos(a) * R, cz = Math.sin(a) * R;
        if (turned) {
          lathe(cx, cz, [[0.032, yCurb], [0.052, yMid], [0.030, yRail0]], WH, 3, 1);
        } else {
          lathe(cx, cz, [[0.044, yCurb], [0.032, yRail0]], WH, 3, 1);
        }
      }
      // Solid collision chords (2 per bay)
      for (let c = 0; c < 2; c++) {
        const ca = a0 + (a1 - a0) * (c + 0.5) / 2;
        const p = pol(R, ca);
        k.solid(p[0], p[1], 1.82, 0.22, openFront ? 0 : yBase, yRail1, ca + T + Math.PI / 2);
      }
    }
  };
  buildBalustrade(1.0, 0.70, true, 9, false);
  buildBalustrade(5.6, 0.95, false, 13, true);
  buildBalustrade(9.9, 0.95, false, 13, true);

  // ---------------------------------------------------------------- Roof: flat ceiling, eaves, double ring, dome, finial & needle
  ringSec(0, 5.10, 0, TAU, 12.70, 24, SH, true);
  // Big round eaves (underside y = 12.7, r = 5.15, soft quarter-round 1.0 m high) + set-back double ring
  lathe(0, 0, [
    [5.10, 12.70], [5.15, 12.85], [4.96, 13.34], [4.54, 13.70],
    [4.54, 13.86], [4.32, 13.90], [4.32, 14.08], [4.10, 14.15]
  ], WH, 24);
  // Smooth dome (r = 4.1, h = 3.7, y = 14.15 to 17.85)
  {
    const domeProf = [];
    const nLat = 6;
    for (let i = 0; i <= nLat; i++) {
      const phi = (i / nLat) * (Math.PI / 2);
      domeProf.push([4.10 * Math.cos(phi), 14.15 + 3.70 * Math.sin(phi)]);
    }
    lathe(0, 0, domeProf, WH, 24);
  }
  // Turned finial (h = 2.0 m: wide foot, bottle shape, small ball, y = 17.80 to 19.85)
  lathe(0, 0, [
    [0.62, 17.78], [0.56, 17.98], [0.36, 18.18], [0.18, 18.38],
    [0.17, 18.88], [0.28, 19.18], [0.22, 19.44],
    [0.13, 19.56], [0.18, 19.68], [0.04, 19.85]
  ], WH, 8, 1);
  // Thin needle (h = 1.8 m, y = 19.85 to 21.65)
  lathe(0, 0, [
    [0.075, 19.85], [0.035, 22.55], [0, 22.6]
  ], NDL, 5, 1);

  // ---------------------------------------------------------------- Two dark bronze bells on red wooden hangers
  const buildBell = (yBot, yCeil) => {
    const n = 12;
    const yRim = i => yBot + (i % 2 ? 0.06 : 0);
    // Scalloped flared lower edge (triangles for exact planarity)
    for (let i = 0; i < n; i++) {
      const a0 = i / n * TAU, a1 = (i + 1) / n * TAU;
      const p0 = pol3(0.52, a0, yRim(i)), p1 = pol3(0.52, a1, yRim(i + 1));
      const p2 = pol3(0.45, a1, yBot + 0.18), p3 = pol3(0.45, a0, yBot + 0.18);
      k.poly([p0, p1, p2], BRZ);
      k.poly([p0, p2, p3], BRZ);
      // Inner rim wall (dark bronze inside) & bottom cast rim thickness
      const q0 = pol3(0.46, a0, yRim(i)), q1 = pol3(0.46, a1, yRim(i + 1));
      const q2 = pol3(0.35, a1, yBot + 0.62), q3 = pol3(0.35, a0, yBot + 0.62);
      k.poly([q0, q1, p1], BRZ2);
      k.poly([q0, p1, p0], BRZ2);
      k.poly([q1, q0, q3], BRZ2);
      k.poly([q1, q3, q2], BRZ2);
      // Inner top cap
      k.poly([pol3(0, 0, yBot + 0.78), q2, q3], BRZ2);
    }
    // Outer bell body with raised waist band & domed shoulder (yBot + 0.18 to yBot + 1.06)
    lathe(0, 0, [
      [0.45, yBot + 0.18], [0.42, yBot + 0.48], [0.445, yBot + 0.56],
      [0.40, yBot + 0.64], [0.36, yBot + 0.94], [0, yBot + 1.06]
    ], BRZ, n);
    // Crown loop on top of bell (yBot + 1.02 to yBot + 1.30)
    k.beam(pt(-0.15, 0, yBot + 1.02), pt(-0.11, 0, yBot + 1.26), 0.06, 0.06, BRZ, 1);
    k.beam(pt(0.15, 0, yBot + 1.02), pt(0.11, 0, yBot + 1.26), 0.06, 0.06, BRZ, 1);
    k.beam(pt(-0.13, 0, yBot + 1.26), pt(0.13, 0, yBot + 1.26), 0.07, 0.07, BRZ, 1);
    // Red wooden hanger & ceiling beam
    const c = at(0, 0);
    k.box(c[0], c[1], yBot + 1.24, 0.14, yCeil - (yBot + 1.24), 0.14, RED, T, 1);
    k.box(c[0], c[1], yCeil - 0.24, 0.72, 0.24, 0.22, RED, T, 0);
  };
  buildBell(6.35, 8.80);
  buildBell(10.25, 12.70);

  // ---------------------------------------------------------------- Curved spiral stairs (left side, r = 2.3 to 3.5)
  const buildSpiralStair = (y0, y1) => {
    const rIn = 2.30, rOut = 3.50, cW = 0.06;
    const rInO = rIn - cW, rOutO = rOut + cW;
    const nStep = 18, nBody = 7, nRail = 6;
    const dA = A_STAIR1 - A_STAIR0, dY = y1 - y0;

    // Steps (treads & risers)
    for (let i = 0; i < nStep; i++) {
      const a0 = A_STAIR0 + dA * i / nStep, a1 = A_STAIR0 + dA * (i + 1) / nStep;
      const yb = y0 + dY * i / nStep, yt = y0 + dY * (i + 1) / nStep;
      // Riser facing -a (toward climber)
      k.poly([pol3(rIn, a0, yb), pol3(rOut, a0, yb), pol3(rOut, a0, yt), pol3(rIn, a0, yt)], SH);
      // Tread facing +y (up)
      k.poly([pol3(rOut, a0, yt), pol3(rOut, a1, yt), pol3(rIn, a1, yt), pol3(rIn, a0, yt)], ST); k.deck([pol(rOut, a0 - .01), pol(rOut, a1 + .01), pol(rIn, a1 + .01), pol(rIn, a0 - .01)], yt, true);
    }

    // Smooth curved white underside (soffit) & solid inner/outer stringer bands
    const yBotAt = t => Math.max(y0, y0 + dY * t - 0.34);
    const yTopAt = t => Math.min(y1 + 0.08, y0 + dY * t + 0.26);
    for (let j = 0; j < nBody; j++) {
      const t0 = j / nBody, t1 = (j + 1) / nBody;
      const a0 = A_STAIR0 + dA * t0, a1 = A_STAIR0 + dA * t1;
      const yb0 = yBotAt(t0), yb1 = yBotAt(t1), yt0 = yTopAt(t0), yt1 = yTopAt(t1);
      // Underside soffit (2 planar triangles facing downward)
      k.poly([pol3(rInO, a0, yb0), pol3(rInO, a1, yb1), pol3(rOutO, a1, yb1)], WH);
      k.poly([pol3(rInO, a0, yb0), pol3(rOutO, a1, yb1), pol3(rOutO, a0, yb0)], WH);
      // Outer stringer band (outer face +r, inner cheek -r, top cap +y)
      k.poly([pol3(rOutO, a0, yb0), pol3(rOutO, a1, yb1), pol3(rOutO, a1, yt1), pol3(rOutO, a0, yt0)], WH);
      k.poly([pol3(rOut, a1, yb1), pol3(rOut, a0, yb0), pol3(rOut, a0, yt0), pol3(rOut, a1, yt1)], WH);
      k.poly([pol3(rOutO, a0, yt0), pol3(rOutO, a1, yt1), pol3(rOut, a1, yt1)], SH);
      k.poly([pol3(rOutO, a0, yt0), pol3(rOut, a1, yt1), pol3(rOut, a0, yt0)], SH);
      // Inner stringer band (inner face -r, outer cheek +r, top cap +y)
      k.poly([pol3(rInO, a1, yb1), pol3(rInO, a0, yb0), pol3(rInO, a0, yt0), pol3(rInO, a1, yt1)], WH);
      k.poly([pol3(rIn, a0, yb0), pol3(rIn, a1, yb1), pol3(rIn, a1, yt1), pol3(rIn, a0, yt0)], WH);
      k.poly([pol3(rIn, a0, yt0), pol3(rIn, a1, yt1), pol3(rInO, a1, yt1)], SH);
      k.poly([pol3(rIn, a0, yt0), pol3(rInO, a1, yt1), pol3(rInO, a0, yt0)], SH);
    }
    // End caps of stringer curbs at bottom (facing -a) and top (facing +a)
    for (const [ra, rb] of [[rInO, rIn], [rOut, rOutO]]) {
      k.poly([pol3(ra, A_STAIR0, yBotAt(0)), pol3(rb, A_STAIR0, yBotAt(0)), pol3(rb, A_STAIR0, yTopAt(0)), pol3(ra, A_STAIR0, yTopAt(0))], WH);
      k.poly([pol3(rb, A_STAIR1, yBotAt(1)), pol3(ra, A_STAIR1, yBotAt(1)), pol3(ra, A_STAIR1, yTopAt(1)), pol3(rb, A_STAIR1, yTopAt(1))], WH);
    }

    // Sloping dark handrails & slim dark vertical bars along both inner & outer edges
    for (const [rR, nBar] of [[rOut + cW / 2, 9], [rIn - cW / 2, 7]]) {
      const rw = 0.032, rh = 0.048;
      for (let j = 0; j < nRail; j++) {
        const t0 = j / nRail, t1 = (j + 1) / nRail;
        const a0 = A_STAIR0 + dA * t0, a1 = A_STAIR0 + dA * t1;
        const hr0 = yTopAt(t0) + 0.78, hr1 = yTopAt(t1) + 0.78;
        k.poly([pol3(rR + rw, a0, hr0 - rh), pol3(rR + rw, a1, hr1 - rh), pol3(rR + rw, a1, hr1), pol3(rR + rw, a0, hr0)], DRK, 1);
        k.poly([pol3(rR - rw, a1, hr1 - rh), pol3(rR - rw, a0, hr0 - rh), pol3(rR - rw, a0, hr0), pol3(rR - rw, a1, hr1)], DRK, 1);
        k.poly([pol3(rR + rw, a0, hr0), pol3(rR + rw, a1, hr1), pol3(rR - rw, a1, hr1)], DRK, 1);
        k.poly([pol3(rR + rw, a0, hr0), pol3(rR - rw, a1, hr1), pol3(rR - rw, a0, hr0)], DRK, 1);
        k.poly([pol3(rR - rw, a0, hr0 - rh), pol3(rR - rw, a1, hr1 - rh), pol3(rR + rw, a1, hr1 - rh)], DRK, 1);
        k.poly([pol3(rR - rw, a0, hr0 - rh), pol3(rR + rw, a1, hr1 - rh), pol3(rR + rw, a0, hr0 - rh)], DRK, 1);
      }
      for (let b = 0; b < nBar; b++) {
        const t = (b + 0.5) / nBar, a = A_STAIR0 + dA * t;
        const yb = yTopAt(t), yt = yb + 0.76;
        lathe(Math.cos(a) * rR, Math.sin(a) * rR, [[0.018, yb], [0.018, yt]], DRK, 3, 1);
      }
    }
  };
  buildSpiralStair(1.0, 5.6);
  buildSpiralStair(5.6, 9.9);

  // Guardrails around stairwell opening on top floor (y = 9.9) & radial end on middle floor (y = 5.6)
  {
    const y = 9.9, h = 0.92;
    const nG = 3;
    for (const rG of [R_OPEN0 - 0.02, R_OPEN1 + 0.02]) {
      for (let i = 0; i < nG; i++) {
        const a0 = A_OPEN0 + (A_OPEN1 - A_OPEN0) * i / nG;
        const a1 = A_OPEN0 + (A_OPEN1 - A_OPEN0) * (i + 1) / nG;
        k.beam(pol3(rG, a0, y + h), pol3(rG, a1, y + h), 0.055, 0.05, DRK, 1);
        const am = (a0 + a1) / 2, p = pol(rG, am);
        k.solid(p[0], p[1], rG * (a1 - a0), 0.14, y, y + h, am + T + Math.PI / 2);
      }
      for (let i = 0; i <= nG; i++) {
        const a = A_OPEN0 + (A_OPEN1 - A_OPEN0) * i / nG;
        lathe(Math.cos(a) * rG, Math.sin(a) * rG, [[0.020, y], [0.020, y + h]], DRK, 3, 1);
      }
    }
    // Radial guard bar at A_OPEN0 on both upper floors
    for (const yf of [5.6, 9.9]) {
      k.beam(pol3(R_OPEN0 - 0.02, A_OPEN0, yf + h), pol3(R_OPEN1 + 0.02, A_OPEN0, yf + h), 0.055, 0.05, DRK, 1);
      for (const rP of [2.65, 3.15]) {
        lathe(Math.cos(A_OPEN0) * rP, Math.sin(A_OPEN0) * rP, [[0.020, yf], [0.020, yf + h]], DRK, 3, 1);
      }
      const pm = pol((R_OPEN0 + R_OPEN1) / 2, A_OPEN0);
      k.solid(pm[0], pm[1], R_OPEN1 - R_OPEN0, 0.14, yf, yf + h, A_OPEN0 + T);
    }
  }
})(z, U, V, 0);
    // office building behind the tower: agy/office/office.js after the satellite pictures and the photo; the old one stood 13 m too far south
    R(-18, 571, 144, 657, 3); R(2, 567, 143, 588, 3); R(-24, 566, 2, 600, 1); R(21, 605.5, 68, 643, 3); ((k) => {
  // ---------------------------------------------------------------- materials
  const BRICK = k.brick('#b5685a');
  const BRICK_RED = k.brick('#b05a4a');
  const PLAIN_TOP = k.plain('#7d5a50');
  const PLINTH = k.stone('#a9a5a0');
  const BAND = k.plain('#d9b9ab');
  const ROOF_GREY = k.plaster('#8f9296');
  const ROOF_SE = k.plaster('#76797c');
  const ROOF_H = k.plaster('#6d6d6c');
  const COPING = k.stone('#d8d2c6');
  const PORCH_SLAB = k.stone('#d8d2c6');
  const PORCH_TOP = k.plaster('#a5a39d');
  const STEP_STONE = k.stone('#c8c3b8');
  const GLASS_BG = k.plain('#9fb5ae');
  const GRID_DARK = k.plain('#4c5250');
  const GRID_PALE = k.plain('#cfd4d0');
  const STAIR_WALL = k.plaster('#c5bfb5');
  const DOOR_DARK = k.plain('#565a58');
  const HVAC_WHITE = k.plain('#e4e6e2');
  const HVAC_DARK = k.plain('#585c5a');

  // Window & door opening styles (keep style count small; glass is [r, g, b] in 0..1)
  const WIN = {
    w: 1.7, h: 1.8, depth: 0.22, cols: 2,
    frame: '#e5e2da', bar: 0.055, bars: 0.72,
    glass: [0.36, 0.46, 0.50], side: '#ccc4b8', curtain: 0.5
  };
  const DOOR = {
    w: 2.4, h: 2.7, depth: 0.35, cols: 2,
    frame: '#4a4e4c', bar: 0.06, bars: 0.80,
    glass: [0.34, 0.45, 0.48], side: '#d8d2c6', curtain: 0.15
  };
  const WIN_H = {
    w: 1.4, h: 1.1, depth: 0.22, cols: 2,
    frame: '#e5e2da', bar: 0.05, bars: 0.5,
    glass: [0.32, 0.40, 0.44], side: '#ccc4b8', curtain: 0.3
  };

  // Storey rhythm: 0.9 m stone plinth, then 3.75 m per storey
  const PLINTH_H = 0.9;
  const STOREY = 3.75;
  const PARA_T = 0.35;
  const PARA_H = 0.70;
  const COPE_H = 0.10;
  const COPE_OV = 0.04;

  // ---------------------------------------------------------------- helpers
  const storeyYs = (y0, yTop, winH = 1.8) => {
    const ys = [];
    for (let j = 0; j < 6; j++) {
      const wy = PLINTH_H + j * STOREY + 0.80;
      if (wy >= y0 + 0.40 && wy + winH <= yTop - 0.35) ys.push(wy);
    }
    return ys;
  };

  const winGrid = (L, y0, yTop, style = WIN, { margin = 0.55, step = 3.0, skip } = {}) => {
    const ys = storeyYs(y0, yTop, style.h);
    if (!ys.length) return [];
    const span = L - 2 * margin;
    if (span < style.w) return [];
    const n = Math.floor((span - style.w) / step) + 1;
    const occ = (n - 1) * step + style.w;
    const s = (L - occ) / 2;
    return k.grid({ s, step, n, ys, skip, ...style });
  };

  const drawBands = (F, y0, yTop, { s0 = 0, s1 = F.L, skipJ } = {}) => {
    if (s1 - s0 < 0.05) return;
    for (let j = 1; j <= 5; j++) {
      if (skipJ && skipJ(j)) continue;
      const yb = PLINTH_H + j * STOREY;
      if (yb - 0.09 > y0 + 0.15 && yb + 0.09 < yTop - 0.15) {
        k.bar(F, s0, s1, yb - 0.09, yb + 0.09, 0.05, BAND, 0);
      }
    }
  };

  // Single wall segment from a to b (left to right seen from outside), y0..H
  const facade = (a, b, y0, H, opts = {}) => {
    const F = k.face(a, b);
    if (F.L < 0.02 || H <= y0 + 0.01) return;
    const brick = opts.brick || BRICK;
    const topPlain = opts.topPlain || 0;
    const plainY = topPlain > 0 ? H - topPlain : H;
    const usePlinth = opts.plinth !== false && y0 < PLINTH_H;
    const brickStart = usePlinth ? Math.min(PLINTH_H, plainY) : y0;

    if (usePlinth && brickStart > y0 + 0.01) {
      k.wall(F, y0, brickStart, PLINTH);
    }
    if (plainY > brickStart + 0.01) {
      const holes = [];
      if (opts.extraHoles) holes.push(...opts.extraHoles);
      if (opts.windows !== false) {
        holes.push(...winGrid(F.L, brickStart, plainY, opts.winStyle || WIN, {
          margin: opts.winMargin ?? 0.55,
          step: opts.winStep ?? 3.0,
          skip: opts.skipWin
        }));
      }
      k.wall(F, brickStart, plainY, brick, holes);
      if (opts.bands !== false) {
        drawBands(F, brickStart, plainY, { skipJ: opts.skipBandJ });
      }
    }
    if (H > plainY + 0.01) {
      const py0 = Math.max(y0, plainY);
      k.wall(F, py0, H, PLAIN_TOP);
    }
  };

  // Straight parapet segment with pale coping along face a -> b (inward thickness PARA_T)
  const paraSeg = (a, b, H, mat, ext0 = 0, ext1 = 0, cope0 = 0, cope1 = 0) => {
    const F = k.face(a, b);
    if (F.L + ext0 + ext1 < 0.05) return;
    const s0 = -ext0, s1 = F.L + ext1;
    k.panel(F, [[s0, H], [s1, H], [s1, H + PARA_H], [s0, H + PARA_H]], -PARA_T, 0, mat);
    k.panel(
      F,
      [[s0 - cope0, H + PARA_H], [s1 + cope1, H + PARA_H], [s1 + cope1, H + PARA_H + COPE_H], [s0 - cope0, H + PARA_H + COPE_H]],
      -PARA_T - COPE_OV, COPE_OV, COPING
    );
  };

  // Curved parapet + coping along a polyline ordered north->south (outside on right)
  const paraCurve = (line, H, mat) => {
    const y1 = H + PARA_H, y2 = y1 + COPE_H;
    // Parapet body: outer, inner
    k.strip(line, [0, y1], [0, H], mat);
    k.strip(line, [-PARA_T, H], [-PARA_T, y1], mat);
    // Coping: outer, inner, top, underside overhang
    k.strip(line, [COPE_OV, y2], [COPE_OV, y1], COPING);
    k.strip(line, [-PARA_T - COPE_OV, y1], [-PARA_T - COPE_OV, y2], COPING);
    k.strip(line, [-PARA_T - COPE_OV, y2], [COPE_OV, y2], COPING);
    k.strip(line, [COPE_OV, y1], [0, y1], COPING);
    k.strip(line, [-PARA_T, y1], [-PARA_T - COPE_OV, y1], COPING);
  };

  // Curved storey joint bands along a polyline ordered north->south (outside on right)
  const curveBands = (line, y0, yTop) => {
    for (let j = 1; j <= 5; j++) {
      const yb = PLINTH_H + j * STOREY;
      if (yb - 0.09 > y0 + 0.15 && yb + 0.09 < yTop - 0.15) {
        const a = yb - 0.09, b = yb + 0.09;
        k.strip(line, [0.05, b], [0.05, a], BAND);
        k.strip(line, [0, b], [0.05, b], BAND);
        k.strip(line, [0.05, a], [0, a], BAND);
      }
    }
  };

  // Rectangular building block helper: walls + flat roof + parapet
  // walls.s / e / n / w: true (full), false (omit), or array of { a, b, y0, ...facadeOpts }
  // para.s / e / n / w: array of [a, b, ext0, ext1, cope0, cope1] or true/false
  const block = (u0, v0, u1, v1, H, opts = {}) => {
    const roofMat = opts.roof || ROOF_GREY;
    const paraMat = opts.paraMat || (opts.topPlain ? PLAIN_TOP : BRICK);
    const baseWall = {
      brick: opts.brick || BRICK,
      topPlain: opts.topPlain || 0,
      windows: opts.windows !== false,
      bands: opts.bands !== false,
      winStyle: opts.winStyle || WIN
    };

    // Flat roof lid
    k.lid([[u0, v0], [u1, v0], [u1, v1], [u0, v1]], H, roofMat);

    const wCfg = opts.walls || {};
    const doSide = (side, defA, defB, pt) => {
      const spec = wCfg[side];
      if (spec === false || spec === null) return;
      const segs = (spec === undefined || spec === true) ? [{ a: defA, b: defB }] : spec;
      for (const sg of segs) {
        facade(pt(sg.a), pt(sg.b), sg.y0 ?? 0, sg.H ?? H, { ...baseWall, ...sg });
      }
    };
    // Counter-clockwise around block: south (u0->u1), east (v0->v1), north (u1->u0), west (v1->v0)
    doSide('s', u0, u1, u => [u, v0]);
    doSide('e', v0, v1, v => [u1, v]);
    doSide('n', u1, u0, u => [u, v1]);
    doSide('w', v1, v0, v => [u0, v]);

    // Parapets
    const pCfg = opts.para || {};
    const has = s => pCfg[s] !== false && pCfg[s] !== null && (pCfg[s] !== undefined ? true : (wCfg[s] !== false && wCfg[s] !== null));
    const putPara = (side, defA, defB, pt, defExt0, defExt1, defC0, defC1) => {
      const spec = pCfg[side];
      if (spec === false || spec === null) return;
      if (spec === undefined || spec === true) {
        if (wCfg[side] === false || wCfg[side] === null) return;
        paraSeg(pt(defA), pt(defB), H, paraMat, defExt0, defExt1, defC0, defC1);
      } else {
        for (const sg of spec) {
          paraSeg(pt(sg[0]), pt(sg[1]), H, paraMat, sg[2] || 0, sg[3] || 0, sg[4] || 0, sg[5] || 0);
        }
      }
    };
    const hs = has('s'), hn = has('n'), he = has('e'), hw = has('w');
    // S and N span full width; E and W inset by PARA_T (and coping inset by COPE_OV) where meeting S/N
    putPara('s', u0, u1, u => [u, v0], 0, 0, hw ? COPE_OV : 0, he ? COPE_OV : 0);
    putPara('n', u1, u0, u => [u, v1], 0, 0, he ? COPE_OV : 0, hw ? COPE_OV : 0);
    putPara('e', v0, v1, v => [u1, v], hs ? -PARA_T : 0, hn ? -PARA_T : 0, hs ? -COPE_OV : 0, hn ? -COPE_OV : 0);
    putPara('w', v1, v0, v => [u0, v], hn ? -PARA_T : 0, hs ? -PARA_T : 0, hn ? -COPE_OV : 0, hs ? -COPE_OV : 0);
  };

  // Circumcircle through 3 ground points [u, v]
  const circumcircle = (p1, p2, p3) => {
    const ax = p1[0] - p2[0], ay = p1[1] - p2[1];
    const bx = p3[0] - p2[0], by = p3[1] - p2[1];
    const a2 = ax * ax + ay * ay, b2 = bx * bx + by * by;
    const d = 2 * (ax * by - ay * bx);
    const ux = (by * a2 - ay * b2) / d;
    const uy = (ax * b2 - bx * a2) / d;
    return { u: p2[0] + ux, v: p2[1] + uy, r: Math.hypot(ux, uy) };
  };

  const arcPoints = (pNorth, pMid, pSouth, n = 16) => {
    const c = circumcircle(pSouth, pMid, pNorth);
    let a0 = Math.atan2(pNorth[1] - c.v, pNorth[0] - c.u);
    let a1 = Math.atan2(pSouth[1] - c.v, pSouth[0] - c.u);
    if (a1 < a0) a1 += Math.PI * 2;
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * (i / n);
      pts.push([c.u + Math.cos(a) * c.r, c.v + Math.sin(a) * c.r]);
    }
    return pts;
  };

  // Glass curtain wall grid on face F (o=0 is glass front surface), spanning s=0..F.L, y=y0..y1
  const curtainGrid = (F, y0, y1, wideEvery4 = true) => {
    const W = F.L;
    // Glass backing panel
    k.panel(F, [[0, y0], [W, y0], [W, y1], [0, y1]], -0.10, 0, GLASS_BG);
    // Perimeter dark frame
    k.bar(F, 0, W, y0, y0 + 0.08, 0.10, GRID_DARK, 0);
    k.bar(F, 0, W, y1 - 0.08, y1, 0.10, GRID_DARK, 0);
    k.bar(F, 0, 0.08, y0, y1, 0.10, GRID_DARK, 0);
    k.bar(F, W - 0.08, W, y0, y1, 0.10, GRID_DARK, 0);
    // Horizontal dark bars every 1.25 m (protrude 0..0.07)
    for (let y = y0 + 1.25; y < y1 - 0.20; y += 1.25) {
      k.bar(F, 0.08, W - 0.08, y - 0.035, y + 0.035, 0.07, GRID_DARK, 0);
    }
    // Vertical bars every 1.2 m (dark 0.07 m protrude 0..0.09; every 4th pale 0.30 m protrude 0..0.14)
    const count = Math.floor((W - 0.4) / 1.2);
    const start = (W - count * 1.2) / 2;
    for (let i = 0; i <= count; i++) {
      const s = start + i * 1.2;
      if (s < 0.25 || s > W - 0.25) continue;
      if (wideEvery4 && i % 4 === 1) {
        k.bar(F, s - 0.15, s + 0.15, y0, y1, 0.14, GRID_PALE, 0);
      } else {
        k.bar(F, s - 0.035, s + 0.035, y0 + 0.08, y1 - 0.08, 0.09, GRID_DARK, 0);
      }
    }
  };

  // ---------------------------------------------------------------- W, F, M main blocks (H = 24.2)
  // W: u 3..21, v 587.5..653.5, H 24.2
  block(3, 587.5, 21, 653.5, 24.2, {
    topPlain: 3.0,
    walls: {
      s: false, // built with W+F front & portal below
      w: [{ a: 653.5, b: 587.5, y0: 20.4, windows: false, bands: false }],
      n: true,
      e: [
        { a: 605.5, b: 643, y0: 0 },
        { a: 643, b: 653, y0: 16 },
        { a: 653, b: 653.5, y0: 0, windows: false, bands: false }
      ]
    },
    para: {
      s: [[3, 11, 0, 0, COPE_OV, 0]],
      n: [[21, 3, 0, 0, COPE_OV, COPE_OV]],
      w: [[653.5, 587.5, -PARA_T, -PARA_T, -COPE_OV, -COPE_OV]],
      e: [[605.5, 653.5, PARA_T, -PARA_T, COPE_OV, -COPE_OV]]
    }
  });

  // F: u 21..68, v 587.5..605.5, H 24.2
  block(21, 587.5, 68, 605.5, 24.2, {
    topPlain: 3.0,
    walls: { s: false, w: false, e: false, n: true },
    para: {
      s: [[37, 68, 0, 0, 0, 0]],
      n: [[68, 21, 0, 0, -COPE_OV, -COPE_OV]],
      w: false,
      e: false
    }
  });

  // M: u 68..85, v 587.5..653.5, H 24.2
  block(68, 587.5, 85, 653.5, 24.2, {
    topPlain: 3.0,
    walls: {
      s: [{ a: 68, b: 85, y0: 21.6, windows: false, bands: false }],
      n: true,
      w: [
        { a: 653.5, b: 653, y0: 0, windows: false, bands: false },
        { a: 653, b: 643, y0: 16 },
        { a: 643, b: 605.5, y0: 0 }
      ],
      e: [
        { a: 587.5, b: 597.7, y0: 22.6, windows: false, bands: false },
        { a: 597.7, b: 637.5, y0: 0 },
        { a: 637.5, b: 653.5, y0: 22, windows: false, bands: false }
      ]
    },
    para: {
      s: [[68, 85, 0, 0, 0, COPE_OV]],
      n: [[85, 68, 0, 0, COPE_OV, COPE_OV]],
      e: [[587.5, 653.5, -PARA_T, -PARA_T, -COPE_OV, -COPE_OV]],
      w: [[653.5, 605.5, -PARA_T, PARA_T, -COPE_OV, COPE_OV]]
    }
  });

  // ---------------------------------------------------------------- W + F South Front & Glass Portal (v = 587.5)
  // Left brick pier u 3..6
  facade([3, 587.5], [6, 587.5], 0, 24.2, { brick: BRICK, topPlain: 3.0, windows: false });

  // Narrow glass strips (u 6..9 and u 38..41, y 0.6..19.0, recessed 0.3 m)
  const narrowGlassStrip = (u0, u1) => {
    const vFront = 587.5, vGlass = 587.8;
    const Ff = k.face([u0, vFront], [u1, vFront]);
    // Plinth below glass, brick header 19.0..21.2, plain top 21.2..24.2
    k.wall(Ff, 0, 0.6, PLINTH);
    k.wall(Ff, 19.0, 21.2, BRICK);
    k.wall(Ff, 21.2, 24.2, PLAIN_TOP);
    // Reveal jambs (left facing east, right facing west), sill (up), soffit (down)
    k.wall(k.face([u0, vFront], [u0, vGlass]), 0.6, 19.0, BRICK);
    k.wall(k.face([u1, vGlass], [u1, vFront]), 0.6, 19.0, BRICK);
    k.lid([[u0, vFront], [u1, vFront], [u1, vGlass], [u0, vGlass]], 0.6, PLINTH);
    k.lid([[u0, vFront], [u1, vFront], [u1, vGlass], [u0, vGlass]], 19.0, BRICK, true);
    // Recessed glass + grid
    const Fg = k.face([u0, vGlass], [u1, vGlass]);
    curtainGrid(Fg, 0.6, 19.0, false);
    k.solid((u0 + u1) / 2, vGlass, u1 - u0, 0.5, 0, 19.0);
  };
  narrowGlassStrip(6, 9);

  // Brick pier u 9..11
  facade([9, 587.5], [11, 587.5], 0, 24.2, { brick: BRICK, topPlain: 3.0, windows: false });

  // Projecting Glass Front Portal (u 11..37, v 586.3..587.5, H 25.0)
  {
    const vWall = 587.5, vPort = 586.3, vGlass = 586.8;
    const uL0 = 11, uL1 = 13, uR0 = 35, uR1 = 37;

    // Side pillars front faces (u 11..13 and u 35..37, y 0..19.0)
    for (const [a, b] of [[uL0, uL1], [uR0, uR1]]) {
      const Fp = k.face([a, vPort], [b, vPort]);
      k.wall(Fp, 0, 0.6, PLINTH);
      k.wall(Fp, 0.6, 19.0, PLAIN_TOP);
    }
    // Outer west & east return walls of portal (y 0..25.0)
    {
      const Fw = k.face([uL0, vWall], [uL0, vPort]);
      k.wall(Fw, 0, 0.6, PLINTH);
      k.wall(Fw, 0.6, 25.0, PLAIN_TOP);
      k.bar(Fw, 0, Fw.L, 21.92, 22.08, 0.05, BAND, 0);

      const Fe = k.face([uR1, vPort], [uR1, vWall]);
      k.wall(Fe, 0, 0.6, PLINTH);
      k.wall(Fe, 0.6, 25.0, PLAIN_TOP);
      k.bar(Fe, 0, Fe.L, 21.92, 22.08, 0.05, BAND, 0);
    }
    // Inner reveal walls of side pillars (v 586.3..586.8, y 0..19.0)
    {
      const Fli = k.face([uL1, vPort], [uL1, vGlass]);
      k.wall(Fli, 0, 0.6, PLINTH);
      k.wall(Fli, 0.6, 19.0, PLAIN_TOP);

      const Fri = k.face([uR0, vGlass], [uR0, vPort]);
      k.wall(Fri, 0, 0.6, PLINTH);
      k.wall(Fri, 0.6, 19.0, PLAIN_TOP);
    }
    // Top fascia band of portal (u 11..37, y 19.0..25.0) + thin pale line at y 22.0
    {
      const Ftop = k.face([uL0, vPort], [uR1, vPort]);
      k.wall(Ftop, 19.0, 25.0, PLAIN_TOP);
      k.bar(Ftop, -0.05, Ftop.L + 0.05, 21.92, 22.08, 0.05, BAND, 0);
      // Coping lip at top of portal (y 25.0..25.12)
      k.panel(Ftop, [[-0.04, 25.0], [Ftop.L + 0.04, 25.0], [Ftop.L + 0.04, 25.12], [-0.04, 25.12]], -1.24, 0.04, COPING);
    }
    // Portal soffit at y = 19.0 (u 13..35, v 586.3..586.8)
    k.lid([[uL1, vPort], [uR0, vPort], [uR0, vGlass], [uL1, vGlass]], 19.0, PLAIN_TOP, true);
    // Portal roof cap at y = 25.0 (covered by coping panel above) & rear face above W/F roof (y 24.2..25.0)
    k.wall(k.face([uR1, vWall], [uL0, vWall]), 24.2, 25.0, PLAIN_TOP);

    // Glass curtain wall (u 13..35, v = 586.8, y 0.6..19.0) + stone plinth below (y 0..0.6)
    const Fg = k.face([uL1, vGlass], [uR0, vGlass]);
    k.wall(Fg, 0, 0.6, PLINTH);
    curtainGrid(Fg, 0.6, 19.0, true);

    // Solid collision for pillars and glass curtain wall
    k.solid(12, 586.9, 2.0, 1.2, 0, 25.0);
    k.solid(36, 586.9, 2.0, 1.2, 0, 25.0);
    k.solid(24, vGlass, 22.0, 0.5, 0, 19.0);
  }

  // Brick pier u 37..38
  facade([37, 587.5], [38, 587.5], 0, 24.2, { brick: BRICK, topPlain: 3.0, windows: false });
  // Right narrow glass strip u 38..41
  narrowGlassStrip(38, 41);
  // Redder F front brick section u 41..68
  facade([41, 587.5], [68, 587.5], 0, 24.2, { brick: BRICK_RED, topPlain: 3.0, windows: true });

  // ---------------------------------------------------------------- N, NE, P, SE_link, SE blocks
  // N: north wing u 21..68, v 643..653, H 16
  block(21, 643, 68, 653, 16, {
    walls: { s: true, n: true, w: false, e: false },
    para: {
      s: [[21, 68, 0, 0, 0, 0]],
      n: [[68, 21, 0, 0, 0, 0]],
      w: false,
      e: false
    }
  });

  // NE: north-east wing u 85..139, v 637.5..654, H 22
  block(85, 637.5, 139, 654, 22, {
    walls: {
      s: true,
      e: true,
      n: true,
      w: [{ a: 654, b: 653.5, y0: 0, windows: false, bands: false }]
    },
    para: {
      s: [[85, 139, 0, 0, 0, COPE_OV]],
      n: [[139, 85, 0, 0, COPE_OV, COPE_OV]],
      e: [[637.5, 654, -PARA_T, -PARA_T, -COPE_OV, -COPE_OV]],
      w: [[654, 653.5, -PARA_T, 0, -COPE_OV, 0]]
    }
  });

  // P: shallow projecting slab in front of M & SE_link: u 68..99, v 584.2..587.5, H 21.6
  const porchDoors = [
    { s: 1.1, y: 0.75, ...DOOR },
    { s: 3.8, y: 0.75, ...DOOR },
    { s: 6.5, y: 0.75, ...DOOR }
  ];
  block(68, 584.2, 99, 587.5, 21.6, {
    walls: {
      s: [
        { a: 68, b: 75, y0: 0 },
        {
          a: 75, b: 85, y0: 0.75, plinth: false,
          extraHoles: porchDoors,
          skipWin: (_i, j) => j === 0,
          skipBandJ: j => j === 1
        },
        { a: 85, b: 99, y0: 0 }
      ],
      w: [{ a: 587.5, b: 584.2, y0: 0, windows: false }],
      e: false,
      n: false
    },
    para: {
      s: [[68, 99, 0, 0, COPE_OV, 0]],
      w: [[587.5, 584.2, 0, -PARA_T, 0, -COPE_OV]],
      e: false,
      n: false
    }
  });

  // SE_link: u 85..99, v 587.5..597.7 (behind P), H 22.6
  block(85, 587.5, 99, 597.7, 22.6, {
    roof: ROOF_SE,
    walls: {
      s: [{ a: 85, b: 99, y0: 21.6, windows: false, bands: false }],
      n: true,
      w: false,
      e: false
    },
    para: {
      s: [[85, 99, 0, 0, 0, -COPE_OV]],
      n: [[99, 85, 0, 0, 0, 0]],
      w: false,
      e: false
    }
  });

  // SE: south-east wing u 99..139, v 581.2..597.7, H 22.6
  block(99, 581.2, 139, 597.7, 22.6, {
    roof: ROOF_SE,
    walls: {
      s: true,
      e: true,
      n: true,
      w: [
        { a: 587.5, b: 584.2, y0: 21.6, windows: false, bands: false },
        { a: 584.2, b: 581.2, y0: 0, windows: false }
      ]
    },
    para: {
      s: [[99, 139, 0, 0, COPE_OV, COPE_OV]],
      e: [[581.2, 597.7, -PARA_T, -PARA_T, -COPE_OV, -COPE_OV]],
      n: [[139, 99, 0, 0, COPE_OV, 0]],
      w: [[587.5, 581.2, PARA_T, -PARA_T, COPE_OV, -COPE_OV]]
    }
  });

  // ---------------------------------------------------------------- H, L, C lower blocks
  // H: hall behind u 107..139, v 613.5..636, H 14, almost no windows, dark grey roof
  const hallHighWins = k.grid({ s: 3.35, step: 4.8, n: 4, ys: [10.4], ...WIN_H });
  block(107, 613.5, 139, 636, 14, {
    roof: ROOF_H,
    walls: {
      s: [{ a: 107, b: 139, y0: 0, windows: false }],
      n: [{ a: 139, b: 107, y0: 0, windows: false }],
      e: [{ a: 613.5, b: 636, y0: 0, windows: false, extraHoles: hallHighWins }],
      w: [{ a: 636, b: 613.5, y0: 0, windows: false, extraHoles: hallHighWins }]
    }
  });

  // Small link u 99..106, v 612..637, H 8
  block(99, 612, 106, 637, 8);

  // Small low building in west courtyard u 22..44, v 615..620, H 8
  block(22, 615, 44, 620, 8);

  // ---------------------------------------------------------------- West Crescent (2 tiers, 16 segments each)
  const p1 = arcPoints([3, 653.5], [-9.5, 620.5], [3, 587.5], 16);
  const q2 = arcPoints([-11, 650], [-15.5, 621], [-6, 591], 16);

  // Inner tier CW1: H = 20.4 (between u = 3 and arc p1)
  k.lid(p1, 20.4, ROOF_GREY);
  for (let i = 0; i < 16; i++) {
    // Segments 2..13 are behind CW2 below y = 14; ends 0..1 and 14..15 exposed full height
    const y0 = (i >= 2 && i <= 13) ? 14.0 : 0;
    facade(p1[i], p1[i + 1], y0, 20.4, { brick: BRICK, windows: true, bands: false });
  }
  // Curved joint bands on CW1
  curveBands(p1.slice(0, 3), 0.9, 14.0);
  curveBands(p1.slice(14, 17), 0.9, 14.0);
  curveBands(p1, 14.0, 20.4);
  // Curved parapet + coping on CW1
  paraCurve(p1, 20.4, BRICK);

  // Outer tier CW2: H = 14.0 (between CW1 segments 2..13 and arc q2)
  const cw2Poly = [...q2, ...p1.slice(2, 15).reverse()];
  k.lid(cw2Poly, 14.0, ROOF_GREY);
  for (let i = 0; i < 16; i++) {
    facade(q2[i], q2[i + 1], 0, 14.0, { brick: BRICK, windows: true, bands: false });
  }
  // CW2 north and south end walls meeting CW1
  facade(p1[2], q2[0], 0, 14.0, { brick: BRICK, windows: true, bands: false });
  facade(q2[16], p1[14], 0, 14.0, { brick: BRICK, windows: true, bands: false });
  // Continuous curved joint bands & parapet + coping around CW2 outer perimeter
  const cw2Edge = [p1[2], ...q2, p1[14]];
  curveBands(cw2Edge, 0.9, 14.0);
  paraCurve(cw2Edge, 14.0, BRICK);

  // ---------------------------------------------------------------- Main Entrance Porch (u 75..85, v 577.5..584.2)
  {
    const u0 = 75, u1 = 85, v0 = 577.5, v1 = 584.2;
    // Porch floor platform (y = 0..0.75) + walkable deck
    k.lid([[u0, v0], [u1, v0], [u1, v1], [u0, v1]], 0.75, STEP_STONE);
    k.wall(k.face([u0, v1], [u0, v0]), 0, 0.75, STEP_STONE);
    k.wall(k.face([u1, v0], [u1, v1]), 0, 0.75, STEP_STONE);
    k.deck([[u0, v0], [u1, v0], [u1, v1], [u0, v1]], 0.75);

    // Five walkable steps along the whole south side (y 0.75 -> 0)
    k.stairs(k.face([u0, v0], [u1, v0]), 0, u1 - u0, 0.75, 5, 0.35, STEP_STONE);

    // Four square brick pillars 0.7 m x 0.7 m (standing on porch floor y 0.75..4.6)
    for (const u of [u0 + 0.65, u1 - 0.65]) {
      for (const v of [v0 + 0.65, v1 - 0.65]) {
        k.box(u, v, 0.75, 0.8, 0.20, 0.8, PORCH_SLAB, 0, 1);
        k.box(u, v, 0.95, 0.7, 3.47, 0.7, BRICK);
        k.box(u, v, 4.42, 0.8, 0.18, 0.8, PORCH_SLAB, 0, 1);
      }
    }

    // Flat canopy roof slab: underside y 4.6, top y 5.3, pale '#d8d2c6'
    k.wall(k.face([u0, v0], [u1, v0]), 4.6, 5.3, PORCH_SLAB);
    k.wall(k.face([u0, v1], [u0, v0]), 4.6, 5.3, PORCH_SLAB);
    k.wall(k.face([u1, v0], [u1, v1]), 4.6, 5.3, PORCH_SLAB);
    k.lid([[u0, v0], [u1, v0], [u1, v1], [u0, v1]], 5.3, PORCH_TOP);
    k.lid([[u0, v0], [u1, v0], [u1, v1], [u0, v1]], 4.6, PORCH_SLAB, true);
  }

  // ---------------------------------------------------------------- Roof Boxes (stair heads 6 x 5 x 2.6 m) & Air Units
  const stairHead = (u, v, y) => {
    k.box(u, v, y, 6.0, 2.6, 5.0, STAIR_WALL);
    k.box(u, v, y + 2.6, 6.2, 0.14, 5.2, COPING, 0, 1);
    // Small roof access door on south face
    k.bar(k.face([u - 3, v - 2.5], [u + 3, v - 2.5]), 2.4, 3.6, y + 0.05, y + 2.05, 0.05, DOOR_DARK, 0);
  };
  stairHead(16, 610, 24.2);     // on W
  stairHead(38, 600, 24.2);     // on F
  stairHead(78, 648, 24.2);     // on M
  stairHead(111, 593.5, 22.6);  // on SE

  // Row of small white air units on SE at v = 594
  for (let i = 0; i < 8; i++) {
    const u = 90 + i * 2.2;
    k.box(u, 594, 22.6, 1.3, 0.9, 1.0, HVAC_WHITE, 0, 1);
    k.box(u, 594, 23.5, 1.0, 0.06, 0.8, HVAC_DARK, 0, 1);
  }
})(k);
    { const b = [[3, 587.5, 21, 653.5, 24.2], [21, 587.5, 68, 605.5, 24.2], [68, 587.5, 85, 653.5, 24.2], [21, 643, 68, 653, 16], [85, 637.5, 139, 654, 22], [85, 584.2, 139, 597.7, 22.6], [99, 581.2, 139, 584.2, 22.6], [107, 613.5, 139, 636, 14]]; for (const [p, q, x, y, h] of b) k.height([[p, q], [x, q], [x, y], [p, y]], h); }
    // street lamp with two flat heads and a small post (photo no. 7)
    { const m = k.metal('#2f3234'), u = 107, v = 505.9; k.column(u, v, 0, 8.1, .11, m, .07, 8); k.box(u, v, 0, .36, .5, .36, m, 0); k.solid(u, v, .4, .4, 0, 3); k.box(u, v, 5.2, .42, .62, .3, m, .9); for (const s of [-1, 1]) { k.beam([u, v, 8], [u + s * .6, v + s * .42, 8.25], .06, .06, m, 1); k.box(u + s * .75, v + s * .5, 8.2, .62, .1, .4, m, .62); k.box(u + s * .75, v + s * .5, 8.17, .5, .04, .3, k.M.LAMP, .62, 1); } k.light(u, v, 7.9, 22); k.box(116.1, 497.6, 0, .3, 1.6, .24, m, 0); k.solid(116.1, 497.6, .4, .4, 0, 1.6); }
    k.light(U, V, Y(8.4), 14); k.light(U, V, Y(12.3), 13); k.light(U + 2, V - 2, Y(4.2), 13);

    // trees and small things of the photo
    const T = (u, v, q, h) => k.tree(u, v, q, h, floor(rnd() * 3), rnd() * 6); for (const [u, v, h] of [[84, 511.6, 5.2], [81.6, 514.4, 4.4], [98.4, 510.8, 5.4], [101.6, 532.5, 6.2], [147.2, 476.5, 5.6], [145.4, 482.5, 5], [145, 488, 5.6], [145.6, 493.4, 4.8], [145.4, 498.4, 5.4], [139.6, 498.6, 5], [141.6, 464.4, 5.6], [146.2, 466.4, 4.8], [137.4, 468.6, 6], [135.6, 463.6, 5]]) k.tree(u, v, 3, h, floor(rnd() * 3), rnd() * 6);
    k.tallSpruce(143.1, 474.7, 4.4); k.tallSpruce(143.5, 477.7, 4.1); k.tallSpruce(125.4, 498.1, 8.2); k.tallSpruce(143.8, 470.5, 9.2);
    for (const [u, h] of [[79.6, 5.4], [84.8, 5], [94.4, 5.6], [99.2, 5], [105.2, 4.4], [111, 4.2], [131, 5.4]]) T(u, 499 + rnd() * .5, 0, h); T(117, 498.6, 2, 4.4);
    for (const [u, v] of [[84, 478], [96, 481], [108, 477.6], [126, 477], [80.6, 485], [116, 479]]) T(u, v, 2, 5 + rnd() * 1.6);
    T(127.6, 538.6, 2, 9); T(143.4, 548, 2, 9); T(141, 566.4, 2, 7);
    for (const v of [475, 482, 489.4, 496.6, 508.6, 517, 526.4, 533, 541]) k.tree(155.8, v, 3, 4 + rnd() * 1.4, floor(rnd() * 3), rnd() * 6); for (const v of [549, 554.6, 569.6]) k.bush(156.6, v, .9, 1, v);
  },
}; })()
