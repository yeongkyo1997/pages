// 장면: 09:00 스포팅. 흰 점은 -13:00 에 남긴 먼지다. 붓은 덧댈 뿐이고, 과한 점은 뺄 수 없다.
const SPT = { i: -1, t0: 0 };
const spotRw = () => { const gw = paperGW(); return (Math.max(2, Math.round(gw / 150)) + 0.5) * PWU / gw; };
const spotW = (i) => { const q = ST.spots[i]; return [pX(Lw.DS[0], q.x), pY(Lw.DS[1], q.y)]; };
const tallyGeo = () => [Lw.DS[0] + PWU / 2 + 20, Lw.DS[1] - 22];
function inkOver(V, cx, cy) {   // 은 입자 배율에서 다시 그리는 먹: 흰 자리에 놓인 둥근 점이다. 입자가 아니다.
  const sp = ST.spots, cp = PP.cell * V.k; if (!sp || cp < 15) return; const c = V.ctx, R = spotRw();
  for (let i = 0; i < sp.length; i++) { const q = sp[i], x = pX(cx, q.x), y = pY(cy, q.y); if (!seen(V, x - R, y - R, 2 * R, 2 * R)) continue;
    c.beginPath(); c.arc(X(V, x), Y(V, y), R * V.k, 0, 6.283); c.fillStyle = PAL.w; c.fill();
    const n = Math.round(Math.min(1.2, q.d) * 70); c.beginPath();
    for (let g = 0; g < n; g++) { const a = h2(i * 31 + g, 7) * 6.283, rr = Math.sqrt(h2(g, i * 17 + 3)) * R * 0.9, r = cp * (0.13 + 0.07 * h2(g * 3, i + 11)), gx = X(V, x + Math.cos(a) * rr), gy = Y(V, y + Math.sin(a) * rr); c.moveTo(gx + r, gy); c.arc(gx, gy, r, 0, 6.283); }
    c.fillStyle = PAL.k; c.fill(); }
}
function brush(V, tx, ty, press) {   // 0호 붓: 끝이 점을 향한다
  const c = V.ctx, dx = 0.62, dy = 0.78, P = (a, b) => [X(V, tx + dx * a - dy * b), Y(V, ty + dy * a + dx * b)], hw = press ? 0.56 : 0.45, poly = (pts) => { c.beginPath(); pts.forEach((q, i) => { const s = P(q[0], q[1]); if (i) c.lineTo(s[0], s[1]); else c.moveTo(s[0], s[1]); }); c.closePath(); };
  poly([[press ? 0.3 : 0, 0], [2.6, hw], [2.6, -hw]]); fillc(V, PAL.k, 1); poly([[press ? 0.3 : 0, 0], [2.6, hw], [2.6, -hw]]); stroke(V, PAL.s, 0.85, 1.2);
  if (V.k > 30) { c.beginPath(); for (let i = -2; i <= 2; i++) { const a = P(0.5, i * 0.03), b = P(2.6, i * hw * 0.36); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); } stroke(V, PAL.d, 0.7, 1); }
  poly([[2.6, 0.5], [4.5, 0.5], [4.5, -0.5], [2.6, -0.5]]); fillc(V, V.C.bg, 1); poly([[2.6, 0.5], [4.5, 0.5], [4.5, -0.5], [2.6, -0.5]]); stroke(V, PAL.s, 0.85, 1.2);
  poly([[4.5, 0.36], [48, 0.3], [48, -0.3], [4.5, -0.36]]); fillc(V, V.C.bg, 1); poly([[4.5, 0.36], [48, 0.3], [48, -0.3], [4.5, -0.36]]); stroke(V, PAL.d, 0.85, 1.2);
}
SC.spot = {
  mac: [0.68, 0.84],
  keys: (L) => { const D = L.DS, zS = clamp(0.52 * Math.min(W, H) / (2 * spotRw() * 1.15 * S1), 60, 190);
    return [[0, D[0], D[1], 3], [0.08, D[0], D[1], 3], [0.25, D[0], D[1], Math.max(5, L.ZP)], [0.3, D[0], D[1], Math.max(5, L.ZP)], [0.36, D[0], D[1], 24], [0.64, D[0], D[1], 24], [0.72, D[0], D[1], zS], [0.8, D[0], D[1], zS], [0.9, D[0] + (MOB ? 14 : 22), D[1], 3], [1, D[0] + (MOB ? 14 : 22), D[1], 3]]; },
  camFix(c, p) {   // 흰 점에서 흰 점으로 곧게. 마지막 점에서 붓끝을 만난다.
    const sp = ST.spots; if (!sp || !sp.length || p <= 0.3 || p >= 0.9) return c;
    const n = sp.length, t = seg(p, 0.37, 0.64) * (n - 1), i = Math.min(n - 1, Math.floor(t)), f = sm(t - i), a = spotW(i), b = spotW(Math.min(n - 1, i + 1)), w = sm(seg(p, 0.3, 0.37)) * (1 - sm(seg(p, 0.8, 0.9)));
    c[0] = lerp(c[0], lerp(a[0], b[0], f), w); c[1] = lerp(c[1], lerp(a[1], b[1], f), w); return c;
  },
  numD: (p) => seg(p, 0.84, 0.96),
  dom(s) {
    s.spb = [];
    for (let i = 0; i < 12; i++) {
      const b = el('button', { class: 'spb', type: 'button', tabindex: '-1', 'aria-label': '흰 점 ' + (i + 1) }, '<span class="sv"></span>'); s.sf.appendChild(b); s.spb.push(b);
      let t0 = 0, x0 = 0, y0 = 0, down = false;
      const end = () => { down = false; if (SPT.i === i) SPT.i = -1; wake(600); };
      b.addEventListener('pointerdown', (e) => { down = true; t0 = performance.now(); x0 = e.clientX; y0 = e.clientY; SPT.i = i; SPT.t0 = t0; wake(1500); });
      b.addEventListener('pointerup', (e) => { if (!down) return; if (Math.hypot(e.clientX - x0, e.clientY - y0) < 10) spotTouch(i, performance.now() - t0 > 500 ? 0.45 : 0.15); end(); });
      b.addEventListener('pointercancel', end); b.addEventListener('pointerleave', () => { if (down) end(); });
      b.addEventListener('contextmenu', (e) => e.preventDefault());
      b.addEventListener('keydown', (e) => { if (e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); if (!e.repeat) spotTouch(i, e.key === ' ' ? 0.45 : 0.15); });
    }
    LB(s, 1, '메움 · 과함 · 남김 <b data-dyn="spotCounts">—</b> 점 <span class="mk">센 값</span>', (p, F) => (F.V[1].z < 4.5 && p > 0.02 ? (MOB ? [F.W * 0.04, STRIP + 70, 1] : [tallyGeo()[0] - 1, tallyGeo()[1] - 13]) : null));
    LB(s, 1, '<span class="ex">가볍게 한 번 +0.15 · 길게 눌러 +0.45 · 차이 0.08 안이면 메워짐 · 설명용 농도</span>', (p, F) => (p > 0.3 && p < 0.68 ? [F.W * 0.04, STRIP + 70, 1] : null));
  },
  upd(s, p, F) {
    const V = F.V[1], sp = ST.spots || [], sy = F.sy == null ? window.scrollY : F.sy, hy = stageY(s, sy), st = paperState(F.G[1]), on = p > 0.02 && V.z >= 2.5, zin = V.z >= 10;
    TH(s, 'glass', p >= 0.05 && p < 0.82, 6); TH(s, 'num', p >= 0.96, 5);
    if (s._zin !== zin) { s._zin = zin; s.sf.classList.toggle('zin', zin); s.spb.forEach((b) => { b._w = 0; }); }
    const ct = st && st.tilt ? Math.cos(st.tilt * Math.PI / 180) : 1;
    const ae = document.activeElement, px = [], py = []; let cur = -1, best = 1e9;
    for (let i = 0; i < 12; i++) {
      const b = s.spb[i], q = sp[i]; let tr = 'translate3d(-999px,-999px,0)', vis = false;
      if (q && on) { const x = px[i] = X(V, pX(Lw.DS[0], q.x)), y = py[i] = Y(V, Lw.DS[1] + (pY(Lw.DS[1], q.y) - Lw.DS[1]) * ct);
        if (x > 4 && x < F.W - 4 && y > STRIP + 4 && y < F.H - 8) { tr = 'translate3d(' + (x - 22).toFixed(1) + 'px,' + (y - hy - 22).toFixed(1) + 'px,0)'; vis = true;
          const d = ae === b ? -1 : Math.hypot(x - F.W / 2, y - F.H * 0.45); if (d < best) { best = d; cur = i; } } }
      if (b._tr !== tr) { b._tr = tr; b.style.transform = tr; } if (b._v !== vis) { b._v = vis; b.tabIndex = vis ? 0 : -1; }
    }
    for (let i = 0; i < 12; i++) {   // 점마다 남은 차이를 적는다. 식 전체는 손이 간 점(없으면 화면 가운데 점) 하나에만 편다
      const b = s.spb[i], q = sp[i]; if (!q) continue;
      const key = q.d.toFixed(2) + q.st, sv = b.firstChild, isCur = zin && i === cur;
      if (b._cur !== isCur) { b._cur = isCur; b.classList.toggle('cur', isCur); b._w = 0; }
      if (b._k !== key) { b._k = key; b._w = 0;
        const df = Math.abs(q.D - q.d), nm = q.st === 2 ? '과함' : q.st === 1 ? '메워짐' : q.d > 0 ? '덜 메움' : '흰 점';
        sv.innerHTML = '<span class="ex sx">차 ' + df.toFixed(2) + '</span><span class="ex lx">농도 · ' + nm + ' · 남은 차이 |D − d| = |' + q.D.toFixed(2) + ' − ' + q.d.toFixed(2) + '| = ' + df.toFixed(2) + '</span>';
        b.setAttribute('aria-label', '흰 점 ' + (i + 1) + ' · ' + nm + ' · 둘레 농도 ' + q.D.toFixed(2) + ' · 점 농도 ' + q.d.toFixed(2) + ' · 남은 차이 ' + df.toFixed(2) + ' · Enter 는 가볍게, Space 는 길게'); }
      if (!b._v || !zin) continue;   // 라벨을 화면 안으로 민다. 아래쪽 점은 라벨을 위에 둔다
      const up = py[i] > F.H * (MOB ? 0.56 : 0.66), nt = !isCur && MOB && py[i] < STRIP + 176; if (b._up !== up) { b._up = up; b.classList.toggle('up', up); }
      if (b._nt !== nt) { b._nt = nt; b.classList.toggle('nt', nt); }   // 좁은 화면 위쪽 표지 밑에서는 짧은 표도 거둔다
      if (!b._w || s._W !== F.W) b._w = sv.offsetWidth;
      if (b._w) { const sh = (clamp(px[i], 6 + b._w / 2, F.W - 6 - b._w / 2) - px[i]).toFixed(0); if (b._sh !== sh) { b._sh = sh; sv.style.transform = 'translateX(calc(-50% + ' + sh + 'px))'; } }
    }
    s._W = F.W;
  },
  mid(V, p, s) {
    const c = V.ctx, C = V.C, sp = ST.spots || [], st = paperState(V.G), D = Lw.DS, ps = V.G - s.g0; if (ps <= 0) return;
    inkOver(V, D[0], D[1]);
    if (st && st.tilt > 0.3) {   // 기울이면 메운 자리의 광택이 가는 테두리로 드러난다
      const ct = Math.cos(st.tilt * Math.PI / 180), R = spotRw() * 1.7 * V.k; c.beginPath();
      for (const q of sp) { if (q.d <= 0) continue; const x = X(V, pX(D[0], q.x)), y = Y(V, D[1] + (pY(D[1], q.y) - D[1]) * ct); c.moveTo(x + R, y); c.ellipse(x, y, R, R * ct, 0, 0, 6.283); }
      stroke(V, PAL.d, st.tilt / 12, 1); }
    const g = tallyGeo(), t = spotTally(), e = STILL ? 1 : sm(seg(p, 0.84, 0.96));   // 눈금 세 줄: 점 하나에 연필 한 획
    if (!seen(V, g[0] - 2, g[1] - 4, 60, 36)) return;
    ['메움', '과함', '남김'].forEach((nm, r) => { const y = g[1] + r * 9.5; txt(V, nm, g[0], y + 4.6, 3, { col: C.dim });
      c.beginPath(); for (let q = 0; q < t[r]; q++) { const x = g[0] + 11 + q * 2.3 + Math.floor(q / 5) * 2.2; ln(V, x + 0.5, y, x, y + 5.4); } stroke(V, PAL.d, 0.5 + 0.5 * e, Math.max(1, V.k * (0.22 + 0.2 * e))); });
    if (e > 0) { c.beginPath(); ln(V, g[0], g[1] + 26.5, g[0] + 46 * e, g[1] + 26.5); stroke(V, PAL.d, 0.9, 1.2); }
  },
  near(V, p, s) {
    const c = V.ctx, D = Lw.DS, ps = V.G - s.g0, sp = ST.spots || []; if (ps <= 0 || ps > 1.05) return;
    const g = STILL ? (p >= 0.05 && p < 0.82 ? 1 : 0) : TH(s, 'glass', p >= 0.05 && p < 0.82), al = p < 0.05 ? 0.45 * sm(seg(ps, 0, 0.03)) : clamp(g), lift = 1 - clamp(g);
    if (al > 0.02 && V.z < 60) {   // 유리판: 내려앉아 인화지를 눌러 편다
      const w = (PWU + 12) * (1 + 0.07 * lift), h = (PHU + 12) * (1 + 0.07 * lift), x = D[0] - w / 2, y = D[1] - h / 2 - 3 * lift;
      c.beginPath(); box(V, x, y, w, h); ln(V, x + w * 0.08, y + h * 0.3, x + w * 0.3, y + h * 0.06); ln(V, x + w * 0.12, y + h * 0.42, x + w * 0.46, y + h * 0.06); stroke(V, PAL.s, 0.75 * al, Math.max(1.2, V.k * 0.35)); }
    const dx = D[0] + PWU / 2 + 30, dy = D[1] + PHU / 2 - 14;   // 잉크 접시와 붓
    if (seen(V, dx - 8, dy - 8, 16, 16)) { tone(V, dx - 4, dy - 4, 8, 8, 0.5, 's'); c.beginPath(); c.arc(X(V, dx), Y(V, dy), 7 * V.k, 0, 6.283); c.moveTo(X(V, dx) + 5.6 * V.k, Y(V, dy)); c.arc(X(V, dx), Y(V, dy), 5.6 * V.k, 0, 6.283); stroke(V, V.C.ln, 0.8, 1.3); txt(V, '잉크', dx - 6, dy + 12, 3, { col: V.C.dim }); }
    const act = SPT.i >= 0 && sp[SPT.i] ? SPT.i : (p > 0.66 && p < 0.84 && sp.length ? sp.length - 1 : -1);
    if (act >= 0) { const w = spotW(act), down = SPT.i === act, off = down ? 0 : 0.55; brush(V, w[0] + off * 0.62, w[1] + off * 0.78, down && NOW - SPT.t0 > 500); }
    else brush(V, dx + 3, dy - 3, false);
  }
};
