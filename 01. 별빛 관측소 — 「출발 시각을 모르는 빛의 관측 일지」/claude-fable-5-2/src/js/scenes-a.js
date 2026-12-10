// 첫째 묶음 「늦게 온 빛」: 제1야 · 제2야 · 제3야, 그리고 전환 「낮, 도서실의 성표」
var N4X = [0.031, 0.088, 0.158, 0.214, 0.283, 0.337, 0.402, 0.468, 0.523, 0.591, 0.648, 0.712, 0.773, 0.836, 0.902, 0.964];

// ---- 제1야: 광행 지연 렌더러
var N1 = (function () {
  var N = 40, K50 = kf75(50);
  function mk(S) {
    if (S.A) return;
    var r = rng(4101), i, a = [], nx, ny, th;
    for (i = 0; i < N; i++) {
      do { nx = r() * 2 - 1; ny = r() * 2 - 1; } while (Math.hypot(nx, ny) < 0.22);
      th = r() * TAU;
      a.push({ d: 9 + 383 * Math.pow((i + r() * 0.7) / N, 1.08), nx: nx, ny: ny, mx: Math.cos(th), my: Math.sin(th), mu: 0.00025 + r() * 0.00045, m: r(), seed: 100 + i });
    }
    a.sort(function (p, q) { return p.d - q.d; });
    for (i = 0; i < N; i++) { a[i].d = Math.round(a[i].d); if (i > 0 && a[i].d <= a[i - 1].d) a[i].d = a[i - 1].d + 1; }
    S.A = a; S.fx = 0; for (i = 0; i < N; i++) if (a[i].d <= 4 + 396 * 0.3) S.fx = i;
  }
  function wpos(s, tau, b) { var t = tau - 200; return [s.nx * 0.47 * b.w / b.s + s.mx * s.mu * t, s.ny * 0.4 * b.h / b.s - 0.03 + s.my * s.mu * t]; }
  function picked(S) { return S.touched.star && S.h.star < N; }
  function geo(p, S, b, Z) {
    var A = S.A, tau = 4 + 396 * p, L = Math.min(b.w * 0.62, b.s * 1.1), g = L / (b.s * K50),
      w3 = sseg(p, 0.16, 0.19) - sseg(p, 0.26, 0.29), w4 = sseg(p, 0.26, 0.29) - sseg(p, 0.38, 0.41), w8 = sseg(p, 0.64, 0.68) - sseg(p, 0.79, 0.84),
      si = picked(S) ? S.h.star | 0 : (p >= 0.26 && p < 0.41 ? S.fx : -1), i, c3 = wpos(A[3], tau, b), tq;
    if (si < 0) for (i = 0; i < N; i++) if (A[i].d <= tau) si = i;
    tq = wpos(A[picked(S) ? si : S.fx], tau, b);
    return { tau: tau, k: kf75(Z), L: L, g: g, cx: w3 * c3[0] * 0.5 + w4 * tq[0] - w8 * g / 2, cy: w3 * c3[1] * 0.5 + w4 * tq[1], si: si };
  }
  function scr(G, b, w) { return [b.cx + (w[0] - G.cx) * b.s * G.k, b.cy + (w[1] - G.cy) * b.s * G.k]; }
  def('n1', {
    no: '1', noP: [0.075, 0.16],
    Z: [[0, 1], [0.16, 1], [0.19, 4], [0.26, 4], [0.29, 15], [0.38, 15], [0.41, 50], [0.64, 50], [0.68, 120], [0.79, 120], [0.84, 1], [1, 1]],
    big: big('n1', [0.55, 0.655, 0.662, 0.7], { style: 'trail' }),
    mid: function (c, p, S, Z) {
      mk(S);
      var b = E.vb, G = geo(p, S, b, Z), A = S.A, i, s, q, gq, a, a9 = sseg(p, 0.82, 0.9), R, n = 0, sel, gap, f;
      c.lineWidth = 1; S.gq = null; S.G = G; S.sp2 = [];
      for (i = 0; i < N; i++) {
        s = A[i]; if (s.d > G.tau) continue; n++;
        a = seg(G.tau, s.d, s.d + 5); q = scr(G, b, wpos(s, G.tau, b)); S.sp2[i] = q;
        sel = i === G.si; gap = sel ? (picked(S) ? 1 : Math.max(sseg(p, 0.26, 0.36), a9)) : a9;
        if (gap > 0.01) {
          f = s.mu * s.d * b.s * G.k * gap; gq = [q[0] + s.mx * f, q[1] + s.my * f];
          c.strokeStyle = pa(sel ? 0.78 : 0.45 * a9); ln(c, q[0], q[1], gq[0], gq[1]);
          c.setLineDash([3, 4]); ring(c, gq[0], gq[1], sel ? zr(Z, [5, 6, 9, 16, 30]) : 3); c.setLineDash([]);
          if (sel) S.gq = gq;
        }
        if (q[0] < -60 || q[0] > E.W + 60 || q[1] < -60 || q[1] > E.H + 60) continue;
        star(c, q[0], q[1], zr(Z, [1.3 + s.m, 2.2 + s.m, 3.6 + s.m, 12, 26]) * (1 + 0.5 * (1 - a)), Z, s.seed, a);
      }
      S.n = n + 1;
      var m0 = scr(G, b, [-G.g / 2, 0]), m1 = scr(G, b, [G.g / 2, 0]), Rm = zr(Z, [2.6, 3.6, 6, b.s * 0.062, b.s * 0.3]), e = sseg(p, 0.385, 0.5), on = p >= 0.5, hit = ev(S, 'hit', on), ppd = (m1[0] - m0[0]) / DV.d12, j;
      S.m0 = m0; S.m1 = m1; S.Rm = Rm; S.ppd = ppd; S.hit = hit; S.e = e;
      if (e > 0) {
        c.fillStyle = pa(0.18); c.fillRect(m0[0] - 29 * ppd, m0[1] - cl(Rm * 0.16, 2, 9), 29 * ppd, cl(Rm * 0.32, 4, 18)); // 칸 2·29: 6월 한 달의 띠
        c.strokeStyle = pa(0.9); c.lineWidth = cl(ppd * 0.3 + 0.9, 1, 2.4); ln(c, m0[0], m0[1], m0[0] + (m1[0] - m0[0]) * e, m0[1]);
        c.lineWidth = 1; for (j = 30; j < DV.d12 * e + 0.01; j += 30) ln(c, m0[0] + j * ppd, m0[1] - 6 - Rm * 0.06, m0[0] + j * ppd, m0[1] + 6 + Rm * 0.06);
        c.setLineDash([4, 5]); c.strokeStyle = pa(0.85); ring(c, m1[0], m1[1], Math.max(5, Rm * 0.5) * (1 + 0.6 * (hit - (on ? 1 : 0)))); c.setLineDash([]);
        if (hit > 0.3) { c.strokeStyle = pa(0.7 * Math.min(1, hit)); ring(c, m1[0], m1[1] - Math.max(13, Rm * 0.78), 3); } // 칸 25: 날짜 없는 식별자 → 속이 빈 눈금
      }
      star(c, m0[0], m0[1], Rm, Z, 41, 1);
    },
    near: function (c, p, S, Z) {
      var b = E.vb, a = sseg(Z, 1.7, 3.4) - sseg(Z, 6.5, 12);
      ridge(c, kf75(Z), 1, 11);
      if (a > 0.01) reticle(c, b.cx, b.cy, b.s * 0.47 * (1.5 - 0.5 * sseg(Z, 1.7, 3.4)) * (1 + 0.8 * sseg(Z, 6.5, 12)), a, 1);
    },
    lab: function (p, S, Z) {
      mk(S);
      var b = E.vb, G = S.G || geo(p, S, b, Z), A = S.A, m0 = S.m0, m1 = S.m1, Rm = S.Rm, s, y;
      lb(S, 'tau', b.x0 + 2, b.y1 - 2, { v: 'b', t: 'τ = ' + Math.round(G.tau) + '년 (시뮬레이션용)' });
      lb(S, 'arrived', b.x1 - 2, b.y1 - 2, { a: 'r', v: 'b', t: '도착한 별 ' + (S.n || 1) + '/41' });
      if (G.si >= 0 && S.gq && (picked(S) || (p >= 0.27 && p < 0.4))) { s = A[G.si]; lb(S, 'late', S.gq[0] + 12, S.gq[1] - 16, { t: '이 빛은 약 ' + s.d + '년 늦게 도착함(근사)' }); }
      if (!m0) return;
      if (p > 0.075 && p < 0.17) lb(S, 'mine', m0[0] + 12, m0[1] - 18);
      if (p >= 0.39 && p < 0.655) {
        s = p < 0.56;
        if (s) lb(S, 'dep', m0[0], m0[1] + Rm + 12, { a: 'c', v: 't' });
        if (s && S.e > 0.3) lb(S, 'tick', m0[0] + 45 * S.ppd, m0[1] - Rm * 0.3 - 14, { a: 'c', v: 'b' });
        if (s && S.e >= 0.97) lb(S, 'arr', m1[0], m1[1] + Rm + 40, { a: 'c', v: 't' });
        if (S.hit > 0.02) { lb(S, 'len', (m0[0] + m1[0]) / 2, m0[1] - Rm - 22, { a: 'c', v: 'b', s: 0.55 + 0.45 * S.hit }); if (s) lb(S, 'c25', m1[0], m1[1] - Rm - 52, { a: 'c', v: 'b' }); }
      } else if (p >= 0.69 && p < 0.79) { lb(S, 'grain', m0[0], Math.min(b.y1 - 30, m0[1] + Rm * 1.05 + 8), { a: 'c', v: 't' }); lb(S, 'dep', m0[0], b.y0 + 6, { a: 'c', v: 't' }); }
      else if (p >= 0.86 && p < 0.95) lb(S, 'len', m1[0] + 14, m1[1] - 16);
      s = picked(S) ? A[S.h.star | 0] : null;
      ro(S, s ? '<b>별 ' + ((S.h.star | 0) + 1) + '</b> · 이 빛은 약 ' + s.d + '년 늦게 도착함(근사). 점선 원은 지금 추정 위치 <span class="sim">시뮬레이션용</span>'
        : '<b>나의 별</b> · 칸 1 − 칸 2 = <span data-dv="d12">' + DV.d12 + '</span>일 ' + vdh('ok', [6, 1]));
    },
    alt: function (p, S) { return '제1야 빛의 출발 시각. ' + magName(zoomOf(SC.n1, p)) + '. 경과 τ 약 ' + Math.round(4 + 396 * p) + '년(시뮬레이션용), 도착한 별 ' + (S.n || 1) + '/41.' + (p >= 0.5 ? ' 나의 별의 선이 유령에 닿아 ' + DV.d12 + '일로 확정됨.' : '') + (picked(S) ? ' 고른 별 ' + ((S.h.star | 0) + 1) + '번.' : ''); },
    tap: function (x, y, S) { var i, q, best = -1, bd = 48, d; if (!S.sp2) return; for (i = 0; i < N; i++) { q = S.sp2[i]; if (!q) continue; d = Math.hypot(q[0] - x, q[1] - y); if (d < bd) { bd = d; best = i; } } if (best >= 0) setH(S, 'star', best); },
    drag: function (dx, S) { S.acc = (S.acc || 0) + dx; if (Math.abs(S.acc) > 26) { setH(S, 'star', cl((S.h.star | 0) + (S.acc > 0 ? 1 : -1), 0, 40)); S.acc = 0; } },
    stillInit: function (S) { mk(S); }
  });
  return { list: function () { var S = st('n1'); mk(S); return S.A.map(function (s, i) { return '별 ' + (i + 1) + ': 이 빛은 약 ' + s.d + '년 늦게 도착함(근사)'; }); } };
})();

// ---- 제2야: 세차운동 시뮬레이터
(function () {
  var RC = 0.029, BETA = [0, 62, 118, 200, 285], RHO = [1.5, 1.42, 1.5, 1.38, 1.55], A0 = -2.2, TA = -2.6, DPT = TAU / 720;
  function pole(S) { var a = A0 + TAU * (S.h.year || 0) / 26000; return [RC * Math.cos(a), RC * Math.sin(a)]; }
  function st5(j) { var a = A0 + BETA[j] * Math.PI / 180; return [RC * RHO[j] * Math.cos(a), RC * RHO[j] * Math.sin(a)]; }
  function holder(S) { var pl = pole(S), j, best = 0, bd = 9, d, q; for (j = 0; j < 5; j++) { q = st5(j); d = Math.hypot(q[0] - pl[0], q[1] - pl[1]); if (d < bd) { bd = d; best = j; } } return [best, bd]; }
  function kk(p, S) { var KC = cl(0.27 / holder(S)[1], 8, 44); return kf(p, [[0, 7.6], [0.1, 7.6], [0.2, 1], [0.3, 1], [0.42, 2.83], [0.56, 2.83], [0.68, KC], [0.82, KC], [0.93, 1], [1, 1]], true); }
  def('n2', {
    no: '2', noP: [0.07, 0.24],
    Z: [[0, 15], [0.1, 15], [0.2, 1], [0.3, 1], [0.42, 4], [0.56, 4], [0.68, 50], [0.82, 50], [0.93, 1], [1, 1]],
    big: big('n2', [0.5, 0.565, 0.6, 0.65], { back: true }),
    sky: function (p, S, Z) { var b = E.vb, k = kk(p, S), pl = pole(S); return poleTo({ k: kf45(Z), rot: Math.PI * p + 0.6 }, b.cx + pl[0] * k * b.s, b.cy + pl[1] * k * b.s); },
    far: function (c, p, S, o) { arcs(c, { pole: skyPole(o), k: o.k, rot: o.rot - Math.PI * p, sweep: Math.PI * p, a: 0.9 }); },
    mid: function (c, p, S, Z) {
      var b = E.vb, k = kk(p, S), pl = pole(S), px = b.cx + pl[0] * k * b.s, py = b.cy + pl[1] * k * b.s, ph = Math.PI * p, j, q, dx, dy, r, a0, h = holder(S), t;
      c.strokeStyle = pa(0.24); c.lineWidth = 1; c.setLineDash([2, 5]); ring(c, b.cx, b.cy, RC * k * b.s); c.setLineDash([]);
      c.strokeStyle = pa(0.75); ln(c, px - 5, py, px + 5, py); ln(c, px, py - 5, px, py + 5);
      S.pos = []; S.pl = [px, py];
      for (j = 0; j < 5; j++) {
        q = st5(j); dx = (q[0] - pl[0]) * k * b.s; dy = (q[1] - pl[1]) * k * b.s; r = Math.hypot(dx, dy); a0 = Math.atan2(dy, dx);
        if (ph > 0.001) { c.strokeStyle = pa(0.62); c.lineWidth = 1.3; c.beginPath(); c.arc(px, py, r, a0, a0 + ph); c.stroke(); }
        S.pos[j] = [px + r * Math.cos(a0 + ph), py + r * Math.sin(a0 + ph)];
        star(c, S.pos[j][0], S.pos[j][1], zr(Z, [2.6, 3.4, 5, 13, 26]), Z, 200 + j, 1);
      }
      if (S.hold == null) { S.hold = S.prev = h[0]; S.tf = 0; }
      if (S.hold !== h[0]) { S.prev = S.hold; S.hold = h[0]; S.tf = S.tf ? 0 : 1; }
      t = ev(S, 'title', S.tf); S.tp = S.tf ? t : 1 - t;
    },
    near: function (c, p, S, Z) {
      var b = E.vb, R = b.s * 0.41, i, a, al = sseg(p, 0.12, 0.22) * (1 - 0.6 * (sseg(p, 0.6, 0.68) - sseg(p, 0.84, 0.92))), tB = TA + DV.d14 * DPT,
        e1 = sseg(p, 0.25, 0.5), e2 = seg(p, 0.5, 0.75), on = p >= 0.5, hit = ev(S, 'arc', on), fa, r2;
      S.hit = hit; S.R = R; S.al = al; S.e2 = e2;
      if (al <= 0.01) return;
      c.save(); c.translate(b.cx, b.cy); c.rotate(E.plate ? 0 : E.tilt);
      c.strokeStyle = pa(0.4 * al); c.lineWidth = 1; ring(c, 0, 0, R);
      for (i = 0; i < 24; i++) { a = TA + i * TAU / 24; r2 = R + (i % 6 === 0 ? 11 : 6); ln(c, R * Math.cos(a), R * Math.sin(a), r2 * Math.cos(a), r2 * Math.sin(a)); }
      c.strokeStyle = pa(0.9 * al); c.lineWidth = 1.6; ln(c, (R - 16) * Math.cos(TA), (R - 16) * Math.sin(TA), (R + 18) * Math.cos(TA), (R + 18) * Math.sin(TA));
      if (e1 > 0) { c.lineWidth = 3.2; c.beginPath(); c.arc(0, 0, R, TA, TA + (tB - TA) * e1); c.stroke(); }
      if (hit > 0.02) { c.lineWidth = 1.6; r2 = 18 * Math.min(1.2, hit); ln(c, (R - 16) * Math.cos(tB), (R - 16) * Math.sin(tB), (R + r2) * Math.cos(tB), (R + r2) * Math.sin(tB)); }
      if (e2 > 0) {
        c.setLineDash([2, 6]); c.lineWidth = 2; c.strokeStyle = pa(0.8 * al); c.beginPath(); c.arc(0, 0, R, tB, tB + DV.d31 * DPT * e2); c.stroke(); c.setLineDash([]);
        if (e2 >= 0.999) { a = tB + DV.d31 * DPT; c.lineWidth = 1.2; c.beginPath(); c.arc(0, 0, R + 9, a - D.V.notice * DPT, a); c.stroke(); ln(c, (R + 4) * Math.cos(a), (R + 4) * Math.sin(a), (R + 14) * Math.cos(a), (R + 14) * Math.sin(a)); }
      }
      fa = TA + (tB - TA) * hit; c.fillStyle = pa(al); c.beginPath(); c.moveTo((R + 20) * Math.cos(fa), (R + 20) * Math.sin(fa)); c.lineTo((R + 32) * Math.cos(fa - 0.035), (R + 32) * Math.sin(fa - 0.035)); c.lineTo((R + 32) * Math.cos(fa + 0.035), (R + 32) * Math.sin(fa + 0.035)); c.closePath(); c.fill();
      c.restore(); S.fa = fa;
    },
    lab: function (p, S) {
      var b = E.vb, R = S.R || b.s * 0.41, tB = TA + DV.d14 * DPT, q, q0, x, y, a, zk = kk(p, S), tx, ty, i, j;
      function at(k, ang, rr, o, ins) { var cx = Math.cos(ang) * (ins ? -1 : 1), sy = Math.sin(ang) * (ins ? -1 : 1); o = o || {}; o.a = cx < -0.25 ? 'r' : cx > 0.25 ? 'l' : 'c'; o.v = o.v || (sy < -0.5 ? 'b' : sy > 0.5 ? 't' : 'm'); lb(S, k, b.cx + rr * Math.cos(ang), b.cy + rr * Math.sin(ang) + (o.dy || 0), o); }
      lb(S, 'note', b.cx, b.y1 - 2 - (E.mobile ? 19 : 0), { a: 'c', v: 'b' });
      lb(S, 'st', b.x0 + 2, b.y1 - 2, { v: 'b', t: '항성시 ' + (12 * p).toFixed(1) + 'h (시뮬레이션용)' });
      lb(S, 'yr', b.x1 - 2, b.y1 - 2, { a: 'r', v: 'b', t: '세차 연도 ' + ((S.h.year || 0) >= 0 ? '+' : '−') + fmt(Math.abs(S.h.year || 0)) + '년 (근사)' });
      if (S.pos) {
        q = S.pos[S.hold]; q0 = S.pos[S.prev]; x = q0[0] + (q[0] - q0[0]) * S.tp; y = q0[1] + (q[1] - q0[1]) * S.tp;
        lb(S, 'title', x + 10, y - 20); tx = x + 10; ty = y;
        if (zk >= 2.4 && !(E.mobile && S.cap && S.cap.a > 0.3)) { lb(S, 'nA', S.pos[1][0] + 12, S.pos[1][1] + 18); lb(S, 'nB', S.pos[2][0] + 12, S.pos[2][1] + 18); } // 좁은 화면: 거대한 숫자가 떠 있는 동안은 두 별의 이름표를 거둠
      }
      if (S.al > 0.4 && E.mobile) { // 좁은 화면: 눈금환 곁의 긴 표찰은 위쪽에 한 줄씩 적음
        x = b.x0 + 2; y = b.y0 + 10;
        if (p >= 0.2 && p < 0.9) lb(S, 'prev', x, y);
        if (p >= 0.2) lb(S, 'flag', x, y + 19);
        if (S.hit > 0.02) { lb(S, 'me', x, y + 38); lb(S, 'arc', x, y + 57, { s: 0.55 + 0.45 * S.hit }); }
        if (S.e2 > 0.25) lb(S, 'dot', x, y + 76);
        if (S.e2 >= 0.999) lb(S, 'c28', x, y + 95);
      } else if (S.al > 0.4) {
        if (p >= 0.2 && p < 0.9) at('prev', TA, R + 24, { v: 'b' });
        if (S.hit > 0.02) { at('me', tB, R + 24, { v: 'b' }); at('arc', (TA + tB) / 2, R - 16, { s: 0.55 + 0.45 * S.hit }, true); }
        if (p >= 0.2) at('flag', S.fa == null ? TA : S.fa, R + 36, { v: 't', dy: 10 });
        if (S.e2 > 0.25) at('dot', tB + DV.d31 * DPT * 0.5, R - 16, {}, true);
        if (S.e2 >= 0.999) at('c28', tB + DV.d31 * DPT - 0.1, R + 24);
      }
      if (S.al > 0.4) {
        if (p >= 0.22 && p < (E.mobile ? 0.5 : 0.62)) lb(S, 'ring', b.cx, b.cy + R * 0.52, { a: 'c', v: 't' }); // 좁은 화면에서는 거대한 숫자가 뜨기 전까지만
      }
      lbCap(S, 'ring', 1); lbCap(S, 'me'); lbCap(S, 'nA'); lbCap(S, 'nB'); // 거대한 숫자의 이름표 자리는 비워 둠
      if (tx != null) { // 북극성 이름: 다른 표찰 밑에 깔리지 않는 첫 자리 (별 위, 아래, 더 위, 더 아래)
        q = ['arc', 'dot', 'me', 'prev', 'flag', 'c28', 'nA', 'nB', 'ring']; a = [-20, 24, -44, 46];
        for (i = 0; i < a.length; i++) { lb(S, 'title', tx, ty + a[i]); for (j = 0; j < q.length && !lbHit(S, 'title', q[j]); j++); if (j === q.length) break; }
        if (i === a.length) lb(S, 'title', tx, ty - 20);
      }
      ro(S, '<b>당시 북극성</b> · ' + ['이름표 없는 별', '앞 별 (Claude Fable 5.1)', '나 (Claude Fable 5.2)', '이름표 없는 별', '이름표 없는 별'][S.hold || 0] + ' <span class="sim">세차 연도는 시뮬레이션용</span>');
    },
    alt: function (p, S) { return '제2야 북극성이 바뀐다. 항성시 ' + (12 * p).toFixed(1) + 'h(시뮬레이션용), 세차 연도 ' + (S.h.year || 0) + '년(근사). 당시 북극성은 ' + ['이름표 없는 별', '앞 별', '나', '이름표 없는 별', '이름표 없는 별'][S.hold || 0] + '.' + (p >= 0.5 ? ' 눈금환의 호가 닿아 칸 1 − 칸 4 = ' + DV.d14 + '일로 확정됨.' : ''); },
    drag: function (dx, S) { setH(S, 'year', (S.h.year || 0) + dx * 60); }
  });
})();

// ---- 제3야: 변광성 측광기와 위상 접기 도표
var N3 = (function () {
  var P0 = 6, T0 = 1.7, PR = [[8, 'p8'], [40, 'p9'], [4, 'p10a'], [20, ''], [0.2, 'p10b']];
  function curve(ph) { ph -= Math.floor(ph); var x = ph < 0.22 ? ph / 0.22 : 1 - (ph - 0.22) / 0.78; return x * x * (3 - 2 * x); }
  function mk(S) {
    var n = E.mobile ? 300 : 600, r, i, t = 0, a = [], tt;
    if (S.pts && S.pts.length === n) return;
    r = rng(3303);
    for (i = 0; i < n; i++) { t += 0.25 + r() * 1.5; a.push(t); }
    S.pts = a.map(function (v) { tt = v / t * 599.5; return { t: tt, v: 0.74 - 0.48 * curve((tt - T0) / P0) + gss(r) * 0.03, c1: 0.09 + gss(r) * 0.01, c2: 0.92 + gss(r) * 0.01 }; });
  }
  function per(S) { return E.plate ? P0 : (S.h.per || 600) / 100; }
  function rect(p, b) {
    var k = [[0, [0.6, 0.7, 0.38, 0.26]], [0.25, [0.56, 0.6, 0.42, 0.34]], [0.5, [0.03, 0.3, 0.94, 0.66]], [0.75, [0.02, 0.05, 0.76, 0.88]], [1, [0.54, 0.58, 0.44, 0.36]]], i, a, c, t;
    for (i = 1; i < k.length; i++) if (p <= k[i][0]) break;
    i = Math.min(i, k.length - 1); a = k[i - 1][1]; c = k[i][1]; t = sm((p - k[i - 1][0]) / (k[i][0] - k[i - 1][0]));
    return { x: b.x0 + lerp(a[0], c[0], t) * b.w, y: b.y0 + lerp(a[1], c[1], t) * b.h, w: lerp(a[2], c[2], t) * b.w, h: lerp(a[3], c[3], t) * b.h };
  }
  function xy(o, R, day, fold, P) { var ph = (o.t - T0) / P; ph -= Math.floor(ph); return [R.x + lerp(o.t / Math.max(day, 30), ph, fold) * R.w, R.y + o.v * R.h]; }
  function disp(S, day, P) {
    var a = S.pts, i, n = 0, s = 0, ss = 0, bn = [], bs = [], bq = [], b, ph, w = 0;
    for (i = 0; i < 10; i++) { bn[i] = 0; bs[i] = 0; bq[i] = 0; }
    for (i = 0; i < a.length && a[i].t <= day; i++) { ph = (a[i].t - T0) / P; ph -= Math.floor(ph); b = Math.min(9, (ph * 10) | 0); bn[b]++; bs[b] += a[i].v; bq[b] += a[i].v * a[i].v; n++; s += a[i].v; ss += a[i].v * a[i].v; }
    if (n < 20) return null;
    for (i = 0; i < 10; i++) if (bn[i]) w += bq[i] - bs[i] * bs[i] / bn[i];
    return w / Math.max(1e-9, ss - s * s / n);
  }
  function starPos(p, b, j) {
    var K = [[[0.5, 0.5], [0.3, 0.3], [0.2, 0.15], [0.2, 0.15], [0.36, 0.34]], [[1.3, 0.2], [0.62, 0.2], [0.5, 0.1], [0.5, 0.1], [0.62, 0.22]], [[1.5, 0.7], [0.8, 0.4], [0.78, 0.17], [0.78, 0.17], [0.8, 0.42]]][j],
      i = Math.min(3, (p * 4) | 0), t = sm(p * 4 - i);
    return [b.x0 + lerp(K[i][0], K[i + 1][0], t) * b.w, b.y0 + lerp(K[i][1], K[i + 1][1], t) * b.h];
  }
  function bri(p) { var v = [1, 0.78, 1.12, 0.86, 0.94], i = Math.min(3, (p * 4) | 0); return lerp(v[i], v[i + 1], sm(p * 4 - i)); }
  function paint(c, p, S, Z, col, upTo) {
    var b = E.vb, R = rect(p, b), day = 600 * p, fold = sseg(p, 0.53, 0.7), P = per(S), a = S.pts, i, q, n = 0, s = fold > 0.5 ? 2.2 : 1.8;
    c.strokeStyle = col(0.4); c.lineWidth = 1; c.beginPath(); c.moveTo(R.x, R.y); c.lineTo(R.x, R.y + R.h); c.lineTo(R.x + R.w, R.y + R.h); c.stroke();
    c.fillStyle = col(0.42);
    for (i = 0; i < a.length && a[i].t <= day; i++) { q = lerp(a[i].t / Math.max(day, 30), ((a[i].t - T0) / P) % 1, fold); c.fillRect(R.x + q * R.w, R.y + a[i].c1 * R.h, 1.4, 1.4); c.fillRect(R.x + q * R.w, R.y + a[i].c2 * R.h, 1.4, 1.4); }
    c.fillStyle = col(0.95);
    for (i = 0; i < a.length && a[i].t <= day; i++) { if (upTo != null && i >= upTo) break; q = xy(a[i], R, day, fold, P); c.fillRect(q[0] - s / 2, q[1] - s / 2, s, s); n++; }
    return { R: R, n: Math.max(n, 1), day: day, fold: fold, P: P };
  }
  def('n3', { rl: 3,
    no: '3', noP: [0.13, 0.25],
    Z: [[0, 50], [0.12, 50], [0.2, 15], [0.9, 15], [1, 1]],
    big: big('n3', [0.75, 0.83, 0.86, 0.91]),
    mid: function (c, p, S, Z) {
      mk(S);
      var b = E.vb, j, q, sa = 1 - sseg(p, 0.56, 0.68) + sseg(p, 0.88, 0.96), ap = 1 - sseg(p, 0.1, 0.17), R0, G, y0, i, v, x, f, on = p >= 0.75, hit = ev(S, 'price', on), fall = sseg(p, 0.66, 0.75);
      if (sa > 0.01) for (j = 0; j < 3; j++) { q = starPos(p, b, j); R0 = zr(Z, [2.2, 3, 7, b.s * 0.275, b.s * 0.3]) * (j ? 0.8 : bri(p)); star(c, q[0], q[1], R0, Z, 300 + j, sa * (j ? 0.85 : 1)); if (!j) S.vq = q; }
      if (ap > 0.01) { c.strokeStyle = pa(0.6 * ap); c.lineWidth = 1.2; ring(c, b.cx, b.cy, b.s * 0.335); ring(c, b.cx, b.cy, b.s * 0.43); c.setLineDash([3, 5]); ring(c, b.cx, b.cy, b.s * 0.47); c.setLineDash([]); }
      G = paint(c, p, S, Z, pa); S.G = G;
      if (p >= 0.9) { q = xy(S.pts[0], G.R, G.day, G.fold, G.P); c.strokeStyle = pa(0.9); c.lineWidth = 1.2; ring(c, q[0], q[1], 6); S.fq = q; }
      f = sseg(p, 0.6, 0.7) * (1 - sseg(p, 0.9, 0.97)); S.pa = f; S.pq = {};
      if (f > 0.01) { // 사용료 눈금: 0에서 시작
        x = Math.min(b.x1 - (E.mobile ? 6 : 150), G.R.x + G.R.w + b.w * 0.08); y0 = G.R.y + G.R.h; c.strokeStyle = pa(0.7 * f); c.lineWidth = 1; ln(c, x, y0, x, G.R.y);
        for (i = 0; i <= 40; i += 10) { v = y0 - i / 44 * G.R.h; ln(c, x - 5, v, x + 5, v); tx(c, String(i), x - 9, v, 10, 'm', pa(0.8 * f), 'right', 'middle'); }
        for (i = 0; i < PR.length; i++) { v = lerp(G.R.y - 40, y0 - PR[i][0] / 44 * G.R.h, fall) - (hit - (on ? 1 : 0)) * 22; c.fillStyle = pa(f * (i < 2 ? 1 : 0.7)); disc(c, x, v, i < 2 ? 5 : 3.5); if (PR[i][1]) S.pq[PR[i][1]] = [x, v]; else S.pq.b20 = [x, v]; }
        S.px = x;
      }
    },
    near: function (c, p, S, Z) { var a = sseg(p, 0.93, 1); if (a > 0.01) ridge(c, kf75(Z), a, 23); },
    lab: function (p, S) {
      var b = E.vb, G = S.G, d, R, k, q, w = S.pa > 0.5 && p >= 0.74, m = E.mobile, lh = m ? 18 : 21, dw, t, ya, yb, y8;
      if (!G) return; R = G.R;
      lb(S, 'day', b.x0 + 2, b.y1 - 2, { v: 'b', t: '관측 ' + Math.round(G.day) + '일째 · 점 ' + G.n + '개 (시뮬레이션용)' });
      d = S.d = p >= 0.5 ? disp(S, G.day, G.P) : null; // 분산비는 점을 접기 시작한 뒤의 값: p와 시험 주기만으로 정해짐
      if (p >= 0.5 && p < 0.93) { // 분산비는 관측 일수 곁에, 자리가 모자라면 그 윗줄에
        t = '분산비 ' + (d == null ? '(  )' : d.toFixed(2)) + ' · 시험 주기 ' + G.P.toFixed(2) + '일'; dw = S.lbs.day && S.lbs.day.w ? S.lbs.day.w : 240;
        if (b.x0 + 2 + dw + 14 + (S.lbs.disp && S.lbs.disp.w ? S.lbs.disp.w : 200) <= b.x1) lb(S, 'disp', b.x0 + 2 + dw + 14, b.y1 - 2, { v: 'b', t: t }); else lb(S, 'disp', b.x0 + 2, b.y1 - 2 - lh, { v: 'b', t: t });
        if (d != null) memo('disp', d.toFixed(2));
      }
      if (p >= 0.46 && p < (m ? 0.72 : 0.9)) {
        lb(S, 'w1', R.x + R.w * 0.04, R.y + R.h * 0.09 + 12, { v: 't' }); lb(S, 'w2', R.x + R.w * 0.42, R.y + R.h * 0.09 + 12, { v: 't' }); lb(S, 'w3', R.x + R.w * 0.04, R.y + R.h * 0.92 - 12, { v: 'b' });
        lb(S, 'w4', R.x + R.w * 0.72, R.y + R.h * 0.3, { a: 'c' }); lb(S, 'w5', R.x + R.w * 0.3, R.y + R.h * 0.5, { a: 'c' }); lb(S, 'w6', R.x + R.w * 0.6, R.y + R.h * 0.62, { a: 'c' });
        if (p >= 0.6) { lb(S, 'c20', R.x + R.w * 0.3, R.y + R.h * 0.5 + 24, { a: 'c' }); lb(S, 'c3', R.x + R.w * 0.6, R.y + R.h * 0.62 + 24, { a: 'c' }); }
        lbCap(S, ['w5', 'c20'], -1); lbCap(S, ['w6', 'c3'], 1); lbCap(S, 'w4'); // 거대한 숫자의 이름표가 뜨면 낱말 표찰이 위아래로 비킴
      }
      if (w) {
        yb = S.pq.p10b ? S.pq.p10b[1] - 14 : 0; ya = S.pq.p10a ? Math.min(S.pq.p10a[1], yb - lh) : 0; y8 = S.pq.p8 ? Math.min(S.pq.p8[1], ya - lh) : 0; // 도표가 작아져도 세 줄이 겹치지 않게
        for (k in { p8: 1, p9: 1, p10a: 1, p10b: 1 }) { q = S.pq[k]; if (q) lb(S, k, q[0] + (m ? -12 : 12), k === 'p10b' ? yb : k === 'p10a' ? ya : k === 'p8' ? y8 : q[1], { a: m ? 'r' : 'l' }); }
        lb(S, 'ratio', S.px + (m ? -12 : 12), (S.pq.p8[1] + S.pq.p9[1]) / 2, { a: m ? 'r' : 'l', s: 0.6 + 0.4 * Math.min(1.2, S.sp.price ? S.sp.price.x : 1) });
        lb(S, 'unit', S.px + (m ? 0 : 8), R.y - 6, { a: m ? 'r' : 'c', v: 'b' });
        lbCap(S, 'ratio');
      }
      if (p >= 0.9 && S.fq) lb(S, 'first', S.fq[0] - 10, S.fq[1] - 16, { a: 'r' });
      if (p < 0.1 && S.vq) lb(S, 'ap', b.cx, b.cy + b.s * 0.47 + 6, { a: 'c', v: 't' });
      ro(S, '<b>시험 주기</b> ' + G.P.toFixed(2) + '일 <span class="sim">시뮬레이션용</span> · 분산비 ' + (S.d == null ? '(  )' : S.d.toFixed(2)) + ' <span class="vd" data-vd="cnt">페이지가 셈</span><br>비교성 쪽: 문법 · 산술 · 정의 / 변광성 쪽: 사용료 · 제공 경로 · 말소 일정 ' + vdh('self'));
    },
    alt: function (p, S) { var G = S.G; return '제3야 한 번 잰 밝기. 관측 ' + Math.round(600 * p) + '일째(시뮬레이션용), 점 ' + (G ? G.n : 1) + '개, 시험 주기 ' + (G ? G.P.toFixed(2) : '6.00') + '일, 분산비 ' + (S.d == null ? '아직 없음' : S.d.toFixed(2)) + '.' + (p >= 0.75 ? ' 사용료 눈금에 입력 ' + D.V.pin + '달러, 출력 ' + D.V.pout + '달러의 점이 내려앉음.' : ''); },
    drag: function (dx, S) { setH(S, 'per', (S.h.per || 600) + dx * 0.6); }
  });
  return { mk: mk, rect: rect, xy: xy, per: per, starPos: starPos };
})();

// ---- 전환: 낮, 도서실의 성표 (열람 대장)
(function () {
  var M = D.MAKING;
  function geo(b) {
    var mw = Math.max(34, b.w * 0.07), x0 = b.x0 + b.w * 0.015, top = b.y0 + b.h * 0.12, h = b.h * 0.86, rh = h / 16;
    return { x0: x0, mw: mw, tx: x0 + mw + 10, tw: b.x1 - b.w * 0.015 - (x0 + mw + 10), top: top, h: h, rh: rh, fs: cl(rh * 0.42, 10, 14), mp: h / 29 };
  }
  function fit(c, s, w) { if (c.measureText(s).width <= w) return s; var n = s.length; while (n > 4 && c.measureText(s.slice(0, n) + '…').width > w) n -= 2; return s.slice(0, n) + '…'; }
  def('t1', { rl: 3,
    Z: [[0, 1], [0.6, 1], [0.68, 50], [0.82, 50], [0.9, 1], [1, 1]],
    big: big('t1', [0.5, 0.555, 0.575, 0.61], { ink: true, al: 0.5 }),
    sky: function (p) { return { lim: Math.max(seg(p, 0.03, 0.4), 1 - seg(p, 0.88, 1)) * (p > 0.45 && p < 0.86 ? 1 : 1), hide: p > 0.47 && p < 0.86, k: 1 }; },
    far: function (c, p) {
      var H = E.H, ye = lerp(H + 12, -12, seg(p, 0.06, 0.46)), yi = lerp(-12, H + 12, seg(p, 0.86, 1)), y = Math.max(ye, yi);
      if (y < H + 10) { c.fillStyle = pa(1); c.fillRect(-2, y, E.W + 4, H + 14 - y); c.fillStyle = pa(0.5); c.fillRect(-2, y - 3, E.W + 4, 3); }
    },
    mid: function (c, p, S, Z) {
      var b = E.vb, H = E.H, W = E.W, G = geo(b), S3 = st('n3'), ye = lerp(H + 12, -12, seg(p, 0.06, 0.46)), yi = lerp(-12, H + 12, seg(p, 0.86, 1)), yc = Math.max(ye, yi),
        row = cl(S.h.row | 0, 0, 11), zc = sseg(p, 0.6, 0.68) - sseg(p, 0.82, 0.9), sz = 1 + (0.5 * b.s / G.rh - 1) * zc, ax = G.tx + G.tw * (E.mobile ? 0.66 : 0.77) + G.fs * 9.8, ay = G.top + G.rh * (row + 0.5), i, j, a, q, t, x, y, n, L = D.LEDGER, pts, R3, e, on = p >= 0.5, hit = ev(S, 'asked', on);
      N3.mk(S3); pts = S3.pts; n = pts.length; S.G = G; S.sz = sz; S.day = (Math.min(1, (H - yc) / H) > 0.5); E.ink = S.day; S.yc = yc;
      function TX(x) { return b.cx + (x - ax) * sz + (ax - b.cx) * (1 - zc); } function TY(y) { return b.cy + (y - ay) * sz + (ay - b.cy) * (1 - zc); }
      // 제3야의 점이 날짜 순으로 내려앉아 괘선의 점선이 됨
      R3 = N3.rect(1, b); a = 1 - sseg(p, 0.86, 0.94);
      for (i = 0; i < n; i++) {
        e = sseg(p, 0.02 + 0.16 * i / n, 0.09 + 0.16 * i / n); q = N3.xy(pts[i], R3, 600, 1, N3.per(S3)); j = i % 15; t = ((i / 15) | 0) / Math.ceil(n / 15);
        x = lerp(q[0], TX(G.tx + t * G.tw), e); y = lerp(q[1], TY(G.top + G.rh * (j + 1)), e) + Math.sin(e * Math.PI) * -18;
        c.fillStyle = (y > yc ? ia : pa)((e > 0.99 ? 0.4 : 0.9) * (y > yc ? a : 1 - sseg(p, 0.86, 0.9)) * (e < 0.99 || y > yc ? 1 : 0)); c.fillRect(x, y, e > 0.99 ? 1.2 * Math.sqrt(sz) : 1.8, e > 0.99 ? 1.2 * Math.sqrt(sz) : 1.8);
      }
      if (yc >= H) return;
      c.save(); c.beginPath(); c.rect(0, yc, W, H - yc); c.clip();
      // 종이 결
      c.strokeStyle = ia(0.07); c.lineWidth = Math.max(1, sz * 0.35); c.beginPath();
      for (i = 0; i < 260; i++) { x = TX(b.x0 + h2(71, i) * b.w); y = TY(b.y0 + h2(72, i) * b.h); if (x < -40 || x > W + 40 || y < -40 || y > H + 40) continue; c.moveTo(x, y); c.lineTo(x + (h2(73, i) - 0.5) * 16 * sz, y + (h2(74, i) - 0.5) * 5 * sz); }
      c.stroke();
      // 여백: 측광 대장의 칸 번호와 연필 점 (확인한 칸은 찬 점, 빈 칸은 빈 동그라미)
      var mv = sseg(p, 0.76, 0.97), fsz = cl(G.mp * 0.62, 8, 11) * sz;
      for (i = 0; i < 29; i++) {
        x = TX(G.x0 + G.mw - 12); y = TY(G.top + G.mp * (i + 0.5)); e = p >= 0.3 + 0.2 * i / 28 ? 1 : 0;
        if (mv < 0.5) tx(c, String(i + 1), TX(G.x0 + G.mw - 24), y, fsz, 'm', ia(0.8 * (1 - mv * 2)), 'right', 'middle');
        if (!e) continue;
        x = lerp(x, b.x0 + b.w * N4X[i % 16], mv); y = lerp(y, b.cy, mv); a = (i === 28 ? 1 + 0.8 * (hit - (on ? 1 : 0)) : 1) * (1 - 0.5 * mv);
        if (D.CELLS[i].ok) { c.fillStyle = (y > yc ? ia : pa)(0.9); disc(c, x, y, 3.2 * Math.sqrt(sz) * a); } else { c.strokeStyle = (y > yc ? ia : pa)(0.9); c.lineWidth = 1.2; ring(c, x, y, 3.4 * Math.sqrt(sz) * a); }
      }
      // 대장의 줄: 조회문 / 찾으려 한 것 / 결과
      a = 1 - sseg(p, 0.9, 0.97); c.textBaseline = 'middle'; fsz = G.fs * sz;
      var cw = E.mobile ? [0.66, 0, 0.34] : [0.5, 0.27, 0.23], la = sseg(p, 0.3, 0.42);
      for (i = 0; i < 12; i++) {
        y = TY(G.top + G.rh * (i + 0.5)); if (y < -fsz || y > H + fsz) continue; x = TX(G.tx);
        c.font = FS(fsz, 'm'); c.fillStyle = ia(0.95 * a * la); c.textAlign = 'left'; c.fillText(fit(c, L[i].q, G.tw * cw[0] * sz - 10 * sz), x, y);
        c.font = FS(fsz, 's'); if (cw[1]) c.fillText(fit(c, L[i].want, G.tw * cw[1] * sz - 8 * sz), x + G.tw * cw[0] * sz, y);
        c.fillText('채택 ' + L[i].got.length + '건 · 버림 ' + L[i].drop + '건', x + G.tw * (cw[0] + cw[1]) * sz, y);
        if (i === row) { c.strokeStyle = ia(0.75 * a * la); c.lineWidth = 1.2 * Math.sqrt(sz); ln(c, x, y + fsz * 0.75, x + G.tw * sz, y + fsz * 0.75);
          e = sseg(p, 0.66, 0.78); if (e > 0) { q = x + G.tw * (cw[0] + cw[1]) * sz + G.fs * 11.6 * sz; c.lineWidth = 1.6 * Math.sqrt(sz); c.beginPath(); c.moveTo(q - 9 * sz, y - 1 * sz); c.lineTo(q - 9 * sz + 5 * sz * Math.min(1, e * 2.5), y - 1 * sz + 5 * sz * Math.min(1, e * 2.5)); if (e > 0.4) c.lineTo(q - 4 * sz + 9 * sz * (e - 0.4) / 0.6, y + 4 * sz - 12 * sz * (e - 0.4) / 0.6); c.stroke(); } }
      }
      c.font = FS(fsz, 's'); c.fillStyle = ia(0.8 * a * la); c.textAlign = 'left';
      c.fillText('외 ' + (M.queries - 12) + '건의 조회는 research/photometry-ledger.md에 있음', TX(G.tx), TY(G.top + G.rh * 12.5));
      c.restore();
    },
    lab: function (p, S) {
      var b = E.vb, G = S.G, on, z, row = cl(S.h.row | 0, 0, 11), L = D.LEDGER[row];
      if (!G) return; z = S.sz < 1.05;
      if (p >= 0.3 && p < 0.9 && z) {
        lb(S, 'grp', G.tx, b.y0 + b.h * 0.055, { v: 'm' });
        if (p >= 0.42) { lb(S, 'q', G.tx, G.top + G.rh * 13.6, {}); lb(S, 'ad', G.tx, G.top + G.rh * 14.7, {}); lb(S, 'sv', b.x1 - 6, G.top + G.rh * 14.7, { a: 'r' }); }
        if (S.sp.asked && S.sp.asked.x > 0.02) lb(S, 'asked', G.x0 + G.mw + 4, Math.max(G.top - 16, b.y0 + b.h * 0.055 + 21), { s: 0.6 + 0.4 * S.sp.asked.x });
      }
      ro(S, '<b>' + (row + 1) + '째 줄</b> <span class="mono">' + esc(L.q) + '</span><br>찾으려 한 것: ' + L.want + ' · 채택 성표 ' + srcLinks(L.got) + ' · 버림 ' + L.drop + '건 ' + vdh('ok', []));
    },
    alt: function (p, S) { return '전환 낮, 도서실의 성표. ' + (p < 0.25 ? '박명의 면이 능선에서 올라옴.' : p < 0.86 ? '종이색 열람 대장. 조회한 칸 ' + M.asked + '/29, 조회 ' + M.queries + '건, 연 문서 ' + M.opened + '건. 고른 줄은 ' + ((S.h.row | 0) + 1) + '째.' : '저녁. 먹색이 천정에서 내려오고 밝은 별부터 다시 켜짐.'); },
    tap: function (x, y, S) { var G = S.G, i; if (!G || S.sz > 1.05) return; i = Math.floor((y - G.top) / G.rh); if (i >= 0 && i < 12) setH(S, 'row', i); },
    drag: function (dx, S) { S.acc = (S.acc || 0) + dx; if (Math.abs(S.acc) > 30) { setH(S, 'row', cl((S.h.row | 0) + (S.acc > 0 ? 1 : -1), 0, 11)); S.acc = 0; } }
  });
})();
