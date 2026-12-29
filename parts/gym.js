{
  // 体育馆 and the south-east corner of the crossing (photo no. 18). Hall with curved roof, truss, canopy: agy/gym/gym.js; the rest: measures in data/try/c18.py, m18.py
  id: 'tiyuguan', name: '体育馆和东南路口',
  walls: (u, v) => u > 160 && u < 229.6 && v > -96 && v < 99, roofs: (u, v) => u > 160 && u < 229.6 && v > -96 && v < 99, doors: (u, v) => u > 160 && u < 229.6 && v > -96 && v < 99, props: (u, v) => u > 149.5 && u < 229.6 && v > -96 && v < 99 || u > 127.6 && u < 167 && v > 99 && v < 113,
  lines: (u, v) => u > 129 && u < 166 && v > 60 && v < 121 || u > 137 && u < 151 && v > -90 && v < 61, trees: (u, v) => u > 149.4 && u < 222 && v > -96 && v < 99.5 || u > 127.6 && u < 167 && v > 99 && v < 113,
  unsure: [[218, 0, 14, '体育馆的东面和南面没有照片，是猜的'], [168, 80, 8, '这栋小楼墙上的绿字被树挡住，后半截是猜的'], [204, 78, 4, '这面墙的绿字只看清“盛乐校区”，前后的字是猜的'], [160, 0, 4, '体育馆门口的台阶只露出一点，宽度是猜的'], [195, -89, 6, '南边的小楼只拍到东北角，别的墙照着它做的']],
  build(k) {
    let r = 23; const rnd = () => (r = r * 16807 % 2147483647) / 2147483647, floor = Math.floor, hall = (k) => {
  // ---------------------------------------------------------------- Materials
  const mRoof = k.metal('#8d9aa6');
  const mFascia = k.plain('#a9adae');
  const mJoint = k.plain('#6e7376');
  const mSoffit = k.stone('#8f9496');
  const mWall = k.stone('#8b9298');
  const mPilaster = k.stone('#9aa0a5');
  const mCanopy = k.plain('#b5b7b6');
  const mCanopyTop = k.plain('#9ea3a6');
  const mCanopyBot = k.stone('#9da0a0');
  const mFin = k.plain('#8f9498');
  const mTruss = k.plain('#f1f3f3');
  const mBracket = k.plain('#eef0f0');
  const mGlass = k.plain('#3a4b57');
  const mJamb = k.plain('#6c7278');
  const mBase = k.plain('#9aa0a5');

  const GLASS_RGB = [77 / 255, 95 / 255, 107 / 255]; // #4d5f6b
  const GLASS_DARK = [58 / 255, 75 / 255, 87 / 255];

  // ---------------------------------------------------------------- Smooth roof profile (PCHIP monotone cubic Hermite)
  const makePchip = (pts) => {
    const n = pts.length;
    const xs = pts.map(p => p[0]);
    const ys = pts.map(p => p[1]);
    const h = [], d = [], m = new Array(n).fill(0);
    for (let i = 0; i < n - 1; i++) {
      h[i] = xs[i + 1] - xs[i];
      d[i] = (ys[i + 1] - ys[i]) / h[i];
    }
    m[0] = d[0];
    m[n - 1] = d[n - 2];
    for (let i = 1; i < n - 1; i++) {
      if (d[i - 1] * d[i] <= 0) m[i] = 0;
      else {
        const w1 = 2 * h[i] + h[i - 1];
        const w2 = h[i] + 2 * h[i - 1];
        m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]);
      }
    }
    return (u) => {
      if (u <= xs[0]) return ys[0];
      if (u >= xs[n - 1]) return ys[n - 1];
      let i = 0;
      while (i < n - 2 && u > xs[i + 1]) i++;
      const t = (u - xs[i]) / h[i];
      const t2 = t * t, t3 = t2 * t;
      return (2 * t3 - 3 * t2 + 1) * ys[i]
        + (t3 - 2 * t2 + t) * h[i] * m[i]
        + (-2 * t3 + 3 * t2) * ys[i + 1]
        + (t3 - t2) * h[i] * m[i + 1];
    };
  };

  const ROOF_PTS = [
    [161.9, 22.3], [170, 22.35], [176, 22.2], [182, 21.8], [189, 20.6],
    [192.5, 19.7], [196.5, 18.75], [200, 18.2], [205, 17.8], [211, 17.6], [221.6, 17.5]
  ];
  const yTop = makePchip(ROOF_PTS);
  const ROOF_THICK = 0.75;
  const yBot = (u) => yTop(u) - ROOF_THICK;

  // North/south gable upper-window head curve matching measured heights
  const HEAD_PTS = [
    [170.0, 19.05], [173.75, 19.0], [178.1, 18.8], [183.3, 18.3],
    [187.65, 17.5], [193.15, 16.6], [198.0, 15.4], [200.0, 14.9]
  ];
  const yHead = makePchip(HEAD_PTS);

  // Quad helpers with verified outward CCW winding
  // Top face (+y): u0<u1, v0<v1
  const roofQuadTop = (u0, u1, v0, v1, mat) =>
    k.poly([[u0, v0, yTop(u0)], [u1, v0, yTop(u1)], [u1, v1, yTop(u1)], [u0, v1, yTop(u0)]], mat);
  // Bottom/soffit face (-y): u0<u1, v0<v1
  const roofQuadBot = (u0, u1, v0, v1, mat) =>
    k.poly([[u0, v0, yBot(u0)], [u0, v1, yBot(u0)], [u1, v1, yBot(u1)], [u1, v0, yBot(u1)]], mat);
  // Vertical face facing north (+v): u0<u1
  const quadN = (u0, u1, v, y0a, y0b, y1a, y1b, mat) =>
    k.poly([[u1, v, y0b], [u0, v, y0a], [u0, v, y1a], [u1, v, y1b]], mat);
  // Vertical face facing south (-v): u0<u1
  const quadS = (u0, u1, v, y0a, y0b, y1a, y1b, mat) =>
    k.poly([[u0, v, y0a], [u1, v, y0b], [u1, v, y1b], [u0, v, y1a]], mat);
  // Vertical face facing west (-u): v0<v1
  const quadW = (u, v0, v1, y0, y1, mat) =>
    k.poly([[u, v1, y0], [u, v0, y0], [u, v0, y1], [u, v1, y1]], mat);
  // Vertical face facing east (+u): v0<v1
  const quadE = (u, v0, v1, y0, y1, mat) =>
    k.poly([[u, v0, y0], [u, v1, y0], [u, v1, y1], [u, v0, y1]], mat);

  // ---------------------------------------------------------------- 1. Curved Roof Shell + 20 Skylight Openings + Fascia
  // 24 strips across u = 161.9 .. 220 with exact seams at 163.0, 167.5, 170.0, 216.0
  const US = [161.9, 163.0, 167.5, 170.0];
  for (let i = 1; i <= 19; i++) US.push(170.0 + (48.8 * i) / 19);
  US.push(220.2, 221.6); // total 25 vertices = 24 strips

  const V_SEGS = [-67, -35, -3, 29, 60];

  // Solid roof strips (all except the opening strip u = 163.0 .. 167.5 at index 1)
  for (let i = 0; i < US.length - 1; i++) {
    if (i === 1) continue;
    const u0 = US[i], u1 = US[i + 1];
    for (let j = 0; j < V_SEGS.length - 1; j++) {
      roofQuadTop(u0, u1, V_SEGS[j], V_SEGS[j + 1], mRoof);
      roofQuadBot(u0, u1, V_SEGS[j], V_SEGS[j + 1], mSoffit);
    }
  }

  // Opening strip u = 163.0 .. 167.5: solid ends + 20 rectangular openings (4.2m long, 5.4m pitch, v 50 .. -58)
  {
    const u0 = 163.0, u1 = 167.5;
    const yt0 = yTop(u0), yt1 = yTop(u1), yb0 = yBot(u0), yb1 = yBot(u1);

    // Solid north end (v = 49.4 .. 60) and south end (v = -67 .. -57.4)
    roofQuadTop(u0, u1, 49.4, 60.0, mRoof);
    roofQuadBot(u0, u1, 49.4, 60.0, mSoffit);
    roofQuadTop(u0, u1, -67.0, -57.4, mRoof);
    roofQuadBot(u0, u1, -67.0, -57.4, mSoffit);

    for (let i = 0; i < 20; i++) {
      const vHi = 49.4 - i * 5.4;
      const vLo = vHi - 4.2; // 4.2 m opening

      // Inner reveal walls of the opening (0.75 m deep)
      quadS(u0, u1, vHi, yb0, yb1, yt0, yt1, mFascia); // north side of opening, faces south
      quadN(u0, u1, vLo, yb0, yb1, yt0, yt1, mFascia); // south side of opening, faces north
      quadE(u0, vLo, vHi, yb0, yt0, mFascia);          // west side of opening, faces east
      quadW(u1, vLo, vHi, yb1, yt1, mFascia);          // east side of opening, faces west

      // 4 white slats across each opening (east-west, letting light through)
      for (let s = 1; s <= 4; s++) {
        const vs = vLo + (4.2 * s) / 5;
        k.beam([u0, vs, yb0 + 0.38], [u1, vs, yb1 + 0.38], 0.14, 0.24, mTruss, 1);
      }

      // Solid 1.2 m bridge between this opening and the next
      if (i < 19) {
        roofQuadTop(u0, u1, vLo - 1.2, vLo, mRoof);
        roofQuadBot(u0, u1, vLo - 1.2, vLo, mSoffit);
      }
    }
  }

  // Fascia all round with crisp ~3 m vertical joints
  {
    const JW = 0.05;
    // West & east fascias (v = -67 .. 60, 42 panels ~3.02 m each)
    const nSide = 42, dv = 127.0 / nSide;
    const ybw = yBot(161.9), ytw = yTop(161.9);
    const ybe = yBot(221.6), yte = yTop(221.6);
    for (let i = 0; i < nSide; i++) {
      const v0 = -67.0 + i * dv;
      const v1 = v0 + dv;
      const a = i === 0 ? v0 : v0 + JW / 2;
      const b = i === nSide - 1 ? v1 : v1 - JW / 2;
      quadW(161.9, a, b, ybw, ytw, mFascia);
      quadE(221.6, a, b, ybe, yte, mFascia);
      if (i < nSide - 1) {
        quadW(161.9, v1 - JW / 2, v1 + JW / 2, ybw, ytw, mJoint);
        quadE(221.6, v1 - JW / 2, v1 + JW / 2, ybe, yte, mJoint);
      }
    }

    // North & south curved fascias following the exact US vertices, with ~3 m panel joints
    const drawCurvedFascia = (v, isNorth) => {
      const qFn = isNorth ? quadN : quadS;
      let acc = 0;
      for (let i = 0; i < US.length - 1; i++) {
        const u0 = US[i], u1 = US[i + 1];
        acc += u1 - u0;
        const hasJoint = i < US.length - 2 && acc >= 2.6;
        if (hasJoint) {
          acc = 0;
          const uJ = u1 - JW;
          qFn(u0, uJ, v, yBot(u0), yBot(uJ), yTop(u0), yTop(uJ), mFascia);
          qFn(uJ, u1, v, yBot(uJ), yBot(u1), yTop(uJ), yTop(u1), mJoint);
        } else {
          qFn(u0, u1, v, yBot(u0), yBot(u1), yTop(u0), yTop(u1), mFascia);
        }
      }
    };
    drawCurvedFascia(60.0, true);
    drawCurvedFascia(-67.0, false);
  }

  // ---------------------------------------------------------------- 2. West Wall (u = 170, v = 55 .. -62)
  {
    const yRoofW = yBot(170.0); // 21.60 m
    const FW = k.face([170.0, 55.0], [170.0, -62.0]); // facing west, s = 0 at v=55 -> s = 117 at v=-62
    const westHoles = [];
    const winOpts = {
      depth: 0.35, cols: 3, bars: 5, bar: 0.08,
      frame: '#c0c6ca', side: '#7d8388', glass: GLASS_RGB, curtain: 0.2
    };
    // 21 tall glass bays: 4.4 m wide, 1.0 m pilaster, starting at v 53.7 (s = 1.3) going south
    for (let i = 0; i < 21; i++) {
      const s = 1.3 + i * 5.4;
      westHoles.push({ s, y: 0.6, w: 4.4, h: 11.4, ...winOpts });  // below canopy: y 0.6 .. 12.0
      westHoles.push({ s, y: 13.6, w: 4.4, h: 5.6, ...winOpts });  // above canopy: y 13.6 .. 19.2
    }
    k.wall(FW, 0, yRoofW, mWall, westHoles);

    // Lighter grey pilasters between bays + corner piers (protruding 0.14 m)
    k.bar(FW, 0, 1.3, 0, yRoofW - 0.02, 0.14, mPilaster, 0, 0);
    for (let i = 0; i < 20; i++) {
      const s0 = 5.7 + i * 5.4;
      k.bar(FW, s0, s0 + 1.0, 0, yRoofW - 0.02, 0.14, mPilaster, 0, 0);
    }
    k.bar(FW, 113.7, 117.0, 0, yRoofW - 0.02, 0.14, mPilaster, 0, 0);
  }

  // ---------------------------------------------------------------- 3. East Wall (u = 216, v = -62 .. 55)
  {
    const yRoofE = yBot(218.8); // ~12.41 m
    const FE = k.face([218.8, -62.0], [218.8, 55.0]); // facing east
    const eastHoles = k.grid({
      s: 1.2, step: 6.09, n: 19, ys: [10.75], w: 5.2, h: 1.2,
      depth: 0.25, cols: 6, bars: 0, bar: 0.06,
      frame: '#b8bec2', side: '#7d8388', glass: GLASS_RGB, curtain: 0.2
    });
    { const mE = k.plaster('#c3c8cb'), jE = k.plain('#8f969a'); k.wall(FE, 0, yRoofE, mE, eastHoles); for (const y of [1.75, 2.9, 4.05, 5.2, 6.37, 7.53, 8.7, 9.85]) k.bar(FE, 0, FE.L, y, y + 0.04, 0.012, jE, -0.01, 1); for (let s = 1.5; s < FE.L; s += 3.05) k.bar(FE, s, s + 0.04, 1.55, 10.6, 0.012, jE, -0.01, 1); }
  }

  // ---------------------------------------------------------------- 4. North & South Gable Walls + Tall X-Slatted Windows + Brackets
  {
    const WINS = [
      [172.1, 175.4],
      [176.5, 179.7],
      [181.7, 184.9],
      [186.0, 189.3],
      [191.6, 194.7],
      [196.5, 199.5]
    ];
    const PIERS = [
      [170.0, 172.1],
      [175.4, 176.5],
      [179.7, 181.7],
      [184.9, 186.0],
      [189.3, 191.6],
      [194.7, 196.5]
    ];
    const SLAT_YS = [13.0, 13.68, 14.36, 15.04, 15.72, 16.40, 17.08, 17.76, 18.44];

    const buildGable = (vWall, isNorth) => {
      const sign = isNorth ? 1 : -1; // outward normal direction along v
      const qOut = isNorth ? quadN : quadS;
      const FG = isNorth
        ? k.face([218.8, vWall], [170.0, vWall]) // facing north: s=0 at u=216, s=46 at u=170
        : k.face([170.0, vWall], [218.8, vWall]); // facing south: s=0 at u=170, s=46 at u=216
      const uToS = (u) => isNorth ? 218.8 - u : u - 170.0;

      // Lower section y = 0 .. 12.4 with 6 plain dark windows (y 2.5 .. 10.5)
      const lowHoles = WINS.map(([u0, u1]) => {
        const sA = uToS(u0), sB = uToS(u1);
        return {
          s: Math.min(sA, sB), y: 2.5, w: u1 - u0, h: 8.0,
          depth: 0.30, cols: 3, bars: 4, bar: 0.055,
          frame: '#5a636b', side: '#7d8388', glass: GLASS_DARK, curtain: 0.15
        };
      });
      k.wall(FG, 0, 12.4, mWall, lowHoles);

      // Upper section y = 12.4 .. yHead(u) for piers and 6 tall slatted+X windows
      for (const [u0, u1] of PIERS) {
        qOut(u0, u1, vWall, 12.4, 12.4, yHead(u0), yHead(u1), mWall);
        // Lighter grey pilaster proud by 0.10 m from y = 0 to yHead(u)
        const s0 = uToS(u0), s1 = uToS(u1);
        const sMin = Math.min(s0, s1), sMax = Math.max(s0, s1);
        const ySMin = s0 < s1 ? yHead(u0) : yHead(u1);
        const ySMax = s0 < s1 ? yHead(u1) : yHead(u0);
        k.panel(FG, [[sMin, 0], [sMax, 0], [sMax, ySMax], [sMin, ySMin]], 0, 0.10, mPilaster);
      }

      // 6 upper windows: recessed dark blue-grey glass + reveals + white horizontal slats + big white X
      const vGlass = vWall - sign * 0.35;
      const vX = vWall - sign * 0.08;
      for (const [u0, u1] of WINS) {
        const yh0 = yHead(u0), yh1 = yHead(u1);
        // Recessed glass pane
        qOut(u0, u1, vGlass, 12.4, 12.4, yh0, yh1, mGlass);
        // 4 reveal jambs (all visible from outside)
        const vMin = Math.min(vWall, vGlass), vMax = Math.max(vWall, vGlass);
        quadE(u0, vMin, vMax, 12.4, yh0, mJamb); // west jamb faces east (+u)
        quadW(u1, vMin, vMax, 12.4, yh1, mJamb); // east jamb faces west (-u)
        // Sill facing up (+y)
        k.poly([[u0, vMin, 12.4], [u1, vMin, 12.4], [u1, vMax, 12.4], [u0, vMax, 12.4]], mJamb);
        // Sloped head soffit facing down (-y)
        k.poly([[u0, vMin, yh0], [u0, vMax, yh0], [u1, vMax, yh1], [u1, vMin, yh1]], mJamb);

        // White horizontal slats (clipped cleanly below sloped window head)
        for (const ys of SLAT_YS) {
          if (ys + 0.14 > yh0) continue; // above even the higher west side
          let ue = u1;
          if (ys + 0.14 > yh1) {
            const frac = Math.max(0, Math.min(1, (yh0 - (ys + 0.14)) / Math.max(0.01, yh0 - yh1)));
            ue = u0 + (u1 - u0) * frac;
          }
          if (ue - u0 < 0.35) continue;
          const p0 = uToS(u0), p1 = uToS(ue);
          k.bar(FG, Math.min(p0, p1) + 0.04, Math.max(p0, p1) - 0.04, ys, ys + 0.11, -0.14, mBracket, -0.26, 1);
        }

        // Big white X (two diagonals over the whole window)
        k.beam([u0 + 0.08, vX, 12.48], [u1 - 0.08, vX, yh1 - 0.08], 0.14, 0.10, mBracket, 1);
        k.beam([u1 - 0.08, vX, 12.48], [u0 + 0.08, vX, yh0 - 0.08], 0.14, 0.10, mBracket, 1);
      }

      // Smooth curved band of grey panels above the windows (u = 170 .. 199.5, yHead(u) .. yBot(u))
      const BAND_U = [170.0, 172.1, 175.4, 178.1, 181.7, 184.9, 187.65, 191.6, 194.7, 196.5, 199.5];
      for (let i = 0; i < BAND_U.length - 1; i++) {
        const u0 = BAND_U[i], u1 = BAND_U[i + 1];
        qOut(u0, u1, vWall, yHead(u0), yHead(u1), yBot(u0), yBot(u1), mWall);
      }

      // Solid east gable triangle above y = 12.4 (u = 199.5 .. 216.0, y = 12.4 .. yBot(u))
      const EAST_U = [199.5, 202.5, 205.5, 208.5, 211.5, 215.0, 218.8];
      for (let i = 0; i < EAST_U.length - 1; i++) {
        const u0 = EAST_U[i], u1 = EAST_U[i + 1];
        qOut(u0, u1, vWall, 12.4, 12.4, yBot(u0), yBot(u1), mWall);
      }

      // White triangular brackets along the gable, 0.6 m in front of the wall, every 4.3 m
      const vBr = vWall + sign * 0.6;
      const BU = [];
      for (let u = 170.0; u <= 213.1; u += 4.3) BU.push(+u.toFixed(2));
      BU.push(217.3);
      for (let i = 0; i < BU.length; i++) {
        const u = BU[i];
        const yb = yBot(u);
        const yHi = yb - 0.20;
        const yLo = yb - 1.80; // 1.6 m vertical post, bottom 1.8 m below roof underside
        // Vertical post (1.6 m)
        k.beam([u, vBr, yLo], [u, vBr, yHi], 0.12, 0.12, mBracket, 1);
        // Tie-backs into gable wall & short hanger to soffit
        k.beam([u, vWall, yLo], [u, vBr, yLo], 0.12, 0.12, mBracket, 1);
        k.beam([u, vWall, yHi], [u, vBr, yHi], 0.12, 0.12, mBracket, 1);
        k.beam([u, vBr, yHi], [u, vBr, yb], 0.10, 0.10, mBracket, 1);
        // Top curved rail + diagonal from top of east post down-right (toward west) to bottom of next post
        if (i < BU.length - 1) {
          const uNext = BU[i + 1];
          const yHiNext = yBot(uNext) - 0.20;
          k.beam([u, vBr, yHi], [uNext, vBr, yHiNext], 0.12, 0.12, mBracket, 1);
          k.beam([uNext, vBr, yHiNext], [u, vBr, yLo], 0.12, 0.12, mBracket, 1);
        }
      }
    };

    buildGable(55.0, true);
    buildGable(-62.0, false);
  }

  // ---------------------------------------------------------------- 5. White Space-Frame Truss under West Overhang + Corner Returns
  {
    const U_TI = 169.5, Y_TI = 21.2;
    const U_TO = 163.0, Y_TO = 21.0;
    const U_B = 164.6, Y_B = 18.8;

    // 3 continuous longitudinal chords from v = 56 to v = -63 (4 segments each)
    const CV = [56.0, 26.25, -3.5, -33.25, -63.0];
    for (let i = 0; i < CV.length - 1; i++) {
      k.beam([U_TI, CV[i], Y_TI], [U_TI, CV[i + 1], Y_TI], 0.20, 0.20, mTruss, 1);
      k.beam([U_TO, CV[i], Y_TO], [U_TO, CV[i + 1], Y_TO], 0.20, 0.20, mTruss, 1);
      k.beam([U_B, CV[i], Y_B], [U_B, CV[i + 1], Y_B], 0.20, 0.20, mTruss, 1);
    }

    // Bottom chord nodes at 2.7 m pitch aligned with strut tops (47.0 - k*5.4) and column at v = 55
    const vB = [];
    for (let j = 0; j < 44; j++) vB.push(+(55.1 - j * 2.7).toFixed(2)); // 55.1 down to -61.0
    vB.push(-63.0);
    // Top chord nodes staggered by 1.35 m
    const vT = [56.0];
    for (let j = 0; j < vB.length - 1; j++) vT.push(+((vB[j] + vB[j + 1]) / 2).toFixed(2));
    vT.push(-63.0);

    // Zigzag diagonals between bottom chord and both top chords + top cross-ties + roof hangers
    for (let j = 0; j < vB.length; j++) {
      const P_B = [U_B, vB[j], Y_B];
      const P_TO0 = [U_TO, vT[j], Y_TO];
      const P_TO1 = [U_TO, vT[j + 1], Y_TO];
      const P_TI0 = [U_TI, vT[j], Y_TI];
      const P_TI1 = [U_TI, vT[j + 1], Y_TI];

      // Outer web V-diagonals
      k.beam(P_B, P_TO0, 0.15, 0.15, mTruss, 1);
      k.beam(P_B, P_TO1, 0.15, 0.15, mTruss, 1);
      // Inner web V-diagonals
      k.beam(P_B, P_TI0, 0.15, 0.15, mTruss, 1);
      k.beam(P_B, P_TI1, 0.15, 0.15, mTruss, 1);
      // Top-plane alternating diagonal for true 3D space-frame triangulation
      if (j % 2 === 0) k.beam(P_TO0, P_TI1, 0.14, 0.14, mTruss, 1);
      else k.beam(P_TI0, P_TO1, 0.14, 0.14, mTruss, 1);
    }

    for (let j = 0; j < vT.length; j++) {
      const vt = vT[j];
      // Transverse tie across top chords
      k.beam([U_TO, vt, Y_TO], [U_TI, vt, Y_TI], 0.14, 0.14, mTruss, 1);
      // Hangers up to roof soffit & tie into west wall every 5.4 m (even nodes)
      if (j % 2 === 0) {
        k.beam([U_TO, vt, Y_TO], [162.9, vt, yBot(162.9)], 0.14, 0.14, mTruss, 1);
        k.beam([U_TI, vt, Y_TI], [U_TI, vt, yBot(U_TI)], 0.14, 0.14, mTruss, 1);
        if (vt <= 55.0 && vt >= -62.0) {
          k.beam([U_TI, vt, Y_TI], [170.0, vt, Y_TI], 0.14, 0.14, mTruss, 1);
        }
      }
    }

    // Corner space-frame cross-members returning along the north end (and matching south end)
    const buildCornerReturn = (isNorth) => {
      const s = isNorth ? 1 : -1;
      const vIn = isNorth ? 55.3 : -62.3;     // aligned with gable wall plane
      const vOut = isNorth ? 59.0 : -66.0;    // near north/south overhang edge
      const vMid = isNorth ? 57.1 : -64.1;    // bottom chord plane of return truss
      const vJoin = isNorth ? 55.1 : -63.0;   // west truss bottom chord endpoint
      const vTopEnd = isNorth ? 56.0 : -63.0; // west truss top chord endpoint

      // Return spans 8 m eastward from outer edge u = 163.0 -> u = 171.0 (plus corner tie to gable bracket at 174.3)
      const CU = [163.0, 165.6, 168.2, 170.0];
      const topOut = CU.map(u => [u, vOut, yBot(u) - 0.55]);
      const topIn = CU.map(u => [u, vIn, yBot(u) - 0.40]);
      const botPts = [
        [U_B, vJoin, Y_B],
        [166.4, vMid, 19.0],
        [168.8, vMid, 19.3],
        [170.0, vIn + s * 0.3, yBot(170.0) - 1.80]
      ];

      // Longitudinal return chords
      for (let i = 0; i < CU.length - 1; i++) {
        k.beam(topOut[i], topOut[i + 1], 0.16, 0.16, mTruss, 1);
        k.beam(topIn[i], topIn[i + 1], 0.16, 0.16, mTruss, 1);
        k.beam(botPts[i], botPts[i + 1], 0.16, 0.16, mTruss, 1);
      }

      // Cross-members, hangers to roof soffit, and 3D pyramidal diagonals over the corner
      for (let i = 0; i < CU.length; i++) {
        k.beam(topOut[i], topIn[i], 0.14, 0.14, mTruss, 1);
        k.beam(topOut[i], [CU[i], vOut, yBot(CU[i])], 0.14, 0.14, mTruss, 1);
        k.beam(topIn[i], [CU[i], vIn, yBot(CU[i])], 0.14, 0.14, mTruss, 1);
        k.beam(botPts[i], topOut[i], 0.14, 0.14, mTruss, 1);
        k.beam(botPts[i], topIn[i], 0.14, 0.14, mTruss, 1);
        if (i < CU.length - 1) {
          k.beam(botPts[i], topOut[i + 1], 0.14, 0.14, mTruss, 1);
          k.beam(botPts[i], topIn[i + 1], 0.14, 0.14, mTruss, 1);
          k.beam(botPts[i + 1], topOut[i], 0.14, 0.14, mTruss, 1);
          k.beam(botPts[i + 1], topIn[i], 0.14, 0.14, mTruss, 1);
          k.beam(topOut[i], topIn[i + 1], 0.14, 0.14, mTruss, 1);
        }
      }

      // Tie corner return into west truss top chords and gable wall corner
      k.beam([U_TO, vTopEnd, Y_TO], topOut[0], 0.16, 0.16, mTruss, 1);
      k.beam([U_TI, vTopEnd, Y_TI], topOut[3], 0.16, 0.16, mTruss, 1);
      k.beam([U_TO, vTopEnd, Y_TO], botPts[1], 0.14, 0.14, mTruss, 1);
      k.beam([U_TI, vTopEnd, Y_TI], botPts[2], 0.14, 0.14, mTruss, 1);

      // Extra ~8 m east return bay along the north gable overhang (u = 170 .. 178.6) on the north show corner
      if (isNorth) {
        const NU = [170.0, 174.3, 178.6];
        for (let i = 0; i < NU.length - 1; i++) {
          const u0 = NU[i], u1 = NU[i + 1];
          const A = [u0, vOut, yBot(u0) - 0.55];
          const B = [u1, vOut, yBot(u1) - 0.55];
          const D = [u1, 55.6, yBot(u1) - 0.20];
          const F = [u1, 55.6, yBot(u1) - 1.80];
          k.beam(A, B, 0.14, 0.14, mTruss, 1);
          k.beam(B, D, 0.14, 0.14, mTruss, 1);
          k.beam(A, D, 0.14, 0.14, mTruss, 1);
          k.beam(B, F, 0.14, 0.14, mTruss, 1);
          k.beam(A, F, 0.14, 0.14, mTruss, 1);
          k.beam(B, [u1, vOut, yBot(u1)], 0.12, 0.12, mTruss, 1);
        }
      }
    };

    buildCornerReturn(true);
    buildCornerReturn(false);
  }

  // ---------------------------------------------------------------- 6. Five Large Round White Columns + Top Spider Struts
  {
    const COL_VS = [55.0, 27.0, -3.0, -33.0, -62.0];
    for (const vc of COL_VS) {
      k.column(163.2, vc, 0, 18.3, 0.55, mTruss, 0.55, 16);
      k.solid(163.2, vc, 1.1, 1.1, 0, 18.3);

      // Structural steel spider capital connecting column top (y = 18.3) directly into the truss chords
      const top = [163.2, vc, 18.25];
      const vClamp = (v) => Math.max(-63.0, Math.min(56.0, v));
      k.beam(top, [164.6, vClamp(vc), 18.8], 0.18, 0.18, mTruss, 1);
      k.beam(top, [164.6, vClamp(vc - 2.7), 18.8], 0.16, 0.16, mTruss, 1);
      k.beam(top, [164.6, vClamp(vc + 2.7), 18.8], 0.16, 0.16, mTruss, 1);
      k.beam(top, [163.0, vClamp(vc - 1.35), 21.0], 0.16, 0.16, mTruss, 1);
      k.beam(top, [163.0, vClamp(vc + 1.35), 21.0], 0.16, 0.16, mTruss, 1);
    }
  }

  // ---------------------------------------------------------------- 7. Lower Canopy + 20 Triangular Grey Fins
  {
    const u0 = 160.6, u1 = 170.0;
    const y0 = 12.5, y1 = 13.1;
    const C_SEGS = [-58.0, -31.0, -4.0, 23.0, 50.0];
    for (let i = 0; i < C_SEGS.length - 1; i++) {
      const va = C_SEGS[i], vb = C_SEGS[i + 1];
      // Canopy top (+y)
      k.poly([[u0, va, y1], [u1, va, y1], [u1, vb, y1], [u0, vb, y1]], mCanopyTop);
      // Canopy soffit (-y)
      k.poly([[u0, va, y0], [u0, vb, y0], [u1, vb, y0], [u1, va, y0]], mCanopyBot);
    }
    // Edge band (west, north, south) with subtle vertical joints every 3 m
    const JW = 0.04;
    const nCW = 36, dv = 108.0 / nCW;
    for (let i = 0; i < nCW; i++) {
      const va = -58.0 + i * dv, vb = va + dv;
      const a = i === 0 ? va : va + JW / 2;
      const b = i === nCW - 1 ? vb : vb - JW / 2;
      quadW(u0, a, b, y0, y1, mCanopy);
      if (i < nCW - 1) quadW(u0, vb - JW / 2, vb + JW / 2, y0, y1, mJoint);
    }
    // North and south canopy end fascias (3 panels of ~3.13 m)
    const du = (u1 - u0) / 3;
    for (let i = 0; i < 3; i++) {
      const ua = u0 + i * du, ub = ua + du;
      const a = i === 0 ? ua : ua + JW / 2;
      const b = i === 2 ? ub : ub - JW / 2;
      quadN(a, b, 50.0, y0, y0, y1, y1, mCanopy);
      quadS(a, b, -58.0, y0, y0, y1, y1, mCanopy);
      if (i < 2) {
        quadN(ub - JW / 2, ub + JW / 2, 50.0, y0, y0, y1, y1, mJoint);
        quadS(ub - JW / 2, ub + JW / 2, -58.0, y0, y0, y1, y1, mJoint);
      }
    }

    // 20 grey triangular fins under the canopy every 5.4 m (aligned with west wall pilasters)
    // 0.3 m thick, 1.9 m deep at the wall (y = 10.6 .. 12.5), 0 at 6 m out (u = 164.0)
    for (let i = 0; i < 20; i++) {
      const vf = 48.8 - i * 5.4;
      const vn = vf + 0.15, vs = vf - 0.15;
      // North triangular face (+v)
      k.poly([[170.0, vn, 10.6], [164.0, vn, 12.5], [170.0, vn, 12.5]], mFin);
      // South triangular face (-v)
      k.poly([[170.0, vs, 10.6], [170.0, vs, 12.5], [164.0, vs, 12.5]], mFin);
      // Sloped underside (-u, -y)
      k.poly([[170.0, vn, 10.6], [170.0, vs, 10.6], [164.0, vs, 12.5], [164.0, vn, 12.5]], mFin);
    }
  }

  // ---------------------------------------------------------------- 8. Slanting White Struts (every 5.4 m along west side)
  {
    const dvBelow = 13.1 * (3.0 / 5.7); // same north-south slope below canopy (~6.895 m)
    for (let i = 0; i < 21; i++) {
      const vc = 50.0 - i * 5.4; // passes through canopy front edge from v = 50 to v = -58
      const pGround = [160.6, vc + dvBelow, 0];
      const pCanopy = [161.0, vc, 13.1];
      const pTruss = [164.6, vc - 3.0, 18.8];
      k.beam(pGround, pCanopy, 0.22, 0.22, mTruss, 1);
      k.beam(pCanopy, pTruss, 0.22, 0.22, mTruss, 1);
      // Small ground plinth pad at each strut foot
      k.box(pGround[0], pGround[1], 0, 0.42, 0.24, 0.42, mBase, 0, 1);
    }
  }

  // ---------------------------------------------------------------- 9. Hall Collision Solid
  // Hall footprint: u 170..216 (center 193, width 46), v -62..55 (center -3.5, depth 117), y 0..18
  k.solid(194.4, -3.5, 48.8, 117.0, 0, 18.0);
};
    // ground: road with a rounded corner, planted corner, paving round the hall
    k.ground([[160, -95], [221.6, -95], [221.6, 64], [212.6, 64], [212.6, 98], [160, 98]], 3); k.ground([[150, -95], [161, -95], [161, 99], [150, 99]], 3); k.ground([[137.6, 101], [137.6, -95], [150, -95], [150, 77], [150.7, 88.7], [153, 90.3], [156.4, 95.3], [163.3, 98.3], [172, 98.6], [172, 102.6], [137.6, 102.6]], 2); k.ground([[128, 101], [166.4, 101], [165.2, 103.4], [164.8, 105.5], [165.2, 107.6], [166.4, 110], [128, 110], [129.2, 107.6], [129.6, 105.5], [129.2, 103.4]], 2);
    k.ground([[150.3, 64], [163, 64], [163, 73], [167, 73], [167, 90], [212.6, 90], [212.6, 98.4], [172, 98.4], [163.3, 98.1], [156.5, 95.1], [153.2, 90.1], [150.9, 88.5], [150.3, 77]], 28); k.ground([[158, -95], [177, -95], [177, -77], [151, -77], [151, -95]], 28);
    for (const [a, b] of [[[160, -78], [168, -86]], [[177, -79], [166, -84]], [[168, -86], [172, -91]], [[168, -86], [163, -93]]]) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = -(b[1] - a[1]) / l * .8, y = (b[0] - a[0]) / l * .8; k.ground([[a[0] + x, a[1] + y], [b[0] + x, b[1] + y], [b[0] - x, b[1] - y], [a[0] - x, a[1] - y]], 3); }
    { const kb = k.stone('#b7b3aa'), P = k.curve([[150.05, 76], [150.2, 82], [150.7, 87.4], [152.7, 90.4], [156.2, 95.1], [159.6, 97.4], [163.3, 98.35], [168, 98.6], [173, 98.6]], .8); for (let i = 0; i + 1 < P.length; i++) { const [a, b] = [P[i], P[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); k.box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -.2, l + .04, .235, .46, kb, Math.atan2(b[1] - a[1], b[0] - a[0]), 1); } }
    // white lines: two crossings, lane lines
    const ln = k.M.LINE, yel = k.plain('#c9a145'); for (let u = 139.1; u < 151; u += 1.05) k.box(u, 116.95, -.13, .45, .015, 4.5, ln, 0, 1); for (let u = 138.2; u < 150; u += .98) k.box(u, 90.8, -.13, .46, .015, 4.5, ln, 0, 1); for (const u of [138.2, 149.5]) k.beam([u, -90, -.128], [u, 86.5, -.128], .15, .02, ln, 1); for (let v = -88; v < 84; v += 7) k.beam([143.9, v, -.128], [143.9, v + 3.2, -.128], .14, .02, yel, 1); k.beam([144.2, 87.6, -.128], [149.4, 87.6, -.128], .3, .02, ln, 1);

    k.height([[156, -96], [229.6, -96], [229.6, 99], [156, 99]], 0); const mv = (k, d) => { const p = a => [a[0], a[1] + d, ...a.slice(2)], q = a => a.map(p); return { ...k, face: (a, b, ...r) => k.face(p(a), p(b), ...r), poly: (a, ...r) => k.poly(q(a), ...r), beam: (a, b, ...r) => k.beam(p(a), p(b), ...r), column: (u, v, ...r) => k.column(u, v + d, ...r), box: (u, v, ...r) => k.box(u, v + d, ...r), solid: (u, v, ...r) => k.solid(u, v + d, ...r), lid: (a, ...r) => k.lid(q(a), ...r), slab: (a, ...r) => k.slab(q(a), ...r), deck: (a, ...r) => k.deck(q(a), ...r), light: (u, v, ...r) => k.light(u, v + d, ...r) }; }; hall(mv(k, -5)); k.height([[170, -67], [216, -67], [216, 50], [170, 50]], 18); // photo no. 32 and both satellite pictures: the hall ends 5 m further south than thought at first
    // stepped base in front of the hall: grey panels with white lines, wide steps
    ((k) => { const T = 2.6, U = 159.9, a = -66, b = 59, s0 = -26, s1 = 24, g = k.plain('#a3a9ad'), wl = k.plain('#e6e8e8'), st = k.stone('#a9a7a2'), top = k.stone('#b4b2ad'); const front = (v0, v1) => { const F = k.face([U, v1], [U, v0]); k.wall(F, 0, T, g); for (const y of [.55, 1.5, 2.02]) k.bar(F, 0, F.L, y, y + .09, .03, wl, -.01); for (let s = 1.5; s < F.L; s += 1.5) k.bar(F, s, s + .03, .1, T - .15, .015, k.plain('#7f868b'), -.01, 1); k.bar(F, 0, F.L, T - .13, T, .06, wl, -.05); k.box(U - .7, (v0 + v1) / 2, 0, 1.3, .38, v1 - v0, k.stone('#9d9b96')); };
      front(a, s0); front(s1, b); for (const [p, q] of [[[170, b], [U, b]], [[U, a], [170, a]]]) { const F = k.face(p, q); k.wall(F, 0, T, g); k.bar(F, 0, F.L, T - .13, T, .06, wl, -.05); } k.lid([[U, a], [170, a], [170, b], [U, b]], T, top); k.deck([[U, a], [170.2, a], [170.2, b], [U, b]], T);
      const n = 16, d = .33; for (let i = 0; i < n; i++) { const y = T * (n - i) / n, u = U - i * d; k.wall(k.face([u - (i ? 0 : 0), s1], [u, s0]), y - T / n, y, i % 2 ? st : k.stone('#9a9893')); if (i) { k.poly([[u, s1, y], [u, s0, y], [u + d, s0, y], [u + d, s1, y]], st); k.deck([[u, s0], [u + d, s0], [u + d, s1], [u, s1]], y); } }
      for (const v of [s0 - .25, s1 + .25]) { k.slab([[U - n * d, v - .25], [U + .1, v - .25], [U + .1, v + .25], [U - n * d, v + .25]], 0, .45, g, wl); k.beam([U - n * d, v, .55], [U, v, T + .35], .5, .5, g); k.solid(U - n * d / 2, v, n * d, .5, 0, 3); } for (const v of [-15, -1, 13]) { k.beam([U - n * d, v, .95], [U, v, T + .9], .06, .06, wl, 1); for (let i = 0; i <= 4; i++) k.box(U - n * d * i / 4, v, T * (1 - i / 4), .05, .92, .05, wl, 0, 1); }
      // glass doors
      const F = k.face([169.8, 12], [169.8, -14]); k.bar(F, 0, F.L, T, T + 3.1, .05, k.plain('#4c5e69'), -.1); for (let s = 0; s <= F.L; s += 1.3) k.bar(F, Math.min(s, F.L - .1), Math.min(s + .1, F.L), T, T + 3.2, .12, wl, 0); for (const y of [T + 2.35, T + 3.1]) k.bar(F, 0, F.L, y, y + .1, .12, wl, 0); for (const v of [-10, -1, 8]) k.light(168, v, 6.5, 12); })(mv(k, -5));

    // small building north of the hall, cream stone, green letters
    { const u0 = 168, u1 = 204, v0 = 70, v1 = 86, H = 6.55, m = k.stone('#cfc2ad'), wh = k.plain('#e9e4d8'), dk = k.plain('#565049'), base = k.stone('#8f9294'), w = { cols: 2, bars: .7, bar: .07, depth: .22, frame: '#d9d9d5', glass: [.30, .36, .40], side: '#b8ad9a', curtain: .4 }; const S = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]; S.forEach((p, i) => { const q = S[(i + 1) % 4], F = k.face(p, q), n = Math.max(3, Math.round(F.L / 4.2)), t = F.L / n, west = i === 3, east = i === 1; k.wall(F, 0, H, m, west ? [{ s: 3, y: 1, w: 1.6, h: 1.7, ...w }, { s: 11.6, y: 1, w: 1.6, h: 1.7, ...w }] : east ? [] : [...Array(n)].flatMap((_, j) => [{ s: j * t + t / 2 - .9, y: 4, w: 1.8, h: 1.6, ...w }, ...((i ? j * t > 16 : j * t < 16) ? [{ s: j * t + t / 2 - .9, y: 1, w: 1.8, h: 1.7, ...w }] : [])])); if (east) { k.bar(F, 0, F.L, 1.5, 2.05, .07, base, -.02); const d = k.plain('#dfe2e2'); k.bar(F, 8.2, 9.9, 1.55, 4, .06, k.plain('#9da3a5'), 0); for (const x of [8.28, 9.08]) k.bar(F, x, x + .74, 1.6, 3.92, .08, d, .05); k.text(F, 1.2, 4.95, .6, '内蒙古师范大学盛乐校区体育学院', { color: '#1f9a5c', out: .07, gap: 1.05 }); k.column(u1 + .12, v1 - .5, 1.5, H, .08, wh); }
        k.bar(F, -.06, F.L + .06, 0, .7, .06, base, -.02); for (let s = 1.2; s < F.L; s += 1.2) k.bar(F, s, s + .025, .7, H, .012, k.plain('#b3a692'), -.01, 1); for (const y of [2.05, 3.4, 4.75]) k.bar(F, 0, F.L, y, y + .025, .012, k.plain('#b3a692'), -.01, 1); k.bar(F, -.25, F.L + .25, H, H + .35, .25, dk, -.1); k.bar(F, -.6, F.L + .6, H + .35, H + 1.25, .6, wh, .3); });
      const e = .3, y = H + .9, Q = [[u0 - e, v0 - e, y], [u1 + e, v0 - e, y], [u1 + e, v1 + e, y], [u0 - e, v1 + e, y]], M = (v0 + v1) / 2, rf = k.metal('#59636c'); k.poly([Q[0], Q[1], [u1 + e, M, y + .8], [u0 - e, M, y + .8]], rf); k.poly([Q[2], Q[3], [u0 - e, M, y + .8], [u1 + e, M, y + .8]], rf); for (const [u, f] of [[u0 - e, 1], [u1 + e, 0]]) k.poly(f ? [[u, v1 + e, y], [u, v0 - e, y], [u, M, y + .8]] : [[u, v0 - e, y], [u, v1 + e, y], [u, M, y + .8]], rf); k.lid([[u0 - .6, v0 - .6], [u1 + .6, v0 - .6], [u1 + .6, v1 + .6], [u0 - .6, v1 + .6]], H + .35, wh, 1); k.height(S, H + 1);
      const F = k.face([u0, v1], [u0, v0]); k.text(F, .8, 5.75, .55, '内蒙古师范大学体育学院', { color: '#1f9a5c', out: .07, gap: 1.05 }); k.solid((u0 + u1) / 2, (v0 + v1) / 2, u1 - u0, v1 - v0, 0, 7); }
    // the small building south of the hall: data/stand29/stand.js (video no. 30)

    // corner of the crossing: pine, cypresses, elms, round bushes
    k.pine(165, 93.6, 9.8, 1); for (const [u, v, h] of [[162.6, 96, 5.5], [161.5, 91.6, 8.2], [157, 89.6, 4.9], [151.5, 83, 5], [167.8, 95.2, 6], [171.5, 94, 7.4], [176, 95.6, 6.2], [181, 93.8, 7], [186.4, 95.3, 6.4], [192, 94, 7.2], [197.6, 95.6, 6], [203, 94.2, 7], [208.6, 95.4, 6.4], [152.6, 71.5, 5.6]]) k.tree(u, v, 3, h, floor(rnd() * 3), rnd() * 6);
    for (const [u, v, h] of [[159.2, 87.4, 9.2], [154.8, 83.4, 7.4], [156.4, 78.4, 7.8], [160.6, 80, 8.2], [153, 77.6, 7], [164.4, 84.6, 7.6], [173.6, 97, 7], [184, 92.4, 7.6], [195, 92.4, 7.8], [206, 92.6, 7.2], [159, 71, 7.4], [156, 67.4, 7.4]]) k.tree(u, v, 2, h, floor(rnd() * 3), rnd() * 6);
    for (const [u, v, a] of [[159.6, 96, 1.75], [155.6, 89.3, 1.5], [151.6, 79.4, 1.8], [151.7, 75.6, 1.6], [157.8, 93.6, .7], [153.6, 87.6, .6], [161.4, 88.6, 1.1], [152, 72.6, 1.2], [169.6, 96.7, 1.3], [179, 96.6, 1.2], [189, 96.8, 1.3], [200.4, 96.6, 1.2], [210.6, 96.4, 1.3]]) { k.bush(u, v, a, floor(rnd() * 3), rnd() * 6); if (a > 1.4) k.bush(u + .3, v - .4, a * .82, floor(rnd() * 3), rnd() * 6); }
    // rows of elms with white trunks along the pavement
    const pit = k.stone('#8f8b84'); for (const [a, b] of [[27, 63], [-72, -29]]) for (let v = a; v <= b; v += 5.1) for (const u of [153.6, 157.6]) { const x = u + (rnd() - .5) * .3; k.tree(x, v, 2, 6.6 + rnd() * 1.4, floor(rnd() * 3), rnd() * 6); k.column(x, v, 0, 1.25, .135, k.plain('#e4dfd6'), .125, 8); for (const [p, q, w, d] of [[0, .68, 1.5, .14], [0, -.68, 1.5, .14], [.68, 0, .14, 1.5], [-.68, 0, .14, 1.5]]) k.box(x + p, v + q, 0, w, .06, d, pit, 0, 1); }
    for (const [u, v, q, h] of [[154, -80, 2, 7], [155.5, -86, 3, 6], [153.6, -92, 2, 7.4], [160, -90, 3, 5], [173, -86, 2, 6], [175, -93, 3, 5.4], [204, 68, 2, 5.4], [208.5, 68, 2, 5.4], [207.5, 80, 2, 6.6], [209.5, 86, 2, 6.4]]) k.tree(u, v, q, h, floor(rnd() * 3), rnd() * 6);
    // lamps with two portrait banners, blue foot
    const wp = k.plain('#e8ebec'), bp = k.plain('#1f6fb2'); for (const v of [232.6, 196, 160, 124, 85.6, 50, 14, -22, -58]) { const u = 151.7; k.column(u, v, 0, 3.1, .1, bp, .09); k.column(u, v, 3.1, 7.5, .09, wp, .06); k.box(u, v, 0, .4, .12, .4, k.stone('#9d9b96'), 0); k.beam([u, v, 7.2], [u - 1.1, v, 7.75], .08, .08, wp, 1); k.beam([u - 1.1, v, 7.75], [u - 2, v, 7.85], .07, .07, wp, 1); k.box(u - 2.1, v, 7.74, .85, .12, .3, wp, 0, 1); k.box(u - 2.1, v, 7.71, .6, .03, .2, k.M.LAMP, 0, 1); k.light(u - 2.1, v, 7.5, 15); k.solid(u, v, .24, .24, 0, 4);
      for (const [q, c1, c2, sh] of [[-.36, '#d99a3c', '#7fb2cf', '#c8c4bd'], [.36, '#6d6a6e', '#9a5b86', '#c8c4bd']]) for (const G of [k.face([u + q + .27, v + .02], [u + q - .27, v + .02]), k.face([u + q - .27, v - .02], [u + q + .27, v - .02])]) { k.bar(G, 0, .54, 1.95, 3.7, .012, k.plain('#e9e4e0'), 0, 1); k.panel(G, [[0, 1.95], [.54, 1.95], [.54, 2.75], [0, 2.2]], 0, .02, k.plain(c1)); k.bar(G, .16, .4, 2.62, 3.02, .026, k.plain(c2), .01, 1); k.bar(G, .22, .34, 3.02, 3.2, .026, k.plain('#c79a80'), .01, 1); k.bar(G, .21, .35, 3.16, 3.24, .03, k.plain('#2b2624'), .01, 1); k.bar(G, .06, .48, 3.45, 3.5, .026, k.plain('#a8564a'), .01, 1); } for (const y of [1.95, 3.7]) k.beam([u - .64, v, y], [u + .64, v, y], .03, .03, wp, 1); }
    // white-green sign post, red cabinet, pair of bins
    { const F = k.face([153.62, 85.75], [153.22, 86.05]); k.box(153.4, 85.85, 0, .5, 2.4, .2, k.plain('#efefeb'), -.64); const f = k.face([153.7, 86.05], [153.25, 86.38]); for (const G of [F, k.face([153.2, 85.95], [153.6, 85.65])]) { k.bar(G, .02, G.L - .02, 1.78, 1.98, .19, k.plain('#1fa06a'), .1, 1); for (let i = 0; i < 9; i++) k.bar(G, .1, G.L - .12 - i % 3 * .06, .5 + i * .13, .53 + i * .13, .19, k.plain('#8f9693'), .1, 1); k.bar(G, .12, .3, 2.08, 2.2, .19, k.plain('#7d8a55'), .1, 1); } k.solid(153.4, 85.85, .5, .4, 0, 2.4); }
    { k.box(152.7, 84.3, 0, .9, 1.85, .55, k.plain('#c81f1c'), -.35); for (const s of [-.2, .2]) { const G = k.face([153.05, 84.75], [152.2, 84.44]), m = G.L / 2 + s; k.bar(G, m - .13, m + .13, .85, 1.65, .1, k.plain('#4a2a28'), .02, 1); k.bar(G, m - .05, m + .05, .9, 1.3, .12, k.plain('#e0562e'), .02, 1); } }
    { const y = -.62, dk = k.plain('#33383b'), gr = k.plain('#b9bdbf'), q = [154.4, 87.55]; k.box(...q, 0, 1.2, .95, .42, dk, y); k.box(...q, .95, 1.36, .09, .56, dk, y); for (const s of [-.3, .3]) { const c = Math.cos(y), n = Math.sin(y); k.box(q[0] + c * s, q[1] + n * s, .1, .5, .72, .47, gr, y, 1); } }
  },
}
