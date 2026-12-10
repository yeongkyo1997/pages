// 장면: 04:45 점등 · 07:50 전환 · 08:00 수세
const LGC = 50, LGR = 64, LGN = LGC * LGR;   // 글자 칸 3,200 = 320,000자 ÷ 100
ST.washP = 0;
function lgCells(V, cx, cy, from, lines) {   // 인화지 위의 연필 칸. from 번째 칸부터 남아 있다(읽는 순서).
  const x0 = cx - PWU / 2, y0 = cy - PHU / 2, cw = PWU / LGC, ch = PHU / LGR, c = V.ctx;
  if (!seen(V, x0, y0, PWU, PHU) || cw * V.k < 2.2) return;
  c.beginPath();
  if (from <= 0) { const n = Math.floor(lines * (LGC + LGR + 2)); for (let i = 0; i <= Math.min(LGC, n); i++) ln(V, x0 + i * cw, y0, x0 + i * cw, y0 + PHU); for (let j = 0; j <= Math.min(LGR, n - LGC - 1); j++) ln(V, x0, y0 + j * ch, x0 + PWU, y0 + j * ch); }
  else { const r0 = Math.floor(from / LGC); for (let j = r0; j < LGR; j++) { const y = Y(V, y0 + j * ch); if (y < -ch * V.k || y > V.H) continue; for (let i = j === r0 ? from % LGC : 0; i < LGC; i++) box(V, x0 + i * cw, y0 + j * ch, cw, ch); } }
  stroke(V, PAL.d, 0.55);
}
function lgMarks(V, x, y, cw, ch) { const c = V.ctx, s = Math.max(1, cw * V.k * 0.035); for (let a = 0; a < 10; a++) for (let b = 0; b < 10; b++) c.rect(X(V, x + cw * (0.08 + a * 0.088)), Y(V, y + ch * (0.08 + b * 0.088)), s, s); }
const lgCols = (G) => { const lt = lighting(G); if (lt.m === 2) return LGC; if (!lt.split || lt.split.r !== 2) return 0; return clamp(Math.floor((Lw.FIX[0] + PWU / 2 - lt.split.x) / (PWU / LGC)), 0, LGC); };
SC.light = {
  mac: [0.235, 0.315],   // 스위치 레버
  keys: (L) => { const Fx = L.FIX, sw = L.SW, zl = 0.55 * Math.min(W, H) / (4.6 * S1);
    return [[0, Fx[0], Fx[1], 8], [0.1, Fx[0], Fx[1], 8], [0.2, 500, 320, 1], [0.25, sw[0] - 0.7, sw[1], zl], [0.3, sw[0] - 0.7, sw[1], zl], [0.42, 900, 330, 3], [0.55, Fx[0] + 20, Fx[1], 3.4],
      [0.58, Fx[0] + PWU * 0.4, Fx[1] - PHU * 0.2, 24], [0.66, Fx[0] - PWU * 0.2, Fx[1] - PHU * 0.2, 24], [0.71, Fx[0], Fx[1] - PHU * 0.1, 12.5], [0.75, Fx[0], Fx[1] - PHU * 0.1, 12.5], [0.82, Fx[0], Fx[1], 40], [0.88, Fx[0], Fx[1], 40], [1, Fx[0], Fx[1], 8]]; },
  camFix(c, p) {
    if (p > 0.56 && p < 0.68) { const lt = lighting(BY.light.g0 + p); if (lt.split) c[0] = lerp(c[0], lt.split.x, sm(seg(p, 0.56, 0.585)) * (1 - sm(seg(p, 0.655, 0.68)))); }
    if (p > 0.75 && p < 0.98 && PP.words.length) { const wd = wordAt(2), w = sm(seg(p, 0.75, 0.82)) * (1 - sm(seg(p, 0.88, 0.98))), z = clamp(0.94 * W / (wd[2] * PWU * S1), 14, 47); c[0] = lerp(c[0], pX(Lw.FIX[0], wd[0]), w); c[1] = lerp(c[1], pY(Lw.FIX[1], wd[1]), w); c[2] = Math.exp(lerp(Math.log(c[2]), Math.log(z), w)); }
    return c;
  },
  numD: (p) => seg(p, 0.55, 0.75),
  dom(s) {
    LB(s, 1, '뒤집힌 칸 <b>0</b> / 3,200 · 한 칸 = 100자 <span class="mk">계산값 7번 × 22번 ÷ 100 · ' + snb(1) + '</span>', (p, F) => (p > 0.44 && p < 0.97 && F.V[1].z < 30 ? [Lw.FIX[0] - PWU / 2, Lw.FIX[1] - PHU / 2 - 9] : null)); s.nb = $('b', s.labels[0].el);
    LB(s, 1, '<span class="ex">견줌 칸 · 점 100개 = 100자</span>', (p, F) => (p > 0.44 && p < 0.97 && F.V[1].z > 2.8 && F.V[1].z < 30 ? [Lw.FIX[0] - PWU / 2 - 9, Lw.FIX[1] + PHU / 2 + 2] : null));
    LB(s, 2, '실내등 · 04:45 전에는 켜지 않는다', (p, F) => (p > 0.21 && p < 0.31 ? [F.W * 0.05, F.H * 0.72, 1] : null));
  },
  rmSync(s) { s.nb.textContent = nf(LGN); },
  upd(s, p, F) { F.swT = TH(s, 'lever', p >= 0.28, 8); TH(s, 'num', p >= 0.75, 8); const n = nf(lgCols(F.G[1]) * LGR); if (s._n !== n) { s._n = n; s.nb.textContent = n; } },
  mid(V, p) {
    if (p < 0.42) return; const c = V.ctx, Fx = Lw.FIX, x0 = Fx[0] - PWU / 2, y0 = Fx[1] - PHU / 2, cw = PWU / LGC, ch = PHU / LGR, nc = lgCols(V.G);
    lgCells(V, Fx[0], Fx[1], 0, seg(p, 0.42, 0.55));
    // 빛이 지나간 칸마다 100자: 넓게는 디더 면, 가까이서는 점 100개
    if (nc > 0 && V.C.m !== 1) {
      if (cw * V.k < 34) tone(V, x0 + PWU - nc * cw, y0, nc * cw, PHU, 0.14, 'd');
      else { c.beginPath(); for (let i = LGC - nc; i < LGC; i++) { const x = X(V, x0 + i * cw); if (x < -cw * V.k || x > V.W) continue; for (let j = 0; j < LGR; j++) { const y = Y(V, y0 + j * ch); if (y < -ch * V.k || y > V.H) continue; lgMarks(V, x0 + i * cw, y0 + j * ch, cw, ch); } } fillc(V, PAL.d, 0.8); }
    }
    c.beginPath(); box(V, x0 - 6, y0 + PHU + 1.5, cw, ch); stroke(V, PAL.d, 0.9); c.beginPath(); lgMarks(V, x0 - 6, y0 + PHU + 1.5, cw, ch); fillc(V, PAL.d, 0.9);
  }
};
// ── 07:50 전환: 수세조로
const GY = 574, gx = (m) => Lw.WASH[0] - PWU / 2 - 20 - 12 * m;
function washLines(V, r, ph, n, top) {   // 물줄기: p 의 함수로 흐른다
  const c = V.ctx, k = V.k, xa = V.cx - V.ox / k, xb = V.cx + (V.W - V.ox) / k; c.beginPath();
  for (let i = 0; i < n; i++) { const x = r[0] + (i + 0.5) / n * r[2]; if (x < xa - 3 || x > xb + 3) continue;
    for (let s = 0; s <= 10; s++) { const y = r[1] + s / 10 * r[3] * top, o = Math.sin(y * 0.09 + i * 1.7 + ph * 6.283 * 3) * 0.7 * (1 + 0.5 * h2(i, 3)); if (s) c.lineTo(X(V, x + o), Y(V, y)); else c.moveTo(X(V, x + o), Y(V, y)); } }
  c.setLineDash([7, 11]); c.lineDashOffset = -ph * 900; c.strokeStyle = PAL.s; c.globalAlpha = V.C.m === 1 ? 0.3 : 0.42; c.lineWidth = 1; c.stroke(); c.setLineDash([]); c.globalAlpha = 1;
}
const washN = () => (MOB || TIER < 2 ? 180 : 400);
SC.t3 = {
  keys: (L) => [[0, L.FIX[0], L.FIX[1], 8], [0.25, 835, 445, 3], [0.5, L.WASH[0], L.WASH[1] - 20, 8], [0.75, L.WASH[0], L.WASH[1], 24], [1, L.WASH[0], L.WASH[1], 8]],
  mid(V, p) {
    if (p <= 0) return; const c = V.ctx, F = V.F, st = paperState(V.G), gone = Math.floor(seg(p, 0.05, 0.6) * LGN), cw = PWU / LGC, ch = PHU / LGR;
    lgCells(V, st.x, st.y, Math.max(1, gone), 1);
    // 칸은 읽는 순서로 풀려 하류의 마디가 된다. 글자는 따라가지 않는다.
    c.beginPath();
    for (let j = 0; j < LGN; j += 10) { const t = (p - 0.05 - 0.55 * j / LGN) / 0.12; if (t <= 0 || t >= 1) continue; const e = sm(t), nd = Math.floor(j / 640) + 1, x = lerp(st.x - PWU / 2 + (j % LGC) * cw, gx(nd), e), y = lerp(st.y - PHU / 2 + ((j / LGC) | 0) * ch, GY, e), w = lerp(cw, 1.4, e); box(V, x, y, w, w); }
    stroke(V, PAL.d, 0.9);
    if (p < 0.5) { const run = seg(p, 0.03, 0.45), stretch = 1 + (F.still ? 0 : 1.6 * clamp(Math.abs(F.v) / 2500)); c.beginPath();
      for (let i = 0; i < 11; i++) { const x = st.x - PWU / 2 + PWU * (0.05 + 0.09 * i + 0.03 * h2(i, 15)), y = st.y - PHU / 2 + PHU * clamp(run * (0.7 + 0.6 * h2(i, 19))), L = (5 + 9 * h2(i, 13)) * stretch; ln(V, x, y - L, x, y); c.moveTo(X(V, x) + 0.9 * V.k, Y(V, y)); c.arc(X(V, x), Y(V, y), 0.9 * V.k, 0, 6.3); }
      stroke(V, PAL.d, 0.6); }
    // 수세 물: 위에서 아래로 쏟아져 화면을 덮는다
    const a = seg(p, 0.4, 0.7); if (a > 0) { const yf = lerp(-10, F.H + 10, a), tr = trayRect(Lw.WASH), r = [tr[0] + 3, tr[1] + 3, tr[2] - 6, tr[3] - 6];
      c.save(); c.beginPath(); c.rect(0, 0, F.W, yf); c.clip(); const sr = scr(V, r); c.beginPath(); c.rect(sr[0], sr[1], sr[2], sr[3]); c.clip(); washLines(V, r, p, washN(), 1); c.restore();
      if (a < 1) { c.beginPath(); c.moveTo(Math.max(0, sr[0]), yf); c.lineTo(Math.min(F.W, sr[0] + sr[2]), yf); c.strokeStyle = PAL.s; c.globalAlpha = 0.85; c.lineWidth = 1.5; c.stroke(); c.globalAlpha = 1; } }
  },
  near(V, p) { if (p <= 0.01 || p > 0.62) return; const st = paperState(V.G); tongs(V, st.x + PWU / 2 - 4, st.y - PHU / 2 + 4, 1); }
};
// ── 08:00 수세
const washR = () => Math.exp(-600 * ST.washP / 150) * Math.pow(0.5, ST.water);
const FIB = (() => { const r = rng(31), a = []; for (let i = 0; i < 150; i++) a.push([r(), r(), r() * 6.283, 0.25 + r() * 0.5, r() - 0.5]); return a; })();
SC.wash = {
  keys: (L) => { const Wp = L.WASH, fx = pX(Wp[0], 0.5), fy = pY(Wp[1], 0.026); return [[0, Wp[0], Wp[1], 8], [0.25, Wp[0] - 70, 500, 3], [0.5, Wp[0] - PWU * 0.1, Wp[1] - PHU * 0.3, 24], [0.75, fx, fy, 220], [0.8, fx, fy, 220], [1, Wp[0], Wp[1], 8]]; },
  numD: (p) => seg(p, 0.05, 0.5),
  dom(s) {
    btn(s.ctl, '물 갈기', () => { if (ST.water < 6) { ST.water++; s._chg = NOW; wake(900); } }, { 'aria-label': '수세조의 물을 비우고 다시 채우기' });
    s.rl = LB(s, 1, '', (p, F) => [F.W * 0.03, F.H * 0.66, 1]);
    const wide = (F) => F.V[1].z < 9;
    LB(s, 1, '26번 · 얼룩 띠 <b>5</b>분 = 눈금 다섯 칸 <span class="mk">「시트 대조」 ' + snb(7) + '</span> · 띠의 농도 <b>0.025</b> <span class="mk">계산값 10번 ÷ 8번 · ' + snb(5) + '</span>', (p, F) => (wide(F) && p > 0.08 ? [gx(11), GY - 17] : null));
    LB(s, 1, '<span class="ex">농도 1.0 견줌 · 눈금 한 칸 = 1분</span>', (p, F) => (wide(F) && p > 0.08 ? [gx(4), GY + 9] : null));
    LB(s, 1, '26번 선택 <b>60</b>분 <span class="mk">「시트 대조」 ' + snb(7) + '</span>', (p, F) => (wide(F) ? [gx(60), GY - 12] : null));
    LB(s, 1, '10번 · 일괄 처리는 절반 값: 반 칸 <span class="mk">「시트 대조」 ' + snb(5) + '</span>', (p, F) => (wide(F) && p > 0.2 ? [gx(4), GY + 21] : null));
  },
  rm() { ST.washP = 1; },
  rmSync(s) { SC.wash.note(s, 1); },
  upd(s, p) {
    if (p > ST.washP) ST.washP = p; TH(s, 'num', p >= 0.5, 5); TH(s, 'tong', p >= 0.92, 6); SC.wash.note(s, p);
  },
  note(s, p) {
    const t = '<span class="ex">모형 R = exp(−t ÷ 150)·0.5ⁿ · t ' + Math.round(600 * p) + '초 · 물 간 횟수 ' + ST.water + ' · 잔류 ' + (Math.exp(-600 * p / 150) * Math.pow(0.5, ST.water)).toFixed(3) + '</span>';
    if (s._rt !== t) { s._rt = t; s.rl.el.innerHTML = t; }
  },
  mid(V, p, s) {
    const c = V.ctx, C = V.C, Wp = Lw.WASH, tr = trayRect(Wp), r = [tr[0] + 3, tr[1] + 3, tr[2] - 6, tr[3] - 6], F = V.F;
    if (p > 0 || V.G > BY.t3.g0 + 0.7) { const chg = F.still ? 1 : clamp((NOW - (s._chg || -1e9)) / 600); const sr = scr(V, r); c.save(); c.beginPath(); c.rect(sr[0], sr[1], sr[2], sr[3]); c.clip(); washLines(V, r, p, washN(), chg); c.restore(); }
    // 하류의 분 눈금과 얼룩 띠
    if (seen(V, gx(60) - 4, GY - 8, 760, 30)) {
      const L = 5 * seg(p, 0.05, 0.5), x1 = gx(0), x2 = gx(L);
      c.beginPath(); ln(V, gx(60), GY + 2, x1, GY + 2); ln(V, tr[0] + 2, tr[1] + tr[3], x1, GY - 2.2); for (let m = 0; m <= 60; m++) ln(V, gx(m), GY + 2, gx(m), GY + (m % 5 ? 3.6 : 5.4)); stroke(V, C.dim, 0.8);
      for (let m = 0; m <= 60; m += 5) txt(V, String(m), gx(m) - 1, GY + 9.6, 2.6, { mono: 1, col: C.dim });
      if (L > 0) { c.beginPath(); box(V, x2, GY - 2.2, x1 - x2, 4); fillc(V, PAL.d, 0.12);   // 얼룩 띠: #a69c90 12%, 농도는 점의 비율 0.025
        const cell = 0.25, n = Math.floor((x1 - x2) / cell); c.beginPath(); for (let i = 0; i < n; i++) for (let j = 0; j < 16; j++) if (TT[((j & 127) << 7) + (i & 127)] < 0.025) box(V, x1 - (i + 1) * cell, GY - 2.2 + j * cell, cell, cell); fillc(V, PAL.d, 1);
        c.beginPath(); for (let m = 1; m <= Math.floor(L + 1e-6); m++) box(V, gx(m) - 0.7, GY - 0.9, 1.4, 1.4); stroke(V, C.ln, 0.9); }
      if (p >= 0.5) { c.beginPath(); ln(V, gx(5) - 1.6, GY - 3.4, gx(5) - 0.4, GY + 2.6); ln(V, gx(5) - 2.8, GY - 3.4, gx(5) - 1.6, GY + 2.6); stroke(V, C.ln, 1, 1.4); }
      tone(V, gx(1), GY + 12, 12, 4, 1, 'd', true); c.beginPath(); box(V, gx(1), GY + 12, 12, 4); box(V, gx(1), GY + 18, 6, 4); stroke(V, C.dim, 0.8); tone(V, gx(1) + 6, GY + 18, 6, 4, 1, 'd', true);
    }
    // 접사: 섬유 사이로 빠지는 얼룩
    if (V.k > 90) { const fx = pX(Wp[0], 0.5), fy = pY(Wp[1], 0.026), R = Math.exp(-600 * p / 150) * Math.pow(0.5, ST.water); c.beginPath();
      for (const f of FIB) { const x = fx + (f[0] - 0.5) * 7, y = fy + (f[1] - 0.5) * 4.4, dx = Math.cos(f[2]) * f[3], dy = Math.sin(f[2]) * f[3]; c.moveTo(X(V, x - dx), Y(V, y - dy)); c.quadraticCurveTo(X(V, x + f[4] * 0.3), Y(V, y - f[4] * 0.3), X(V, x + dx), Y(V, y + dy)); }
      stroke(V, PAL.d, 0.55, 1.4); c.beginPath(); const n = Math.round(260 * clamp(R * 6));
      for (let i = 0; i < n; i++) { const x = fx + (h2(i, 41) - 0.5) * 7, y = fy + (h2(i, 43) - 0.5) * 4.4 + (p - 0.7) * 6 * (0.4 + h2(i, 47)); c.moveTo(X(V, x) + 2.5, Y(V, y)); c.arc(X(V, x), Y(V, y), 2.5, 0, 6.3); }
      fillc(V, PAL.d, 0.75); }
  },
  near(V, p, s) { const b = TH(s, 'tong', p >= 0.92); if (p >= 0.9) tongs(V, Lw.WASH[0] + PWU / 2 - 4 + (1 - b) * 8, Lw.WASH[1] - PHU / 2 + 4 - (1 - b) * 8, b); }
};
