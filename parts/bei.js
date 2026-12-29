{
  // round square and the place in front of the library (photos no. 12 and 14): inscribed stone, sunshades (both by agy), clipped bushes in kerbed beds, letters "I love IMNU" (agy)
  id: 'shibei', name: '石碑、圆球绿篱和字牌',
  props: (u, v) => Math.hypot(u + 210.4, v - 196) < 45 || u > -53 && u < 45 && v > 113 && v < 120 || u > -122 && u < -90 && v > 84 && v < 112, trees: (u, v, kind) => u > -47.5 && u < 45 && v > 110 && v < 119.4 || (kind === 0 || kind === 2) && u > -92 && u < -66 && v > 112 && v < 152 || u > -122 && u < -90 && v > 84 && v < 112 || Math.hypot(u + 210.4, v - 196) < 10,
  unsure: [[-210.4, 196, 12, '石碑背面没有照片，是猜的'], [-256.5, 196, 4, '白色遮阳伞的个数是估计的']],
  build(k) {
    const sized = (U, V, s) => { const p = q => [U + (q[0] - U) * s, V + (q[1] - V) * s, (q[2] || 0) * s]; return { ...k, box: (u, v, y, w, h, d, m, a, c) => k.box(...p([u, v]).slice(0, 2), y * s, w * s, h * s, d * s, m, a, c), solid: (u, v, w, d, a, b, t) => k.solid(...p([u, v]).slice(0, 2), w * s, d * s, a * s, b * s, t), poly: (a, m, c) => k.poly(a.map(p), m, c), beam: (a, b, w, h, m, c) => k.beam(p(a), p(b), w * s, h * s, m, c), column: (u, v, y0, y1, r0, m, r1 = r0, n) => k.column(...p([u, v]).slice(0, 2), y0 * s, y1 * s, r0 * s, m, r1 * s, n), ball: (u, v, y, r, h, m, a, b) => k.ball(...p([u, v]).slice(0, 2), y * s, r * s, h * s, m, a, b), lid: (a, y, m) => k.lid(a.map(q => p(q).slice(0, 2)), y * s, m), slab: (a, y0, y1, m, n) => k.slab(a.map(q => p(q).slice(0, 2)), y0 * s, y1 * s, m, n), bush: (u, v, r, a, b) => k.bush(...p([u, v]).slice(0, 2), r * s, a, b), deck: (a, y) => k.deck(a.map(q => p(q).slice(0, 2)), typeof y === 'number' ? y * s : y),
      face: (a, b, o) => { const F = k.face(p(a).slice(0, 2), p(b).slice(0, 2), o && o.lean ? { ...o, lean: [o.lean[0] * s, o.lean[1]] } : o); return { ...F, L: F.L / s, R: F }; }, panel: (F, q, a, b, m) => k.panel(F.R, q.map(([x, y]) => [x * s, y * s]), a * s, b * s, m), bar: (F, a, b, c, d, e, m, f = 0, g) => k.bar(F.R, a * s, b * s, c * s, d * s, e * s, m, f * s, g), wall: (F, a, b, m, h = [], o) => k.wall(F.R, a * s, b * s, m, h.map(q => ({ ...q, s: q.s * s, y: q.y * s, w: q.w * s, h: q.h * s })), o), text: (F, a, y, h, w, o = {}) => k.text(F.R, a * s, y * s, h * s, w, { ...o, out: (o.out ?? .06) * s }) }; };
    (
// Inscribed triangular granite stele on three round dark steps, surrounded by eight standing rough stones.
(k, U, V, T) => {
  const cT = Math.cos(T), sT = Math.sin(T);
  const pt = (x, z) => [U + x * cT + z * sT, V + x * sT - z * cT];
  const pt3 = (x, z, y) => [U + x * cT + z * sT, V + x * sT - z * cT, y];
  const fp = (F, s, y, o) => { const p = F.P(s, y, o); return [p[0], -p[2], p[1]]; };
  const hash = (a, b, c = 0) => { const x = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return x - Math.floor(x); };
  const greys = ['#8b9194', '#959b9d', '#9fa4a6', '#a9aeae'].map(c => k.plain(c));
  const coreMat = k.plain('#82888b');
  const borderMat = k.plain('#b3b7b6');
  const capMat = k.plain('#aeb3b2');
  const redMat = k.plain('#8a4a3e');
  const redInk = k.plain('#46241e');
  const bronze = k.plain('#2c3338');
  const medalMat = k.metal('#2b3136');
  const medalHi = k.metal('#3b4349');
  const rodMat = k.metal('#4f555a');
  const stepMat = k.stone('#3b4043');
  const edgeMat = k.stone('#6a7073');
  const rockSides = [k.stone('#a9adab'), k.stone('#a3a7a5'), k.stone('#aeb2b0')];
  const rockTop = k.plain('#afb3b1');
  const engraveMat = k.plain('#4c5154');
  {
    const N = 40;
    const ring = r => Array.from({ length: N }, (_, i) => {
      const a = i / N * Math.PI * 2;
      return pt(Math.cos(a) * r, -Math.sin(a) * r);
    });
    const steps = [[9.0, 8.55, 0, 0.25], [8.55, 8.1, 0.25, 0.5], [8.1, 0, 0.5, 0.75]];
    const rings = steps.map(([r]) => ring(r));
    steps.forEach(([rOut, rIn, y0, y1], si) => {
      const R0 = rings[si];
      const yEdge = y1 - 0.04;
      for (let i = 0; i < N; i++) {
        const a = R0[i], b = R0[(i + 1) % N];
        k.poly([[a[0], a[1], y0], [b[0], b[1], y0], [b[0], b[1], yEdge], [a[0], a[1], yEdge]], stepMat);
        k.poly([[a[0], a[1], yEdge], [b[0], b[1], yEdge], [b[0], b[1], y1], [a[0], a[1], y1]], edgeMat);
        if (rIn > 0) {
          const R1 = rings[si + 1], c = R1[i], d = R1[(i + 1) % N];
          k.poly([[a[0], a[1], y1], [b[0], b[1], y1], [d[0], d[1], y1], [c[0], c[1], y1]], stepMat);
        }
      }
      if (rIn === 0) k.lid(R0, y1, stepMat);
      k.deck(R0, y1);
    });
  }
  const L0 = [-1.86, -0.38], F0 = [0.6, 1.8], R0 = [1.26, -1.42];
  const R_IN = 0.9492; // inradius of base triangle
  const BASE_LEN = 3.287;
  const SC_TOP = 2.15 / BASE_LEN; // 0.6541 -> side length 2.15 m at y = 22.0
  const scLow = y => 1 - (y - 0.75) / 2.45 * 0.045;
  const scRed = y => 0.897 - (y - 3.2) / 0.6 * 0.012;
  const scUp = y => 0.902 - (y - 3.8) / 18.2 * (0.902 - SC_TOP);
  const lkUp = (0.902 - SC_TOP) / 18.2 * R_IN; // inward lean per metre of height on upper shaft

  const BORDER_O = 0.028; // smooth edge border offset from core
  const BORDER_S = BORDER_O / R_IN;
  const BORDER_W = 0.12;
  const TOP_RIM = 0.10;
  const sides = [
    { A: L0, B: F0, yA: 22.0, yB: 22.0, vis: true },
    { A: F0, B: R0, yA: 22.0, yB: 22.9, vis: true },
    { A: R0, B: L0, yA: 22.9, yB: 22.0, vis: false }
  ].map((s, idx) => {
    const dx = s.B[0] - s.A[0], dz = s.B[1] - s.A[1], len = Math.hypot(dx, dz);
    const tx = dx / len, tz = dz / len;
    return { ...s, idx, len, nx: -tz, nz: tx };
  });
  const sPt = (sd, f, y, o, scFn) => {
    const sc = scFn(y);
    return pt3(
      sc * (sd.A[0] + (sd.B[0] - sd.A[0]) * f) + sd.nx * o,
      sc * (sd.A[1] + (sd.B[1] - sd.A[1]) * f) + sd.nz * o,
      y
    );
  };
  const cPt = (C, y, sc) => pt3(C[0] * sc, C[1] * sc, y);
  sides.forEach(sd => {
    const { A, B, yA, yB } = sd;
    k.poly([cPt(A, 0.75, scLow(0.75)), cPt(B, 0.75, scLow(0.75)), cPt(B, 3.2, scLow(3.2)), cPt(A, 3.2, scLow(3.2))], coreMat);
    k.poly([
      cPt(A, 3.2, scLow(3.2) + BORDER_S), cPt(B, 3.2, scLow(3.2) + BORDER_S),
      cPt(B, 3.2, scRed(3.2)), cPt(A, 3.2, scRed(3.2))
    ], borderMat);
    k.poly([cPt(A, 3.2, scRed(3.2)), cPt(B, 3.2, scRed(3.2)), cPt(B, 3.8, scRed(3.8)), cPt(A, 3.8, scRed(3.8))], redMat);
    k.poly([
      cPt(A, 3.8, scRed(3.8)), cPt(B, 3.8, scRed(3.8)),
      cPt(B, 3.8, scUp(3.8) + BORDER_S), cPt(A, 3.8, scUp(3.8) + BORDER_S)
    ], coreMat);
    k.poly([cPt(A, 3.8, scUp(3.8)), cPt(B, 3.8, scUp(3.8)), cPt(B, yB, scUp(yB)), cPt(A, yA, scUp(yA))], coreMat);
    const addBorders = (y0, y1A, y1B, scFn) => {
      const fL0 = BORDER_W / (sd.len * scFn(y0)), fL1 = BORDER_W / (sd.len * scFn(y1A));
      const fR0 = 1 - BORDER_W / (sd.len * scFn(y0)), fR1 = 1 - BORDER_W / (sd.len * scFn(y1B));
      const scB = y => scFn(y) + BORDER_S;
      const la0 = cPt(A, y0, scB(y0)), la1 = cPt(A, y1A, scB(y1A));
      const lb0 = sPt(sd, fL0, y0, BORDER_O, scFn), lb1 = sPt(sd, fL1, y1A, BORDER_O, scFn);
      const lc0 = sPt(sd, fL0, y0, 0, scFn), lc1 = sPt(sd, fL1, y1A, 0, scFn);
      k.poly([la0, lb0, lb1, la1], borderMat);
      k.poly([lb0, lc0, lc1, lb1], borderMat);
      const ra0 = sPt(sd, fR0, y0, BORDER_O, scFn), ra1 = sPt(sd, fR1, y1B, BORDER_O, scFn);
      const rb0 = cPt(B, y0, scB(y0)), rb1 = cPt(B, y1B, scB(y1B));
      const rc0 = sPt(sd, fR0, y0, 0, scFn), rc1 = sPt(sd, fR1, y1B, 0, scFn);
      k.poly([ra0, rb0, rb1, ra1], borderMat);
      k.poly([rc0, ra0, ra1, rc1], borderMat);
    };
    addBorders(0.75, 3.2, 3.2, scLow);
    addBorders(3.8, yA, yB, scUp);
    const fLA = BORDER_W / (sd.len * scUp(yA - TOP_RIM)), fRB = 1 - BORDER_W / (sd.len * scUp(yB - TOP_RIM));
    const tL0 = sPt(sd, fLA, yA - TOP_RIM, BORDER_O, scUp), tR0 = sPt(sd, fRB, yB - TOP_RIM, BORDER_O, scUp);
    const tL1 = sPt(sd, BORDER_W / (sd.len * scUp(yA)), yA, BORDER_O, scUp), tR1 = sPt(sd, 1 - BORDER_W / (sd.len * scUp(yB)), yB, BORDER_O, scUp);
    const uL0 = sPt(sd, fLA, yA - TOP_RIM, 0, scUp), uR0 = sPt(sd, fRB, yB - TOP_RIM, 0, scUp);
    k.poly([tL0, tR0, tR1, tL1], borderMat);
    k.poly([uL0, uR0, tR0, tL0], borderMat);
  });
  k.poly([
    cPt(L0, 22.0, scUp(22.0) + BORDER_S),
    cPt(F0, 22.0, scUp(22.0) + BORDER_S),
    cPt(R0, 22.9, scUp(22.9) + BORDER_S)
  ], capMat);
  {
    const scR = scUp(22.9);
    const rp = pt(R0[0] * scR, R0[1] * scR);
    k.column(rp[0], rp[1], 22.85, 25.1, 0.028, rodMat, 0.016, 6);
  }
  {
    const depths = [0.0, 0.018, 0.034, 0.05];
    const emitBlock = (sd, f0, f1, y0, yt0, yt1, o, mat, scFn, wantTop, leftO, rightO) => {
      const P = (f, y, oo) => sPt(sd, f, y, oo, scFn);
      const triL = yt0 <= y0 + 0.015, triR = yt1 <= y0 + 0.015;
      if (triL && triR) return;
      if (triL) {
        k.poly([P(f0, y0, o), P(f1, y0, o), P(f1, yt1, o)], mat);
        if (o > 0.005) {
          k.poly([P(f0, y0, 0), P(f1, y0, 0), P(f1, y0, o), P(f0, y0, o)], mat);
          k.poly([P(f0, y0, o), P(f1, yt1, o), P(f1, yt1, 0), P(f0, y0, 0)], mat);
          if (o > rightO + 0.005) k.poly([P(f1, y0, o), P(f1, y0, rightO), P(f1, yt1, rightO), P(f1, yt1, o)], mat);
        }
        return;
      }
      if (triR) {
        k.poly([P(f0, y0, o), P(f1, y0, o), P(f0, yt0, o)], mat);
        if (o > 0.005) {
          k.poly([P(f0, y0, 0), P(f1, y0, 0), P(f1, y0, o), P(f0, y0, o)], mat);
          k.poly([P(f0, yt0, o), P(f1, y0, o), P(f1, y0, 0), P(f0, yt0, 0)], mat);
          if (o > leftO + 0.005) k.poly([P(f0, y0, leftO), P(f0, y0, o), P(f0, yt0, o), P(f0, yt0, leftO)], mat);
        }
        return;
      }
      k.poly([P(f0, y0, o), P(f1, y0, o), P(f1, yt1, o), P(f0, yt0, o)], mat);
      if (o > 0.005) {
        k.poly([P(f0, y0, 0), P(f1, y0, 0), P(f1, y0, o), P(f0, y0, o)], mat);
        if (wantTop) k.poly([P(f0, yt0, o), P(f1, yt1, o), P(f1, yt1, 0), P(f0, yt0, 0)], mat);
        if (o > leftO + 0.005) k.poly([P(f0, y0, leftO), P(f0, y0, o), P(f0, yt0, o), P(f0, yt0, leftO)], mat);
        if (o > rightO + 0.005) k.poly([P(f1, y0, o), P(f1, y0, rightO), P(f1, yt1, rightO), P(f1, yt1, o)], mat);
      }
    };

    const buildCourses = (sd, yStart, nCourses, ch, scFn, isUpper) => {
      const yLim = f => (sd.yA + (sd.yB - sd.yA) * f) - TOP_RIM;
      for (let c = 0; c < nCourses; c++) {
        const y0 = yStart + c * ch, y1 = y0 + ch;
        const scMid = scFn(y0 + ch * 0.5);
        const fMin = BORDER_W / (sd.len * scMid), fMax = 1 - fMin, span = fMax - fMin;
        const nB = !isUpper ? (sd.vis ? (c % 2 ? 4 : 5) : 3)
          : (sd.vis && c < 14 ? (c % 2 ? 4 : 3) : 3);
        const cuts = [fMin];
        const shift = (c % 2 ? 0.14 : -0.11) + (hash(sd.idx, c, 9) - 0.5) * 0.08;
        for (let i = 1; i < nB; i++) {
          const j = (i + shift + (hash(sd.idx, c, i + 20) - 0.5) * 0.20) / nB;
          cuts.push(fMin + span * Math.max(0.12, Math.min(0.88, j)));
        }
        cuts.push(fMax);
        cuts.sort((a, b) => a - b);
        const blks = [];
        for (let i = 0; i < nB; i++) {
          const dIdx = Math.floor(hash(sd.idx * 7 + 1, c, i * 3 + 1) * 4);
          const gIdx = Math.floor(hash(sd.idx * 13 + 3, c, i * 5 + 2) * 4);
          blks.push({ f0: cuts[i], f1: cuts[i + 1], o: depths[dIdx], mat: greys[gIdx] });
        }

        for (let i = 0; i < nB; i++) {
          const b = blks[i];
          if (b.f1 - b.f0 < 0.03) continue;
          const leftO = i === 0 ? BORDER_O : blks[i - 1].o;
          const rightO = i === nB - 1 ? BORDER_O : blks[i + 1].o;
          const wantTop = !isUpper;

          if (!isUpper) {
            emitBlock(sd, b.f0, b.f1, y0, y1, y1, b.o, b.mat, scFn, wantTop, leftO, rightO);
            continue;
          }
          const l0 = yLim(b.f0), l1 = yLim(b.f1);
          if (l0 <= y0 + 0.015 && l1 <= y0 + 0.015) continue;
          if (l0 >= y1 && l1 >= y1) {
            emitBlock(sd, b.f0, b.f1, y0, y1, y1, b.o, b.mat, scFn, wantTop, leftO, rightO);
            continue;
          }
          const slope = sd.yB - sd.yA;
          let fa = b.f0, fb = b.f1;
          if (l0 < y0 && slope > 0) fa = Math.max(fa, (y0 - (sd.yA - TOP_RIM)) / slope);
          if (l1 < y0 && slope < 0) fb = Math.min(fb, (y0 - (sd.yA - TOP_RIM)) / slope);
          if (fb - fa < 0.02) continue;
          const la = yLim(fa), lb = yLim(fb);
          if (Math.abs(slope) > 0.01 && (la < y1) !== (lb < y1)) {
            const fSplit = (y1 - (sd.yA - TOP_RIM)) / slope;
            if (fSplit > fa + 0.015 && fSplit < fb - 0.015) {
              emitBlock(sd, fa, fSplit, y0, Math.min(y1, la), y1, b.o, b.mat, scFn, true, leftO, b.o);
              emitBlock(sd, fSplit, fb, y0, y1, Math.min(y1, lb), b.o, b.mat, scFn, true, b.o, rightO);
              continue;
            }
          }
          emitBlock(sd, fa, fb, y0, Math.min(y1, la), Math.min(y1, lb), b.o, b.mat, scFn, true, leftO, rightO);
        }
      }
    };

    sides.forEach(sd => {
      buildCourses(sd, 0.75, 6, 2.45 / 6, scLow, false);
      const nUp = sd.yA > 22.05 || sd.yB > 22.05 ? 45 : 43;
      buildCourses(sd, 3.8, nUp, 18.1 / 43, scUp, true);
    });
  }
  const mbar = (F, s0, s1, y0, y1, o0, o1, mat, skipL, skipR) => {
    const P = (s, y, o) => fp(F, s, y, o);
    k.poly([P(s0, y0, o1), P(s1, y0, o1), P(s1, y1, o1), P(s0, y1, o1)], mat, 1);
    k.poly([P(s0, y1, o1), P(s1, y1, o1), P(s1, y1, o0), P(s0, y1, o0)], mat, 1);
    k.poly([P(s0, y0, o0), P(s1, y0, o0), P(s1, y0, o1), P(s0, y0, o1)], mat, 1);
    if (!skipL) k.poly([P(s0, y0, o0), P(s0, y0, o1), P(s0, y1, o1), P(s0, y1, o0)], mat, 1);
    if (!skipR) k.poly([P(s1, y0, o1), P(s1, y0, o0), P(s1, y1, o0), P(s1, y1, o1)], mat, 1);
  };
  const addMedal = (F, cs, cy) => {
    const N = 14, rOut = 0.575, rIn = 0.475, o0 = 0.02, o1 = 0.10, oRim = 0.135;
    const C = (r, i, o) => {
      const a = i / N * Math.PI * 2;
      return fp(F, cs + Math.cos(a) * r, cy + Math.sin(a) * r, o);
    };
    const ctr = fp(F, cs, cy, o1);
    for (let i = 0; i < N; i++) {
      const j = (i + 1) % N;
      k.poly([C(rOut, i, oRim), C(rOut, i, o0), C(rOut, j, o0), C(rOut, j, oRim)], medalMat, 1);
      k.poly([C(rIn, i, oRim), C(rOut, i, oRim), C(rOut, j, oRim), C(rIn, j, oRim)], medalHi, 1);
      k.poly([C(rIn, i, o1), C(rIn, i, oRim), C(rIn, j, oRim), C(rIn, j, o1)], medalMat, 1);
      k.poly([ctr, C(rIn, i, o1), C(rIn, j, o1)], medalMat, 1);
    }
    k.bar(F, cs - 0.045, cs + 0.045, cy - 0.27, cy + 0.28, oRim, medalHi, o1, 1);
    k.bar(F, cs - 0.17, cs + 0.17, cy + 0.17, cy + 0.24, oRim, medalHi, o1, 1);
    k.bar(F, cs - 0.20, cs + 0.20, cy - 0.03, cy + 0.04, oRim, medalHi, o1, 1);
    k.bar(F, cs - 0.16, cs + 0.16, cy - 0.26, cy - 0.19, oRim, medalHi, o1, 1);
  };
  const motto = ['抓机遇', '谋发展', '树特色', '上水平', '建名校'];
  const wordLens = [1.38, 1.56, 1.24, 1.62, 1.18, 1.48, 1.32, 1.58, 1.14];

  sides.filter(sd => sd.vis).forEach(sd => {
    const sc0 = scUp(3.8);
    const F = k.face(
      pt(sd.A[0] * sc0, sd.A[1] * sc0),
      pt(sd.B[0] * sc0, sd.B[1] * sc0),
      { lean: [3.8, -lkUp] }
    );
    const sMid = F.L / 2;
    for (let i = 0; i < 16; i++) {
      const f0 = 0.08 + i * 0.053 + hash(sd.idx, i, 1) * 0.008;
      const fw = 0.024 + hash(sd.idx, i, 2) * 0.018;
      const y0 = 3.42 + (hash(sd.idx, i, 3) - 0.5) * 0.04;
      const y1 = y0 + 0.11 + hash(sd.idx, i, 4) * 0.08;
      k.poly([
        sPt(sd, f0, y0, 0.012, scRed), sPt(sd, f0 + fw, y0, 0.012, scRed),
        sPt(sd, f0 + fw, y1, 0.012, scRed), sPt(sd, f0, y1, 0.012, scRed)
      ], redInk, 1);
    }
    addMedal(F, sMid, 20.6);
    let yCh = 19.3;
    const sCh = sMid + 0.34;
    motto.forEach((grp, gi) => {
      [...grp].forEach((ch, ci) => {
        k.text(F, sCh, yCh, 0.62, ch, {
          color: '#2c3338',
          font: '"STXingkai","华文行楷","STKaiti","KaiTi","SimHei",serif',
          weight: 'bold',
          out: 0.105,
          gap: 1.0
        });
        if (ci < 2) yCh -= 0.85;
      });
      if (gi < motto.length - 1) yCh -= 0.85 + 0.43; // last character center at 5.68, bottom at 5.37 (> 5.3)
    });
    const sM = sMid - 0.40;
    let yTop = 19.55;
    wordLens.forEach((wLen, wi) => {
      const yBot = yTop - wLen;
      k.bar(F, sM - 0.03, sM + 0.03, yBot + 0.05, yTop, 0.10, bronze, 0.02, 1);
      mbar(F, sM - 0.15, sM - 0.03, yTop - 0.06, yTop, 0.02, 0.10, bronze, false, true);
      let yCur = yTop - 0.19;
      let kIdx = 0;
      while (yCur > yBot + 0.15) {
        const r0 = hash(wi * 17 + sd.idx, kIdx, 31);
        const r1 = hash(wi * 17 + sd.idx, kIdx, 47);
        const th = r0 < 0.24 ? 0.085 : 0.048; // loop vs tooth height
        const ext = 0.085 + r1 * 0.065;
        if (r0 < 0.12) {
          mbar(F, sM - 0.03 - ext, sM - 0.03, yCur - th, yCur, 0.02, 0.10, bronze, false, true);
        } else if (r0 < 0.24) {
          mbar(F, sM + 0.03, sM + 0.03 + ext, yCur - th, yCur, 0.02, 0.10, bronze, true, false);
        } else if (r0 < 0.56) {
          mbar(F, sM - 0.03 - ext, sM - 0.03, yCur - th, yCur, 0.02, 0.10, bronze, false, true);
        } else if (r0 < 0.86) {
          mbar(F, sM + 0.03, sM + 0.03 + ext, yCur - th, yCur, 0.02, 0.10, bronze, true, false);
        } else {
          mbar(F, sM - 0.12, sM + 0.13, yCur - 0.048, yCur, 0.02, 0.10, bronze, false, false);
        }
        yCur -= 0.172 + hash(wi, kIdx, 59) * 0.028;
        kIdx++;
      }
      const tailRight = wi % 3 !== 2;
      if (tailRight) mbar(F, sM - 0.03, sM + 0.19, yBot, yBot + 0.065, 0.02, 0.10, bronze, false, false);
      else mbar(F, sM - 0.18, sM + 0.03, yBot, yBot + 0.065, 0.02, 0.10, bronze, false, false);
      yTop = yBot - 0.20;
    });
  });
  {
    const R_RING = 7.3;
    const Y_BASE = 0.75;
    const basePlan = [
      [0.30, -0.25], [0.30, 0.25], [0.16, 0.37],
      [-0.18, 0.36], [-0.30, 0.19], [-0.30, -0.20], [-0.15, -0.37]
    ];
    for (let si = 0; si < 8; si++) {
      const ang = (si + 0.5) * Math.PI / 4;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const cx = ca * R_RING, cz = -sa * R_RING;
      const erx = ca, erz = -sa, etx = -sa, etz = -ca;
      const h = 2.02 + hash(si, 1, 7) * 0.26; // 2.02 to 2.28 m high
      const wSc = 0.94 + hash(si, 2, 7) * 0.12;
      const dSc = 0.93 + hash(si, 3, 7) * 0.14;
      const nPts = si % 2 ? 7 : 6; // 6 to 7 irregular corners
      const raw = nPts === 7 ? basePlan : [basePlan[0], basePlan[1], basePlan[2], basePlan[3], [-0.30, 0.02], basePlan[6]];
      const scStone = y => 1.0 - 0.07 * (y - Y_BASE) / h;
      const corners = raw.map(([d0, w0], ci) => {
        const jD = ci < 2 ? 0 : (hash(si, ci, 11) - 0.5) * 0.05;
        const jW = ci < 2 ? 0 : (hash(si, ci, 13) - 0.5) * 0.05;
        const d = (d0 + jD) * dSc, w = (w0 + jW) * wSc;
        const yTop = Y_BASE + h + (hash(si, ci, 17) - 0.5) * 0.14;
        const at = y => {
          const sc = scStone(y);
          return pt3(cx + d * sc * erx + w * sc * etx, cz + d * sc * erz + w * sc * etz, y);
        };
        return { d, w, yTop, p0: at(Y_BASE), p2: at(yTop) };
      });

      const topPeak = pt3(
        cx + (hash(si, 4, 19) - 0.5) * 0.08,
        cz + (hash(si, 5, 19) - 0.5) * 0.08,
        Y_BASE + h + 0.06
      );
      for (let i = 0; i < nPts; i++) {
        const a = corners[i], b = corners[(i + 1) % nPts];
        const sMat = rockSides[(si + i) % rockSides.length];
        k.poly([a.p0, b.p0, b.p2, a.p2], sMat);
        k.poly([a.p2, b.p2, topPeak], rockTop);
      }
      const c0 = corners[0], c1 = corners[1];
      const outFace = k.face([c0.p0[0], c0.p0[1]], [c1.p0[0], c1.p0[1]], {
        lean: [Y_BASE, -0.07 * 0.30 * dSc / h]
      });
      const oMid = outFace.L / 2;
      const yEng = Y_BASE + h * 0.62;
      const strokes = [
        [oMid - 0.13, oMid + 0.13, yEng + 0.12, yEng + 0.165],
        [oMid - 0.025, oMid + 0.025, yEng - 0.18, yEng + 0.14],
        [oMid - 0.11, oMid + 0.11, yEng - 0.03, yEng + 0.015],
        [oMid - 0.09, oMid + 0.09, yEng - 0.19, yEng - 0.145]
      ];
      strokes.forEach(([s0, s1, y0, y1]) => {
        k.poly([
          fp(outFace, s0, y0, 0.014), fp(outFace, s1, y0, 0.014),
          fp(outFace, s1, y1, 0.014), fp(outFace, s0, y1, 0.014)
        ], engraveMat, 1);
      });
      const cp = pt(cx, cz);
      k.solid(cp[0], cp[1], 0.76 * wSc, 0.62 * dSc, Y_BASE, Y_BASE + h, outFace.yaw);
    }
  }
  k.solid(U, V, 1.9, 1.9, 0.75, 22.9, T);
  sides.forEach(sd => {
    const F = k.face(pt(sd.A[0], sd.A[1]), pt(sd.B[0], sd.B[1]));
    const p = F.at(F.L / 2, -0.3);
    k.solid(p[0], p[1], 2.7, 0.6, 0.75, 22.9, F.yaw);
  });
}
)(k, -210.4, 196, Math.PI / 2); k.light(-210.4 + 6, 196, 3, 16);
    const S = // Photo-spot sign ("I ♥ IMNU"), stretched-cloth sunshade shelter with planters, and metal notice board
({
  sign(k, U, V, T) {
    const c = Math.cos(T), s = Math.sin(T);
    const at = (x, z) => [U + x * c + z * s, V + x * s - z * c];
    const pt = (x, z, y) => [U + x * c + z * s, V + x * s - z * c, y];

    const redBase = k.plain('#c81e28'), redHeart = k.plain('#d3202a');
    const white = k.plain('#f4f1ea'), green = k.plain('#1d6b44');
    const stadium = (r, n) => {
      const pts = [];
      for (let i = 0; i <= n; i++) {
        const a = Math.PI / 2 - Math.PI * i / n;
        pts.push([1.95 + Math.cos(a) * r, Math.sin(a) * r]);
      }
      for (let i = 0; i <= n; i++) {
        const a = -Math.PI / 2 - Math.PI * i / n;
        pts.push([-1.95 + Math.cos(a) * r, Math.sin(a) * r]);
      }
      return pts;
    };
    const rIn = stadium(0.31, 7), rOut = stadium(0.35, 7), m = rOut.length;
    for (let i = 0; i < m; i++) {
      const j = (i + 1) % m;
      const a0 = rIn[i], a1 = rIn[j], b0 = rOut[i], b1 = rOut[j];
      k.poly([pt(a0[0], a0[1], 0), pt(a1[0], a1[1], 0), pt(a1[0], a1[1], 0.05), pt(a0[0], a0[1], 0.05)], redBase);
      k.poly([pt(a0[0], a0[1], 0.05), pt(a1[0], a1[1], 0.05), pt(b1[0], b1[1], 0.05), pt(b0[0], b0[1], 0.05)], redBase);
      k.poly([pt(b0[0], b0[1], 0.05), pt(b1[0], b1[1], 0.05), pt(b1[0], b1[1], 0.36), pt(b0[0], b0[1], 0.36)], redBase);
    }
    k.lid(rOut.map(([x, z]) => at(x, z)), 0.36, redBase);
    const F = k.face(at(-2.3, 0), at(2.3, 0));
    k.text(F, 2.3 - 1.05, 0.205, 0.17, '笃学求实', { color: '#f4f1ea', out: 0.365, gap: 2 });
    k.text(F, 2.3 + 1.05, 0.205, 0.17, '团结奋进', { color: '#f4f1ea', out: 0.365, gap: 2 });
    const disc2 = (cx, cy, r, n) => Array.from({ length: n }, (_, i) => {
      const a = 2 * Math.PI * i / n;
      return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
    });
    k.panel(F, disc2(2.3, 0.205, 0.12, 10), 0.34, 0.37, white);
    k.poly(disc2(0, 0.205, 0.088, 10).map(([x, y]) => pt(x, 0.374, y)), green, 1);
    k.poly(disc2(0, 0.205, 0.042, 6).map(([x, y]) => pt(x, 0.378, y)), white, 1);
    const put = (pts, x0, y0, o0, o1, mat) => k.panel(F, pts.map(([x, y]) => [2.3 + x0 + x, y0 + y]), o0, o1, mat);
    const bigI = [
      [0, 0], [0.42, 0], [0.42, 0.12], [0.31, 0.12],
      [0.31, 1.26], [0.42, 1.26], [0.42, 1.38], [0, 1.38],
      [0, 1.26], [0.11, 1.26], [0.11, 0.12], [0, 0.12]
    ];
    put(bigI, -2.09, 0.36, -0.14, 0.14, white);
    const hHalf = [
      [0.12, 0.17], [0.25, 0.38], [0.38, 0.60], [0.47, 0.80], [0.51, 0.97],
      [0.49, 1.15], [0.43, 1.30], [0.33, 1.40], [0.22, 1.42], [0.10, 1.34]
    ];
    const heart = [[0, 0], ...hHalf, [0, 1.15], ...hHalf.slice().reverse().map(([x, y]) => [-x, y])];
    put(heart, -1.10, 0.34, -0.17, 0.17, redHeart);
    const letI = [
      [0, 0], [0.36, 0], [0.36, 0.10], [0.265, 0.10],
      [0.265, 0.95], [0.36, 0.95], [0.36, 1.05], [0, 1.05],
      [0, 0.95], [0.095, 0.95], [0.095, 0.10], [0, 0.10]
    ];
    const letM = [
      [0, 0], [0.25, 0], [0.25, 0.09], [0.16, 0.11],
      [0.16, 0.83], [0.39, 0], [0.47, 0], [0.64, 0.80],
      [0.64, 0.11], [0.56, 0.09], [0.56, 0], [0.86, 0],
      [0.86, 0.09], [0.78, 0.11], [0.78, 0.94], [0.86, 0.96],
      [0.86, 1.05], [0.62, 1.05], [0.44, 0.34], [0.24, 1.05],
      [0, 1.05], [0, 0.96], [0.08, 0.94], [0.08, 0.11], [0, 0.09]
    ];
    const letN = [
      [0, 0], [0.24, 0], [0.24, 0.09], [0.16, 0.11],
      [0.16, 0.78], [0.46, 0], [0.54, 0], [0.54, 0.94],
      [0.62, 0.96], [0.62, 1.05], [0.38, 1.05], [0.38, 0.96],
      [0.46, 0.94], [0.46, 0.36], [0.23, 1.05], [0, 1.05],
      [0, 0.96], [0.08, 0.94], [0.08, 0.11], [0, 0.09]
    ];
    const letU = [
      [0.07, 0.30], [0.10, 0.16], [0.16, 0.05], [0.25, 0],
      [0.35, 0], [0.44, 0.06], [0.49, 0.17], [0.51, 0.30],
      [0.51, 0.94], [0.58, 0.96], [0.58, 1.05], [0.36, 1.05],
      [0.36, 0.96], [0.43, 0.94], [0.43, 0.30], [0.40, 0.18],
      [0.35, 0.12], [0.28, 0.11], [0.23, 0.16], [0.21, 0.29],
      [0.21, 0.94], [0.28, 0.96], [0.28, 1.05], [0, 1.05],
      [0, 0.96], [0.07, 0.94]
    ];
    put(letI, -0.51, 0.36, -0.14, 0.14, white);
    put(letM, -0.09, 0.36, -0.14, 0.14, white);
    put(letN, 0.83, 0.36, -0.14, 0.14, white);
    put(letU, 1.51, 0.36, -0.14, 0.14, white);

    k.solid(U, V, 4.6, 0.72, 0, 1.8, T);
  },

  shelter(k, U, V, T) {
    const c = Math.cos(T), s = Math.sin(T);
    const at = (x, z) => [U + x * c + z * s, V + x * s - z * c];
    const pt = (x, z, y) => [U + x * c + z * s, V + x * s - z * c, y];

    const steel = k.metal('#eef0f2'), cloth = k.plain('#f5f4ef');
    const woodSeat = k.plain('#9c6b3f'), woodBase = k.plain('#734d2c');
    const tubWood = k.plain('#7d512e'), tubRim = k.plain('#926138'), tubIn = k.plain('#5b3a20');
    const soil = k.plain('#3e2f22'), leaf = k.plain('#3d6f2c');
    k.column(U, V, 0, 3.0, 0.07, steel, 0.07, 8);
    k.column(U, V, 3.0, 3.9, 0.035, steel, 0.03, 6);
    const N = 12, Rmax = Math.hypot(2.1, 2.1), grid = [];
    for (let i = 0; i <= N; i++) {
      const sx = -1 + 2 * i / N, row = [];
      for (let j = 0; j <= N; j++) {
        const sz = -1 + 2 * j / N;
        const x = sx * (2.1 - 0.35 * (1 - sz * sz));
        const z = sz * (2.1 - 0.35 * (1 - sx * sx));
        const u = Math.min(1, Math.hypot(x, z) / Rmax);
        const y = 2.75 + 1.15 * Math.pow(1 - u, 2.2);
        row.push(pt(x, z, y));
      }
      grid.push(row);
    }
    for (let i = 0; i < N; i++) {
      for (let j = 0; j < N; j++) {
        const A = grid[i][j], B = grid[i + 1][j], C = grid[i + 1][j + 1], D = grid[i][j + 1];
        k.poly([D, C, B, A], cloth);
        k.poly([A, B, C, D], cloth);
      }
    }
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        k.beam(pt(0, 0, 2.2), pt(sx * 2.1, sz * 2.1, 2.75), 0.05, 0.05, steel, 1);
      }
    }
    k.column(U, V, 0, 0.39, 0.50, woodBase, 0.50, 10);
    k.column(U, V, 0.39, 0.45, 0.75, woodSeat, 0.75, 12);
    for (let i = 0; i < 12; i++) {
      const a0 = 2 * Math.PI * i / 12, a1 = 2 * Math.PI * (i + 1) / 12;
      const c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
      k.poly([
        [U + c0 * 0.50, V + s0 * 0.50, 0.39],
        [U + c1 * 0.50, V + s1 * 0.50, 0.39],
        [U + c1 * 0.75, V + s1 * 0.75, 0.39],
        [U + c0 * 0.75, V + s0 * 0.75, 0.39]
      ], woodSeat);
    }
    const sq = (cx, cz, r) => [[cx - r, cz + r], [cx + r, cz + r], [cx + r, cz - r], [cx - r, cz - r]];
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const tx = sx * 2.2, tz = sz * 2.2;
        const B = sq(tx, tz, 0.40), A = sq(tx, tz, 0.46), C = sq(tx, tz, 0.40);
        for (let i = 0; i < 4; i++) {
          const j = (i + 1) % 4;
          k.poly([pt(B[i][0], B[i][1], 0), pt(B[j][0], B[j][1], 0), pt(A[j][0], A[j][1], 0.60), pt(A[i][0], A[i][1], 0.60)], tubWood);
          k.poly([pt(A[i][0], A[i][1], 0.60), pt(A[j][0], A[j][1], 0.60), pt(C[j][0], C[j][1], 0.60), pt(C[i][0], C[i][1], 0.60)], tubRim);
          k.poly([pt(C[j][0], C[j][1], 0.54), pt(C[i][0], C[i][1], 0.54), pt(C[i][0], C[i][1], 0.60), pt(C[j][0], C[j][1], 0.60)], tubIn);
        }
        k.poly(C.map(([x, z]) => pt(x, z, 0.54)), soil);
        const [tu, tv] = at(tx, tz);
        k.solid(tu, tv, 0.92, 0.92, 0, 0.6, T);
        k.ball(tu, tv, 0.48, 0.38, 0.56, leaf, 7, 4);
      }
    }
  },

  board(k, U, V, T) {
    const c = Math.cos(T), s = Math.sin(T);
    const at = (x, z) => [U + x * c + z * s, V + x * s - z * c];
    const pt = (x, z, y) => [U + x * c + z * s, V + x * s - z * c, y];

    const body = k.metal('#4f6478'), trim = k.metal('#3d5063');
    const poster = k.plain('#dbe9f6'), red = k.plain('#c82028');
    const ink = k.plain('#495e74'), subInk = k.plain('#677d94');
    for (const sx of [-1.25, 1.25]) {
      const [pu, pv] = at(sx, 0);
      k.box(pu, pv, 0, 0.22, 0.05, 0.22, trim, T, 1);
      k.box(pu, pv, 0.05, 0.10, 2.10, 0.10, body, T, 1);
    }
    const [bu, bv] = at(0, -0.02);
    k.box(bu, bv, 0.75, 2.40, 1.40, 0.06, body, T, 1);
    const [fu, fv] = at(0, 0.045);
    k.box(fu, fv, 2.05, 2.40, 0.10, 0.07, trim, T, 1);
    k.box(fu, fv, 0.75, 2.40, 0.10, 0.07, trim, T, 1);
    for (const sx of [-1.15, 1.15]) {
      const [su, sv] = at(sx, 0.045);
      k.box(su, sv, 0.85, 0.10, 1.20, 0.07, trim, T, 1);
    }
    const F = k.face(at(-1.3, 0), at(1.3, 0));
    k.poly([pt(-1.10, 0.025, 0.85), pt(1.10, 0.025, 0.85), pt(1.10, 0.025, 2.05), pt(-1.10, 0.025, 2.05)], poster);
    k.text(F, 1.3, 1.88, 0.16, '通知公告', { color: '#c82028', out: 0.04, gap: 1.35 });
    const line = (x0, x1, y, h, mat) => k.poly([pt(x0, 0.035, y), pt(x1, 0.035, y), pt(x1, 0.035, y + h), pt(x0, 0.035, y + h)], mat, 1);
    line(-0.92, 0.92, 1.72, 0.032, red);
    for (const [x0, w, y, mat] of [
      [-0.95, 0.62, 1.54, ink], [-0.95, 0.82, 1.38, subInk], [-0.95, 0.76, 1.22, subInk], [-0.95, 0.54, 1.06, subInk],
      [0.12, 0.66, 1.54, ink], [0.12, 0.83, 1.38, subInk], [0.12, 0.72, 1.22, subInk], [0.12, 0.58, 1.06, subInk]
    ]) line(x0, x0 + w, y, 0.038, mat);
    const rx = 1.55, rz = 0.32, y0 = 2.14, y1 = 2.18, y2 = 2.30;
    k.poly([pt(-rx, rz, y1), pt(rx, rz, y1), pt(rx, 0, y2), pt(-rx, 0, y2)], trim);
    k.poly([pt(rx, -rz, y1), pt(-rx, -rz, y1), pt(-rx, 0, y2), pt(rx, 0, y2)], trim);
    k.poly([pt(-rx, rz, y0), pt(rx, rz, y0), pt(rx, rz, y1), pt(-rx, rz, y1)], body, 1);
    k.poly([pt(rx, -rz, y0), pt(-rx, -rz, y0), pt(-rx, -rz, y1), pt(rx, -rz, y1)], body, 1);
    k.poly([pt(-rx, -rz, y0), pt(rx, -rz, y0), pt(rx, rz, y0), pt(-rx, rz, y0)], trim);
    k.poly([pt(rx, rz, y0), pt(rx, -rz, y0), pt(rx, -rz, y1), pt(rx, 0, y2), pt(rx, rz, y1)], trim);
    k.poly([pt(-rx, -rz, y0), pt(-rx, rz, y0), pt(-rx, rz, y1), pt(-rx, 0, y2), pt(-rx, -rz, y1)], trim);

    k.solid(U, V, 2.6, 0.24, 0, 2.3, T);
  }
});
    for (const v of [187.5, 196.6, 205.7]) S.shelter(sized(-256.4, v, .9), -256.4, v, Math.PI / 2);
    // letters "I love IMNU", measured in photos no. 31 and 14: s along the front from its left (north) end, y above the ground
    { const F = k.face([-123.1, 92.2], [-122.7, 87.5]), red = k.plain('#d22a2c'), hr = k.plain('#da2f38'), white = k.plain('#fdfaf4'), gn = k.plain('#2c6e4a'), pale = k.plain('#dfe6dd'), Y = .3, D0 = -.42, L = F.L, q = (a, o0, o1, m) => k.panel(F, a, o0, o1, m), arc = (x, y, r, a, b, n) => Array.from({ length: n + 1 }, (_, i) => { const t = (a + (b - a) * i / n) * Math.PI / 180; return [x + Math.cos(t) * r, y + Math.sin(t) * r]; });
      q([...arc(.14, .14, .14, 180, 270, 4), ...arc(L - .14, .14, .14, 270, 360, 4), ...arc(L - .14, Y - .14, .14, 0, 90, 4), ...arc(.14, Y - .14, .14, 90, 180, 4)], D0, 0, red);
      const lt = a => q(a, -.24, -.13, white);
      lt([[.315, Y], [.759, Y], [.759, .388], [.654, .4], [.654, 1.07], [.759, 1.082], [.759, 1.17], [.315, 1.17], [.315, 1.082], [.428, 1.07], [.428, .4], [.315, .388]]);
      lt([[1.672, Y], [2.012, Y], [2.012, .365], [1.925, .378], [1.925, .862], [2.012, .875], [2.012, .94], [1.672, .94], [1.672, .875], [1.765, .862], [1.765, .378], [1.672, .365]]);
      lt([[2.09, Y], [2.35, Y], [2.35, .365], [2.275, .38], [2.275, .74], [2.44, Y], [2.53, Y], [2.66, .7], [2.66, .38], [2.585, .365], [2.585, Y], [2.944, Y], [2.944, .365], [2.845, .38], [2.845, .86], [2.91, .875], [2.91, .94], [2.69, .94], [2.55, .56], [2.385, .94], [2.09, .94], [2.09, .875], [2.165, .86], [2.165, .38], [2.09, .365]]);
      lt([[2.985, Y], [3.242, Y], [3.242, .365], [3.165, .38], [3.165, .77], [3.475, Y], [3.595, Y], [3.595, .86], [3.655, .875], [3.655, .94], [3.4, .94], [3.4, .875], [3.475, .86], [3.475, .57], [3.21, .94], [2.965, .94], [2.965, .875], [3.055, .86], [3.055, .38], [2.985, .365]]);
      lt([[3.721, .95], [3.721, .885], [3.8, .87], [3.8, .5], [3.84, .39], [3.92, .325], [4.05, Y], [4.17, .325], [4.26, .4], [4.31, .52], [4.31, .87], [4.418, .885], [4.418, .95], [4.163, .95], [4.163, .885], [4.235, .87], [4.235, .53], [4.19, .43], [4.11, .39], [4.04, .41], [3.99, .5], [3.99, .87], [4.058, .885], [4.058, .95]]);
      const h = [[0, .33], [.1, .41], [.22, .53], [.32, .66], [.38, .8], [.4, .93], [.38, 1.04], [.32, 1.12], [.23, 1.165], [.13, 1.155], [.05, 1.1]]; q([...h.map(([x, y]) => [1.2 + x, y]), [1.2, 1.03], ...h.slice(1).reverse().map(([x, y]) => [1.2 - x, y])], -.33, -.1, hr); for (const s of [1.12, 1.28]) k.bar(F, s - .02, s + .02, Y, .47, -.18, red, -.24, 1);
      [...'献身求实'].forEach((w, i) => k.text(F, .82 + i * .317, .15, .19, w, { color: '#fff9ee', out: .02, font: '"SimHei","Microsoft YaHei",sans-serif', weight: 700 })); [...'团结奋进'].forEach((w, i) => k.text(F, 2.956 + i * .328, .15, .19, w, { color: '#fff9ee', out: .02, font: '"SimHei","Microsoft YaHei",sans-serif', weight: 700 }));
      const ci = (r, n) => Array.from({ length: n }, (_, i) => [2.36 + Math.cos(i / n * 6.28318) * r, .15 + Math.sin(i / n * 6.28318) * r]); q(ci(.118, 20), 0, .02, pale); q(ci(.072, 16), .02, .03, gn); q([[-0.136,1.0],[-0.233,0.976],[-0.329,0.929],[-0.39,0.861],[-0.411,0.785],[-0.32,0.781],[-0.267,0.807],[-0.206,0.831],[-0.21,0.717],[-0.269,0.724],[-0.32,0.781],[-0.411,0.785],[-0.404,0.717],[-0.367,0.663],[-0.308,0.631],[0.073,0.631],[0.073,0.834],[0.129,0.8],[0.173,0.756],[0.187,0.7],[0.175,0.641],[0.136,0.586],[0.087,0.554],[0.003,0.541],[-0.351,0.537],[-0.351,0.458],[-0.206,0.458],[-0.206,0.354],[-0.351,0.354],[-0.351,0.286],[-0.205,0.286],[-0.205,0.188],[-0.351,0.188],[-0.351,0.115],[-0.201,0.115],[-0.201,0.015],[-0.351,0.015],[-0.351,-0.064],[0.108,-0.055],[0.147,-0.073],[0.157,-0.11],[0.147,-0.155],[-0.351,-0.163],[-0.351,-0.236],[-0.283,-0.281],[-0.283,-0.332],[-0.378,-0.345],[-0.458,-0.394],[-0.512,-0.456],[-0.537,-0.488],[-0.28,-0.48],[0.217,-0.467],[0.28,-0.487],[0.297,-0.545],[0.281,-0.597],[0.231,-0.632],[0.164,-0.671],[0.112,-0.742],[0.051,-0.812],[-0.023,-0.835],[-0.094,-0.812],[-0.161,-0.734],[-0.222,-0.671],[-0.28,-0.654],[-0.346,-0.643],[-0.4,-0.577],[-0.54,-0.581],[-0.514,-0.661],[-0.451,-0.732],[-0.381,-0.767],[-0.318,-0.787],[-0.273,-0.86],[-0.213,-0.938],[-0.133,-0.984],[-0.066,-0.996],[0.021,-0.996],[0.094,-0.972],[0.164,-0.909],[0.226,-0.813],[0.269,-0.776],[0.353,-0.741],[0.414,-0.679],[0.444,-0.59],[0.441,-0.501],[0.407,-0.416],[0.346,-0.352],[0.266,-0.323],[0.147,-0.321],[0.101,-0.309],[0.091,-0.245],[0.283,-0.236],[0.285,-0.137],[0.264,-0.057],[0.217,0.003],[0.156,0.034],[0.091,0.046],[0.084,0.441],[0.182,0.471],[0.266,0.547],[0.309,0.641],[0.315,0.725],[0.283,0.81],[0.217,0.876],[0.136,0.92],[0.094,0.949],[0.059,1.0]].map(([x, y]) => [2.36 + x * .062, .15 + y * .062]), .03, .04, white);
      const c = F.at ? F.at(L / 2, -.2) : [-122.7, 89.9]; k.solid(c[0], c[1], L, .5, 0, 1.1, Math.atan2(-4.7, .4)); }
    // direction pillar and blue help post on the other side of the junction, street lamps with a red bow and two white banners (photo no. 31)
    { const P = ((k) => {
  // Local frame: (U, V) on ground, T turn in radians; local +x right, +z back, front faces -z
  const frame = (U, V, T = 0) => {
    const c = Math.cos(T), s = Math.sin(T);
    const pt = (x, z) => [U + x * c - z * s, V + x * s + z * c];
    const p3 = (x, y, z) => { const q = pt(x, z); return [q[0], q[1], y]; };
    const face = (x0, z0, x1, z1) => k.face(pt(x0, z0), pt(x1, z1));
    const box = (x, y, z, w, h, d, mat, sm) => {
      const q = pt(x, z);
      k.box(q[0], q[1], y, w, h, d, mat, T, sm ?? (Math.min(w, h, d) < .3 ? 1 : 0));
    };
    return { pt, p3, face, box, T };
  };

  // Closed rectangular prism in local frame with per-face materials (all faces CCW from outside)
  const cbox = (f, x0, x1, y0, y1, z0, z1, mFront, mSide, mTop = mSide, mBack = mFront, sm = 1) => {
    const P = f.p3;
    k.poly([P(x0, y0, z0), P(x1, y0, z0), P(x1, y1, z0), P(x0, y1, z0)], mFront, sm); // front (-z)
    k.poly([P(x1, y0, z1), P(x0, y0, z1), P(x0, y1, z1), P(x1, y1, z1)], mBack, sm);  // back (+z)
    k.poly([P(x1, y0, z0), P(x1, y0, z1), P(x1, y1, z1), P(x1, y1, z0)], mSide, sm);  // right (+x)
    k.poly([P(x0, y0, z1), P(x0, y0, z0), P(x0, y1, z0), P(x0, y1, z1)], mSide, sm);  // left (-x)
    k.poly([P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1)], mTop, sm);   // top (+y)
    if (y0 > .01) k.poly([P(x0, y0, z1), P(x1, y0, z1), P(x1, y0, z0), P(x0, y0, z0)], mSide, sm); // bottom (-y)
  };

  // Lathe around vertical axis at (u, v); profile [[r, y], ...] from bottom to top, outside CCW
  const lathe = (u, v, prof, mat, n = 12, sm = 1) => {
    const P = (a, r, y) => [u + Math.cos(a) * r, v + Math.sin(a) * r, y];
    for (let j = 0; j + 1 < prof.length; j++) {
      const [r0, y0] = prof[j], [r1, y1] = prof[j + 1];
      if (r0 < 1e-4 && r1 < 1e-4) continue;
      for (let i = 0; i < n; i++) {
        const a = i / n * Math.PI * 2, b = (i + 1) / n * Math.PI * 2;
        if (r0 < 1e-4) k.poly([[u, v, y0], P(b, r1, y1), P(a, r1, y1)], mat, sm);
        else if (r1 < 1e-4) k.poly([P(a, r0, y0), P(b, r0, y0), [u, v, y1]], mat, sm);
        else k.poly([P(a, r0, y0), P(b, r0, y0), P(b, r1, y1), P(a, r1, y1)], mat, sm);
      }
    }
  };

  // Round tube along a 2D path [[x, y], ...] in local plane z = zc (CCW from outside)
  const utube = (f, pts, zc, r, mat, n = 8, sm = 1) => {
    const m = pts.length;
    const norm = (dx, dy) => { const l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; };
    const rings = pts.map((p, i) => {
      const t0 = i > 0 ? norm(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : norm(pts[1][0] - p[0], pts[1][1] - p[1]);
      const t1 = i + 1 < m ? norm(pts[i + 1][0] - p[0], pts[i + 1][1] - p[1]) : norm(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]);
      const t = norm(t0[0] + t1[0], t0[1] + t1[1]), nx = -t[1], ny = t[0];
      return Array.from({ length: n }, (_, j) => {
        const a = j / n * Math.PI * 2;
        return f.p3(p[0] + Math.cos(a) * r * nx, p[1] + Math.cos(a) * r * ny, zc - Math.sin(a) * r);
      });
    });
    for (let i = 0; i + 1 < m; i++) {
      for (let j = 0; j < n; j++) {
        const j1 = (j + 1) % n;
        k.poly([rings[i][j], rings[i][j1], rings[i + 1][j1], rings[i + 1][j]], mat, sm);
      }
    }
  };

  // 2D arc and disc helpers for k.panel outlines [[s, y], ...]
  const arc = (cx, cy, r, a0, a1, n = 8) => Array.from({ length: n + 1 }, (_, i) => {
    const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  });
  const disc = (cx, cy, r, n = 10) => arc(cx, cy, r, 0, 360 - 360 / n, n - 1);
  const arcBand = (cx, cy, r0, r1, a0, a1, n = 5) => [...arc(cx, cy, r1, a0, a1, n), ...arc(cx, cy, r0, a1, a0, n)];

  return {
    // 1. Direction pillar: 0.62 wide, 0.22 deep, 2.00 high
    sign: (U, V, T = 0) => {
      const f = frame(U, V, T);
      const body = k.plain('#dfe3e6'), side = k.plain('#c4cacf'), green = k.plain('#1f8a63');
      const frameDark = k.plain('#80888d'), greyTxt = k.plain('#9aa3a8'), rule = k.plain('#b8c0c5');
      const qrDark = k.plain('#555c60'), cloud = k.plain('#c3c9cd'), wh = k.plain('#f0f4f5');

      cbox(f, -.31, .31, 0, 2.00, -.11, .11, body, side, side, body, 1);
      const F = f.face(-.31, -.11, .31, -.11);

      // Top inset frame around street name at y 1.80
      k.bar(F, .09, .53, 1.89, 1.91, .010, frameDark, 0);
      k.bar(F, .09, .53, 1.71, 1.73, .010, frameDark, 0);
      k.bar(F, .09, .11, 1.73, 1.89, .010, frameDark, 0);
      k.bar(F, .51, .53, 1.73, 1.89, .010, frameDark, 0);
      k.text(F, .31, 1.80, .13, '———', { color: '#2f3437', out: .012, gap: 1.08 });

      // Green direction band y 1.50..1.68 with white text
      k.bar(F, 0, .62, 1.50, 1.68, .010, green, 0);
      k.text(F, .31, 1.59, .11, '→ 图书馆', { color: '#f3f7f5', out: .018, gap: 1.0 });

      // Five groups of tiny grey text bars (0.02 high) separated by thin rules (y 0.62..1.42)
      const groups = [
        { ys: [[1.40, .15], [1.36, .13]], rule: 1.33, arrow: 0 },
        { ys: [[1.28, .14], [1.24, .22], [1.20, .27]], rule: 1.17, arrow: 1.24 },
        { ys: [[1.12, .29], [1.08, .32], [1.04, .17]], rule: 1.01, arrow: 1.08 },
        { ys: [[.96, .19], [.91, .26], [.86, .21]], rule: .82, arrow: .91 },
        { ys: [[.76, .18], [.70, .29], [.64, .22]], rule: 0, arrow: .70 }
      ];
      for (const g of groups) {
        for (const [y, len] of g.ys) k.bar(F, .17, .17 + len, y, y + .02, .008, greyTxt, 0);
        if (g.arrow) k.bar(F, .10, .14, g.arrow, g.arrow + .02, .008, rule, 0);
        if (g.rule) k.bar(F, .10, .54, g.rule, g.rule + .008, .006, rule, 0);
      }

      // Small green round mark and dark square QR code near the bottom right (y 0.45)
      k.panel(F, disc(.36, .45, .042, 10), 0, .008, green);
      k.panel(F, disc(.36, .45, .020, 8), .008, .012, wh);
      k.bar(F, .44, .54, .40, .50, .008, qrDark, 0);
      k.bar(F, .455, .485, .455, .485, .011, body, .006);
      k.bar(F, .50, .525, .415, .44, .011, body, .006);

      // Pale grey curved cloud lines at lower left
      k.panel(F, arcBand(0, .38, .055, .078, -65, 65, 5), 0, .008, cloud);
      k.panel(F, arcBand(0, .38, .115, .138, -60, 65, 5), 0, .008, cloud);
      k.panel(F, arcBand(0, .15, .055, .078, -50, 70, 5), 0, .008, cloud);
      k.panel(F, arcBand(0, .15, .115, .138, -40, 70, 5), 0, .008, cloud);

      k.solid(U, V, .62, .22, 0, 2.00, T);
    },

    // 2. Blue help post: 0.36 wide, 0.30 deep, 1.94 high
    phone: (U, V, T = 0) => {
      const f = frame(U, V, T);
      const blue = k.plain('#2f6fd0'), side = k.plain('#2558a8'), ring = k.plain('#243245');
      const lamp = k.glow('#5aa9ff'), blk = k.plain('#1e2226'), blkHi = k.plain('#343a40');
      const scr = k.plain('#d6e2f0'), bezel = k.plain('#334254'), eye = k.plain('#0c0f12');
      const lensRing = k.plain('#5b646d'), wh = k.plain('#e2ebf5');

      // Main blue body y 0..1.84
      cbox(f, -.18, .18, 0, 1.84, -.15, .15, blue, side, side, blue, 1);

      // Top 0.10 m: dark ring y 1.84..1.91, glowing light blue lamp, blue cap y 1.91..1.94
      cbox(f, -.17, .17, 1.84, 1.91, -.14, .14, ring, ring, ring, ring, 1);
      cbox(f, -.05, .05, 1.845, 1.905, -.156, -.10, lamp, lamp, lamp, lamp, 1);
      cbox(f, -.18, .18, 1.91, 1.94, -.15, .15, side, side, side, side, 1);

      const F = f.face(-.18, -.15, .18, -.15);

      // Pale screen 0.18 x 0.11 centered at y 1.30
      k.bar(F, .08, .28, 1.235, 1.365, .008, bezel, 0);
      k.bar(F, .09, .27, 1.245, 1.355, .014, scr, .006);

      // Protruding black device y 1.00..1.24, 0.28 wide, sticking out 0.10, with round camera eye
      k.bar(F, .04, .32, 1.00, 1.24, .10, blk, 0);
      k.bar(F, .10, .26, 1.02, 1.22, .112, blkHi, .095);
      k.panel(F, disc(.18, 1.08, .034, 10), .110, .120, lensRing);
      k.panel(F, disc(.18, 1.08, .021, 8), .120, .126, eye);
      k.bar(F, .13, .23, 1.15, 1.19, .120, eye, .110);

      // Small white word line below at y 0.86
      k.bar(F, .10, .26, .848, .872, .008, wh, 0);

      k.solid(U, V, .36, .30, 0, 1.94, T);
    },

    // 3. Camera pole: grey round pole 4.15 high, sloped arm, hanging dome, rear box, bullet camera
    camera: (U, V, T = 0) => {
      const f = frame(U, V, T);
      const pole = k.metal('#8d989f'), darkGrey = k.metal('#747f86'), boxMat = k.metal('#9aa3a9');
      const wh = k.plain('#e9edef'), cap = k.plain('#d5dce0'), eye = k.plain('#171b1f');

      // Base collar and round pole r = 0.065, h = 4.15
      k.column(U, V, 0, .05, .095, darkGrey, .085, 10);
      k.column(U, V, 0, 4.15, .065, pole, .065, 12);

      // Pole clamp and sloped arm (0.75 m to +x, rising 0.12 m, thickness 0.09)
      f.box(0, 3.94, 0, .17, .20, .16, darkGrey, 1);
      k.beam(f.p3(0, 4.05, 0), f.p3(.75, 4.17, 0), .09, .09, pole, 1);

      // Hanging white dome camera at arm end (x = 0.68), down to y 3.65 (body 0.20 wide, 0.32 high)
      const [du, dv] = f.pt(.68, 0);
      lathe(du, dv, [
        [0, 3.65], [.045, 3.66], [.080, 3.69], [.098, 3.74], [.100, 3.80],
        [.100, 3.94], [.090, 3.97], [.055, 3.99], [.038, 4.01], [.038, 4.16], [0, 4.16]
      ], wh, 12, 1);
      // White top cap flange on dome
      lathe(du, dv, [[0, 3.94], [.104, 3.94], [.104, 3.98], [.060, 4.00], [0, 4.00]], cap, 12, 1);
      // Black camera eyes on front of hanging dome
      const Fd = f.face(.58, -.10, .78, -.10);
      k.panel(Fd, disc(.10, 3.75, .042, 10), -.02, .014, eye);
      k.bar(Fd, .045, .155, 3.84, 3.92, .012, eye, -.02);

      // Grey control box y 2.0..2.42 behind the pole (+z): 0.40 wide, 0.42 high, 0.18 deep
      f.box(0, 2.00, .155, .40, .42, .18, boxMat, 1);
      f.box(0, 2.41, .155, .44, .03, .21, darkGrey, 1);
      f.box(0, 2.07, .01, .18, .035, .17, darkGrey, 1);
      f.box(0, 2.31, .01, .18, .035, .17, darkGrey, 1);

      // Small white bullet camera pointing right (+x) at y 2.42
      k.beam(f.p3(.04, 2.38, -.03), f.p3(.14, 2.42, -.04), .035, .035, cap, 1);
      k.beam(f.p3(.11, 2.45, -.04), f.p3(.31, 2.41, -.04), .085, .085, wh, 1);
      k.beam(f.p3(.13, 2.49, -.04), f.p3(.34, 2.445, -.04), .095, .03, wh, 1);
      k.beam(f.p3(.29, 2.414, -.04), f.p3(.33, 2.406, -.04), .065, .065, eye, 1);

      k.solid(U, V, .42, .34, 0, 4.15, T);
    },

    // 4. Waste bin: 0.80 wide, 0.42 deep, 0.74 high
    bin: (U, V, T = 0) => {
      const f = frame(U, V, T);
      const teal = k.metal('#3d7f97'), boxMat = k.metal('#d5d8d6'), rim = k.metal('#c2c7c5');
      const door = k.plain('#dcdfdd'), gap = k.plain('#3b4245'), rec = k.plain('#277b59');

      // Two upside-down U rounded tube frames (front z = -0.185, back z = +0.185, r = 0.025 -> outer 0.80 x 0.42 x 0.74)
      const uPath = [
        [-.375, 0],
        ...arc(-.340, .680, .035, 180, 90, 3),
        ...arc(.340, .680, .035, 90, 0, 3),
        [.375, 0]
      ];
      utube(f, uPath, -.185, .025, teal, 8, 1);
      utube(f, uPath, .185, .025, teal, 8, 1);

      // Flat roof slab between U-frames at y 0.68..0.738 (open gap underneath at y 0.56..0.68)
      f.box(0, .682, 0, .70, .056, .37, teal, 1);

      // Light grey bin box y 0.08..0.56, 0.70 wide, with top/bottom rims
      f.box(0, .08, 0, .70, .48, .36, boxMat, 1);
      f.box(0, .53, 0, .71, .03, .38, rim, 1);
      f.box(0, .08, 0, .71, .03, .38, rim, 1);

      // Front doors, thin dark gaps, recycling mark on left door, short dark line on right door
      const F = f.face(-.35, -.18, .35, -.18);
      k.bar(F, 0, .03, .08, .56, .014, rim, 0);
      k.bar(F, .67, .70, .08, .56, .014, rim, 0);
      k.bar(F, .04, .342, .115, .525, .012, door, 0);
      k.bar(F, .358, .66, .115, .525, .012, door, 0);
      // Thin dark gaps around and between doors
      k.bar(F, .342, .358, .116, .524, .009, gap, 0);
      k.bar(F, .03, .042, .116, .524, .009, gap, 0);
      k.bar(F, .658, .67, .116, .524, .009, gap, 0);
      k.bar(F, .03, .67, .105, .116, .009, gap, 0);
      k.bar(F, .03, .67, .524, .534, .009, gap, 0);

      // Green recycling mark on left door (three-arrow triangle from small bars centered at s 0.19, y 0.40)
      for (const deg of [30, 150, 270]) {
        const a = deg * Math.PI / 180, ux = Math.cos(a), uy = Math.sin(a), tx = -uy, ty = ux;
        const P = (r, t) => [.19 + ux * r + tx * t, .40 + uy * r + ty * t];
        k.panel(F, [P(.030, -.036), P(.050, -.036), P(.050, .032), P(.056, .032), P(.040, .048), P(.024, .032), P(.030, .032)], .010, .018, rec);
      }
      // Small lock dot on left door and short dark line on right door
      k.bar(F, .055, .073, .30, .318, .018, gap, .010);
      k.bar(F, .50, .515, .21, .31, .018, gap, .010);

      k.solid(U, V, .80, .42, 0, .74, T);
    },

    // 5. Electric cabinet: 0.62 x 0.62, y 0.14..1.50, on brown-grey vented plinth y 0..0.14
    cabinet: (U, V, T = 0) => {
      const f = frame(U, V, T);
      const body = k.metal('#c3cacb'), roof = k.metal('#b0b8ba');
      const plinth = k.plain('#6d5f55'), vent = k.plain('#342d28');
      const dark = k.plain('#33383a'), gap = k.plain('#464d50');

      // Brown-grey plinth y 0..0.14 with front vent grille
      f.box(0, 0, 0, .58, .14, .58, plinth, 1);
      const Fp = f.face(-.29, -.29, .29, -.29);
      k.bar(Fp, .05, .53, .025, .115, .008, vent, 0);
      for (const s of [.17, .28, .39]) k.bar(Fp, s, s + .02, .025, .115, .014, plinth, .006);
      for (const y of [.05, .085]) k.bar(Fp, .05, .53, y, y + .012, .013, plinth, .006);

      // Main square cabinet body y 0.14..1.50 and slightly larger flat roof y 1.50..1.55
      f.box(0, .14, 0, .62, 1.36, .62, body, 0);
      f.box(0, 1.50, 0, .68, .05, .68, roof, 1);

      const F = f.face(-.31, -.31, .31, -.31);
      // Thin dark door gaps and latch handle
      k.bar(F, .035, .048, .19, 1.45, .008, gap, 0);
      k.bar(F, .572, .585, .19, 1.45, .008, gap, 0);
      k.bar(F, .035, .585, 1.45, 1.462, .008, gap, 0);
      k.bar(F, .035, .585, .178, .19, .008, gap, 0);
      k.bar(F, .52, .55, .78, .88, .022, gap, 0);

      // Warning triangle (0.20 high, centered at y 1.15) with small lightning flash inside
      const A = [.195, 1.05], B = [.425, 1.05], C = [.31, 1.25];
      const A2 = [.222, 1.066], B2 = [.398, 1.066], C2 = [.31, 1.218];
      k.panel(F, [A, B, B2, A2], 0, .010, dark);
      k.panel(F, [B, C, C2, B2], 0, .010, dark);
      k.panel(F, [C, A, A2, C2], 0, .010, dark);
      k.panel(F, [[.316, 1.182], [.296, 1.132], [.311, 1.132], [.300, 1.085], [.326, 1.142], [.310, 1.142]], 0, .010, dark);

      // Small line of warning text under the triangle
      k.text(F, .31, .99, .042, '当心触电', { color: '#33383a', out: .010, gap: 1.08 });

      k.solid(U, V, .62, .62, 0, 1.55, T);
    },

    // 6. Tall round tapered steel mast: 15 m high, joint ring at 6.7 m, foot flange + bolts, 3 floodlights at top
    mast: (U, V) => {
      const f = frame(U, V, 0);
      const steel = k.metal('#b9c4cb'), flange = k.metal('#9da8b0'), bolt = k.metal('#6a747b');
      const barMat = k.metal('#8f9aa2'), hood = k.metal('#5a636a');

      // Foot flange plate 0.60 x 0.60 x 0.05 with 8 anchor bolts
      f.box(0, 0, 0, .60, .05, .60, flange, 1);
      for (const [bx, bz] of [[-.23, -.23], [.23, -.23], [-.23, .23], [.23, .23], [-.24, 0], [.24, 0], [0, -.24], [0, .24]]) {
        f.box(bx, .05, bz, .035, .04, .035, bolt, 1);
      }

      // Tapered steel shaft: r 0.21 at ground -> 0.17 at 6.7 m (joint ring) -> 0.10 at 15 m
      lathe(U, V, [
        [.21, .05], [.171, 6.65], [.196, 6.66], [.196, 6.75], [.17, 6.76], [.10, 15.0], [0, 15.0]
      ], steel, 14, 0);

      // Small side access hatch near base
      f.box(-.19, .55, 0, .06, .65, .14, flange, 1);

      // Crossbar 1.6 m long at y 15 m with three small floodlight boxes
      f.box(0, 14.94, 0, 1.60, .08, .08, barMat, 1);
      for (const lx of [-.65, 0, .65]) {
        f.box(lx, 15.02, 0, .05, .10, .05, barMat, 1);
        f.box(lx, 15.10, 0, .30, .22, .14, hood, 1);
        f.box(lx, 15.13, -.075, .24, .16, .03, k.M.LAMP, 1);
      }

      k.solid(U, V, .60, .60, 0, 15.0, 0);
    },

    // 7. Small dark red house-shaped lawn sign: 0.35 wide, 0.46 high, 0.05 deep, on 0.08 legs
    house: (U, V, T = 0) => {
      const f = frame(U, V, T);
      const wh = k.plain('#e6eaee'), red = k.plain('#5e1f22'), leg = k.metal('#4d4644');

      // Two short legs 0.08 high
      f.box(-.07, 0, 0, .035, .09, .035, leg, 1);
      f.box(.07, 0, 0, .035, .09, .035, leg, 1);

      // House board with chimney (y 0.08..0.54 -> 0.46 high, 0.35 wide, 0.05 deep)
      const F = f.face(-.175, 0, .175, 0);
      const outer = [
        [.055, .08], [.295, .08], [.295, .32], [.335, .32], [.35, .345],
        [.285, .417], [.285, .515], [.220, .515], [.220, .490], [.175, .54],
        [0, .345], [.015, .32], [.055, .32]
      ];
      const inner = [[.08, .105], [.27, .105], [.27, .395], [.175, .501], [.08, .395]];

      // White house body with uniform 0.025 m outline, dark red interior on front and back
      k.panel(F, outer, -.022, .022, wh);
      k.panel(F, inner, .022, .027, red);
      k.panel(F, inner, -.027, -.022, red);

      // Three short white text lines and a white round dot under them
      k.bar(F, .105, .245, .345, .370, .034, wh, .026);
      k.bar(F, .100, .250, .295, .320, .034, wh, .026);
      k.bar(F, .115, .235, .245, .270, .034, wh, .026);
      k.panel(F, disc(.175, .175, .035, 10), .026, .034, wh);

      k.solid(U, V, .35, .08, 0, .54, T);
    }
  };
})(k); P.sign(-51.6, 118.5, -1.2); P.phone(-49.7, 116.4, -1.2);
      const blue = k.plain('#2b62b8'), rd = k.plain('#cf3a32'), wh = k.plain('#e6e9ea'), ink = k.plain('#59636a'), gy = k.plain('#a9afb3'), shade = k.plain('#9fb0ab');
      for (const u of [-33.8, -.8, 32.6]) { const v = 116.9, o = d => v + d; k.column(u, v, 0, 7, .12, blue, .085, 10); k.column(u, v, 7, 7.9, .08, rd, .07, 8); k.box(u, v, 0, .36, .05, .36, blue, 0, 1); k.solid(u, v, .25, .25, 0, 3);
        const A = [[-1.9, 7.75], [-1.2, 7.6], [-.6, 7.42], [-.1, 7.2], [.3, 6.9], [.5, 6.5], [.52, 6.05], [.36, 5.6], [.05, 5.25], [-.25, 5.1]]; for (let i = 0; i + 1 < A.length; i++) { const w = i < 3 ? .16 : .14; k.beam([u, o(A[i][0]), A[i][1]], [u, o(A[i + 1][0]), A[i + 1][1]], w, w, rd); } k.box(u, o(-2.2), 7.72, .34, .16, .9, rd, 0, 1); k.box(u, o(-2.2), 7.67, .24, .05, .7, k.M.LAMP, 0, 1); k.light(u, o(-2.2), 7.3, 19);
        for (const s of [-1, 1]) { k.box(u, v + s * .47, 1.75, .03, 2.15, .62, wh, 0, 0); for (const y of [1.74, 3.9]) k.beam([u, v, y], [u, v + s * .78, y], .035, .035, gy); for (const d of [-1, 1]) { const x = u + d * .02; if (s * 1 > 0) { k.box(x, v + .47, 3.05, .02, .42, .34, ink, 0, 1); for (let i = 0; i < 4; i++) k.box(x, v + .47, 2.1 + i * .2, .02, .06, .4, shade, 0, 1); } else for (const c of [-.36, -.58]) for (let i = 0; i < 6; i++) k.box(x, v + c, 2.35 + i * .23, .02, .16, .13, ink, 0, 1); } } } }
    // beds: 6 x 3, a kerb of pale stone around each, one clipped bush in each
    const kerb = k.stone('#cfc9bd'), hed = k.turf('#4b5f2c'); k.ground([[-121.6, 84.6], [-90.6, 84.6], [-90.6, 110.6], [-121.6, 110.6]], 4); k.ground([[-144.6, 56], [-66, 56], [-66, 113.8], [-144.6, 113.8]], 26, [3, 4, 5]); k.ground([[-268, 150], [-157, 150], [-157, 242], [-268, 242]], 26, [3, 4, 5]);
    // willows between the square, the lake and the road; the big one at the junction stands where the lines of sight of photos no. 14 and 31 cross
    for (const [u, v, h] of [[-79.5, 128.6, 5.4], [-86.6, 119.2, 4.6], [-70.2, 115.9, 10.8], [-71.8, 119.2, 9.2], [-68.6, 114.3, 8.8], [-72.6, 116.4, 6], [-69.6, 114.5, 5.6], [-70.6, 118, 5.8], [-68.4, 143.6, 14.2]]) k.tree(u, v, 1, h, Math.floor(u * -7) % 3, u + v);
    for (const u of [-118, -113, -107.9, -103.8, -99.3, -94.7]) for (const v of [89.55, 97.55, 105.85]) { const a = 1.9, b = 3.2; k.ground([[u - a, v - b], [u + a, v - b], [u + a, v + b], [u - a, v + b]], 1); for (const q of [-1, 1]) { k.box(u, v + q * b, 0, a * 2 + .26, .17, .26, kerb, 0, 1); k.box(u + q * a, v, 0, .26, .17, b * 2 - .26, kerb, 0, 1); }
      // clipped dome, radius and height one by one from photos no. 31 and 14, foot drawn in, a little uneven like cut leaves
      const c = [-118, -113, -107.9, -103.8, -99.3, -94.7].indexOf(u), r = [89.55, 97.55, 105.85].indexOf(v), R = [[1.02, .98, 1, 1.02, .98, 1], [1.4, 1.22, 1.1, 1.24, 1.12, 1.02], [1.2, 1.15, 1.18, 1.12, 1.2, 1.1]][r][c], H = [[1.53, 1.64, 1.55, 1.58, 1.52, 1.55], [1.62, 1.5, 1.46, 1.62, 1.62, 1.42], [1.5, 1.48, 1.55, 1.5, 1.56, 1.45]][r][c], N = 22, P = [[.86, .04], [.96, .14], [1, .28], [.98, .42], [.91, .57], [.79, .71], [.63, .83], [.43, .93], [.21, .985], [0, 1]], wob = (t, j) => 1 + .022 * Math.sin(t * 3 + u * 2 + j) + .015 * Math.sin(t * 5 + v + j * 2.1), at = (i, j) => { const t = (i % N) / N * 6.28318, w = j > 7 ? 1 : wob(t, j); return [u + Math.cos(t) * P[j][0] * R * w, v + Math.sin(t) * P[j][0] * R * w, P[j][1] * H]; }; for (let j = 0; j < P.length - 1; j++) for (let i = 0; i < N; i++) j === P.length - 2 ? k.poly([at(i, j), at(i + 1, j), at(0, j + 1)], hed) : (k.poly([at(i, j), at(i + 1, j), at(i + 1, j + 1)], hed), k.poly([at(i, j), at(i + 1, j + 1), at(i, j + 1)], hed)); k.solid(u, v, R * 1.7, R * 1.7, 0, 1.5); }
  },
}
