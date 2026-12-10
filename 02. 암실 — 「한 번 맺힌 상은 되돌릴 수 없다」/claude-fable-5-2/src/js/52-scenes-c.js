// 장면: 00:00 노광 · 01:20 전환 · 01:30 현상. 잠상 고리, 1초 띠, 현상액의 파동 격자.
ST.maskVer = 0;
// 고리의 자리: 낱말 10 · 줄 100 · 문단 1,000 · 면 1만. 읽는 순서로 세 단을 채운다.
const RL = { cols: 3, line: 100, wg: 0.6, pg: 0.6 };
(() => {
  const R = RL; R.rows = Math.ceil(N.out / (R.cols * R.line)); R.per = R.rows * R.line;
  R.lw = R.line + (R.line / 10 - 1) * R.wg; R.bh = R.rows + Math.floor((R.rows - 1) / 10) * R.pg;   // 줄의 폭과 단의 높이 (고리 칸 단위)
  R.m = Math.max(5, (R.bh - 1.25 * R.cols * R.lw) / (2.5 * R.cols - 2));   // 여백 m, 단 사이 2m 이면 4:5 지면이 꼭 찬다
  R.wc = R.cols * (R.lw + 2 * R.m); R.hc = R.bh + 2 * R.m;
  R.fu = Math.min(1 / R.wc, 1.25 / R.hc); R.u0 = (1 - R.wc * R.fu) / 2;   // 고리 칸 하나 ÷ 인화지 폭, 왼쪽 들여쓰기
  R.xi = new Float32Array(R.line); for (let i = 0; i < R.line; i++) R.xi[i] = i + Math.floor(i / 10) * R.wg;
  R.yr = new Float32Array(R.rows); for (let r = 0; r < R.rows; r++) R.yr[r] = r + Math.floor(r / 10) * R.pg;
  R.tx = new Int32Array(R.cols * R.line); R.ty = new Int32Array(R.rows);   // 고리가 얹힌 노광 버퍼의 칸
  for (let c = 0; c < R.cols; c++) for (let i = 0; i < R.line; i++) R.tx[c * R.line + i] = Math.min(EW - 1, Math.floor((R.u0 + (R.m + c * (R.lw + 2 * R.m) + R.xi[i] + 0.5) * R.fu) * EW));
  for (let r = 0; r < R.rows; r++) R.ty[r] = Math.min(EH - 1, Math.floor((R.m + R.yr[r] + 0.5) * R.fu / 1.25 * EH)) * EW;
})();
const RG = { a: 0, b: 0, bmp: null, bx: null, img: null, th: null, tk: '', tv: '' };
const RTONE = 0.24, RGA = Math.round(RTONE * 255);
function ringXY(k) { const R = RL, c = (k / R.per) | 0, kk = k - c * R.per, cs = R.fu * PWU; return [R.u0 * PWU + (R.m + c * (R.lw + 2 * R.m) + R.xi[kk % R.line] + 0.5) * cs, (R.m + R.yr[(kk / R.line) | 0] + 0.5) * cs]; }
function ringTh(nb) {   // 고리의 굵기 = 그 자리가 받은 노광(지나온 구간의 평균에 대한 비)
  const key = nb + '|' + ST.maskVer; if (key === RG.tk) return; RG.tk = key;
  let any = false; for (let b = 0; b < nb; b++) if (ST.masks[b]) { any = true; break; }
  if (!any) { RG.th = null; return; }
  const T = RG.th = new Float32Array(EW * EH).fill(1), k0 = 1 / Math.max(1, nb);
  for (let b = 0; b < nb; b++) { const m = ST.masks[b]; if (!m) continue; const k = (m.burn ? 0.8 : -1) * k0;
    for (let j = -18; j <= 18; j++) { const y = Math.round(m.y) + j; if (y < 0 || y >= EH) continue; for (let i = -18; i <= 18; i++) { const x = Math.round(m.x) + i; if (x < 0 || x >= EW || i * i + j * j > 324) continue; T[y * EW + x] += k * Math.exp(-(i * i + j * j) / 98); } } }
}
function ringSync(a, b) {
  const R = RL, BW = R.cols * R.line, BH = R.rows;
  if (!RG.bmp) { RG.bmp = document.createElement('canvas'); RG.bmp.width = BW; RG.bmp.height = BH; RG.bx = RG.bmp.getContext('2d'); RG.img = RG.bx.createImageData(BW, BH); const q = RG.img.data; for (let i = 0; i < BW * BH; i++) { q[i * 4] = 166; q[i * 4 + 1] = 156; q[i * 4 + 2] = 144; } }
  const d = RG.img.data, T = RG.th, full = RG.tv !== RG.tk;
  if (!full && a === RG.a && b === RG.b) return;
  const put = (k) => { const c = (k / R.per) | 0, kk = k - c * R.per, r = (kk / R.line) | 0, q = c * R.line + kk % R.line; d[(r * BW + q) * 4 + 3] = k >= a && k < b ? (T ? clamp(Math.round(RGA * T[R.ty[r] + R.tx[q]]), 8, 200) : RGA) : 0; };
  if (full) for (let k = 0; k < N.out; k++) put(k);
  else { for (let k = Math.min(a, RG.a); k < Math.max(a, RG.a); k++) put(k); for (let k = Math.min(b, RG.b); k < Math.max(b, RG.b); k++) put(k); }
  RG.a = a; RG.b = b; RG.tv = RG.tk; RG.bx.putImageData(RG.img, 0, 0);
}
// 잠상 고리: 토큰 하나가 연필 고리 하나. 읽는 순서로 a 번째부터 b 번째 앞까지.
// 가까이서는 고리, 물러나면 작은 네모, 더 물러나면 점, 다 덮이면 엷은 면. 어느 배율에서나 덮는 양은 비슷하다.
function drawRings(V, cx, cy, a, b) {
  if (b <= a) return; const R = RL, x0 = cx - PWU / 2, y0 = cy - PHU / 2, cs = R.fu * PWU, cp = cs * V.k, c = V.ctx;
  if (!seen(V, x0, y0, PWU, PHU)) return;
  const dpr = V.F.dpr || 1, cpd = cp * dpr, sy = Y(V, y0 + R.m * cs), XS = [], QS = [];
  let j0 = 0, j1 = R.rows; while (j0 < j1 && sy + (R.yr[j0] + 1) * cp < 0) j0++; while (j1 > j0 && sy + R.yr[j1 - 1] * cp > V.H) j1--;
  const colX = (cc) => X(V, x0 + R.u0 * PWU + (R.m + cc * (R.lw + 2 * R.m)) * cs);
  for (let cc = 0; cc < R.cols; cc++) { const sx = colX(cc); if (sx > V.W || sx + R.lw * cp < 0) continue; for (let i = 0; i < R.line; i++) { const x = sx + (R.xi[i] + 0.5) * cp; if (x < -cp || x > V.W + cp) continue; XS.push(x); QS.push(cc * R.line + i); } }
  if (cpd < 1.9 || Math.min(b - a, XS.length * (j1 - j0)) > 40000) {   // 엷은 면
    ringSync(a, b); c.imageSmoothingEnabled = cp < 1;
    for (let cc = 0; cc < R.cols; cc++) c.drawImage(RG.bmp, cc * R.line, 0, R.line, R.rows, colX(cc), sy, R.lw * cp, R.bh * cp);
    c.imageSmoothingEnabled = true; return;
  }
  const T = RG.th, r = cp * 0.42, big = cp >= 8, hol = cpd >= 5, s = Math.max(4, Math.round(0.84 * cpd)), sd = Math.max(1, Math.round(cpd * 0.5));
  const al = big ? clamp(RTONE * cp / (2.64 * Math.max(1, cp * 0.07)), 0.3, 0.95) : hol ? clamp(RTONE * cpd * cpd / (4 * s - 4), 0.2, 0.95) : clamp(RTONE * cpd * cpd / (sd * sd), 0.2, 0.95);
  for (let cls = T ? 0 : 1; cls < (T ? 3 : 2); cls++) {
    c.beginPath(); let n = 0; const dd = (sd + (cls === 2 ? 1 : 0)) / dpr;
    for (let j = j0; j < j1; j++) { const y = sy + (R.yr[j] + 0.5) * cp, kr = j * R.line, tj = R.ty[j];
      for (let q = 0; q < XS.length; q++) { const qq = QS[q], cc = (qq / R.line) | 0, k = cc * R.per + kr + qq - cc * R.line; if (k < a || k >= b) continue;
        if (T) { const t = T[tj + R.tx[qq]]; if ((t < 0.75 ? 0 : t > 1.25 ? 2 : 1) !== cls) continue; }
        n++; const x = XS[q];
        if (big) { c.moveTo(x + r, y); c.arc(x, y, r, 0, 6.283); }
        else if (hol) c.rect((Math.round((x - r) * dpr) + 0.5) / dpr, (Math.round((y - r) * dpr) + 0.5) / dpr, (s - 1) / dpr, (s - 1) / dpr);
        else c.rect(Math.round((x - dd / 2) * dpr) / dpr, Math.round((y - dd / 2) * dpr) / dpr, dd, dd); } }
    if (!n) continue;
    c.globalAlpha = al * (cls === 0 && !big ? 0.45 : 1);   // 굵기 = 받은 노광: 가린 자리는 가늘고 엷게, 태운 자리는 굵게
    if (big) { c.strokeStyle = PAL.d; c.lineWidth = Math.max(1, cp * 0.07) * [0.45, 1, 1.9][cls]; c.stroke(); }
    else if (hol) { c.strokeStyle = PAL.d; c.lineWidth = (cls === 2 ? 2 : 1) / dpr; c.stroke(); }
    else { c.fillStyle = PAL.d; c.fill(); }
    c.globalAlpha = 1;
  }
}
// 1초 띠: 인화지 아래 여백. 한 칸이 1초, 칸 안의 입자 수가 그 1초에 나온 토큰 수.
const SBN = CALC.bins, SBC = 235, SBLAST = N.out - (SBN - 1) * N.speed;
function sbCell(cx, cy, j) { const w = PWU * 0.94 / SBC; return [cx - PWU / 2 + PWU * 0.03 + (j % SBC) * w, cy - PHU / 2 + PHU * 0.877 + ((j / SBC) | 0) * PHU * 0.0185, w, PHU * 0.0155]; }
const sbPrev = (cx, cy, j) => { const q = sbCell(cx, cy, j); q[1] += 5 * PHU * 0.0185 + PHU * 0.004; return q; };
const stripFill = (p) => (p < 0.34 ? 0 : p < 0.45 ? lerp(0, 0.25, seg(p, 0.34, 0.45)) : p < 0.68 ? lerp(0.25, 0.6, seg(p, 0.45, 0.68)) : lerp(0.6, 1, seg(p, 0.68, 0.8)));
function drawStrip(V, cx, cy, arr, fill) {
  const b0 = sbCell(cx, cy, 0), c = V.ctx, C = V.C, cp = b0[2] * V.k, dark = C.m === 1, col = dark ? PAL.s : PAL.k;
  if (!seen(V, b0[0], b0[1], PWU, PHU * 0.12) || V.k * b0[3] < 1.2) return;
  const na = Math.floor(arr * SBN), nf = fill * SBN, pf = clamp((fill - 0.6) / 0.4) * SBC;   // 도착한 칸, 은이 찬 칸, 앞선 유제의 줄
  if (cp < 5) {
    for (let r = 0; r < 5; r++) { const a = clamp(na - r * SBC, 0, SBC), f = clamp(nf - r * SBC, 0, SBC), q = sbCell(cx, cy, r * SBC);
      if (a > 0) { c.beginPath(); box(V, q[0], q[1], a * q[2], q[3]); stroke(V, PAL.d, 0.7); }
      if (f > 0) tone(V, q[0], q[1], f * q[2], q[3], 0.5, dark ? 's' : 'k'); }
    if (pf > 0) { const q = sbPrev(cx, cy, 0); tone(V, q[0], q[1], pf * q[2], q[3], 0.5 * N.prevSpeed / N.speed, dark ? 's' : 'k'); c.beginPath(); box(V, q[0], q[1], pf * q[2], q[3]); stroke(V, PAL.d, 0.5); }
    return;
  }
  const s = clamp(cp * 0.07, 1, 7), dot = (q, j, n, salt) => { for (let g = 0; g < n; g++) { const gx = X(V, q[0] + q[2] * (0.08 + 0.84 * h2(j * 131 + g, 7 + salt))) , gy = Y(V, q[1] + q[3] * (0.03 + 0.94 * h2(j * 17 + g, 91 + salt))); if (s < 3) c.rect(gx, gy, s, s); else { c.moveTo(gx + s / 2, gy); c.arc(gx, gy, s / 2, 0, 6.283); } } };
  c.beginPath(); let any = false;
  for (let j = 0; j < Math.min(na, SBN); j++) { const q = sbCell(cx, cy, j), x = X(V, q[0]); if (x < -cp || x > V.W) continue; const y = Y(V, q[1]); if (y < -q[3] * V.k || y > V.H) continue; c.rect(x, y, cp, q[3] * V.k); any = true; }
  if (any) stroke(V, PAL.d, 0.7);
  c.beginPath();
  for (let j = 0; j < Math.min(Math.ceil(nf), SBN); j++) { const q = sbCell(cx, cy, j), x = X(V, q[0]); if (x < -cp || x > V.W) continue; const y = Y(V, q[1]); if (y < -q[3] * V.k || y > V.H) continue; const cap = j === SBN - 1 ? SBLAST : N.speed; dot(q, j, Math.round(cap * clamp(nf - j)), 0); }
  for (let j = 0; j < Math.ceil(pf); j++) { const q = sbPrev(cx, cy, j), x = X(V, q[0]); if (x < -cp || x > V.W) continue; const y = Y(V, q[1]); if (y < -q[3] * V.k || y > V.H) continue; dot(q, j, Math.round(N.prevSpeed * clamp(pf - j)), 500); }
  // 견줌 칸: 1알, 10알
  if (fill > 0) [[SBC + 3, 1], [SBC + 6, 10]].forEach((r) => { const q = sbCell(cx, cy, r[0]); q[0] -= PWU * 0.01; dot(q, r[0], r[1], 900); });
  c.fillStyle = col; c.fill();
}
function contours() {   // 등노광선 다섯 가닥 (노광 버퍼의 등고선)
  const E = PP.E, s = 2, out = []; let mn = 1e9, mx = -1e9; for (let i = 0; i < E.length; i++) { if (E[i] < mn) mn = E[i]; if (E[i] > mx) mx = E[i]; }
  out.lv = []; out.end = [];   // 가닥마다의 노광 비와, 그 가닥이 끝나는 자리
  if (mx - mn < 1e-4) return out;
  for (let L = 0; L < 5; L++) { const lv = mn + (mx - mn) * (L + 0.5) / 5; out.lv.push(lv);
    for (let y = 0; y + s < EH; y += s) for (let x = 0; x + s < EW; x += s) {
      const v0 = E[y * EW + x], v1 = E[y * EW + x + s], v2 = E[(y + s) * EW + x + s], v3 = E[(y + s) * EW + x], P = [];
      if ((v0 < lv) !== (v1 < lv)) P.push(x + s * (lv - v0) / (v1 - v0), y); if ((v1 < lv) !== (v2 < lv)) P.push(x + s, y + s * (lv - v1) / (v2 - v1));
      if ((v2 < lv) !== (v3 < lv)) P.push(x + s - s * (lv - v2) / (v3 - v2), y + s); if ((v3 < lv) !== (v0 < lv)) P.push(x, y + s - s * (lv - v3) / (v0 - v3));
      if (P.length >= 4) out.push(P[0], P[1], P[2], P[3]); if (P.length === 8) out.push(P[4], P[5], P[6], P[7]);
    }
    out.end.push(out.length); }
  return out;
}
const EXK = [[0.22, 0], [0.31, 1], [0.4, 2], [0.5, 3], [0.6, 4], [0.7, 5], [0.78, Math.log10(N.out)]];
function exCount(p) { if (p < 0.14) return 0; if (p <= 0.22) return 1; if (p >= 0.78) return N.out; let i = 0; while (p > EXK[i + 1][0]) i++; return Math.min(N.out, Math.floor(Math.pow(10, lerp(EXK[i][1], EXK[i + 1][1], seg(p, EXK[i][0], EXK[i + 1][0]))) + 1e-6)); }
const exTime = (p) => (p < 0.06 ? 0 : p < 0.14 ? N.ttft * seg(p, 0.06, 0.14) : N.ttft + exCount(p) / N.speed);
const exBin = (p) => Math.floor(seg(p, 0.06, 0.8) * 120);
function wandAt(h) { const u = (h.wx - (Lw.DS[0] - PWU / 2)) / PWU, v = (h.wy - (Lw.DS[1] - PHU / 2)) / PHU; return u >= 0 && u <= 1 && v >= 0 && v <= 1 ? [u * EW, v * EH] : null; }
SC.expose = {
  keys: (L) => { const R = RL, cs = R.fu * PWU, x0 = L.DS[0] - PWU / 2, y0 = L.DS[1] - PHU / 2, lx = x0 + R.u0 * PWU + R.m * cs, ry = (r) => y0 + (R.m + r + Math.floor(r / 10) * R.pg + 0.5) * cs;
    const f0 = STRIP + H * 0.21 + 92, f1 = H - (W < 380 ? 272 : 248), dy = MOB ? (f0 + f1) / 2 - (H + STRIP * 0.6) / 2 : 0;   // 휴대폰에서는 시계와 단추 사이의 빈 띠에 맞춘다
    const zR = 0.6 * Math.min(W, H) / (0.84 * cs * S1), z10 = 0.72 * W / ((R.xi[9] + 1) * cs * S1), zL = (MOB ? 0.9 : 0.85) * W / (R.lw * cs * S1), zP = (MOB ? 0.8 : 0.7) * W / (R.lw * cs * S1),
      zB = Math.min(MOB ? 0.8 * W : 0.44 * W, MOB ? f1 - f0 - 16 : 0.66 * (H - STRIP)) / (R.lw * cs * S1);
    const at = (t, x, y, z, ox) => [t, x - (ox || 0) / (z * S1), y - dy / (z * S1), z], zW = Math.min(L.ZP, 4.4);   // 10만 개가 차는 동안은 작업대 배율, 등치선 지도에서 트레이 배율로 다가간다
    return [[0, L.DS[0], L.DS[1], 3], [0.06, L.DS[0], L.DS[1], 3], [0.11, x0 + PWU * 0.3, y0 + PHU * 0.2, 8], at(0.14, lx + 0.5 * cs, ry(0), zR), at(0.22, lx + 0.5 * cs, ry(0), zR),
      at(0.31, lx + (R.xi[9] + 1) / 2 * cs, ry(0), z10), at(0.4, lx + R.lw / 2 * cs, ry(0), zL), at(0.5, lx + R.lw / 2 * cs, (ry(0) + ry(9)) / 2, zP), at(0.6, lx + R.lw / 2 * cs, (ry(0) + ry(99)) / 2, zB, MOB ? 0 : -0.09 * W),
      [0.7, L.DS[0], L.DS[1], zW], [0.8, L.DS[0], L.DS[1], zW], [0.86, L.DS[0], L.DS[1], 8], [0.92, L.DS[0], L.DS[1], 8], [1, L.DS[0], L.DS[1], 3]]; },
  zn: (p) => (p >= 0.14 && p < 0.235 ? '접사' : p >= 0.235 && p < 0.25 ? '은 입자' : p >= 0.25 && p < 0.42 ? '인화지 면' : p >= 0.42 && p < 0.7 ? '트레이' : ''),   // 고리가 작아서 배율 이름은 화면을 채운 것으로 붙인다
  numD: (p) => (p < 0.14 ? 0 : 0.08 + 0.92 * Math.log10(Math.max(1, exCount(p))) / Math.log10(N.out)),
  dom(s) {
    const tpos = (p, F) => [MOB ? F.W * 0.05 : F.W * 0.6, STRIP + F.H * (MOB ? 0.21 : 0.25), 1];
    s.tl = LB(s, 1, '노광 시계 <b>0.00</b>초 → ' + nf(CALC.total, 2) + '초 <span class="mk">계산값 = 15번 + 7번 ÷ 14번 · ' + snb(23) + '</span>', tpos, 'tm2'); s.tb = $('b', s.tl.el);
    LB(s, 1, '고리 하나 = 토큰 하나 · 지금 <b>0</b>개', (p, F) => (p > 0.13 && p < 0.93 ? [tpos(p, F)[0], tpos(p, F)[1] + 64, 1] : null)); s.rb = $('b', s.labels[s.labels.length - 1].el);
    LB(s, 1, '단 왼쪽 눈금 한 칸 = 고리 1만 개', (p, F) => (p >= 0.62 && p < 0.93 ? [tpos(p, F)[0], tpos(p, F)[1] + 86, 1] : null));
    LB(s, 1, '<span class="ex">등노광선의 숫자 = 그 가닥에 쌓인 노광량 · 초마다 1.0</span>', (p, F) => (p > 0.06 && p < 0.13 ? [tpos(p, F)[0], tpos(p, F)[1] + 64, 1] : p > 0.8 && p < 0.93 ? [tpos(p, F)[0], tpos(p, F)[1] + 108, 1] : null));
    LB(s, 1, '<span class="ex">화면 둘레의 연필 금 = 노광 궤적 120칸 · ○ 가림 □ 태움</span>', (p, F) => (p > 0.06 && p < 0.92 ? [F.W * (MOB ? 0.04 : 0.03), F.H - 46, 1] : null));
    LB(s, 1, '<span class="ex">손 그림자: 반지름 18칸 · 0.6초 머물면 태움 1.8배</span>', (p, F) => (p > 0.04 && p < 0.14 ? [Lw.DS[0] - PWU / 2, Lw.DS[1] + PHU / 2 + 3] : null));
    btn(s.ctl, '가림 봉 놓기 · 거두기', () => { ST.wand = ST.wand ? null : { x: EW * 0.5, y: EH * 0.35, burn: false, t: NOW, touch: true }; }, { 'aria-label': '인화지 가운데 위에 가림 봉을 놓거나 거두기' });
    btn(s.ctl, '가림 ↔ 태움', () => { if (ST.wand) { ST.wand.burn = !ST.wand.burn; ST.wand.lock = true; } }, { 'aria-label': '가림 봉을 태움 카드로 바꾸기' });
    stageHand(s, {
      down: (h) => { s._press = wandAt(h) ? NOW : 0; },
      move: (h) => { if (h.ev.pointerType !== 'mouse') return; const q = wandAt(h), w = ST.wand; if (!q) { if (w && !w.touch) ST.wand = null; return; } if (w && w.touch) return;
        if (w && Math.hypot(w.x - q[0], w.y - q[1]) < 2.5) { w.x = q[0]; w.y = q[1]; } else ST.wand = { x: q[0], y: q[1], burn: false, t: NOW, touch: false }; },
      tap: (h) => { const q = wandAt(h); if (!q || h.ev.pointerType === 'mouse') return; const w = ST.wand; ST.wand = w && w.touch && Math.hypot(w.x - q[0], w.y - q[1]) < 12 ? null : { x: q[0], y: q[1], burn: false, t: NOW, touch: true, lock: true }; },
      up: () => { s._press = 0; }, leave: () => { if (ST.wand && !ST.wand.touch) ST.wand = null; }
    });
  },
  rmSync(s) { s.tb.textContent = nf(CALC.total, 2); s.rb.textContent = nf(N.out); },
  upd(s, p, F) {
    if (!ST.spots && p > 0.06 && PP.mask) makeSpots();   // 원판에 남은 먼지는 여기서 굳는다
    const w = ST.wand;
    if (w) { if (!w.lock && !w.burn && NOW - w.t > 600) w.burn = true; if (w.touch && s._press && NOW - s._press > 600) { w.burn = true; s._press = 0; } wake(700); }
    const b = exBin(p); if (s._bin == null) s._bin = b;
    if (b > s._bin && w && b - s._bin < 30) { for (let i = s._bin; i < b; i++) ST.masks[i] = { x: w.x, y: w.y, burn: w.burn }; ST.maskVer++; exposeCompute(); touch(); }
    s._bin = b; ringTh(b);
    TH(s, 'sec', p >= 0.78, 8); TH(s, 'lamp', p >= 0.92);
    const t = nf(exTime(p), 2), n = nf(exCount(p)); if (s._t !== t) { s._t = t; s.tb.textContent = t; } if (s._n !== n) { s._n = n; s.rb.textContent = n; }
  },
  mid(V, p, s) {
    const c = V.ctx, C = V.C, x0 = Lw.DS[0] - PWU / 2, y0 = Lw.DS[1] - PHU / 2, F = V.F;
    if (p <= 0) return;
    // 빈 인화지에는 은이 없다: 거대한 시각과 노출 초가 그 면 위로 비쳐, 고리가 차는 동안에도 가려지지 않는다
    if (!F.still && seen(V, x0, y0, PWU, PHU)) { c.save(); c.beginPath(); box(V, x0, y0, PWU, PHU); c.clip(); drawGiants(c, F, F.lc, false, s); c.restore(); }
    if (p < 0.06) { c.save(); c.beginPath(); box(V, x0 + PWU * sm(seg(p, 0, 0.055)), y0, PWU, PHU); c.clip(); drawProj(V, CALC.M, 0.45); c.restore(); }   // 붉은 필터가 비켜나며 상이 걷힌다
    // 연필이 지나갈 길: 줄마다 흐린 밑금. 다가가면 화면 가장자리까지 뻗고, 물러나면 고리에 묻힌다
    { const R = RL, cs = R.fu * PWU, cp = cs * V.k, al = 0.3 * clamp((cp - 5) / 9);
      if (al > 0.01 && p >= 0.06 && p < 0.8) { const sy0 = Y(V, y0 + R.m * cs); let j0 = 0, j1 = R.rows; while (j0 < j1 && sy0 + (R.yr[j0] + 1) * cp < 0) j0++; while (j1 > j0 && sy0 + R.yr[j1 - 1] * cp > V.H) j1--;
        c.beginPath();
        for (let cc = 0; cc < R.cols; cc++) { const xa = X(V, x0 + R.u0 * PWU + (R.m + cc * (R.lw + 2 * R.m)) * cs), xb = xa + R.lw * cp; if (xb < 0 || xa > V.W) continue;
          for (let j = j0; j < j1; j++) { const y = Math.round(sy0 + (R.yr[j] + 1) * cp) + 0.5; c.moveTo(Math.max(-2, xa), y); c.lineTo(Math.min(V.W + 2, xb), y); } }
        c.strokeStyle = PAL.d; c.globalAlpha = al; c.lineWidth = 1; c.stroke(); c.globalAlpha = 1; } }
    drawRings(V, Lw.DS[0], Lw.DS[1], 0, exCount(p));
    { const R = RL, cs = R.fu * PWU, n = exCount(p); if (n >= 10000 && cs * V.k * R.m > 5) { c.beginPath();   // 만 개 눈금: 단 왼쪽 여백에, 찬 만큼만
        for (let g = 1; g * 10000 <= n; g++) { const k = g * 10000, cc = ((k - 1) / R.per) | 0, rr = (k - cc * R.per) / R.line, xl = x0 + R.u0 * PWU + (R.m + cc * (R.lw + 2 * R.m)) * cs, yy = y0 + (R.m + rr + Math.floor(rr / 10) * R.pg - (rr % 10 ? 0 : R.pg / 2)) * cs; ln(V, xl - R.m * cs * 0.8, yy, xl - R.m * cs * 0.2, yy); }
        stroke(V, PAL.d, 0.85); } }
    // 노광 궤적: 손이 지나간 구간을 인화지 옆에 연필로 남긴다
    const tx = x0 + PWU + 3; c.beginPath(); ln(V, tx, y0, tx, y0 + PHU); ln(V, tx + 8, y0, tx + 8, y0 + PHU); stroke(V, C.dim, 0.3);
    c.beginPath(); for (let b = 0; b < 120; b++) { const m = ST.masks[b]; if (!m) continue; const yy = y0 + (b + 0.5) / 120 * PHU; ln(V, tx + m.x / EW * 8 - (m.burn ? 1 : 0.4), yy, tx + m.x / EW * 8 + (m.burn ? 1 : 0.4), yy); } stroke(V, C.dim, 0.95, Math.max(1, V.k * 0.5));
    if (p > 0.06 && p < 0.8) { const yy = y0 + seg(p, 0.06, 0.8) * PHU; c.beginPath(); ln(V, tx - 1.5, yy, tx + 9.5, yy); stroke(V, C.ln, 0.8); }
    // 화면 가장자리의 흐린 연필 궤적: 같은 120칸이 화면 둘레를 한 바퀴 돈다. 흐른 칸마다 눈금, 손이 가리거나 태운 칸에는 표. 마지막 고리가 맺힐 때 둘레가 닫힌다
    if (p > 0.06) { const e = MOB ? 6 : 9, xl = e + 0.5, xr = V.W - e - 0.5, yt = STRIP + e + 0.5, yb = V.H - e - 0.5, wd = xr - xl, hd = yb - yt, per = 2 * (wd + hd), q = seg(p, 0.06, 0.8), nb = Math.min(120, exBin(p)), fa = 1 - seg(p, 0.92, 1);
      const at = (u) => { let d = u * per; if (d <= wd) return [xl + d, yt, 0, -1]; d -= wd; if (d <= hd) return [xr, yt + d, 1, 0]; d -= hd; if (d <= wd) return [xr - d, yb, 0, 1]; return [xl, yb - (d - wd), -1, 0]; };   // 자리와 바깥쪽 방향
      c.beginPath(); c.moveTo(xl, yt); [wd / per, (wd + hd) / per, (2 * wd + hd) / per].forEach((u) => { if (u < q) { const a = at(u); c.lineTo(a[0], a[1]); } }); { const a = at(q); c.lineTo(a[0], a[1]); }
      for (let b = 0; b < nb; b++) { const a = at((b + 0.5) / 120), l = b % 10 === 9 ? 5 : 2.5; c.moveTo(a[0], a[1]); c.lineTo(a[0] + a[2] * l, a[1] + a[3] * l); }
      c.strokeStyle = PAL.d; c.globalAlpha = 0.4 * fa; c.lineWidth = 1; c.stroke();
      c.beginPath(); for (let b = 0; b < nb; b++) { const m = ST.masks[b]; if (!m) continue; const a = at((b + 0.5) / 120), ix = a[0] - a[2] * 5, iy = a[1] - a[3] * 5; if (m.burn) c.rect(ix - 2, iy - 2, 4, 4); else { c.moveTo(ix + 2.5, iy); c.arc(ix, iy, 2.5, 0, 6.3); } }
      c.strokeStyle = C.ln; c.globalAlpha = 0.8 * fa; c.stroke();
      if (q < 1) { const a = at(q); c.beginPath(); c.moveTo(a[0] - a[2] * 5, a[1] - a[3] * 5); c.lineTo(a[0] + a[2] * 5, a[1] + a[3] * 5); c.strokeStyle = C.ln; c.globalAlpha = 0.85; c.stroke(); }
      c.globalAlpha = 1; }
    // 등노광선 다섯 가닥: 램프가 켜진 동안 내내 인화지 위에 있다. 빛은 밝기가 아니라 가닥마다 적힌 노광량 숫자로만 보인다
    if (p >= 0.06) { if (!PP.cont) PP.cont = contours(); const S = PP.cont, n = p > 0.78 ? Math.floor(seg(p, 0.78, 0.9) * S.length / 4) * 4 : 0, sx = (v) => X(V, x0 + v / EW * PWU), sy = (v) => Y(V, y0 + v / EH * PHU);
      c.beginPath(); for (let i = n; i < S.length; i += 4) { c.moveTo(sx(S[i]), sy(S[i + 1])); c.lineTo(sx(S[i + 2]), sy(S[i + 3])); } stroke(V, PAL.d, 0.34);
      if (n) { c.beginPath(); for (let i = 0; i < n; i += 4) { c.moveTo(sx(S[i]), sy(S[i + 1])); c.lineTo(sx(S[i + 2]), sy(S[i + 3])); } stroke(V, PAL.s, 0.55); }   // 등치선 지도: 가닥이 은빛으로 다시 그어진다
      // 연출용 숫자: Hahmlet 가는 굵기, 연필 색, '설명용'. 가닥마다 화면 가운데에 가장 가까우면서 표지·단추·문장 띠·다른 숫자와 겹치지 않는 자리에 적는다
      const t = exTime(p), mob = MOB && !F.still, mx = V.ox, my = mob ? (STRIP + V.H * 0.21 + 92 + V.H - (V.W < 380 ? 272 : 248)) / 2 : V.oy, av = F.still ? [] : (s._av || []).concat(s._put || []), put = [];
      const free = (qx, qy, tw) => { if (qx < 14 || qx + tw > V.W - 14 || qy < STRIP + 24 || qy > V.H - 14) return false;
        for (const r of av) if (qx < r[2] + 3 && qx + tw > r[0] - 3 && qy - 16 < r[3] + 3 && qy + 2 > r[1] - 3) return false;
        for (const r of put) if (qx < r[2] + 6 && qx + tw > r[0] - 6 && qy - 16 < r[3] + 5 && qy + 2 > r[1] - 5) return false; return true; };
      c.font = '300 11px ' + SERIF; c.fillStyle = PAL.d;
      for (let L = 0, i0 = 0; L < S.lv.length; L++) { const tx = '설명용 ' + nf(S.lv[L] * t, 1), tw = c.measureText(tx).width + 8; let bd = 1e12, bx = 0, by = 0;
        for (let i = i0; i < S.end[L]; i += 4) { const ax = sx(S[i]), ay = sy(S[i + 1]), ex = sx(S[i + 2]) - ax, ey = sy(S[i + 3]) - ay, q0 = clamp(((mx - ax) * ex + (my - ay) * ey) / Math.max(1e-6, ex * ex + ey * ey));
          for (let k = 0; k < 4; k++) { const q = k ? (k - 1) / 2 : q0, qx = ax + q * ex, qy = ay + q * ey, d = (qx - mx) * (qx - mx) + (qy - my) * (qy - my); if (d < bd && free(qx, qy, tw)) { bd = d; bx = qx; by = qy; } } }
        i0 = S.end[L]; if (bd < 1e11) { c.fillText(tx, bx + 5, by - 4); put.push([bx, by - 16, bx + tw, by + 2]); } } }
    // 손 그림자
    const w = ST.wand; if (w && p < 0.93) { const wx = X(V, x0 + w.x / EW * PWU), wy = Y(V, y0 + w.y / EH * PHU), R = 18 / EW * PWU * V.k;
      c.beginPath(); c.arc(wx, wy, R, 0, 6.3); c.moveTo(wx + R * 0.39, wy); c.arc(wx, wy, R * 0.39, 0, 6.3); if (w.burn) c.rect(wx - R * 1.5, wy - R * 1.5, R * 3, R * 3); else { c.moveTo(wx + R * 0.7, wy + R * 0.7); c.lineTo(wx + R * 2.2, wy + R * 2.2); }
      stroke(V, C.ln, 0.7, 1.2); c.font = '300 11px ' + SERIF; c.fillStyle = PAL.d; c.fillText(w.burn ? '설명용 태움 1.8배' : '가림', wx + R + 5, wy - R); }
  },
  near(V, p, s) {
    const c = V.ctx, C = V.C, F = V.F, hy = headY(CALC.M), lx = Lw.DS[0];
    if (p > 0 && p < 0.1 && seen(V, lx - 20, hy, 40, 30)) { const a = sm(seg(p, 0, 0.06)) * 1.75; c.beginPath(); c.moveTo(X(V, lx - 9), Y(V, hy + 19)); c.lineTo(X(V, lx - 9 + 18 * Math.cos(a)), Y(V, hy + 19 + 18 * Math.sin(a))); stroke(V, C.ln, 0.9, 2.5); }
    if (p <= 0 || p >= 1) return;
    // 노광 시계의 로그 눈금과 빈 시간의 점
    const tx = MOB ? F.W * 0.05 : F.W * 0.6, ty = STRIP + F.H * (MOB ? 0.21 : 0.25) + 40, aw = MOB ? F.W * 0.88 : F.W * 0.34, t = exTime(p), lg = (v) => tx + aw * Math.log10(Math.max(1, v)) / Math.log10(1200), set = TH(s, 'sec', p >= 0.78);
    c.beginPath(); c.moveTo(tx, ty); c.lineTo(tx + aw, ty);
    for (let d = 1; d <= 1000; d *= 10) for (let k = 1; k < 10; k++) { const v = d * k; if (v > 1200) break; const x = lg(v); c.moveTo(x, ty); c.lineTo(x, ty + (k === 1 ? 8 : 3.5)); }
    c.strokeStyle = PAL.d; c.lineWidth = 1; c.stroke();
    c.font = '400 10px ' + MONO; c.fillStyle = PAL.d; ['1', '10', '100', '1,000초'].forEach((q, i) => c.fillText(q, lg(Math.pow(10, i)) - 2, ty + 19)); c.fillText('로그 눈금', tx + aw - 54, ty - 6);
    const mx = lg(t) + (set - (p >= 0.78 ? 1 : 0)) * 14; c.beginPath(); c.moveTo(mx, ty - 1); c.lineTo(mx - 4.5, ty - 10); c.lineTo(mx + 4.5, ty - 10); c.closePath(); c.fillStyle = PAL.s; c.fill();
    if (p >= 0.06 && p < 0.24) { const n = Math.floor(Math.min(t, N.ttft)); c.beginPath(); for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + i / 23 * 6.283; c.rect(tx + 26 + Math.cos(a) * 22 - 1, ty - 76 + Math.sin(a) * 22 - 1, 2, 2); } c.fillStyle = PAL.d; c.fill(); c.fillText('빈 시간 · 점 하나 1초', tx + 56, ty - 72); }
    if (p >= 0.06 && p < 0.92 && seen(V, lx - 8, hy + 8, 16, 12)) { c.beginPath(); c.arc(X(V, lx), Y(V, hy + 17), Math.max(2, 1.6 * V.k), 0, 6.3); fillc(V, PAL.d, 0.9); }
  }
};
// ── 01:20 전환: 현상액으로
function wavyRect(V, cx, cy, ph, amp) { const c = V.ctx, x0 = cx - PWU / 2, y0 = cy - PHU / 2; c.beginPath();
  for (let i = 0; i <= 48; i++) { const t = i / 12, sgt = t % 1, e = Math.floor(t) % 4, o = Math.sin(i * 1.7 + ph * 6.283) * amp; const x = e === 0 ? x0 + sgt * PWU : e === 1 ? x0 + PWU + o : e === 2 ? x0 + PWU - sgt * PWU : x0 + o, y = e === 0 ? y0 + o : e === 1 ? y0 + sgt * PHU : e === 2 ? y0 + PHU + o : y0 + PHU - sgt * PHU; if (i) c.lineTo(X(V, x), Y(V, y)); else c.moveTo(X(V, x), Y(V, y)); }
  stroke(V, PAL.s, 0.5); }
SC.t1 = {
  keys: (L) => [[0, L.DS[0], L.DS[1], 3], [0.25, 325, 445, 3], [0.5, L.DEV[0] - PWU * 0.1, L.DEV[1] + PHU * 0.12, 24], [0.75, L.DEV[0], L.DEV[1], 24], [1, L.DEV[0], L.DEV[1], 8]],
  mid(V, p) {
    if (p <= 0) { if (V.G >= BY.expose.g0 + 1) drawRings(V, Lw.DS[0], Lw.DS[1], 0, N.out); return; }
    const st = paperState(V.G), c = V.ctx, cs = RL.fu * PWU, x0 = st.x - PWU / 2, y0 = st.y - PHU / 2;
    drawRings(V, st.x, st.y, Math.floor(seg(p, 0.05, 0.45) * N.out), N.out);
    // 고리는 생긴 시각의 1초 칸으로 곧장 건너간다 (표본 1,600개가 실제 순번을 지고 간다)
    c.beginPath(); const r = Math.max(1.4, cs * V.k * 0.42);
    for (let s = 0; s < 1600; s++) { const k = s * 80, u0 = 0.05 + 0.4 * k / N.out, t = (p - u0) / 0.035; if (t <= 0 || t >= 1) continue; const e = sm(t), q = sbCell(st.x, st.y, Math.floor(k / N.speed)), g = ringXY(k);
      const x = X(V, lerp(x0 + g[0], q[0] + q[2] / 2, e)), y = Y(V, lerp(y0 + g[1], q[1] + q[3] / 2, e)); c.moveTo(x + r, y); c.arc(x, y, r, 0, 6.283); }
    stroke(V, PAL.d, 0.9);
    // 현상액 수면: 아래 귀퉁이에서 비스듬히 차올라 화면 전체를 쓴다
    const a = seg(p, 0.42, 0.74); if (a > 0) { const F = V.F, q = 2 - 2 * a, fr = (cc) => { cc.moveTo(F.W * q, 0); cc.lineTo(F.W * 3, 0); cc.lineTo(F.W * 3, F.H * 3); cc.lineTo(0, F.H * 3); cc.lineTo(0, F.H * q); cc.closePath(); };
      const tr = trayRect(Lw.DEV); liquid(V, [tr[0] + 3, tr[1] + 3, tr[2] - 6, tr[3] - 6], fr, p * 3);
      if (a < 1) { c.save(); c.beginPath(); const sr = scr(V, tr); c.rect(sr[0], sr[1], sr[2], sr[3]); c.clip(); c.beginPath(); c.moveTo(F.W * q, 0); c.lineTo(0, F.H * q); c.strokeStyle = PAL.s; c.globalAlpha = 0.85; c.lineWidth = 1.5; c.stroke(); c.restore(); c.globalAlpha = 1; }
      if (a > 0.5) wavyRect(V, st.x, st.y, p * 4, 0.5 * (a - 0.5)); }
  },
  near(V, p) { if (p <= 0.01 || p > 0.62) return; const st = paperState(V.G); tongs(V, st.x + PWU / 2 - 4, st.y - PHU / 2 + 4, 1); }
};
// ── 01:30 현상
const WV = { w: 96, h: 72, a: null, b: null, th: 0, imp: [], e: 0 };
function simStep(F) {   // 파동 방정식의 높이장: h' = 2h − h₋ + c²Δt²∇²h, 감쇠 0.985, 벽에서 반사
  const s = BY.dev; if (!s || !s.vis) return; const w = WV.w, hh = WV.h, n = w * hh;
  if (!WV.a) { WV.a = new Float32Array(n); WV.b = new Float32Array(n); }
  const p = pOf(s, F.G[1]), th = 4 * Math.sin(2 * Math.PI * 9 * p), d = th - WV.th; WV.th = th;   // 스크롤이 트레이를 기울인다: θ = 4°·sin(2π·9p)
  let A = WV.a, B = WV.b;
  if (d) { const k = clamp(d, -1.5, 1.5) * 0.16 * (1 + 0.12 * clamp(Math.abs(F.v) / 2500)); for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) A[y * w + x] += k * (x / (w - 1) - 0.5); }
  for (const m of WV.imp) { for (let i = 0; i < (m.e < 2 ? hh : w); i++) { const x = m.e === 0 ? 1 : m.e === 1 ? w - 2 : i, y = m.e === 2 ? 1 : m.e === 3 ? hh - 2 : i; A[y * w + x] += m.a; A[y * w + (m.e < 2 ? x + (m.e ? -1 : 1) : x) + (m.e >= 2 ? (m.e === 3 ? -w : w) : 0)] += m.a * 0.6; } }
  WV.imp.length = 0;
  if (!d && WV.e < 0.02) return;
  let e = 0;
  for (let y = 0; y < hh; y++) { const ym = y ? -w : 0, yp = y < hh - 1 ? w : 0;
    for (let x = 0; x < w; x++) { const i = y * w + x, v = (2 * A[i] - B[i] + 0.24 * (A[i + (x ? -1 : 0)] + A[i + (x < w - 1 ? 1 : 0)] + A[i + ym] + A[i + yp] - 4 * A[i])) * 0.985; B[i] = v; e += v < 0 ? -v : v; } }
  WV.a = B; WV.b = A; WV.e = e / n; if (WV.e > 0.02) wake(160);
}
function stainField() {   // 한쪽만 흔들면 맞은편의 현상 속도가 0.4배까지 떨어져 줄얼룩이 남는다
  const sw = 48, sh = 60, S = new Float32Array(sw * sh), Hh = new Float32Array(sw * sh), k = ST.stain, side = ST.stainSide, hs = Math.min(0.2, ST.agit * 0.016);
  for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) { let f = 1;
    if (k > 0.02 && side >= 0) { const u = x / (sw - 1), v = y / (sh - 1), dist = side === 0 ? u : side === 1 ? 1 - u : side === 2 ? v : 1 - v, a = side < 2 ? v : u, b = side < 2 ? u : v; f = 1 - 0.6 * k * clamp(1 - dist / 0.45) * (0.55 + 0.45 * Math.sin(a * 38 + Math.sin(b * 9) * 1.5)); }
    S[y * sw + x] = f; Hh[y * sw + x] = hs; }
  upField(S, sw, sh, PP.Sg); upField(Hh, sw, sh, PP.Hg);
}
function agitate(e) {
  ST.agit++; ST.edges[e]++; const o = e ^ 1;
  if (ST.edges[e] >= 3 && ST.edges[o] === 0) { if (ST.stainSide < 0) ST.stainSide = o; if (ST.stainSide === o) ST.stain = Math.max(ST.stain, clamp((ST.edges[e] - 2) / 5)); }
  if (PP.mask) stainField(); touch();
}
function devEdge(h) {   // 트레이 테두리 24px 띠. 트레이가 화면을 채우면 화면 네 가장자리가 그 띠다.
  if (!LF) return -1; const r = scr(LF.V[1], trayRect(Lw.DEV)), x0 = Math.max(0, r[0]), y0 = Math.max(STRIP, r[1]), x1 = Math.min(LF.W, r[0] + r[2]), y1 = Math.min(LF.H, r[1] + r[3]);
  if (h.x < x0 || h.x > x1 || h.y < y0 || h.y > y1) return -1;
  return h.x - x0 < 24 ? 0 : x1 - h.x < 24 ? 1 : h.y - y0 < 24 ? 2 : y1 - h.y < 24 ? 3 : -1;
}
SC.dev = {
  mac: [0.45, 0.6],   // 맺히는 획 하나
  keys: (L) => { const D = L.DEV, sb = sbCell(D[0], D[1], 0), se = sbCell(D[0], D[1], SBN - 1);
    return [[0, D[0], D[1], 8], [0.06, D[0], D[1], 8], [0.2, D[0] - PWU * 0.2, D[1] - PHU * 0.36, 24], [0.34, D[0] - PWU * 0.1, D[1] - PHU * 0.36, 24], [0.4, sb[0] + PWU * 0.2, sb[1] + 3, 24], [0.47, D[0], D[1], 96], [0.58, D[0], D[1], 96],
      [0.64, D[0], D[1], 8], [0.68, D[0], D[1], 8], [0.74, se[0] - PWU * 0.2, se[1], 24], [0.8, se[0] - 4, se[1], 24], [0.88, D[0], D[1], 3], [1, D[0], D[1], 3]]; },
  camFix(c, p) { if (p > 0.4 && p < 0.64) { const w = sm(seg(p, 0.4, 0.47)) * (1 - sm(seg(p, 0.58, 0.64))), t = PP.t1 || PP.t0; c[0] = lerp(c[0], pX(Lw.DEV[0], t[0]), w); c[1] = lerp(c[1], pY(Lw.DEV[1], t[1]), w); } return c; },
  numD: (p) => stripFill(p),
  dom(s) {
    const rock = (e) => { if (pIn('dev', GL[1]) < 0.92) agitate(e); WV.imp.push({ e, a: 0.9 }); wake(900); };
    btn(s.ctl, '왼쪽 가장자리 흔들기', () => rock(0)); btn(s.ctl, '오른쪽 가장자리 흔들기', () => rock(1));
    stageHand(s, {
      down: (h) => { s._e = devEdge(h); s._lx = h.x; s._ly = h.y; s._dir = 0; s._tr = 0; s._half = 0; },
      move: (h, down) => { if (!down || s._e < 0) return; const dx = (h.x - s._lx) + (h.y - s._ly); s._lx = h.x; s._ly = h.y; if (Math.abs(dx) < 0.5) return;
        WV.imp.push({ e: s._e, a: clamp(dx * 0.03, -0.5, 0.5) }); const dir = Math.sign(dx);
        if (dir !== s._dir) { if (s._tr > 14 && ++s._half % 2 === 0 && pIn('dev', GL[1]) < 0.92) agitate(s._e); s._dir = dir; s._tr = 0; } s._tr += Math.abs(dx); wake(600); },
      up: () => { s._e = -1; }
    });
    const D = () => Lw.DEV, wide = (F) => F.V[1].z < 10;
    LB(s, 0, '현상 속도(출력 속도) <b>' + N.speed + '</b> 토큰/초 · 제3자 측정 (Artificial Analysis) · 25번 조건: 입력 약 1,000 · 10,000 · 100,000 토큰, 6시간마다, 최근 5일 평균 <span class="mk">「시트 대조」 ' + snb(23) + ' ' + snb(25) + ' · 열람 ' + DAY + '</span>', (p, F) => (wide(F) ? [D()[0] - PWU / 2 - 9, D()[1] - PHU / 2 - 21] : null));
    LB(s, 1, '한 칸 = 1초 · 칸마다 입자 <b>' + N.speed + '</b>알 · 모두 <b>' + nf(SBN) + '</b>칸 <span class="mk">「시트 대조」 ' + snb(23) + '</span>', (p, F) => (F.V[1].z > 12 && F.V[1].z < 60 && p > 0.3 ? [sbCell(D()[0], D()[1], 0)[0], sbCell(D()[0], D()[1], 0)[1] - 5.2] : null));
    LB(s, 1, '27번 · 앞선 유제의 한 칸 <b>' + N.prevSpeed + '</b>알 <span class="mk">「시트 대조」 ' + snb(24) + ' · 제3자 측정</span>', (p, F) => (F.V[1].z > 12 && F.V[1].z < 60 && p > 0.68 ? [sbPrev(D()[0], D()[1], 0)[0], sbPrev(D()[0], D()[1], 0)[1] + 2.6] : null));
    LB(s, 1, '<span class="ex">견줌 칸 1알 · 10알</span>', (p, F) => (F.V[1].z > 12 && F.V[1].z < 60 && p > 0.7 ? [sbCell(D()[0], D()[1], SBC - 14)[0], sbPrev(D()[0], D()[1], 0)[1] + 5.4] : null));
    LB(s, 0, '<span class="ex">현상 90초 · 지금 <b>0</b>초</span>', (p, F) => (wide(F) && p > 0.74 ? [D()[0] + PWU / 2 + 14, D()[1] - PHU / 2 + 12] : null)); s.cb = $('b', s.labels[s.labels.length - 1].el);
  },
  rmSync(s) { s.cb.textContent = '90'; },
  upd(s, p) { TH(s, 'num', p >= 0.8, 6); TH(s, 'tong', p >= 0.92, 6); const t = String(Math.round(90 * p)); if (s._t !== t) { s._t = t; s.cb.textContent = t; } },
  mid(V, p) {
    const c = V.ctx, D = Lw.DEV, tr = trayRect(D), r = [tr[0] + 3, tr[1] + 3, tr[2] - 6, tr[3] - 6], F = V.F;
    if (!seen(V, tr[0], tr[1], tr[2], tr[3]) || V.G < BY.t1.g0 + 0.75) return;
    // 파동 격자 96×72: 줄마다 높이만큼 밀려난 선
    if (WV.a && !F.still) { const w = WV.w, hh = WV.h, A = WV.a, sl = Math.sin(2 * Math.PI * 9 * p) * 0.9 * (1 + 0.12 * clamp(Math.abs(F.v) / 2500));
      const j0 = clamp(Math.floor((V.cy - (V.oy) / V.k - r[1]) / r[3] * (hh - 1)), 0, hh - 1), j1 = clamp(Math.ceil((V.cy + (V.H - V.oy) / V.k - r[1]) / r[3] * (hh - 1)), 0, hh - 1), i0 = clamp(Math.floor((V.cx - V.ox / V.k - r[0]) / r[2] * (w - 1)), 0, w - 1), i1 = clamp(Math.ceil((V.cx + (V.W - V.ox) / V.k - r[0]) / r[2] * (w - 1)), 0, w - 1);
      c.beginPath(); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = X(V, r[0] + i / (w - 1) * r[2] + sl), y = Y(V, r[1] + j / (hh - 1) * r[3] + A[j * w + i] * 1.5); if (i === i0) c.moveTo(x, y); else c.lineTo(x, y); }
      stroke(V, PAL.s, V.C.m === 1 ? 0.2 : 0.3); }
    else liquid(V, r, null, p * 9);
    if (p > 0 && p < 1) wavyRect(V, D[0], D[1], p * 9, 0.35);
  },
  near(V, p, s) {
    const c = V.ctx, C = V.C, D = Lw.DEV; if (p <= 0) return;
    if (p > 0.74 && seen(V, D[0] - PWU / 2 - 30, D[1] - PHU / 2 - 20, PWU + 70, PHU)) {   // 온도계와 타이머
      const tx = D[0] - PWU / 2 - 19; c.beginPath(); ln(V, tx, D[1] - 34, tx, D[1] + 30); ln(V, tx + 2.4, D[1] - 34, tx + 2.4, D[1] + 30); for (let i = 0; i < 9; i++) ln(V, tx + 2.4, D[1] - 30 + i * 7, tx + 4.6, D[1] - 30 + i * 7); c.moveTo(X(V, tx + 4.4), Y(V, D[1] + 33)); c.arc(X(V, tx + 1.2), Y(V, D[1] + 33), 3.2 * V.k, 0, 6.3);
      const dx = D[0] + PWU / 2 + 24, dy = D[1] - PHU / 2 + 2, a = -Math.PI / 2 + p * 6.283; c.moveTo(X(V, dx + 9), Y(V, dy)); c.arc(X(V, dx), Y(V, dy), 9 * V.k, 0, 6.3); for (let i = 0; i < 12; i++) { const q = i * 0.5236; ln(V, dx + Math.cos(q) * 8, dy + Math.sin(q) * 8, dx + Math.cos(q) * 9, dy + Math.sin(q) * 9); } ln(V, dx, dy, dx + Math.cos(a) * 7, dy + Math.sin(a) * 7);
      stroke(V, C.ln, 0.75, 1.3); }
    const b = TH(s, 'tong', p >= 0.92); if (p >= 0.9) tongs(V, D[0] + PWU / 2 - 4 + (1 - b) * 8, D[1] - PHU / 2 + 4 - (1 - b) * 8, b);
  }
};
