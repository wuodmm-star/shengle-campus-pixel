// Tree of boxes over all triangles and trees, built on the processor with the surface-area rule.
// Node layout is the one of the engine: minXYZ, left child, maxXYZ, right child; a leaf is 0x80000000 | place in `ids`.
// Everything in one function, because its text is also given to helpers (workers), which build parts of the tree at the same time.
function builder() {
// The boxes themselves are moved into the order of the tree, so that every step reads memory in a row. Small functions on purpose: the browser makes fast code of them.
const NB = 8, bb = new Float64Array(NB * 6), bc = new Int32Array(NB), ra = new Float64Array(NB), cen = new Float64Array(6), cut = { ax: -1, bin: 0, cost: 0 };
function centres(B, a, b) { // box of the double centres
  let c0 = 1e30, c1 = 1e30, c2 = 1e30, d0 = -1e30, d1 = -1e30, d2 = -1e30; for (let j = a * 6, e = b * 6; j < e; j += 6) { const x = B[j] + B[j + 3], y = B[j + 1] + B[j + 4], z = B[j + 2] + B[j + 5]; if (x < c0) c0 = x; if (x > d0) d0 = x; if (y < c1) c1 = y; if (y > d1) d1 = y; if (z < c2) c2 = z; if (z > d2) d2 = z; }
  cen[0] = c0; cen[1] = c1; cen[2] = c2; cen[3] = d0; cen[4] = d1; cen[5] = d2;
}
function sort(B, a, b, ax, lo, f) { // into bins along one side; then the cheapest cut
  for (let k = 0; k < NB; k++) { const o = k * 6; bb[o] = bb[o + 1] = bb[o + 2] = 1e30; bb[o + 3] = bb[o + 4] = bb[o + 5] = -1e30; bc[k] = 0; }
  for (let j = a * 6, e = b * 6; j < e; j += 6) {
    const k = (B[j + ax] + B[j + ax + 3] - lo) * f | 0, o = k * 6, p = B[j], q = B[j + 1], r = B[j + 2], u = B[j + 3], v = B[j + 4], w = B[j + 5]; bc[k]++;
    if (p < bb[o]) bb[o] = p; if (q < bb[o + 1]) bb[o + 1] = q; if (r < bb[o + 2]) bb[o + 2] = r; if (u > bb[o + 3]) bb[o + 3] = u; if (v > bb[o + 4]) bb[o + 4] = v; if (w > bb[o + 5]) bb[o + 5] = w;
  }
  let p = 1e30, q = 1e30, r = 1e30, u = -1e30, v = -1e30, w = -1e30, c = 0; const n = b - a;
  for (let i = NB - 1; i > 0; i--) { if (bc[i]) { const j = i * 6; c += bc[i]; if (bb[j] < p) p = bb[j]; if (bb[j + 1] < q) q = bb[j + 1]; if (bb[j + 2] < r) r = bb[j + 2]; if (bb[j + 3] > u) u = bb[j + 3]; if (bb[j + 4] > v) v = bb[j + 4]; if (bb[j + 5] > w) w = bb[j + 5]; } ra[i] = c ? ((u - p) * (v - q) + (v - q) * (w - r) + (w - r) * (u - p)) * c : 0; }
  p = q = r = 1e30; u = v = w = -1e30; c = 0;
  for (let i = 0; i < NB - 1; i++) { if (!bc[i]) continue; const j = i * 6; c += bc[i]; if (c === n) break; if (bb[j] < p) p = bb[j]; if (bb[j + 1] < q) q = bb[j + 1]; if (bb[j + 2] < r) r = bb[j + 2]; if (bb[j + 3] > u) u = bb[j + 3]; if (bb[j + 4] > v) v = bb[j + 4]; if (bb[j + 5] > w) w = bb[j + 5]; const cost = ((u - p) * (v - q) + (v - q) * (w - r) + (w - r) * (u - p)) * c + ra[i + 1]; if (cost < cut.cost) { cut.cost = cost; cut.ax = ax; cut.bin = i; } }
}
function swap(B, ids, i, j) { const q = ids[i]; ids[i] = ids[j]; ids[j] = q; i *= 6; j *= 6; for (let k = 0; k < 6; k++) { const v = B[i + k]; B[i + k] = B[j + k]; B[j + k] = v; } }
function part(B, ids, a, b, ax, lo, f, bin) { let i = a, j = b - 1; while (i <= j) { if (((B[i * 6 + ax] + B[i * 6 + ax + 3] - lo) * f | 0) <= bin) i++; else swap(B, ids, i, j--); } return i; }
function few(B, ids, a, b, ax) { for (let i = a + 1; i < b; i++) for (let j = i; j > a && B[j * 6 + ax] + B[j * 6 + ax + 3] < B[j * 6 - 6 + ax] + B[j * 6 - 3 + ax]; j--) swap(B, ids, j, j - 1); }
function divide(B, ids, a, b) { // place of the cut between a and b
  const n = b - a, m = (a + b) >> 1; if (n < 3) return m; centres(B, a, b); const w0 = cen[3] - cen[0], w1 = cen[4] - cen[1], w2 = cen[5] - cen[2], long = w0 > w1 ? (w0 > w2 ? 0 : 2) : w1 > w2 ? 1 : 2; if (n < 6) { few(B, ids, a, b, long); return m; } // few items: in order along the longest side, cut in the middle
  cut.ax = -1; cut.cost = 1e30; for (let ax = 0; ax < 3; ax++) { const w = cen[ax + 3] - cen[ax]; if (w > 2e-4) sort(B, a, b, ax, cen[ax], NB / w * .9999); }
  if (cut.ax < 0) return m; const ax = cut.ax, k = part(B, ids, a, b, ax, cen[ax], NB / (cen[ax + 3] - cen[ax]) * .9999, cut.bin); return k > a && k < b ? k : m;
}
// ids = numbers of the items; stop > 0: pieces with at most so many items are left to a helper and listed in `todo` as [node, from, to]
function buildBVH(B /* 6 floats per item: min, max; put in a new order */, n, ids = null, stop = 0) {
  if (!ids) { ids = new Uint32Array(n); for (let i = 0; i < n; i++) ids[i] = i; }
  const buf = new ArrayBuffer(Math.max(1, n - 1) * 32), F = new Float32Array(buf), U = new Uint32Array(buf), st = new Uint32Array(256 * 3), todo = [], from = []; let used = 1, sp = 1; st[2] = n;
  while (sp) {
    sp--; const node = st[sp * 3], a = st[sp * 3 + 1], b = st[sp * 3 + 2], o = node * 8; if (b - a <= stop) { todo.push([node, a, b]); continue; }
    const m = divide(B, ids, a, b), L = m - a, R = b - m; from[0] = 0;
    // children: right pushed first so that the left one follows its parent in memory
    U[o + 3] = L === 1 ? 0x80000000 | a : used++; U[o + 7] = R === 1 ? 0x80000000 | m : used++;
    if (R > 1) { st[sp * 3] = U[o + 7]; st[sp * 3 + 1] = m; st[sp * 3 + 2] = b; sp++; } if (L > 1) { st[sp * 3] = U[o + 3]; st[sp * 3 + 1] = a; st[sp * 3 + 2] = m; sp++; }
  }
  if (!stop) boxes(F, U, B, used); return { nodes: buf, ids, count: used, todo };
}
// boxes from the leaves up: a child always comes after its parent
function boxes(F, U, B, used, done) {
  for (let i = used - 1; i >= 0; i--) { if (done && done.has(i)) continue; const o = i * 8; let x0 = 1e30, y0 = 1e30, z0 = 1e30, x1 = -1e30, y1 = -1e30, z1 = -1e30;
    for (let s = 3; s < 8; s += 4) { const c = U[o + s], leaf = c > 0x7fffffff, T = leaf ? B : F, j = leaf ? (c - 0x80000000) * 6 : c * 8, k = leaf ? j + 3 : j + 4; if (T[j] < x0) x0 = T[j]; if (T[j + 1] < y0) y0 = T[j + 1]; if (T[j + 2] < z0) z0 = T[j + 2]; if (T[k] > x1) x1 = T[k]; if (T[k + 1] > y1) y1 = T[k + 1]; if (T[k + 2] > z1) z1 = T[k + 2]; }
    F[o] = x0; F[o + 1] = y0; F[o + 2] = z0; F[o + 4] = x1; F[o + 5] = y1; F[o + 6] = z1; }
}
  return { build: buildBVH, boxes };
}
const own = builder(); export const buildBVH = own.build;

// The same tree with helpers: the first cuts here, the pieces in the helpers. A piece of c items has c - 1 nodes, so everyone knows where to write.
export async function buildTree(B, n) {
  const hands = Math.min(4, (navigator.hardwareConcurrency || 2) - 1); if (hands < 2 || n < 50000) return own.build(B, n);
  const url = URL.createObjectURL(new Blob([`const { build } = (${builder})(); onmessage = e => { const { B, ids, a, base, k } = e.data, n = ids.length, t = build(B, n, ids), U = new Uint32Array(t.nodes); for (let i = 0; i < t.count; i++) for (let s = 3; s < 8; s += 4) { const c = U[i * 8 + s]; U[i * 8 + s] = c > 0x7fffffff ? c + a : c - 1 + base; } postMessage({ nodes: t.nodes, ids, k }, [t.nodes, ids.buffer]); };`], { type: 'text/javascript' })), crew = [];
  try {
    for (let i = 0; i < hands; i++) crew.push(new Worker(url)); const top = own.build(B, n, null, Math.ceil(n / hands / 3)), out = new Uint32Array(Math.max(1, n - 1) * 8), ids = top.ids; out.set(new Uint32Array(top.nodes, 0, top.count * 8)); let base = top.count; const jobs = top.todo.map(([node, a, b]) => { const j = { node, a, b, base }; base += b - a - 2; return j; }).sort((p, q) => q.b - q.a - p.b + p.a); let next = 0, left = jobs.length;
    await new Promise((ok, no) => { for (const h of crew) { const give = () => { const k = next++; if (k >= jobs.length) return; const { a, b, base } = jobs[k], c = B.slice(a * 6, b * 6), d = ids.slice(a, b); h.postMessage({ B: c, ids: d, a, base, k }, [c.buffer, d.buffer]); }; h.onerror = no; h.onmessage = e => { const { nodes, ids: d, k } = e.data, { node, a, base } = jobs[k], U = new Uint32Array(nodes); out.set(U.subarray(0, 8), node * 8); out.set(U.subarray(8), base * 8); ids.set(d, a); if (--left) give(); else ok(); }; give(); } });
    own.boxes(new Float32Array(out.buffer), out, B, top.count, new Set(top.todo.map(q => q[0]))); return { nodes: out.buffer, ids, count: base };
  } finally { crew.forEach(h => h.terminate()); URL.revokeObjectURL(url); }
}

// everything a ray can hit: flat pieces first (a triangle, or two that make up a parallelogram: half the work for the rays), trees after them. Colours are packed for reflections.
export function sceneBounds(w, TREE, colourOf) {
  const I = w.index, f = w.f, end = w.rayIndex; let P = 0; const at = new Uint32Array(end / 3), four = new Uint8Array(end / 3);
  for (let i = 0; i < end;) { let q = 0; if (i + 5 < end && I[i + 3] === I[i] && I[i + 4] === I[i + 2]) { const a = I[i] * 7, b = I[i + 1] * 7, c = I[i + 2] * 7, d = I[i + 5] * 7; q = Math.abs(f[a] + f[c] - f[b] - f[d]) < .002 && Math.abs(f[a + 1] + f[c + 1] - f[b + 1] - f[d + 1]) < .002 && Math.abs(f[a + 2] + f[c + 2] - f[b + 2] - f[d + 2]) < .002 ? 1 : 0; } at[P] = i; four[P++] = q; i += q ? 6 : 3; }
  const N = P + w.treeCount, B = new Float32Array(N * 6), tri = new Float32Array(P * 12), tu = new Uint32Array(tri.buffer);
  for (let i = 0; i < P; i++) {
    const j = at[i], q4 = four[i], a = I[j] * 7, b = I[j + 1] * 7, c = I[j + 2] * 7, e = q4 ? I[j + 5] * 7 : c, o = i * 12, q = i * 6, m = w.u[a + 6], text = (m & 63) === 41; // cut-out letters throw no shadow
    for (let k = 0; k < 3; k++) { const x = f[a + k], y = f[b + k], z = f[c + k], v = f[e + k]; tri[o + k] = x; if (text) { B[q + k] = B[q + 3 + k] = x; continue; } tri[o + 4 + k] = y - x; tri[o + 8 + k] = v - x; B[q + k] = Math.min(x, y, z, v); B[q + 3 + k] = Math.max(x, y, z, v); }
    tri[o + 7] = q4; tu[o + 3] = colourOf(m);
  }
  for (let i = 0; i < w.treeCount; i++) { const t = i * 8, q = (P + i) * 6, x = w.trees[t], z = w.trees[t + 1], s = w.trees[t + 2], k = w.trees[t + 4] >> 2, S = w.trees[t + 4] === 15 ? TREE.pine : w.trees[t + 4] === 3 ? TREE.birch : TREE[k], R = (S.r + (k === 1 ? .9 : .5)) * s; B[q] = x - R; B[q + 1] = w.trees[t + 7]; B[q + 2] = z - R; B[q + 3] = x + R; B[q + 4] = w.trees[t + 7] + (S.h + .8) * s; B[q + 5] = z + R; }
  return { bounds: B, count: N, tris: tri, triCount: P };
}
