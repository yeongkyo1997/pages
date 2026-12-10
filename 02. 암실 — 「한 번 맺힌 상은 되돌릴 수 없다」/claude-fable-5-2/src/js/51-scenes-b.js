// 장면: -08:00 밀착 인화 · -03:00 초점
function pat(V, d, col, dense) { const p = patt(d * 16, col || 's', V.C.m === 1 && !dense); if (p.setTransform) p.setTransform(new DOMMatrix([1, 0, 0, 1, Math.round(X(V, 0)) % 256, Math.round(Y(V, 0)) % 256])); return p; }
function ctBox(i) { const x0 = Lw.DS[0] - PWU / 2, y0 = Lw.DS[1] - PHU / 2; return [x0 + PWU * 0.043 + (i % 4) * PWU * 0.2325, y0 + PHU * 0.035 + ((i / 4) | 0) * PHU * 0.205, PWU * 0.215, PHU * 0.185]; }
function ctPos(f) { const i = clamp(Math.floor(f), 0, 15), j = Math.min(15, i + 1), t = sm(f - i), A = ctBox(i), B = ctBox(j); return [lerp(A[0], B[0], t) + A[2] / 2, lerp(A[1], B[1], t) + A[3] / 2]; }
const ctF = (p) => clamp((p - 0.3) / 0.035 - 0.85, 0, 15);   // 카메라가 선 컷: 농도가 여든 남짓 오른 컷
const ctD = (i, p) => (1 - Math.exp(-3 * clamp((p - 0.3 - 0.035 * i) / 0.05))) * 1.0526;
const CT = { edge: 10, M: null, sub: { 7: [2, 1], 8: [5, 6], 9: [6], 14: [42] } };
const ctEdgeTxt = (i) => DATA.cuts[i].s.map((n) => '#' + pad2(n)).join(' ') + ' · 열람 ' + DAY;
function drawCut(V, i, d) {
  const b = ctBox(i), c = V.ctx, C = V.C, q = DATA.cuts[i], u = b[2] / 19.35;
  if (!seen(V, b[0], b[1], b[2], b[3])) return;
  c.beginPath(); box(V, b[0], b[1], b[2], b[3]); stroke(V, C.dim, 0.55);
  if (d <= 0.01) return;
  const P = pat(V, d, 's', true), sub = CT.sub[i];
  txt(V, CIRC[i] + ' ' + q.nm, b[0] + 0.9 * u, b[1] + 2.4 * u, 1.55 * u, { col: P, w: 600 });
  txt(V, q.og, b[0] + 0.9 * u, b[1] + 4.1 * u, 1.0 * u, { col: P });
  wrapTxt(V, q.v, b[0] + 0.9 * u, b[1] + 6.4 * u, b[2] - 1.8 * u, 1.15 * u, 1.6 * u, sub ? 3 : 5, { col: P });
  if (sub) {   // 컷 안의 작은 칸: 개수가 곧 값이다
    let n = 0, gx = 0; c.beginPath();
    sub.forEach((cnt) => { for (let k = 0; k < cnt; k++, n++) { const col = n % 14, row = (n / 14) | 0; box(V, b[0] + 0.9 * u + col * 1.24 * u + gx, b[1] + 12.3 * u + row * 1.24 * u, 0.95 * u, 0.95 * u); } gx += 0.7 * u; });
    stroke(V, C.ln, 0.8 * d);
    if (i === 14) tone(V, b[0] + 0.9 * u, b[1] + 12.3 * u, 0.95 * u, 0.95 * u, 0.996 * d, 's', true);
  }
  const ex = b[0] + 1.0 * u, ey = b[1] + b[3] - 0.9 * u, fs = 0.95 * u;
  if (i === CT.edge && CT.M && fs / 34.4 * V.k >= 3) drawMask(V, CT.M, ex - fs / 34.4, ey - 0.8 * 40 * fs / 34.4, fs / 34.4, d, PAL.s, 3);
  else txt(V, ctEdgeTxt(i), ex, ey, fs, { col: P, mono: 1 });
}
SC.contact = {
  keys: (L) => { const a = ctPos(ctF(0.32)), b = ctPos(ctF(0.68)), e = ctBox(CT.edge), u = e[2] / 19.35, fs = 0.95 * u;
    const ez = 0.6 * Math.min(W, H) / (0.7 * fs * S1), ex = e[0] + 1.0 * u + fs * 0.6 * 1.5, ey = e[1] + e[3] - 0.9 * u - fs * 0.34;
    return [[0, 215, 445, 3], [0.2, L.DS[0], L.DS[1], 8], [0.25, L.DS[0], L.DS[1], 8], [0.32, a[0], a[1], 24], [0.68, b[0], b[1], 24], [0.75, ex, ey, ez], [0.81, ex, ey, ez], [1, L.DS[0], L.DS[1], 8]]; },
  camFix(c, p) { if (p > 0.32 && p < 0.68) { const q = ctPos(ctF(p)); c[0] = q[0]; c[1] = q[1]; } return c; },
  numD: (p) => seg(p, 0.3, 0.875),
  layout() { CT.M = maskText(ctEdgeTxt(CT.edge), '500 %px ' + MONO, 40); },
  dom(s) {
    const card = el('div', { class: 'card up', hidden: '', 'aria-live': 'polite' }); s.sf.appendChild(card);
    const show = () => {
      const i = ST.loupeOpen; if (i < 0) { card.hidden = true; return; }
      const q = DATA.cuts[i]; card.hidden = false;
      card.innerHTML = '<h3>' + CIRC[i] + ' ' + esc(q.nm) + ' <span class="more">(' + esc(q.og) + ')</span></h3><p>' + esc(q.v) + ' <span class="mk">「' + q.j + '」</span></p>' +
        q.s.map((n) => '<p>' + snb(n) + ' ' + esc(SHEET[n].t) + ' · ' + esc(SHEET[n].pub) + '</p><p class="u">' + SHEET[n].url + '</p><p class="mono" style="font-size:11px">발행 ' + esc(SHEET[n].date) + ' · 열람 ' + DAY + '</p>').join('') + '<p>' + esc(q.why) + '</p>';
    };
    const at = (i, open) => { ST.loupeAt = i; addOnce(ST.loupe, i); ST.loupeOpen = open ? (ST.loupeOpen === i ? -1 : i) : (ST.loupeOpen >= 0 ? i : -1); show(); };
    s.sl = slider(s.ctl, '루페', { min: 0, max: 15, step: 1, px: 260, get: () => Math.max(0, ST.loupeAt), set: (v) => at(Math.round(v), false), fmt: (v) => CIRC[v] + ' ' + DATA.cuts[v].nm, enter: () => at(Math.max(0, ST.loupeAt), true) });
    btn(s.ctl, '컷 크게 보기', () => { at(Math.max(0, ST.loupeAt), true); }, { 'aria-label': '루페 아래의 컷을 크게 보기' });
    stageHand(s, { tap: (h) => { for (let i = 0; i < 16; i++) { const b = ctBox(i); if (h.wx >= b[0] && h.wx <= b[0] + b[2] && h.wy >= b[1] && h.wy <= b[1] + b[3]) { at(i, true); s.sl.sync(); return; } } ST.loupeOpen = -1; show(); } });
    s.sf.appendChild(el('div', { class: 'vh xt' }, '<table class="t-cut"><caption>밀착 인화 16컷</caption><thead><tr><th>컷</th><th>값</th><th>판정</th><th>시트</th><th>까닭</th></tr></thead><tbody>' +
      DATA.cuts.map((q, i) => '<tr><td>' + CIRC[i] + ' ' + esc(q.nm) + ' <span class="more">(' + esc(q.og) + ')</span></td><td>' + esc(q.v) + '</td><td>「' + q.j + '」</td><td class="n">' + q.s.map(snb).join(' ') + ' · 열람 ' + DAY + '</td><td>' + esc(q.why) + '</td></tr>').join('') + '</tbody></table>'));
    const y1 = () => Lw.DS[1] + PHU / 2, x0 = () => Lw.DS[0] - PWU / 2, big = (F) => F.V[1].z > 5.5 && F.V[1].z < 40;
    LB(s, 1, '<span class="ex">노광 8초</span>', (p, F) => (p > 0.2 && p < 0.3 ? [x0() + PWU * 0.4, y1() - PHU * 1.02] : null));
    LB(s, 1, '시트 대조 <b>16</b> · 암기 <b>0</b> · 미상 <b>0</b> <span class="mk">센 값</span>', (p) => (p > 0.9 ? [x0() + PWU * 0.04, y1() - PHU * 0.075] : null), 'pmc');
    LB(s, 1, '빈 컷 <b>1</b> · 파라미터 수 「미상」 <span class="mk">24번 「시트 대조」 ' + snb(23) + ' · 비공개라고 적힘</span>', (p, F) => (p > 0.86 && big(F) ? [x0() + PWU * 0.5, y1() - PHU * 0.135] : null));
    LB(s, 1, '<span class="ex">농도 자 16단 · 시트 대조 1.0 · 암기 0.55 · 미상 0</span>', (p, F) => ((p < 0.3 || p > 0.86) && big(F) ? [x0() + PWU * 0.04, y1() + 1.5] : null));
    [[7, '17번 · 작은 칸 <b>3</b> = 입력 2 + 출력 1', 1], [8, '19번 · 작은 칸 <b>11</b> = 도구 11종', 12], [9, '20번 · 작은 칸 <b>6</b> = 플랫폼 6곳', 1], [14, '21번 · 작은 칸 <b>42</b> = 언어 42개 · 찬 칸 = 한국어 99.6%', 11]].forEach((q) => {
      LB(s, 1, q[1] + ' <span class="mk">「시트 대조」 ' + snb(q[2]) + '</span>', (p, F) => { if (!big(F) || ctD(q[0], p) < 0.9) return null; const b = ctBox(q[0]); return [b[0], b[1] + b[3] + 0.4]; });
    });
  },
  upd(s, p) { TH(s, 'glass', p >= 0.2, 6); TH(s, 'num', p >= 0.875, 5); },
  mid(V, p) {
    const c = V.ctx, C = V.C, x0 = Lw.DS[0] - PWU / 2, y0 = Lw.DS[1] - PHU / 2;
    if (!seen(V, x0 - 20, y0 - 30, PWU + 40, PHU + 60)) return;
    c.beginPath(); box(V, x0, y0, PWU, PHU); fillc(V, PAL.k, 1); c.fillStyle = safeGrad(c, V.F, 1.2); c.fillRect(X(V, x0), Y(V, y0), PWU * V.k, PHU * V.k);
    c.beginPath(); box(V, x0, y0, PWU, PHU); stroke(V, C.dim, 0.6);
    // 필름 네 줄과 구멍
    c.beginPath();
    for (let r = 0; r < 4; r++) { const b = ctBox(r * 4), sy = b[1] - PHU * 0.008, sh = b[3] + PHU * 0.016; box(V, x0 + PWU * 0.02, sy, PWU * 0.96, sh);
      if (V.k > 5) for (let h = 0; h < 48; h++) { box(V, x0 + PWU * 0.03 + h * PWU * 0.0196, sy + 0.15, PWU * 0.009, 0.5); box(V, x0 + PWU * 0.03 + h * PWU * 0.0196, sy + sh - 0.65, PWU * 0.009, 0.5); } }
    stroke(V, C.ln, 0.3);
    for (let i = 0; i < 16; i++) drawCut(V, i, ctD(i, p));
    // 농도 자와 빈 컷
    const ry = y0 + PHU * 0.9, rs = PWU * 0.024;
    for (let k = 1; k <= 16; k++) tone(V, x0 + PWU * 0.043 + (k - 1) * rs * 1.12, ry, rs, rs, k / 16 * seg(p, 0.2, 0.3), 's');
    c.beginPath(); for (let k = 1; k <= 16; k++) box(V, x0 + PWU * 0.043 + (k - 1) * rs * 1.12, ry, rs, rs); stroke(V, C.dim, 0.5);
    c.beginPath(); c.setLineDash([3, 3]); box(V, x0 + PWU * 0.56, ry - PHU * 0.03, PWU * 0.12, PHU * 0.1); stroke(V, C.dim, 0.8); c.setLineDash([]);
    txt(V, '빈 컷', x0 + PWU * 0.57, ry + PHU * 0.035, PWU * 0.02, { col: C.dim });
  },
  near(V, p, s) {
    const c = V.ctx, C = V.C, x0 = Lw.DS[0] - PWU / 2, y0 = Lw.DS[1] - PHU / 2, e = TH(s, 'glass', p >= 0.2), off = (1 - sm(seg(p, 0.02, 0.2))) * 22;
    // 유리판과 그것을 든 손
    c.beginPath(); box(V, x0 - 4 - off * 0.5, y0 - 4 - off - (1 - e) * 1.5, PWU + 8, PHU + 8); stroke(V, C.ln, 0.55, 1.5);
    c.beginPath(); ln(V, x0 + 2 - off * 0.5, y0 + 6 - off, x0 + 12 - off * 0.5, y0 - 2 - off); ln(V, x0 + PWU - 14 - off * 0.5, y0 + PHU + 2 - off, x0 + PWU - 2 - off * 0.5, y0 + PHU - 8 - off); stroke(V, C.ln, 0.4);
    if (p < 0.2) { c.beginPath(); for (let i = 0; i < 4; i++) ln(V, x0 + PWU + 4 - off * 0.5, y0 + PHU * 0.4 + i * 3.2 - off, x0 + PWU + 22 - off * 0.5, y0 + PHU * 0.42 + i * 3.6 - off); stroke(V, C.ln, 0.6, 1.3); }
    // 루페
    const i = ST.loupeAt; if (i < 0 || p < 0.2) return;
    const b = ctBox(i), lx = X(V, b[0] + b[2] / 2), ly = Y(V, b[1] + b[3] / 2), R = Math.min(170, Math.max(40, b[2] * V.k * 0.62));
    if (lx < -R || ly < -R || lx > V.W + R || ly > V.H + R) return;
    if (ST.loupeOpen === i && V.k < 60) {   // 컷을 크게: 같은 컷을 더 큰 배율로 다시 그린다
      c.save(); c.beginPath(); c.arc(lx, ly, R, 0, 6.3); c.clip(); c.fillStyle = PAL.k; c.fillRect(lx - R, ly - R, 2 * R, 2 * R);
      const V2 = Object.assign({}, V, { k: V.k * 1.9, cx: b[0] + b[2] / 2, cy: b[1] + b[3] / 2, ox: lx, oy: ly }); drawCut(V2, i, Math.max(0.3, ctD(i, p))); c.restore();
    }
    c.beginPath(); c.arc(lx, ly, R, 0, 6.3); stroke(V, C.ln, 0.9, 2); c.beginPath(); c.moveTo(lx + R * 0.71, ly + R * 0.71); c.lineTo(lx + R * 1.25, ly + R * 1.25); stroke(V, C.ln, 0.9, 4);
  }
};
// ── -03:00 초점
const mOfP = (p) => (p <= 0 ? 1 : p < 0.75 ? Math.pow(20, p / 0.75) : p < 1 ? Math.exp(lerp(Math.log(20), Math.log(CALC.M), sm(seg(p, 0.75, 0.97)))) : CALC.M);
function projBmp() {   // 붉은 필터를 지난 상: 획이 있는 자리에 빛이 닿는다
  const gw = PP.gw, gh = PP.gh, oc = document.createElement('canvas'); oc.width = gw; oc.height = gh; const c = oc.getContext('2d'), im = c.createImageData(gw, gh);
  for (let j = 0, q = 0; j < gh; j++) for (let i = 0; i < gw; i++, q++) if (PP.mb[q] > TT[((j & 127) << 7) + (i & 127)] * 0.9 + 0.05) { const o = q << 2; im.data[o] = 158; im.data[o + 1] = 42; im.data[o + 2] = 31; im.data[o + 3] = 255; }
  c.putImageData(im, 0, 0); PP.pj = oc;
}
function drawProj(V, m, al) {
  const sc = m / CALC.M, w = PWU * sc, h = PHU * sc, x0 = Lw.DS[0] - w / 2, y0 = Lw.DS[1] - h / 2, gw = PP.gw, gh = PP.gh, cp = PP.cell * sc * V.k, c = V.ctx, F = V.F;
  if (!seen(V, x0, y0, w, h)) return; if (!PP.pj) projBmp();
  const sx = X(V, x0), sy = Y(V, y0), ng = F.still ? 0 : Math.round(6 * clamp(Math.abs(F.v) / 2200)), dir = F.v > 0 ? -1 : 1;
  c.imageSmoothingEnabled = cp < 1.2;
  for (let g = ng; g >= 1; g--) { c.globalAlpha = al * 0.45 / (g + 1); c.drawImage(PP.pj, sx, sy + dir * g * 5, w * V.k, h * V.k); }   // 빨리 넘기면 상이 겹쳐 끌린다
  c.globalAlpha = al;
  if (cp < 4.2) c.drawImage(PP.pj, sx, sy, w * V.k, h * V.k);
  else {
    const i0 = Math.max(0, Math.floor(-sx / cp)), i1 = Math.min(gw, Math.ceil((V.W - sx) / cp)), j0 = Math.max(0, Math.floor(-sy / cp)), j1 = Math.min(gh, Math.ceil((V.H - sy) / cp));
    c.beginPath();
    for (let j = j0; j < j1; j++) { const row = (j & 127) << 7; for (let i = i0; i < i1; i++) { const d = PP.mb[j * gw + i], t = TT[row + (i & 127)] * 0.9 + 0.05; if (d > t) { if (cp < 15) c.rect(sx + i * cp + cp * 0.1, sy + j * cp + cp * 0.1, cp * 0.8, cp * 0.8); else grains(c, sx + i * cp, sy + j * cp, cp, i, j, clamp((d - t) / 0.25 + 0.3)); } } }
    c.fillStyle = PAL.r; c.fill();
  }
  c.globalAlpha = 1; c.imageSmoothingEnabled = true;
}
SC.focus = {
  mac: [0.7, 0.8],   // 획의 가장자리와 입자 덩어리
  keys: (L) => [[0, 215, 445, 3], [0.25, L.DS[0] - 14, L.DS[1], 8], [0.5, L.DS[0], L.DS[1], 24], [0.72, L.DS[0], L.DS[1], 96], [0.78, L.DS[0], L.DS[1], 96], [1, L.DS[0], L.DS[1], 8]],
  camFix(c, p) { const sc = mOfP(p) / CALC.M, w = p < 0.78 ? sm(seg(p, 0.27, 0.5)) : 1 - sm(seg(p, 0.8, 0.98)), t = PP.t0; c[0] = lerp(c[0], Lw.DS[0] + (t[0] - 0.5) * PWU * sc, w); c[1] = lerp(c[1], Lw.DS[1] + (t[1] - 0.5) * PHU * sc, w); return c; },
  numD: (p) => seg(p, 0.05, 0.97),
  dom(s) {
    s.sl = slider(s.ctl, '초점', { min: -1, max: 1, step: 0.05, px: 240, get: () => ST.eps, set: (v) => { ST.eps = Math.round(v * 20) / 20; }, fmt: (v) => 'ε ' + (v > 0 ? '+' : '') + v.toFixed(2), enter: () => { ST.focuser = ST.focuser ? null : PP.t0.slice(); } });
    btn(s.ctl, '입자 확대경', () => { ST.focuser = ST.focuser ? null : PP.t0.slice(); }, { 'aria-label': '입자 확대경을 놓거나 거두기' });
    stageHand(s, { tap: (h) => { const sc = mOfP(pIn('focus', GL[1])) / CALC.M, u = (h.wx - Lw.DS[0]) / (PWU * sc) + 0.5, v = (h.wy - Lw.DS[1]) / (PHU * sc) + 0.5; ST.focuser = u > 0 && u < 1 && v > 0 && v < 1 && !(ST.focuser && Math.hypot(ST.focuser[0] - u, ST.focuser[1] - v) < 0.03) ? [u, v] : null; } });
    const x0 = () => Lw.DS[0] - PWU / 2, y0 = () => Lw.DS[1] - PHU / 2, wide = (F) => F.V[1].z < 14;
    LB(s, 1, '6번 · 이젤의 연필 테두리 = 판형 <b>1,000,000</b> <span class="mk">「시트 대조」 ' + snb(1) + '</span>', (p, F) => (wide(F) ? [x0(), y0() + PHU + 15] : null));
    LB(s, 1, '7번 · 점선 = 원판 프레임 <b>128,000</b> <span class="mk">「시트 대조」 ' + snb(1) + '</span>', (p, F) => (wide(F) && F.V[1].z > 5 ? [Lw.DS[0] - PWU / CALC.M / 2, Lw.DS[1] + PHU / CALC.M / 2 + 1] : null));
    LB(s, 1, '11번 · 바깥 점선 = 앞선 유제, 같은 넓이비 <span class="mk">계산값 · ' + snb(15) + '</span>', (p, F) => (wide(F) && F.V[1].z > 5 && p > 0.9 ? [x0() + 2, y0() + 3] : null));
    LB(s, 1, '18번 · 가로 눈금 <b>600</b> = 이미지 600장 · PDF 600쪽 / 세로 눈금 <b>128</b> = 요청 128MB, 굵은 눈금 <b>10</b> = 장당 10MB <span class="mk">「시트 대조」 ' + snb(9) + ' ' + snb(10) + '</span>', (p, F) => (wide(F) && F.V[1].z > 5 ? [x0() - 13, y0() - 21] : null));
    s.mlab = LB(s, 1, '', (p, F) => [F.W * 0.03, F.H * (MOB ? 0.5 : 0.62), 1]);
  },
  rmSync(s) { if (PP.eps !== ST.eps || PP.opt) { PP.opt = false; paperOptics(); } SC.focus.note(s, 1); },
  upd(s, p) {
    if (PP.eps !== ST.eps || PP.opt) { PP.opt = false; paperOptics(); }
    TH(s, 'screw', p >= 0.97, 4); SC.focus.note(s, p);
  },
  note(s, p) {
    const m = mOfP(p), t = '<span class="ex">m ' + m.toFixed(2) + ' · 환산 ' + (Math.pow((m + 1) / 2, 2)).toFixed(1) + '초 (t₁ 1초 기준) · 착란원 ' + (9 * Math.abs(ST.eps)).toFixed(1) + 'px</span>';
    if (s._mt !== t) { s._mt = t; s.mlab.el.innerHTML = t; }
  },
  mid(V, p, s) {
    const c = V.ctx, C = V.C, x0 = Lw.DS[0] - PWU / 2, y0 = Lw.DS[1] - PHU / 2, m = mOfP(p), fw = PWU / CALC.M, fh = PHU / CALC.M;
    if (seen(V, x0 - 16, y0 - 16, PWU + 32, PHU + 32)) {
      c.beginPath(); box(V, x0, y0, PWU, PHU); stroke(V, C.dim, 0.95, 1.2);                         // 6번: 연필 테두리
      c.setLineDash([2, 3]); c.beginPath(); box(V, Lw.DS[0] - fw / 2, Lw.DS[1] - fh / 2, fw, fh); stroke(V, C.dim, 0.95);   // 7번: 프레임 크기
      c.beginPath(); box(V, x0 - 1.4, y0 - 1.4, PWU + 2.8, PHU + 2.8); box(V, Lw.DS[0] - fw / 2 - 1.4 / CALC.M, Lw.DS[1] - fh / 2 - 1.4 / CALC.M, fw + 2.8 / CALC.M, fh + 2.8 / CALC.M); stroke(V, C.dim, 0.5); c.setLineDash([]);
      if (V.k > 4) {   // 18번: 이젤의 눈금
        const ew = PWU + 26, eh = PHU + 26; c.beginPath();
        for (let i = 0; i <= 600; i++) { const x = x0 - 13 + i * ew / 600; ln(V, x, y0 - 13, x, y0 - 13 - (i % 100 === 0 ? 2.6 : 1.1)); }
        for (let i = 0; i <= 128; i++) { const y = y0 - 13 + i * eh / 128; ln(V, x0 - 13, y, x0 - 13 - (i === 10 ? 4 : i % 32 === 0 ? 2.6 : 1.1), y); }
        stroke(V, C.dim, 0.75);
      }
    }
    drawProj(V, m, 0.22 + 0.78 * Math.pow(2 / (m + 1), 2));
    const f = ST.focuser;
    if (f) {   // 입자 확대경: 그 자리를 은 입자 배율로 연다
      const sc = m / CALC.M, fx = X(V, Lw.DS[0] + (f[0] - 0.5) * PWU * sc), fy = Y(V, Lw.DS[1] + (f[1] - 0.5) * PHU * sc), R = 76, ox = clamp(fx + 96, R + 4, V.W - R - 4), oy = clamp(fy - 96, STRIP + R + 4, V.H - R - 4);
      if (fx > -50 && fy > -50 && fx < V.W + 50 && fy < V.H + 50) {
        c.save(); c.beginPath(); c.arc(ox, oy, R, 0, 6.3); c.clip(); c.fillStyle = PAL.k; c.fillRect(ox - R, oy - R, 2 * R, 2 * R);
        const cp = 26, ci = Math.floor(f[0] * PP.gw), cj = Math.floor(f[1] * PP.gh); c.beginPath();
        for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { const x = ci + i, y = cj + j; if (x < 0 || y < 0 || x >= PP.gw || y >= PP.gh) continue; const d = PP.mb[y * PP.gw + x], t = TT[((y & 127) << 7) + (x & 127)] * 0.9 + 0.05; if (d > t) grains(c, ox + i * cp - cp / 2, oy + j * cp - cp / 2, cp, x, y, clamp((d - t) / 0.25 + 0.3)); }
        c.fillStyle = PAL.r; c.fill(); c.restore();
        c.beginPath(); c.arc(ox, oy, R, 0, 6.3); c.moveTo(fx, fy); c.lineTo(ox - R * 0.7, oy + R * 0.7); stroke(V, C.ln, 0.9, 1.5);
        c.font = '300 11px ' + SERIF; c.fillStyle = PAL.d; c.textAlign = 'center'; c.fillText('입자 확대경 · 은 입자', ox, oy + R + 13); c.textAlign = 'left';
      }
    }
  },
  near(V, p, s) {
    const c = V.ctx, colx = Lw.DS[0] - PWU / 2 - 24, hy = headY(mOfP(p)), t = TH(s, 'screw', p >= 0.97);
    if (!seen(V, colx - 12, hy - 12, 24, 24)) return;
    c.beginPath(); c.arc(X(V, colx - 7), Y(V, hy), 3.2 * V.k, 0, 6.3); c.moveTo(X(V, colx - 7 - 3.2 * Math.cos(t * 1.6)), Y(V, hy - 3.2 * Math.sin(t * 1.6))); c.lineTo(X(V, colx - 7 + 3.2 * Math.cos(t * 1.6)), Y(V, hy + 3.2 * Math.sin(t * 1.6))); stroke(V, V.C.ln, 0.8, 1.5);
  }
};
