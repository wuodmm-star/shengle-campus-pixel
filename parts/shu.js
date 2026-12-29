// photo no. 23: road between 行知楼 and the canteen: strip with junipers, elms and round shrubs, signpost 树人路, blue help post, camera pole, bin, cabinet, tall mast; white-blue pole on the square
{
  id: 'shuren', name: '树人路口', job: 23,
  props: (u, v) => u > 122 && u < 137.6 && v > 251 && v < 283, lines: (u, v) => u > 137 && u < 149 && v > 238 && v < 292,
  trees: (u, v) => u > 122 && u < 137.5 && v > 250 && v < 283,
  unsure: [[148.9, 265.2, 5, '蓝白杆子只拍到下面四米半，上面是猜的'], [134.2, 277.3, 12, '高杆顶上的灯没有拍到，是猜的']],
  build(k) {
    const T = Math.PI / 2, P = ((k) => {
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
      k.text(F, .31, 1.80, .13, '树人路', { color: '#2f3437', out: .012, gap: 1.08 });

      // Green direction band y 1.50..1.68 with white text
      k.bar(F, 0, .62, 1.50, 1.68, .010, green, 0);
      k.text(F, .31, 1.59, .11, '↑ 行知楼', { color: '#f3f7f5', out: .018, gap: 1.0 });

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
})(k);
    k.ground([[124.4, 262], [126, 266.5], [129, 270.5], [131, 273], [131, 280.5], [137.6, 280.5], [137.6, 262]], 28); k.ground([[132.5, 241], [137.6, 241], [137.6, 280.5], [132.5, 280.5]], 1);
    P.sign(136.95, 272.26, T); P.phone(136.95, 272.92, T); P.camera(136.75, 273.55, T); P.bin(136.55, 270.75, T); P.cabinet(133.8, 275.75, Math.PI / 4); P.mast(133.9, 277.35); P.house(136.5, 254.15, T);
    // kerb of the strip, broken yellow line in the middle, white edge lines
    { const kb = k.stone('#bdb8ae'); k.beam([137.68, 240.1, -.045], [137.68, 281.2, -.045], .2, .21, kb, 1); const y = -.117, q = (u0, v0, u1, v1, m) => k.poly([[u0, v0, y], [u1, v0, y], [u1, v1, y], [u0, v1, y]], m), Y = k.plain('#c9a24a'), W = k.plain('#c9c9c4');
      for (const [a, b] of [[240.2, 246.2], [250.2, 256.2], [260.2, 266.2], [270.2, 276.2]]) q(142.93, a, 143.07, b, Y); q(138.35, 240, 138.47, 279.4, W); q(147.5, 245, 147.62, 279.4, W);
      for (let u = 138.2; u < 147.9; u += .9) q(u, 279.6, u + .45, 283.4, W); }
    // white and blue pole at the edge of the square
    k.column(148.9, 265.18, 0, 2.58, .072, k.plain('#2f74c8'), .068, 8); k.column(148.9, 265.18, 2.58, 6.6, .066, k.plain('#e8ecf2'), .048, 8); k.solid(148.9, 265.18, .3, .3, 0, 2.6); k.box(148.9, 265.18, 6.55, .5, .12, .2, k.plain('#dfe3e8'), 0, 1);
    // trees as in the photo
    for (const [u, v, q, h, a, r] of [[136.2, 254.5, 3, 5.2, 1, .4], [132.5, 252.2, 2, 5.6, 0, 2], [133.6, 256.7, 2, 5.7, 2, 4.1], [136.4, 258.75, 3, 3.5, 0, 1], [131.4, 262.5, 2, 6.6, 1, 3], [133.2, 263.95, 3, 4.1, 2, 0], [136.1, 268, 3, 5.2, 1, 2], [135.4, 271.4, 3, 5.6, 0, 3], [129.4, 269.2, 2, 6, 0, 1], [129.4, 275.6, 2, 8, 2, 2.6], [128.6, 265.8, 2, 5.6, 1, 5]]) k.tree(u, v, q, h, a, r);
    k.pine(128.6, 254.5, 9.4, 1); k.pine(127.6, 272, 8.4, 4); k.tallSpruce(136.5, 274.95, 6, 1.5); for (const [u, v, r] of [[136, 256.1, .95], [136.7, 260.8, 1.05], [136.9, 268.95, .55], [135.2, 278.3, .8]]) k.bush(u, v, r, 1, v);
  },
}
