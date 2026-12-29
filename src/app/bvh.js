// Tree of boxes over all triangles and trees, built on the processor with the surface-area rule.
// Node layout is the one of the engine: minXYZ, left child, maxXYZ, right child; a leaf is 0x80000000 | place in `ids`.
export function buildBVH(bounds /* 6 floats per item */, n) {
  const ids = new Uint32Array(n), cx = new Float32Array(n * 3), NB = 10; for (let i = 0; i < n; i++) { ids[i] = i; for (let k = 0; k < 3; k++) cx[i * 3 + k] = (bounds[i * 6 + k] + bounds[i * 6 + 3 + k]) / 2; }
  const buf = new ArrayBuffer(Math.max(1, n - 1) * 32), F = new Float32Array(buf), U = new Uint32Array(buf); let used = 1;
  const st = new Uint32Array(256 * 3); let sp = 0; st[0] = 0; st[1] = 0; st[2] = n; sp = 1;
  const bb = new Float32Array(NB * 6), bc = new Uint32Array(NB), ra = new Float32Array(NB), rc = new Uint32Array(NB), acc = new Float32Array(6);
  const grow = (t, o, i) => { const j = i * 6; for (let k = 0; k < 3; k++) { if (bounds[j + k] < t[o + k]) t[o + k] = bounds[j + k]; if (bounds[j + 3 + k] > t[o + 3 + k]) t[o + 3 + k] = bounds[j + 3 + k]; } };
  const clear = (t, o) => { t[o] = t[o + 1] = t[o + 2] = 1e30; t[o + 3] = t[o + 4] = t[o + 5] = -1e30; };
  const area = (t, o) => { const x = t[o + 3] - t[o], y = t[o + 4] - t[o + 1], z = t[o + 5] - t[o + 2]; return x < 0 ? 0 : x * y + y * z + z * x; };
  const box = new Float32Array(6);
  while (sp) {
    sp--; const node = st[sp * 3], a = st[sp * 3 + 1], b = st[sp * 3 + 2], cnt = b - a, o = node * 8;
    clear(box, 0); let c0 = 1e30, c1 = 1e30, c2 = 1e30, d0 = -1e30, d1 = -1e30, d2 = -1e30;
    for (let i = a; i < b; i++) { const q = ids[i]; grow(box, 0, q); const x = cx[q * 3], y = cx[q * 3 + 1], z = cx[q * 3 + 2]; if (x < c0) c0 = x; if (x > d0) d0 = x; if (y < c1) c1 = y; if (y > d1) d1 = y; if (z < c2) c2 = z; if (z > d2) d2 = z; }
    F[o] = box[0]; F[o + 1] = box[1]; F[o + 2] = box[2]; F[o + 4] = box[3]; F[o + 5] = box[4]; F[o + 6] = box[5];
    let m = (a + b) >> 1;
    if (cnt > 2 && cnt <= 5) { // few items: put them in order along the longest side and cut in the middle
      const x = d0 - c0, y = d1 - c1, z = d2 - c2, ax = x > y ? (x > z ? 0 : 2) : y > z ? 1 : 2; for (let i = a + 1; i < b; i++) { const q = ids[i], v = cx[q * 3 + ax]; let j = i - 1; while (j >= a && cx[ids[j] * 3 + ax] > v) { ids[j + 1] = ids[j]; j--; } ids[j + 1] = q; }
    } else if (cnt > 5) {
      let best = 1e30, bAx = -1, bBin = 0, bMin = 0, bSc = 0;
      for (let ax = 0; ax < 3; ax++) {
        const lo = ax === 0 ? c0 : ax === 1 ? c1 : c2, hi = ax === 0 ? d0 : ax === 1 ? d1 : d2; if (hi - lo < 1e-4) continue; const sc = NB / (hi - lo) * .9999;
        for (let i = 0; i < NB; i++) { clear(bb, i * 6); bc[i] = 0; }
        for (let i = a; i < b; i++) { const q = ids[i], k = (cx[q * 3 + ax] - lo) * sc | 0, o = k * 6, j = q * 6; bc[k]++; let v = bounds[j]; if (v < bb[o]) bb[o] = v; v = bounds[j + 1]; if (v < bb[o + 1]) bb[o + 1] = v; v = bounds[j + 2]; if (v < bb[o + 2]) bb[o + 2] = v; v = bounds[j + 3]; if (v > bb[o + 3]) bb[o + 3] = v; v = bounds[j + 4]; if (v > bb[o + 4]) bb[o + 4] = v; v = bounds[j + 5]; if (v > bb[o + 5]) bb[o + 5] = v; }
        clear(acc, 0); let c = 0; for (let i = NB - 1; i > 0; i--) { const j = i * 6; for (let k = 0; k < 3; k++) { if (bb[j + k] < acc[k]) acc[k] = bb[j + k]; if (bb[j + 3 + k] > acc[3 + k]) acc[3 + k] = bb[j + 3 + k]; } c += bc[i]; ra[i] = area(acc, 0); rc[i] = c; }
        clear(acc, 0); c = 0; for (let i = 0; i < NB - 1; i++) { const j = i * 6; for (let k = 0; k < 3; k++) { if (bb[j + k] < acc[k]) acc[k] = bb[j + k]; if (bb[j + 3 + k] > acc[3 + k]) acc[3 + k] = bb[j + 3 + k]; } c += bc[i]; if (!c || !rc[i + 1]) continue; const s = area(acc, 0) * c + ra[i + 1] * rc[i + 1]; if (s < best) { best = s; bAx = ax; bBin = i; bMin = lo; bSc = sc; } }
      }
      if (bAx >= 0) { let i = a, j = b - 1; while (i <= j) { const q = ids[i]; if (((cx[q * 3 + bAx] - bMin) * bSc | 0) <= bBin) i++; else { ids[i] = ids[j]; ids[j] = q; j--; } } if (i > a && i < b) m = i; }
    }
    // children: right pushed first so that the left one follows its parent in memory
    const L = m - a, R = b - m; if (R === 1) U[o + 7] = 0x80000000 | m; else { U[o + 7] = 0; } if (L === 1) U[o + 3] = 0x80000000 | a; else U[o + 3] = 0;
    if (L > 1) { U[o + 3] = used++; } if (R > 1) { U[o + 7] = used++; st[sp * 3] = U[o + 7]; st[sp * 3 + 1] = m; st[sp * 3 + 2] = b; sp++; } if (L > 1) { st[sp * 3] = U[o + 3]; st[sp * 3 + 1] = a; st[sp * 3 + 2] = m; sp++; }
  }
  return { nodes: buf, ids, count: used };
}

// everything a ray can hit: triangles first, trees after them. Colours are packed for reflections.
export function sceneBounds(w, TREE, colourOf) {
  const T = w.rayIndex / 3, N = T + w.treeCount, B = new Float32Array(N * 6), tri = new Float32Array(T * 12), tu = new Uint32Array(tri.buffer), I = w.index, f = w.f;
  for (let i = 0; i < T; i++) { const a = I[i * 3] * 7, b = I[i * 3 + 1] * 7, c = I[i * 3 + 2] * 7, o = i * 12, q = i * 6; for (let k = 0; k < 3; k++) { const x = f[a + k], y = f[b + k], z = f[c + k]; tri[o + k] = x; tri[o + 4 + k] = y - x; tri[o + 8 + k] = z - x; B[q + k] = Math.min(x, y, z); B[q + 3 + k] = Math.max(x, y, z); } tu[o + 3] = colourOf(w.u[a + 6]); if ((w.u[a + 6] & 63) === 41) for (let k = 0; k < 3; k++) { tri[o + 4 + k] = tri[o + 8 + k] = 0; B[q + 3 + k] = B[q + k] = tri[o + k]; } } // cut-out letters throw no shadow
  for (let i = 0; i < w.treeCount; i++) { const t = i * 8, q = (T + i) * 6, x = w.trees[t], z = w.trees[t + 1], s = w.trees[t + 2], k = w.trees[t + 4] >> 2, S = w.trees[t + 4] === 15 ? TREE.pine : w.trees[t + 4] === 3 ? TREE.birch : TREE[k], R = (S.r + (k === 1 ? .9 : .5)) * s; B[q] = x - R; B[q + 1] = w.trees[t + 7]; B[q + 2] = z - R; B[q + 3] = x + R; B[q + 4] = w.trees[t + 7] + (S.h + .8) * s; B[q + 5] = z + R; }
  return { bounds: B, count: N, tris: tri, triCount: T };
}
