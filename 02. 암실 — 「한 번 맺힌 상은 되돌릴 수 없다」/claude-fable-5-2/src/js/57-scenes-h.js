// 장면: 09:30 완성 프린트 반출 · 끝(벽 게시물 석 장). 화면과 정지 그림과 PNG 가 같은 함수 하나로 그려진다.
const OS = { ix: 0.035, iy: 0.03, sc: 0.74 }, OUTK = { A: [0, 0], B: [0, 0] };
const osX = (u) => Lw.DS[0] - PWU / 2 + u * PWU, osY = (v) => Lw.DS[1] - PHU / 2 + v * PHU;
const oiX = (u) => osX(OS.ix + u * OS.sc), oiY = (v) => osY(OS.iy + v * OS.sc);
function insetV(V) { return Object.assign({}, V, { k: V.k * OS.sc, z: V.z * OS.sc, cx: osX(0) - (osX(OS.ix) - V.cx) / OS.sc, cy: osY(0) - (osY(OS.iy) - V.cy) / OS.sc }); }
const OUTL = ['빈 인화지 · 연필 노광 궤적', '가림과 태움의 농담', '현상 얼룩과 문장', '시험 띠의 문장 · 대조 띠의 한 단', '흑화 띠 · 다시 쓴 줄 · 잔류 얼룩', '인화 기록 · 두 값 면', '스포팅 점 · 연필 공정 시각', '밀착 인화 열두 프레임', '완성 프린트'];
const OUTP = [0, 0.1, 0.24, 0.4, 0.52, 0.62, 0.72, 0.8, 0.9];
const cellS = (n) => DATA.cells[n - 1].s;
const clk = (k) => (ST[k] == null ? ROWT[0] : ST[k]);
const outTime = () => clockText(clk('clockMin')) + '–' + clockText(clk('clockMax'));
const fnT = (t) => (t < 0 ? '-' : '') + pad2(Math.floor(Math.abs(t) / 60)) + 'm' + pad2(Math.abs(t) % 60) + 's';
const outName = () => 'darkroom_' + fnT(clk('clockMin')) + '-' + fnT(clk('clockMax')) + '.png';
const OUTREC = () => [
  ['노출 ' + nf(CALC.T, 2) + '초', '계산값 7번 ÷ 14번', cellS(7).concat(cellS(14))],
  ['6번 ' + nf(N.ctx) + ' 토큰', '「시트 대조」', cellS(6)],
  ['7번 ' + nf(N.out) + ' 토큰', '「시트 대조」', cellS(7)],
  ['14번 ' + nf(N.speed) + ' 토큰/초', '「시트 대조」', cellS(14)],
  ['한 장 ' + CALC.price.toFixed(2) + '달러', '계산값 7번 × 9번 ÷ 1,000,000', cellS(7).concat(cellS(9))]
];
const OM = { key: '', m: null };
function outMask() { const t = outTime(); if (OM.key !== t) { OM.key = t; OM.m = maskText(t, '500 %px ' + MONO, 28); } return OM.m; }
function outTimeGeo(M) { const cell = PHU * 0.02 / M.h; return [osX(0.965) - M.w * cell, osY(0.946), cell]; }
function outSheet(V, po) {
  const c = V.ctx, s = BY.out, D = Lw.DS, x0 = osX(0), y0 = osY(0), pen = Math.max(1, V.k * 0.05);
  if (!seen(V, x0, y0, PWU, PHU)) return;
  c.fillStyle = PAL.w; c.fillRect(X(V, x0), Y(V, y0), PWU * V.k, PHU * V.k);
  // 층 2-5: 농담, 얼룩과 문장, 흑화 띠와 다시 쓴 줄. 선명도는 남긴 초점 오차 그대로다.
  const V2 = insetV(V), pd = seg(po, 0.1, 0.24), sent = seg(po, 0.24, 0.4), late = seg(po, 0.52, 0.62);
  drawPaper(V2, D[0], D[1], pd, null, { st: { sent, late } });
  if (sent > 0) drawStrip(V2, D[0], D[1], sent, sent);
  if (po > 0.52) fixMarks(V2, { x: D[0], y: D[1] });
  if (pd > 0) inkOver(V2, D[0], D[1]);
  const R = washR(); if (R > 0.1 && late > 0) tone(V, oiX(0), oiY(0.9), PWU * OS.sc, PHU * OS.sc * 0.1, 0.12 * late, 'd', true);
  // 층 1: 연필 노광 궤적. 120 구간의 시간 축과, 손이 지나간 자리.
  const e1 = seg(po, 0, 0.08), ax = osX(0.793), ay = osY(OS.iy), ah = PHU * OS.sc;
  if (e1 > 0) { const nb = Math.floor(120 * e1); c.beginPath(); ln(V, ax, ay, ax, ay + ah * e1); for (let b = 0; b <= nb; b += 10) ln(V, ax, ay + ah * b / 120, ax + (b % 60 ? 0.6 : 1.2), ay + ah * b / 120);
    for (let b = 0; b < nb; b++) { const m = ST.masks[b]; if (m) ln(V, ax, ay + ah * b / 120, ax + (m.burn ? 0.9 : -0.9), ay + ah * b / 120); }
    stroke(V, PAL.d, 0.9, pen);
    c.beginPath(); let prev = null; for (let b = 0; b < nb; b++) { const m = ST.masks[b]; if (!m) { prev = null; continue; } const q = [oiX(m.x / EW), oiY(m.y / EH)]; if (prev) ln(V, prev[0], prev[1], q[0], q[1]); c.moveTo(X(V, q[0]) + 0.5 * V.k, Y(V, q[1])); c.arc(X(V, q[0]), Y(V, q[1]), 0.5 * V.k, 0, 6.283); prev = q; }
    stroke(V, PAL.d, 0.8 * (1 - 0.7 * pd), pen); }
  // 층 4: 여백의 시험 띠 문장과, 대조 시험 띠에서 가장 크게 어긋난 단
  const eA = seg(po, 0.4, 0.52), ty = osY(0.8);
  if (eA > 0) { const T = DATA.test, i = ST.stepSel, fs = PWU * 0.024, tw = PWU * 0.56;
    if (i >= 0) { const A = Array.from(T.a[i]); tone(V, osX(0.035), ty, tw * eA, PHU * 0.052, TSD[i][1], 'k', true); wrapTxt(V, A.slice(0, Math.ceil(A.length * eA)).join(''), osX(0.042), ty + fs * 1.05, tw - PWU * 0.014, fs, fs * 1.22, 2, { col: pat(V, Math.max(0.5, TSD[i][0]), 'k', true), w: 600 }); txt(V, T.sec[i] + '초 단', osX(0.035), ty - PHU * 0.004, PWU * 0.0095, { col: PAL.d, mono: 1 }); }
    else txt(V, '시험 띠 · 고른 단 없음', osX(0.042), ty + fs * 1.05, fs * 0.8, { col: PAL.d });
    const cx = osX(0.625), cw = PWU * 0.045, ch = PHU * 0.024, q = DATA.compare[CMP.maxI];
    if (CMP.mism > 0) { toneCells(V, cx, ty, cw * eA, ch, 1 - 0.8 * CMP.d[CMP.maxI], PP.cell * OS.sc); toneCells(V, cx, ty + ch * 1.12, cw * eA, ch, 1, PP.cell * OS.sc); c.beginPath(); box(V, cx, ty, cw, ch); box(V, cx, ty + ch * 1.12, cw, ch); stroke(V, PAL.d, 0.8, 1);
      txt(V, q.it, cx + cw + PWU * 0.008, ty + ch * 0.8, PWU * 0.0105, { col: PAL.d }); txt(V, '어긋남 ' + CMP.max.toFixed(2), cx + cw + PWU * 0.008, ty + ch * 1.95, PWU * 0.0105, { col: PAL.d, mono: 1 }); }
    else txt(V, '상충 없음', cx, ty + fs, fs * 0.8, { col: PAL.d }); }
  // 층 6: 여백 오른쪽의 인화 기록과 두 값 면. 한 칸이 통화 1단위다.
  if (po >= 0.62) { const rx = osX(0.812), e6 = seg(po, 0.64, 0.72), a = PWU * 0.0145, fb = osY(0.772);
    OUTREC().forEach((r, i) => { if (po < 0.62 + i * 0.016) return; const y = osY(0.075 + i * 0.066); txt(V, r[0], rx, y, PWU * 0.0143, { col: PAL.d, w: 500, mono: 1 }); txt(V, r[1] + ' ' + r[2].map((n) => '#' + pad2(n)).join(' '), rx, y + PHU * 0.017, PWU * 0.0085, { col: PAL.d, min: 5 }); });
    const face = (x, wc, total, prev, lab) => { const hc = total / wc, hp = prev / wc, n = Math.floor(total * e6);
      for (let q = 0; q < n; q++) tone(V, x + (q % wc) * a + a * 0.08, fb - (Math.floor(q / wc) + 1) * a + a * 0.08, a * 0.84, a * 0.84, 0.7, 'd', true);
      c.beginPath(); box(V, x, fb - hc * a, wc * a, hc * a); stroke(V, PAL.d, 0.95, pen);
      c.save(); c.setLineDash([3, 3]); c.beginPath(); box(V, x, fb - hp * a, wc * a, hp * a); stroke(V, PAL.d, 0.85, 1); c.restore();
      txt(V, lab, x, fb + a * 1.15, a * 0.78, { col: PAL.d, mono: 1, min: 5 }); };
    face(rx, 5, N.pout, N.prevOut, '9번 ' + N.pout); face(rx + 6.2 * a, 2, N.pin, N.prevIn, '8번 ' + N.pin);
    tone(V, rx + 9.4 * a + a * 0.08, fb - a + a * 0.08, a * 0.84, a * 0.84, 0.7, 'd', true); c.beginPath(); box(V, rx + 9.4 * a, fb - a, a, a); stroke(V, PAL.d, 0.95, 1); txt(V, '1', rx + 9.55 * a, fb + a * 1.15, a * 0.78, { col: PAL.d, mono: 1, min: 5 }); }
  // 층 7: 연필 공정 시각. 층 8: 열두 프레임과 원판 이름.
  if (po >= 0.72) { const M = outMask(), g = outTimeGeo(M); drawMask(V, M, g[0], g[1], g[2], 1.01, PAL.d, 5); }
  const fw = PWU * 0.0745, fh = fw * 42 / 64, fy = osY(0.868);
  for (let i = 0; i < 12; i++) { const on = po >= 0.8 + 0.1 * (i + 0.5) / 12, g = STILL ? (on ? 1 : 0) : TH(s, 'f' + i, on); if (g <= 0.01) continue;
    const x = osX(0.035 + i * 0.0775), y = fy - (1 - Math.min(1, g)) * 2.5; c.fillStyle = PAL.k; c.fillRect(X(V, x), Y(V, y), fw * V.k, fh * V.k);
    c.imageSmoothingEnabled = false; if (FR.cv[i] && FR.seen[i + 1]) c.drawImage(FR.cv[i], X(V, x), Y(V, y), fw * V.k, fh * V.k); c.imageSmoothingEnabled = true;
    txt(V, pad2(i + 1), x, y + fh + PWU * 0.0125, PWU * 0.0095, { col: PAL.d, mono: 1, min: 5 }); }
  if (po >= 0.8) txt(V, '원판 ' + DATA.meta.model + ' · ' + DATA.meta.maker + ' 「시트 대조」 #01 #03', osX(0.035), osY(0.966), PWU * 0.0125, { col: PAL.d, min: 5 });
  c.beginPath(); box(V, x0, y0, PWU, PHU); stroke(V, PAL.d, 0.6);
}
function exportPrint() {   // 늘 완성본 전체를 PNG 로 만든다. 어디로도 보내지 않는다.
  const w = 1200, h = 1500, cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const k = w / PWU, F = { W: w, H: h, v: 0, still: true, dpr: 1, S1: 1, lt: { m: 2, safe: 0 } };
  const V = { ctx: cv.getContext('2d'), L: 1, cx: Lw.DS[0], cy: Lw.DS[1], z: k, k, ox: w / 2, oy: h / 2, W: w, H: h, F, C: CM[2], G: BY.out.g0 + 1 };
  if (!ST.spots && PP.mask) makeSpots();
  const st0 = STILL; STILL = true; try { outSheet(V, 1); } finally { STILL = st0; }
  PP.key = '';
  cv.toBlob((b) => { if (!b) return; const a = document.createElement('a'), u = URL.createObjectURL(b); a.href = u; a.download = outName(); document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); }, 'image/png');
}
function outSync(s, p) {
  let k = 0; while (k < 8 && p >= OUTP[k + 1]) k++;
  const none = k === 4 && !ST.fix.some((q) => q === 3) && washR() <= 0.1, lt = '층 ' + (k + 1) + '/9 · ' + OUTL[k] + (none ? ' · 없음' : '');
  if (s._lt !== lt) { s._lt = lt; s.lt.el.textContent = lt; }
  const fn = outName(); if (s._fn !== fn) { s._fn = fn; s.fn.textContent = fn; }
  const tl = outTime(); if (s._tl !== tl) { s._tl = tl; s.tb.textContent = tl; }
}
SC.out = {
  mac: [0.772, 0.81],
  keys: (L) => { const D = L.DS, zR = Math.max(5, L.ZP), zT = Math.max(5, L.ZP * 1.25), zG = clamp(0.6 * Math.min(W, H) / (PHU * 0.02 * S1), 96, 190); OUTK.A = [oiX(0.5), oiY(0.4)]; OUTK.B = [osX(0.9), osY(0.956)];
    return [[0, D[0], D[1], 3], [0.08, D[0], D[1], 3], [0.14, oiX(0.3), oiY(0.16), 24], [0.24, oiX(0.3), oiY(0.16), 24], [0.4, oiX(0.6), oiY(0.3), 24], [0.45, osX(0.26), osY(0.83), 24], [0.5, osX(0.62), osY(0.83), 24], [0.56, oiX(0.5), oiY(0.62), 13],
      [0.62, D[0] + PWU * 0.14, D[1], zR], [0.71, D[0] + PWU * 0.14, D[1], zR], [0.738, OUTK.A[0], OUTK.A[1], 96], [0.757, lerp(OUTK.A[0], OUTK.B[0], 0.55), lerp(OUTK.A[1], OUTK.B[1], 0.55), 30], [0.776, OUTK.B[0], OUTK.B[1], zG], [0.8, OUTK.B[0], OUTK.B[1], zG], [0.84, D[0], osY(0.74), zT], [0.9, D[0], osY(0.74), zT], [1, 500, 320, 1]]; },
  camFix(c, p) {
    if (p > 0.24 && p < 0.41 && PP.words.length) {   // 카메라가 문장을 따라간다
      const n = PP.words.length, t = seg(p, 0.25, 0.39) * (n - 1), i = Math.floor(t), f = t - i, a = wordAt(i), b = wordAt(Math.min(n - 1, i + 1)), w = sm(seg(p, 0.24, 0.265)) * (1 - sm(seg(p, 0.385, 0.41)));
      c[0] = lerp(c[0], oiX(lerp(a[0], b[0], f)), w); c[1] = lerp(c[1], oiY(lerp(a[1], b[1], f)), w); }
    if (p > 0.71 && p < 0.84) {   // 스포팅 점을 지나 연필 공정 시각으로
      const sp = ST.spots && ST.spots[0], A = sp ? [oiX(sp.x), oiY(sp.y)] : OUTK.A, M = outMask(), g = outTimeGeo(M), B = [g[0] + M.w * g[2] * 0.78, g[1] + M.h * g[2] * 0.5];
      const wA = sm(seg(p, 0.71, 0.738)) * (1 - sm(seg(p, 0.738, 0.776))), wB = sm(seg(p, 0.738, 0.776)) * (1 - sm(seg(p, 0.8, 0.84)));
      c[0] += (A[0] - OUTK.A[0]) * wA + (B[0] - OUTK.B[0]) * wB; c[1] += (A[1] - OUTK.A[1]) * wA + (B[1] - OUTK.B[1]) * wB; }
    return c;
  },
  numD: (p) => seg(p, 0.64, 0.72),
  dom(s) {
    btn(s.ctl, '인화지 건네기', () => exportPrint(), { class: 'give', 'aria-describedby': 'outfn' });
    s.fn = el('output', { class: 'fn mono', id: 'outfn', 'aria-label': '내려받을 파일명' }); s.ctl.appendChild(s.fn);
    s.lt = LB(s, 1, '', (p, F) => [F.W * 0.04, STRIP + 70, 1], 'lt');
    const mk = (r) => '<span class="mk">' + r[1] + ' ' + r[2].map(snb).join(' ') + ' · 열람 ' + DAY + '</span>';
    LB(s, 1, OUTREC().map((r) => '<span class="ib"><b class="mono">' + r[0] + '</b> ' + mk(r) + '</span>').join('<br>'), (p, F) => (p >= 0.62 && p < 0.72 ? (MOB ? [F.W * 0.04, STRIP + 100, 1] : [osX(1) + 4, osY(0.04)]) : null), 'rl');
    LB(s, 1, '인화 값 면 <b>' + N.pout + '</b>칸 ÷ 원판 값 면 <b>' + N.pin + '</b>칸 = <b>' + (N.pout / N.pin) + '</b>배 · 한 칸 = 1달러 <span class="mk">계산값 9번 ÷ 8번 · ' + cellS(9).map(snb).join(' ') + ' · 열람 ' + DAY + '</span><br>점선 = 11번 <b>' + N.prevOut + '</b> · <b>' + N.prevIn + '</b> <span class="mk">「시트 대조」 ' + cellS(11).map(snb).join(' ') + ' · 열람 ' + DAY + '</span>',
      (p, F) => (p >= 0.63 && p < 0.72 ? (MOB ? [F.W * 0.04, F.H * 0.5, 1] : [osX(1) + 4, osY(0.6)]) : null), 'rl');
    LB(s, 1, '연필 공정 시각 <b class="mono">—</b> <span class="mk">센 값 · 이 페이지의 공정 타이머</span>', (p, F) => (p >= 0.72 && p < 0.9 ? [F.W * 0.04, STRIP + 100, 1] : null)); s.tb = $('b', s.labels[s.labels.length - 1].el);
    outSync(s, 0);
  },
  rm(s) { outSync(s, 1); },
  rmSync(s) { outSync(s, 1); },
  upd(s, p) { TH(s, 'num', p >= 0.72, 5); for (let i = 0; i < 12; i++) TH(s, 'f' + i, p >= 0.8 + 0.1 * (i + 0.5) / 12, 4); outSync(s, p); }
};
// ── 끝: 벽. 빛은 한 행씩 내려가고, 핀은 줄마다 박히고, 연필 밑줄만 그어진다.
SC.end = {
  dom(s) { s.glow = $('#post-mix .glow'); s.mrows = $$('#post-mix tbody tr'); s.srs = $$('#post-ref tr.sr'); s.pins = s.srs.map((r) => $('.pin', r)); s.ul = [$('#ul1'), $('#ul2'), $('#ul3')]; s.post = [$('#post-mix'), $('#post-ref'), $('#post-log')]; },
  layout(s) { const r0 = s.post[0].getBoundingClientRect(); s.my = s.mrows.map((r) => { const b = r.getBoundingClientRect(); return b.top - r0.top + b.height / 2; }); s.gh = s.glow.offsetHeight || 46; s._g = ''; },
  rm(s) { SC.end.layout(s); s.glow.style.transform = 'translate3d(0,' + (s.my[s.my.length - 1] - s.gh / 2).toFixed(1) + 'px,0)'; s.pins.forEach((p) => { p.style.transform = 'scale(1)'; }); s.ul.forEach((u) => { u.style.transform = 'scaleX(1)'; }); },
  upd(s, p, F) {
    const hh = F.H, a = s.post[0].getBoundingClientRect().top, lg = s.post[2].getBoundingClientRect(), tops = s.srs.map((r) => r.getBoundingClientRect().top), n = s.my.length;
    const t = clamp((0.8 * hh - a) / (0.55 * hh)) * (n - 1), i = Math.min(n - 2, Math.floor(t)), y = lerp(s.my[i], s.my[i + 1], sm(seg(t - i, 0.25, 0.75))) - s.gh / 2, g = 'translate3d(0,' + y.toFixed(1) + 'px,0)';
    if (s._g !== g) { s._g = g; s.glow.style.transform = g; }
    s.pins.forEach((pin, k) => { const tr = 'scale(' + Math.max(0, TH(s, 'pin' + k, tops[k] < 0.74 * hh)).toFixed(3) + ')'; if (pin._t !== tr) { pin._t = tr; pin.style.transform = tr; } });
    const pl = clamp((0.92 * hh - lg.top) / (0.62 * Math.min(lg.height, hh)));
    [[0.02, 0.3], [0.4, 0.65], [0.75, 1]].forEach((q, k) => { const tr = 'scaleX(' + seg(pl, q[0], q[1]).toFixed(3) + ')'; if (s.ul[k]._t !== tr) { s.ul[k]._t = tr; s.ul[k].style.transform = tr; } });
  }
};
