// 장면: -20:00 명실 준비 · -13:00 원판 장전 · -10:00 암실 문 닫음 · -09:30 밀착 인화지 고정
const S13 = () => Lw.sheets[12];
// 계산표 28칸마다, 그 칸을 대조해 준 첫 시트
const CELL_SHEET = DATA.cells.map((c) => c.s[0]);
function checkLine(i) {   // 작업대 점검표의 줄 위치: 왼쪽 16줄(컷), 오른쪽 28줄(칸)
  const x0 = Lw.DS[0] - PWU / 2, y0 = Lw.DS[1] - PHU / 2;
  if (i < 16) return [x0 + PWU * 0.08, y0 + PHU * (0.1 + i * 0.052), PWU * 0.34];
  const j = i - 16; return [x0 + PWU * 0.54, y0 + PHU * (0.1 + j * 0.03), PWU * 0.36];
}
SC.prep = {
  keys: (L) => { const s = L.sheets[12], sx = s.x + 12, sy = s.y + 15.5, dx = s.x + 7.6, dy = s.y + 26.1;
    return [[0, 500, 320, 1], [0.08, 500, 320, 1], [0.18, 667, 105, 3], [0.2, sx, sy, 24], [0.3, sx, sy, 24], [0.4, 930, 100, 8], [0.46, dx, dy, 300], [0.54, dx + 1.2, dy, 300], [0.6, 215, 445, 3], [0.64, 215, 445, 3], [0.72, 215, 468, 3.6], [0.84, 440, 300, 1.75], [0.87, 215, 445, 8], [0.92, 215, 445, 8], [1, 500, 320, 1]]; },
  numD: (p) => (p < 0.72 ? 0.1 * seg(p, 0.1, 0.72) : 0.1 + 0.9 * seg(p, 0.72, 0.84)),
  layout(s) {   // 작업 지시서: 넓은 화면에서는 선반과 스위치 사이의 빈 벽, 좁은 화면에서는 연필 메모 아래
    const oy = (H + STRIP * 0.6) / 2, toW = (sx, sy) => [500 + (sx - W / 2) / S1, 320 + (sy - oy) / S1], ow = Math.min(273, 0.72 * W);
    if (MOB || W / H < 1.25) { const r = $('.pmb', s.sec).getBoundingClientRect(), t = s.sf.getBoundingClientRect(); Lw.order = toW(0.04 * W, r.bottom - t.top + 12); }
    else Lw.order = [Math.min(770, toW(W * 0.975 - ow, 0)[0]), 190];
  },
  dom(s) {
    s.labels.push({ el: $('#order'), L: 2, pos: (p) => (p < 0.19 ? Lw.order : null), on: false });
    [[1, 20], [2, 2], [3, 3]].forEach((g, i) => LB(s, 2, g[0] + '등급 <b class="mono">' + g[1] + '</b>장 <span class="mk">준비 기록</span>', (p) => (p > 0.3 && p < 0.455 ? [965, 52 + i * 44] : null)));
    LB(s, 1, '준비 기록 · 조회 <b class="mono">44</b>건 · 조사일 <b class="mono">' + DAY + '</b>', (p) => (p > 0.56 && p < 0.86 ? [Lw.DS[0] - PWU / 2, Lw.DS[1] + PHU / 2 + 6] : null));
    LB(s, 2, '발행일 활자 · <span class="mono">13</span>번 시트 <span class="mk">「시트 대조」 열람 ' + DAY + '</span>', (p, F) => (p > 0.44 && p < 0.56 ? [F.W * 0.06, F.H * 0.7, 1] : null));
    const card = el('div', { class: 'card', hidden: '', 'aria-live': 'polite' }); s.sf.appendChild(card); s.card = card;
    const list = el('div', { class: 'shl', role: 'group', 'aria-label': '벽의 데이터시트 25장' }); s.sf.appendChild(list);
    const show = () => {
      const n = ST.sheetOpen; $$('button', list).forEach((b) => b.setAttribute('aria-pressed', +b.dataset.n === n ? 'true' : 'false'));
      if (!n) { card.hidden = true; return; }
      const d = SHEET[n]; card.hidden = false;
      card.innerHTML = '<h3><span class="mono">' + pad2(n) + '</span> ' + esc(d.t) + '</h3><p>' + esc(d.pub) + ' · ' + d.g + '등급</p><p class="u">' + d.url + '</p><p class="mono" style="font-size:11px">발행 ' + esc(d.date) + ' · 열람 ' + DAY + '</p><p>' +
        (d.c.length ? '대조한 컷 ' + d.c.map((q) => CIRC[q - 1]).join(' ') : '') + (d.k.length ? ' 대조한 칸 ' + d.k.join(', ') + '번' : '') + (d.nb ? '이웃 컷의 이름과 출시일' : '') + '</p><p class="more" style="color:var(--d);font-size:12px">한 번 더 누르면 벽으로 돌아간다</p>';
    };
    const pick = (n) => { ST.sheetOpen = ST.sheetOpen === n ? 0 : n; if (ST.sheetOpen) addOnce(ST.sheets, n); show(); };
    DATA.sheets.forEach((d) => btn(list, pad2(d.n), () => pick(d.n), { 'data-n': d.n, 'aria-pressed': 'false', 'aria-label': '시트 ' + pad2(d.n) + ' ' + d.t + ' 내려 보기' }));
    stageHand(s, { L: 2, tap: (h) => { for (const q of Lw.sheets) if (h.wx >= q.x && h.wx <= q.x + q.w && h.wy >= q.y && h.wy <= q.y + q.h) { pick(q.n); return; } } });
    s.showCard = show;
  },
  upd(s, p) {
    const cnt = Math.floor(seg(p, 0.54, 0.64) * 16 + 1e-6);
    if (cnt > (s._c || 0) && !RM) nudge(4); s._c = cnt;
    TH(s, 'num', p >= 0.84, 6);
    const vis = p < 0.2 || p > 0.9; if (s._lv !== vis) { s._lv = vis; $('.shl', s.sec).style.opacity = vis ? 1 : 0.001; }
  },
  far(V, p) {
    const c = V.ctx, C = V.C, s = S13();
    // 시트를 한 장씩 떼어 화면을 덮으며 넘긴다
    if (p > 0.185 && p < 0.33) {
      const t = seg(p, 0.19, 0.3) * 25, i = Math.min(24, Math.floor(t)), fr = t - i, d = DATA.sheets[i];
      const k = V.k, w = s.w * k * 1.04, h = s.h * k * 1.04, cx = X(V, s.x + 12), cy = Y(V, s.y + 15.5) - (1 - sm(Math.min(1, fr * 2.2))) * h * 0.9 * (p < 0.3 ? 1 : 0);
      c.save(); c.translate(cx, cy); c.fillStyle = C.bg; c.fillRect(-w / 2, -h / 2, w, h); c.strokeStyle = C.ln; c.strokeRect(-w / 2, -h / 2, w, h); sheetFace(c, d, w, h, k * 1.04, C, 1); c.restore();
    }
    // 접사: 시트 귀퉁이의 발행일 활자와 잉크 번짐, 연필로 적은 열람일
    if (V.k > 60) {
      const u = V.k, fs = 1.15 * u, x = X(V, s.x + 2), y = Y(V, s.y + s.h - 4.6);
      c.save(); c.font = '400 ' + fs.toFixed(1) + 'px ' + MONO; c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
      const pt = patt(5, 's'); c.strokeStyle = pt; c.lineWidth = fs * 0.11; c.strokeText('발행 ' + SHEET[13].date, x, y);
      c.fillStyle = C.ln; c.fillText('발행 ' + SHEET[13].date, x, y);
      c.fillStyle = patt(3, 'm'); c.fillRect(0, y - fs, V.W, fs * 1.3);
      c.font = 'italic 300 ' + fs.toFixed(1) + 'px ' + SERIF; c.fillStyle = C.dim; c.fillText('열람 ' + DAY, x, y + 2.2 * u);
      c.restore();
    }
    // 스위치에 닿는 손
    if (p > 0.9) { const e = sm(seg(p, 0.92, 1)), hx = lerp(930, Lw.SW[0] - 7, e), hy = lerp(275, Lw.SW[1] + 6, e); c.beginPath(); for (let i = 0; i < 4; i++) { ln(V, hx - 26 + i * 3, hy + 30 + i * 4, hx - 4 + i * 1.5, hy + 4 + i * 2.2); } ln(V, hx - 26, hy + 30, hx - 40, hy + 52); ln(V, hx - 14, hy + 46, hx - 30, hy + 64); stroke(V, C.ln, 0.8, 1.3); }
  },
  mid(V, p, s) {
    const c = V.ctx, C = V.C, x0 = Lw.DS[0] - PWU / 2, y0 = Lw.DS[1] - PHU / 2, F = V.F;
    // 점검표
    c.beginPath(); box(V, x0, y0, PWU, PHU); fillc(V, C.bg, 1); c.beginPath(); box(V, x0, y0, PWU, PHU); stroke(V, C.ln, 0.7);
    txt(V, '점검표 · 컷 16줄 · 계산표 28줄', x0 + PWU * 0.08, y0 + PHU * 0.06, PWU * 0.034, { col: C.dim });
    const wc = seg(p, 0.54, 0.64) * 16, wk = seg(p, 0.64, 0.72) * 28;
    c.beginPath(); for (let i = 0; i < 44; i++) { const q = checkLine(i); ln(V, q[0], q[1], q[0] + q[2] * (0.55 + 0.4 * h2(i, 9)), q[1]); } stroke(V, C.ln, 0.45);
    c.beginPath();
    for (let i = 0; i < 44; i++) { const q = checkLine(i), on = i < 16 ? i < wc : i - 16 < wk; if (!on) continue; const ex = q[0] + q[2] + 1.2, s2 = PWU * 0.012; if (i < 16) { ln(V, ex, q[1] - s2, ex + s2, q[1]); ln(V, ex + s2, q[1], ex + s2 * 3, q[1] - s2 * 2.4); } else { c.moveTo(X(V, ex) + 1.5, Y(V, q[1])); c.arc(X(V, ex), Y(V, q[1]), Math.max(1, V.k * 0.35), 0, 6.3); } }
    stroke(V, C.dim, 1, 1.2);
    // 연필 선: 확인한 칸마다 한 가닥, 벽의 시트까지
    if (p > 0.72) { const Vf = F.V[2]; c.beginPath(); for (let k2 = 0; k2 < 28; k2++) { const e = seg(p, 0.72 + 0.12 * k2 / 28, 0.72 + 0.12 * (k2 + 1) / 28); if (e <= 0) break; const q = checkLine(16 + k2), sh = Lw.sheets[CELL_SHEET[k2] - 1], ax = X(V, q[0] + q[2] + 2), ay = Y(V, q[1]), bx = X(Vf, sh.x + sh.w / 2), by = Y(Vf, sh.y + sh.h); c.moveTo(ax, ay); c.lineTo(lerp(ax, bx, e), lerp(ay, by, e)); } stroke(V, C.dim, 0.75, 1); }
    // 원판 봉투, 연 문서 더미, 휴지통
    const ex = 108, ey = 512; c.beginPath(); box(V, ex, ey, 54, 30); ln(V, ex, ey, ex + 27, ey + 13); ln(V, ex + 54, ey, ex + 27, ey + 13); stroke(V, C.ln, 0.6);
    txt(V, DATA.meta.model, ex + 4, ey + 24, 4.6, { mono: 1 }); txt(V, '원판', ex + 4, ey - 2, 4, { col: C.dim });
    c.beginPath(); for (let i = 0; i < DATA.meta.prep.opened; i++) box(V, 286 - i * 0.12, 372 - i * 0.9, 38, 0.9); stroke(V, C.ln, 0.55);
    txt(V, '연 문서', 286, 380, 4, { col: C.dim });
    c.beginPath(); c.ellipse(X(V, 312), Y(V, 530), 13 * V.k, 9 * V.k, 0, 0, 6.3); for (let i = 0; i < DATA.meta.prep.discarded; i++) { const a = i * 0.785, bx = 312 + Math.cos(a) * 6.5, by = 530 + Math.sin(a) * 4.2; c.moveTo(X(V, bx + 2.4), Y(V, by)); for (let j = 1; j <= 5; j++) c.lineTo(X(V, bx + Math.cos(j * 1.26) * (1.5 + h2(i, j) * 1.4)), Y(V, by + Math.sin(j * 1.26) * (1.5 + h2(j, i) * 1.4))); } stroke(V, C.ln, 0.55);
    txt(V, '버린 문서', 300, 546, 4, { col: C.dim });
    // 벽에서 내려 펼친 시트
    if (ST.sheetOpen) { const k = V.k, w = 62 * k, h = 80 * k; c.save(); c.translate(X(V, Lw.DS[0] + 8), Y(V, Lw.DS[1] - 8)); c.rotate(-0.06); c.fillStyle = C.bg; c.fillRect(-w / 2, -h / 2, w, h); c.strokeStyle = C.ln; c.strokeRect(-w / 2, -h / 2, w, h); sheetFace(c, SHEET[ST.sheetOpen], w, h, k * 62 / 24, C, 1); c.restore(); }
  }
};
// ── -13:00 원판 장전
const SL = { pos: [[2, 8], [1, 8], [0, 5], [0, 6], [0, 7], [0, 8]] };
function slGeo() { const fw = PWU * 1.25 / 9, fh = fw * 0.72, eh = fw * 0.16, sh = fh + 2 * eh, w = 9 * fw, x0 = Lw.DS[0] - w / 2, yb = Lw.DS[1] + sh * 0.9; return { fw, fh, eh, sh, w, x0, y: [yb, yb - sh - 6, yb - 2 * sh - 12], pitch: 8 * fw / CALC.gapDays }; }
const slFs = (g, d) => Math.min(g.eh * 0.5, 0.74 * g.fw / (0.6 * d.name.length));
function slMacro(g) {   // 접사: 오늘 컷의 가장자리 글자 한 자와 구멍 하나가 화면 짧은 변의 절반을 넘는 자리
  const d = DATA.sleeve.find((q) => q.today) || DATA.sleeve[DATA.sleeve.length - 1], fs = slFs(g, d), x = g.x0 + 8 * g.fw, by = g.y[0] + g.sh;
  const z = Math.min(0.52 * Math.min(W, H) / (0.7 * fs * S1), 0.96 * W / ((0.055 * g.fw + 0.62 * fs) * S1), 0.92 * (H - STRIP) / (0.5 * g.eh * S1));
  return [x + g.fw * 0.05 + (g.fw * 0.055 + 0.6 * fs) / 2, by - g.eh * 0.58, z];
}
const DUST = (() => { const r = rng(77), a = []; for (let i = 0; i < 12; i++) a.push([0.12 + r() * 0.76, 0.14 + r() * 0.72]); return a; })();
SC.load = {
  keys: (L) => { const g = slGeo(), yt = g.y[0] + g.eh / 2, xt = g.x0 + 8 * g.fw, m = slMacro(g);
    return [[0, 215, 445, 3], [0.1, 215, 445, 3], [0.2, g.x0 + 12, yt + 4, 24], [0.42, xt - 8, yt + 4, 24], [0.5, m[0], m[1], m[2]], [0.56, m[0], m[1], m[2]], [0.75, xt + g.fw / 2, g.y[0] + g.sh / 2, 8], [0.82, xt + g.fw / 2, g.y[0] + g.sh / 2, 8], [1, 215, 400, 3]]; },
  numD: (p) => seg(p, 0.08, 0.7),
  dom(s) {
    const out = el('output', { 'aria-live': 'polite' }); const sync = () => { const d = DATA.sleeve[ST.cutIdx]; out.innerHTML = '창 안의 컷 · ' + d.name + ' · <span class="mono">' + d.date + '</span> ' + markHTML([['시트 대조', [d.s]]]); };
    slider(s.ctl, '띠', { min: 0, max: 5, step: 1, px: 220, get: () => ST.cutIdx, set: (v) => { ST.cutIdx = Math.round(v); addOnce(ST.cuts, ST.cutIdx); sync(); }, fmt: (v) => (v + 1) + ' / 6' });
    btn(s.ctl, '블로어', () => { ST.dust -= Math.floor(ST.dust / 3); }, { 'aria-label': '블로어로 먼지 불기' });
    s.ctl.appendChild(out); sync();
    s.sf.appendChild(el('div', { class: 'vh xt' }, '<table class="t-slv"><caption>슬리브의 이웃 컷</caption><thead><tr><th>이름</th><th>출시일</th><th>시트</th></tr></thead><tbody>' + DATA.sleeve.map((d) => '<tr><td>' + d.name + '</td><td class="n">' + d.date + '</td><td class="n">' + snb(d.s) + ' · 열람 ' + DAY + '</td></tr>').join('') + '</tbody></table>'));
    const g = () => slGeo();
    LB(s, 1, '구멍 하나 = 하루 · 구멍 <b class="mono">' + CALC.gapDays + '</b>개 <span class="mk">계산값 1번 − 4번</span>', (p) => (p > 0.14 && p < 0.46 ? [g().x0 + 2, g().y[0] - 5] : null));
    LB(s, 1, '빈 프레임 한 칸 = 한 달 · <b class="mono">' + CALC.gapMonths + '</b>칸 <span class="mk">계산값 1번 − 2번</span>', (p) => (p < 0.14 || (p > 0.6 && p < 0.9) ? [g().x0, g().y[0] + g().sh + 9] : null));
    LB(s, 1, '<span class="ex">30구멍 자</span>', (p) => (p > 0.14 && p < 0.46 ? [g().x0 + 2, g().y[0] + g().sh + 4] : null));
    LB(s, 1, '오늘의 띠 · 칸 <b class="mono">4</b>개 <span class="mk">「시트 대조」 ' + snb(3) + '</span>', (p) => (p < 0.12 ? [g().x0 + g().w * 0.55, g().y[0] + g().sh + 2] : null));
  },
  upd(s, p) { TH(s, 'lid', p >= 0.7, 6); },
  mid(V, p, s) {
    const c = V.ctx, C = V.C, g = slGeo(), F = V.F, lift = sm(seg(p, 0.84, 1)) * 45;
    if (!seen(V, g.x0 - 6, g.y[2] - 8, g.w + 12, 3 * g.sh + 40)) return;
    c.beginPath(); box(V, g.x0 - 5, g.y[2] - 6, g.w + 10, 3 * g.sh + 26); stroke(V, C.ln, 0.35);   // 반투명 슬리브
    const st = 1 + 0.12 * clamp(Math.abs(F.v || 0) / 3000) * (F.still ? 0 : 1);
    for (let row = 0; row < 3; row++) {
      const y = g.y[row];
      c.beginPath(); box(V, g.x0, y, g.w, g.sh); stroke(V, C.ln, 0.6);
      c.beginPath(); for (let i = 0; i < 9; i++) box(V, g.x0 + i * g.fw + g.fw * 0.06, y + g.eh, g.fw * 0.88, g.fh); stroke(V, C.ln, 0.3);
    }
    const gz = seg(V.k, 110, 240), gc = 18 / (slMacro(g)[2] * V.F.S1);
    DATA.sleeve.forEach((d, i) => {   // 컷과 아래 가장자리: 구멍 하나, 이름, 출시일과 시트 번호
      const q = SL.pos[i], x = g.x0 + q[1] * g.fw, y = g.y[q[0]], by = y + g.sh;
      if (!seen(V, x, y, g.fw, g.sh)) return;
      toneCells(V, x + g.fw * 0.06, y + g.eh, g.fw * 0.88, g.fh, d.today ? 0.5 : 0.3, gc, 's', 9);
      if (gz > 0) { c.globalAlpha = gz; toneCells(V, x, by - g.eh, g.fw, g.eh, 0.2, gc, 's', 9); c.globalAlpha = 1; }   // 접사에서 보이는 원판의 입자: 이미 현상이 끝나 있다
      c.beginPath(); box(V, x + g.fw * 0.05, by - g.eh * 0.83, g.fw * 0.035, g.eh * 0.5); fillc(V, C.bg, 1); stroke(V, C.ln, 0.9, clamp(V.k * 0.012, 1, 3));
      txt(V, d.name, x + g.fw * 0.105, by - g.eh * 0.46, slFs(g, d), { mono: 1, min: 4.5, max: 4000, w: 500, halo: gz > 0 ? C.bg : null });
      txt(V, d.date + ' · 시트 ' + pad2(d.s), x + g.fw * 0.105, by - g.eh * 0.1, Math.min(g.eh * 0.3, 0.74 * g.fw / 13.5), { mono: 1, col: C.dim, min: 4.5, max: 4000, halo: gz > 0 ? C.bg : null });
    });
    // 구멍 줄: 앞선 띠의 끝에서 오늘의 컷까지, 구멍 하나가 하루
    const n = Math.floor(seg(p, 0.05, 0.68) * CALC.gapDays + 1e-6), y = g.y[0] + g.eh * 0.22, hw = g.pitch * 0.55, hh = g.eh * 0.5, mx = V.cx;
    c.beginPath(); for (let i = 0; i < n; i++) { const hx = g.x0 + (i + 0.2) * g.pitch; box(V, mx + (hx - mx) * st, y, hw, hh); } stroke(V, C.ln, 0.9);
    c.beginPath(); for (let i = 0; i < 30; i++) { const hx = g.x0 + (i + 0.2) * g.pitch; ln(V, hx, g.y[0] + g.sh + 1.2, hx, g.y[0] + g.sh + (i % 10 === 0 ? 3.4 : 2.2)); } ln(V, g.x0, g.y[0] + g.sh + 1.2, g.x0 + 30 * g.pitch, g.y[0] + g.sh + 1.2); stroke(V, C.dim, 0.9);
    // 먼지
    const tx = g.x0 + 8 * g.fw + g.fw * 0.06, ty = g.y[0] + g.eh; c.beginPath();
    for (let i = 0; i < ST.dust; i++) { const d = DUST[i], dx = X(V, tx + d[0] * g.fw * 0.88), dy = Y(V, ty + d[1] * g.fh), r = Math.max(1, V.k * 0.09); c.moveTo(dx + r, dy); c.arc(dx, dy, r, 0, 6.3); }
    fillc(V, C.bg, 1); stroke(V, C.ln, 1);
    void lift;
  },
  near(V, p, s) {
    // 캐리어 창과 덮개
    const c = V.ctx, C = V.C, g = slGeo(), q = SL.pos[ST.cutIdx], lid = TH(s, 'lid', p >= 0.7), lift = sm(seg(p, 0.84, 1));
    const x = g.x0 + q[1] * g.fw - 1.5, y = lerp(g.y[q[0]] - 2.5, headY(1) + 2, lift), w = g.fw + 3, h = g.sh + 5;
    if (!seen(V, x - 4, y - 4, w + 8, h + 8)) return;
    c.beginPath(); box(V, x, y, w, h); stroke(V, C.ln, 0.95, 2);
    if (p > 0.6) { c.beginPath(); box(V, x - 1.5, y - 1.5 - (1 - lid) * (h + 6), w + 3, h + 3); stroke(V, C.ln, 0.8, 1.4); }
  }
};
// ── -10:00 암실 문 닫음
const ARC = { cx: 0, cy: 600, R: 86 };
const arcPt = (deg, r) => [ARC.cx + (r || ARC.R) * Math.cos(deg * Math.PI / 180), ARC.cy - (r || ARC.R) * Math.sin(deg * Math.PI / 180)];
SC.door = {
  mac: [0.36, 0.56],   // 걸쇠와 문틈
  keys: () => [[0, 500, 320, 1], [0.08, 500, 320, 1], [0.16, 52, 566, 4.5], MOB ? [0.3, 52, 580, 5.4] : [0.3, 190, 420, 1.74], [0.38, 1.2, 320, 24], [0.42, 1.2, 320, 24], [0.54, 1.2, 380, 24], [0.6, 500, 320, 1], [0.66, 500, 320, 1], [0.78, 330, 430, 1.6], [0.88, 862, 190, 2.3], [1, 540, 445, 1.75]],
  numD: (p) => sm(seg(p, 0.08, 0.16 + 0.14 * (90 * CALC.sinceDays / CALC.spanDays) / 60)),
  dom(s) {
    const mk = 90 * CALC.sinceDays / CALC.spanDays;
    // 라벨은 호 위의 닻에서 화면 픽셀만큼 비켜 놓는다(배율이 낮아도 서로 겹치지 않게)
    const at = (w, dx, dy) => (p, F) => (p > 0.06 && p < 0.34 ? [X(F.V[1], w[0]) + dx, Y(F.V[1], w[1]) + dy, 1] : null);
    LB(s, 1, '1번 · 출시일 <b class="mono">' + N.release + '</b>', at(arcPt(0), 6, 8));
    LB(s, 1, '조사일 <b class="mono">' + DAY + '</b> · <b class="mono">' + CALC.sinceDays + '</b>일 <span class="mk">계산값</span>', at(arcPt(mk, ARC.R + 4), 8, -24));
    LB(s, 1, '그 너머 <span class="mk">「미상」</span>', at(arcPt(52, ARC.R * 0.66), -10, -8));
    LB(s, 1, '3번 · <b class="mono">' + N.floorDay + '</b> 전에는 퇴역 없음 <span class="mk">「시트 대조」 ' + snb(4) + '</span>', at(arcPt(90), 8, -30));
    LB(s, 1, '<span class="ex">열흘 부채꼴</span>', at([arcPt(0, ARC.R * 0.45)[0], arcPt(0)[1] + 14], 0, 30));
  },
  upd(s, p) { TH(s, 'latch', p >= 0.36, 8); TH(s, 'sw', p >= 0.56, 6); TH(s, 'num', p >= 0.16 + 0.14 * (90 * CALC.sinceDays / CALC.spanDays) / 60, 5); },
  far(V, p) {
    const c = V.ctx, C = V.C;
    // 문틈으로 새는 한 줄의 빛, 그 위로 내려오는 암막
    if (p > 0.34 && p < 0.6 && C.m === 0) { const cur = 72 + 488 * seg(p, 0.42, 0.54); if (cur < 559) { c.beginPath(); ln(V, 0.55, cur, 0.55, 560); stroke(V, PAL.s, 0.95, Math.max(1.5, V.k * 0.12)); } }
    if (p > 0.42) { const cur = 72 + 488 * seg(p, 0.42, 0.54); c.beginPath(); for (let i = 0; i < 4; i++) ln(V, 0.2 + i * 1.5, 72, 0.2 + i * 1.5, cur); ln(V, 0, cur, 6, cur); stroke(V, C.dim, 0.55 * Math.max(C.a, 0.4)); }
    if (V.k > 12) { const t = TH(BY.door, 'latch', p >= 0.36); c.beginPath(); box(V, 0.9, 318.6, 2.4, 2.8); box(V, lerp(3.4, 0.2, clamp(t)), 319.4, 2.4, 1.2); stroke(V, C.ln, 1, 1.5); }
  },
  mid(V, p) {
    const c = V.ctx, C = V.C, ang = doorAngle(V.G), mk = 90 * CALC.sinceDays / CALC.spanDays;
    if (!seen(V, -4, 505, 100, 100) || C.m !== 0) return;
    // 바닥의 연필 호: 0° = 1번(출시일), 90° = 3번. 빗금은 조사일 표시에서 멈춘다.
    c.beginPath(); c.arc(X(V, ARC.cx), Y(V, ARC.cy), ARC.R * V.k, -Math.PI / 2, 0); stroke(V, C.dim, 0.9);
    c.beginPath(); for (let d = 0; d <= CALC.sinceDays; d++) { const a = d * 90 / CALC.spanDays, A = arcPt(a, ARC.R), B = arcPt(a, ARC.R + (d % 10 === 0 ? 3 : 1.4)); ln(V, A[0], A[1], B[0], B[1]); } stroke(V, C.dim, 0.9);
    c.beginPath(); { const A = arcPt(90, ARC.R), B = arcPt(90, ARC.R + 3); ln(V, A[0], A[1], B[0], B[1]); } stroke(V, C.dim, 0.9);
    const sw = Math.min(ang, mk);
    if (sw > 0.05) { c.save(); c.beginPath(); c.moveTo(X(V, ARC.cx), Y(V, ARC.cy)); c.arc(X(V, ARC.cx), Y(V, ARC.cy), ARC.R * V.k, 0, -sw * Math.PI / 180, true); c.closePath(); c.clip(); c.beginPath(); for (let t = -100; t < 100; t += 1.6) ln(V, t, 610, t + 40, 560); stroke(V, C.ln, 0.8); c.restore(); }
    // 열흘 부채꼴(견줌자)
    c.beginPath(); c.moveTo(X(V, ARC.cx), Y(V, ARC.cy + 14)); c.lineTo(X(V, ARC.cx + ARC.R), Y(V, ARC.cy + 14)); c.arc(X(V, ARC.cx), Y(V, ARC.cy + 14), ARC.R * V.k, 0, -900 / CALC.spanDays * Math.PI / 180, true); c.closePath(); c.setLineDash([2, 2]); stroke(V, C.dim, 0.8); c.setLineDash([]);
    // 문짝의 평면 위치
    const e = arcPt(ang); c.beginPath(); ln(V, ARC.cx, ARC.cy, e[0], e[1]); stroke(V, C.ln, 1, 2.2);
  }
};
// ── -09:30 밀착 인화지 고정
SC.stripfix = {
  keys: (L) => [[0, 'prev'], [0.28, 500, 36, L.fit(330)], [1, 500, 36, L.fit(330)]],
  numD: (p) => (p >= 0.93 ? 1 : 0.9 * seg(p, 0.06, 0.9)),
  mid(V, p, s) {
    const c = V.ctx, C = V.C, e = seg(p, 0.06, 0.9), n = 12, w = 22, x0 = 368, y = 26;
    if (!V.F.still) {   // 주 수치: 띠 뒤에 선다. 윤곽은 처음부터 있고, 낱칸은 칸이 들어온 만큼 차다가 집게가 물릴 때 제 농도에 선다
      const N = s.r.num, hu = Math.min(0.5 * Lw.win.h, 0.3 * Lw.win.w) * 330 / Lw.win.w, px = hu * V.k, lv = Math.round(32 * clamp(SC.stripfix.numD(p)));
      c.textBaseline = 'middle'; c.textAlign = 'left'; c.font = '500 ' + px.toFixed(1) + 'px ' + MONO; const dw = c.measureText(N.v).width;
      c.font = '300 ' + (px / 2).toFixed(1) + 'px ' + SERIF; const uw = c.measureText(N.u).width, gx = X(V, 500) - (dw + px * 0.08 + uw) / 2, gy = Y(V, y + 7.5);
      c.strokeStyle = PAL.d; c.lineWidth = 1; c.strokeText(N.u, gx + dw + px * 0.08, gy + px * 0.2);
      c.font = '500 ' + px.toFixed(1) + 'px ' + MONO; c.strokeText(N.v, gx, gy);
      if (lv) { const pt = dithPat(lv); if (pt.setTransform) pt.setTransform(new DOMMatrix([1, 0, 0, 1, Math.round(gx), Math.round(gy)])); c.fillStyle = pt; c.fillText(N.v, gx, gy); }
      c.font = '400 12px ' + MONO; c.fillStyle = PAL.d; c.textBaseline = 'alphabetic'; c.fillText(N.l, gx, gy + px * 0.62 + 12);
    }
    c.beginPath(); for (let i = 0; i < n; i++) { const x = x0 + i * w - (1 - e) * (n * w + 30); if (x < 340) continue; box(V, x, y, w - 2, 15); } stroke(V, PAL.s, 0.85);
    for (let i = 0; i < n; i++) { const x = x0 + i * w - (1 - e) * (n * w + 30); if (x < 340) continue; if (FR.seen[i + 1]) tone(V, x + 1.5, y + 1.5, w - 5, 12, 0.45, 's'); txt(V, pad2(i + 1), x + 1, y + 21, 4.4, { mono: 1, col: PAL.d }); }
    const b = TH(BY.stripfix, 'clip', p >= 0.93);
    c.beginPath(); box(V, 338, y - 4 + (1 - b) * -3, 12, 23); ln(V, 344, y - 12, 344, y - 4); stroke(V, PAL.s, 1, 2);
    if (e < 0.98) { c.beginPath(); c.arc(X(V, 330), Y(V, y + 8), 9 * V.k * (1 - e) + 1, 0, 6.3); stroke(V, PAL.s, 0.7); }
  }
};
