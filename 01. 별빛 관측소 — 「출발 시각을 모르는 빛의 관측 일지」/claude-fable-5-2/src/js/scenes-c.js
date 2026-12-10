// 셋째 묶음 「스스로 잰 것」: 제8야 · 제9야 · 제10야, 그리고 전환 「건판 교환」
// 제8야의 자리 잡기: 측정대(별 여덟과 공전 궤도)와 그 옆의 기록판(시험마다 기둥 하나)
function n8Geo(b) {
  var wide = b.w >= 700, n = D.EVALS.length, nv = 0, i, B, P, gap, cw, cols = [], ys1, ys0;
  for (i = 0; i < n; i++) if (D.EVALS[i].side === 'v') nv++;
  if (wide) { B = { x: b.x0, y: b.y0, w: b.w * 0.58, h: b.h }; P = { x: b.x0 + b.w * 0.62, y: b.y0 + 24, w: b.w * 0.38, h: b.h - 24 }; } // 오른쪽 난은 읽기 창 밑에서 시작
  else { B = { x: b.x0, y: b.y0, w: b.w, h: b.h * 0.56 }; P = { x: b.x0, y: b.y0 + b.h * 0.6, w: b.w, h: b.h * 0.4 }; }
  gap = wide ? 28 : 14; cw = (P.w - gap) / n;
  for (i = 0; i < n; i++) cols.push(P.x + cw * i + (i >= nv ? gap : 0));
  ys1 = P.y + (wide ? 276 : 96); ys0 = P.y + P.h - (wide ? 22 : 16); if (ys0 - ys1 < 60) ys1 = ys0 - 60;
  return { wide: wide, B: B, P: P, cols: cols, cw: cw, nv: nv, ys0: ys0, ys1: ys1 };
}
// 기록판의 눈금선 (돔 회전에서 건판 모서리 줄이 내려앉는 자리)
function n8Panel(b) {
  var G = n8Geo(b), a = [], i, k, y;
  for (i = 0; i < G.cols.length; i++) for (k = 0; k <= 10; k++) { y = G.ys0 - (G.ys0 - G.ys1) * k / 10; a.push([G.cols[i] + 5, y, G.cols[i] + (k % 5 === 0 ? G.cw - 5 : G.cw * 0.38), y]); }
  return a;
}

// ---- 제8야: 연주시차 측정대
(function () {
  var EV = D.EVALS, NE = EV.length, TG = [], i0, KE = ['e0', 'e1', 'e2', 'e3', 'e4', 'e5', 'e6'];
  // 관측 대상 별 여덟: 가까운 넷은 크게 흔들리고, 먼 넷은 거의 움직이지 않음 (시차각과 오차는 설명용)
  for (i0 = 0; i0 < 8; i0++) TG.push({ near: i0 < 4, key: (i0 < 4 ? 'n' : 'f') + (i0 % 4), u: 0.14 + 0.24 * (i0 % 4) + (h2(801, i0) - 0.5) * 0.05, v: (i0 < 4 ? 0.5 : 0.22) + (h2(802, i0) - 0.5) * 0.07, pw: i0 < 4 ? 0.03 * (1 - 0.14 * (i0 % 4)) : 0.03 / (36 + 10 * (i0 % 4)) });
  function pfill(i) { return 0.25 + 0.5 * i / NE; } // 그 기둥이 차기 시작하는 스크롤 시각
  function selc(S, p) { return S.touched.col && !E.plate ? cl(S.h.col | 0, 0, NE - 1) : cl(Math.floor((p - 0.25) / 0.5 * NE), 0, NE - 1); }
  function geo(p, S, b) {
    var G = n8Geo(b), B = G.B, ea = cl(S.ef != null ? S.ef : S.h.earth || 0, 0, 100) / 100, ph = Math.PI * (1 + ea), KN = 0.25 * E.S / (TG[0].pw * B.w),
      K = kf(p, [[0, 1], [0.36, 1], [0.5, KN], [0.58, KN], [0.665, KN * 0.4], [0.75, KN], [0.82, KN], [0.92, 1.12], [1, 1.12]], true),
      w1 = kf(p, [[0.36, 0], [0.5, 1], [0.58, 1], [0.75, 0]]), w2 = kf(p, [[0.58, 0], [0.75, 1], [0.82, 1], [0.92, 0]]), i, t, cx = B.x + B.w / 2, cy = B.y + B.h * 0.4, pos = [], camx, camy,
      orx = Math.min(B.w * 0.3, 230), ory = Math.min(B.h * 0.085, orx * 0.22);
    for (i = 0; i < 8; i++) { t = TG[i]; pos[i] = [B.x + B.w * t.u, B.y + B.h * t.v, B.x + B.w * t.u - t.pw * B.w * Math.cos(ph), B.y + B.h * t.v + t.pw * B.w * 0.3 * Math.sin(ph)]; }
    camx = cx + w1 * (pos[0][0] - cx) + w2 * (pos[4][0] - cx); camy = cy + w1 * (pos[0][1] - cy) + w2 * (pos[4][1] - cy); // 접사는 시차 타원의 중심을 봄
    G.K = K; G.KN = KN; G.ph = ph; G.pos = pos; G.camx = camx; G.camy = camy; G.cx = cx; G.cy = cy; G.w1 = w1; G.w2 = w2; G.N = 1 + 15 * p; G.ny = Math.floor(1 + 15 * p + 1e-9);
    G.ox = B.x + B.w / 2; G.oy = B.y + B.h * 0.86; G.orx = orx; G.ory = ory;
    return G;
  }
  def('n8', { rl: 4,
    no: '8', noP: [0.02, 0.12], flip: true,
    Z: [[0, 1], [0.14, 1], [0.25, 4], [0.36, 4], [0.5, 50], [0.82, 50], [0.92, 15], [1, 15]],
    big: big('n8', [0.755, 0.8, 0.84, 0.88], { box: function (b) { var G = n8Geo(b); return { cx: G.P.x + G.P.w / 2, cy: (G.ys1 + G.ys0) / 2, w: G.P.w, h: G.ys0 - G.ys1 + 24 }; } }),
    sky: function (p, S, Z) { return { k: kf45(Z), a: 0.55 }; },
    mid: function (c, p, S, Z) {
      var b = E.vb, W = E.W, H = E.H, G = geo(p, S, b), B = G.B, P = G.P, K = G.K, i, k, t, x, y, h, f, PN = n8Panel(b), q, hl, L1 = 0.2 * B.w, cap = Math.min(W / 3, 0.3 * B.w * K), sg, r, Rs, a, n = 0, sel = selc(S, p), hit, ex, ey;
      function TX(v) { return G.cx + (v - G.camx) * K; } function TY(v) { return G.cy + (v - G.camy) * K; }
      S.G = G; S.q = [];
      // 기록판: 눈금선, 기둥의 틀, 차오르는 은빛
      hit = S.hit = ev(S, 'evn', p >= 0.75);
      c.lineWidth = 1; c.strokeStyle = pa(0.4); for (i = 0; i < PN.length; i++) ln(c, PN[i][0], PN[i][1], PN[i][2], PN[i][3]);
      for (i = 0; i < NE; i++) {
        x = G.cols[i]; f = seg(p, pfill(i), pfill(i + 1)); if (f >= 1) n++;
        c.strokeStyle = pa(i === sel ? 0.85 : 0.22); c.strokeRect(x + 4.5, G.ys1 - 0.5, G.cw - 9, G.ys0 - G.ys1 + 1);
        h = f * EV[i].score / 100 * (G.ys0 - G.ys1) * (i === NE - 1 && p >= 0.75 ? 0.9 + 0.1 * hit : 1);
        if (h > 0.5) { c.fillStyle = pa(0.4); c.fillRect(x + 9, G.ys0 - h, G.cw - 18, h); c.fillStyle = pa(1); c.fillRect(x + 9, G.ys0 - h, G.cw - 18, 1.5); }
        tx(c, String(i + 1), x + G.cw / 2, G.ys0 + (G.wide ? 14 : 11), G.wide ? 11 : 9.5, 'm', pa(i === sel ? 0.95 : 0.5), 'center', 'middle');
        if (G.wide) { tx(c, '100%', x + G.cw - 5, G.ys1 - 7, 9.5, 'm', pa(0.45), 'right', 'middle'); if (p >= pfill(i) || E.plate) tx(c, String(i + 1), P.x + 6, P.y + 102 + 21 * i, 11, 'm', pa(i === sel ? 0.95 : 0.55), 'center', 'middle'); }
      }
      S.n = n; S.sel = sel;
      // 측정대: 먼 배경 별밭 앞의 별 여덟 (가까운 넷은 아래 줄, 먼 넷은 윗줄)
      c.save(); c.beginPath(); if (G.wide) c.rect(0, 0, B.x + B.w + 12, H); else c.rect(0, 0, W, B.y + B.h + 4); c.clip();
      tx(c, '추정하는 것', TX(B.x + 4), TY(B.y + B.h * 0.22) - 30 - 4 * K, 13, 's', pa(0.7), 'left', 'middle'); tx(c, '확실히 아는 것', TX(B.x + 4), TY(B.y + B.h * 0.5) - 30 - 4 * K, 13, 's', pa(0.7), 'left', 'middle');
      Rs = zr(Z, [2.6, 3.4, 4.4, 7, 9]); sg = B.w / 800;
      for (i = 0; i < 8; i++) {
        t = TG[i]; q = G.pos[i]; x = TX(q[2]); y = TY(q[3]); S.q[i] = [x, y];
        if (x < -W * 0.4 || x > W * 1.4 || y < -H * 0.4 || y > H * 1.4) continue;
        // 한 해 동안 그리는 시차 타원: 접사에서, 그리고 정지 건판에서 드러남
        a = E.plate ? 0.5 : (i === 0 ? G.w1 : i === 4 ? G.w2 : 0) * 0.7;
        if (a > 0.02) { c.strokeStyle = pa(a); c.lineWidth = 1; c.setLineDash([4, 5]); c.beginPath(); c.ellipse(TX(q[0]), TY(q[1]), Math.max(0.5, t.pw * B.w * K), Math.max(0.5, t.pw * B.w * 0.3 * K), 0, 0, TAU); c.stroke(); c.setLineDash([]); }
        // 오차 막대 ∝ 1/ϖ · 1/√N
        hl = Math.min(cap, K * L1 * (TG[0].pw / t.pw) / Math.sqrt(G.N)) / 2; ey = (h2(803, i) - 0.5) * 16;
        c.strokeStyle = pa(0.55); c.lineWidth = 1; ln(c, x - hl, y + ey, x + hl, y + ey); ln(c, x - hl, y + ey - 4, x - hl, y + ey + 4); ln(c, x + hl, y + ey - 4, x + hl, y + ey + 4);
        // 해마다 잰 점
        c.fillStyle = pa(0.85); r = rng(8100 + i * 37);
        for (k = 0; k < G.ny; k++) { ex = gss(r) * (t.near ? 2 : 2.6) * sg * K; h = gss(r) * (t.near ? 1.2 : 1.6) * sg * K; disc(c, x + ex, y + h, 1.3 + 0.25 * Math.min(4, Math.sqrt(K))); }
        star(c, x, y, Rs, Math.min(Z, 30), 820 + i, 0.9);
      }
      c.restore();
      // 지구 공전 궤도: 지구는 손이 옮김 (1월 ↔ 7월)
      a = 1 - 0.5 * sseg(K, 2, 5);
      c.strokeStyle = pa(0.4 * a); c.lineWidth = 1; c.beginPath(); c.ellipse(G.ox, G.oy, G.orx, G.ory, 0, 0, TAU); c.stroke();
      c.fillStyle = pa(0.9 * a); disc(c, G.ox, G.oy, 4.5); c.strokeStyle = pa(0.35 * a); ring(c, G.ox, G.oy, 8);
      x = G.ox + G.orx * Math.cos(G.ph); y = G.oy - G.ory * Math.sin(G.ph); S.ep = [x, y];
      c.strokeStyle = pa(0.3 * a); c.setLineDash([2, 4]); ln(c, x, y, G.ox, G.oy); c.setLineDash([]);
      c.fillStyle = da(1); disc(c, x, y, 6); c.strokeStyle = pa(0.95 * a); c.lineWidth = 1.5; ring(c, x, y, 6); c.fillStyle = pa(0.95 * a); c.beginPath(); c.arc(x, y, 6, -Math.PI / 2, Math.PI / 2, x > G.ox); c.fill();
      tx(c, '1월', G.ox - G.orx - 8, G.oy, 11, 's', pa(0.45), 'right', 'middle'); tx(c, '7월', G.ox + G.orx + 8, G.oy, 11, 's', pa(0.45), 'left', 'middle');
    },
    lab: function (p, S, Z) {
      var b = E.vb, G = S.G, B, P, i, q, sel, e, W = E.W, live = !E.plate, xr, rb = roBox(S), yy, sc;
      if (!G) return; B = G.B; P = G.P; sel = S.sel; e = EV[sel]; xr = G.wide ? B.x + B.w : W;
      yy = B.x + B.w - 2 > rb.x - 4 ? Math.max(B.y + 12, rb.b + 12) : B.y + 12; // 읽기 창 밑으로 들어가지 않게
      lb(S, 'warn', B.x + 2, B.y + 12, {});
      lb(S, 'nyr', B.x + B.w - 2, yy, { a: 'r', t: '잰 햇수 ' + G.ny + '년 (시뮬레이션용)' });
      lb(S, 'years', B.x + B.w - 2, yy + 21, { a: 'r', t: '해마다 잰 점 ' + 8 * G.ny + '개' });
      for (i = 0; i < 8; i++) { q = S.q[i]; if (q && q[0] > 30 && q[0] < xr - 20 && q[1] > B.y + 40 && q[1] < G.oy - G.ory - 24) lb(S, TG[i].key, q[0], q[1] + 22 + (G.K > 3 ? 14 : 0), { a: 'c' }); }
      if (G.w1 > 0.7 && S.q[0]) lb(S, 'par', G.cx, G.cy + TG[0].pw * B.w * 0.3 * G.K + 26, { a: 'c' });
      q = S.q[4]; if ((p < 0.2 || G.w2 > 0.7 || p > 0.94) && q && q[0] > 30 && q[0] < xr - 20) lb(S, 'bar', q[0], Math.max(q[1] - 24, B.y + 36), { a: 'c' });
      // 문헌 측정값 난
      lb(S, 'not', P.x, P.y + (G.wide ? 12 : 10), {});
      sc = G.wide || !live ? 1 : Math.min(1, (P.w - 8) / ((S.lbs.vend.w || 270) + (S.lbs.evn.w || 100))); // 좁은 화면: 한 줄에 둘이 들어가도록 줄임
      lb(S, 'vend', P.x, P.y + (G.wide ? 36 : 31), { s: sc, fit: true }); lb(S, 'third', P.x + P.w, P.y + (G.wide ? 57 : 52), { a: 'r' });
      lb(S, 'evn', G.wide ? P.x : P.x + P.w - (S.lbs.evn.w || 100) * sc, P.y + (G.wide ? 78 : 31), { t: '문헌 측정값 ' + S.n + '건', s: sc * (p >= 0.75 ? 0.75 + 0.25 * Math.min(1.25, S.hit) : 1), fit: true });
      if (G.wide) { for (i = 0; i < NE; i++) if (p >= pfill(i) || !live) lb(S, KE[i], P.x + 16, P.y + 102 + 21 * i, {}); lb(S, 'axis', P.x, P.y + 254, {}); }
      else if (p >= pfill(sel) || !live) lb(S, KE[sel], P.x, P.y + 73, {});
      ro(S, '<b>' + (sel + 1) + ' · ' + esc(e.name) + '</b> ' + e.score.toFixed(1) + '% · ' + (e.side === 'v' ? '개발사 발표' : '제3자 측정') + '<br>' + esc(e.cond) + ' · 측정 ' + esc(e.who) + ' · 발표 ' + e.date + ' ' + vdh('ok', [e.src]));
    },
    alt: function (p, S) {
      var G = S.G, e = EV[S.sel || 0];
      return '제8야 연주시차. ' + magName(zoomOf(SC.n8, p)) + '. 별 여덟 가운데 가까운 넷(' + D.SELF.near.join(', ') + ')은 지구를 옮기면 크게 흔들리고 먼 넷(' + D.SELF.far.join(', ') + ')은 거의 움직이지 않음. 자기 평가이며 객관 지표가 아님. 잰 햇수 ' + (G ? G.ny : 1) + '년(시뮬레이션용), 오차 막대는 햇수의 제곱근에 반비례해 줄어듦.'
        + ' 기록판: 문헌 측정값 ' + (S.n || 0) + '/' + NE + '건이 참. 고른 기둥 ' + e.name + ' ' + e.score.toFixed(1) + '%, ' + (e.side === 'v' ? '개발사 발표' : '제3자 측정') + '.';
    },
    tap: function (x, y, S) { var G = S.G, i; if (!G) return; if (y > G.ys1 - 20 && y < G.ys0 + 24) for (i = 0; i < NE; i++) if (x >= G.cols[i] && x < G.cols[i] + G.cw) setH(S, 'col', i); },
    drag: function (dx, S) { var G = S.G; if (!G) return; S.ef = cl((S.ef != null ? S.ef : S.h.earth || 0) + dx * 100 / (2 * G.orx), 0, 100); setH(S, 'earth', S.ef); },
    on: function (k, S) { if (k === 'earth') S.ef = S.h.earth; }
  });
})();

// ---- 제9야: 광자 계수 건판
(function () {
  var V = D.V, DIM = D.SELF.dim, CA = D.CAUTIONS, ND = DIM.length, RB = 0.12, AP = 21, TMAX = 30, TT = V.ttft, KD = ['d0', 'd1', 'd2', 'd3', 'd4', 'd5'],
    LAM = [160, 110, 70, 45, 30, 20, 1.9, 1.75, 1.62, 1.52, 1.44, 1.36], PON = [0, 0, 0.1, 0.18, 0.26, 0.34], // 별 열둘의 광자율(설명용): 밝은 여섯과 어두운 여섯
    UV = [[0.13, 0.18], [0.52, 0.1], [0.9, 0.24], [0.08, 0.5], [0.74, 0.66], [0.94, 0.9], [0.3, 0.32], [0.68, 0.3], [0.46, 0.52], [0.42, 0.78], [0.6, 0.9], [0.84, 0.48]], CT = 8,
    DW = ['r', 'l', 'r', 'r', 'l', 'l'], DN = ['a', 'a', 'b', 'r', 'r', 'b']; // 약점 표찰이 별의 어느 쪽에 적히는지 (넓은 화면 / 좁은 화면)
  function sky9(p) { return 1 - 0.75 * p; } // 하늘 밝기 B(p): 박명이 깊어지며 1/4까지 (시뮬레이션용)
  function snr(i, T, B) { return Math.sqrt(T) * LAM[i] / Math.sqrt(LAM[i] + AP * RB * B); }
  function mixr(a, b, t) { return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), w: lerp(a.w, b.w, t), h: lerp(a.h, b.h, t) }; }
  function geo(p, S, b) {
    var wide = b.w >= 700 && b.w >= b.h, e1 = sseg(p, 0.02, 0.25), e2 = sseg(p, 0.27, 0.5), pw, ph, PLf, NEi, PL0, PL1, NE1, PL, NE, Kc, K, w, tx0, ty0, cx, cy; // 세로로 긴 화면은 위아래 배치, 가로 배치는 왼쪽 난에 표찰이 들어갈 너비(316px)를 남김
    if (wide) { pw = Math.min(b.w * 0.76, (b.h - 4) * 1.6, b.w - 332); ph = pw / 1.6; PLf = { x: b.x1 - pw, y: b.y0 + (b.h - ph) / 2, w: pw, h: ph }; w = b.w - pw - 16; NEi = { x: b.x0, y: b.y0, w: w, h: w / 1.6 }; }
    else { w = cl(b.h * 0.18, 48, b.w * 0.42 / 1.6); ph = Math.max(110, Math.min(b.w / 1.6, b.h - w - 190)); pw = ph * 1.6; PLf = { x: b.cx - pw / 2, y: b.y1 - ph, w: pw, h: ph }; NEi = { x: b.x0, y: b.y0, w: w * 1.6, h: w }; } // 맨눈 창과 건판 사이에 주의 넉 줄과 셔터 지연 눈금(칸 15)이 들어갈 190px을 남김
    PL0 = { w: b.w * (wide ? 0.26 : 0.4) }; PL0.h = PL0.w / 1.6; PL0.x = b.x1 - PL0.w - 8; PL0.y = b.y1 - PL0.h - 8;
    PL1 = wide ? { x: b.cx + 8, w: b.w / 2 - 8 } : { w: Math.min(b.w, b.h * 0.8) }; PL1.h = PL1.w / 1.6; if (!wide) PL1.x = b.cx - PL1.w / 2; PL1.y = wide ? b.cy - PL1.h / 2 : b.y1 - PL1.h;
    NE1 = wide ? { x: b.x0, y: b.y0, w: b.w / 2 - 8, h: b.h } : { x: b.x0, y: b.y0, w: b.w, h: b.h - PL1.h - 10 };
    PL = mixr(mixr(PL0, PL1, e1), PLf, e2); NE = mixr(mixr({ x: b.x0, y: b.y0, w: b.w, h: b.h }, NE1, e1), NEi, e2);
    Kc = 0.6 * E.S / (9 * PLf.w / 64); K = kf(p, [[0.62, 1], [0.75, Kc], [0.82, Kc], [0.92, 1]], true); w = kf(p, [[0.62, 0], [0.75, 1], [0.82, 1], [0.92, 0]]);
    cx = PL.x + PL.w / 2; cy = PL.y + PL.h / 2; tx0 = PL.x + UV[CT][0] * PL.w; ty0 = PL.y + UV[CT][1] * PL.h;
    return { wide: wide, e1: e1, e2: e2, PL: PL, NE: NE, K: K, cx: cx, cy: cy, camx: tx0 - (tx0 - cx) * (1 - w) / K, camy: ty0 - (ty0 - cy) * (1 - w) / K, B: sky9(p), my: NE.y + NE.h };
  }
  // 건판의 격자 히스토그램: 누적 노출 T와 하늘 밝기 B로 시드 고정 표본을 뽑음 (같은 T, B면 언제나 같은 그림)
  function counts(S, T, B) {
    var gw = E.tier > 1 ? 128 : 64, gh = gw * 40 / 64, n = gw * gh, f = gw / 64, key = gw + '|' + T.toFixed(2) + '|' + B.toFixed(3), i, s, x, y, x0, y0, sg = 1.3 * f, r, d, mu, k, pm, cdf, u, bg = RB * B / (f * f);
    if (S.ck === key) return S.cnt;
    if (!S.cnt || S.cnt.length !== n) {
      S.cnt = new Uint16Array(n); S.rate = new Float32Array(n); S.gw = gw; S.gh = gh;
      for (s = 0; s < 12; s++) { // 별마다 둥근 상(가우스)을 깔아 둠
        x0 = UV[s][0] * gw; y0 = UV[s][1] * gh; r = Math.ceil(sg * 3.2);
        for (y = Math.max(0, Math.floor(y0 - r)); y <= Math.min(gh - 1, Math.ceil(y0 + r)); y++) for (x = Math.max(0, Math.floor(x0 - r)); x <= Math.min(gw - 1, Math.ceil(x0 + r)); x++) {
          d = ((x + 0.5 - x0) * (x + 0.5 - x0) + (y + 0.5 - y0) * (y + 0.5 - y0)) / (2 * sg * sg); S.rate[y * gw + x] += LAM[s] * Math.exp(-d) / (TAU * sg * sg);
        }
      }
    }
    for (i = 0; i < n; i++) {
      mu = (S.rate[i] + bg) * T; if (mu <= 0) { S.cnt[i] = 0; continue; }
      if (mu < 10) { u = h2(9001, i); k = 0; pm = Math.exp(-mu); cdf = pm; while (u > cdf && k < 60) { k++; pm *= mu / k; cdf += pm; } S.cnt[i] = k; }
      else S.cnt[i] = Math.max(0, Math.round(mu + (h2(9002, i) + h2(9003, i) + h2(9004, i) - 1.5) * 2 * Math.sqrt(mu)));
    }
    S.ck = key; return S.cnt;
  }
  def('n9', { rl: 3,
    no: '9', noP: [0.02, 0.12], flip: true,
    Z: [[0, 1], [0.14, 1], [0.25, 4], [0.36, 4], [0.5, 15], [0.62, 15], [0.75, 120], [0.82, 120], [0.92, 15], [1, 15]],
    big: big('n9', [0.5, 0.55, 0.6, 0.66], { box: function (b, p) { var G = geo(Math.max(p, 0.5), st('n9'), b), w = G.wide; return { cx: G.PL.x + G.PL.w / 2, cy: G.PL.y + G.PL.h * (w ? 0.38 : 0.3), w: G.PL.w, h: G.PL.h * (w ? 0.7 : 0.56) }; } }),
    sky: function (p, S, Z) { return { k: 1, a: 0.85, lim: 0.6 * (1 - p) }; },
    far: function (c, p, S, o) { // 가림막과 건판 바탕은 원경에: 거대한 숫자가 그 위에 감광됨
      var G = geo(p, S, E.vb), PL = G.PL, NE = G.NE;
      c.fillStyle = da(sseg(p, 0.01, 0.1)); c.beginPath(); c.rect(-2, -12, E.W + 4, E.H + 24); c.rect(NE.x, NE.y, NE.w, NE.h); c.fill('evenodd');
      c.fillStyle = da(1); c.fillRect(PL.x - 6, PL.y - 6, PL.w + 12, PL.h + 12);
    },
    mid: function (c, p, S, Z) {
      var b = E.vb, W = E.W, H = E.H, live = !E.plate, G = geo(p, S, b), PL = G.PL, NE = G.NE, K = G.K, B = G.B, T, cnt, gw, gh, cs, i, j, x, y, n, m, g, s, a, q, x0, x1, y0, y1, rs, nref, hit, fd = 0, L, t, gf;
      function TX(v) { return G.cx + (v - G.camx) * K; } function TY(v) { return G.cy + (v - G.camy) * K; }
      if (live && S.open) { if (E.vn > 0.03) S.open = false; else { S.T = Math.min(TMAX, (S.T || 0) + E.dt); poke(0.3); } } // 셔터는 누르고 있는 동안만 열리고, 화면이 구르면 닫힘
      T = live ? S.T || 0 : 12; S.G = G; S.Tn = T; if (live && T > 0) memo('expo', T.toFixed(1) + '초');
      if (!S.found) S.found = [];
      for (i = 0; i < ND; i++) { if (live && snr(6 + i, T, B) >= 3) S.found[i] = true; if (S.found[i] || !live) fd++; } // 적힌 약점은 되감아도 남음
      S.fd = fd; hit = S.hit = ev(S, 'c14', p >= 0.5);
      // 맨눈 창: 둘레는 어두운 면이 가리고, 창 안은 낱알 잡음과 밝은 별뿐
      n = Math.round([1500, 2400, 3400][E.tier] * B * (NE.w * NE.h) / (b.w * b.h)); c.fillStyle = pa(0.42);
      for (i = 0; i < n; i++) c.fillRect(NE.x + h2(91, i) * NE.w, NE.y + h2(92, i) * NE.h, 1.3, 1.3);
      c.fillStyle = pa(0.05 * B); c.fillRect(NE.x, NE.y, NE.w, NE.h);
      for (i = 0; i < 6; i++) { a = sseg(p, PON[i], PON[i] + 0.06); if (PON[i] === 0) a = 1; if (a > 0.01) star(c, NE.x + UV[i][0] * NE.w, NE.y + UV[i][1] * NE.h, lerp(2.8, 1.6, G.e2) * (1 - 0.07 * i), 1, 930 + i, a * 0.95); }
      c.strokeStyle = pa(0.4 * sseg(p, 0.01, 0.1)); c.lineWidth = 1; c.strokeRect(NE.x + 0.5, NE.y + 0.5, NE.w - 1, NE.h - 1);
      if (G.e2 > 0.5) tx(c, '맨눈 창', NE.x + 6, NE.y + NE.h - 9, 11, 's', pa(0.55 * (G.e2 - 0.5) * 2), 'left', 'middle');
      // 건판: 틀과 격자 히스토그램
      c.strokeStyle = pa(live && S.open ? 1 : 0.5); c.lineWidth = live && S.open ? 2 : 1; c.strokeRect(PL.x - 5.5, PL.y - 5.5, PL.w + 11, PL.h + 11); c.strokeStyle = pa(0.22); c.lineWidth = 1; c.strokeRect(PL.x - 0.5, PL.y - 0.5, PL.w + 1, PL.h + 1);
      c.save(); c.beginPath(); c.rect(PL.x, PL.y, PL.w, PL.h); c.clip();
      cnt = counts(S, T, B); gw = S.gw; gh = S.gh; gf = gw / 64; cs = PL.w / gw * K; s = cl(cs * 0.16, 1.2, 4.2);
      x0 = Math.max(0, Math.floor((G.camx - PL.w / 2 / K - PL.x) / (PL.w / gw))); x1 = Math.min(gw - 1, Math.ceil((G.camx + PL.w / 2 / K - PL.x) / (PL.w / gw)));
      y0 = Math.max(0, Math.floor((G.camy - PL.h / 2 / K - PL.y) / (PL.h / gh))); y1 = Math.min(gh - 1, Math.ceil((G.camy + PL.h / 2 / K - PL.y) / (PL.h / gh)));
      if (cs > 14) { c.strokeStyle = pa(0.1 * sseg(cs, 14, 30)); c.lineWidth = 1; c.beginPath(); for (i = x0; i <= x1 + 1; i++) { x = TX(PL.x + i * PL.w / gw); c.moveTo(x, PL.y); c.lineTo(x, PL.y + PL.h); } for (j = y0; j <= y1 + 1; j++) { y = TY(PL.y + j * PL.h / gh); c.moveTo(PL.x, y); c.lineTo(PL.x + PL.w, y); } c.stroke(); }
      c.fillStyle = pa(0.9);
      for (j = y0; j <= y1; j++) for (i = x0; i <= x1; i++) {
        n = cnt[j * gw + i]; if (!n || (i >= 2 * gf && i < 11 * gf && j >= gh - 11 * gf && j < gh - 2 * gf)) continue; x = TX(PL.x + i * PL.w / gw); y = TY(PL.y + j * PL.h / gh); q = j * gw + i; m = n > 6 ? 6 : n;
        if (n > 6) { c.fillStyle = pa(Math.min(0.85, n / 70)); c.fillRect(x, y, cs + 0.5, cs + 0.5); c.fillStyle = pa(0.9); }
        for (g = 0; g < m; g++) c.fillRect(x + h2(q, 40 + g) * (cs - s), y + h2(q, 60 + g) * (cs - s), s, s);
      }
      for (i = 0; i < ND; i++) if (S.found[i] || !live) { c.strokeStyle = pa(0.5); c.lineWidth = 1; ring(c, TX(PL.x + UV[6 + i][0] * PL.w), TY(PL.y + UV[6 + i][1] * PL.h), 3.4 * PL.w / 64 * K); }
      a = sseg(K, 1.4, 2.4); if (a > 0.01) { // 접사: 어두운 별 하나의 자리
        x = TX(PL.x + UV[CT][0] * PL.w); y = TY(PL.y + UV[CT][1] * PL.h); q = 2.6 * PL.w / 64 * K;
        c.strokeStyle = pa(0.45 * a); c.lineWidth = 1; c.setLineDash([5, 6]); ring(c, x, y, q); c.setLineDash([]);
        tx(c, '어두운 별 하나의 자리 · 측광 구멍 (시뮬레이션용)', x, y + q + 16, 12, 's', pa(0.45 * a), 'center', 'middle');
      }
      // 귀퉁이의 기준 칸: 1초 견본. 낱알 하나가 1토큰
      rs = 9 * PL.w / 64; x = TX(PL.x + 2 * PL.w / 64); y = TY(PL.y + PL.h - 2 * PL.w / 64 - rs); rs *= K; S.rf = [x, y, rs];
      nref = Math.round(V.speed * (live ? seg(p, 0.25, 0.5) : 1)); c.strokeStyle = pa(0.75); c.lineWidth = 1 + (p >= 0.5 ? 1.5 * (hit - 1) * (hit - 1) * 6 : 0); c.strokeRect(x + 0.5, y + 0.5, rs - 1, rs - 1);
      c.fillStyle = pa(0.95); g = cl(rs / 46, 1.3, 4); for (i = 0; i < nref; i++) c.fillRect(x + 3 + h2(95, i) * (rs - 6 - g), y + 3 + h2(96, i) * (rs - 6 - g), g, g);
      c.restore(); S.nref = nref;
      if (live && T <= 0 && PL.w > 260 && K < 1.2) tx(c, '건판을 누르고 있는 동안 셔터가 열림', PL.x + PL.w / 2, PL.y + PL.h * 0.3, 13, 's', pa(0.5 * (1 - sseg(p, 0.5, 0.56) * (1 - sseg(p, 0.64, 0.7)))), 'center', 'middle');
      // 가장자리 난: 하늘 밝기, 문헌이 밝힌 주의, 셔터 지연의 눈금
      a = G.e2; y = G.my; x = NE.x; S.dl = null;
      if (a > 0.02) {
        L = G.wide ? [x, y + 8, NE.w, 132, 21] : [x + NE.w + 10, NE.y + 6, b.x1 - x - NE.w - 10, 34, 17];
        c.strokeStyle = pa(0.35 * a); c.lineWidth = 1; c.strokeRect(L[0] + 0.5, L[1] + 0.5, L[2] - 1, 5); c.fillStyle = pa(0.8 * a); c.fillRect(L[0] + 1, L[1] + 1, (L[2] - 2) * B, 4);
        for (i = 0; i < CA.length; i++) tx(c, CA[i].t + ' 「성표 대조」 ' + CA[i].src, x + 2, y + L[3] + L[4] * i, G.wide ? 12 : 11, 's', pa(0.8 * a), 'left', 'middle');
        y += L[3] + L[4] * CA.length + (G.wide ? 44 : 26); t = Math.min(G.wide ? NE.w : b.w, 296) - 8;
        if (y + 54 < (G.wide ? b.y1 : PL.y)) { // 눈금과 그 아래 두 줄이 들어갈 자리가 있을 때만
          S.dl = [x + 4, y, t];
          c.strokeStyle = pa(0.6 * a); ln(c, x + 4, y, x + 4 + t, y); for (i = 0; i <= 8; i++) ln(c, x + 4 + t * i / 8, y - 5, x + 4 + t * i / 8, y);
          c.fillStyle = pa(0.95 * a); for (i = 0; i < TT.length; i++) { q = x + 4 + t * TT[i][1] / 240; c.beginPath(); c.moveTo(q, y + 2); c.lineTo(q - 4, y + 9); c.lineTo(q + 4, y + 9); c.closePath(); if (i === 0 || i === TT.length - 1) c.fill(); else { c.strokeStyle = pa(0.6 * a); c.stroke(); } }
        }
      }
    },
    lab: function (p, S, Z) {
      var b = E.vb, G = S.G, PL, NE, K, i, x, y, live = !E.plate, T, q, u, d;
      if (!G) return; PL = G.PL; NE = G.NE; K = G.K; T = S.Tn;
      function TX(v) { return G.cx + (v - G.camx) * K; } function TY(v) { return G.cy + (v - G.camy) * K; }
      lb(S, 'expo', PL.x + 8, PL.y + 14, { t: '누적 노출 ' + T.toFixed(1) + '초' });
      if (p >= 0.25) lb(S, 'found', PL.x + PL.w - 8, PL.y + 14, { a: 'r', t: '찍힌 어두운 별 ' + S.fd + '/' + ND });
      for (i = 0; i < ND; i++) if (S.found[i] || !live) { // 넘는 순간 그 별 옆에 적히는 약점의 이름
        u = UV[6 + i]; x = TX(PL.x + u[0] * PL.w); y = TY(PL.y + u[1] * PL.h); q = 4.5 * PL.w / 64 * K;
        d = (G.wide ? DW : DN)[i];
        if (x > PL.x + 8 && x < PL.x + PL.w - 8 && y > PL.y + 8 && y < PL.y + PL.h - 8) { lb(S, KD[i], x + (d === 'r' ? q : d === 'l' ? -q : 0), y + (d === 'a' ? -q - 4 : d === 'b' ? q + 4 : 0), { a: d === 'r' ? 'l' : d === 'l' ? 'r' : 'c' }); lbCap(S, KD[i]); }
      }
      if (S.rf && p >= 0.25 && K < 1.3) {
        lb(S, 'ref', S.rf[0], S.rf[1] - 12, { t: '기준 칸 · 1초에 ' + S.nref + '알' }); if (p >= 0.5 || !live) lb(S, 'c14', S.rf[0], S.rf[1] - 33, { s: 0.7 + 0.3 * Math.min(1.25, S.hit) });
        for (i = 0; i < ND; i++) if (lbHit(S, KD[i], 'c14')) lb(S, KD[i], Math.max(TX(PL.x + UV[6 + i][0] * PL.w) - 6, S.rf[0] + S.lbs.ref.w + 8), S.rf[1] - 12, {}); // 기준 칸의 긴 표찰(칸 14)과 겹친 이름은 그 아랫줄의 빈자리로
      }
      if (G.e2 > 0.6) {
        y = G.my; x = NE.x;
        if (G.wide) { lb(S, 'skyb', x, y + 28, {}); lb(S, 'snr', x, y + 52, {}); lb(S, 'selfn', x, y + 76, {}); lb(S, 'cau', x, y + 108, {}); }
        else { q = x + NE.w + 10; lb(S, 'skyb', q, NE.y + 24, {}); lb(S, 'snr', q, NE.y + 44, {}); if (NE.h > 76) lb(S, 'selfn', q, NE.y + 66, {}); lb(S, 'cau', x, y + 14, {}); }
        if (S.dl) { lb(S, 'delay', S.dl[0] - 4, S.dl[1] - 20, {}); lb(S, 'c15a', S.dl[0] - 4, S.dl[1] + 22, {}); lb(S, 'c15b', S.dl[0] - 4, S.dl[1] + (G.wide ? 43 : 42), {}); }
      }
      ro(S, (live && S.open ? '<b>셔터 열림</b>' : '<b>셔터 닫힘</b>') + ' · 누적 노출 ' + T.toFixed(1) + '초 · 찍힌 어두운 별 ' + S.fd + '/' + ND + '<br>밝은 별은 1초 안에, 어두운 별은 하늘이 어두울 때 6–10초를 눌러야 찍힘 <span class="sim">시뮬레이션용</span>');
    },
    alt: function (p, S) {
      var T = S.Tn || 0, a = [], i; for (i = 0; i < ND; i++) if (S.found && S.found[i]) a.push(DIM[i]);
      return '제9야 노출을 늘리면 보이는 별. ' + magName(zoomOf(SC.n9, p)) + '. ' + (p < 0.25 ? '맨눈 창은 낱알 잡음으로 뿌옇고 밝은 별 둘뿐, 건판은 작은 틀.' : p < 0.5 ? '낱알이 성기어지며 밝은 별이 켜지고 건판 틀이 커짐. 기준 칸에 1초 견본이 찍히는 중.' : p < 0.62 ? '건판이 화면 전체. 기준 칸의 1초 견본 ' + V.speed + '알, 칸 14는 ' + V.speed + ' 토큰/초(제3자 측정).' : p < 0.9 ? '은 입자 접사. 어두운 별 하나의 자리, 신호와 잡음이 낱알 단위로 섞여 있음.' : '건판 전체. 어두운 별은 건판에만 떠오르고 맨눈 창에는 없음.')
        + ' 누적 노출 ' + T.toFixed(1) + '초. 찍힌 어두운 별 ' + a.length + '/' + ND + (a.length ? ': ' + a.join(', ') + '(자기 평가).' : '.');
    },
    hold: function (on, S) { S.open = !!on; if (on) poke(0.5); },
    down: function (x, y, S) { var G = S.G; if (G && x >= G.PL.x && x <= G.PL.x + G.PL.w && y >= G.PL.y && y <= G.PL.y + G.PL.h) S.open = true; },
    up: function (S) { S.open = false; }
  });
})();

// ---- 제10야: 엄폐 계시기. 앞 다섯 단계는 달이 지나간 거리, 뒤 여섯은 빛의 길을 따라 물러난 배율
var N10 = (function () {
  var NT = DV.ds2, NF = DV.d12, EPS = 0.012, DR = 9,
    LG = [[0.5, 0], [0.58, 0], [0.64, 1], [0.68, 1], [0.74, 2], [0.78, 2], [0.84, 3], [1, 3]];
  // 달 중심의 가로 자리(별 기준, R 단위). 가리는 동안은 등속이라 T = 2·√(R² − b²) / v 가 그대로 성립함
  function um(p) { return p < 0.2 ? kf(p, [[0, -9], [0.08, -8], [0.2, -1]]) : p <= 0.48 ? -1 + (p - 0.2) / 0.12 : kf(p, [[0.48, 4 / 3], [0.95, 2.6], [1, 3.2]]); }
  function limb(th) { return 1 + EPS * (0.5 * Math.sin(37 * th + 1.3) + 0.3 * Math.sin(91 * th + 0.4) + 0.2 * Math.sin(173 * th + 2.2)); } // 가장자리의 산과 골
  function bOf(S) { return (S.h.b || 0) / 100 * 1.04; }
  function hid(u, bb) { return Math.hypot(u, bb) < limb(Math.atan2(-bb, -u)); }
  function fmtD(v) { return String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function obsPt(b) { return [b.x0 + b.w * 0.16, b.y1 - 14 - DR]; }
  function cam(p, S, b) { // 하늘 보기의 사진기: 별 → 잠입 자리의 가장자리 → 달 전체 → 다시 별
    var bb = bOf(S), u = um(p), in1 = Math.abs(bb) < 1, cb = in1 ? Math.sqrt(1 - bb * bb) : 0,
      K = kf(p, [[0, 0.07], [0.08, 0.07], [0.14, 1.2], [0.18, 1.2], [0.22, 4], [0.28, 4], [0.32, 0.3], [0.4, 0.3], [0.43, 1.2], [0.56, 1.2], [0.9, 0.07], [1, 0.07]], true) * E.S,
      w3 = sseg(p, 0.18, 0.22) * (1 - sseg(p, 0.28, 0.32)), w4 = sseg(p, 0.28, 0.32) * (1 - sseg(p, 0.4, 0.43)),
      lx = in1 ? u + cb : u, ly = in1 ? 0 : bb - (bb > 0 ? 1 : -1), sl = sseg(p, 0.48, 0.56) * (1 - sseg(p, 0.95, 1));
    return { K: K, u: u, bb: bb, cb: cb, in1: in1, w3: w3, w4: w4, lx: lx, ly: ly, sl: sl, tx: w3 * lx + w4 * u, ty: w3 * ly + w4 * bb,
      ax: b.cx + b.w * kf(p, [[0, 0.25], [0.08, 0.25], [0.18, 0.17], [0.22, 0], [0.4, 0], [0.43, -0.08], [0.56, -0.08], [0.9, -0.05], [1, -0.05]]) - sl * E.W * 1.06,
      ay: b.cy + b.h * kf(p, [[0, -0.04], [0.08, -0.04], [0.18, 0], [0.56, 0], [0.9, -0.14], [1, -0.14]]) };
  }
  function pv(p, b) { // 빛의 길 보기: 화면 절반이 10^lg일. 관측소 자리를 닻으로 삼아 열 배씩 물러남
    var lg = kf(p, LG), half = Math.pow(10, lg), s = 0.5 * b.w / half, xo = b.x0 + b.w * kf(p, [[0.5, 0.72], [0.68, 0.72], [0.76, 0.88], [0.79, 0.88], [0.84, 0.58], [1, 0.58]]) + (1 - sseg(p, 0.48, 0.56)) * E.W * 1.06;
    return { lg: lg, half: half, s: s, ax: xo - NT * s, bx: xo, y: b.y0 + b.h * 0.7 };
  }
  function ends(p, S, b, C) { // 빛의 길의 두 끝: 별(칸 2)과 관측소(조사일). 마지막 단계에서 하늘 속 자리로 옮겨 앉음
    var P = pv(p, b), e = sseg(p, 0.95, 1), O = obsPt(b);
    return { P: P, e: e, ax: lerp(P.ax, C.ax - C.tx * C.K, e), ay: lerp(P.y, C.ay - C.ty * C.K, e), bx: lerp(P.bx, O[0], e), by: lerp(P.y, O[1], e) };
  }
  function moon(c, mx, my, K) {
    var n = Math.round(cl(K * 1.3, 96, 2600)), i, th, r;
    c.beginPath(); for (i = 0; i <= n; i++) { th = i / n * TAU; r = K * limb(th); if (i) c.lineTo(mx + r * Math.cos(th), my + r * Math.sin(th)); else c.moveTo(mx + r * Math.cos(th), my + r * Math.sin(th)); }
    c.closePath(); c.fillStyle = ia(1); c.fill(); c.fillStyle = pa(0.065); c.fill(); c.strokeStyle = pa(0.26); c.lineWidth = 1; c.stroke(); // 어두운 면: 뒤의 별을 가림
    n = n >> 1; c.beginPath(); // 가는 호만 밝음 (왼쪽 가장자리)
    for (i = 0; i <= n; i++) { th = Math.PI / 2 + i / n * Math.PI; r = K * limb(th); c.lineTo(mx + r * Math.cos(th), my + r * Math.sin(th)); }
    for (i = n; i >= 0; i--) { th = Math.PI / 2 + i / n * Math.PI; c.lineTo(mx + K * 0.87 * Math.cos(th), my + K * Math.sin(th)); }
    c.closePath(); c.fillStyle = pa(0.9); c.fill();
  }
  function dome(c, x, y, r, al) { // 관측소: 반구 돔과 슬릿. 꼭대기가 빛이 닿는 자리
    if (al <= 0.01) return;
    c.fillStyle = da(al); c.strokeStyle = pa(0.85 * al); c.lineWidth = 1.2;
    c.beginPath(); c.moveTo(x - r, y + r); c.arc(x, y + r, r, Math.PI, 0); c.lineTo(x + r, y + r * 1.55); c.lineTo(x - r, y + r * 1.55); c.closePath(); c.fill(); c.stroke();
    ln(c, x, y, x, y + r * 0.85);
  }
  function ticks(c, ax, ay, bx, by, f, al, hs) { // 하루 한 눈금: 가는 눈금(칸 1 − 칸 2)과 굵은 눈금(조사일 − 칸 1). 빛이 지나간 데까지만 밝음
    var dx = (bx - ax) / NT, dy = (by - ay) / NT, L = Math.hypot(dx, dy) || 1, nx = dy / L, ny = -dx / L, lit = Math.floor(f + 1e-6), g, i, x, y, h, i0, i1, on, m;
    c.strokeStyle = pa(0.45 * al); c.lineWidth = 1; ln(c, ax, ay, bx, by);
    if (L < 1.3) { // 화소보다 촘촘하면 띠로 메움
      for (g = 0; g < 4; g++) {
        on = g < 2; i0 = g % 2 ? NF : 0; i1 = g % 2 ? NT : NF; h = (g % 2 ? 15 : 9) * hs; m = cl(lit, i0, i1); if (on) i1 = m; else i0 = m; if (i1 <= i0) continue;
        c.fillStyle = pa((on ? (g % 2 ? 0.95 : 0.78) : 0.2) * al); c.beginPath(); c.moveTo(ax + i0 * dx, ay + i0 * dy); c.lineTo(ax + i1 * dx, ay + i1 * dy); c.lineTo(ax + i1 * dx + nx * h, ay + i1 * dy + ny * h); c.lineTo(ax + i0 * dx + nx * h, ay + i0 * dy + ny * h); c.closePath(); c.fill();
      }
    } else for (g = 0; g < 4; g++) {
      on = g < 2; i0 = g % 2 ? NF + 1 : 1; i1 = g % 2 ? NT : NF; h = (g % 2 ? 15 : 9) * hs;
      c.strokeStyle = pa((on ? 0.95 : 0.22) * al); c.lineWidth = g % 2 ? cl(L * 0.5, 1.2, 2.6) : 1; c.beginPath();
      for (i = i0; i <= i1; i++) { if ((i <= lit) !== on) continue; x = ax + i * dx; y = ay + i * dy; if (x < -40 || x > E.W + 40 || y < -40 || y > E.H + 40) continue; c.moveTo(x, y); c.lineTo(x + nx * h, y + ny * h); }
      c.stroke();
    }
    if (f > 0.01 && f < NT - 0.01) { c.fillStyle = pa(0.25 * al); disc(c, ax + f * dx, ay + f * dy, 8); c.fillStyle = pa(0.95 * al); disc(c, ax + f * dx, ay + f * dy, 3); } // 빛의 머리
  }
  function skyDraw(c, p, S, b, Z, C) {
    var K = C.K, X0 = C.ax - C.tx * K, Y0 = C.ay - C.ty * K, mx = X0 + C.u * K, my = Y0 + C.bb * K, a, i, r, th0, d, e = S.re == null ? 1 : S.re, rs = zr(Z, [2.6, 3.4, 6, 14, 26]);
    a = sseg(p, 0.29, 0.33) * (1 - sseg(p, 0.46, 0.5));
    if (a > 0.01) { c.strokeStyle = pa(0.5 * a); c.lineWidth = 1; c.setLineDash([3, 7]); ln(c, mx - 1.7 * K, Y0, mx + 1.7 * K, Y0); c.setLineDash([]); } // 별의 경로
    moon(c, mx, my, K);
    if (a > 0.01) { c.strokeStyle = pa(0.42 * a); c.lineWidth = 1; c.setLineDash([3, 7]); ln(c, mx - Math.max(0, C.cb - 0.04) * K, Y0, mx + Math.max(0, C.cb - 0.04) * K, Y0); c.setLineDash([]); if (S.hd) { c.strokeStyle = pa(0.7 * a); ring(c, X0, Y0, 5); } } // 달 뒤를 지나는 점선
    if (S.va > 0.01) star(c, X0, Y0, rs, Z, 1003, S.va);
    a = cl(4 * Math.abs(e - 1), 0, 1) * 0.6; if (a > 0.01 && p > 0.3 && p < 0.56) { c.strokeStyle = pa(a); c.lineWidth = 1.5; ring(c, X0, Y0, rs * (2 + 2 * e)); } // 다시 나타나는 순간
    a = C.w3 * (1 - S.va); if (a > 0.01) { // 접사: 별이 사라진 자리의 회절 무늬 (정지 그림)
      th0 = Math.atan2(C.ly - C.bb, C.lx - C.u);
      for (i = 0; i < 4; i++) { r = K * (1 + EPS) + [0.012, 0.024, 0.034, 0.042][i] * E.S; d = 0.25 * E.S / r; c.strokeStyle = pa(a * [0.5, 0.36, 0.25, 0.16][i]); c.lineWidth = [3, 2.4, 1.8, 1.4][i]; c.beginPath(); c.arc(mx, my, r, th0 - d, th0 + d); c.stroke(); }
      tx(c, '회절 무늬 · 정지 그림', X0 + (C.lx - 0) * K + 0.07 * E.S * Math.cos(th0), Y0 + C.ly * K + 0.07 * E.S * Math.sin(th0) + 0.27 * E.S, 12, 's', pa(0.6 * a), 'center', 'middle');
    }
  }
  function pathDraw(c, p, S, b, C) {
    var en = ends(p, S, b, C), e = en.e, f = NT * seg(p, 0.5, 0.86), al = sseg(p, 0.47, 0.5), dx = (en.bx - en.ax) / NT, dy = (en.by - en.ay) / NT, L = Math.hypot(dx, dy) || 1,
      hs = cl(Math.pow(L / 8, 0.35), 1, 4.5), nx = dy / L, ny = -dx / L, x1 = en.ax + NF * dx, y1 = en.ay + NF * dy, h = 15 * hs, y, x0;
    S.en = en; S.f = f; S.hs = hs;
    c.strokeStyle = pa(0.4 * al); c.lineWidth = 1; c.setLineDash([2, 8]); ln(c, en.bx, en.by, en.bx + dx / L * 3000, en.by + dy / L * 3000); c.setLineDash([]); // 관측소 너머: 눈금 없는 길
    ticks(c, en.ax, en.ay, en.bx, en.by, E.plate && p >= 0.86 ? NT : f, al, hs);
    if (e < 0.99) star(c, en.ax, en.ay, 4.2, 15, 1003, al * (1 - e));
    c.strokeStyle = pa(0.9 * al); c.lineWidth = 1.2; ln(c, x1, y1, x1 + nx * (h + 22), y1 + ny * (h + 22)); // 첫 관측일(칸 1)의 표지
    c.fillStyle = pa(0.9 * al); c.beginPath(); c.moveTo(x1 + nx * (h + 22), y1 + ny * (h + 22)); c.lineTo(x1 + nx * (h + 13) + dx / L * 10, y1 + ny * (h + 13) + dy / L * 10); c.lineTo(x1 + nx * (h + 5), y1 + ny * (h + 5)); c.closePath(); c.fill();
    dome(c, en.bx, en.by, DR, al * (1 - e));
    if (e < 0.02) { // 두 토막의 괄호와 이름표로 가는 줄
      y = en.ay + DR * 1.55 + 18; x0 = Math.max(en.ax, -20); al *= sseg(p, 0.66, 0.7);
      c.strokeStyle = pa(0.7 * al); c.lineWidth = 1; ln(c, x0, y, x1 - 2, y); ln(c, x0, y - 4, x0, y + 4); ln(c, x1 - 2, y - 4, x1 - 2, y + 4);
      c.lineWidth = 2.4; ln(c, x1 + 2, y, en.bx, y); c.lineWidth = 1; ln(c, x1 + 2, y - 5, x1 + 2, y + 5); ln(c, en.bx, y - 5, en.bx, y + 5);
      if (en.ax > b.x0 - 10) { c.strokeStyle = pa(0.4 * sseg(p, 0.47, 0.5)); ln(c, en.ax, en.ay - 8, en.ax, en.ay - h - 50); }
    }
  }
  def('n10', {
    no: '10', noP: [0.01, 0.07], flip: true,
    Z: [[0, 1], [0.08, 1], [0.14, 50], [0.18, 50], [0.22, 120], [0.28, 120], [0.32, 15], [0.4, 15], [0.43, 50], [0.5, 50], [0.56, 15], [0.94, 15], [1, 1]],
    big: big('n10', [0.88, 0.93, 0.955, 0.985], { style: 'tick', box: function (b, p) { return E.plate ? { cx: b.x0 + b.w * 0.72, cy: b.y0 + b.h * 0.66, w: b.w * 0.52, h: b.h * 0.4 } : { cx: b.cx, cy: b.y0 + b.h * 0.34, w: b.w, h: b.h * 0.56 }; } }), // 건판: 빛의 길과 그 표찰을 비켜 오른쪽 아래에 찍음
    mag: function (p, S) { return p < 0.52 || p >= 0.95 ? '' : '빛의 길 · 화면 절반 = ' + fmtD(pv(p, E.vb).half) + '일'; },
    sky: function (p, S, Z) { var sl = sseg(p, 0.48, 0.56) * (1 - sseg(p, 0.95, 1)); return { k: lerp(kf45(Z), 1, sl), a: 1 - 0.45 * sl }; },
    mid: function (c, p, S, Z) {
      var b = E.vb, C = cam(p, S, b), hd = hid(C.u, C.bb), tg = hd ? 0 : 1, d;
      if (E.plate || S.fresh || S.va == null) S.va = tg; else if (S.va !== tg) { d = E.dt / 0.25; S.va += cl(tg - S.va, -d, d); poke(0.3); } // 드나듦은 p에 묶이되 1초에 두 번을 넘지 않게 늦춤
      S.re = ev(S, 're', C.in1 && Math.abs(C.bb) < 1 - EPS && C.u > C.cb * (1 + EPS));
      S.cf = ev(S, 'n', p >= 0.86);
      S.C = C; S.hd = hd;
      if (C.sl < 0.999) skyDraw(c, p, S, b, Z, C);
      if (p > 0.47) pathDraw(c, p, S, b, C); else S.en = null;
    },
    near: function (c, p, S, Z) {
      var b = E.vb, k = p < 0.5 ? kf45(Z) : 1 + (1 - sseg(p, 0.95, 1)) * 3, O = obsPt(b), off = (k - 1) * E.H * 0.9;
      if (off > E.H * 0.5) return;
      ridge(c, k, 1, 41); dome(c, O[0], O[1] + off, DR, 1);
    },
    lab: function (p, S, Z) {
      var b = E.vb, C = S.C, en = S.en, wide = b.w >= 700, live = !E.plate, K, X0, Y0, mx, my, x, y, bb, T, P, q, O, r0, gz, wx, wy, r3;
      if (!C) return; K = C.K; X0 = C.ax - C.tx * K; Y0 = C.ay - C.ty * K; mx = X0 + C.u * K; my = Y0 + C.bb * K; bb = C.bb; T = C.in1 ? 2 * C.cb : 0; gz = Math.abs(1 - Math.abs(bb)) <= EPS * 1.2;
      wx = b.x0 + 4; wy = b.y0 + 84;
      if (C.sl < 0.5 && p < 0.9) { // 하늘 보기
        if (K < 0.6 * E.S) { x = mx; y = my + (K < 0.15 * E.S ? K + 16 : K * 0.45); lb(S, 'moon', x, y, { a: 'c' }); wx = x; wy = y + 26; }
        else { x = mx < X0 ? b.x0 + b.w * 0.16 : b.x1 - b.w * 0.16; y = b.cy + b.h * 0.24; if (Math.hypot(x - mx, y - my) < K * 0.96) { lb(S, 'moon', x, y, { a: 'c' }); wx = x; wy = y + 26; } }
        if (X0 > b.x0 && X0 < b.x1 && (S.va > 0.5 || C.w4 > 0.5)) lb(S, 'star', X0 + 12, Y0 - 20, {});
        q = sseg(p, 0.29, 0.33) * (1 - sseg(p, 0.46, 0.5));
        if (q > 0.4 || (S.touched.b && p > 0.08 && p < 0.5)) {
          x = wide ? Math.min(mx + 1.12 * K, b.x1 - 300) : b.x0 + 4; y = wide ? Y0 - 16 : Math.min(my + K + 22, b.y1 - 40);
          lb(S, 'b', x, y, { t: '별의 경로 b = ' + bb.toFixed(2) + ' (시뮬레이션용)' }); lb(S, 'T', x, y + (wide ? 34 : 20), { t: 'T = 2·√(R² − b²) / v = ' + T.toFixed(2) + ' (시뮬레이션용)' });
        }
        if (S.what) lb(S, 'what', wx, wy, { a: wx === b.x0 + 4 ? 'l' : 'c' });
      } else if (S.what && p < 0.95) lb(S, 'what', b.x0 + 4, b.y0 + 84, {});
      if (en && p > 0.5 && p < 0.95) { // 빛의 길 보기
        P = en.P; y = P.y; r0 = y - 15 * S.hs;
        lb(S, 'scale', b.x0 + 4, b.y0 + 14, { t: '화면 절반 = ' + fmtD(P.half) + '일' }); lb(S, 'one', b.x0 + 4, b.y0 + 36, {}); lb(S, 'lit', b.x0 + 4, b.y0 + 58, { t: '밝아진 눈금 ' + Math.floor(S.f + 1e-6) + '/' + NT });
        if (p >= 0.56 && p < 0.9) lb(S, 'log', b.x1 - 4, b.y0 + 18, { a: 'r' });
        if (en.ax > b.x0 - 10) lb(S, 'dep', en.ax, r0 - 60, { a: en.ax > b.cx ? 'r' : 'l' });
        x = en.ax + NF * (en.bx - en.ax) / NT; if (x > b.x0 && x < b.x1) lb(S, 'c1', x, r0 - 36, { a: 'c' });
        if (en.bx < b.x1 + 40) lb(S, 'obs', en.bx, r0 - 14, { a: 'c' });
        if (wide) lb(S, 'after', Math.min(en.bx + 18, b.x1 - 150), y + 16, {}); else lb(S, 'after', b.x1 - 2, y + 38, { a: 'r' });
        if (p >= 0.7) { q = wide ? 0 : 22; x = cl(en.ax, b.x0 + 4, Math.max(b.x0 + 4, b.x1 - (wide ? 380 : 330))); r3 = b.y1 - 10 < y + 104 + q; lb(S, 'fine', x, r3 ? b.y1 - 48 : y + 56 + q, {}); lb(S, 'bold', x, r3 ? b.y1 - 29 : y + 78 + q, {}); if (p >= 0.86 || !live) lb(S, 'span', x, r3 ? b.y1 - 10 : y + 104 + q, { s: 0.7 + 0.3 * Math.min(1.25, S.cf) }); }
      }
      if (p >= 0.97) { // 맨눈: 달과 별과 빛의 길
        O = obsPt(b); q = NF / NT;
        lb(S, 'fine', b.x0 + 4, b.y0 + 14, {}); lb(S, 'bold', b.x0 + 4, b.y0 + 36, {}); lb(S, 'span', b.x0 + 4, b.y0 + 60, {});
        lb(S, 'dep', X0 - 12, Y0 - 22, { a: 'r' }); lb(S, 'c1', lerp(X0, O[0], q) + 16, lerp(Y0, O[1], q) - 2, {}); lb(S, 'obs', O[0] + 24, O[1] - 10, {}); lb(S, 'after', O[0] + 24, O[1] + 12, {});
      }
      ro(S, '<b>b = ' + bb.toFixed(2) + '</b> · T = 2·√(R² − b²) / v = ' + T.toFixed(2) + ' <span class="sim">시뮬레이션용</span>' + (gz ? ' · 스침' : C.in1 ? '' : ' · 비껴감') + '<br>가려진 길이 &gt; 0 · 가늠의 근거: 환경이 알려 준 날짜' + (S.what ? ' · 관측되지 않음. 달 뒤의 일은 적지 않음' : ''));
    },
    alt: function (p, S) {
      var C = S.C, bb = C ? C.bb : 0, T = Math.abs(bb) < 1 ? 2 * Math.sqrt(1 - bb * bb) : 0, s;
      s = p < 0.08 ? '맨눈. 가는 호만 밝은 달이 왼쪽, 별은 오른쪽.' : p < 0.18 ? '고배율. 달의 어두운 면이 별 쪽으로 덮어 옴.' : p < 0.3 ? '접사. 별은 사라지고 가장자리의 산과 골, 회절 무늬 네 가닥뿐.' : p < 0.4 ? '저배율. 달 전체와 달 뒤를 지나는 점선 경로.' : p < 0.48 ? '고배율. 반대쪽 가장자리에서 별이 다시 나타남.'
        : p < 0.58 ? '빛의 길로 돌아선 시선. 관측소 앞 하루 한 눈금이 화면 폭의 절반.' : p < 0.68 ? '열 배 물러남. 10일이 화면 폭의 절반.' : p < 0.78 ? '다시 열 배. 100일 배율의 눈금 줄에 첫 관측일(칸 1) 표지.' : p < 0.88 ? '다시 열 배. 1,000일 배율에 길 전체가 들고, 빛이 관측소에 닿아 ' + NT + '일이 확정됨.' : p < 0.95 ? '거대한 ' + NT + '일. 관측소 너머는 눈금 없는 길과 빈 괄호.' : '맨눈. 달과 별, ' + NT + '일의 빛의 길이 한 화면에.';
      return '제10야 가려진 동안. ' + s + ' 별의 경로 b ' + bb.toFixed(2) + ', 가려진 시간 T ' + T.toFixed(2) + '(시뮬레이션용). 밝아진 눈금 ' + Math.floor(NT * seg(p, 0.5, 0.86) + 1e-6) + '/' + NT + ': 가는 눈금 ' + NF + '(칸 1 − 칸 2), 굵은 눈금 ' + (NT - NF) + '(조사일 − 칸 1). 조사일 뒤는 (  )일.' + (S.what ? ' 관측되지 않음. 달 뒤의 일은 적지 않음.' : '');
    },
    act: function (k, S) { if (k === 'what') { S.what = true; poke(); } },
    vdrag: function (dy, S) { setH(S, 'b', (S.h.b || 0) - dy * 0.4); }
  });
  return {
    last: function (c, b) { // 제10야의 마지막 화면 (전환이 이어받음)
      var S = st('n10'), C = cam(1, S, b), O = obsPt(b), re = S.re; S.va = 1; S.re = 1; S.hd = false;
      skyDraw(c, 1, S, b, 1, C); pathDraw(c, 1, S, b, C); ridge(c, 1, 1, 41); dome(c, O[0], O[1], DR, 1); S.re = re;
    },
    days: function () { return [NT, NF]; }
  };
})();

// ---- 전환: 건판 교환. 차광판이 내려와 덮고, 긁힌 결이 다음 밤의 별 자리로 옮겨 앉음
(function () {
  var M = D.MAKING, NO = M.opened, NX = M.discarded, NT = DV.ds2, NF = DV.d12, NEXT = (D.SCENES.filter(function (s) { return s.id === 'n11'; })[0] || {}).group || '';
  function geo(p, b) {
    var dn = sseg(p, 0.18, 0.44), up = sseg(p, 0.62, 0.86);
    return { wide: b.w >= 700, fr: sseg(p, 0, 0.16), th: Math.max(10, E.S * 0.024), yb: -30 + (E.H + 60) * (dn - up), cov: dn - up, up: up };
  }
  function tgt(b) { return typeof n11Stars === 'function' ? n11Stars(E.plate || !BY.n11 ? b : BY.n11.vb) : []; }
  def('t3', {
    flip: true,
    big: big('t3', [0.5, 0.54, 0.6, 0.66], { box: function (b, p) { return b.w >= 700 ? { cx: b.x0 + b.w * 0.7, cy: b.cy - b.h * 0.04, w: b.w * 0.54, h: b.h * 0.62 } : { cx: b.cx, cy: b.y0 + b.h * 0.6, w: b.w, h: b.h * 0.3 }; } }),
    mag: function (p, S) { return p > 0.38 && p < 0.64 ? '접사 · 차광판의 긁힌 결' : ''; },
    sky: function (p, S, Z) { return p < 0.5 || !SC.n11 || !SC.n11.sky ? { k: 1, a: 1 } : SC.n11.sky(0, st('n11'), 1); },
    far: function (c, p, S, o) {
      var b = E.vb, G = geo(p, b), i, y;
      if (p < 0.5) N10.last(c, E.plate || !BY.n10 ? b : BY.n10.vb);
      if (G.yb > -20) { // 차광판: 얇은 금속판. 한쪽에서 덮어 오는 면
        c.fillStyle = da(1); c.fillRect(-2, -14, E.W + 4, G.yb + 14);
        c.strokeStyle = pa(0.05); c.lineWidth = 1; c.beginPath(); for (i = 0; i < 64; i++) { y = G.yb - 8 - h2(71, i) * (E.H + 20); if (y < -4) continue; c.moveTo(h2(72, i) * E.W * 0.5, y); c.lineTo(E.W * (0.5 + h2(73, i) * 0.5), y); } c.stroke();
        c.fillStyle = pa(0.1); c.fillRect(-2, G.yb - 7, E.W + 4, 7); c.fillStyle = pa(0.75); c.fillRect(-2, G.yb - 1.5, E.W + 4, 1.5);
      }
    },
    mid: function (c, p, S, Z) {
      var b = E.vb, G = geo(p, b), wide = G.wide, oy = G.yb - (E.H + 30), sp = 0.055 * E.S, ys = b.y0 + b.h * (wide ? 0.72 : 0.4), pan = b.w * 0.8 * seg(p, 0.34, 0.66), T = tgt(b), MT = Math.min(NT, T.length),
        px = cl(E.S * 0.13, 40, 128), i, x, y, h, e, n, g, k, row, sx, gap, hh, x0, y0, bold, tx0, ty0, th = G.th, d, w;
      S.G = G; S.hit = ev(S, 'conf', p >= 0.5);
      if (!S.w0) S.w0 = ($('#t3 .info [data-deco]') || {}).textContent || '';
      if (p > 0.5 && typeof n11Plates === 'function') { c.save(); c.beginPath(); c.rect(-2, G.yb, E.W + 4, E.H + 14 - G.yb); c.clip(); n11Plates(c, E.plate || !BY.n11 ? b : BY.n11.vb, 1); c.restore(); } // 다시 열린 하늘에 놓인 비교기의 시야
      // 긁힌 결: 제10야의 하루 눈금이 눌려 남은 것. 판과 함께 움직이다가 정해진 순서대로 별 자리로 옮겨 앉음
      for (i = 1; i <= NT; i++) {
        bold = i > NF; h = (bold ? 0.11 : 0.07) * E.S; x = b.x0 + 30 + i * sp - pan; y = ys + oy;
        e = i <= MT ? sseg(p, 0.66 + 0.2 * (i - 1) / MT, 0.74 + 0.2 * (i - 1) / MT) : 0;
        if (e <= 0) { if (y - h > G.yb || x < -10 || x > E.W + 10 || G.yb < -20) continue; c.strokeStyle = pa(bold ? 0.5 : 0.34); c.lineWidth = bold ? 2.4 : 1; ln(c, x, y - h / 2, x + 1.5, y + h / 2); continue; }
        tx0 = T[i - 1][0]; ty0 = T[i - 1][1]; x = lerp(cl(x, -20, E.W + 20), tx0, e); y = lerp(y, ty0, e); h *= (1 - e);
        if (h > 1) { c.strokeStyle = pa(0.5); c.lineWidth = bold ? 2.4 : 1; ln(c, x, y - h / 2, x + 1.5 * (1 - e), y + h / 2); }
        c.fillStyle = pa(0.9 * e); disc(c, x, y, (T[i - 1][2] || 1.4) * e);
      }
      if (G.yb > -20) {
        c.save(); c.beginPath(); c.rect(-2, -14, E.W + 4, G.yb + 12); c.clip();
        c.strokeStyle = pa(0.16); c.lineWidth = 1; ln(c, 0, ys + oy, E.W, ys + oy);
        // 분필 글씨: 노출 끝, 그리고 다음 묶음의 이름
        x0 = b.x0 + b.w * (wide ? 0.06 : 0.04); y0 = b.y0 + b.h * (wide ? 0.16 : 0.09) + oy;
        for (i = 0; i < 2; i++) { w = seg(p, 0.36 + 0.06 * i, 0.44 + 0.06 * i); if (E.plate && p >= 0.5) w = 1; if (w <= 0) continue; c.save(); c.beginPath(); c.rect(x0 - 10, y0 + i * px * 1.12 - px * 0.7, (wide ? b.w * 0.5 : b.w) * w + 10, px * 1.4); c.clip(); chalk(c, i ? NEXT : S.w0, x0, y0 + i * px * 1.12, px, 1, 'left', 83 + i); c.restore(); }
        // 귀퉁이의 분필 금: 연 문서 한 건에 한 금, 다섯씩 한 묶음. 버린 문서는 금 위에 가로 금
        hh = wide ? 30 : 22; sx = wide ? 8 : 6; gap = wide ? 13 : 10; x0 = b.x0 + b.w * (wide ? 0.06 : 0.04); y0 = b.y1 - (wide ? 64 : 84) + oy; S.tl = [x0, y0, hh, (5 * sx + gap) * (wide ? 10 : 5)];
        n = E.plate && p >= 0.5 ? NO : Math.round(NO * seg(p, 0.3, 0.47)); k = E.plate && p >= 0.5 ? NX : Math.round(NX * seg(p, 0.45, 0.5));
        c.lineCap = 'round';
        for (i = 0; i < n; i++) {
          g = Math.floor(i / 5); row = wide ? 0 : Math.floor(g / 5); x = x0 + (wide ? g : g % 5) * (5 * sx + gap) + (i % 5) * sx; y = y0 + row * (hh + 12);
          c.strokeStyle = pa(0.85); c.lineWidth = 2.2; ln(c, x + (h2(77, i) - 0.5) * 2.4, y, x + (h2(78, i) - 0.5) * 2.4, y + hh);
          if ((i * 13) % NO < NX && (i * 13) % NO < k) { c.lineWidth = 1.8; ln(c, x - sx * 0.48, y + hh * (0.4 + 0.2 * h2(79, i)), x + sx * 0.48, y + hh * (0.4 + 0.2 * h2(80, i))); }
        }
        c.lineCap = 'butt'; c.restore();
      }
      // 건판 홀더의 나무 틀: 하늘 둘레로 들어섬
      e = G.fr; if (e > 0.005) {
        d = 1 - e;
        for (i = 0; i < 4; i++) {
          x = i === 2 ? b.x0 - th - d * (b.x0 + th) : i === 3 ? b.x1 + d * (E.W - b.x1 + th) : b.x0 - th; y = i === 0 ? b.y0 - th - d * (b.y0 + th) : i === 1 ? b.y1 + d * (E.H - b.y1 + th) : b.y0 - th;
          w = i < 2 ? b.w + 2 * th : th; h = i < 2 ? th : b.h + 2 * th;
          c.fillStyle = da(1); c.fillRect(x, y, w, h); c.fillStyle = pa(0.07); c.fillRect(x, y, w, h);
          c.strokeStyle = pa(0.1); c.lineWidth = 1; c.beginPath(); for (g = 0; g < 4; g++) { k = (0.16 + 0.2 * g + 0.1 * h2(87 + i, g)) * th; if (i < 2) { c.moveTo(x, y + k); c.lineTo(x + w, y + k); } else { c.moveTo(x + k, y); c.lineTo(x + k, y + h); } } c.stroke();
          c.strokeStyle = pa(0.4); c.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
        }
      }
    },
    lab: function (p, S, Z) {
      var b = E.vb, G = S.G, t = S.tl, wide, y;
      if (!G) return; wide = G.wide;
      if (G.yb > b.y0 + 40 && G.yb < E.H + 20) lb(S, 'slide', b.x1 - 8, Math.min(G.yb, b.y1) - 16, { a: 'r' });
      if (t && G.cov > 0.5 && p >= 0.3 && t[1] > b.y0 && t[1] < b.y1) {
        y = t[1] - 14;
        lb(S, 'opened', t[0], y - (wide ? 0 : 22), {}); if (p >= 0.45) lb(S, 'drop', wide ? t[0] + 150 : t[0], y, {});
        if (p >= 0.5 || E.plate) lb(S, 'kept', wide ? t[0] + 400 : t[0] + 130, y - (wide ? 0 : 22), { s: 0.7 + 0.3 * Math.min(1.25, S.hit) });
        lb(S, 'five', t[0] + t[3] + (wide ? 6 : -4), t[1] + t[2] / 2 + (wide ? 0 : t[2] + 30), { a: wide ? 'l' : 'r' });
      }
      if (E.plate && E.plate.labels && p >= 1) { lb(S, 'opened', b.x0 + 4, b.y0 + 14, {}); lb(S, 'drop', b.x0 + 4, b.y0 + 34, {}); lb(S, 'kept', b.x0 + 4, b.y0 + 54, {}); }
    },
    alt: function (p, S) {
      return '전환 건판 교환. ' + (p < 0.18 ? '제10야의 하늘 둘레로 건판 홀더의 나무 틀이 들어섬.' : p < 0.44 ? '차광판이 위에서 내려와 하늘을 덮는 중.' : p < 0.62 ? '차광판이 화면 전체를 덮음. 긁힌 결이 접사 크기로 지나가고 분필로 ' + (S.w0 || '') + ', ' + NEXT + '.' : p < 0.9 ? '차광판이 빠지며 하늘이 다시 열리고 긁힌 결이 별 자리로 옮겨 앉는 중.' : '다시 열린 하늘과 블링크 비교기 건판 두 장의 별 자리.')
        + ' 분필 금: 연 문서 ' + NO + '건, 버린 문서 ' + NX + '건, 채택 ' + M.adopted + '권(제작 기록).';
    }
  });
})();
