/* ============================================================
   SCULPT — turns blended shapes into one smooth surface
   Shapes are distance functions; the mesher is "surface nets".
   Soft shading in the creases is baked into vertex colours.
   ============================================================ */
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
const smax = (a, b, k) => -smin(-a, -b, k);
// tapered capsule between two points
function cone(a, b, ra, rb) {
  const ax = a[0], ay = a[1], az = a[2], bx = b[0] - ax, by = b[1] - ay, bz = b[2] - az, L = bx * bx + by * by + bz * bz || 1e-9;
  return (x, y, z) => { const px = x - ax, py = y - ay, pz = z - az; let h = (px * bx + py * by + pz * bz) / L; h = h < 0 ? 0 : h > 1 ? 1 : h; const dx = px - bx * h, dy = py - by * h, dz = pz - bz * h; return Math.sqrt(dx * dx + dy * dy + dz * dz) - (ra + (rb - ra) * h); };
}
function ell(c, r) { const [cx, cy, cz] = c, [rx, ry, rz] = r; return (x, y, z) => { const a = (x - cx) / rx, b = (y - cy) / ry, d = (z - cz) / rz, k0 = Math.sqrt(a * a + b * b + d * d), a2 = a / rx, b2 = b / ry, d2 = d / rz, k1 = Math.sqrt(a2 * a2 + b2 * b2 + d2 * d2); return k1 < 1e-9 ? -Math.min(rx, ry, rz) : k0 * (k0 - 1) / k1; }; }
function rbox(c, h, r) { return (x, y, z) => { const a = Math.abs(x - c[0]) - h[0] + r, b = Math.abs(y - c[1]) - h[1] + r, d = Math.abs(z - c[2]) - h[2] + r; return Math.hypot(Math.max(a, 0), Math.max(b, 0), Math.max(d, 0)) + Math.min(Math.max(a, b, d), 0) - r; }; }
const blend = (k, ...f) => (x, y, z) => { let d = f[0](x, y, z); for (let i = 1; i < f.length; i++) d = smin(d, f[i](x, y, z), k); return d; };
const chain = (pts, rs, k) => blend(k, ...pts.slice(1).map((p, i) => cone(pts[i], p, rs[i], rs[i + 1]))); // smooth limb

function sculpt(f, lo, hi, cell, o = {}) {
  cell *= sculpt.k || 1;
  const N = [0, 1, 2].map(i => Math.ceil((hi[i] - lo[i]) / cell) + 1), [nx, ny, nz] = N, V = new Float32Array(nx * ny * nz).fill(1), id = (i, j, k) => i + nx * (j + ny * k), B = 6, R = B * cell * .87 * 1.25;
  for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) { // skip blocks far from the surface
    const c = f(lo[0] + (i + B / 2) * cell, lo[1] + (j + B / 2) * cell, lo[2] + (k + B / 2) * cell), far = Math.abs(c) > R, I = Math.min(nx, i + B), J = Math.min(ny, j + B), K = Math.min(nz, k + B);
    for (let c3 = k; c3 < K; c3++) for (let b = j; b < J; b++) for (let a = i; a < I; a++) V[id(a, b, c3)] = far ? c : f(lo[0] + a * cell, lo[1] + b * cell, lo[2] + c3 * cell);
  }
  const vi = new Int32Array(nx * ny * nz).fill(-1), P = [], idx = [], E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], g = new Float32Array(8);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let m = 0; for (let c = 0; c < 8; c++) { g[c] = V[id(i + (c & 1), j + (c >> 1 & 1), k + (c >> 2))]; if (g[c] < 0) m |= 1 << c; } if (m === 0 || m === 255) continue;
    let x = 0, y = 0, z = 0, n = 0; for (const [a, b] of E) if ((g[a] < 0) !== (g[b] < 0)) { const t = g[a] / (g[a] - g[b]); x += (a & 1) + ((b & 1) - (a & 1)) * t; y += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; z += (a >> 2) + ((b >> 2) - (a >> 2)) * t; n++; }
    vi[id(i, j, k)] = P.length / 3; P.push(lo[0] + (i + x / n) * cell, lo[1] + (j + y / n) * cell, lo[2] + (k + z / n) * cell);
  }
  const quad = (a, b, c, d, fl) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; fl ? idx.push(a, c, b, b, c, d) : idx.push(a, b, c, b, d, c); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const s = V[id(i, j, k)] < 0; if (s !== V[id(i + 1, j, k)] < 0) quad(vi[id(i, j - 1, k - 1)], vi[id(i, j, k - 1)], vi[id(i, j - 1, k)], vi[id(i, j, k)], !s); if (s !== V[id(i, j + 1, k)] < 0) quad(vi[id(i - 1, j, k - 1)], vi[id(i, j, k - 1)], vi[id(i - 1, j, k)], vi[id(i, j, k)], s); if (s !== V[id(i, j, k + 1)] < 0) quad(vi[id(i - 1, j - 1, k)], vi[id(i, j - 1, k)], vi[id(i - 1, j, k)], vi[id(i, j, k)], !s);
  }
  const n = P.length / 3, pos = new Float32Array(P), nor = new Float32Array(n * 3), col = new Float32Array(n * 3), uv = new Float32Array(n * 2), e = cell * .6, ao = o.ao ?? cell * 5;
  for (let q = 0; q < n; q++) {
    let x = pos[q * 3], y = pos[q * 3 + 1], z = pos[q * 3 + 2], gx, gy, gz;
    for (let it = 0; it < 2; it++) { gx = f(x + e, y, z) - f(x - e, y, z); gy = f(x, y + e, z) - f(x, y - e, z); gz = f(x, y, z + e) - f(x, y, z - e); const l = Math.hypot(gx, gy, gz) || 1; gx /= l; gy /= l; gz /= l; if (!it) { const d = clamp(f(x, y, z), -cell, cell); x -= gx * d; y -= gy * d; z -= gz * d; } }
    pos[q * 3] = x; pos[q * 3 + 1] = y; pos[q * 3 + 2] = z; nor[q * 3] = gx; nor[q * 3 + 1] = gy; nor[q * 3 + 2] = gz; let occ = 0, w = 1; for (let i = 1; i < 5; i++) { const d = ao * i / 4; occ += Math.max(0, d - f(x + gx * d, y + gy * d, z + gz * d)) / d * w; w *= .72; }
    const a = lerp(1, clamp(1 - occ * .42, .3, 1), o.aoK ?? 1), c = o.col ? o.col(x, y, z, gx, gy, gz) : null; col[q * 3] = a * (c ? c[0] : 1); col[q * 3 + 1] = (c ? c[1] : 1) * a * (.94 + .06 * a); col[q * 3 + 2] = (c ? c[2] : 1) * a * (.9 + .1 * a); if (o.uv) { const t = o.uv(x, y, z); uv[q * 2] = t[0]; uv[q * 2 + 1] = t[1]; }
  }
  const G3 = new THREE.BufferGeometry(); G3.setAttribute('position', new THREE.BufferAttribute(pos, 3)); G3.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); G3.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); G3.setAttribute('color', new THREE.BufferAttribute(col, 3)); G3.setIndex(idx); G3.userData.vc = true; return G3;
}
const _sc = {}; const COARSE = /^(tee|hoodie|shirt|sweater|jacket|inner|overalls|hips|sleeve|leg|bareleg|shoe|sole|arm|apron)/, sculpted = (key, make) => { if (_sc[key]) return _sc[key]; sculpt.k = COARSE.test(key) ? 1.22 : 1; try { return _sc[key] = make(); } finally { sculpt.k = 1; } };        // cached by name
const rgb = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; }, mixc = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

/* ---------- The barista's hand, three poses ---------- */
const HANDTONE = { blush: [1, .80, .74], base: [1, 1, 1] };
function buildHand(pose) {
  let F = [], palm = [], T, W, bounds, nails = []; const rad = [.0091, .0096, .0089, .0077];
  const pt = (a, r, y) => [Math.cos(a) * r, y, Math.sin(a) * r];
  if (pose === 'grip') { // around a cup standing on the y axis
    W = [[.112, -.052, .088], [.094, -.026, .058]]; const ky = [.041, .0175, -.006, -.028], ty = [.035, .0145, -.0065, -.0265];
    for (let i = 0; i < 4; i++) { const o = i === 1 ? .0016 : 0, rr = .0625 + ky[i] * .055, K = pt(-.62 - i * .02, rr + .0065, ky[i]); F.push([K, pt(-1.26, rr + .0035 + o, lerp(ky[i], ty[i], .4)), pt(-1.92, rr + .0008 + o, lerp(ky[i], ty[i], .8)), pt(-2.46 + i * .06, rr - .0014, ty[i])]); const w = [W[1][0] + .001 * i, W[1][1] + .012 - i * .008, W[1][2] - .004 + i * .001]; palm.push(chain([w, pt(.12, .0755 - i * .001, lerp(w[1], ky[i], .62)), K], [.0165, .0142, .0112], .01)); }
    T = [[.086, -.024, .058], pt(.86, .074, .004), pt(1.32, .0665, .0265), pt(1.78, .0615, .0405)]; bounds = [[-.085, -.105, -.09], [.165, .068, .135]];
    const tip = T[3], pv = T[2]; nails.push({ p: tip, q: pv, out: pt(1.84, 1, .22), s: 1.12 }); F.forEach((f, i) => nails.push({ p: f[3], q: f[2], out: pt(-2.5 + i * .06, 1, .25), s: i === 3 ? .82 : .95 }));
  } else if (pose === 'hold') { // closed around a handle that runs along z at the origin
    W = [[.02, -.045, .125], [.012, -.018, .068]]; for (let i = 0; i < 4; i++) { const z = -.030 + i * .0205, K = [.0245 - i * .001, .0165 - i * .002, z]; F.push([K, [.006, .0275 - i * .001, z - .003], [-.0165, .0135, z - .001], [-.0125, -.0085, z + .002]]); palm.push(chain([[W[1][0] + .004 - i * .002, W[1][1] + .006, W[1][2] - .002], [.0285, -.003, lerp(.05, z, .62)], K], [.0165, .0145, .0112], .01)); }
    T = [[.002, -.020, .056], [-.0155, -.012, .030], [-.021, .003, .006], [-.0165, .014, -.018]]; bounds = [[-.06, -.09, -.075], [.075, .06, .165]]; nails.push({ p: T[3], q: T[2], out: [-.62, .78, 0], s: 1.12 });
  } else { // pinch: thumb and index meet at the origin, seen from above
    W = [[.105, .058, .135], [.074, .044, .088]]; F = [[[.045, .046, .026], [.027, .041, -.013], [.0105, .021, -.0165], [.0035, .0035, -.0085]], [[.060, .043, .020], [.050, .036, -.022], [.036, .012, -.031], [.030, -.004, -.017]], [[.073, .037, .024], [.068, .026, -.014], [.056, .003, -.021], [.049, -.011, -.006]], [[.083, .029, .034], [.082, .016, .003], [.072, -.004, -.004], [.065, -.015, .010]]];
    F.forEach((f, i) => palm.push(chain([[W[1][0] + .004 * i - .005, W[1][1] - .003 * i, W[1][2]], [lerp(W[1][0], f[0][0], .55) + .003, lerp(W[1][1], f[0][1], .5) + .006, lerp(W[1][2], f[0][2], .55)], f[0]], [.0165, .0142, .0112], .01)));
    T = [[.060, .033, .078], [.032, .017, .052], [.0125, .008, .0265], [.0025, .0015, .0085]]; bounds = [[-.02, -.035, -.055], [.15, .085, .185]]; nails.push({ p: F[0][3], q: F[0][2], out: [-.35, .55, -.76], s: 1 }, { p: T[3], q: T[2], out: [-.55, .75, .35], s: 1.1 }, { p: F[1][3], q: F[1][2], out: [0, .1, -1], s: 1 });
  }
  const fingers = F.map((f, i) => { const r = rad[i], j = f.slice(1, 3).map(p => cone(p, p, r * 1.045, r * 1.045)); return blend(.004, chain(f, [r * 1.12, r * 1.0, r * .94, r * .86], .005), ...j); });
  const th = blend(.006, chain(T, [.0195, .0148, .0117, .0103], .009), cone(T[2], T[2], .0126, .0126)), pm = blend(.016, ...palm), wr = chain([W[1], W[0]], [.0205, .0215], .01), web = pose === 'pinch' ? cone(T[1], F[0][0], .008, .009) : cone(T[1], F[0][0], .0075, .0085);
  const knuckles = F.map(f => f[0]), tips = [...F.map(f => f[3]), T[3]], joints = [...F.flatMap(f => [f[1], f[2]]), T[2]];
  const field = (x, y, z) => { let fd = fingers[0](x, y, z); for (let i = 1; i < 4; i++) fd = smin(fd, fingers[i](x, y, z), .0024); let d = smin(pm(x, y, z), wr(x, y, z), .02); d = smin(d, fd, .0085); d = smin(d, smin(th(x, y, z), web(x, y, z), .012), .011); return d; };
  const near = (L, x, y, z, r) => { let m = 0; for (const p of L) { const d = Math.hypot(x - p[0], y - p[1], z - p[2]); if (d < r) m = Math.max(m, 1 - d / r); } return m; };
  const geo = sculpt(field, bounds[0], bounds[1], .0025, { ao: .012, aoK: .85, col: (x, y, z) => mixc([1, 1, 1], HANDTONE.blush, clamp(near(knuckles, x, y, z, .017) * .75 + near(tips, x, y, z, .015) * .85 + near(joints, x, y, z, .011) * .45)) });
  // nails sit on the finger, curved and slightly glossy
  const nk = new Kit(), base = new THREE.SphereGeometry(1, 18, 12, 0, TAU, 0, Math.PI * .5); for (const n of nails) { const y = new V3(...n.out).normalize(), z = new V3(n.p[0] - n.q[0], n.p[1] - n.q[1], n.p[2] - n.q[2]).normalize(); z.addScaledVector(y, -z.dot(y)).normalize(); const x = new V3().crossVectors(y, z), m = new THREE.Matrix4().makeBasis(x.multiplyScalar(.0058 * n.s), y.clone().multiplyScalar(.0030 * n.s), z.clone().multiplyScalar(.0076 * n.s)); const c = new V3(...n.p).addScaledVector(y, .0072 * n.s).addScaledVector(z, .0012); m.setPosition(c); const g = base.clone().applyMatrix4(m); g.computeVertexNormals(); nk.add(g, 'gloss', '#ffffff'); }
  return { geo, nails: nk, W };
}
