// 인화지: 서체에서 뜬 잠상, 노광 버퍼, 특성 곡선, 문턱 지도 디더, 입자
const PP = { gw: 0, gh: 0, cell: 1, mask: null, mb: null, ord: null, dmax: null, dbg: null, D: null, E: null, Eg: null, Sg: null, Hg: null, bmp: null, bx: null, img: null, key: '', ver: 0,
  fixRows: [], rewRows: [], words: [], eps: null, opt: true, t0: [0.2, 0.1], imgBottom: 0, lut: new Float32Array(257), hd: new Float32Array(1025) };
for (let i = 0; i <= 256; i++) PP.lut[i] = 1 - Math.exp(-3 * i / 256);
for (let i = 0; i <= 1024; i++) PP.hd[i] = 1 / (1 + Math.pow(Math.max(1e-4, i / 512) * 4.571, -1.6));   // H&D: 로그 노광에 대한 S자, 감마 1.6
const EW = 160, EH = 200;
const DEVLINE = DATA.rows.find((r) => r.id === 'dev').line;
function layText(c, gw, gh, sc, draw) {
  const fm = gw / 15.5 * sc, left = gw * 0.07, maxw = gw * 0.86; c.font = '600 ' + fm.toFixed(2) + 'px ' + SERIF;
  const words = DEVLINE.split(' '), Wd = []; let x = left, y = gh * 0.055 + fm;
  words.forEach((w, i) => { const ww = c.measureText(w).width; if (x + ww > left + maxw && x > left) { x = left; y += fm * 1.36; } if (draw) c.fillText(w, x, y); Wd.push([x, y - fm, ww, fm * 1.2, i / words.length]); x += ww + fm * 0.3; });
  const fs = gw / 27 * sc, pitch = fs * 1.2; c.font = '500 ' + fs.toFixed(2) + 'px ' + SERIF;
  let y2 = y + fm * 0.75 + fs; const fr = [], rr = [];
  // 정착 줄 다섯. 줄마다 바로 아래에 '다시 쓴 줄'의 자리를 비워 둔다.
  DATA.fix.forEach((t) => { for (let k = 0; k < 2; k++) { if (draw) c.fillText(t, left + (k ? fs * 0.9 : 0), y2); (k ? rr : fr).push([Math.round(y2 - fs * 0.98), Math.round(y2 + fs * 0.2)]); y2 += pitch; } });
  return { Wd, fr, rr, bottom: y2 - pitch + fs * 0.25 };
}
const paperGW = () => (MOB ? (TIER === 2 ? 300 : TIER === 1 ? 272 : 240) : TIER === 2 ? 420 : TIER === 1 ? 336 : 256);
function buildPaper() {
  const gw = paperGW(), gh = Math.round(gw * 1.25), n = gw * gh;
  PP.gw = gw; PP.gh = gh; PP.cell = PWU / gw;
  PP.mask = new Float32Array(n); PP.mb = new Float32Array(n); PP.ord = new Float32Array(n); PP.dmax = new Float32Array(n); PP.dbg = new Float32Array(n); PP.D = new Float32Array(n);
  PP.Eg = new Float32Array(n).fill(1); PP.Sg = new Float32Array(n).fill(1); PP.Hg = new Float32Array(n);
  PP.bmp = document.createElement('canvas'); PP.bmp.width = gw; PP.bmp.height = gh; PP.bx = PP.bmp.getContext('2d'); PP.img = PP.bx.createImageData(gw, gh);
  if (!PP.E) { PP.E = new Float32Array(EW * EH); exposeCompute(); }
  // 잠상이 될 문장을 서체에서 떠낸다
  const oc = document.createElement('canvas'); oc.width = gw; oc.height = gh; const c = oc.getContext('2d', { willReadFrequently: true });
  c.textBaseline = 'alphabetic'; let sc = 1, lay;
  for (let k = 0; k < 9; k++) { lay = layText(c, gw, gh, sc, false); if (lay.bottom <= gh * 0.86) break; sc *= 0.94; }
  c.fillStyle = '#000'; c.fillRect(0, 0, gw, gh); c.fillStyle = '#fff'; lay = layText(c, gw, gh, sc, true);
  PP.words = lay.Wd; PP.fixRows = lay.fr; PP.rewRows = lay.rr; PP.imgBottom = Math.round(gh * 0.868);
  const d = c.getImageData(0, 0, gw, gh).data;
  for (let i = 0; i < n; i++) PP.mask[i] = d[i * 4] / 255;
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) PP.ord[j * gw + i] = clamp((j / PP.imgBottom) * 0.82 + (i / gw) * 0.18);
  PP.words.forEach((w) => { for (let j = Math.max(0, w[1] | 0); j < Math.min(gh, w[1] + w[3]); j++) for (let i = Math.max(0, w[0] | 0); i < Math.min(gw, w[0] + w[2]); i++) PP.ord[j * gw + i] = w[4] * 0.85; });
  const strokeIn = (w) => { let ti = Math.round(w[0] + w[2] * 0.25); const tj = Math.round(w[1] + w[3] * 0.5); for (let i = Math.round(w[0]); i < w[0] + w[2]; i++) if (PP.mask[tj * gw + i] > 0.6) { ti = i + 1; break; } return [(ti + 0.5) / gw, (tj + 0.5) / gh]; };
  PP.t0 = strokeIn(PP.words[0]); PP.t1 = strokeIn(PP.words[PP.words.length - 1]);
  PP.eps = null; PP.key = ''; PP.opt = false; paperOptics();
  if (typeof stainField === 'function') stainField();
  if (ST.spots) spotSurround();
}
const wordAt = (k) => { const w = PP.words[k] || [0, 0, 1, 1]; return [(w[0] + w[2] / 2) / PP.gw, (w[1] + w[3] / 2) / PP.gh, w[2] / PP.gw]; };
// 노광 버퍼: 렌즈의 둘레 감광(설명용 10%)에, 손이 가리거나 태운 구간을 더한다
function exposeCompute() {
  const E = PP.E;
  for (let y = 0; y < EH; y++) for (let x = 0; x < EW; x++) E[y * EW + x] = 1;
  for (const m of ST.masks) { if (!m) continue; const k = (m.burn ? 0.8 : -1) / 120;
    for (let j = -18; j <= 18; j++) { const y = Math.round(m.y) + j; if (y < 0 || y >= EH) continue; for (let i = -18; i <= 18; i++) { const x = Math.round(m.x) + i; if (x < 0 || x >= EW) continue; const d2 = i * i + j * j; if (d2 > 324) continue; E[y * EW + x] += k * Math.exp(-d2 / 98); } } }
  for (let y = 0; y < EH; y++) for (let x = 0; x < EW; x++) { const u = x / EW - 0.5, v = y / EH - 0.5; E[y * EW + x] = Math.max(0, E[y * EW + x]) * (1 - 0.2 * (u * u + v * v)); }
  PP.opt = true; PP.cont = null;
}
function paperOptics() {   // 남긴 초점 오차만큼 착란원으로 번지게 한 뒤, 노광과 특성 곡선으로 최대 농도를 정한다
  const gw = PP.gw, gh = PP.gh, n = gw * gh;
  if (PP.eps !== ST.eps) {
    PP.eps = ST.eps; const R = Math.round(Math.abs(ST.eps) * 9 / Math.max(1, 0.7 * W / gw) * (MOB ? 0.6 : 1));
    if (R < 1) PP.mb.set(PP.mask); else {
      const tmp = new Float32Array(n), w = 2 * R + 1;
      for (let j = 0; j < gh; j++) { let s = 0; for (let i = -R; i <= R; i++) s += PP.mask[j * gw + clamp(i, 0, gw - 1)]; for (let i = 0; i < gw; i++) { tmp[j * gw + i] = s / w; s += PP.mask[j * gw + Math.min(gw - 1, i + R + 1)] - PP.mask[j * gw + Math.max(0, i - R)]; } }
      for (let i = 0; i < gw; i++) { let s = 0; for (let j = -R; j <= R; j++) s += tmp[clamp(j, 0, gh - 1) * gw + i]; for (let j = 0; j < gh; j++) { PP.mb[j * gw + i] = s / w; s += tmp[Math.min(gh - 1, j + R + 1) * gw + i] - tmp[Math.max(0, j - R) * gw + i]; } }
    }
    PP.pj = null;
  }
  const E = PP.E, hd = PP.hd;
  for (let j = 0; j < gh; j++) {
    const fy = j / gh * (EH - 1), y0 = fy | 0, y1 = Math.min(EH - 1, y0 + 1), ty = fy - y0, inImg = j < PP.imgBottom + 4;
    for (let i = 0; i < gw; i++) {
      const fx = i / gw * (EW - 1), x0 = fx | 0, x1 = Math.min(EW - 1, x0 + 1), tx = fx - x0;
      const e = lerp(lerp(E[y0 * EW + x0], E[y0 * EW + x1], tx), lerp(E[y1 * EW + x0], E[y1 * EW + x1], tx), ty), c = j * gw + i;
      PP.Eg[c] = e;
      if (!inImg) { PP.dmax[c] = 0; PP.dbg[c] = 0; continue; }
      PP.dmax[c] = hd[Math.min(1024, (e * (0.05 + 0.95 * PP.mb[c]) * 512) | 0)]; PP.dbg[c] = hd[Math.min(1024, (e * 0.05 * 512) | 0)];
    }
  }
  PP.ver++;
}
function upField(src, sw, sh, dst) { const gw = PP.gw, gh = PP.gh; for (let j = 0; j < gh; j++) { const y = Math.min(sh - 1, (j / gh * sh) | 0); for (let i = 0; i < gw; i++) dst[j * gw + i] = src[y * sw + Math.min(sw - 1, (i / gw * sw) | 0)]; } PP.ver++; }
const rewOf = (i) => { for (const w of ST.rew) if (w.i === i) return w; return null; };
const rewFactor = (i) => { const w = rewOf(i); return !w ? 0 : w.s === 2 ? 1 : w.s === 1 ? 0.5 : 0; };
const spotKey = () => (ST.spots ? ST.spots.map((s) => s.d.toFixed(2)).join(',') : '');
// 현상 진행 pd(0..1)에 맞춰 농도와 비트맵을 맞춘다. flipCol = 양화로 뒤집힌 열의 시작(-1: 전부 암흑 표기, 0: 전부 양화)
// st.sent = 문장이 실린 데까지(완성 프린트를 층층이 올릴 때), st.late = 흑화 띠와 다시 쓴 줄이 실린 정도
function paperSync(pd, flipCol, st) {
  if (PP.opt) { PP.opt = false; paperOptics(); }
  const sent = st && st.sent != null ? st.sent : 1, late = st && st.late != null ? st.late : 1;
  const key = [pd.toFixed(4), flipCol, PP.ver, spotKey(), sent.toFixed(3), late.toFixed(3), ST.fix.join(''), [0, 1, 2, 3, 4].map(rewFactor).join('')].join('|');
  if (key === PP.key) return; PP.key = key;
  const gw = PP.gw, gh = PP.gh, n = gw * gh, D = PP.D, dm = PP.dmax, db = PP.dbg, ord = PP.ord, Sg = PP.Sg, Hg = PP.Hg, lut = PP.lut, px = PP.img.data;
  const pp = pd * 1.22, part = sent < 1;
  for (let c = 0; c < n; c++) {
    const m = part && ord[c] >= sent ? db[c] : dm[c]; if (m < 0.004 || pd <= 0) { D[c] = 0; continue; }
    let u = (pp - ord[c] * 0.5 - 0.1) * 2.6 + Hg[c]; u = u < 0 ? 0 : u > 1 ? 1 : u;
    D[c] = m * lut[(u * Sg[c] * 256) | 0] * 1.0526;
  }
  if (pd > 0) for (let i = 0; i < 5; i++) {
    const rw = late > 0.5 ? rewFactor(i) : 0, rr = PP.rewRows[i];
    if (rw < 1) for (let j = rr[0]; j <= rr[1]; j++) for (let x = 0, c = j * gw; x < gw; x++, c++) { const b = Math.min(D[c], db[c]); D[c] = b + (D[c] - b) * rw; }
    if (ST.fix[i] === 3 && late > 0) { const fr = PP.fixRows[i], x0 = Math.round(gw * 0.05), x1 = Math.round(gw * (0.05 + 0.9 * late)); for (let j = fr[0]; j <= fr[1]; j++) for (let x = x0; x < x1; x++) D[j * gw + x] = 1; }   // 노출 사고: 포화된 띠
  }
  if (ST.spots && pd > 0) { const R = Math.max(2, Math.round(gw / 150));   // 먼지 자리는 은이 없다(흰 점). 붓이 댄 먹은 점으로 얹는다.
    for (const s of ST.spots) { const ci = (s.x * gw) | 0, cj = (s.y * gh) | 0;
      for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { if (i * i + j * j > R * R) continue; const x = ci + i, y = cj + j; if (x < 0 || y < 0 || x >= gw || y >= gh) continue; D[y * gw + x] = s.d * (0.75 + 0.25 * h2(x, y)); } } }
  for (let j = 0, c = 0; j < gh; j++) {
    const row = (j & 127) << 7;
    for (let i = 0; i < gw; i++, c++) {
      const on = D[c] > TT[row + (i & 127)], pos = flipCol >= 0 && i >= flipCol, o = c << 2;
      if (pos) { if (on) { px[o] = 20; px[o + 1] = 7; px[o + 2] = 7; } else { px[o] = 255; px[o + 1] = 250; px[o + 2] = 240; } px[o + 3] = 255; }
      else if (on) { px[o] = 207; px[o + 1] = 199; px[o + 2] = 189; px[o + 3] = 255; } else px[o + 3] = 0;
    }
  }
  PP.bx.putImageData(PP.img, 0, 0);
}
function safeGrad(c, F, k) {   // 안전등: 화면 왼쪽 위 바깥에서 비스듬히 오는 방사형 면
  const sw = F.still ? 0 : clamp(F.v / 2500, -1, 1) * 6;
  const g = c.createRadialGradient(-F.W * 0.12 + sw, -F.H * 0.2, 0, -F.W * 0.12 + sw, -F.H * 0.2, Math.hypot(F.W, F.H) * 1.05);
  g.addColorStop(0, rgba('r', 0.42 * k)); g.addColorStop(0.55, rgba('r', 0.13 * k)); g.addColorStop(1, rgba('r', 0)); return g;
}
// 인화지를 그린다. 배율마다 다시 그린다: 넓게는 1/3 해상도 비트맵, 인화지 면에서는 점, 은 입자에서는 점 하나가 입자 5-9알.
function drawPaper(V, cx, cy, pd, flipX, o) {
  o = o || {}; const x0 = cx - PWU / 2, y0 = cy - PHU / 2, c = V.ctx, gw = PP.gw, gh = PP.gh, k = V.k, cp = PP.cell * k;
  if (!seen(V, x0, y0, PWU, PHU)) return;
  const flipCol = flipX == null ? (V.C.m === 1 ? -1 : 0) : clamp(Math.round((flipX - x0) / PP.cell), 0, gw);
  paperSync(pd, flipCol, o.st);
  const sx = X(V, x0), sy = Y(V, y0), sw = PWU * k, sh = PHU * k, fc = flipCol < 0 ? gw : flipCol;
  // 면: 암흑 표기에서는 #140707 위에 안전등 면이 비친 적흑, 점등 뒤에는 인화지의 흰색
  if (fc > 0) { c.fillStyle = PAL.k; c.fillRect(sx, sy, fc * cp, sh); c.fillStyle = safeGrad(c, V.F, 1.25 * Math.max(0.35, V.F.lt ? V.F.lt.safe : 1)); c.fillRect(sx, sy, fc * cp, sh); }
  if (fc < gw) { c.fillStyle = PAL.w; c.fillRect(sx + fc * cp, sy, (gw - fc) * cp, sh); }
  if (cp < 4.2) {
    c.imageSmoothingEnabled = cp < 1.2; c.drawImage(PP.bmp, sx, sy, sw, sh); c.imageSmoothingEnabled = true;
  } else {
    const i0 = Math.max(0, Math.floor(-sx / cp)), i1 = Math.min(gw, Math.ceil((V.W - sx) / cp)), j0 = Math.max(0, Math.floor(-sy / cp)), j1 = Math.min(gh, Math.ceil((V.H - sy) / cp));
    for (let side = 0; side < 2; side++) {
      const a = side ? Math.max(i0, fc) : i0, b = side ? i1 : Math.min(i1, fc); if (b <= a) continue;
      c.fillStyle = side ? PAL.k : PAL.s; c.beginPath();
      if (cp < 15) { const q = cp * 0.8, off = cp * 0.1; for (let j = j0; j < j1; j++) { const row = (j & 127) << 7; for (let i = a; i < b; i++) if (PP.D[j * gw + i] > TT[row + (i & 127)]) c.rect(sx + i * cp + off, sy + j * cp + off, q, q); } }
      else for (let j = j0; j < j1; j++) { const row = (j & 127) << 7; for (let i = a; i < b; i++) { const d = PP.D[j * gw + i], t = TT[row + (i & 127)]; if (d > t) grains(c, sx + i * cp, sy + j * cp, cp, i, j, clamp((d - t) / 0.1)); } }
      c.fill();
    }
  }
  c.beginPath(); c.rect(sx, sy, sw, sh); c.strokeStyle = PAL.d; c.globalAlpha = 0.6; c.lineWidth = 1; c.stroke(); c.globalAlpha = 1;
}
function grains(c, x, y, cp, i, j, f) {   // 디더 점 하나 = 불규칙한 입자 5-9알 (시드 고정)
  const n = 5 + ((h2(i, j) * 5) | 0);
  for (let g = 0; g < n; g++) {
    if ((g + 0.5) / n > f) break;
    const a = h2(i * 7 + g, j * 13 + 3), b = h2(i * 3 + 11, j * 5 + g), r = cp * (0.1 + 0.1 * h2(i + g * 31, j));
    const gx = x + cp * (0.14 + 0.72 * a), gy = y + cp * (0.14 + 0.72 * b);
    c.moveTo(gx + r, gy); c.ellipse(gx, gy, r, r * (0.55 + 0.5 * b), a * 3.1, 0, 6.283);
  }
}
// 인화지 위의 낱칸 좌표(세계 단위)로 바꾸는 도우미
const pX = (cx, u) => cx - PWU / 2 + u * PWU, pY = (cy, v) => cy - PHU / 2 + v * PHU;
// 흰 점: -13:00 에 남긴 먼지가 노광 때 굳는다. 가까운 획 위에 앉힌다.
function makeSpots() {
  const gw = PP.gw, gh = PP.gh, out = [];
  for (let i = 0; i < ST.dust; i++) {
    const u = DUST[i][0], v = 0.06 + DUST[i][1] * 0.72; let bi = Math.round(u * gw), bj = Math.round(v * gh), found = false;
    for (let r = 0; r < 60 && !found; r++) for (let a = 0; a < 16; a++) { const x = Math.round(u * gw + Math.cos(a * 0.3927) * r * 2), y = Math.round(v * gh + Math.sin(a * 0.3927) * r * 2); if (x > 3 && y > 3 && x < gw - 3 && y < PP.imgBottom && PP.mask[y * gw + x] > 0.7) { bi = x; bj = y; found = true; break; } }
    out.push({ x: (bi + 0.5) / gw, y: (bj + 0.5) / gh, d: 0, D: 0, st: 0 });
  }
  out.sort((a, b) => a.y - b.y || a.x - b.x);   // 읽는 순서: 카메라도 Tab 도 이 순서로 간다
  ST.spots = out; spotSurround(); touch();
}
function spotSurround() {   // 둘레 농도 Dᵢ = 반지름 6칸의 평균
  if (PP.opt) { PP.opt = false; paperOptics(); }
  const gw = PP.gw, gh = PP.gh, R = Math.max(2, Math.round(gw / 150));
  for (const s of ST.spots) { const ci = (s.x * gw) | 0, cj = (s.y * gh) | 0; let sum = 0, n = 0;
    for (let j = -6; j <= 6; j++) for (let i = -6; i <= 6; i++) { const d2 = i * i + j * j; if (d2 > 36 || d2 <= R * R) continue; const x = ci + i, y = cj + j; if (x < 0 || y < 0 || x >= gw || y >= gh) continue; sum += PP.dmax[y * gw + x]; n++; }
    s.D = n ? sum / n : 0; }
}
function spotTouch(i, amt) {
  const s = ST.spots && ST.spots[i]; if (!s) return; s.d = Math.min(1.2, s.d + amt);
  if (s.d - s.D > 0.08) s.st = 2; else if (s.st !== 2 && Math.abs(s.D - s.d) < 0.08) s.st = 1;   // 과한 점은 되돌릴 수 없다
  touch();
}
function buildBuffers() { buildThreshold(); for (const k in PATS) delete PATS[k]; buildPaper(); if (typeof buildScenesBuffers === 'function') buildScenesBuffers(); }
