{
  // yard west of 行知楼 and the strip of pines towards the lake road (photo no. 34, taken from a window on the fourth floor). Camera: data/job34/e34.py, places: q34.py + satellite
  id: 'xiyuan', name: '行知楼西侧的院子',
  props: (u, v) => u > -53.6 && u < -9 && v > 163 && v < 238, lines: (u, v) => u > -53 && u < -9 && v > 163 && v < 238,
  trees: (u, v) => u > -53.6 && u < -24 && v > 128 && v < 259,
  unsure: [[-28.8, 200, .4, '这条路照片里是红格灰砖；最新的卫星图上已经改成紫色沥青，这里照你的照片做'], [-42, 150, 6, '这一头的树离得远，棵数按卫星图估的'], [-16, 187, .4, '靠南这一角照片没拍到，是照旁边的石板接过来的']],
  build(k) {
    let r = 34; const rnd = () => (r = r * 16807 % 2147483647) / 2147483647, R = (a, b, c, d, g, only) => k.ground([[a, b], [c, b], [c, d], [a, d]], g, only), A = 181.7, B = 236.3;
    // ground: needles under the trees, bricks with red bands, pale slabs in front of the wing
    R(-53.4, 128, -33.4, 259, 28, [0, 1]); R(-53.4, 163, -33.4, 236.5, 28, [0, 1, 3, 4, 13, 14]); R(-53.4, 236.4, -33.6, 259, 28);
    R(-33.4, 162.9, -24.1, B, 29); k.ground([[-53.6, 228.6], [-36.4, 228.6], [-35, 228.3], [-34, 227.5], [-33.4, 226], [-33.4, B], [-53.6, B]], 29); R(-24.1, A, -9, B, 20);
    R(-47.1, 146, -46, 228.6, 31); k.ground([[-46.4, 220.8], [-40.2, 228.6], [-41.6, 228.6], [-46.4, 222.5]], 31); k.ground([[-33.4, 167], [-33.4, 168.3], [-46, 176.2], [-46, 174.9]], 31);
    k.ground([[-33.4, 193.6], [-33.4, 194.5], [-36.4, 192.6], [-39, 189.3], [-41.6, 183.4], [-42.4, 178.4], [-43.2, 178.6], [-42.4, 183.8], [-39.7, 189.8], [-37, 193.2]], 11);
    // edge stones
    const edge = k.stone('#d8d4cb'), kerb = k.stone('#a7a197'), strip = k.stone('#bfc0c1'), slot = k.plain('#4b4a48');
    k.beam([-24.15, A, .04], [-24.15, B, .04], .34, .1, edge); for (const v of [205.3, 213.8, 221.4, 229.6]) k.beam([-24.4, v, .05], [-24.4, v + .8, .05], .12, .06, slot, 1);
    for (let v = 191.2; v < B; v += 7.8) k.beam([-24, v, .005], [-9, v, .005], .36, .02, strip, 1);
    const run = L => { for (let i = 0; i + 1 < L.length; i++) k.beam([...L[i], .03], [...L[i + 1], .03], .14, .12, kerb, 1); };
    run([[-33.45, 163], [-33.45, 226], [-34.05, 227.5], [-35, 228.3], [-36.4, 228.6], [-53.4, 228.6]]); run([[-53.4, B + .05], [-33.4, B + .05]]);
    // pines, one by one from the photo; the far ones from the satellite picture
    for (const [u, v, h] of [[-39, 168.4, 9.4], [-38.6, 189.8, 11.6], [-37.6, 200.6, 9.8], [-42.8, 209.6, 11.4], [-45.4, 211.9, 7.4], [-44.8, 222.9, 7.6], [-45.6, 227, 9.2], [-47.6, 239, 7.6], [-44.9, 201.6, 8], [-43.8, 172.6, 7.2], [-44.4, 167.4, 6.8], [-44.8, 196.2, 8], [-48.6, 209.4, 6.2], [-44.2, 146.6, 7.2], [-44.6, 152.4, 7], [-44.2, 181, 6.6], [-38, 157.6, 8.4], [-39.2, 146.8, 8], [-43.6, 160.6, 6.6], [-38.6, 245.6, 9.4], [-44, 256.4, 9], [-43.2, 247.4, 7.4], [-38.4, 137, 8], [-44, 139.4, 7.6]]) k.pine(u, v, h, rnd() * 6);
    for (const v of [131.6, 136.8, 142.2, 147.6, 153, 158.6, 164.4, 170, 175.8, 187, 192.4, 204.8]) k.pine(-50.6 + (rnd() - .5), v, 6.4 + rnd() * 2.2, rnd() * 6);
    for (const v of [240.6, 245.8, 251, 256.2]) k.pine(-50.6 + (rnd() - .5), v, 6.6 + rnd() * 2, rnd() * 6);
    k.tallSpruce(-37, 220.6, 8.2); k.tree(-48.4, 220.6, 3, 4.6, 1, 2); k.tree(-49.2, 214.6, 3, 5.6, 0, 1); k.tree(-46.4, 176.6, 3, 5.2, 2, 4);
    // an umbrella of hanging branches: crooked trunk, dome of twigs, curtains of leaves that end at different heights
    const twig = k.plain('#8d8472'), leaf = [k.plain('#6c7440'), k.plain('#85864f')], WEEP = (k, u, v, h, w, rnd, bark, lime) => { k.column(u, v, 0, .7, .1, lime, .09, 7); k.column(u, v, .7, h * .8, .09, bark, .07, 7); k.solid(u, v, .3, .3, 0, 1.9);
      const N = 52, top = r => h - .55 * h * .5 * (r / w) ** 2.4, P = (a, r, y) => [u + Math.cos(a) * r, v + Math.sin(a) * r, y];
      for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + rnd() * .4, m = w * .55; k.beam([u, v, h * .72], P(a, m, top(m) + .02), .06, .06, twig, 1); k.beam(P(a, m, top(m) + .02), P(a, w * .95, top(w * .95) - .1), .05, .05, twig, 1); }
      for (let j = 0; j < 7; j++) for (let i = 0; i < N; i++) { const r = w * Math.sqrt((j + .3 + rnd() * .6) / 7), a = (i + rnd()) / N * 6.283, y = top(r) + (rnd() - .3) * .16, l = (.35 + rnd() * .5) * (.5 + r / w) * h * .3, s = .06 + rnd() * .06, c = Math.cos(a), q = Math.sin(a); // one hanging tuft
        k.leaf([u + c * r - q * s, v + q * r + c * s, y], [u + c * r + q * s, v + q * r - c * s, y - .03], P(a + (rnd() - .5) * .1, r * (1.02 + rnd() * .06), y - l), [c * .6, q * .6, .6], leaf[i % 2]); if (j > 4) { const z = Math.max(.35, y - l * (1.4 + rnd() * .9)); k.leaf([u + c * r * 1.03 - q * s, v + q * r * 1.03 + c * s, y - l * .5], [u + c * r * 1.03 + q * s, v + q * r * 1.03 - c * s, y - l * .55], P(a, r * 1.05, z), [c * .8, q * .8, .4], leaf[(i + 1) % 2]); } } };
    // elms with hanging branches
    const bark = k.plain('#8d8378'), lime = k.plain('#e9e6de'); for (const [u, v, h, w] of [[-36.8, 209.4, 2.5, 1.6], [-35.4, 214.8, 2.9, 1.7], [-35.4, 217.8, 3, 1.8], [-36, 223, 3.4, 2.1], [-36.3, 226.2, 3.6, 2.2]]) WEEP(k, u, v, h, w, rnd, bark, lime);
    k.bush(-49, 211.4, .8, 1, 2);
    // two small bare elms on the shore of the lake
    for (const [u, v, h] of [[-70.6, 215.8, 4.4], [-70.7, 220.9, 4]]) { const B = (p, d, l, w, n) => { const q = [p[0] + d[0] * l, p[1] + d[1] * l, p[2] + d[2] * l]; k.beam(p, q, w, w, bark, 1); if (n) for (let i = 0; i < 3; i++) { const a = rnd() * 6.283, e = [d[0] * .55 + Math.cos(a) * .62, d[1] * .55 + Math.sin(a) * .62, d[2] * .7 + .22], s = Math.hypot(...e); B(q, e.map(x => x / s), l * .72, Math.max(.04, w * .66), n - 1); } }; B([u, v, 0], [0, 0, 1], h * .34, .13, 3); }
    // pole with a camera on an arm, bins at the corner of the road
    { const g = k.plain('#c4c8ca'), w = k.plain('#eceeee'); k.column(-42.9, 228.1, 0, 4, .07, g); k.solid(-42.9, 228.1, .25, .25, 0, 4); k.beam([-42.9, 228.1, 3.75], [-43.4, 230.6, 3.8], .08, .08, g, 1); k.box(-43.35, 230.3, 3.84, .16, .3, .16, w, 0, 1); }
    { const g = k.plain('#8f9698'), o = k.plain('#d5641f'), d = k.plain('#3f4446'); k.box(-49.6, 237, 0, .5, .95, .5, g); k.box(-49, 237, 0, .5, .95, .5, o); k.box(-49.3, 237, .95, 1.2, .08, .6, d, 0, 1); k.solid(-49.3, 237, 1.2, .6, 0, 1); }
  },
}
