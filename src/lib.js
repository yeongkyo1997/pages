/* ===== lib: 수학 · 색 · 그리기 도구 ===== */
const TAU = Math.PI * 2, PI = Math.PI;
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (p, a, b) => clamp((p - a) / (b - a));
const ss = (a, b, x) => { x = seg(x, a, b); return x * x * (3 - 2 * x); };
const eio = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const eout = t => 1 - Math.pow(1 - t, 3);
const hash = (i, s = 0) => { let x = (Math.imul(i | 0, 0x9E3779B1) ^ Math.imul((s | 0) + 0x7F4A7C15, 0x85EBCA6B)) >>> 0; x ^= x >>> 15; x = Math.imul(x, 0x2C1B3C6D); x ^= x >>> 12; x = Math.imul(x, 0x297A2D39); x ^= x >>> 15; return (x >>> 0) / 4294967296; };
const rng = seed => { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const vnoise = (x, s = 0) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i, s), hash(i + 1, s), u); };
const gauss = (f, f0, sg) => Math.exp(-((f - f0) * (f - f0)) / (2 * sg * sg));
const COL = { ink: [43, 33, 24], cream: [239, 230, 210], glass: [247, 231, 181], wal: [90, 58, 34], red: [198, 47, 34] };
const col = (k, a = 1) => { const c = COL[k]; return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; };
const rgb = (c, a = 1) => 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')';
// 흑체 색 근사(설명용): 꺼진 상태부터 3,200K까지
function kelvin(T) {
  const t = Math.max(T, 400) / 100; let r, g, b;
  r = t <= 66 ? 255 : 329.698727446 * Math.pow(t - 60, -0.1332047592);
  g = t <= 66 ? 99.4708025861 * Math.log(t) - 161.1195681661 : 288.1221695283 * Math.pow(t - 60, -0.0755148492);
  b = t >= 66 ? 255 : (t <= 19 ? 0 : 138.5177312231 * Math.log(t - 10) - 305.0447927307);
  const k = clamp((T - 500) / 1300); // 낮은 온도에서는 어둡게
  return [clamp(r, 0, 255) * (.25 + .75 * k), clamp(g, 0, 255) * (.25 + .75 * k), clamp(b, 0, 255) * (.25 + .75 * k)].map(Math.round);
}
const FM = '"IBM Plex Mono",ui-monospace,Menlo,Consolas,monospace';
const FJ = '"Jua","Gothic A1",sans-serif';
const FG = '"Gothic A1","Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
const FL = { ja: '"Noto Sans JP",' + FG, zh: '"Noto Sans SC",' + FG, hi: '"Noto Sans Devanagari",' + FG, th: '"Noto Sans Thai",' + FG, ko: FG };
const fontOf = lang => FL[lang] || ('"Noto Sans",' + FG);
function T(c, s, x, y, px, o) { o = o || {}; c.font = (o.w || 400) + ' ' + px + 'px ' + (o.f || FG); c.textAlign = o.a || 'left'; c.textBaseline = o.b || 'alphabetic'; c.fillStyle = o.c || col('ink'); c.fillText(s, x, y); }
function rr(c, x, y, w, h, r) { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else { r = Math.min(r, w / 2, h / 2); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); } }
function ln(c, x1, y1, x2, y2) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }
function circ(c, x, y, r) { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); }
function hatch(c, x, y, w, h, gap, slope) { slope = slope == null ? 1 : slope; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.beginPath(); for (let i = -h * Math.abs(slope) - gap; i < w + h * Math.abs(slope) + gap; i += gap) { c.moveTo(x + i, y + h); c.lineTo(x + i + h * slope, y); } c.stroke(); c.restore(); }
function grain(c, x, y, w, h, n, seed, len, ang, jit) { const r = rng(seed); c.beginPath(); for (let i = 0; i < n; i++) { const px = x + r() * w, py = y + r() * h, a = (ang || 0) + (r() - .5) * (jit == null ? 6.3 : jit), l = len * (.4 + r()); c.moveTo(px, py); c.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); } c.stroke(); }
function dots(c, x, y, w, h, n, seed, r0) { const r = rng(seed); c.beginPath(); for (let i = 0; i < n; i++) { const px = x + r() * w, py = y + r() * h, s = r0 * (.4 + r()); c.rect(px, py, s, s); } c.fill(); }
// 붉은 확인 도장: a = 인주가 묻은 정도(0-1)
function stamp(c, x, y, r, a, seed, big) {
  if (a <= 0) return; c.save(); c.translate(x, y); c.rotate((hash(seed, 7) - .5) * .6); const A = .82 * clamp(a);
  c.strokeStyle = col('red', A); c.lineWidth = r * .13; circ(c, 0, 0, r); c.stroke(); c.lineWidth = r * .045; circ(c, 0, 0, r * .74); c.stroke();
  c.fillStyle = col('red', A); c.font = '400 ' + (r * .62) + 'px ' + FJ; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('확인', 0, r * .04);
  if (big) { // 접사: 인주의 결
    c.fillStyle = col('cream', .55); dots(c, -r * 1.1, -r * 1.1, r * 2.2, r * 2.2, 520, seed + 3, r * .035);
    c.strokeStyle = col('red', .35); c.lineWidth = r * .012; grain(c, -r, -r, r * 2, r * 2, 160, seed + 5, r * .12, .6, .9);
  }
  c.restore();
}
// 연필 선(흑연): prog 0-1 만큼만 그린다
function pencil(c, pts, prog, w, a) {
  const n = pts.length; if (n < 2 || prog <= 0) return; let L = 0; const ls = [0];
  for (let i = 1; i < n; i++) { L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); ls.push(L); }
  const lim = L * clamp(prog); c.strokeStyle = col('ink', a == null ? .6 : a); c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round';
  for (let pass = 0; pass < 2; pass++) { c.beginPath(); c.moveTo(pts[0][0] + pass * w * .3, pts[0][1]);
    for (let i = 1; i < n; i++) { if (ls[i] <= lim) c.lineTo(pts[i][0] + pass * w * .3, pts[i][1] - pass * w * .2); else { const t = (lim - ls[i - 1]) / (ls[i] - ls[i - 1]); if (t > 0) c.lineTo(lerp(pts[i - 1][0], pts[i][0], t), lerp(pts[i - 1][1], pts[i][1], t)); break; } }
    c.stroke(); c.lineWidth = w * .5; c.strokeStyle = col('ink', (a == null ? .6 : a) * .5); }
  return L;
}
function circlePts(x, y, r, seed, n) { n = n || 40; const o = [], a0 = hash(seed, 1) * TAU; for (let i = 0; i <= n + 3; i++) { const a = a0 + i / n * TAU, rr2 = r * (1 + (hash(seed, i + 9) - .5) * .09 + i / n * .04); o.push([x + Math.cos(a) * rr2, y + Math.sin(a) * rr2 * .92]); } return o; }
// 잡음 글자(회색 한글 음절·기호)
const NZ = '갸뎌뵤슈츠킈탸퍄혀귀뉘됴뢔믜붸쇠쥐츄쾌튀픠훼걔넹듕뤠뭬벼쉐쟤쳬켸톄폐혜긔늬ㅁㅂㅈㄷㄱㅅㅛㅕㅑㅐㅔㅗㅓㅏㅣㅠㅜㅡ·:;~^*+=<>/|#%&';
const NZA = '·:;~^*+=<>/|#%&-_!?';
const nzc = (i, ph) => NZ[(((hash(i, 11) * 997) | 0) + Math.floor(ph * (.6 + hash(i, 5)))) % NZ.length];
const nza = (i, ph) => NZA[(((hash(i, 13) * 997) | 0) + Math.floor(ph * (.6 + hash(i, 5)))) % NZA.length];
const graphemes = (s, lang) => { try { return Array.from(new Intl.Segmenter(lang || 'ko', { granularity: 'grapheme' }).segment(s), x => x.segment); } catch (e) { return Array.from(s); } };
// 유리 창 글자 격자
function mkGrid(cols, rows, seed) { const n = cols * rows, th = new Float32Array(n); for (let i = 0; i < n; i++) th[i] = .04 + .9 * hash(i, seed); return { cols, rows, n, th, cells: new Map(), seed }; }
function gridPut(g, c0, r0, str, o) { o = o || {}; const gs = graphemes(str, o.lang); let c = c0, r = r0; const w = o.w || (g.cols - c0); const idx = [];
  for (const ch of gs) { if (c >= c0 + w) { c = c0; r++; } if (r >= g.rows) break; const i = r * g.cols + c; if (ch !== ' ') { g.cells.set(i, { ch, lang: o.lang || 'ko', k: o.k || 0 }); if (o.hi) g.th[i] = .9 + .09 * hash(i, 3); idx.push(i); } c++; } return { idx, rows: r - r0 + 1 }; }
// sOf: 수 또는 (cellIndex, col, row, cell) => s
function gridDraw(c, g, x, y, w, h, sOf, ph, o) {
  o = o || {}; const cw = w / g.cols, ch = h / g.rows, fs = Math.min(cw, ch) * .82, a = o.a == null ? 1 : o.a;
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '400 ' + fs + 'px ' + FG; c.fillStyle = col('ink', .24 * a);
  const caught = []; const fn = typeof sOf === 'function' ? sOf : null; const skip = o.skip;
  for (let r = 0; r < g.rows; r++) for (let q = 0; q < g.cols; q++) { const i = r * g.cols + q; if (skip && skip(q, r)) continue; const cell = g.cells.get(i);
    if (cell) { const s = fn ? fn(i, q, r, cell) : sOf; if (s > g.th[i]) { caught.push(i, q, r); continue; } }
    else if (o.only) continue;
    c.fillText(nzc(i + g.seed, ph), x + (q + .5) * cw, y + (r + .5) * ch); }
  let lf = ''; c.fillStyle = col('ink', .94 * a);
  for (let k = 0; k < caught.length; k += 3) { const cell = g.cells.get(caught[k]); const f = fontOf(cell.lang); if (f !== lf) { c.font = (cell.k ? 700 : 500) + ' ' + fs + 'px ' + f; lf = f; }
    if (cell.k === 2) c.fillStyle = col('red', .95 * a); else c.fillStyle = col('ink', .94 * a);
    c.fillText(cell.ch, x + (caught[k + 1] + .5) * cw, y + (caught[k + 2] + .5) * ch); }
}
// 거대한 글자: 윤곽 안의 잡음 칸을 재료가 채운다
const MASKS = new Map();
function mask(text, font, size, cell) {
  const key = text + '|' + font + '|' + size + '|' + cell; let m = MASKS.get(key); if (m) return m;
  const cv = document.createElement('canvas'), x = cv.getContext('2d', { willReadFrequently: true }); x.font = size + 'px ' + font;
  const w = Math.ceil(x.measureText(text).width + cell * 2), h = Math.ceil(size * 1.3); cv.width = Math.max(2, w); cv.height = Math.max(2, h);
  x.font = size + 'px ' + font; x.textBaseline = 'middle'; x.textAlign = 'center'; x.fillStyle = '#000'; x.fillText(text, w / 2, h / 2);
  const d = x.getImageData(0, 0, cv.width, cv.height).data, cells = [];
  for (let cy = 0; cy < h; cy += cell) for (let cx = 0; cx < w; cx += cell) { const px = Math.min(w - 1, (cx + cell / 2) | 0), py = Math.min(h - 1, (cy + cell / 2) | 0); if (d[(py * cv.width + px) * 4 + 3] > 100) cells.push(cx - w / 2, cy - h / 2); }
  m = { cells, w, h, cell }; if (MASKS.size > 60) MASKS.clear(); MASKS.set(key, m); return m;
}
function giantSize(text, base, W) { let u = 0; for (const ch of text) u += ch.charCodeAt(0) > 0x2e7f ? 1.02 : .62; return Math.max(40, Math.min(base, W * .92 / u)); }
// fill: 0 잡음뿐 → 1 다 채움. mat: rect|dot|ring|strip|hatch
function giant(c, text, font, size, cx, cy, fill, ph, o) {
  o = o || {}; const a = o.a == null ? 1 : o.a; if (a <= 0.01) return; size = Math.round(size);
  const cell = Math.max(5, Math.round(size / (o.fine || 20))), m = mask(text, font, size, cell), n = m.cells.length / 2, mat = o.mat || 'rect', hw = m.w || 1;
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '400 ' + (cell * .98) + 'px ' + FG; c.fillStyle = col(o.nc || 'ink', .3 * a);
  const solid = [];
  for (let i = 0; i < n; i++) { const x = m.cells[i * 2], y = m.cells[i * 2 + 1]; const th = .6 * hash(i, 77) + .4 * (x / hw + .5); if (th < fill) solid.push(x, y); else c.fillText(nzc(i, ph), cx + x + cell / 2, cy + y + cell / 2); }
  const K = o.c || 'ink'; c.fillStyle = col(K, .9 * a); c.strokeStyle = col(K, .9 * a); c.lineWidth = Math.max(1, cell * .22); c.beginPath();
  for (let i = 0; i < solid.length; i += 2) { const x = cx + solid[i], y = cy + solid[i + 1];
    if (mat === 'rect') c.rect(x + .5, y + .5, cell - 1, cell - 1);
    else if (mat === 'strip') c.rect(x, y + cell * .2, cell, cell * .6);
    else if (mat === 'dot') { c.moveTo(x + cell, y + cell / 2); c.arc(x + cell / 2, y + cell / 2, cell * .46, 0, TAU); }
    else if (mat === 'ring') { c.moveTo(x + cell * .9, y + cell / 2); c.arc(x + cell / 2, y + cell / 2, cell * .4, 0, TAU); }
    else if (mat === 'hatch') { c.moveTo(x, y + cell); c.lineTo(x + cell, y); c.moveTo(x + cell * .5, y + cell); c.lineTo(x + cell, y + cell * .5); }
    else if (mat === 'bar') c.rect(x + cell * .15, y, cell * .7, cell); }
  if (mat === 'ring' || mat === 'hatch') c.stroke(); else c.fill();
}
// 문턱의 충격: t초 뒤의 넘침(초과 over, 0.5초 안에 정착)
const settle = (t, over) => t == null || t > .6 ? 1 : 1 + over * Math.exp(-10 * t) * Math.cos(24 * t);
// 카메라 키프레임: [p, z, cx(0-1), cy(0-1)]
const Z = { R0: .24, R1: 1, R2: 3.6, R3: 7.2, R4: 17 };
function camAt(keys, p, W, H) {
  let i = 0; while (i < keys.length - 2 && p > keys[i + 1][0]) i++;
  const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)], t = eio(seg(p, a[0], b[0] === a[0] ? a[0] + 1e-6 : b[0]));
  return { z: Math.exp(lerp(Math.log(a[1]), Math.log(b[1]), t)), x: lerp(a[2], b[2], t) * W, y: lerp(a[3], b[3], t) * H };
}
// 공통 배경: 유리, 종이, 수신기 앞판(방 안)
function bgFill(c, e, k, a) { c.save(); c.setTransform(e.dpr, 0, 0, e.dpr, 0, 0); c.fillStyle = col(k, a == null ? 1 : a); c.fillRect(0, e.clipY, e.W, e.clipH); c.restore(); }
function glassDust(c, e, seed) { c.strokeStyle = col('ink', .07); c.lineWidth = e.px; grain(c, 0, 0, e.W, e.H, 26, seed, e.W * .05, .5, .8); c.fillStyle = col('ink', .08); dots(c, 0, 0, e.W, e.H, 60, seed + 1, 1.6 * e.px + 1); }
function cabinet(c, e, zmax) {
  if (e.z > (zmax || 1.02)) return; const W = e.W, H = e.H, m = W * .11;
  c.fillStyle = col('cream'); c.beginPath(); c.rect(-W * 4, -H * 4, W * 9, H * 9); c.rect(-m * 2.2, -m * 2, W + m * 4.4, H + m * 6.2); c.fill('evenodd');
  c.fillStyle = col('wal', .28); c.fillRect(-W * 4, H + m * 4.2, W * 9, H * 4); c.strokeStyle = col('ink', .5); c.lineWidth = 2 * e.px; ln(c, -W * 4, H + m * 4.2, W * 5, H + m * 4.2);
  c.fillStyle = col('wal'); c.beginPath(); rr(c, -m * 2.2, -m * 2, W + m * 4.4, H + m * 6.2, m * .9); c.rect(0, 0, W, H); c.fill('evenodd');
  c.save(); rr(c, -m * 2.2, -m * 2, W + m * 4.4, H + m * 6.2, m * .9); c.rect(0, 0, W, H); c.clip('evenodd'); c.strokeStyle = col('ink', .28); c.lineWidth = 1.2 * e.px; grain(c, -m * 2, -m * 1.8, W + m * 4, H + m * 5.8, 90, 41, W * .3, 0, .05); c.restore();
  c.strokeStyle = col('cream'); c.lineWidth = m * .16; rr(c, -m * .16, -m * .16, W + m * .32, H + m * .32, m * .2); c.stroke();
  c.fillStyle = col('cream'); rr(c, -m * .1, H + m * .55, W + m * .2, m * 1.5, m * .2); c.fill();
  c.strokeStyle = col('ink', .55); c.lineWidth = 1.5 * e.px; c.beginPath(); for (let i = 0; i <= 40; i++) { const x = W * .04 + i / 40 * W * .74; c.moveTo(x, H + m * .8); c.lineTo(x, H + m * (i % 5 ? 1.15 : 1.4)); } c.stroke();
  c.strokeStyle = col('red'); c.lineWidth = 3 * e.px; ln(c, W * .2, H + m * .65, W * .2, H + m * 1.95);
  c.fillStyle = col('ink'); circ(c, W * .92, H + m * 1.3, m * .6); c.fill(); c.strokeStyle = col('cream'); c.lineWidth = 3 * e.px; ln(c, W * .92, H + m * 1.3, W * .92 + m * .3, H + m * .9);
}
