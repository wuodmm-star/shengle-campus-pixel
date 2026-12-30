// Light of the campus, WGSL. Same parts as the original (sun with traced shadow, lamps with traced shadows, sky light), plus leaves that let light through, water, glass and darker corners.
export const LIGHT_WGSL = /* wgsl */ `
struct Lit { color: vec3f, sky: f32, dir: vec3f, tint: vec3f }
fn n2(p: vec2f) -> f32 { let i = floor(p); let f = fract(p); let u = f * f * (3.0 - 2.0 * f); return mix(mix(hash2(i), hash2(i + vec2f(1.0, 0.0)), u.x), mix(hash2(i + vec2f(0.0, 1.0)), hash2(i + vec2f(1.0, 1.0)), u.x), u.y); }
fn unpackC(v: u32) -> vec3f { return vec3f(f32((v >> 16u) & 255u), f32((v >> 8u) & 255u), f32(v & 255u)) / 255.0; }
fn folkHit(o: vec3f, d: vec3f) -> bool { // walking people as upright capsules
    for (var i = 0u; i < lp.people; i++) { let q = folk[i]; let c = o.xz - q.xy; let a = dot(d.xz, d.xz); if (a < 1e-6) { continue; } let b = dot(c, d.xz); let e = b * b - a * (dot(c, c) - q.w * q.w); if (e <= 0.0) { continue; } let t = (-b - sqrt(e)) / a; if (t > 0.02 && o.y + d.y * t < q.z) { return true; } }
    return false;
}
fn wave(q: vec2f, tm: f32) -> f32 { return n2(q * 1.1 + vec2f(tm * 0.5, tm * 0.23)) + 0.5 * n2(q * 2.7 - vec2f(tm * 0.31, tm * 0.6)); }
fn campusLight(p: vec3f, n: vec3f, albedo: vec3f, emi0: f32, bits: u32, v: vec3f, cheb: f32, folkToo: bool) -> Lit {
    let kind = bits & 7u; let body = world.snow > 1.0 && (bits & 15u) == 13u; let emi = select(emi0, 0.0, body); let own = (bits & 8u) != 0u && !body; // body = thick snow: the last channel is the light that comes through it
    let S = lp.sunDir; let water = kind == 1u; let mirror = water || kind == 4u || (kind == 2u && cheb < 220.0); let leaf = kind == 3u;
    var m = n; if (water) { let q = floor(p.xz * 6.0) / 6.0; let tm = floor(world.time * 7.0) / 7.0; let h0 = wave(q, tm); let k = 0.17 / (1.0 + cheb * 0.02); m = normalize(vec3f((h0 - wave(q + vec2f(0.2, 0.0), tm)) * k, 1.0, (h0 - wave(q + vec2f(0.0, 0.2), tm)) * k)); }
    var r = reflect(v, m); if (n.y > 0.5) { r = normalize(vec3f(r.x, max(r.y, 0.02), r.z)); }
    var dif = max(dot(n, S), 0.0); var off = n * 0.02; if (leaf) { dif = 0.12 + 0.78 * clamp(dot(n, S) * 0.75 + 0.25, 0.0, 1.0) + 0.5 * pow(max(dot(v, S), 0.0), 3.0); off = S * 0.3; }
    if (body) { let toSun = pow(max(dot(v, S), 0.0), 3.0); dif = dif * 0.88 + emi0 * (0.05 + 0.12 * toSun); off = n * 0.03 + vec3f(0.0, 0.05, 0.0); }
    let t1 = normalize(select(cross(n, vec3f(0.0, 1.0, 0.0)), vec3f(1.0, 0.0, 0.0), abs(n.y) > 0.9)); let b1 = cross(n, t1); let a0 = hash2(floor(p.xz * 11.0) + floor(p.y * 11.0) * 17.0) * 6.2832;
    var vis = 1.0; var open = 1.0; var lampL = vec3f(0.0); var mt = 600.0; var mid = 0xffffffffu; let sf = lp.shadowFade;
    if (own) { vis = 1.0 - sf; }
    // all rays of this texel: 0 sun, 1-4 surroundings, 5 mirror, then the lamps
    for (var j = 0u; j < 6u + lp.pointLightCount; j++) {
        var o = p + n * 0.03; var d = S; var tm = 1400.0; var on = false; var gain = vec3f(0.0);
        if (j == 0u) { on = !own && sf > 0.0 && dif > 0.0; o = p + off; }
        else if (j < 5u) { on = lp.quality > 0u && cheb < 90.0 && !mirror; let a = a0 + f32(j) * 1.5708; d = normalize(n * 0.7 + t1 * cos(a) + b1 * sin(a)); tm = select(1.1, 3.4, (j & 1u) == 0u); if (leaf) { o = p + d * 0.35; } }
        else if (j == 5u) { on = mirror; o = p + n * select(0.03, 0.3, kind == 2u); d = r; tm = 600.0; }
        else { let pl = pointLights[j - 6u]; let to = pl.position - p; let L = length(to); if (L < pl.radius) { d = to / L; let nl = select(max(dot(n, d), 0.0), 0.7, leaf); let k = 1.0 - L / pl.radius; gain = pl.color * nl * k * k; on = nl > 0.0; tm = L - 0.4; } }
        if (!on) { continue; }
        let h = trace(o, d, tm, j != 5u); let hit = h.id != 0xffffffffu;
        if (j == 5u) { mt = h.t; mid = h.id; continue; }
        let stop = hit || (folkToo && (j == 0u || j > 5u) && folkHit(o, d));
        if (j == 0u) { if (stop) { vis = 1.0 - sf; } } else if (j < 5u) { if (stop) { open -= select(0.13, 0.115, (j & 1u) == 0u); } } else if (!stop) { lampL += gain; }
    }
    var amb = lp.ambient * open; if (!leaf) { amb *= 0.86 + 0.14 * n.y; } if (body) { // light of the evening sky: warm from the side of the sun, blue from the other side and from above; some of it comes through the edges of the snow
        let west = normalize(vec3f(S.x, 0.10, S.z)); let face = max(dot(n, west), 0.0); let ahead = max(dot(normalize(vec3f(v.x, 0.0, v.z)), west), 0.0); let graze = pow(1.0 - min(abs(dot(v, n)), 1.0), 3.0);
        let evening = lp.ambient * open * vec3f(0.80, 0.95, 1.16) * (0.72 + 0.28 * n.y) + sky.hazeColor.rgb * open * (0.62 * face + 0.21 * emi0 * (0.35 + ahead) + 0.42 * graze * pow(ahead, 5.0));
        let day = lp.ambient * open * vec3f(0.90, 1.0, 1.13) * (0.80 + 0.20 * n.y); amb = mix(evening, day, smoothstep(0.10, 0.34, S.y)); // the higher the sun, the more even the sky
    } else if (kind == 5u) { amb = mix(amb, amb * vec3f(0.90, 1.0, 1.13), 0.85); }
    var out: Lit; out.sky = 0.0; out.dir = r; out.tint = vec3f(1.0); var col = albedo * (vis * dif * lp.sunColor + lampL + amb);
    if (kind == 1u || kind == 2u || kind == 4u) {
        let c = max(-dot(v, m), 0.0); var f = 0.12 + 0.86 * pow(1.0 - c, 2.6); if (kind == 4u) { f = 0.10 + 0.45 * pow(1.0 - c, 4.0); } if (kind == 2u) { f = 0.18 + 0.78 * pow(1.0 - c, 3.0); } f *= 1.0 - emi * 0.8;
        var c2 = vec3f(0.0); var sky2 = false; var t = mt; let o = p;
        if (mid == 0xffffffffu) { if (r.y < 0.0) { t = min(-o.y / min(r.y, -0.001), 600.0); c2 = mix(world.ground[3].rgb, vec3f(0.88, 0.91, 0.95), min(world.snow, 1.0) * 0.7) * (lp.ambient + lp.sunColor * 0.7); } else { sky2 = true; } }
        else if (mid < lp.tris) { let q = bvhTris[mid]; let N = normalize(cross(q.e1, q.e2)); let a = o + r * t; var k = unpackC(q.col); if (abs(N.y) < 0.4) { let w = fract(vec2f((a.x * N.z - a.z * N.x) / 3.9, a.y / 3.6)); if (w.x > 0.27 && w.x < 0.73 && w.y > 0.27 && w.y < 0.72) { k = mix(k, vec3f(0.24, 0.31, 0.37), 0.8); } } else if (world.snow > 0.5) { k = vec3f(0.88, 0.91, 0.95); } c2 = k * (lp.ambient * 0.9 + lp.sunColor * max(dot(N, S), 0.0)); }
        else { let tr = trees[mid - lp.tris]; let kd = u32(tr.kv) / 4u; let a = o + r * t; c2 = world.leaf[kd * 4u + u32(hash2(floor(a.xz * 3.0) + floor(a.y * 3.0)) * 2.99)].rgb * (lp.ambient * 0.46 + lp.sunColor * 0.2); }
        if (sky2) { col *= 1.0 - f; out.sky = f; } else { col = mix(col, mix(sky.hazeColor.rgb, c2, exp(-sky.hazeDensity * t)), f); }
        let g = dot(r, S); if (g > 0.994 && !own) { col += lp.sunColor * vis * sf * select(0.45, 1.2, g > 0.9985); }
    }
    out.color = mix(col, max(col, albedo * 1.12), emi); out.sky *= 1.0 - emi; return out;
}`;
