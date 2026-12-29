{
  // 70th anniversary monument (photo no. 10). Sculpture and lamp modelled by agy (Gemini) from the photo, places measured from photo + satellite picture. The people are not modelled
  id: 'diao', name: '七十周年校庆雕塑和广场南边',
  trees: (u, v, kind) => u > -186 && u < -157.5 && v > 165 && v < 191 || Math.hypot(u + 159, v - 196) < 6 || u > -268 && u < -204 && v > 152 && v < 178 && Math.hypot(u + 212, v - 195) > 36,
  unsure: [[-181, 206, 5, '北边这盏大灯没拍到，照南边那盏对称放的'], [-247, 161, 4, '石墙上圆洞的个数和间距看不清']],
  build(k) {
    const { sin, cos, PI, atan2, hypot } = Math, rn = (s => () => (s = Math.imul(s ^ s >>> 15, 0x2c1b3c6d) + 0x9e3779b9 | 0, (s >>> 0) / 4294967296))(23);
    const A = ({
  ring: (k, U, V, T = 0) => {
    const D = Math.PI / 180, cT = Math.cos(T), sT = Math.sin(T);
    const uv = (x, z) => [U + x * cT + z * sT, V + x * sT - z * cT];
    const P = (x, y, z) => [U + x * cT + z * sT, V + x * sT - z * cT, y];
    const F0 = k.face(uv(0, 0), uv(1, 0));

    // Materials (daylight colours)
    const granite = k.stone('#868c93');
    const red = k.plain('#c4161c'), redTop = k.plain('#d8262b');
    const bronze = k.metal('#5b4336'), rimMat = k.metal('#7a5a45'), fieldMat = k.plain('#37353c');
    const signBody = k.plain('#4a3d3a'), signFront = k.plain('#a08370');

    // ---------------------------------------------------------------- black granite base (0 to 0.96 m)
    const B = k.raw || k, FB = B.face(uv(0, 0), uv(1, 0));
    B.box(U, V, 0, 4.5, .2, 2.75, granite, T);
    B.box(U, V, .2, 3.34, .14, 1.52, granite, T);
    B.box(U, V, .34, 3.2, .5, 1.38, granite, T);
    B.box(U, V, .84, 3.34, .14, 1.52, granite, T);
    B.solid(U, V, 3.3, 1.5, .2, 4.2, T); B.solid(U, V, 4.5, 2.75, 0, .2, T);
    B.text(FB, 0, .59, .21, '内蒙古师范大学七十周年校庆', {
      color: '#c23a33', font: '"SimHei","Microsoft YaHei",sans-serif', weight: 400, out: .705, gap: 1.02
    });

    // ---------------------------------------------------------------- red bridge arch on the plate (y = 0.96 to 1.68)
    const yBase = .98, yA = .23;
    const archStep = (rIn, rOut, depth, n, drawOuter = true) => {
      const hz = depth / 2;
      const aOut = Math.asin((yBase - yA) / rOut), aIn = Math.asin((yBase - yA) / rIn);
      const O = (i, z) => { const a = aOut + (Math.PI - 2 * aOut) * i / n; return P(Math.cos(a) * rOut, yA + Math.sin(a) * rOut, z); };
      const I = (i, z) => { const a = aIn + (Math.PI - 2 * aIn) * i / n; return P(Math.cos(a) * rIn, yA + Math.sin(a) * rIn, z); };
      for (let i = 0; i < n; i++) {
        const aMid = aOut + (Math.PI - 2 * aOut) * (i + .5) / n;
        const o0p = O(i, hz), o1p = O(i + 1, hz), i1p = I(i + 1, hz), i0p = I(i, hz);
        const o0m = O(i, -hz), o1m = O(i + 1, -hz), i1m = I(i + 1, -hz), i0m = I(i, -hz);
        k.poly([o0p, o1p, i1p, i0p], red); // front (+z)
        k.poly([o1m, o0m, i0m, i1m], red); // back (-z)
        if (drawOuter) k.poly([o0m, o1m, o1p, o0p], Math.sin(aMid) > .35 ? redTop : red); // outer curved top
        k.poly([i1m, i0m, i0p, i1p], red); // inner underside
      }
    };
    archStep(1.10, 1.30, .634, 24, true);   // main outer arch: 1.9 m wide at foot, 0.72 m high, 1.1 m deep
    archStep(1.0, 1.10, .46, 24, false);     // inner concentric arch step, set back from front and back

    // ---------------------------------------------------------------- red cup wings around the ring (three steps)
    const CY = 2.724;
    const wingBand = (rIn, rOutFn, a0Deg, a1Deg, depth, n, cap0, cap1) => {
      const hz = depth / 2, a0 = a0Deg * D, a1 = a1Deg * D;
      const O = (a, z) => { const r = rOutFn(a); return P(Math.cos(a) * r, CY + Math.sin(a) * r, z); };
      const I = (a, z) => P(Math.cos(a) * rIn, CY + Math.sin(a) * rIn, z);
      for (let i = 0; i < n; i++) {
        const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n, mid = (a + b) / 2;
        const o0p = O(a, hz), o1p = O(b, hz), i1p = I(b, hz), i0p = I(a, hz);
        const o0m = O(a, -hz), o1m = O(b, -hz), i1m = I(b, -hz), i0m = I(a, -hz);
        k.poly([o0p, o1p, i1p, i0p], red); // front
        k.poly([o1m, o0m, i0m, i1m], red); // back
        k.poly([o0m, o1m, o1p, o0p], Math.sin(mid) > .35 ? redTop : red);   // outer curved side
        k.poly([i1m, i0m, i0p, i1p], -Math.sin(mid) > .35 ? redTop : red);  // inner curved side (faces up at bottom)
      }
      if (cap0) k.poly([I(a0, -hz), O(a0, -hz), O(a0, hz), I(a0, hz)], -Math.cos(a0) > .2 ? redTop : red);
      if (cap1) k.poly([O(a1, -hz), I(a1, -hz), I(a1, hz), O(a1, hz)], Math.cos(a1) > .2 ? redTop : red);
    };
    // Lowest wing outer radius clamped only where buried deep inside the arch so the tunnel below stays clean
    const rLow = a => {
      const r0 = 1.49, x = Math.cos(a) * r0, y = CY + Math.sin(a) * r0;
      if (Math.abs(x) < .8) {
        const yMin = yA + Math.sqrt(1 - x * x) + .05;
        if (y < yMin) return (yMin - CY) / Math.sin(a);
      }
      return r0;
    };
    wingBand(1.10, rLow, -158, -22, .56, 28, true, true);        // step 1: rOut 1.62, to -15 deg, depth 0.90
    wingBand(1.17, () => 1.345, -22, 17, .30, 10, false, true);   // step 2 right: rOut 1.42, to +20 deg, depth 0.75
    wingBand(1.17, () => 1.345, 163, 202, .30, 10, true, false);  // step 2 left
    wingBand(1.10, () => 1.19, -22, 26, .38, 12, false, true);     // step 3 right: rOut 1.30, to +28 deg, depth 0.60
    wingBand(1.10, () => 1.19, 154, 202, .38, 12, true, false);   // step 3 left

    // ---------------------------------------------------------------- bronze ring (r = 0.75..1.17, depth 0.46)
    {
      const n = 48, r0 = .73, r1 = .80, r2 = 1.05, r3 = 1.099, zf = .165, zr = .195;
      const Q = (r, a, z) => P(Math.cos(a) * r, CY + Math.sin(a) * r, z);
      for (let i = 0; i < n; i++) {
        const a = i / n * 2 * Math.PI, b = (i + 1) / n * 2 * Math.PI;
        // Outer and inner cylindrical walls
        k.poly([Q(r3, a, -zr), Q(r3, b, -zr), Q(r3, b, zr), Q(r3, a, zr)], bronze);
        k.poly([Q(r0, b, -zr), Q(r0, a, -zr), Q(r0, a, zr), Q(r0, b, zr)], bronze);
        // Dark recessed fields (front & back)
        k.poly([Q(r2, a, zf), Q(r2, b, zf), Q(r1, b, zf), Q(r1, a, zf)], fieldMat);
        k.poly([Q(r2, b, -zf), Q(r2, a, -zf), Q(r1, a, -zf), Q(r1, b, -zf)], fieldMat);
        // Outer raised rim (front & back faces + step walls into field)
        k.poly([Q(r3, a, zr), Q(r3, b, zr), Q(r2, b, zr), Q(r2, a, zr)], rimMat);
        k.poly([Q(r3, b, -zr), Q(r3, a, -zr), Q(r2, a, -zr), Q(r2, b, -zr)], rimMat);
        k.poly([Q(r2, b, zf), Q(r2, a, zf), Q(r2, a, zr), Q(r2, b, zr)], rimMat);
        k.poly([Q(r2, b, -zr), Q(r2, a, -zr), Q(r2, a, -zf), Q(r2, b, -zf)], rimMat);
        // Inner raised rim (front & back faces + step walls into field)
        k.poly([Q(r1, a, zr), Q(r1, b, zr), Q(r0, b, zr), Q(r0, a, zr)], rimMat);
        k.poly([Q(r1, b, -zr), Q(r1, a, -zr), Q(r0, a, -zr), Q(r0, b, -zr)], rimMat);
        k.poly([Q(r1, a, zf), Q(r1, b, zf), Q(r1, b, zr), Q(r1, a, zr)], rimMat);
        k.poly([Q(r1, a, -zr), Q(r1, b, -zr), Q(r1, b, -zf), Q(r1, a, -zf)], rimMat);
      }
    }

    // ---------------------------------------------------------------- raised letters on the front ring field
    const at = (deg, r, flip = false, add = 0) => {
      const a = deg * D, cx = Math.sin(a) * r, cy = CY + Math.cos(a) * r;
      const t = -a + (flip ? Math.PI : 0) + add, c = Math.cos(t), s = Math.sin(t);
      return { ...F0, P: (x, y, o) => F0.P(cx + x * c - y * s, cy + x * s + y * c, o) };
    };
    const ink = { color: '#c2ab99', out: .18, gap: 1.1 };
    [...'内蒙古師範大學'].forEach((ch, i) =>
      k.text(at([-110, -93, -76, -59, -43, -27, -12][i], .925), 0, 0, .19, ch, {
        ...ink, font: '"STXingkai","华文行楷","STKaiti","KaiTi",serif'
      })
    );
    ['ᠥᠪᠥᠷ', 'ᠮᠣᠩᠭᠣᠯ', 'ᠤᠨ', 'ᠪᠠᠭᠰᠢ', 'ᠶᠢᠨ', 'ᠶᠡᠬᠡ', 'ᠰᠤᠷᠭᠠᠭᠤᠯᠢ'].forEach((w, i) =>
      k.text(at([8, 22, 40, 57, 74, 91, 108][i], .925, false, -Math.PI / 2), 0, 0, .17, w, {
        ...ink, font: '"Mongolian Baiti",serif', whole: true, gap: .26 / ([...w].length * .17)
      })
    );
    {
      const w = 'INNER MONGOLIA NORMAL UNIVERSITY';
      const adv = c => c === 'I' ? .55 : c === 'M' ? 1.2 : c === ' ' ? .75 : 1;
      const all = [...w].reduce((a, c) => a + adv(c), 0);
      let x = 0;
      [...w].forEach(ch => {
        const m = x + adv(ch) / 2;
        x += adv(ch);
        if (ch !== ' ') k.text(at(180 + 52 - m / all * 104, .93, true), 0, 0, .115, ch, {
          ...ink, font: '"Arial Narrow","Arial",sans-serif'
        });
      });
    }

    // ---------------------------------------------------------------- university sign inside the ring opening
    // the word "bagshi" = teacher in Mongolian script, traced from photo no. 12 (data/diao10/patch17.py); 1.0 = inner ring radius
    const SIGN = [[-0.136,1.0],[-0.233,0.976],[-0.329,0.929],[-0.39,0.861],[-0.411,0.785],[-0.32,0.781],[-0.267,0.807],[-0.206,0.831],[-0.21,0.717],[-0.269,0.724],[-0.32,0.781],[-0.411,0.785],[-0.404,0.717],[-0.367,0.663],[-0.308,0.631],[0.073,0.631],[0.073,0.834],[0.129,0.8],[0.173,0.756],[0.187,0.7],[0.175,0.641],[0.136,0.586],[0.087,0.554],[0.003,0.541],[-0.351,0.537],[-0.351,0.458],[-0.206,0.458],[-0.206,0.354],[-0.351,0.354],[-0.351,0.286],[-0.205,0.286],[-0.205,0.188],[-0.351,0.188],[-0.351,0.115],[-0.201,0.115],[-0.201,0.015],[-0.351,0.015],[-0.351,-0.064],[0.108,-0.055],[0.147,-0.073],[0.157,-0.11],[0.147,-0.155],[-0.351,-0.163],[-0.351,-0.236],[-0.283,-0.281],[-0.283,-0.332],[-0.378,-0.345],[-0.458,-0.394],[-0.512,-0.456],[-0.537,-0.488],[-0.28,-0.48],[0.217,-0.467],[0.28,-0.487],[0.297,-0.545],[0.281,-0.597],[0.231,-0.632],[0.164,-0.671],[0.112,-0.742],[0.051,-0.812],[-0.023,-0.835],[-0.094,-0.812],[-0.161,-0.734],[-0.222,-0.671],[-0.28,-0.654],[-0.346,-0.643],[-0.4,-0.577],[-0.54,-0.581],[-0.514,-0.661],[-0.451,-0.732],[-0.381,-0.767],[-0.318,-0.787],[-0.273,-0.86],[-0.213,-0.938],[-0.133,-0.984],[-0.066,-0.996],[0.021,-0.996],[0.094,-0.972],[0.164,-0.909],[0.226,-0.813],[0.269,-0.776],[0.353,-0.741],[0.414,-0.679],[0.444,-0.59],[0.441,-0.501],[0.407,-0.416],[0.346,-0.352],[0.266,-0.323],[0.147,-0.321],[0.101,-0.309],[0.091,-0.245],[0.283,-0.236],[0.285,-0.137],[0.264,-0.057],[0.217,0.003],[0.156,0.034],[0.091,0.046],[0.084,0.441],[0.182,0.471],[0.266,0.547],[0.309,0.641],[0.315,0.725],[0.283,0.81],[0.217,0.876],[0.136,0.92],[0.094,0.949],[0.059,1.0]].map(([x, y]) => [x * .73, CY + y * .73]);
    k.panel(F0, SIGN, -.085, .02, signBody); k.panel(F0, SIGN, .02, .035, signFront);
  },

  lamp: (k, U, V) => {
    const poleMat = k.plain('#e9e7df');
    const shaftMat = k.metal('#b89a4e'), armMat = k.metal('#c2a558');

    // Lathe helper: profile [[r, y], ...] from bottom to top, turned around (U, V) with n segments
    const lathe = (u, v, prof, n, mat, phase = 0) => {
      const Q = (r, y, a) => [u + Math.cos(a) * r, v + Math.sin(a) * r, y];
      for (let j = 0; j + 1 < prof.length; j++) {
        const [r0, y0] = prof[j], [r1, y1] = prof[j + 1];
        if (r0 === 0 && r1 === 0) continue;
        for (let i = 0; i < n; i++) {
          const a = phase + i / n * 2 * Math.PI, b = phase + (i + 1) / n * 2 * Math.PI;
          if (r0 === 0) k.poly([Q(0, y0, a), Q(r1, y1, b), Q(r1, y1, a)], mat);
          else if (r1 === 0) k.poly([Q(r0, y0, a), Q(r0, y0, b), Q(0, y1, a)], mat);
          else k.poly([Q(r0, y0, a), Q(r0, y0, b), Q(r1, y1, b), Q(r1, y1, a)], mat);
        }
      }
    };

    // Curved gold arm along azimuth angle `ang`, with slight segment overlap for watertight bends
    const curvedArm = (ang, pts, thick) => {
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const sm = k.curve(pts, .20);
      for (let i = 0; i + 1 < sm.length; i++) {
        const [r0, y0] = sm[i], [r1, y1] = sm[i + 1];
        const dr = r1 - r0, dy = y1 - y0, L = Math.hypot(dr, dy) || 1, ext = .012 / L;
        const aR = r0 - dr * ext, aY = y0 - dy * ext, bR = r1 + dr * ext, bY = y1 + dy * ext;
        k.beam([U + ca * aR, V + sa * aR, aY], [U + ca * bR, V + sa * bR, bY], thick, thick, armMat);
      }
    };

    // Gold tulip cup + milky ball (diameter 0.36 m, bottom at yBall)
    const globe = (u, v, yBall) => {
      lathe(u, v, [
        [0, yBall - .08], [.045, yBall - .07], [.055, yBall - .03],
        [.11, yBall + .025], [.095, yBall + .035], [0, yBall + .015]
      ], 8, armMat);
      k.ball(u, v, yBall, .18, .36, k.M.LAMP, 12, 6);
    };

    // ---------------------------------------------------------------- white round pole (0 to 5.6 m)
    k.column(U, V, 0, 5.6, .105, poleMat, .095, 12);
    // Base foot ring + two thin joint rings on the white pole
    lathe(U, V, [[.14, 0], [.14, .08], [.105, .14]], 12, poleMat);
    for (const yj of [1.65, 3.80]) {
      lathe(U, V, [[.095, yj - .025], [.125, yj - .02], [.125, yj + .02], [.095, yj + .025]], 12, poleMat);
    }

    // ---------------------------------------------------------------- golden ornamental shaft (5.6 to 6.7 m, octagonal)
    lathe(U, V, [
      [.095, 5.60], [.135, 5.63], [.155, 5.70], [.155, 5.76],
      [.142, 5.78], [.142, 6.32], [.160, 6.34], [.160, 6.39],
      [.100, 6.42], [.098, 6.55], [.145, 6.59], [.172, 6.66],
      [.165, 6.70], [.070, 6.70]
    ], 8, shaftMat, Math.PI / 8);

    // Upper central stem & upper-arm hub (6.7 to 7.22 m)
    lathe(U, V, [
      [.068, 6.70], [.062, 6.86], [.118, 6.90], [.124, 6.96],
      [.075, 6.99], [.040, 7.01], [.035, 7.20], [0, 7.22]
    ], 8, armMat, Math.PI / 8);

    // ---------------------------------------------------------------- lower tier: 8 long sweeping arms + 8 balls
    for (let i = 0; i < 8; i++) {
      const ang = i * Math.PI / 4;
      curvedArm(ang, [[.14, 6.65], [.44, 6.48], [.80, 6.30], [1.05, 6.42], [1.14, 6.56]], .042);
      curvedArm(ang, [[.13, 6.56], [.36, 6.36], [.64, 6.24], [.86, 6.34]], .032);
      globe(U + Math.cos(ang) * 1.14, V + Math.sin(ang) * 1.14, 6.58);
    }

    // ---------------------------------------------------------------- upper tier: 4 shorter arms + 4 balls
    for (let i = 0; i < 4; i++) {
      const ang = (i + .5) * Math.PI / 2;
      curvedArm(ang, [[.10, 6.92], [.28, 6.75], [.48, 6.80], [.56, 6.92]], .036);
      curvedArm(ang, [[.09, 6.84], [.22, 6.71], [.38, 6.76]], .030);
      globe(U + Math.cos(ang) * .56, V + Math.sin(ang) * .56, 6.94);
    }

    // ---------------------------------------------------------------- top centre stem scroll + top ball (top at 7.60 m)
    for (let i = 0; i < 4; i++) {
      const ang = i * Math.PI / 2;
      curvedArm(ang, [[.035, 7.04], [.14, 7.09], [.13, 7.17], [.035, 7.18]], .030);
    }
    globe(U, V, 7.24);
  }
});
    // the same drawing tools, everything s times as large around (U, V)
    const sized = (U, V, s, up = 0) => { const p = q => [U + (q[0] - U) * s, V + (q[1] - V) * s, (q[2] || 0) * s + up]; return { ...k, raw: k, box: (u, v, y, w, h, d, m, a, c) => k.box(...p([u, v]).slice(0, 2), y * s, w * s, h * s, d * s, m, a, c), solid: (u, v, w, d, y0, y1, a) => k.solid(...p([u, v]).slice(0, 2), w * s, d * s, y0 * s, y1 * s, a), face: (a, b) => { const F = k.face(p(a).slice(0, 2), p(b).slice(0, 2)); return { ...F, P: (q, y, o = 0) => F.P(q * s, y * s + up, o * s) }; }, poly: (a, m) => k.poly(a.map(p), m), beam: (a, b, w, h, m) => k.beam(p(a), p(b), w * s, h * s, m), column: (u, v, y0, y1, r0, m, r1 = r0, n) => k.column(...p([u, v]).slice(0, 2), y0 * s, y1 * s, r0 * s, m, r1 * s, n), ball: (u, v, y, r, h, m, a, b) => k.ball(...p([u, v]).slice(0, 2), y * s, r * s, h * s, m, a, b) }; };
    A.ring(sized(-159.05, 195.9, 1.145, -.142), -159.05, 195.9, 99.3 * PI / 180);
    for (const [u, v] of [[-181.3, 187.3], [-256.6, 170], [-181, 206]]) { A.lamp(sized(u, v, 1.82), u, v); k.solid(u, v, .4, .4, 0, 4); k.light(u + (u < -200 ? 1.5 : 2.2), v + 1, 10.4, 27); }
    // ---------------------------------------------------------------- ground: grass beside the base, grass and a pebble path south of the half circle
    k.ground([[-163, 187], [-157.2, 187], [-157.2, 206], [-163, 206]], 4);
    k.ground([[-272, 192], [-264, 192], [-258, 178], [-250, 170], [-236, 164], [-206, 162], [-206.5, 158], [-219, 156.3], [-232, 158.4], [-241, 160.4], [-251.5, 163.6], [-256.4, 166.4], [-260.4, 169.9], [-266, 176.8], [-272, 186]], 4); k.ground([[-272, 185.6], [-266.4, 176.2], [-260.8, 169.4], [-251.7, 163], [-241, 159.9], [-232, 157.6], [-219, 155.5], [-206.5, 157.3], [-203, 157.6], [-203, 152], [-219, 150], [-234, 152], [-252, 156], [-263, 162], [-272, 173], [-277, 184]], 1);
    k.ground([[-161.1, 189.8], [-157.4, 189.8], [-157.4, 197], [-161.1, 197]], 1);
    k.ground([[-158, 166], [-158, 182.6], [-160.6, 185.6], [-165, 188.4], [-171, 189], [-177.6, 189.2], [-184, 184], [-186, 166]], 1);
    k.ground([[-158, 175.6], [-163.2, 178.6], [-168.4, 182.4], [-172, 184.2], [-171, 186.6], [-166.6, 184.8], [-161.6, 181.2], [-158, 178.6]], 21);
    // clipped hedge, white water stone, wooden flower box
    const hg = k.hedge('#47733a'); { const a = [-175.2, 183.3], b = [-179.5, 189], d = atan2(b[1] - a[1], b[0] - a[0]); k.box((a[0] + b[0]) / 2 - .5, (a[1] + b[1]) / 2 + .4, 0, hypot(b[0] - a[0], b[1] - a[1]), 1.02, 1.5, hg, d); }
    { const m = k.rocky('#cbc8c0'); k.rock(-172.2, 185.9, -.1, 1.3, 1.5, 1, m, { seed: 4, round: 3, rough: .34, lean: [.2, .1] }); k.rock(-172, 186, 1.1, .8, 1.15, .7, m, { seed: 9, round: 3, rough: .36, lean: [-.2, 0], free: 1 }); k.rock(-171.4, 185.6, -.1, .8, .9, .7, m, { seed: 12, round: 3, rough: .3 }); }
    const wood = k.plain('#5c3a2e'), yel = [k.flower('#f3c31f'), k.flower('#f7d646')], lf = k.blade('#3f7a35'), tub = (u, v, w, yaw = 0) => { k.box(u, v, 0, w, .82, w, wood, yaw); k.box(u, v, .74, w + .12, .1, w + .12, k.plain('#6d4637'), yaw, 1); for (let i = 0; i < 46; i++) { const a = rn() * 6.283, q = Math.sqrt(rn()) * w * .46, x = u + cos(a) * q, z = v + sin(a) * q, h = .3 + rn() * .4, l = .12 + rn() * .16, b = rn() * 6.283; k.leaf([x - sin(b) * .05, z + cos(b) * .05, .84], [x + sin(b) * .05, z - cos(b) * .05, .84], [x + cos(b) * l, z + sin(b) * l, .84 + h], [cos(b) * .4, sin(b) * .4, .8], lf); if (i % 4 === 0) for (let j = 0; j < 3; j++) { const g = b + j * 1.05, r = .07; k.leaf([x + cos(g) * r, z + sin(g) * r, .9 + h], [x + cos(g + 2.1) * r, z + sin(g + 2.1) * r, .9 + h], [x + cos(g + 4.2) * r, z + sin(g + 4.2) * r, .93 + h], [0, 0, 1], yel[i % 8 ? 0 : 1]); } } };
    tub(-179.2, 190.4, 1.8, .9); for (const [u, v] of [[-228, 160.4], [-243.5, 163.6], [-251.5, 167]]) tub(u, v, 1.6, .2);
    { const a = [-166.8, 176.2], b = [-173.4, 178.4]; k.box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0, hypot(b[0] - a[0], b[1] - a[1]), .5, .5, k.brick('#8a6a58'), atan2(b[1] - a[1], b[0] - a[0])); }
    for (const [u, v, r] of [[-164, 175, 1], [-166.4, 173.6, 1.25], [-169.2, 174.8, 1.1], [-171.6, 175.6, .95], [-174.6, 176.6, 1.3], [-177, 175, 1], [-180, 178.4, 1.2], [-163, 171.4, 1.1]]) k.bush(u, v, r, Math.floor(rn() * 3), rn() * 6);
    for (const [u, v, h] of [[-162.6, 183.2, 5.6], [-176.4, 183.4, 12], [-179.6, 183.6, 9.6], [-168.6, 178.6, 8.8], [-160.4, 172.6, 7.6], [-166, 169.8, 9], [-172.4, 170.6, 9.6], [-177.6, 172.8, 10.4], [-183, 176.4, 9.2], [-161.6, 167.4, 8]]) k.pine(u, v, h, rn() * 6);

    // ---------------------------------------------------------------- south edge of the square: grey stone wall with round holes, tan gate, small house with a red tent roof
    const gb = k.brick('#8d8f90'), cap = k.plain('#75777a'), tan = k.stone('#bfa98a'), wl = (a, b, h = 3.7) => { const F = k.face(a, b); k.wall(F, 0, h, gb); k.wall(k.face([b[0], b[1] - .4], [a[0], a[1] - .4]), 0, h, gb); k.bar(F, -.05, F.L + .05, h, h + .16, .08, cap, -.48); return F; }, disc = (F, s, y, r, o0, o1, m) => k.panel(F, Array.from({ length: 18 }, (_, i) => [s + cos(i / 9 * PI) * r, y + sin(i / 9 * PI) * r]), o0, o1, m);
    { const F = wl([-206.5, 157.6], [-219, 155.9], 3.9); for (const s of [1.6, 5.2]) { k.bar(F, s, s + 2.8, .9, 3.3, .1, k.plain('#777b7e'), 0); k.bar(F, s + .1, s + 2.7, 1, 3.2, .12, k.plain('#e9ebea'), .1); for (let i = 0; i < 5; i++) k.bar(F, s + .3, s + 2.3 - i % 3 * .3, 2.7 - i * .32, 2.78 - i * .32, .13, k.plain('#8f9698'), .12); } }
    wl([-219, 155.9], [-232, 158], 3.7);
    { const F = k.face([-232, 158.6], [-241, 160.6]); k.wall(F, 0, 5.2, tan, [{ s: 2.7, y: 0, w: 3.6, h: 3.1, void: true }]); k.wall(k.face([-241, 159.6], [-232, 157.6]), 0, 5.2, tan, [{ s: 2.9, y: 0, w: 3.6, h: 3.1, void: true }]); k.bar(F, 2.7, 6.3, 0, 3.1, -.5, k.metal('#4f8b8a'), -.6); k.bar(F, -.15, F.L + .15, 5.2, 5.5, .2, k.plain('#cdbb9f'), -1.2); for (const s of [0, F.L]) { const p = F.at(s, -.5); k.box(p[0], p[1], 0, .3, 5.2, 1, tan, F.yaw); } }
    { const F = wl([-241, 160.2], [-251.5, 163.4], 4.1); for (const [s, y, r] of [[2.2, 2.3, .8], [5.2, 2.0, .62], [8.4, 2.5, .85]]) { disc(F, s, y, r + .14, -.02, .06, k.plain('#a6a8a8')); disc(F, s, y, r, .02, .075, k.plain('#24282b')); } }
    { const F = k.face([-251.5, 163.4], [-256.4, 166.1]), W = F.L; for (const s of [.5, W - .5]) { const p = F.at(s, -.4); k.box(p[0], p[1], 0, 1, 5.3, 1, gb, F.yaw); } k.bar(F, 0, W, 4.4, 5.6, .15, gb, -1); k.bar(F, -.15, W + .15, 5.6, 5.85, .3, cap, -1.15); }
    { const u = -262.4, v = 160.6, w = 3.3, q = .5, C = (r, h) => [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([a, b]) => [u + (a * cos(q) - b * sin(q)) * r, v + (a * sin(q) + b * cos(q)) * r, h]), P = C(w, 0), ws = { w: 1.4, h: 1.5, frame: '#6a4a35', cols: 2 }; for (let i = 0; i < 4; i++) { const F = k.face(P[(i + 1) % 4], P[i]); void F; const G = k.face(P[i], P[(i + 1) % 4]); k.wall(i % 2 < 2 ? F : G, 0, 5.4, k.plaster('#e2ddd2'), [{ s: 1, y: 1.1, ...ws }, { s: 4.2, y: 1.1, ...ws }]); }
      const E = C(w + .7, 5.2), I = C(w - .1, 5.35); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; k.poly([E[i], E[j], [u, v, 10.2]], k.metal('#b3262b')); k.poly([E[j], E[i], I[i], I[j]], k.plain('#8d2a2b')); } }
    { const F = k.face([-256.4, 166.1], [-260.4, 169.6]), wd = k.plain('#b28a4a'); for (let s = .1; s < F.L; s += .42) { const p = F.at(s, 0); k.box(p[0], p[1], 0, .16, 2.9 + (s > 1.4 && s < F.L - 1.4 ? .5 : 0), .12, wd, F.yaw, 1); } for (const y of [.5, 1.7, 2.6]) k.bar(F, 0, F.L, y, y + .14, .1, k.plain('#9a7238'), -.02); k.solid(...F.at(F.L / 2, 0), F.L, .3, 0, 3, F.yaw); }
    wl([-260.4, 169.6], [-266, 176.4], 3.9);
    // white bench at the edge
    { const F = k.face([-253, 169.4], [-255.6, 171.2]); for (const [y, o] of [[.42, .2], [.42, .4], [.6, -.02], [.78, -.06]]) k.bar(F, 0, 2, y, y + .06, o + .14, k.plain('#e6e8e6'), o); for (const s of [.2, 1.8]) k.bar(F, s - .04, s + .04, 0, .8, .5, k.plain('#cfd2d0'), 0); }
    for (const [u, v, h] of [[-214, 152.5, 9], [-221, 151.6, 8], [-227.6, 152.8, 10], [-245, 155.4, 7], [-250.6, 158, 8], [-209, 153.4, 7.6], [-269, 169.6, 8.4], [-268.6, 158, 9]]) k.tree(u, v, 2, h, Math.floor(rn() * 3), rn() * 6);
  }
}
