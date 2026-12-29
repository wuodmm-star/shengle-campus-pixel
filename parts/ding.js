{
  // memorial terrace with one big square bronze vessel, eight round ones and the black stone (photo no. 26). Vessels: agy/ding/ding.js; measures: data/try/c26c.py
  id: 'dingtai', name: '校园中轴上的鼎台',
  walls: (u, v) => u > -114 && u < -97 && v > 309.5 && v < 334, roofs: (u, v) => u > -114 && u < -97 && v > 309.5 && v < 334, doors: (u, v) => u > -114 && u < -97 && v > 309.5 && v < 334, props: (u, v) => u > -114 && u < -97 && v > 309.5 && v < 334, lines: (u, v) => u > -114 && u < -97 && v > 309.5 && v < 334,
  unsure: [[-105.4, 312, 1, '鼎台的南半边和方鼎的背面没有照片，是按对称猜的'], [-104, 330, 1, '石碑东头在照片外面，长度按卫星图定的']],
  build(k) {
    let r = 26; const rnd = () => (r = r * 16807 % 2147483647) / 2147483647, pick = l => l[Math.floor(rnd() * l.length)], vessel = {}, make = (k) => {
  // Chinese bronze ritual vessels ("ding"): one big square ding and round dings (two patterns)
  const TAU = Math.PI * 2;
  const M_DARK = k.plain('#4a5652');
  const M_EDGE = k.plain('#37423f');
  const M_PAT = k.plain('#86b3a3');
  const M_LIGHT = k.plain('#a9cfc1');
  const M_PLATE = k.plain('#74b0a4');
  const M_RLINE = k.plain('#435450');
  const M_SLINE = k.plain('#7aa695');

  // Local (x right, z back, y up; front faces -z) -> map [u, v, y]
  const makeCtx = (U, V, Y, T) => {
    const cT = Math.cos(T), sT = Math.sin(T);
    const pt = (x, z) => [U + x * cT - z * sT, V + x * sT + z * cT];
    const P3 = (x, z, y) => [U + x * cT - z * sT, V + x * sT + z * cT, Y + y];
    const quad = (a, b, c, d, mat, sm = 0) => k.poly([P3(...a), P3(...b), P3(...c), P3(...d)], mat, sm);
    const tri = (a, b, c, mat, sm = 0) => k.poly([P3(...a), P3(...b), P3(...c)], mat, sm);
    const fP = (F, s, y, o) => { const p = F.P(s, y, o); return [p[0], -p[2], p[1]]; };
    const fQuad = (F, s0, s1, y0, y1, o, mat) => {
      const a = Math.min(s0, s1), b = Math.max(s0, s1), c = Math.min(y0, y1), d = Math.max(y0, y1);
      k.poly([fP(F, a, c, o), fP(F, b, c, o), fP(F, b, d, o), fP(F, a, d, o)], mat, 1);
    };
    const fBar = (F, s0, s1, y0, y1, o0, o1, mat) => {
      const a = Math.min(s0, s1), b = Math.max(s0, s1), c = Math.min(y0, y1), d = Math.max(y0, y1);
      if (b - a < 0.002 || d - c < 0.002) return;
      k.bar(F, a, b, c, d, o1, mat, o0, 1);
    };
    // 6-face convex prism: b[0..3] and t[0..3] ordered CCW seen from the t side
    const prism = (b, t, mat, skip = -1) => {
      quad(t[0], t[1], t[2], t[3], mat, 1);
      quad(b[3], b[2], b[1], b[0], mat, 1);
      for (let i = 0; i < 4; i++) if (i !== skip) {
        const j = (i + 1) % 4;
        quad(b[i], b[j], t[j], t[i], mat, 1);
      }
    };
    // Smooth lathe around (cx, cz): prof = [[r, y], ...], mats = mat or [mat per band]
    const lathe = (cx, cz, prof, n, mats, sm = 0) => {
      for (let j = 0; j + 1 < prof.length; j++) {
        const [r0, y0] = prof[j], [r1, y1] = prof[j + 1];
        if ((r0 === r1 && y0 === y1) || (r0 < 1e-5 && r1 < 1e-5)) continue;
        const mat = Array.isArray(mats) ? mats[j] : mats;
        for (let i = 0; i < n; i++) {
          const a0 = i / n * TAU, a1 = (i + 1) / n * TAU;
          const c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
          if (r0 < 1e-5) tri([cx, cz, y0], [cx + r1 * c1, cz + r1 * s1, y1], [cx + r1 * c0, cz + r1 * s0, y1], mat, sm);
          else if (r1 < 1e-5) tri([cx + r0 * c0, cz + r0 * s0, y0], [cx + r0 * c1, cz + r0 * s1, y0], [cx, cz, y1], mat, sm);
          else quad([cx + r0 * c0, cz + r0 * s0, y0], [cx + r0 * c1, cz + r0 * s1, y0], [cx + r1 * c1, cz + r1 * s1, y1], [cx + r1 * c0, cz + r1 * s0, y1], mat, sm);
        }
      }
    };
    // Ribbon helper over a surface of revolution around (cx, cz) with radius function rAt(y) and slope drAt(y)
    const revRibbon = (cx, cz, rAt, drAt, pts, w, out, mat, { closed = false, sides = false } = {}) => {
      const m = pts.length;
      if (m < 2) return;
      const surf = (a, y, o) => {
        const r = rAt(y), dr = drAt(y), l = Math.hypot(dr, 1) || 1;
        const ca = Math.cos(a), sa = Math.sin(a);
        const nx = ca / l, nz = sa / l, ny = -dr / l;
        return { p: [cx + r * ca + nx * o, cz + r * sa + nz * o, y + ny * o], n: [nx, nz, ny] };
      };
      const top = pts.map(([a, y]) => surf(a, y, out));
      const base = sides ? pts.map(([a, y]) => surf(a, y, -0.004)) : null;
      const sub = (u, v) => [u[0] - v[0], u[1] - v[1], u[2] - v[2]];
      const cross = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      const norm = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
      const dot = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
      const segs = closed ? m : m - 1;
      const sDirs = [];
      for (let i = 0; i < segs; i++) {
        const j = (i + 1) % m;
        const d = norm(sub(top[j].p, top[i].p));
        const nm = norm([top[i].n[0] + top[j].n[0], top[i].n[1] + top[j].n[1], top[i].n[2] + top[j].n[2]]);
        sDirs.push(norm(cross(nm, d)));
      }
      const off = [];
      for (let i = 0; i < m; i++) {
        let s0, s1;
        if (closed) { s0 = sDirs[(i + m - 1) % m]; s1 = sDirs[i]; }
        else if (i === 0) { s0 = s1 = sDirs[0]; }
        else if (i === m - 1) { s0 = s1 = sDirs[m - 2]; }
        else { s0 = sDirs[i - 1]; s1 = sDirs[i]; }
        const sm = [s0[0] + s1[0], s0[1] + s1[1], s0[2] + s1[2]];
        const sl = Math.hypot(sm[0], sm[1], sm[2]);
        const dir = sl > 1e-4 ? [sm[0] / sl, sm[1] / sl, sm[2] / sl] : s0;
        const miter = Math.max(0.6, dot(dir, s0));
        const hw = w * 0.5 / miter;
        off.push([dir[0] * hw, dir[1] * hw, dir[2] * hw]);
      }
      const add = (p, o, s) => [p[0] + o[0] * s, p[1] + o[1] * s, p[2] + o[2] * s];
      for (let i = 0; i < segs; i++) {
        const j = (i + 1) % m;
        const aL = add(top[i].p, off[i], -1), aR = add(top[i].p, off[i], 1);
        const bL = add(top[j].p, off[j], -1), bR = add(top[j].p, off[j], 1);
        quad(aL, bL, bR, aR, mat, 1);
        if (sides) {
          const baL = add(base[i].p, off[i], -1), baR = add(base[i].p, off[i], 1);
          const bbL = add(base[j].p, off[j], -1), bbR = add(base[j].p, off[j], 1);
          quad(baL, bbL, bL, aL, mat, 1);
          quad(bbR, baR, aR, bR, mat, 1);
        }
      }
    };
    // Upright arch handle standing parallel to z at x = cx, optional piecewise-linear outward bend above yBend
    const archHandle = (cx, sx, zOut, zIn, yBase, yOpen0, yArchO, yArchI, rOut, rIn, thick, bend, yBend, segs, mat) => {
      const bx = y => bend && y > yBend ? sx * bend * (y - yBend) / (yArchO + rOut - yBend) : 0;
      const hasSill = yOpen0 > yBase + 0.005;
      const O = [], I = [];
      O.push([-zOut, yBase]); I.push([-zIn, yBase]);
      if (hasSill) {
        O.push([-zOut, yOpen0]); I.push([-zIn, yOpen0]);
      }
      if (yBend > yOpen0 + 0.005 && yBend < yArchI - 0.005) {
        O.push([-zOut, yBend]); I.push([-zIn, yBend]);
      }
      for (let i = 0; i <= segs; i++) {
        const a = Math.PI * (1 - i / segs);
        O.push([Math.cos(a) * rOut, yArchO + Math.sin(a) * rOut]);
        I.push([Math.cos(a) * rIn, yArchI + Math.sin(a) * rIn]);
      }
      if (yBend > yOpen0 + 0.005 && yBend < yArchI - 0.005) {
        O.push([zOut, yBend]); I.push([zIn, yBend]);
      }
      if (hasSill) {
        O.push([zOut, yOpen0]); I.push([zIn, yOpen0]);
      }
      O.push([zOut, yBase]); I.push([zIn, yBase]);
      const ht = thick * 0.5;
      const ptX = (p, d) => [cx + bx(p[1]) + d, p[0], p[1]];
      for (let i = 0; i + 1 < O.length; i++) {
        // +x flat face (CCW from +x)
        quad(ptX(O[i], ht), ptX(I[i], ht), ptX(I[i + 1], ht), ptX(O[i + 1], ht), mat, 1);
        // -x flat face (CCW from -x)
        quad(ptX(O[i], -ht), ptX(O[i + 1], -ht), ptX(I[i + 1], -ht), ptX(I[i], -ht), mat, 1);
        // outer rim surface (outward)
        quad(ptX(O[i], -ht), ptX(O[i], ht), ptX(O[i + 1], ht), ptX(O[i + 1], -ht), mat, 1);
        // inner hole surface (into hole; skip where solid sill fills opening)
        if (!(hasSill && (i === 0 || i === O.length - 2))) {
          quad(ptX(I[i], -ht), ptX(I[i + 1], -ht), ptX(I[i + 1], ht), ptX(I[i], ht), mat, 1);
        }
      }
      if (hasSill) {
        // solid sill under arch opening
        const x0 = cx - ht, x1 = cx + ht;
        quad([x1, -zIn, yBase], [x1, zIn, yBase], [x1, zIn, yOpen0], [x1, -zIn, yOpen0], mat, 1);
        quad([x0, zIn, yBase], [x0, -zIn, yBase], [x0, -zIn, yOpen0], [x0, zIn, yOpen0], mat, 1);
        quad([x0, -zIn, yOpen0], [x1, -zIn, yOpen0], [x1, zIn, yOpen0], [x0, zIn, yOpen0], mat, 1);
      }
    };
    return { pt, P3, quad, tri, fP, fQuad, fBar, prism, lathe, revRibbon, archHandle };
  };

  // Piecewise linear profile interpolation helper
  const makeProf = prof => {
    const rAt = y => {
      if (y <= prof[0][1]) return prof[0][0];
      for (let i = 0; i + 1 < prof.length; i++) {
        const [r0, y0] = prof[i], [r1, y1] = prof[i + 1];
        if (y <= y1) return y1 === y0 ? r1 : r0 + (r1 - r0) * (y - y0) / (y1 - y0);
      }
      return prof[prof.length - 1][0];
    };
    const drAt = y => {
      for (let i = 0; i + 1 < prof.length; i++) {
        const [r0, y0] = prof[i], [r1, y1] = prof[i + 1];
        if (y <= y1) return y1 === y0 ? 0 : (r1 - r0) / (y1 - y0);
      }
      return 0;
    };
    return [rAt, drAt];
  };

  const loopPts = (aC, yC, da, dy, n) => Array.from({ length: n }, (_, i) => {
    const t = i / n * TAU;
    return [aC + Math.cos(t) * da, yC + Math.sin(t) * dy];
  });

  // =========================================================================
  // BIG SQUARE DING
  // =========================================================================
  const big = (U, V, Y, T) => {
    const C = makeCtx(U, V, Y, T);
    const { pt, quad, fQuad, fBar, prism, lathe, revRibbon, archHandle } = C;

    // 1. Four round legs (r = 0.17, y = 0..0.95, centres x = +-0.80, z = +-0.55)
    const legProf = [
      [0.175, 0], [0.17, 0.05], [0.17, 0.42],
      [0.186, 0.432], [0.17, 0.444],
      [0.186, 0.456], [0.17, 0.468],
      [0.186, 0.48], [0.17, 0.492],
      [0.17, 0.95]
    ];
    const legMats = [M_DARK, M_DARK, M_PAT, M_PAT, M_PAT, M_PAT, M_PAT, M_PAT, M_DARK];
    const legR = () => 0.17, legDR = () => 0;

    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const lx = sx * 0.80, lz = sz * 0.55;
      lathe(lx, lz, legProf, 12, legMats, 1);

      // Outer corner vertical flange (0.06 thick, 0.5 high y=0.45..0.95, sticks out 0.10 -> r=0.27)
      const angF = Math.atan2(sz * 0.55, sx * 0.80);
      const rx = Math.cos(angF), rz = Math.sin(angF);
      const tx = -rz, tz = rx; // perpendicular (CCW)
      const flangeSeg = (y0, y1, rIn, rOut, ht, mat) => {
        const b = [
          [lx + rx * rIn - tx * ht, lz + rz * rIn - tz * ht, y0],
          [lx + rx * rOut - tx * ht, lz + rz * rOut - tz * ht, y0],
          [lx + rx * rOut + tx * ht, lz + rz * rOut + tz * ht, y0],
          [lx + rx * rIn + tx * ht, lz + rz * rIn + tz * ht, y0]
        ];
        const t = b.map(p => [p[0], p[1], y1]);
        prism(b, t, mat, 3);
      };
      // Spine + 5 notched teeth
      flangeSeg(0.45, 0.95, 0.15, 0.23, 0.03, M_DARK);
      for (let i = 0; i < 5; i++) {
        const y0 = 0.46 + i * 0.10;
        flangeSeg(y0, y0 + 0.06, 0.21, 0.27, 0.03, i % 2 ? M_PAT : M_DARK);
      }

      // Upper half raised face pattern in green (facing front/back: sz * PI/2)
      const aFace = sz < 0 ? -Math.PI * 0.5 : Math.PI * 0.5;
      // Top & bottom framing arcs around front/side of leg
      revRibbon(lx, lz, legR, legDR, [
        [aFace - 0.84, 0.91], [aFace - 0.42, 0.91], [aFace, 0.91], [aFace + 0.42, 0.91], [aFace + 0.84, 0.91]
      ], 0.03, 0.018, M_SLINE);
      revRibbon(lx, lz, legR, legDR, [
        [aFace - 0.84, 0.52], [aFace - 0.42, 0.52], [aFace, 0.52], [aFace + 0.42, 0.52], [aFace + 0.84, 0.52]
      ], 0.03, 0.018, M_SLINE);
      // Two eyes + curved horns + hooked lower scroll lines
      for (const sd of [-1, 1]) {
        // Eye loop
        revRibbon(lx, lz, legR, legDR, loopPts(aFace + sd * 0.34, 0.72, 0.16, 0.048, 5), 0.03, 0.02, M_PAT, { closed: true });
        // Curved horn above eye
        revRibbon(lx, lz, legR, legDR, [
          [aFace + sd * 0.08, 0.80],
          [aFace + sd * 0.35, 0.86],
          [aFace + sd * 0.68, 0.84],
          [aFace + sd * 0.58, 0.78]
        ], 0.032, 0.02, M_SLINE);
        // Hooked jaw / mustache scroll below eye
        revRibbon(lx, lz, legR, legDR, [
          [aFace + sd * 0.06, 0.62],
          [aFace + sd * 0.34, 0.56],
          [aFace + sd * 0.64, 0.60],
          [aFace + sd * 0.54, 0.65]
        ], 0.032, 0.02, M_PAT);
      }
      // Vertical nose ridge between eyes
      revRibbon(lx, lz, legR, legDR, [[aFace, 0.64], [aFace, 0.80]], 0.03, 0.02, M_PAT);
    }

    // 2. Body: tapered box from y=0.93 (2.18 x 1.45) to y=1.95 (2.52 x 1.75), closed below
    const bx0 = 1.09, bz0 = 0.725, bx1 = 1.26, bz1 = 0.875, yB0 = 0.93, yB1 = 1.95;
    // Front (-z)
    quad([-bx0, -bz0, yB0], [bx0, -bz0, yB0], [bx1, -bz1, yB1], [-bx1, -bz1, yB1], M_DARK);
    // Back (+z)
    quad([bx0, bz0, yB0], [-bx0, bz0, yB0], [-bx1, bz1, yB1], [bx1, bz1, yB1], M_DARK);
    // Right (+x)
    quad([bx0, -bz0, yB0], [bx0, bz0, yB0], [bx1, bz1, yB1], [bx1, -bz1, yB1], M_DARK);
    // Left (-x)
    quad([-bx0, bz0, yB0], [-bx0, -bz0, yB0], [-bx1, -bz1, yB1], [-bx1, bz1, yB1], M_DARK);
    // Bottom (closed below, facing -y)
    quad([-bx0, bz0, yB0], [bx0, bz0, yB0], [bx0, -bz0, yB0], [-bx0, -bz0, yB0], M_EDGE);

    // Four vertical corner notched flanges (0.07 thick, sticking out 0.08)
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const rx = sx * 0.7071, rz = sz * 0.7071;
      const tx = -rz, tz = rx;
      const cornerAt = y => {
        const f = (y - yB0) / (yB1 - yB0);
        return [sx * (bx0 + (bx1 - bx0) * f), sz * (bz0 + (bz1 - bz0) * f)];
      };
      const cTooth = (y0, y1, o0, o1, ht, mat) => {
        const [x0, z0] = cornerAt(y0), [x1, z1] = cornerAt(y1);
        const mk = (x, z, y) => [
          [x + rx * o0 - tx * ht, z + rz * o0 - tz * ht, y],
          [x + rx * o1 - tx * ht, z + rz * o1 - tz * ht, y],
          [x + rx * o1 + tx * ht, z + rz * o1 + tz * ht, y],
          [x + rx * o0 + tx * ht, z + rz * o0 + tz * ht, y]
        ];
        prism(mk(x0, z0, y0), mk(x1, z1, y1), mat, 3);
      };
      cTooth(yB0, yB1, -0.02, 0.035, 0.035, M_DARK);
      for (let i = 0; i < 8; i++) {
        const y0 = yB0 + 0.02 + i * 0.125;
        cTooth(y0, y0 + 0.075, 0.02, 0.08, 0.035, i % 2 ? M_PAT : M_DARK);
      }
    }

    // Helper: symmetric horizontal/vertical bars on a face around s = midS
    const symBars = (F, midS, list, o0, o1, mat) => {
      for (const [x0, x1, y0, y1] of list) {
        fBar(F, midS + x0, midS + x1, Y + y0, Y + y1, o0, o1, mat);
        fBar(F, midS - x1, midS - x0, Y + y0, Y + y1, o0, o1, mat);
      }
    };
    const midFlange = (F, midS, y0, y1) => {
      fBar(F, midS - 0.022, midS + 0.022, Y + y0, Y + y1, 0, 0.055, M_DARK);
      for (let i = 0; i < 3; i++) {
        const ry = y0 + 0.015 + i * 0.062;
        fBar(F, midS - 0.028, midS + 0.028, Y + ry, Y + ry + 0.032, 0.035, 0.072, M_PAT);
      }
    };

    // 3. Front and Back Faces (lean = 0.15 / 1.02)
    const leanFB = [Y + yB0, (bz1 - bz0) / (yB1 - yB0)];
    const F_front = k.face(pt(-bx0, -bz0), pt(bx0, -bz0), { lean: leanFB });
    const F_back = k.face(pt(bx0, bz0), pt(-bx0, bz0), { lean: leanFB });

    // 12 vertical Mongolian words: [length, [side (-1/+1), fracDown], ...]
    const mongol = [
      [0.16, [-1, 0.22], [1, 0.52], [-1, 0.80]],
      [0.19, [1, 0.18], [-1, 0.42], [1, 0.66], [-1, 0.88]],
      [0.11, [1, 0.30], [-1, 0.72]],
      [0.17, [-1, 0.20], [1, 0.48], [1, 0.78]],
      [0.12, [-1, 0.32], [1, 0.68]],
      [0.13, [1, 0.24], [-1, 0.58], [1, 0.84]],
      [0.20, [-1, 0.16], [1, 0.38], [-1, 0.62], [1, 0.86]],
      [0.11, [1, 0.34], [-1, 0.72]],
      [0.16, [-1, 0.24], [1, 0.54], [1, 0.82]],
      [0.12, [1, 0.30], [-1, 0.74]],
      [0.19, [1, 0.18], [-1, 0.44], [1, 0.70], [-1, 0.90]],
      [0.17, [-1, 0.22], [1, 0.52], [-1, 0.82]]
    ];

    // Symmetrical angular spiral / dragon bars (right half dx > 0, mirrored to left)
    const fbTop = [
      [0.05, 1.17, 1.90, 1.935], [0.05, 1.14, 1.74, 1.772],
      // Dragon head near center
      [0.07, 0.105, 1.77, 1.90], [0.10, 0.36, 1.855, 1.888],
      [0.15, 0.25, 1.795, 1.835], [0.32, 0.36, 1.77, 1.885], [0.24, 0.36, 1.77, 1.802],
      // Mid S-spiral dragon body
      [0.41, 0.445, 1.77, 1.89], [0.41, 0.62, 1.855, 1.888], [0.58, 0.62, 1.795, 1.885],
      [0.50, 0.76, 1.795, 1.828], [0.72, 0.76, 1.77, 1.885], [0.66, 0.88, 1.855, 1.888],
      // Outer corner angular spiral
      [0.84, 0.88, 1.77, 1.885], [0.84, 1.12, 1.795, 1.828],
      [1.08, 1.12, 1.77, 1.895], [0.95, 1.12, 1.855, 1.888]
    ];
    const fbBot = [
      [0.05, 1.03, 0.95, 0.985], [0.05, 1.06, 1.118, 1.15],
      [0.07, 0.105, 0.98, 1.12], [0.10, 0.34, 1.055, 1.088], [0.16, 0.26, 0.995, 1.035],
      [0.31, 0.345, 0.98, 1.088], [0.40, 0.435, 0.98, 1.12], [0.40, 0.64, 1.005, 1.038],
      [0.60, 0.64, 1.005, 1.095], [0.50, 0.76, 1.062, 1.095], [0.72, 0.76, 0.98, 1.095],
      [0.82, 0.855, 0.98, 1.12], [0.82, 1.03, 1.055, 1.088], [0.99, 1.03, 0.98, 1.09], [0.90, 1.02, 1.005, 1.038]
    ];
    const fbSide = [
      // Vertical rails + 3 stacked spiral/dragon blocks along plate sides
      [0.865, 0.90, 1.16, 1.74], [1.07, 1.105, 1.16, 1.74],
      [0.90, 1.07, 1.675, 1.71], [0.95, 1.07, 1.595, 1.63], [0.95, 0.985, 1.595, 1.68],
      [0.90, 1.07, 1.515, 1.55], [0.90, 1.02, 1.435, 1.47], [0.99, 1.025, 1.435, 1.52],
      [0.90, 1.07, 1.355, 1.39], [0.95, 1.07, 1.275, 1.31], [0.95, 0.985, 1.20, 1.31], [0.90, 1.07, 1.19, 1.225]
    ];

    for (const F of [F_front, F_back]) {
      const mid = bx0; // 1.09
      // Smooth green plate: 1.70 wide (mid +- 0.85), 0.56 high, centre y = 1.45 (1.17..1.73)
      fBar(F, mid - 0.85, mid + 0.85, Y + 1.17, Y + 1.73, 0, 0.015, M_PLATE);
      // Raised Chinese text: 0.13 below plate's middle (1.45 - 0.13 = 1.32)
      k.text(F, mid, Y + 1.32, 0.17, '内蒙古师范大学', {
        color: '#2b3432', font: '华文行楷, STXingkai, KaiTi', weight: 'bold', out: 0.032, gap: 1.22
      });
      // Row of 12 vertical Mongolian words above Chinese text
      for (let i = 0; i < 12; i++) {
        const [len, ...teeth] = mongol[i];
        const s = mid - 0.72 + i * (1.44 / 11);
        const yTop = 1.69, yBot = yTop - len;
        fBar(F, s - 0.015, s + 0.015, Y + yBot, Y + yTop, 0.015, 0.032, M_EDGE);
        for (const [sd, fr] of teeth) {
          const ty = yTop - len * fr;
          const t0 = sd > 0 ? s + 0.012 : s - 0.044;
          const t1 = sd > 0 ? s + 0.044 : s - 0.012;
          fBar(F, t0, t1, Y + ty - 0.015, Y + ty + 0.015, 0.015, 0.032, M_EDGE);
        }
      }
      // Frame band raised angular spiral/dragon pattern (0.025 high)
      symBars(F, mid, fbTop, 0, 0.025, M_SLINE);
      symBars(F, mid, fbBot, 0, 0.025, M_SLINE);
      symBars(F, mid, fbSide, 0, 0.025, M_SLINE);
      // Short vertical ribbed flanges in middle above & below plate
      midFlange(F, mid, 1.74, 1.935);
      midFlange(F, mid, 0.95, 1.15);
    }

    // 4. Left and Right Side Faces (lean = 0.17 / 1.02)
    const leanLR = [Y + yB0, (bx1 - bx0) / (yB1 - yB0)];
    const F_right = k.face(pt(bx0, -bz0), pt(bx0, bz0), { lean: leanLR });
    const F_left = k.face(pt(-bx0, bz0), pt(-bx0, -bz0), { lean: leanLR });

    const lrTop = [
      [0.05, 0.78, 1.90, 1.935], [0.05, 0.76, 1.74, 1.772],
      [0.07, 0.105, 1.77, 1.90], [0.10, 0.34, 1.855, 1.888], [0.16, 0.26, 1.795, 1.835],
      [0.31, 0.345, 1.77, 1.885], [0.41, 0.445, 1.77, 1.89], [0.41, 0.68, 1.855, 1.888],
      [0.52, 0.74, 1.795, 1.828], [0.70, 0.74, 1.77, 1.895]
    ];
    const lrBot = [
      [0.05, 0.68, 0.95, 0.985], [0.05, 0.70, 1.118, 1.15],
      [0.07, 0.105, 0.98, 1.12], [0.10, 0.32, 1.055, 1.088], [0.15, 0.25, 0.995, 1.035],
      [0.30, 0.335, 0.98, 1.088], [0.39, 0.425, 0.98, 1.12], [0.39, 0.64, 1.005, 1.038],
      [0.52, 0.66, 1.055, 1.088], [0.62, 0.66, 0.98, 1.09]
    ];
    const lrSide = [
      [0.495, 0.53, 1.16, 1.74], [0.68, 0.715, 1.16, 1.74],
      [0.53, 0.68, 1.66, 1.695], [0.57, 0.68, 1.56, 1.595],
      [0.53, 0.68, 1.46, 1.495], [0.53, 0.64, 1.36, 1.395],
      [0.53, 0.68, 1.26, 1.295], [0.53, 0.68, 1.18, 1.215]
    ];

    for (const F of [F_right, F_left]) {
      const mid = bz0; // 0.725
      // Smooth light patina plate (0.96 wide, 0.56 high, centre y = 1.45)
      fBar(F, mid - 0.48, mid + 0.48, Y + 1.17, Y + 1.73, 0, 0.015, M_LIGHT);
      // Rows of tiny dark inscription dashes
      for (let r = 0; r < 6; r++) {
        const dy = 1.24 + r * 0.084;
        for (let c = 0; c < 8; c++) {
          const ds = mid - 0.39 + c * 0.11;
          const dw = 0.042 + ((r * 5 + c * 3) % 3) * 0.008;
          fQuad(F, ds - dw * 0.5, ds + dw * 0.5, Y + dy - 0.016, Y + dy + 0.016, 0.022, M_EDGE);
        }
      }
      symBars(F, mid, lrTop, 0, 0.025, M_SLINE);
      symBars(F, mid, lrBot, 0, 0.025, M_SLINE);
      symBars(F, mid, lrSide, 0, 0.025, M_SLINE);
      midFlange(F, mid, 1.74, 1.935);
      midFlange(F, mid, 0.95, 1.15);
    }

    // 5. Rim slab: 2.72 x 1.95, y = 1.95..2.20, dark, open middle 2.20 x 1.45, 0.25 deep
    const rxO = 1.36, rzO = 0.975, rxI = 1.10, rzI = 0.725, yR0 = 1.95, yR1 = 2.20;
    // Outer walls
    quad([-rxO, -rzO, yR0], [rxO, -rzO, yR0], [rxO, -rzO, yR1], [-rxO, -rzO, yR1], M_DARK);
    quad([rxO, rzO, yR0], [-rxO, rzO, yR0], [-rxO, rzO, yR1], [rxO, rzO, yR1], M_DARK);
    quad([rxO, -rzO, yR0], [rxO, rzO, yR0], [rxO, rzO, yR1], [rxO, -rzO, yR1], M_DARK);
    quad([-rxO, rzO, yR0], [-rxO, -rzO, yR0], [-rxO, -rzO, yR1], [-rxO, rzO, yR1], M_DARK);
    // Top rim ring (4 strips around the hole, facing +y)
    quad([-rxO, -rzO, yR1], [rxO, -rzO, yR1], [rxO, -rzI, yR1], [-rxO, -rzI, yR1], M_DARK);
    quad([-rxO, rzI, yR1], [rxO, rzI, yR1], [rxO, rzO, yR1], [-rxO, rzO, yR1], M_DARK);
    quad([-rxO, -rzI, yR1], [-rxI, -rzI, yR1], [-rxI, rzI, yR1], [-rxO, rzI, yR1], M_DARK);
    quad([rxI, -rzI, yR1], [rxO, -rzI, yR1], [rxO, rzI, yR1], [rxI, rzI, yR1], M_DARK);
    // Underside overhang strips (around body top 2.52 x 1.75, facing -y)
    quad([-rxO, -bz1, yR0], [rxO, -bz1, yR0], [rxO, -rzO, yR0], [-rxO, -rzO, yR0], M_EDGE);
    quad([-rxO, rzO, yR0], [rxO, rzO, yR0], [rxO, bz1, yR0], [-rxO, bz1, yR0], M_EDGE);
    quad([-rxO, bz1, yR0], [-bx1, bz1, yR0], [-bx1, -bz1, yR0], [-rxO, -bz1, yR0], M_EDGE);
    quad([bx1, bz1, yR0], [rxO, bz1, yR0], [rxO, -bz1, yR0], [bx1, -bz1, yR0], M_EDGE);
    // Inner hole walls (facing inward) + dark floor at y = 1.95
    quad([rxI, -rzI, yR0], [-rxI, -rzI, yR0], [-rxI, -rzI, yR1], [rxI, -rzI, yR1], M_EDGE);
    quad([-rxI, rzI, yR0], [rxI, rzI, yR0], [rxI, rzI, yR1], [-rxI, rzI, yR1], M_EDGE);
    quad([rxI, rzI, yR0], [rxI, -rzI, yR0], [rxI, -rzI, yR1], [rxI, rzI, yR1], M_EDGE);
    quad([-rxI, -rzI, yR0], [-rxI, rzI, yR0], [-rxI, rzI, yR1], [-rxI, -rzI, yR1], M_EDGE);
    quad([-rxI, -rzI, yR0], [rxI, -rzI, yR0], [rxI, rzI, yR0], [-rxI, rzI, yR0], M_EDGE);

    // 6. Two upright arch handles on short sides (x = +-1.18, y = 2.20..2.80)
    for (const sx of [-1, 1]) {
      const hx = sx * 1.18;
      archHandle(hx, sx, 0.31, 0.15, 2.20, 2.20, 2.49, 2.47, 0.31, 0.15, 0.16, 0, 0, 8, M_DARK);

      // Raised small green scroll pattern on the outer flat face (x = sx * 1.26)
      const Fh = sx > 0
        ? k.face(pt(hx + 0.08, -0.31), pt(hx + 0.08, 0.31))
        : k.face(pt(hx - 0.08, 0.31), pt(hx - 0.08, -0.31));
      const hMid = 0.31;
      // Legs: vertical borders + small C-scroll motifs
      symBars(Fh, hMid, [
        [0.175, 0.285, 2.22, 2.25], [0.175, 0.285, 2.34, 2.37], [0.175, 0.285, 2.46, 2.49],
        [0.175, 0.208, 2.22, 2.52], [0.252, 0.285, 2.22, 2.52],
        [0.19, 0.24, 2.28, 2.31], [0.22, 0.27, 2.40, 2.43]
      ], 0, 0.02, M_SLINE);
      // Crown scrolls along arch top
      symBars(Fh, hMid, [
        [0.03, 0.17, 2.65, 2.685], [0.06, 0.15, 2.715, 2.75],
        [0.13, 0.21, 2.57, 2.605], [0.18, 0.24, 2.52, 2.56]
      ], 0, 0.02, M_SLINE);
      fBar(Fh, hMid - 0.04, hMid + 0.04, Y + 2.68, Y + 2.76, 0, 0.022, M_PAT);

      // Small green patina cloud curls on front & back narrow faces of the handle (z = +-0.31)
      for (const sz of [-1, 1]) {
        const Fn = sz < 0
          ? k.face(pt(hx - 0.08, -0.31), pt(hx + 0.08, -0.31))
          : k.face(pt(hx + 0.08, 0.31), pt(hx - 0.08, 0.31));
        fBar(Fn, 0.02, 0.14, Y + 2.23, Y + 2.265, 0, 0.018, M_SLINE);
        fBar(Fn, 0.04, 0.12, Y + 2.30, Y + 2.335, 0, 0.018, M_PAT);
        fBar(Fn, 0.02, 0.14, Y + 2.37, Y + 2.405, 0, 0.018, M_SLINE);
        fBar(Fn, 0.04, 0.12, Y + 2.44, Y + 2.475, 0, 0.018, M_PAT);
      }
    }
  };

  // =========================================================================
  // ROUND DING (n = 0: brackets + waves; n = 1: horses + faces)
  // =========================================================================
  const round = (U, V, Y, T, n = 0) => {
    const C = makeCtx(U, V, Y, T);
    const { prism, lathe, revRibbon, archHandle } = C;
    const style = (n || 0) & 1;

    // 1. Three legs (120 deg apart, one at +z, two in front, rDist = 0.36, y = 0..0.60+)
    const rLegProf = [
      [0.125, 0], [0.106, 0.06], [0.085, 0.20], [0.114, 0.30],
      [0.124, 0.31], [0.13, 0.36], [0.13, 0.56], [0.098, 0.65]
    ];
    const rLegMats = [M_DARK, M_DARK, M_DARK, M_DARK, M_LIGHT, M_LIGHT, M_DARK];
    const [rLegAt, drLegAt] = makeProf(rLegProf);

    for (let kLeg = 0; kLeg < 3; kLeg++) {
      const aLeg = Math.PI * 0.5 + kLeg * TAU / 3;
      const lx = Math.cos(aLeg) * 0.36, lz = Math.sin(aLeg) * 0.36;
      lathe(lx, lz, rLegProf, 10, rLegMats, 1);

      // Pointed outer vertical flange along outward direction aLeg (y = 0.30..0.55)
      const rx = Math.cos(aLeg), rz = Math.sin(aLeg);
      const tx = -rz, tz = rx, ht = 0.018;
      const mkSec = (rIn, rOut, y) => [
        [lx + rx * rIn - tx * ht, lz + rz * rIn - tz * ht, y],
        [lx + rx * rOut - tx * ht, lz + rz * rOut - tz * ht, y],
        [lx + rx * rOut + tx * ht, lz + rz * rOut + tz * ht, y],
        [lx + rx * rIn + tx * ht, lz + rz * rIn + tz * ht, y]
      ];
      const s0 = mkSec(0.112, 0.168, 0.30);
      const s1 = mkSec(0.120, 0.215, 0.42);
      const s2 = mkSec(0.115, 0.172, 0.55);
      prism(s0, s1, M_RLINE, 3);
      prism(s1, s2, M_RLINE, 3);

      // Raised dark face on upper patina part (two eyes + hook lines flanking the outer flange)
      for (const sd of [-1, 1]) {
        // Top & bottom collar arcs cleanly flanking the flange
        revRibbon(lx, lz, rLegAt, drLegAt, [
          [aLeg + sd * 0.20, 0.32], [aLeg + sd * 0.62, 0.32], [aLeg + sd * 1.05, 0.32]
        ], 0.03, 0.016, M_RLINE);
        revRibbon(lx, lz, rLegAt, drLegAt, [
          [aLeg + sd * 0.20, 0.54], [aLeg + sd * 0.62, 0.54], [aLeg + sd * 1.05, 0.54]
        ], 0.03, 0.016, M_RLINE);
        // Eye oval
        revRibbon(lx, lz, rLegAt, drLegAt, loopPts(aLeg + sd * 0.62, 0.43, 0.24, 0.04, 4), 0.03, 0.018, M_RLINE, { closed: true });
        // Upper brow/horn hook
        revRibbon(lx, lz, rLegAt, drLegAt, [
          [aLeg + sd * 0.26, 0.50], [aLeg + sd * 0.70, 0.51], [aLeg + sd * 0.96, 0.47]
        ], 0.03, 0.018, M_RLINE);
        // Lower hook curl
        revRibbon(lx, lz, rLegAt, drLegAt, [
          [aLeg + sd * 0.24, 0.35], [aLeg + sd * 0.68, 0.35], [aLeg + sd * 0.96, 0.38]
        ], 0.03, 0.018, M_RLINE);
      }
    }

    // 2. Bowl lathe (28 segments): exact outside profile + rim r=0.60 y=1.24..1.30 + open interior 0.25 deep
    const bowlOut = [
      [0, 0.55], [0.30, 0.56], [0.48, 0.64], [0.565, 0.78], [0.585, 0.92],
      [0.575, 1.00], [0.555, 1.02], [0.56, 1.22], [0.56, 1.24]
    ];
    const bowlProf = [
      ...bowlOut,
      [0.60, 1.24], [0.60, 1.30], [0.485, 1.30], [0.485, 1.05], [0, 1.05]
    ];
    const bowlMats = [
      M_LIGHT, M_LIGHT, M_LIGHT, M_LIGHT, M_LIGHT, M_LIGHT, M_LIGHT, M_DARK,
      M_DARK, M_DARK, M_DARK, M_EDGE, M_EDGE
    ];
    lathe(0, 0, bowlProf, 28, bowlMats, 0);

    // Plain raised ring between upper and lower bands (y = 0.995..1.028)
    const ringProf = [
      [0.572, 0.995], [0.592, 1.002], [0.592, 1.022], [0.555, 1.028]
    ];
    lathe(0, 0, ringProf, 28, M_RLINE, 1);

    // 3. Raised pattern bands on the bowl
    const [rBowlAt, drBowlAt] = makeProf(bowlOut);
    const ribbon = (pts, w = 0.03, out = 0.02, opts) => revRibbon(0, 0, rBowlAt, drBowlAt, pts, w, out, M_RLINE, opts);

    if (style === 0) {
      // Upper band y=1.03..1.22: 8 panels with facing square-ish C bracket spirals between vertical ribs
      for (let i = 0; i < 8; i++) {
        const aEdge = i * TAU / 8;
        const aMid = aEdge + TAU / 16;
        ribbon([[aEdge, 1.03], [aEdge, 1.22]], 0.03, 0.02, { sides: true });
        for (const sd of [-1, 1]) {
          ribbon([
            [aMid + sd * 0.11, 1.185],
            [aMid + sd * 0.27, 1.185],
            [aMid + sd * 0.27, 1.06],
            [aMid + sd * 0.06, 1.06],
            [aMid + sd * 0.06, 1.13],
            [aMid + sd * 0.17, 1.13]
          ], 0.03, 0.02);
        }
        // Small raised central eye boss
        ribbon([[aMid - 0.03, 1.175], [aMid + 0.03, 1.175]], 0.034, 0.022);
      }

      // Lower band y=0.62..0.98: wave band (8 smooth arches + ring inside each + small hooks between)
      const wavePts = [];
      const wN = 56;
      for (let i = 0; i < wN; i++) {
        const a = i / wN * TAU;
        wavePts.push([a, 0.795 + 0.145 * Math.cos(8 * a)]);
      }
      ribbon(wavePts, 0.034, 0.02, { closed: true, sides: true });

      for (let i = 0; i < 8; i++) {
        const aCrest = i * TAU / 8;
        const aTrough = aCrest + TAU / 16;
        // Inner arch parallel under each crest
        const inArch = [];
        for (let j = -2; j <= 2; j++) {
          const da = j * 0.105;
          inArch.push([aCrest + da, 0.69 + 0.18 * Math.cos(j * Math.PI * 0.24)]);
        }
        ribbon(inArch, 0.03, 0.02);
        // Ring inside each arch
        ribbon(loopPts(aCrest, 0.76, 0.085, 0.055, 6), 0.03, 0.02, { closed: true });
        // Small facing hooks in upper trough between arches
        ribbon([
          [aTrough - 0.15, 0.945], [aTrough - 0.06, 0.87], [aTrough, 0.92],
          [aTrough + 0.06, 0.87], [aTrough + 0.15, 0.945]
        ], 0.03, 0.02);
      }
    } else {
      // Upper band y=1.03..1.22: 10 small running horses (5-part silhouettes)
      for (let i = 0; i < 10; i++) {
        const a0 = i * TAU / 10;
        // 1. Body
        ribbon([[a0 - 0.10, 1.125], [a0 + 0.10, 1.132]], 0.052, 0.02);
        // 2. Neck & head
        ribbon([[a0 - 0.085, 1.132], [a0 - 0.135, 1.195], [a0 - 0.185, 1.175]], 0.032, 0.02);
        // 3. Front legs
        ribbon([[a0 - 0.08, 1.115], [a0 - 0.145, 1.055]], 0.03, 0.02);
        ribbon([[a0 - 0.045, 1.115], [a0 - 0.08, 1.052]], 0.03, 0.02);
        // 4. Hind legs
        ribbon([[a0 + 0.08, 1.115], [a0 + 0.14, 1.055]], 0.03, 0.02);
        ribbon([[a0 + 0.045, 1.115], [a0 + 0.075, 1.052]], 0.03, 0.02);
        // 5. Flowing tail
        ribbon([[a0 + 0.095, 1.138], [a0 + 0.165, 1.125], [a0 + 0.205, 1.17]], 0.03, 0.02);
      }

      // Lower band y=0.62..0.98: 6 broad faces (eyes, nose, mouth) between curls
      const fWave = [];
      const fN = 48;
      for (let i = 0; i < fN; i++) {
        const a = i / fN * TAU;
        // Dips down under each face (a = i*TAU/6), arches up between faces
        fWave.push([a, 0.795 - 0.145 * Math.cos(6 * a)]);
      }
      ribbon(fWave, 0.034, 0.02, { closed: true, sides: true });

      for (let i = 0; i < 6; i++) {
        const aFace = i * TAU / 6;
        const aCurl = aFace + TAU / 12;
        // Two broad eyes
        ribbon(loopPts(aFace - 0.145, 0.885, 0.078, 0.044, 5), 0.03, 0.02, { closed: true });
        ribbon(loopPts(aFace + 0.145, 0.885, 0.078, 0.044, 5), 0.03, 0.02, { closed: true });
        // Nose & brow bridge
        ribbon([[aFace - 0.05, 0.925], [aFace, 0.915], [aFace, 0.825]], 0.03, 0.02);
        ribbon([[aFace, 0.915], [aFace + 0.05, 0.925]], 0.03, 0.02);
        // Broad mouth oval
        ribbon(loopPts(aFace, 0.75, 0.155, 0.042, 6), 0.03, 0.02, { closed: true });
        // Curl between faces (under the high arch)
        ribbon(loopPts(aCurl, 0.77, 0.09, 0.085, 5), 0.03, 0.02, { closed: true });
      }
    }

    // 4. Two upright handles at x = +-0.52, y = 1.27..1.76, 0.20 wide, 0.07 thick, top bent outward with arch hole
    for (const sx of [-1, 1]) {
      archHandle(sx * 0.52, sx, 0.10, 0.045, 1.27, 1.33, 1.66, 1.58, 0.10, 0.045, 0.07, 0.055, 1.52, 6, M_DARK);
    }
  };

  return { big, round };
};
    // agy's vessels, stretched by (x, height, depth) round their foot
    const shaped = (U, V, Y, T, sx, sy, sz) => { const c = Math.cos(T), s = Math.sin(T), P = ([u, v, y]) => { const x = ((u - U) * c + (v - V) * s) * sx, z = ((v - V) * c - (u - U) * s) * sz; return [U + x * c - z * s, V + x * s + z * c, Y + (y - Y) * sy]; }, q = (F, a, b, o) => { const p = F.P(a, b, o); return [p[0], -p[2], p[1]]; };
      return { ...k, poly: (a, m, w) => k.poly(a.map(P), m, w), bar: (F, a, b, y0, y1, o1, m, o0 = 0) => { const A = [q(F, a, y0, o0), q(F, b, y0, o0), q(F, b, y1, o0), q(F, a, y1, o0)].map(P), B = [q(F, a, y0, o1), q(F, b, y0, o1), q(F, b, y1, o1), q(F, a, y1, o1)].map(P); k.poly(B, m, 1); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; k.poly([A[i], A[j], B[j], B[i]], m, 1); } },
        text: (F, a, y, h, w, o = {}) => { const e = q(F, a - 1, y, o.out ?? .06), f = q(F, a + 1, y, o.out ?? .06), g = q(F, a, y + .5, o.out ?? .06), M = P(q(F, a, y, o.out ?? .06)), t = M[2], H = P(g), G0 = k.face(P(e).slice(0, 2), P(f).slice(0, 2)), G = k.face(G0.a, G0.b, { lean: [t, ((H[0] - M[0]) * G0.nx - (H[1] - M[1]) * G0.nz) / (H[2] - t)] }); return k.text(G, G.L / 2, t, h * sy, w, { ...o, out: .012 }); } }; };
    vessel.big = (U, V, Y, T) => make(shaped(U, V, Y, T, 1.06, 1.06, .74)).big(U, V, Y, T); vessel.round = (U, V, Y, T, n) => make(shaped(U, V, Y, T, .87, .935, .87)).round(U, V, Y, T, n);
    const u0 = -112.35, u1 = -98.45, v0 = 310.9, v1 = 329, T = .145, W = .52, rect = (a, b, c, d) => [[a, b], [c, b], [c, d], [a, d]];
    k.ground(rect(u0 - 1, v0 - 1, u1 + 1, v1 + .01), 1); k.ground(rect(-110.6, 331.2, -100.2, 357.2), 1); k.ground(rect(-109.4, v1, -101.4, 331.2), 3); k.ground(rect(-108.6, 331.2, -102.2, 358), 3);
    // red granite edge, long blocks
    const red = ['#8d4a45', '#93504a', '#874641'].map(c => k.plain(c)), gap = k.plain('#4d4038');
    const edge = (a, b, c, d, along) => { const L = along ? c - a : d - b, n = Math.round(L / 1.204), s = L / n; for (let i = 0; i < n; i++) { const p = i * s + .004, q = (i + 1) * s - .004, m = pick(red); along ? k.slab(rect(a + p, b, a + q, d), 0, T, m, m) : k.slab(rect(a, b + p, c, b + q), 0, T, m, m); } };
    edge(u0, v1 - W, u1, v1, 1); edge(u0, v0, u1, v0 + W, 1); edge(u0, v0 + W, u0 + W, v1 - W); edge(u1 - W, v0 + W, u1, v1 - W);
    // floor: beige slabs of 60 cm, wet-looking darker ones between
    const a = u0 + W, b = v0 + W, c = u1 - W, d = v1 - W, nu = Math.round((c - a) / .6), nv = Math.round((d - b) / .624), du = (c - a) / nu, dv = (d - b) / nv, bg = ['#b9ab91', '#b3a489', '#bdb097', '#ae9d80', '#b89f7c', '#b1a58e'].map(x => k.plain(x));
    k.lid(rect(a, b, c, d), T - .012, gap); for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) k.lid(rect(a + i * du + .008, b + j * dv + .008, a + (i + 1) * du - .008, b + (j + 1) * dv - .008), T, pick(bg)); k.deck(rect(u0, v0, u1, v1), T);
    // black slab under the square vessel
    const A = [-107.14, 318.42], B = [-103.7, 321.4], bl = k.plain('#3b4043'), tp = k.plain('#5d6365'), Y = T + .3; for (const [p, q] of [[[B[0], B[1]], [A[0], B[1]]], [[A[0], B[1]], [A[0], A[1]]], [[A[0], A[1]], [B[0], A[1]]], [[B[0], A[1]], [B[0], B[1]]]]) { const F = k.face(p, q); k.bar(F, 0, F.L, T, Y, .0, bl, -.1); const n = Math.round(F.L / .64); for (let i = 1; i < n; i++) k.bar(F, i * F.L / n - .008, i * F.L / n + .008, T, Y - .01, .006, k.plain('#23282b'), -.01, 1); }
    k.lid([A, [B[0], A[1]], B, [A[0], B[1]]], Y, tp); k.solid((A[0] + B[0]) / 2, (A[1] + B[1]) / 2, B[0] - A[0], B[1] - A[1], 0, 1); k.solid(-105.42, 319.9, 2.7, 1.2, 0, 3.4);
    vessel.big(-105.42, 319.92, Y, Math.PI); let n = 0; for (const u of [-110.32, -100.52]) for (const v of [326.15, 321.85, 317.5, 313.15]) { vessel.round(u, v, T, Math.PI + (rnd() - .5) * .1, n++ % 2); k.solid(u, v, .9, .9, 0, 1.8); }

    // black stone with the golden title, its front leans back
    { const p = -103.8, q = -107, f = 329.52, g = 328.98, H = 1.02, l = .31, k1 = k.plain('#1f2a33'), k2 = k.plain('#2b353c'), gold = '#d8b566', F = k.face([p, f], [q, f], { lean: [0, -l] }), t = f - l * H, tb = g + .02;
      k.poly([[p, f, 0], [q, f, 0], [q, t, H], [p, t, H]], k1); k.poly([[q, g, 0], [p, g, 0], [p, tb, H], [q, tb, H]], k1); k.poly([[q, f, 0], [q, g, 0], [q, tb, H], [q, t, H]], k2); k.poly([[p, g, 0], [p, f, 0], [p, t, H], [p, tb, H]], k2); k.poly([[p, tb, H], [p, t, H], [q, t, H], [q, tb, H]], k.plain('#56626a'));
      for (let i = 1; i < 6; i++) k.bar(F, i * F.L / 6 - .004, i * F.L / 6 + .004, 0, H, .006, k.plain('#4b565d'), -.01, 1);
      const S = [...'内蒙古师范大学盛乐校区记']; S.forEach((x, i) => k.text(F, .6 + i * .178, .47, .2, x, { color: gold, font: '"STXingkai","华文行楷","KaiTi",serif', weight: 700, out: .012 })); k.text(F, 2.42, .19, .082, '二〇〇九年九月', { color: gold, font: '"STKaiti","KaiTi",serif', out: .01, gap: 1.05 });
      const G = k.plain(gold); [.16, .2, .08, .15, .11, .12, .25, .12, .15, .1, .25, .08, .24].forEach((h, i) => { const s = .52 + i * .175; k.bar(F, s - .012, s + .012, .92 - h, .92, .012, G, 0, 1); for (let j = 0; j < h / .035; j++) k.bar(F, s - (j % 3 ? .035 : .012), s + (j % 3 ? .012 : .04), .91 - j * .035, .925 - j * .035, .012, G, 0, 1); });
      k.solid((p + q) / 2, (f + g) / 2, p - q, .54, 0, 1.1); }

    // path to the road: grey stones laid like bricks, kerb
    const grey = ['#9b9d9a', '#a3a5a1', '#949793', '#9fa09b'].map(x => k.plain(x)), kb = k.stone('#b3b1aa'); const lay = (x0, x1, y0, y1) => { k.lid(rect(x0, y0, x1, y1), .004, k.plain('#6a6a63')); const m = Math.round((y1 - y0) / .305), h = (y1 - y0) / m; for (let j = 0; j < m; j++) for (let x = x0 - (j % 2) * .305; x < x1; x += .61) { const s = Math.max(x0, x) + .005, e = Math.min(x1, x + .61) - .005; if (e - s > .04) k.lid(rect(s, y0 + j * h + .005, e, y0 + (j + 1) * h - .005), .012, pick(grey)); } };
    lay(-109.31, -101.49, v1, 331.2); lay(-108.5, -102.3, 331.2, 357.6);
    for (const [p, q, s, e] of [[-109.42, v1, -109.31, 331.3], [-101.49, v1, -101.38, 331.3], [-108.61, 331.3, -108.5, 357.6], [-102.3, 331.3, -102.19, 357.6]]) k.slab(rect(p, q, s, e), 0, .06, kb, kb); for (const [p, s] of [[-109.42, -108.5], [-102.3, -101.38]]) k.slab(rect(p, 331.2, s, 331.31), 0, .06, kb, kb);
  },
}
