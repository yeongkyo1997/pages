// ===== core: 난수와 해시, CRC-32, 분광, 기하, 보로노이, 유리 자료, 호모그래피 =====
const TAU = Math.PI * 2;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const inv = (a, b, v) => clamp((v - a) / (b - a), 0, 1);
const D2R = Math.PI / 180;

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function hash32(x) {
  x |= 0;
  x = (x ^ 61) ^ (x >>> 16); x = (x + (x << 3)) | 0; x ^= x >>> 4;
  x = Math.imul(x, 0x27d4eb2d); x ^= x >>> 15;
  return x >>> 0;
}
const h01 = (i, s) => hash32(Math.imul(i + 1, 0x9E3779B1) ^ hash32((s | 0) + 0x51ED27)) / 4294967296;
function gauss(rnd) { let u = 0, v = 0; while (u === 0) u = rnd(); v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * v); }

// ----- CRC-32 (IEEE 802.3, 다항식 0xEDB88320) -----
const CRC_T = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; }
  return t;
})();
function crc32(bytes) {
  let c = 0xFFFFFFFF;
  for (let i = 0; i < bytes.length; i++) c = CRC_T[(c ^ bytes[i]) & 255] ^ (c >>> 8);
  return (c ^ 0xFFFFFFFF) >>> 0;
}
const hex8 = (n) => n.toString(16).toUpperCase().padStart(8, '0');

// ----- 분광: 21표본(380-780nm, 20nm), 플랑크 광원, 설명용 투과율, 등색 함수 가우스 근사 -----
const WL = Array.from({ length: 21 }, (_, i) => 380 + i * 20);
function g2(l, m, s1, s2) { const t = (l - m) / (l < m ? s1 : s2); return Math.exp(-0.5 * t * t); }
const G1 = (l, m, s) => Math.exp(-0.5 * ((l - m) / s) * ((l - m) / s));
const CMF = WL.map((l) => [
  1.056 * g2(l, 599.8, 37.9, 31.0) + 0.362 * g2(l, 442.0, 16.0, 26.7) - 0.065 * g2(l, 501.1, 20.4, 26.2),
  0.821 * g2(l, 568.8, 46.9, 40.5) + 0.286 * g2(l, 530.9, 16.3, 31.1),
  1.217 * g2(l, 437.0, 11.8, 36.0) + 0.681 * g2(l, 459.0, 26.0, 13.8),
]);
// 유리색 순서: 0 루비, 1 코발트, 2 앰버, 3 에메랄드, 4 투명 (모양은 설명용)
const TRANS_FN = [
  (l) => 0.02 + 0.85 * G1(l, 700, 45) + 0.4 * G1(l, 780, 60),
  (l) => 0.03 + 0.8 * G1(l, 445, 35) + 0.3 * G1(l, 700, 30),
  (l) => 0.03 + 0.7 * G1(l, 640, 70) + 0.55 * G1(l, 580, 30),
  (l) => 0.03 + 0.75 * G1(l, 530, 28) + 0.15 * G1(l, 480, 30),
  (l) => 0.86 + 0.04 * G1(l, 560, 120),
];
const TRANS = TRANS_FN.map((f) => WL.map((l) => Math.min(0.95, f(l))));
function planck(l, T) { const lm = l * 1e-9; return 3.741771e-16 / (Math.pow(lm, 5) * (Math.exp(1.438777e-2 / (lm * T)) - 1)); }
const ILL_CACHE = new Map();
function illum(T) {
  const k = Math.round(T / 25) * 25;
  let s = ILL_CACHE.get(k);
  if (!s) {
    s = WL.map((l) => planck(l, k));
    let Y = 0; for (let i = 0; i < 21; i++) Y += s[i] * CMF[i][1];
    s = s.map((v) => v / Y);
    ILL_CACHE.set(k, s);
  }
  return s;
}
// 광원 × 투과율 × 등색 함수를 21표본으로 더해 XYZ를 얻는다
function specXYZ(T, gi) {
  const s = illum(T); let X = 0, Y = 0, Z = 0;
  for (let i = 0; i < 21; i++) {
    const w = s[i] * (gi < 0 ? 1 : TRANS[gi][i]);
    X += w * CMF[i][0]; Y += w * CMF[i][1]; Z += w * CMF[i][2];
  }
  return [X, Y, Z];
}
function xyzLin([X, Y, Z]) {
  return [
    Math.max(0, 3.2406 * X - 1.5372 * Y - 0.4986 * Z),
    Math.max(0, -0.9689 * X + 1.8758 * Y + 0.0415 * Z),
    Math.max(0, 0.0557 * X - 0.204 * Y + 1.057 * Z),
  ];
}
const gam = (v) => (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055);
const COL_CACHE = new Map();
// 밝기 정규화: 흰 광원의 가장 큰 채널을 1로 둔다(따뜻한 빛은 따뜻하게 남는다)
function specRGB(T, gi) {
  const k = Math.round(T / 25) * 25 * 8 + (gi + 1);
  let c = COL_CACHE.get(k);
  if (!c) {
    const w = xyzLin(specXYZ(T, -1)); const m = Math.max(w[0], w[1], w[2]) || 1;
    const l = xyzLin(specXYZ(T, gi));
    c = [l[0] / m, l[1] / m, l[2] / m];
    COL_CACHE.set(k, c);
  }
  return c;
}
const to255 = (lin, k) => Math.round(clamp(gam(clamp(lin * k, 0, 1)), 0, 1) * 255);
function rgbStr(lin, k = 1, a = 1) {
  return a >= 1 ? `rgb(${to255(lin[0], k)},${to255(lin[1], k)},${to255(lin[2], k)})` : `rgba(${to255(lin[0], k)},${to255(lin[1], k)},${to255(lin[2], k)},${a.toFixed(3)})`;
}
function hexLin(h) { const n = parseInt(h.slice(1), 16); const f = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return [f(n >> 16), f((n >> 8) & 255), f(n & 255)]; }
const PAL = { stone: '#1b1a1f', lead: '#0e0d10', text: '#e6e0d4', glass: ['#a3283d', '#3456b8', '#cf8a24', '#2a8a5a', '#d9dfe3'] };
const GLASS_LIN = PAL.glass.map(hexLin);
const STONE_LIN = hexLin(PAL.stone), TEXT_LIN = hexLin(PAL.text), LEAD_LIN = hexLin(PAL.lead);
function mixLin(a, b, t) { return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; }
function mulLin(a, b) { return [a[0] * b[0], a[1] * b[1], a[2] * b[2]]; }

// ----- 기하 -----
const ARCH = { w: 0.6, half: 0.3, ys: -1 + Math.sqrt(0.36 - 0.09), r: 0.6 };
function archPoly(seg = 24) {
  const pts = [-0.3, 0, -0.3, ARCH.ys];
  for (let i = 1; i <= seg; i++) { const a = Math.PI + (Math.PI / 3) * (i / seg); pts.push(0.3 + 0.6 * Math.cos(a), ARCH.ys + 0.6 * Math.sin(a)); }
  for (let i = 1; i <= seg; i++) { const a = -Math.PI / 3 + (Math.PI / 3) * (i / seg); pts.push(-0.3 + 0.6 * Math.cos(a), ARCH.ys + 0.6 * Math.sin(a)); }
  pts.push(0.3, 0);
  return pts;
}
function inArch(x, y) {
  if (x < -0.3 || x > 0.3 || y > 0 || y < -1) return false;
  if (y >= ARCH.ys) return true;
  const dl = (x - 0.3) ** 2 + (y - ARCH.ys) ** 2, dr = (x + 0.3) ** 2 + (y - ARCH.ys) ** 2;
  return dl <= 0.36 && dr <= 0.36;
}
// 반평면 자르기: a·p <= c 쪽을 남긴다 (서덜랜드-호지먼)
function clipHalf(poly, ax, ay, c) {
  const out = []; const n = poly.length >> 1;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const x1 = poly[2 * i], y1 = poly[2 * i + 1], x2 = poly[2 * j], y2 = poly[2 * j + 1];
    const d1 = ax * x1 + ay * y1 - c, d2 = ax * x2 + ay * y2 - c;
    if (d1 <= 0) out.push(x1, y1);
    if ((d1 <= 0) !== (d2 <= 0)) { const t = d1 / (d1 - d2); out.push(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t); }
  }
  return out;
}
function polyArea(p) { let a = 0; const n = p.length >> 1; for (let i = 0; i < n; i++) { const j = (i + 1) % n; a += p[2 * i] * p[2 * j + 1] - p[2 * j] * p[2 * i + 1]; } return a / 2; }
function polyCentroid(p) {
  let a = 0, cx = 0, cy = 0; const n = p.length >> 1;
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; const k = p[2 * i] * p[2 * j + 1] - p[2 * j] * p[2 * i + 1]; a += k; cx += (p[2 * i] + p[2 * j]) * k; cy += (p[2 * i + 1] + p[2 * j + 1]) * k; }
  a *= 0.5; return [cx / (6 * a), cy / (6 * a)];
}
function pointInPoly(p, x, y) {
  let ins = false; const n = p.length >> 1;
  for (let i = 0, j = n - 1; i < n; j = i++) {
    const xi = p[2 * i], yi = p[2 * i + 1], xj = p[2 * j], yj = p[2 * j + 1];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) ins = !ins;
  }
  return ins;
}
function polyPath(p, close = true) { const P = new Path2D(); P.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) P.lineTo(p[i], p[i + 1]); if (close) P.closePath(); return P; }
function bbox(p) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (let i = 0; i < p.length; i += 2) { x0 = Math.min(x0, p[i]); x1 = Math.max(x1, p[i]); y0 = Math.min(y0, p[i + 1]); y1 = Math.max(y1, p[i + 1]); } return [x0, y0, x1, y1]; }

// ----- 보로노이: 반평면 교차로 아치 안에서 한 번만 계산 -----
function bestCandidateSeeds(n, rnd, inside, box) {
  const xs = [], ys = [];
  let guard = 0;
  while (xs.length < n && guard < n * 400) {
    guard++;
    let bx = 0, by = 0, bd = -1;
    for (let k = 0; k < 10; k++) {
      const x = lerp(box[0], box[2], rnd()), y = lerp(box[1], box[3], rnd());
      if (!inside(x, y)) { k--; guard++; if (guard > n * 400) break; continue; }
      let d = 1e9; for (let i = 0; i < xs.length; i++) { const dx = xs[i] - x, dy = ys[i] - y; const dd = dx * dx + dy * dy; if (dd < d) d = dd; }
      if (d > bd) { bd = d; bx = x; by = y; }
    }
    if (bd >= 0) { xs.push(bx); ys.push(by); }
  }
  return [xs, ys];
}
function voronoiIn(boundary, xs, ys) {
  const n = xs.length, cells = [];
  for (let i = 0; i < n; i++) {
    let poly = boundary.slice();
    const xi = xs[i], yi = ys[i];
    for (let j = 0; j < n && poly.length >= 6; j++) {
      if (j === i) continue;
      const ax = xs[j] - xi, ay = ys[j] - yi;
      const c = (xs[j] * xs[j] + ys[j] * ys[j] - xi * xi - yi * yi) / 2;
      // 2p·(sj−si) <= |sj|²−|si|²  ⇔  p·(sj−si) <= c
      poly = clipHalf(poly, ax, ay, c);
    }
    cells.push(poly);
  }
  return cells;
}

// ----- 유리 자료: 시드, 꼭짓점, 색 번호, 기포. 한 번 만들고 다시 쓰지 않는다 -----
function buildGlass(nSeeds) {
  const rnd = mulberry32(0x5EED1105 ^ nSeeds);
  const [xs, ys] = bestCandidateSeeds(nSeeds, rnd, inArch, [-0.3, -1, 0.3, 0]);
  const boundary = archPoly(28);
  const polys = voronoiIn(boundary, xs, ys);
  const n = xs.length;
  const seeds = new Float32Array(2 * n);
  for (let i = 0; i < n; i++) { seeds[2 * i] = xs[i]; seeds[2 * i + 1] = ys[i]; }
  const cells = [];
  for (let i = 0; i < n; i++) {
    const v = new Float32Array(polys[i]);
    const h = h01(i, nSeeds * 7 + 3);
    const color = h < 0.18 ? 0 : h < 0.4 ? 1 : h < 0.56 ? 2 : h < 0.7 ? 3 : 4;
    const bb = bbox(v);
    const nb = 40 + Math.floor(h01(i, 101) * 81);
    const br = mulberry32(hash32(i * 977 + nSeeds));
    const bub = new Uint16Array(nb * 3);
    let k = 0, tries = 0;
    while (k < nb && tries < nb * 60) {
      tries++;
      const qx = Math.floor(br() * 65536), qy = Math.floor(br() * 65536);
      const x = bb[0] + (qx / 65535) * (bb[2] - bb[0]), y = bb[1] + (qy / 65535) * (bb[3] - bb[1]);
      if (!pointInPoly(v, x, y)) continue;
      bub[3 * k] = qx; bub[3 * k + 1] = qy; bub[3 * k + 2] = 250 + Math.floor(Math.pow(br(), 2.2) * 1300);
      k++;
    }
    const c = polyCentroid(v);
    cells.push({
      i, v, color, bb, bub: k < nb ? bub.slice(0, 3 * k) : bub,
      cx: c[0], cy: c[1], area: Math.abs(polyArea(v)), size: Math.max(bb[2] - bb[0], bb[3] - bb[1]),
      grain: h01(i, 211) * TAU, stress: h01(i, 307) * Math.PI,
      path: null,
    });
  }
  const glass = { n, seeds, cells, boundary };
  glass.bytes = serializeGlass(glass);
  return glass;
}
// 정해진 순서로 직렬화: 시드 좌표, 셀마다 꼭짓점 수와 좌표, 색 번호, 기포 수와 좌표
function serializeGlass(g) {
  let len = 4 + g.seeds.length * 4;
  for (const c of g.cells) len += 2 + c.v.length * 4 + 1 + 2 + c.bub.length * 2;
  const buf = new ArrayBuffer(len), dv = new DataView(buf);
  let o = 0;
  dv.setUint32(o, g.n, true); o += 4;
  for (let i = 0; i < g.seeds.length; i++) { dv.setFloat32(o, g.seeds[i], true); o += 4; }
  for (const c of g.cells) {
    dv.setUint16(o, c.v.length >> 1, true); o += 2;
    for (let i = 0; i < c.v.length; i++) { dv.setFloat32(o, c.v[i], true); o += 4; }
    dv.setUint8(o, c.color); o += 1;
    dv.setUint16(o, c.bub.length / 3, true); o += 2;
    for (let i = 0; i < c.bub.length; i++) { dv.setUint16(o, c.bub[i], true); o += 2; }
  }
  return new Uint8Array(buf);
}
function bubbleAt(c, k) {
  const b = c.bub, bb = c.bb;
  return [bb[0] + (b[3 * k] / 65535) * (bb[2] - bb[0]), bb[1] + (b[3 * k + 1] / 65535) * (bb[3] - bb[1]), b[3 * k + 2] * 1e-6];
}
function cellAt(g, x, y) {
  for (const c of g.cells) if (x >= c.bb[0] && x <= c.bb[2] && y >= c.bb[1] && y <= c.bb[3] && pointInPoly(c.v, x, y)) return c;
  return null;
}

// ----- 호모그래피: 네 점 대응으로 3×3 행렬(DLT, h33 = 1) -----
function solveLin(A, b) {
  const n = b.length; const M = A.map((r, i) => r.concat([b[i]]));
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    [M[c], M[p]] = [M[p], M[c]];
    const d = M[c][c]; if (Math.abs(d) < 1e-14) return null;
    for (let k = c; k <= n; k++) M[c][k] /= d;
    for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c]; if (f) for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; }
  }
  return M.map((r) => r[n]);
}
function homography(src, dst) {
  const A = [], b = [];
  for (let i = 0; i < 4; i++) {
    const x = src[2 * i], y = src[2 * i + 1], u = dst[2 * i], v = dst[2 * i + 1];
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u);
    A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v);
  }
  const h = solveLin(A, b);
  return h ? [h[0], h[1], h[2], h[3], h[4], h[5], h[6], h[7], 1] : null;
}
function hApply(H, x, y, out) {
  const w = H[6] * x + H[7] * y + H[8];
  out[0] = (H[0] * x + H[1] * y + H[2]) / w; out[1] = (H[3] * x + H[4] * y + H[5]) / w;
  return out;
}
