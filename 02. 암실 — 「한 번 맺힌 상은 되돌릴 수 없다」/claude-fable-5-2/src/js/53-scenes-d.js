// 장면: 03:00 시험 띠 · 03:15 대조 시험 띠 · 03:28 전환 · 03:30 정지 → 정착
ST.stepSel = -1;
function toneCells(V, x, y, w, h, d, cell, col, minCp) {   // 세계에 붙은 낱칸으로 농도를 찍는다(인화지 면 이상의 배율)
  const cp = cell * V.k; if (cp < (minCp || 4)) { tone(V, x, y, w, h, d, col || (V.C.m === 1 ? 's' : 'k')); return; }
  const c = V.ctx, dark = col ? col === 's' && V.C.m === 1 : V.C.m === 1, q = cp * (dark ? 0.45 : 0.8), i0 = Math.max(0, Math.floor((V.cx - V.ox / V.k - x) / cell)), i1 = Math.min(Math.ceil(w / cell), Math.ceil((V.cx + (V.W - V.ox) / V.k - x) / cell)), j0 = Math.max(0, Math.floor((V.cy - V.oy / V.k - y) / cell)), j1 = Math.min(Math.ceil(h / cell), Math.ceil((V.cy + (V.H - V.oy) / V.k - y) / cell));
  const bx = Math.round(x / cell), by = Math.round(y / cell); c.beginPath();
  for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) { if (TT[(((j + by) & 127) << 7) + ((i + bx) & 127)] >= d) continue; const sx = X(V, x + i * cell), sy = Y(V, y + j * cell); if (cp < 15) c.rect(sx + (cp - q) / 2, sy + (cp - q) / 2, q, q); else grains(c, sx, sy, cp, i + bx, j + by, 1); }
  c.fillStyle = col ? PAL[col] : dark ? PAL.s : PAL.k; c.fill();
}
const TSD = [[0.18, 0], [0.4, 0], [0.62, 0.04], [0.84, 0.2], [1, 0.55]];   // 단마다 글자 농도와 바탕 농도 (설명용)
const TSS = [[0.06, 0.16], [0.22, 0.32], [0.38, 0.48], [0.56, 0.68], [0.74, 0.88]];   // 가림판은 한 단씩 물러난다: p=0.5 에 세 단, p=1 에 다섯 단
const tsRev = (p) => { let r = 0; for (const q of TSS) r += sm(seg(p, q[0], q[1])); return r; };
let TSP = null;
const tsSet = () => { if (TSP == null) { const r = Math.min(5, DATA.test.curves[0].v / 20); let a = 0, b = 1; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (tsRev(m) < r) a = m; else b = m; } TSP = b; } return TSP; };   // 가림판이 첫 특성 띠의 감광 끝을 지나는 p
SC.test = {
  keys: (L) => { const u = Math.max(200, 160 * L.win.w / L.win.h), x = L.TS[0] + 10, y = L.TS[1] + 3, y0 = L.TS[1] - 13, cu = clamp(u / 1.27, 158, 176), xc = L.TS[0] + (cu - 158) / 2, zc = L.fit(cu);   // 다가가도 다섯 단과 물음·답이 잘리지 않는다
    return [[0, 'prev'], [0.06, x, y, L.fit(u)], [0.16, xc, y0 - 16, zc], [0.5, xc, y0 - 16, zc], [0.57, xc, y0 + 50, zc], [0.9, xc, y0 + 50, zc], [1, x, y, L.fit(u)]]; },
  camFix(c) {   // 먼저 띠와 답, 다음에 특성 띠. 정지 그림은 판 전체를 본다
    if (STILL) { c[0] = Lw.TS[0] + 10; c[1] = Lw.TS[1] + 3; c[2] = Lw.fit(Math.max(200, 160 * Lw.win.w / Lw.win.h)); } return c; },
  numD: (p) => clamp(tsRev(p) * 20 / DATA.test.curves[0].v),
  dom(s) {
    const T = DATA.test, dv = divergeAt(), b = s.body;
    b.innerHTML = '<h3>시험 띠의 물음</h3><p>「' + esc(T.q) + '」</p><div class="pk"><div class="steps" role="group" aria-label="시험 띠의 단 다섯"></div><p class="ex">노광 2 · 4 · 8 · 16 · 32초</p>' +
      '<div class="anss" aria-live="polite">' +
      T.a.map((a, i) => { const A = Array.from(a); return '<p class="ans" hidden data-i="' + i + '"><span class="ln"><span class="cm">' + esc(A.slice(0, dv).join('')) + '</span><span class="dv">' + esc(A.slice(dv).join('')) + '</span></span> <span class="mk">' + T.sec[i] + '초 단' + (i === T.worst ? ' · 가장 덜 미더운 단 「자기 평가」' : '') + '</span></p>'; }).join('') + '</div></div>' +
      '<p class="trunk" hidden><span class="cm">' + esc(Array.from(T.a[0]).slice(0, dv).join('')) + '</span><span class="mk"> 여기까지는 다섯 단이 같다 · ' + (dv + 1) + '번째 글자에서 갈라진다</span></p>' +
      '<p class="pmn">' + esc(T.note) + '</p>';
    s.fc.insertBefore(el('div', { class: 'cvs' }, '<h3>특성 곡선</h3>' +
      T.curves.map((c) => '<div class="cv k-s"><b>' + esc(c.name) + '</b> <span class="v mono">' + c.v.toFixed(1) + '</span>% <span class="mk">「시트 대조」 ' + snb(c.s) + ' · 열람 ' + DAY + '</span><br><span class="tm">' + esc(c.cond) + ' · ' + esc(c.who) + ' · 발표 ' + esc(c.date) + '</span></div>').join('')), $('.band', s.fc) || s.ctl);
    const host = $('.steps', b), anss = $('.anss', b), tr = $('.trunk', b);
    const show = () => {
      $$('button', host).forEach((q, i) => q.setAttribute('aria-pressed', ST.stepSel === i ? 'true' : 'false'));
      $$('.ans', anss).forEach((q, i) => { q.hidden = ST.steps.indexOf(i) < 0; q.classList.toggle('sel', ST.stepSel === i); q.classList.toggle('old', ST.stepSel !== i && ST.steps.length < 5); });
      anss.classList.toggle('all', ST.steps.length === 5); tr.hidden = ST.steps.length < 5;
    };
    const pick = (i) => { if (ST.stepSel === i) ST.stepSel = -1; else { addOnce(ST.steps, i); ST.stepSel = i; } show(); };   // 같은 단을 다시 누르면 내려놓는다
    T.sec.forEach((sec, i) => btn(host, sec + '초', () => pick(i), { 'aria-pressed': 'false', 'aria-label': sec + '초 단의 답 보기' }));
    stageHand(s, { tap: (h) => { const i = Math.floor((h.wx - (Lw.TS[0] - 75)) / 30); if (i >= 0 && i < 5 && Math.abs(h.wy - Lw.TS[1]) < 16) pick(i); } });
    s.show = show; show();
  },
  rm(s) { ST.steps = [0, 1, 2, 3, 4]; ST.stepSel = 4; s.show(); },
  upd(s, p) { TH(s, 'num', p >= tsSet(), 4); },
  near(V, p) {   // 시험 띠는 눈앞에 든 판 위에 놓인다(근경). 판이 뒤의 트레이를 가린다.
    const c = V.ctx, C = V.C, T = DATA.test, x0 = Lw.TS[0] - 75, y0 = Lw.TS[1] - 13, rv = V.F.still && p >= 1 ? 5 : tsRev(p);
    if (!seen(V, x0 - 34, y0 - 84, 238, 200)) return;
    c.beginPath(); box(V, x0 - 34, y0 - 84, 238, 200); fillc(V, C.bg, 1); if (C.m === 1) { c.fillStyle = safeGrad(c, V.F, 0.9 * (V.F.lt ? V.F.lt.safe : 1)); c.fill(); } stroke(V, C.dim, 0.6);
    const ts = Math.max(2.7, 6.7 / V.k);
    for (let i = 0; i < 5; i++) { tone(V, x0 + i * 30, y0, 30, 26, 0.12 + 0.2 * i, 's'); txt(V, T.sec[i] + '초', x0 + i * 30 + 1.5, y0 + 31, 3.4, { mono: 1, col: C.dim }); }
    c.beginPath(); for (let i = 0; i <= 5; i++) ln(V, x0 + i * 30, y0, x0 + i * 30, y0 + 26); box(V, x0, y0, 150, 26); stroke(V, C.dim, 0.7);
    if (rv < 5) { c.beginPath(); box(V, x0 + rv * 30, y0 - 3, 150 - rv * 30 + 6, 32); fillc(V, C.bg, 1); c.beginPath(); box(V, x0 + rv * 30, y0 - 3, 150 - rv * 30 + 6, 32); stroke(V, C.ln, 0.6); txt(V, '가림판', x0 + rv * 30 + 3, y0 + 15, 3.4, { col: C.dim }); }
    txt(V, '「' + T.q + '」', x0, y0 - 57, 4.4, { col: C.ln, min: 6 });   // 띠 위에 인쇄된 물음
    txt(V, T.note, x0 + 150, y0 + 37, ts * 0.9, { col: C.dim, al: 'right', min: 6.4 });
    const i = ST.stepSel;
    if (i < 0) { c.beginPath(); c.setLineDash([3, 3]); box(V, x0, y0 - 52, 150, 40); stroke(V, C.dim, 0.5); c.setLineDash([]); txt(V, '단을 고르면 그 노광으로 찍힌 답이 여기 맺힌다', x0 + 6, y0 - 30, 3.6, { col: C.dim, min: 6 }); }
    if (i >= 0) {   // 고른 단을 크게: 그 노광으로 찍힌 답
      const by = y0 - 52, D = TSD[i]; tone(V, x0, by, 150, 40, D[1], 's'); c.beginPath(); box(V, x0, by, 150, 40); ln(V, x0 + i * 30 + 15, y0, x0 + i * 30 + 15, by + 40); stroke(V, C.dim, 0.7);
      const A = T.a[i], fs = Math.min(5.2, 138 / Array.from(A).length); txt(V, A, x0 + 6, by + 24, fs, { col: pat(V, D[0], 's', true), w: 500, min: 4 });
      txt(V, T.sec[i] + '초 단', x0 + 2, by - 2.5, 3.4, { mono: 1, col: C.dim });
    }
    // 특성 띠: 위 넷은 제조사 발표, 아래 둘은 제3자 측정. 길이 0 에서 만점까지.
    const cy = y0 + 40, edge = rv * 30;   // 감광 길이는 가림판이 물러난 데까지만 드러난다
    if (rv < 5) { c.beginPath(); c.setLineDash([3, 3]); ln(V, x0 + edge, y0 + 29, x0 + edge, cy + 6 * 6.4 + 3); stroke(V, C.ln, 0.6); c.setLineDash([]); }
    T.curves.forEach((q, k) => { const y = cy + k * 6.4 + (k > 3 ? 3 : 0); tone(V, x0, y, Math.min(150 * q.v / 100, edge), 2.2, 0.9, 's'); c.beginPath(); box(V, x0, y, 150, 2.2); ln(V, x0, y - 0.8, x0, y + 3); ln(V, x0 + 150, y - 0.8, x0 + 150, y + 3); stroke(V, C.dim, 0.6);
      txt(V, q.name + ' ' + q.v.toFixed(1) + '%', x0 + 1, y - 0.9, ts, { col: C.ln, min: 6.4 }); });
    txt(V, '제조사 발표', x0 + 152, cy + 2.2, ts, { col: C.dim, min: 6.4 }); txt(V, '제3자 측정', x0 + 152, cy + 4 * 6.4 + 5.2, ts, { col: C.dim, min: 6.4 });
    const ry = cy + 6 * 6.4 + 5; c.beginPath(); ln(V, x0, ry, x0 + 15, ry); ln(V, x0, ry - 1, x0, ry + 1); ln(V, x0 + 15, ry - 1, x0 + 15, ry + 1); stroke(V, C.ln, 0.8); txt(V, '10%', x0 + 17, ry + 1, ts, { mono: 1, col: C.dim, min: 6.4 });
  }
};
// ── 03:15 대조 시험 띠
const CW = 4.4, CN = DATA.compare.length;
const cmpX = (i) => Lw.CS[0] - CN * CW / 2 + i * CW;
SC.compare = {
  mac: [0.72, 0.82],   // 가장 어긋난 단의 이음매
  keys: (L) => { const C = L.CS, x0 = cmpX(0), xm = cmpX(CMP.maxI) + CW / 2, zf = clamp(0.92 * W / ((CN * CW + 30) * S1), 4.6, 13);
    return [[0, 560, 400, 3], [0.25, C[0] - 6, C[1] + 5, zf], [0.34, x0 + 6, C[1], 24], [0.46, xm - 5, C[1], 24], [0.54, xm + 5, C[1], 24], [0.64, x0 + CN * CW - 6, C[1], 24], [0.74, xm, C[1], 130], [0.8, xm, C[1], 130], [1, 560, 400, 3]]; },
  numD: (p) => sm(seg(p, 0.25, 0.74)),
  dom(s) {
    const card = el('div', { class: 'card up', hidden: '', 'aria-live': 'polite' }); s.sf.appendChild(card);
    const show = () => {
      const i = ST.cmpSel; bb.setAttribute('aria-pressed', ST.butted ? 'true' : 'false'); if (i < 0) { card.hidden = true; return; }
      const q = DATA.compare[i]; card.hidden = false;
      card.innerHTML = '<h3>' + esc(q.it) + '</h3><p>암기 조건 · <span class="mono">' + esc(q.m) + '</span> <span class="mk">「암기」</span></p><p>시트 조건 · <span class="mono">' + esc(q.v) + '</span> <span class="mk">「시트 대조」 ' + snb(q.s) + ' · 열람 ' + DAY + '</span></p>' +
        '<p class="mono" style="font-size:12px">d = ' + CMP.d[i].toFixed(2) + (q.num ? ' · |암기 − 시트| ÷ 시트 = ' + CMP.diff[i].toFixed(2) : '') + '</p><p>' + (CMP.d[i] > 0 ? '시트 쪽을 따른다. ' + esc(q.why || '') : '어긋남이 없다.') + '</p>';
    };
    const bb = btn(s.ctl, '위 띠를 아래에 맞대기', () => { ST.butted = !ST.butted; show(); }, { 'aria-pressed': 'false' });
    s.sl = slider(s.ctl, '단', { min: 0, max: CN - 1, step: 1, px: 300, get: () => Math.max(0, ST.cmpSel), set: (v) => { ST.cmpSel = Math.round(v); show(); }, fmt: (v) => DATA.compare[v].it, enter: () => { ST.butted = true; show(); } });
    stageHand(s, { tap: (h) => { const i = Math.floor((h.wx - cmpX(0)) / CW); if (i < 0 || i >= CN || Math.abs(h.wy - Lw.CS[1]) > 26) { ST.cmpSel = -1; show(); return; } if (!ST.butted && h.wy < Lw.CS[1] - 4) ST.butted = true; else ST.cmpSel = i; show(); s.sl.sync(); } });
    s.show = show;
    const big = (F) => F.V[1].z > 4.5 && F.V[1].z < 40;
    LB(s, 1, '암기 조건', (p, F) => (big(F) ? [cmpX(0) - 13, Lw.CS[1] - 17] : null)); LB(s, 1, '시트 조건', (p, F) => (big(F) ? [cmpX(0) - 13, Lw.CS[1] + 2] : null));
    LB(s, 1, '가장 큰 어긋남 <b>' + CMP.max.toFixed(2) + '</b> · ' + esc(DATA.compare[CMP.maxI].it) + ' <span class="mk">계산값 = |' + DATA.compare[CMP.maxI].m + ' − ' + DATA.compare[CMP.maxI].v + '| ÷ ' + DATA.compare[CMP.maxI].v + ' · ' + snb(DATA.compare[CMP.maxI].s) + '</span>', (p, F) => (big(F) && p > 0.3 ? [cmpX(CMP.maxI) + CW + 1, Lw.CS[1] - 40] : null));
    LB(s, 1, esc(DATA.compareNote), (p) => (p > 0.9 ? [cmpX(0), Lw.CS[1] + 30] : null), 'pm');
  },
  rm(s) { ST.butted = true; s.show(); },
  upd(s, p) { TH(s, 'butt', ST.butted, 4); TH(s, 'num', p >= 0.74, 5); },
  mid(V, p, s) {
    const c = V.ctx, C = V.C, cy = Lw.CS[1], x0 = cmpX(0), bt = V.F.still ? (ST.butted ? 1 : 0) : TH(s, 'butt', ST.butted), yt = cy - 9 - 12 * (1 - bt), g = sm(seg(p, 0.2, 0.6));
    if (!seen(V, x0 - 12, cy - 50, CN * CW + 24, 110)) return;
    for (let i = 0; i < CN; i++) { toneCells(V, x0 + i * CW + 0.15, yt, CW - 0.3, 9, 1 - 0.8 * CMP.d[i], 0.22); toneCells(V, x0 + i * CW + 0.15, cy, CW - 0.3, 9, 1, 0.22); }
    c.beginPath(); for (let i = 0; i <= CN; i++) { ln(V, x0 + i * CW, yt, x0 + i * CW, yt + 9); ln(V, x0 + i * CW, cy, x0 + i * CW, cy + 9); } box(V, x0, yt, CN * CW, 9); box(V, x0, cy, CN * CW, 9); stroke(V, C.dim, 0.6);
    // 계단: 단마다 어긋난 만큼 솟는다. 눈금 0 과 1.0.
    c.beginPath(); for (let i = 0; i < CN; i++) if (CMP.diff[i] > 0) box(V, x0 + i * CW + 1.1, yt - 1 - CMP.diff[i] * 6 * g, CW - 2.2, CMP.diff[i] * 6 * g); stroke(V, C.ln, 0.9, 1.3);
    c.beginPath(); ln(V, x0 - 2.5, yt - 1, x0 - 2.5, yt - 20); ln(V, x0 - 4, yt - 1, x0 - 1, yt - 1); ln(V, x0 - 4, yt - 7, x0 - 1, yt - 7); stroke(V, C.dim, 0.8);
    txt(V, '0', x0 - 7, yt - 0.3, 2, { mono: 1, col: C.dim }); txt(V, '1.0', x0 - 10, yt - 6.3, 2, { mono: 1, col: C.dim });
    if (bt > 0.5) { c.beginPath(); for (let i = 0; i < CN; i++) if (CMP.d[i] > 0) ln(V, x0 + i * CW, cy, x0 + (i + 1) * CW, cy); stroke(V, C.ln, 1, 2.2); }
    for (let i = 0; i < CN; i++) { txt(V, CMP.d[i].toFixed(2), x0 + i * CW + 0.5, cy + 11.6, 1.35, { mono: 1, col: CMP.d[i] > 0 ? C.ln : C.dim, min: 6 });
      if (V.k * 1.35 >= 6.5 && V.k < 60) { c.save(); c.translate(X(V, x0 + i * CW + 1.2), Y(V, cy + 13.6)); c.rotate(1.05); c.font = '300 ' + Math.min(13, 1.5 * V.k).toFixed(1) + 'px ' + SERIF; c.fillStyle = C.dim; c.fillText(DATA.compare[i].it, 0, 0); c.restore(); } }
    if (ST.cmpSel >= 0) { c.beginPath(); box(V, x0 + ST.cmpSel * CW, yt - 0.6, CW, cy + 9.6 - yt + 0.6); stroke(V, C.ln, 1, 2); }
    if (!ST.butted && p > 0.02 && p < 0.9) { c.beginPath(); ln(V, x0 + CN * CW + 3, yt + 2, x0 + CN * CW + 3, cy - 2); ln(V, x0 + CN * CW + 1.6, cy - 4, x0 + CN * CW + 3, cy - 2); ln(V, x0 + CN * CW + 4.4, cy - 4, x0 + CN * CW + 3, cy - 2); stroke(V, C.dim, 0.9); }
  }
};
// ── 03:28 전환: 정지액으로
function stackGeo() { const x = Lw.FIX[0] + PWU / 2 + 15, y = Lw.FIX[1] + PHU / 2 + 6; return { x, y, w: 13, bt: 0.3 }; }
function pieceAt(i, t) {   // 대조 띠의 단 조각이 정지액을 지나 인화지 더미의 밑장이 된다
  const g = stackGeo(), P0 = [cmpX(i) + CW / 2, Lw.CS[1]], P1 = [Lw.STOP[0], Lw.STOP[1] + 10], P2 = [g.x + g.w / 2, g.y - i * 0.03], e = sm(t), u = 1 - e;
  return [u * u * P0[0] + 2 * u * e * P1[0] + e * e * P2[0], u * u * P0[1] + 2 * u * e * P1[1] + e * e * P2[1], e];
}
SC.t2 = {
  keys: (L) => [[0, 560, 400, 3], [0.25, L.DEV[0], L.DEV[1] - 10, 24], [0.5, 515, 445, 8], [0.75, L.STOP[0], L.STOP[1], 8], [1, L.STOP[0], L.STOP[1], 8]],
  mid(V, p) {
    if (p <= 0) return; const c = V.ctx, C = V.C, F = V.F, st = paperState(V.G);
    // 흘러내리는 현상액 막: 빨리 넘기면 방울이 길어진다
    if (p < 0.55) { const stretch = 1 + (F.still ? 0 : 1.6 * clamp(Math.abs(F.v) / 2500)), run = seg(p, 0.03, 0.5); c.beginPath();
      for (let i = 0; i < 11; i++) { const x = st.x - PWU / 2 + PWU * (0.05 + 0.09 * i + 0.03 * h2(i, 5)), y = st.y - PHU / 2 + PHU * clamp(run * (0.7 + 0.6 * h2(i, 9))), L = (5 + 9 * h2(i, 3)) * stretch; ln(V, x, y - L, x, y); c.moveTo(X(V, x) + 0.9 * V.k, Y(V, y)); c.arc(X(V, x), Y(V, y), 0.9 * V.k, 0, 6.3); }
      stroke(V, PAL.s, 0.5); }
    c.beginPath();
    for (let i = 0; i < CN; i++) { const q = pieceAt(i, seg(p, 0.15 + 0.5 * i / CN, 0.45 + 0.5 * i / CN)), w = lerp(CW - 0.4, 13, q[2]), h = lerp(18, 0.3, q[2]); box(V, q[0] - w / 2, q[1] - h / 2, w, h); }
    stroke(V, C.ln, 0.75);
    // 정지액 수면: 왼쪽에서 오른쪽으로 덮는다
    const a = seg(p, 0.55, 0.85); if (a > 0) { const xf = lerp(-10, F.W + 10, a), tr = trayRect(Lw.STOP); liquid(V, [tr[0] + 3, tr[1] + 3, tr[2] - 6, tr[3] - 6], (cc) => cc.rect(0, 0, xf, F.H), 0.2, 0.12 * (1 - seg(p, 0.75, 1)));
      if (a < 1) { const sr = scr(V, tr); c.beginPath(); c.moveTo(xf, Math.max(0, sr[1])); c.lineTo(xf, Math.min(F.H, sr[1] + sr[3])); c.strokeStyle = PAL.s; c.globalAlpha = 0.85; c.lineWidth = 1.5; c.stroke(); c.globalAlpha = 1; } }
  },
  near(V, p) { if (p <= 0.01 || p > 0.76) return; const st = paperState(V.G); tongs(V, st.x + PWU / 2 - 4, st.y - PHU / 2 + 4, 1); }
};
// ── 03:30 정지 15초 → 정착 60초
const fxT = (pf) => 75 * clamp(pf);
function benchExtras(V, F) {   // 정착 트레이 곁의 재료: 인화지 더미(16번), 토큰 막대, 24시간 문자판(28번)
  const c = V.ctx, C = V.C, g = stackGeo(), G = V.G, pf = G - BY.fix.g0, a = Math.max(C.a, 0.45);
  if (!seen(V, g.x - 6, g.y - 130, 60, 150)) return;
  const n = pf <= 0 ? 0 : Math.floor(N.rpm * seg(fxT(pf), 15, 75)), pt = G - BY.t2.g0; let arrived = 0; for (let i = 0; i < CN; i++) if (seg(pt, 0.15 + 0.5 * i / CN, 0.45 + 0.5 * i / CN) >= 1) arrived++;
  const each = g.bt / 10 * V.k >= 2.5; c.beginPath();
  if (each) { for (let k = 0; k < Math.max(n, arrived); k++) { const y = g.y - k * g.bt / 10; if (Y(V, y) < -4 || Y(V, y) > V.H + 4) continue; ln(V, g.x, y, g.x + g.w + (k % 100 === 0 ? 2.6 : k % 10 === 0 ? 1.3 : 0), y); } }   // 열 장마다 눈금이 삐져나온다: 10장 묶음
  else for (let b = 0; b < Math.ceil(Math.max(n, arrived) / 10); b++) ln(V, g.x, g.y - b * g.bt, g.x + g.w, g.y - b * g.bt);
  stroke(V, C.ln, 0.8 * a);
  c.beginPath(); ln(V, g.x - 1, g.y + 0.6, g.x + g.w + 1, g.y + 0.6); for (let k = 0; k < 10; k++) ln(V, g.x + g.w + 4, g.y - k * g.bt / 10 * (each ? 1 : 10 / 3), g.x + g.w + 10, g.y - k * g.bt / 10 * (each ? 1 : 10 / 3)); stroke(V, C.dim, 0.8 * a);
  if (pf <= 0) return;
  // 분당 토큰: 출력 100,000 과 입력 500,000 을 같은 자로
  const bx = Lw.FIX[0] - PWU / 2 - 11, by = Lw.FIX[1] + PHU / 2 + 17, gr = sm(seg(pf, 0.2, 0.6)), u = PWU / 500000 * 0.9;
  c.beginPath(); box(V, bx, by, N.otpm * u * gr, 1.6); box(V, bx, by + 3.4, N.itpm * u * gr, 1.6); ln(V, bx, by - 1, bx, by + 6); stroke(V, C.ln, 0.85 * a);
  c.beginPath(); ln(V, bx, by + 7.6, bx + 100000 * u, by + 7.6); ln(V, bx, by + 6.8, bx, by + 8.4); ln(V, bx + 100000 * u, by + 6.8, bx + 100000 * u, by + 8.4); stroke(V, C.dim, 0.8 * a);
  // 묶음 정착: 한 바퀴가 24시간
  const dx = Lw.FIX[0] + PWU / 2 + 24, dy = Lw.FIX[1] - PHU / 2 - 2, ang = -Math.PI / 2 + 6.283 * seg(pf, 0.2, 1);
  c.beginPath(); c.arc(X(V, dx), Y(V, dy), 8 * V.k, 0, 6.3); for (let i = 0; i < 24; i++) { const q = i * 6.283 / 24 - Math.PI / 2; ln(V, dx + Math.cos(q) * (i % 6 ? 7.2 : 6.2), dy + Math.sin(q) * (i % 6 ? 7.2 : 6.2), dx + Math.cos(q) * 8, dy + Math.sin(q) * 8); }
  ln(V, dx, dy, dx + Math.cos(ang) * 6.4, dy + Math.sin(ang) * 6.4); stroke(V, C.ln, 0.8 * a, 1.2);
}
function fixMarks(V, st) {   // 고정된 줄 옆의 연필 확인 표시와 정착 시각
  const c = V.ctx; if (V.k * 1.5 < 4 || !seen(V, st.x - PWU / 2, st.y - PHU / 2, PWU, PHU)) return;
  for (let i = 0; i < 5; i++) { if (ST.fix[i] !== 2) continue; const fr = PP.fixRows[i], y = pY(st.y, (fr[0] + fr[1]) / 2 / PP.gh), x = pX(st.x, 0.022);
    c.beginPath(); ln(V, x, y, x + 0.9, y + 1); ln(V, x + 0.9, y + 1, x + 2.6, y - 1.4); stroke(V, PAL.d, 1, 1.3); txt(V, ST.fixAt[i] + '초', x - 0.5, y + 3.4, 1.3, { mono: 1, col: PAL.d, min: 5 }); }   // 왼쪽 여백: 체크와 고정 시각
}
function fxAccident(s) {   // 정착 전에 불을 켜면: 방은 밝아지지 않고 줄만 탄다
  const pf = GL[1] - BY.fix.g0; let n = 0; s._sw = NOW; wake(900);
  for (let i = 0; i < 5; i++) if (ST.fix[i] < 2) { ST.fix[i] = 3; ST.rew.push({ i, s: 0, p0: Math.max(0, pf) }); n++; }
  if (n) { ST.acc = { t: Math.round(fxT(pf)), n }; fxRows(s); countAll(); if (!RM) nudge(6); }
  touch();
}
function fxRows(s) {
  for (const w of ST.rew) if (!$('[data-r="' + w.i + '"]', s.sec)) s.fl[w.i].insertAdjacentElement('afterend', el('p', { class: 'fixl u', 'data-r': w.i }, '<span class="st">다시 쓰기</span><span class="ln">' + esc(DATA.fix[w.i]) + '</span>'));   // 탄 줄 바로 아래에 다시 쓴다
  $('.fxl', s.sec).classList.toggle('rw', ST.rew.length > 0);
  if (ST.acc) $('.rwl', s.sec).textContent = '정착 ' + ST.acc.t + '초에 불이 켜져 ' + ST.acc.n + '줄이 탔다. 탄 줄 바로 아래에 다시 쓴다.';
}
function fxSync(s, pf) {
  const t = fxT(pf); let ch = false;
  for (let i = 0; i < 5; i++) { let d = ST.fix[i];
    if (d < 2) { d = t >= 15 + 12 * (i + 1) ? 2 : t >= 15 + 12 * i ? 1 : 0; if (d === 2) { ST.fix[i] = 2; ST.fixAt[i] = 15 + 12 * (i + 1); ch = true; } }
    const e = s.fl[i], cls = 'fixl ' + 'ufdb'[d]; if (e.className !== cls) { e.className = cls; e.firstChild.textContent = d === 2 ? '고정 ✓ ' + ST.fixAt[i] + '초' : ['미정착', '정착 중', '', '흑화'][d]; if (d === 3 && !$('.vh', e)) e.appendChild(el('span', { class: 'vh' }, ' (노출 사고로 탄 줄)')); } }
  for (const w of ST.rew) { if (w.s < 2) { const d = pf >= Math.min(1, w.p0 + 0.16) ? 2 : pf > w.p0 ? 1 : 0; if (d !== w.s) { w.s = d; ch = true; } }
    const e = $('[data-r="' + w.i + '"]', s.sec); if (e) { const cls = 'fixl ' + 'ufd'[w.s]; if (e.className !== cls) { e.className = cls; e.firstChild.textContent = w.s === 2 ? '다시 씀 ✓' : w.s === 1 ? '다시 쓰는 중' : '다시 쓰기'; } } }
  const tt = String(Math.round(t)); if (s._t !== tt) { s._t = tt; s.tb.textContent = tt; }
  const on = NOW - (s._sw || -1e9) < 400; if (s._on !== on) { s._on = on; s.swb.setAttribute('aria-pressed', on ? 'true' : 'false'); }
  if (ch) touch();
}
function fxTick(F) { const pf = F.G[1] - BY.fix.g0, s = BY.fix; if (pf > -0.05 && (pf < 1.2 || ST.rew.some((w) => w.s < 2) || s._on)) fxSync(s, pf); if (NOW - (s._sw || -1e9) < 400) { F.swT = 1; wake(450); } }
const fxAll = (L) => { const still = STILL || RM, w = still ? 800 : L.win.w, h = still ? 500 : L.win.h, m = MOB && !still;   // 문자판 꼭대기에서 토큰 막대의 라벨까지. 좁은 화면은 막대 밑에 라벨 두 줄의 자리를 남긴다
  return [L.FIX[0] + 12, L.FIX[1] + (m ? 16.5 : 9), Math.min(w / (PWU + 74), h / (PHU + (m ? 61 : 50))) / S1]; };
SC.fix = {
  keys: (L) => { const A = fxAll(L), zL = L.fit(PWU * 0.4), zS = 86.7 / S1, lx = L.FIX[0] - PWU * 0.2, ly = L.FIX[1] + PHU * 0.1, sx = L.FIX[0] + PWU / 2 + 26, sy = L.FIX[1] + PHU / 2 - 40;
    return [[0, 'prev'], [0.17, A[0], A[1], A[2]], [0.2, A[0], A[1], A[2]], [0.25, lx, ly, zL], [0.52, lx, ly, zL], [0.6, sx, sy, zS], [0.8, sx, sy - 30, zS], [0.9, A[0], A[1], A[2]], [1, A[0], A[1], A[2]]]; },
  camFix(c, p) {
    if (STILL) { if (p > 0.17) { const A = fxAll(Lw); c[0] = A[0]; c[1] = A[1]; c[2] = A[2]; } return c; }   // 정지 그림은 트레이 전체를 본다
    if (p > 0.2 && p < 0.6 && PP.fixRows.length === 5) {   // 줄 i 는 p 0.20 + 0.16 i 부터 0.16 동안 정착된다: 줄을 훑고, 고정되는 순간에는 줄 머리(체크와 시각이 찍히는 여백)로 돌아와 있다
      const i = p < 0.36 ? 0 : 1, u = clamp((p - 0.2 - 0.16 * i) / 0.16), ly = (j) => pY(Lw.FIX[1], (PP.fixRows[j][0] + PP.fixRows[j][1]) / 2 / PP.gh), xl = pX(Lw.FIX[0], 0.2), xr = pX(Lw.FIX[0], 0.72);
      const x = u < 0.7 ? lerp(xl, xr, sm(u / 0.7)) : lerp(xr, xl, sm((u - 0.7) / 0.3)), y = u < 0.7 ? ly(i) : lerp(ly(i), ly(i + 1), sm((u - 0.7) / 0.3)), w = sm(seg(p, 0.2, 0.25)) * (1 - sm(seg(p, 0.52, 0.6)));
      c[0] = lerp(c[0], x, w); c[1] = lerp(c[1], y, w); }
    if (p > 0.52 && p < 0.9) {   // 더미의 꼭대기: 쌓이는 장을 따라 올라간다
      const g = stackGeo(), k = c[2] * S1, top = g.y - Math.floor(N.rpm * seg(fxT(p), 15, 75)) * g.bt / 10, w = sm(seg(p, 0.52, 0.6)) * (1 - sm(seg(p, 0.8, 0.9)));
      c[0] = lerp(c[0], g.x + g.w - 0.2 * Lw.win.w / k, w); c[1] = lerp(c[1], top + 0.1 * Lw.win.h / k, w); }
    return c;
  },
  numD: (p) => seg(fxT(p), 15, 75),
  zn: (p) => (camAt(BY.fix.g0 + Math.min(p, 0.99999), 1)[2] >= 200 ? '은 입자' : ''),   // 좁은 화면에서는 같은 구도의 배율 값이 커진다. 더미의 장을 세는 자리이지 접사가 아니다
  dom(s) {
    s.body.innerHTML = '<div class="fxh"><p class="mono" style="font-size:13px">정지 15초 → 정착 60초 · 지금 <b>0</b>초 <span class="ex">공정 시계</span></p>' +
      '<p class="sw"><button type="button" class="swb" aria-pressed="false">실내등</button></p></div><div class="fxl">' +
      DATA.fix.map((t, i) => '<p class="fixl u" data-i="' + i + '"><span class="st">미정착</span><span class="ln">' + esc(t) + '</span></p>').join('') + '</div><p class="rwl vh" aria-live="polite"></p>';
    s.fl = $$('.fxl .fixl', s.body); s.tb = $('b', s.body); s.swb = $('.swb', s.body);
    s.swb.addEventListener('click', () => fxAccident(s));
    // 좁은 화면의 창에는 한 번에 라벨 셋까지: 처음에는 토큰 막대, 더미가 쌓인 뒤에는 장수와 묶음
    const F0 = () => Lw.FIX, ok = (p) => p > 0.14, late = (p) => !MOB || p > 0.5, top = (p) => { const g = stackGeo(); return g.y - Math.floor(N.rpm * seg(fxT(p), 15, 75)) * g.bt / 10; };
    LB(s, 1, '16번 · <span class="lg">60초 정착 동안 받은 </span>인화지 <b>0</b>장 <span class="mk">「시트 대조」 ' + snb(6) + '</span>', (p, F) => { if (!ok(p) || !late(p)) return null; const g = stackGeo(), k = F.V[1].k;
      return k > 40 ? [g.x + g.w - 0.66 * Lw.win.w / k, top(p) - 0.3 * Lw.win.h / k] : MOB ? [g.x + 2, g.y + 3] : [g.x - 4, g.y + 3]; }); s.nb = $('b', s.labels[s.labels.length - 1].el);   // 가까이서는 더미 꼭대기 위에 적는다
    LB(s, 1, '<span class="ex">10장 묶음</span>', (p, F) => { if (!ok(p) || !late(p)) return null; const g = stackGeo(), k = F.V[1].k;
      return k > 40 ? [g.x + g.w + 0.4, top(p) - 0.12 * Lw.win.h / k] : MOB ? [g.x + 2, g.y + 3 + 19 / k] : [g.x + 25, g.y - 5]; });
    LB(s, 1, '분당 출력 <b>100,000</b> · 입력 <b>500,000</b> 토큰 <span class="mk">「시트 대조」 ' + snb(6) + '</span>', (p) => (ok(p) && !(MOB && p > 0.5) ? [F0()[0] - PWU / 2 - 11, F0()[1] + PHU / 2 + 27] : null));
    const lbD = LB(s, 1, '28번 · 한 바퀴 = <b>24</b>시간 <span class="mk">「시트 대조」 ' + snb(8) + '</span>', (p, F) => (ok(p) ? [F0()[0] + PWU / 2 + 14 - (lbD.el.offsetWidth + 4) / F.V[1].k, F0()[1] - PHU / 2 - 10] : null));   // 문자판 왼쪽, 인화지 위 여백
  },
  rm(s) { for (let i = 0; i < 5; i++) if (ST.fix[i] < 2) { ST.fix[i] = 2; ST.fixAt[i] = 15 + 12 * (i + 1); } fxSync(s, 1); },
  rmSync(s) { s.nb.textContent = nf(N.rpm); },
  upd(s, p) { const n = nf(Math.floor(N.rpm * seg(fxT(p), 15, 75))); if (s._n !== n) { s._n = n; s.nb.textContent = n; } TH(s, 'num', p >= 0.999, 5); },
  mid(V, p) { const tr = trayRect(Lw.FIX); if (p > 0.16) liquid(V, [tr[0] + 3, tr[1] + 3, tr[2] - 6, tr[3] - 6], null, 0.3, 0.04); }
};
