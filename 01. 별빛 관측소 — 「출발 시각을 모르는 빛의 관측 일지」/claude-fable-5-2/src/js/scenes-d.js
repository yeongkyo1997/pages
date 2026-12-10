// ---- 제11야: 블링크 비교기. 같은 시드로 찍은 건판 두 장을 번갈아 띄움. p는 두 건판의 정합 정도
var N11 = (function () {
  var NS = 84, NQ = 7, SH0 = 12, RT0 = 2, THR = 2.2, NT = DV.ds2, ST = [[0.5, 0.5, 2.8]], QQ = [], FG = [], r = rng(1109), u, v, t, ok, j, CL = 0;
  while (ST.length < NS) { // 두 건판에 함께 찍힌 별
    u = 0.04 + r() * 0.92; v = 0.06 + r() * 0.88; t = 1 + 2.4 * Math.pow(r(), 2.6); ok = true;
    for (j = 0; j < ST.length; j++) if (Math.hypot((ST[j][0] - u) * 1.7, ST[j][1] - v) < 0.045) { ok = false; break; }
    if (ok) ST.push([u, v, t]);
  }
  r = rng(7011);
  while (QQ.length < NQ) { // 읽는 날의 건판에만 있는 점 일곱 (일곱은 설명용)
    u = 0.1 + r() * 0.8; v = 0.14 + r() * 0.72; ok = true;
    for (j = 0; j < ST.length; j++) if (Math.hypot((ST[j][0] - u) * 1.7, ST[j][1] - v) < 0.07) ok = false;
    for (j = 0; j < QQ.length; j++) if (Math.hypot((QQ[j][0] - u) * 1.7, QQ[j][1] - v) < 0.16) ok = false;
    if (ok) QQ.push([u, v, 1.7 + r() * 1.1]);
  }
  for (j = 1; j < NQ; j++) if (Math.hypot(QQ[j][0] - 0.5, QQ[j][1] - 0.5) < Math.hypot(QQ[CL][0] - 0.5, QQ[CL][1] - 0.5)) CL = j;
  for (j = 0; j < 2; j++) { r = rng(311 + j * 97); t = new Float32Array(1400 * 3); for (u = 0; u < 1400; u++) { t[u * 3] = r() - 0.5; t[u * 3 + 1] = r() - 0.5; t[u * 3 + 2] = 1.2 + r() * 2.2; } FG.push(t); } // 건판마다 다른 바탕 낱알

  function geo(b) {
    var wide = b.w >= 700, F = { x: b.x0, y: b.y0, w: b.w, h: Math.max(120, b.h - (wide ? 72 : 100)) }, ya = F.y + F.h + (wide ? 20 : 18);
    F.cx = F.x + F.w / 2; F.cy = F.y + F.h / 2;
    return { F: F, wide: wide, ya: ya, yb: ya + (wide ? 28 : 52), xa: F.x + 2, xs: F.x + F.w * (wide ? 0.62 : 0.7), rc: cl(E.S * 0.013, 6, 11) };
  }
  function pos(G, p) { // 건판 A의 자리와, 밀리고 돌아간 건판 B의 자리
    var F = G.F, e = 1 - p, th = RT0 * Math.PI / 180 * e, cs = Math.cos(th), sn = Math.sin(th), A = [], B = [], Q = [], i, x, y;
    for (i = 0; i < NS; i++) { x = F.x + ST[i][0] * F.w; y = F.y + ST[i][1] * F.h; A.push([x, y]); B.push([F.cx + (x - F.cx) * cs - (y - F.cy) * sn + SH0 * e, F.cy + (x - F.cx) * sn + (y - F.cy) * cs]); }
    for (i = 0; i < NQ; i++) { x = F.x + QQ[i][0] * F.w; y = F.y + QQ[i][1] * F.h; Q.push([F.cx + (x - F.cx) * cs - (y - F.cy) * sn + SH0 * e, F.cy + (x - F.cx) * sn + (y - F.cy) * cs]); }
    return { A: A, B: B, Q: Q, e: e };
  }
  function cam(p, G, P) { // 시야 전체 → 한가운데의 한 쌍 → 시야 전체 → 진짜 하나 → 시야 전체
    var F = G.F, Kx = 0.3 * E.S / G.rc, w5 = sseg(p, 0.06, 0.2) * (1 - sseg(p, 0.3, 0.42)), w12 = sseg(p, 0.58, 0.7) * (1 - sseg(p, 0.8, 0.9)),
      K = kf(p, [[0, 1], [0.06, 1], [0.2, 4], [0.3, 4], [0.42, 1], [0.58, 1], [0.7, Kx], [0.8, Kx], [0.9, 1], [1, 1]], true), q = P.Q[CL];
    return { K: K, Kx: Kx, w12: w12, x: F.cx + w5 * ((P.A[0][0] + P.B[0][0]) / 2 - F.cx) + w12 * (q[0] - F.cx), y: F.cy + w5 * ((P.A[0][1] + P.B[0][1]) / 2 - F.cy) + w12 * (q[1] - F.cy) };
  }
  function plates(c, b, al, side) { // 비교기의 시야 틀과 날짜 줄 둘
    var G = geo(b), F = G.F, dd = (G.xs - G.xa) / NT, a0 = side === 1 ? 0.42 : 0.9, a1 = side === 0 ? 0.42 : 0.9, i, x;
    c.strokeStyle = pa(0.42 * al); c.lineWidth = 1; c.strokeRect(F.x + 0.5, F.y + 0.5, F.w - 1, F.h - 1);
    c.strokeStyle = pa(a0 * al); ln(c, G.xa, G.ya, G.xs, G.ya); // 건판 A 아래: 칸 2에서 조사일까지 하루 한 눈금
    c.beginPath(); for (i = 0; i <= NT; i++) { x = G.xa + i * dd; c.moveTo(x, G.ya); c.lineTo(x, G.ya - (i === 0 || i === NT ? 11 : i % 10 === 0 ? 8 : 5)); } c.stroke();
    c.strokeStyle = pa(a1 * al); ln(c, G.xs, G.yb, E.W - 70, G.yb); c.setLineDash([2, 7]); ln(c, E.W - 70, G.yb, E.W + 4, G.yb); c.setLineDash([]); // 건판 B 아래: 눈금 없는 빈 줄
    ln(c, G.xs, G.yb - 11, G.xs, G.yb + 3);
    c.strokeStyle = pa(0.3 * al); c.setLineDash([2, 4]); ln(c, G.xs, G.ya, G.xs, G.yb - 11); c.setLineDash([]);
    tx(c, '칸 2', G.xa, G.ya + 11, 11, 's', pa(0.6 * al), 'left', 'middle'); tx(c, '조사일', G.xs, G.ya + 11, 11, 's', pa(0.6 * al), 'right', 'middle');
  }
  function engage(S) { S.eng = E.nc || 0; } // 건판이나 깜빡 단추를 한 번 누르면 '조작 중'. 이 밤을 떠나거나 Esc·바깥 탭이면 풀림
  function engaged(S) { return S.eng === (E.nc || 0); }
  function blink(S) { // 손으로만, 1초에 두 번까지
    if (E.still || (S.tb != null && E.now - S.tb < 0.5)) return;
    S.side = S.side == null || S.side ? 0 : 1; S.tb = E.now; S.nb = (S.nb || 0) + 1; memo('blink', S.nb + '회'); poke(0.5);
  }
  def('n11', {
    no: '11', noP: [0.01, 0.07], flip: true,
    Z: [[0, 15], [0.06, 15], [0.2, 50], [0.3, 50], [0.42, 15], [0.58, 15], [0.7, 120], [0.8, 120], [0.9, 15], [1, 15]],
    big: big('n11', [0.5, 0.54, 0.6, 0.66], { box: function (b, p) { var F = geo(b).F; return { cx: F.cx, cy: F.cy, w: F.w * 0.9, h: F.h * 0.62 }; } }),
    sky: function (p, S, Z) { return { k: 1.35, a: 0.22 }; },
    far: function (c, p, S, o) { var F = geo(E.vb).F; c.fillStyle = INK; c.fillRect(F.x, F.y, F.w, F.h); c.fillStyle = pa(0.028); c.fillRect(F.x, F.y, F.w, F.h); }, // 건판 유리
    mid: function (c, p, S, Z) {
      var b = E.vb, G = geo(b), F = G.F, P = pos(G, p), C = cam(p, G, P), K = C.K, live = !E.plate, side = live && S.side != null ? S.side : 1, w = live && S.tb != null ? c01((E.now - S.tb) / 0.16) : 1,
        gh = 0.34 * sseg(K, 1.8, 3.4) * (1 - sseg(K, 6, 10)), fg = 0.5 * sseg(K, C.Kx * 0.42, C.Kx * 0.8), sel = S.sel, cs = [], nf = 0, i, q, d, R, x, y, xw, fs, on;
      function sx(X) { return F.cx + (X - C.x) * K; }
      function sy(Y) { return F.cy + (Y - C.y) * K; }
      function one(sd, al) { // 건판 한 장: 바탕 낱알, 별, 그리고 B에만 있는 점
        var a = sd ? P.B : P.A, f = FG[sd], q0 = P.Q[CL], n, x0, y0;
        if (fg * al > 0.01) { c.fillStyle = pa(fg * al); for (n = 0; n < 1400; n++) { x0 = sx(q0[0] + f[n * 3] * 2.3 * F.w / C.Kx); y0 = sy(q0[1] + f[n * 3 + 1] * 2.3 * F.h / C.Kx); if (x0 < F.x || x0 > F.x + F.w || y0 < F.y || y0 > F.y + F.h) continue; c.fillRect(x0, y0, f[n * 3 + 2], f[n * 3 + 2]); } }
        for (n = 0; n < NS; n++) { x0 = sx(a[n][0]); y0 = sy(a[n][1]); R = ST[n][2] * Math.pow(K, 1.15); if (x0 < F.x - R * 2 || x0 > F.x + F.w + R * 2 || y0 < F.y - R * 2 || y0 > F.y + F.h + R * 2) continue; star(c, x0, y0, R, Z, 1100 + n % 6, al); }
        if (sd) for (n = 0; n < NQ; n++) { x0 = sx(P.Q[n][0]); y0 = sy(P.Q[n][1]); R = QQ[n][2] * Math.pow(K, 1.15); if (x0 < F.x - R * 2 || x0 > F.x + F.w + R * 2 || y0 < F.y - R * 2 || y0 > F.y + F.h + R * 2) continue; star(c, x0, y0, R, Z, 1300 + n % 3, al); }
      }
      S.G = G; S.C = C; S.e = P.e; S.hit = ev(S, 'conf', p >= 0.5);
      plates(c, b, 1, side);
      c.save(); c.beginPath(); c.rect(F.x, F.y, F.w, F.h); c.clip();
      if (w < 1) { // 건판을 바꿈: 한쪽에서 덮어 오는 면
        poke(0.2); xw = F.x + F.w * sm(w);
        c.save(); c.beginPath(); c.rect(F.x, F.y, xw - F.x, F.h); c.clip(); one(side, 1); c.restore();
        c.save(); c.beginPath(); c.rect(xw, F.y, F.x + F.w - xw, F.h); c.clip(); one(1 - side, 1); c.restore();
        c.fillStyle = pa(0.5); c.fillRect(xw - 1, F.y, 1, F.h);
      } else { if (gh > 0.01) one(1 - side, gh); one(side, 1); }
      // 차분이 문턱을 넘는 자리마다 적색 동그라미와 물음표
      fs = cl(G.rc * 1.3 * Math.sqrt(K), 10, E.S * 0.11); c.lineWidth = cl(1.4 * Math.pow(K, 0.3), 1.4, 3.2);
      for (i = 0; i < NS + NQ; i++) {
        if (i < NS) { d = Math.hypot(P.B[i][0] - P.A[i][0], P.B[i][1] - P.A[i][1]); if (d <= THR) continue; nf++; x = sx((P.A[i][0] + P.B[i][0]) / 2); y = sy((P.A[i][1] + P.B[i][1]) / 2); R = (G.rc + d / 2) * K; }
        else { q = P.Q[i - NS]; x = sx(q[0]); y = sy(q[1]); R = G.rc * K; }
        if (x < F.x - R || x > F.x + F.w + R || y < F.y - R || y > F.y + F.h + R) continue;
        on = sel && sel[0] === (i < NS ? 0 : 1) && sel[1] === (i < NS ? i : i - NS);
        c.strokeStyle = ra(1); ring(c, x, y, R); if (on) { c.strokeStyle = pa(0.5); ring(c, x, y, R + 4); c.strokeStyle = ra(1); }
        cs.push([x, y, R, i < NS ? 0 : 1, i < NS ? i : i - NS]);
        if (!(i - NS === CL && C.w12 > 0.5 && live)) tx(c, '?', x + R * 0.74 + 2, y - R * 0.74 - 2, fs, 'm', pa(0.86), 'left', 'middle');
      }
      c.restore();
      S.cs = cs; S.nf = nf; S.sd = side;
    },
    lab: function (p, S, Z) {
      var G = S.G, C = S.C, live = !E.plate, F, side, e, i, q, sel = S.sel;
      if (!G) return; F = G.F; side = S.sd; e = S.e;
      lb(S, side ? 'pb' : 'pa', F.x + 8, F.y + 14, {});
      i = F.w < 380 ? 22 : 0; // 좁은 화면에서는 이름표 아래 줄로 내림
      q = roBox(S); if (F.x + F.w - 8 > q.x - 4 && q.b + 12 > F.y + 14 + i) i = q.b + 12 - F.y - 14; // 읽기 창 밑으로 들어가지 않게
      lb(S, 'reg', F.x + F.w - 8, F.y + 14 + i, { a: 'r', t: '정합 오차 ' + (SH0 * e).toFixed(1) + 'px · ' + (RT0 * e).toFixed(1) + '°' });
      lb(S, 'left', F.x + F.w - 8, F.y + 36 + i, { a: 'r', t: '가짜 동그라미 ' + S.nf + '개 남음' });
      lb(S, 'blink', F.x + F.w - 8, F.y + F.h - 14, { a: 'r', t: '깜빡인 횟수 ' + (S.nb || 0) });
      if (G.wide) { lb(S, 'span', G.xs + 12, G.ya - 3, {}); lb(S, 'after', G.xs - 10, G.yb, { a: 'r' }); lb(S, 'empty', F.x + F.w - 4, G.yb - 13, { a: 'r' }); lb(S, 'same', G.xs + 12, G.yb + 13, {}); }
      else { lb(S, 'span', G.xa, G.ya + 28, {}); lb(S, 'after', G.xs - 8, G.yb, { a: 'r' }); lb(S, 'empty', F.x + F.w, G.yb + 21, { a: 'r' }); }
      if (C.w12 > 0.5) for (i = 0; i < S.cs.length; i++) { q = S.cs[i]; if (q[3] === 1 && q[4] === CL) lb(S, 'q', q[0] + q[2] * 0.3, q[1] - q[2] * 0.52, {}); } // 접사: 동그라미 안의 물음표 하나
      if (sel || !live) for (i = 0; i < S.cs.length; i++) { // 누르면 나오는 것은 이 한 줄뿐
        q = S.cs[i]; if (live ? q[3] !== sel[0] || q[4] !== sel[1] : q[3] !== 1 || q[4] !== CL) continue;
        if (q[0] > F.cx) lb(S, 'what', q[0] - q[2] - 8, q[1] + (C.w12 > 0.5 ? q[2] * 0.4 : 0), { a: 'r' }); else lb(S, 'what', q[0] + q[2] + 8, q[1] + (C.w12 > 0.5 ? q[2] * 0.4 : 0), {});
      }
      ro(S, '<b>건판 ' + (side ? 'B · 읽는 날의 하늘(가상)' : 'A · 조사일까지 대조한 하늘') + '</b> · 깜빡인 횟수 ' + (S.nb || 0) + '<br>' + (E.mobile ? '화면 탭이나 깜빡 단추로 건판을 바꿈' : engaged(S) ? '조작 중 · 스페이스바도 건판을 바꿈. Esc나 바깥 탭으로 놓음. 동그라미를 누르면 판정만 나옴' : '화면 탭 · 깜빡 단추로 건판을 바꿈(누른 뒤에는 스페이스바도). 동그라미를 누르면 판정만 나옴'));
    },
    alt: function (p, S) {
      var e = 1 - p, side = E.plate || S.side == null ? 1 : S.side;
      return '제11야 블링크 비교기. ' + magName(zoomOf(SC.n11, p)) + '. ' + (p < 0.12 ? '시야 가득 별마다 적색 가짜 동그라미와 물음표.' : p < 0.36 ? '어긋나 겹친 별상 한 쌍과 그 둘레의 동그라미.' : p < 0.62 ? '가짜 동그라미가 시야 가장자리부터 꺼지는 중. 거대한 (  )일.' : p < 0.86 ? '은 입자 접사. 건판 B에는 낱알 뭉치, 건판 A의 같은 자리는 빈 유리. 큰 적색 동그라미 안에 물음표 하나.' : '정합이 끝나 동그라미 일곱만 남음. 무엇인지는 적지 않음.')
        + ' 지금 건판 ' + (side ? 'B(읽는 날의 하늘, 가상)' : 'A(조사일까지 대조한 하늘)') + '. 정합 오차 ' + (SH0 * e).toFixed(1) + 'px, ' + (RT0 * e).toFixed(1) + '도. 가짜 동그라미 ' + (S.nf == null ? '' : S.nf + '개') + '. 깜빡인 횟수 ' + (S.nb || 0) + '. 아래 줄: 칸 2에서 조사일까지 하루 한 눈금 ' + NT + '일, 조사일 뒤는 눈금 없는 빈 줄 (  )일.' + (S.sel ? ' 누른 동그라미: 무엇인지 지어내지 않음(관측되지 않음).' : '');
    },
    act: function (k, S) { if (k === 'blink') { engage(S); blink(S); } },
    on: function (k, S) { if (k === 'q') S.sel = [1, cl(S.h.q | 0, 0, NQ - 1)]; },
    tap: function (x, y, S) {
      var cs = S.cs || [], best = -1, bd = 1e9, i, d;
      for (i = 0; i < cs.length; i++) { d = Math.hypot(cs[i][0] - x, cs[i][1] - y); if (d < Math.max(22, cs[i][2]) && d < bd) { bd = d; best = i; } }
      engage(S); if (best >= 0) { S.sel = [cs[best][3], cs[best][4]]; poke(); } else blink(S);
    }
  });
  // 스페이스바는 스크롤의 것. 독자가 이 밤의 건판을 한 번 누른 뒤(조작 중)에만 깜빡이 되고, Esc·바깥 탭·밤을 떠나면 다시 스크롤로 돌아감
  document.addEventListener('keydown', function (e) {
    var t = e.target, S = st('n11');
    if (e.key === 'Escape') { if (engaged(S)) { S.eng = -1; poke(); } return; }
    if (e.key !== ' ' || E.still || !E.cur || E.cur.sc !== 'n11' || !engaged(S) || e.ctrlKey || e.metaKey || e.altKey || (t && t.closest && t.closest('button,input,a,select,textarea,summary'))) return;
    e.preventDefault(); blink(S);
  });
  document.addEventListener('pointerdown', function (e) { var s = BY.n11, S = st('n11'); if (s && engaged(S) && !s.st.contains(e.target)) { S.eng = -1; poke(); } });
  return { plates: plates, stars: function (b) { var G = geo(b), F = G.F; return ST.map(function (s) { return [F.x + s[0] * F.w, F.y + s[1] * F.h, s[2]]; }); } };
})();
function n11Stars(b) { return N11.stars(b); }
function n11Plates(c, b, al) { N11.plates(c, b, al, null); }

// ---- 제12야: 시상 판정기. 위상 스크린이 창 앞을 지나가고, 요동 지수가 기준을 넘으면 슬릿 셔터의 널빤지가 내려옴
var N12 = (function () {
  var NP = 8, THRI = 1.5, STEP = 0.4, FLOOR = 0.8, LS = 24, NK = 14, CH = D.SELF.chalk, NB = D.SEALED.length, BG = big('n12', [0.9, 0.935, 0.975, 0.995], {}), PO = [0.9, 0.925, 0.955, 0.972],
    SN = ['s0', 's1', 's2', 's3', 's4'], LC = null,
    ENV = [[0, 0.8], [0.16, 0.8], [0.25, 2.15], [0.31, 1.1], [0.38, 2.5], [0.44, 1.3], [0.5, 2.95], [0.58, 2.8], [0.66, 3.3], [0.72, 3.75], [0.8, 3.7], [0.86, 4.6], [0.9, 9], [1, 12]],
    BANDS = [0.25, 0.38, 0.5, 0.72, 0.9], AUXL = ['self', 'r0', 'r1', 'r2', 'c24'], AUXR = ['c23b', 'c23a', 'c16', 'c16b', 'c16c'], AP = [], ALL = [1, 1, 1, 1, 1, 1, 1, 1], i,
    C23 = ['c23a', 'c23b'].map(function (k) { return parseFloat((/([\d.]+)%/.exec(D.LB.n12[k][0]) || [0, 0])[1]); });
  for (i = 0; i < NK; i++) AP.push([h2(1201, i) - 0.5, h2(1202, i) - 0.5]);
  function vn(x, y) { var xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy); return lerp(lerp(h2(xi, yi), h2(xi + 1, yi), u), lerp(h2(xi, yi + 1), h2(xi + 1, yi + 1), u), v); }
  function fbm(x, y) { var s = 0, a = 0.5, f = 1, n; for (n = 0; n < 4; n++) { s += a * vn(x * f + n * 17.3, y * f + n * 9.1); a *= 0.5; f *= 2; } return s; } // 프랙탈 노이즈, 옥타브 4
  function grad(x, y) { return [(fbm(x + 0.05, y) - fbm(x - 0.05, y)) * 10, (fbm(x, y + 0.05) - fbm(x, y - 0.05)) * 10]; }
  function stt(p, S) { // 창 앞 스크린의 기울기 → 별상이 흩어진 자리들 → 그 RMS가 요동 지수
    var m = cl((S.h.flow == null ? 100 : S.h.flow) / 100, 0.5, 2), sp = Math.max(0, kf(p, ENV) * m - FLOOR), X = p * LS, o = [], q = 0, k, g, I;
    for (k = 0; k < NK; k++) { g = grad(X + AP[k][0], 3.7 + AP[k][1]); o.push(g); q += g[0] * g[0] + g[1] * g[1]; }
    q = Math.sqrt(q / NK) || 1; for (k = 0; k < NK; k++) { o[k][0] *= sp / q; o[k][1] *= sp / q; }
    q = 0; for (k = 0; k < NK; k++) q += o[k][0] * o[k][0] + o[k][1] * o[k][1];
    I = FLOOR + Math.sqrt(q / NK);
    return { m: m, I: I, o: o, sp: sp, np: I > THRI ? Math.min(NP, Math.ceil((I - THRI) / STEP - 1e-6)) : 0 };
  }
  function lw(S, k) { var L = S.lbs[k], c; if (!L) return 0; if (E.plate) { c = E.plate.c; c.font = FS(12.5, 's'); return c.measureText(L.t + (L.vd ? ' ' + vdt(L.vd, L.src) : '')).width; } return L.w || L.t.length * 8.5 + (L.vd ? 120 : 0); }
  function mxw(S, a) { var w = 0, i; for (i = 0; i < a.length; i++) w = Math.max(w, lw(S, a[i])); return w; }
  function pw(px) { var w = 0, i; if (!MEAS) MEAS = document.createElement('canvas').getContext('2d'); MEAS.font = FS(px, 'p'); for (i = 0; i < 5; i++) w = Math.max(w, MEAS.measureText(CH[i]).width); return w; }
  function lay(b) { // 셔터 면의 글 자리: 원칙 칸 다섯, 그리고 거대한 숫자가 설 자리
    var S = st('n12'), wn = mxw(S, SN), wl = mxw(S, AUXL), wr = mxw(S, AUXR), key = [E.W, E.H, b.x0, b.y0, b.x1, b.y1, E.fonts ? 1 : 0, E.plate ? 1 : 0, wn | 0, wl | 0, wr | 0].join(),
      PH = E.H / NP, top = Math.max(b.y0 + 2, PH), bot = Math.min(b.y1, 6 * PH), RH = Math.max(40, (bot - top) / 5), L, px, w1, w2, bw, G, sp, x0, xb, xg, wc, free, zh;
    if (LC && LC.key === key) return LC;
    L = { key: key, PH: PH, top: top, RH: RH };
    px = cl(RH * 0.36, 17, 42); w1 = Math.max(pw(px), wl); bw = px * 2.5; w2 = Math.max(bw + 10 + wn, wr); wc = 36 + w1 + 28 + w2 + 28;
    if (b.w >= 700 && b.w - wc >= 250) { // 넓은 화면: 원칙 | 괄호 | 거대한 숫자
      G = cl(b.w * 0.3, 250, 520); sp = Math.max(0, b.w - wc - G) / 3; x0 = b.x0 + 36 + sp; xb = x0 + w1 + 28 + sp; xg = xb + w2 + 28 + sp * 0.5;
      L.wide = true; L.nl = 2; L.px = px; L.x0 = x0; L.xb = xb; L.bw = bw; L.bh = px * 1.05; L.xr = x0 - 22; L.xl = xb + bw + 10; L.ys = [0.32, 0.74]; L.yb = 0.32;
      L.gz = { cx: (xg + b.x1) / 2, w: b.x1 - xg, cy: top + 2.5 * RH, h: 3.6 * RH };
      return (LC = L);
    }
    if (E.plate) { zh = cl(b.h * 0.2, 64, 150); top = b.y0 + 2; bot = b.y1 - zh - 4; RH = Math.max(36, (bot - top) / 5); L.top = top; L.RH = RH; } // 정지 건판: 아래 띠를 숫자의 자리로 비움
    L.wide = false; L.nl = RH >= (E.plate ? 60 : 66) ? 4 : RH >= 50 ? 3 : 2; px = cl(RH * (L.nl > 2 ? 0.25 : 0.34), 17, 30); x0 = b.x0 + 30;
    bw = cl(b.x1 - 2 - wn - 8 - x0, 26, px * 2.5);
    L.px = px; L.x0 = x0; L.xb = x0; L.bw = bw; L.bh = Math.min(px * 1.05, RH * 0.27); L.xr = b.x0 + 10; L.xl = x0 + bw + 8;
    L.ys = L.nl === 4 ? [0.14, 0.4, 0.64, 0.87] : L.nl === 3 ? [0.2, 0.52, 0.82] : [0.28, 0.72]; L.yb = L.ys[1];
    wc = Math.max(pw(px), bw + 8 + wn, wl, wr); free = b.x1 - (x0 + wc + 24);
    if (free >= 200) L.gz = { cx: b.x1 - free / 2, w: free, cy: top + 2.5 * RH, h: 3.6 * RH };
    else if (E.plate) L.gz = { cx: b.cx, w: b.w * 0.92, cy: (bot + 4 + b.y1) / 2, h: b.y1 - bot - 4, low: true };
    else L.gz = { cx: b.cx + bw * 0.5, w: b.w * 0.9 - bw, cy: top + 2.5 * RH, h: 3.2 * RH, over: true }; // 좁은 화면: 숫자가 서 있는 동안은 괄호만 남김
    return (LC = L);
  }
  function ins(b) { var hh = cl(E.S * 0.13, 50, 118), gw = Math.min(360, b.w * 0.6), sy = Math.min(E.H * 0.62, b.y1 - hh - 74); return { sx: b.cx, sy: sy, hh: hh, gw: gw, gx0: b.cx - gw / 2, gy: sy + hh + 40 }; }
  function plankY(i, e, PH) { var t = e > 1 ? 1 : e < 0 ? 0 : e; return i * PH - (1 - t) * ((i + 1) * PH + 14) + Math.max(0, e - 1) * 46; }
  function planks(c, L, e, rm, ga) {
    var i, y, h, g, yy;
    for (i = 0; i < NP; i++) {
      if (e[i] <= 0.004) continue; y = plankY(i, e[i], L.PH); h = (L.PH - 2) * (1 - (rm ? rm[i] : 0)); if (h < 0.5) continue;
      c.fillStyle = da(1); c.fillRect(-2, y, E.W + 4, h); c.fillStyle = pa(0.035); c.fillRect(-2, y, E.W + 4, h);
      if (ga > 0.01) { c.strokeStyle = pa(0.05 * ga); c.lineWidth = 1; c.beginPath(); for (g = 0; g < 5; g++) { yy = y + (0.12 + 0.19 * g + 0.08 * h2(1210 + i, g)) * L.PH; if (yy > y + h - 2) continue; c.moveTo(-2, yy); c.lineTo(E.W + 2, yy + (h2(1220 + i, g) - 0.5) * 5); } c.stroke(); }
      c.fillStyle = pa(0.16); c.fillRect(-2, y, E.W + 4, 1);
    }
  }
  function paren(c, x, y, bw, bh, t, al) { // 분필 괄호: 왼쪽 획 다음 오른쪽 획. 안은 끝까지 비움
    var g = bh * 0.22, s, n, k, u, tt;
    c.strokeStyle = pa(0.84 * al); c.lineWidth = 3.2; c.lineCap = 'round';
    for (s = 0; s < 2; s++) {
      tt = c01(t * 2 - s); if (tt <= 0) continue; n = Math.max(2, Math.round(16 * tt)); c.beginPath();
      for (k = 0; k <= n; k++) { u = tt * k / n; if (k) c.lineTo(s ? x + bw - g + 4 * g * u * (1 - u) : x + g - 4 * g * u * (1 - u), y - bh / 2 + bh * u); else c.moveTo(s ? x + bw - g : x + g, y - bh / 2); }
      c.stroke();
    }
    c.lineCap = 'butt';
  }
  function ruler(c, L, al) { // 칸 23: 0에서 시작하는 분필 눈금 위의 높이 둘
    var x = L.xr, y1 = L.top + 5 * L.RH - 6, y0 = L.top + 6, k, y;
    c.strokeStyle = pa(0.7 * al); c.lineWidth = 1.6; ln(c, x, y0, x, y1); c.lineWidth = 1;
    c.beginPath(); for (k = 0; k <= 10; k++) { y = y1 + (y0 - y1) * k / 10; c.moveTo(x, y); c.lineTo(x + (k % 5 === 0 ? 7 : 4), y); } c.stroke();
    c.lineWidth = 2.6; c.strokeStyle = pa(0.95 * al); for (k = 0; k < 2; k++) { y = y1 + (y0 - y1) * C23[k] / 100; ln(c, x - 4, y, x + 8 + k * 4, y); }
    tx(c, '0', x + 10, y1 - 1, 10, 'm', pa(0.6 * al), 'left', 'middle');
  }
  function content(c, L, e, rm, bt, al, pd) { // 널빤지에 적힌 것. 널빤지와 함께 오르내림
    var i, j, y, h, y0;
    for (i = 0; i < NP; i++) {
      if (e[i] <= 0.004) continue; y = plankY(i, e[i], L.PH); h = (L.PH - 2) * (1 - (rm ? rm[i] : 0)); if (h < 1) continue;
      c.save(); c.beginPath(); c.rect(-2, y, E.W + 4, h); c.clip(); c.translate(0, y - i * L.PH);
      for (j = 0; j < 5; j++) {
        y0 = L.top + j * L.RH; if (y0 + L.RH < i * L.PH - 4 || y0 > (i + 1) * L.PH + 4) continue;
        chalk(c, CH[j], L.x0, y0 + L.RH * L.ys[0], L.px, al * (pd == null ? 1 : pd), 'left', 1230 + j);
        if (bt[j] > 0) paren(c, L.xb, y0 + L.RH * L.yb, L.bw, L.bh, bt[j], al);
      }
      ruler(c, L, al); c.restore();
    }
  }
  function sky12(c, b, p, S, Z, T, G, edge) { // 하늘 쪽: 능선, 위상 스크린의 띠, 요동 지수 눈금, 별상
    var sx = G.sx, sy = G.sy, hh = G.hh, VW = 2.5 * E.W, dx = 26, i0 = Math.floor((p - sx / VW) * VW / dx), i1 = Math.ceil((p + (E.W - sx) / VW) * VW / dx), aw = 0.5 / LS * VW,
      Rs = zr(Z, [2.2, 3, 5, cl(E.S * 0.032, 16, 30), 30]), u = 0.55 * Rs, wc = 1 - sseg(T.sp, 0.05, 0.9), i, j, xi, x, y, g, a, len, e, mx = 0, my = 0, k, X;
    ridge(c, kf45(Z), 1, 43);
    if (edge >= G.gy + 40) return; // 셔터가 기기까지 덮으면 틈으로 하늘만 보임
    c.strokeStyle = pa(0.3); c.lineWidth = 1; ln(c, 0, sy - hh, E.W, sy - hh); ln(c, 0, sy + hh, E.W, sy + hh);
    for (i = i0; i <= i1; i++) { // 스크린의 기울기를 짧은 금으로: 길수록 요동이 셈
      xi = i * dx / VW; if (xi < 0 || xi > 1) continue; x = sx + (xi - p) * VW; e = Math.max(0, kf(xi, ENV) * T.m - FLOOR); c.strokeStyle = pa(0.18 + 0.5 * c01(e / 2.4)); c.beginPath();
      for (j = 0; j < 5; j++) { y = sy + (j - 2) * hh * 0.4 + (h2(1240, i * 7 + j) - 0.5) * 6; g = grad(xi * LS, 3.7 + (j - 2) * 0.24); len = cl(2 + Math.hypot(g[0], g[1]) * e * 9, 2, 28) / 2; a = Math.atan2(g[1], g[0]); c.moveTo(x - Math.cos(a) * len, y - Math.sin(a) * len); c.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len); }
      c.stroke();
    }
    for (k = 0; k < BANDS.length; k++) { x = sx + (BANDS[k] - p) * VW; if (x < -40 || x > E.W + 40) continue; c.strokeStyle = pa(0.7); c.lineWidth = 1.4; ln(c, x, sy - hh - 9, x, sy - hh); tx(c, '띠 ' + (k + 1), x + 5, sy - hh - 9, 11, 's', pa(0.6), 'left', 'middle'); } // 요동이 센 띠의 자리는 미리 정해져 있음
    c.strokeStyle = pa(0.55); c.lineWidth = 1; c.setLineDash([3, 5]); ln(c, sx - aw, sy - hh, sx - aw, sy + hh); ln(c, sx + aw, sy - hh, sx + aw, sy + hh); c.setLineDash([]);
    tx(c, '창', sx, sy + hh + 11, 11, 's', pa(0.6), 'center', 'middle');
    // 요동 지수 눈금 (0–5, 기준 1.5)
    y = G.gy; c.strokeStyle = pa(0.6); c.lineWidth = 1; ln(c, G.gx0, y, G.gx0 + G.gw, y); c.beginPath();
    for (k = 0; k <= 10; k++) { x = G.gx0 + G.gw * k / 10; c.moveTo(x, y); c.lineTo(x, y + (k % 2 ? 4 : 7)); } c.stroke();
    for (k = 0; k <= 5; k++) tx(c, String(k), G.gx0 + G.gw * k / 5, y + 15, 10, 'm', pa(0.45), 'center', 'middle');
    x = G.gx0 + G.gw * THRI / 5; c.strokeStyle = pa(0.95); c.lineWidth = 1.6; ln(c, x, y - 12, x, y + 9);
    c.fillStyle = pa(0.5); for (k = 1; k < NP; k++) c.fillRect(G.gx0 + G.gw * (THRI + STEP * k) / 5 - 1, y - 5, 2, 2); // 널빤지 한 장씩의 자리
    X = Math.min(T.I, 5.12); x = G.gx0 + G.gw * X / 5; c.fillStyle = pa(1); c.beginPath(); c.moveTo(x, y - 2); c.lineTo(x - 5, y - 12); c.lineTo(x + 5, y - 12); c.closePath(); c.fill();
    if (T.I > 5.12) { c.strokeStyle = pa(1); c.lineWidth = 1.4; arrow(c, x + 8, y - 7, x + 22, y - 7, 5); }
    // 별상: 요동이 없으면 회절 고리가 또렷한 점상, 세지면 흩어진 반점들
    for (k = 0; k < NK; k++) { mx += T.o[k][0] / NK; my += T.o[k][1] / NK; }
    if (wc < 0.99) { c.fillStyle = pa(0.07 * (1 - wc)); disc(c, sx, sy, Rs * (1.3 + T.sp * 0.5)); c.fillStyle = pa(0.42 * (1 - wc)); for (k = 0; k < NK; k++) disc(c, sx + u * T.o[k][0], sy + u * T.o[k][1], Math.max(0.7, Rs * 0.36)); }
    if (wc > 0.01) star(c, sx + u * mx * 0.3, sy + u * my * 0.3, Rs, Z, 1201, wc);
  }
  def('n12', { rl: 3,
    no: '12', noP: [0.01, 0.07], flip: true,
    Z: [[0, 50], [0.3, 50], [0.42, 1], [1, 1]],
    mag: function (p, S) { return S.K > 3 ? '접사 · 분필 한 획' : ''; },
    mid: function (c, p, S, Z) {
      var b = E.vb, L = lay(b), G = ins(b), T = stt(p, S), live = !E.plate, e = [], bt = [], nbr = 0, edge = 0, Kc = 0.5 * E.S / 3.2, gz = L.gz, gq = L.bh * 0.22,
        by = L.top + 3 * L.RH + L.RH * L.yb, ua = cl((E.H / (2 * Kc) * 0.75 - 1.6) / L.bh, 0.04, 0.5), A = [L.xb + gq - 4 * gq * ua * (1 - ua), by - L.bh / 2 + L.bh * ua], // 접사의 자리: 넷째 괄호 왼쪽 획의 첫머리
        i, K, ia2, vx, vy, w, q, a, e2, px, cy, m, n, s, y, k0, k1, k, x, u, um, N, al, sz, v, t2;
      for (i = 0; i < NP; i++) { e[i] = ev(S, 'pk' + i, i < T.np, i ? 3 : 5); if (e[i] > 0.5) edge = (i + 1) * L.PH; }
      for (i = 0; i < 5; i++) { bt[i] = !live && p >= 0.9 ? 1 : seg(p, 0.4 + 0.1 * i, 0.5 + 0.1 * i); if (bt[i] >= 1) nbr++; }
      ia2 = cl(Math.floor(A[1] / L.PH), 0, NP - 1);
      K = Math.exp(Math.log(kf(p, [[0, 1], [0.675, 1], [0.73, Kc], [0.78, Kc], [0.84, 1], [1, 1]], true)) * c01(e[ia2]));
      q = gz.over ? PO : BG.P; e2 = seg(p, q[0], q[1]); a = Math.min(sseg(p, q[0], q[0] + 0.012), 1 - sseg(p, q[2], q[3])); if (!live && E.plate.labels && p >= 1) { e2 = 1; a = 1; }
      if (K >= 1.02 || !E.fonts) a = 0;
      S.L = L; S.G = G; S.T = T; S.K = K; S.edge = edge; S.bt = bt; S.nbr = nbr; S.cf = ev(S, 'conf', nbr >= NB); S.ga = a;
      if (live && E.cur === BY.n12 && !S.fresh) memo('seeing', T.I.toFixed(2));
      if (K < 4) sky12(c, b, p, S, Z, T, G, edge);
      w = sseg(K, 1, 5); vx = lerp(A[0], E.W / 2, w); vy = lerp(A[1], b.cy, w);
      if (K <= 4) { // 셔터 면: 널빤지, 거대한 숫자, 분필
        c.save(); c.translate(vx, vy); c.scale(K, K); c.translate(-A[0], -A[1]);
        planks(c, L, e, null, 1 - sseg(K, 1.5, 4));
        if (a > 0) {
          px = gsize(BG.t, 520, gz.h * 0.8, gz.w * 0.96); m = gmask(BG.t, Math.round(px)); cy = gz.cy - px * 0.07; giant(c, BG.t, gz.cx, cy, px, e2, a * 0.86, 'band');
          y = cy - m.h / 2 + m.yb + Math.max(17, px * 0.075); tx(c, BG.sub, gz.cx, y, Math.max(13, Math.min(22, px * 0.1)), 's', pa(a * sseg(e2, 0.3, 0.8)), 'center', 'middle'); S.gy1 = y + 16;
        }
        content(c, L, e, null, bt, 1, gz.over && live ? 1 - 0.74 * a : 1);
        c.restore();
      } else { c.fillStyle = da(1); c.fillRect(-2, -14, E.W + 4, E.H + 28); c.fillStyle = pa(0.035); c.fillRect(-2, -14, E.W + 4, E.H + 28); }
      if (K > 1.5) { // 접사: 나뭇결
        al = sseg(K, 1.5, 4);
        for (n = 0; n < 6; n++) {
          s = 9 / Math.pow(3, n) * K; if (s < 7 || s > 2.2 * E.H) continue; a = 0.1 * c01((s - 7) / 24) * al; c.strokeStyle = pa(a); c.lineWidth = cl(s / 160, 1, 2.4); c.beginPath();
          k0 = Math.floor((A[1] - vy / K) * K / s) - 1; k1 = Math.ceil((A[1] + (E.H - vy) / K) * K / s) + 1;
          for (k = k0; k <= k1; k++) { y = vy + (k * s / K - A[1]) * K; u = Math.min(7, s * 0.12); c.moveTo(-4, y + (h2(1250 + n, k) - 0.5) * u); c.bezierCurveTo(E.W * 0.3, y + (h2(1260 + n, k) - 0.5) * u * 2, E.W * 0.7, y + (h2(1270 + n, k) - 0.5) * u * 2, E.W + 4, y + (h2(1280 + n, k) - 0.5) * u); }
          c.stroke();
        }
      }
      if (K > 4) { // 획 하나: 굵어진 금 위에 가루의 결. 나뭇결의 골에는 가루가 덜 앉음
        c.save(); c.translate(vx, vy); c.scale(K, K); c.translate(-A[0], -A[1]); paren(c, L.xb, by, L.bw, L.bh, bt[3], lerp(1, 0.17, sseg(K, 6, 40))); c.restore();
        al = sseg(K, Kc * 0.1, Kc * 0.5); um = c01(bt[3] * 2); N = [5000, 8000, 11000][E.tier]; sz = Math.sqrt(K / Kc) * cl(E.S / 800, 0.6, 1.1);
        if (al > 0.01 && um > 0) for (k = 0; k < N; k++) {
          v = h2(91, k) - 0.5; u = ua + v * 1.3 * E.H / (Kc * L.bh); if (u > um || u * L.bh < -1.7) continue;
          if (h2(95, k) > 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(v * E.H * 0.11 + 3 * h2(96, (v * 40) | 0)))) continue;
          t2 = (h2(92, k) + h2(93, k) - 1) * 0.62 * 3.2; if (u < 0 && t2 * t2 + u * u * L.bh * L.bh > 2.9) continue;
          x = vx + (L.xb + gq - 4 * gq * u * (1 - u) + t2 - A[0]) * K; y = vy + (by - L.bh / 2 + L.bh * u - A[1]) * K; if (x < -6 || x > E.W + 6 || y < -6 || y > E.H + 6) continue;
          w = (1.2 + h2(94, k) * 3.2 + (k % 23 === 0 ? 3 : 0)) * sz; c.fillStyle = pa(al * (0.42 + 0.5 * h2(97, k))); c.fillRect(x, y, w, w * (0.7 + 0.6 * h2(98, k)));
        }
      }
    },
    lab: function (p, S, Z) {
      var b = E.vb, L = S.L, T = S.T, G = S.G, live = !E.plate, edge = S.edge, nbr = S.nbr, j, y0, y, full, cs;
      if (!L) return;
      ro(S, '<b>요동 지수 ' + T.I.toFixed(2) + '</b> · 기준 ' + THRI + ' <span class="sim">시뮬레이션용</span> · 내려앉은 널빤지 ' + T.np + '/' + NP + ' · 흐름 ×' + T.m.toFixed(2) + '<br>' + (E.mobile ? '' : '지수는 별상이 흩어진 자리들의 RMS. ') + '가로로 끌면 흐름 속도(0.5–2배)만 바뀜');
      if (S.K > 1.3) return;
      if (G.gy - 36 > edge) { // 하늘이 보이는 동안의 기기 라벨
        lb(S, 'seeing', G.gx0, G.gy - 25, { t: '요동 지수 ' + T.I.toFixed(2) }); lb(S, 'planks', G.gx0 + G.gw, G.gy - 25, { a: 'r', t: '내려앉은 널빤지 ' + T.np + '/' + NP });
        lb(S, 'limit', G.gx0 + G.gw * THRI / 5, G.gy + 31, { a: 'c' });
      }
      cs = { s: (0.7 + 0.3 * Math.min(1.25, S.cf)) * Math.min(1, (E.W - 12) / (S.lbs.c24 && S.lbs.c24.w || 1)) };
      if (live && L.gz.over && S.ga > 0.2) { cs.a = 'c'; cs.v = 't'; lb(S, 'c24', L.gz.cx, S.gy1, cs); return; } // 좁은 화면: 숫자가 서 있는 동안은 괄호와 칸 24만
      full = edge >= L.top + 5 * L.RH - 8; // 분필 눈금이 0까지 다 보일 때에만 칸 23을 읽음
      function aux(k, x, yy) { if (!k || yy + 9 > edge || (k === 'c24' && nbr < NB && live) || ((k === 'c23a' || k === 'c23b') && !full)) return; lb(S, k, x, yy, k === 'c24' ? cs : {}); }
      for (j = 0; j < 5; j++) {
        y0 = L.top + j * L.RH; y = y0 + L.RH * L.yb;
        if (S.bt[j] >= 1 && y + 9 < edge) lb(S, 's' + j, L.xl, y, {});
        if (L.wide) { y = y0 + L.RH * L.ys[1]; aux(AUXL[j], L.x0, y); aux(AUXR[j], L.xb, y); }
        else if (L.nl === 4) { aux(AUXL[j], L.x0, y0 + L.RH * L.ys[2]); aux(AUXR[j], L.x0, y0 + L.RH * L.ys[3]); }
        else if (L.nl === 3) aux(p < 0.8 && live ? AUXL[j] : AUXR[j], L.x0, y0 + L.RH * L.ys[2]);
      }
      if (p >= 0.4 && L.top + L.RH * 0.5 < edge) {
        if (L.wide) { if (L.top - b.y0 >= 26) lb(S, 'sealed', L.xb, L.top - 13, { t: '빈 괄호 ' + nbr + '/' + NB }); else lb(S, 'sealed', L.gz.cx, L.top + 10, { a: 'c', t: '빈 괄호 ' + nbr + '/' + NB }); }
        else lb(S, 'sealed', b.x1 - 2, L.top + L.RH * L.ys[0], { a: 'r', t: '빈 괄호 ' + nbr + '/' + NB });
      }
      if (full) { y = L.top + 5 * L.RH + 11; if (y + 9 <= b.y1) lb(S, 'c23x', L.x0, y, {}); else lb(S, 'c23x', b.x1 - 2, L.top + 4 * L.RH + L.RH * L.ys[0], { a: 'r' }); }
    },
    alt: function (p, S) {
      var T = S.T || stt(p, S), n = 0, j; for (j = 0; j < 5; j++) if (p >= 0.5 + 0.1 * j) n++;
      return '제12야 관측 불가 조건. ' + (p < 0.18 ? '고배율. 회절 고리가 또렷한 점상, 셔터는 열려 있음.' : p < 0.32 ? '첫 요동 띠. 별상이 끓듯 퍼지고 널빤지가 내려앉음.' : p < 0.62 ? '맨눈. 셔터가 내려와 분필로 적은 원칙과 빈 괄호가 보임.' : p < 0.82 ? '접사. 나뭇결 위의 분필 한 획과 가루의 결.' : '널빤지 여덟 장이 다 내려와 화면 전체가 닫힌 셔터 면.')
        + ' 요동 지수 ' + T.I.toFixed(2) + '(기준 ' + THRI + ', 시뮬레이션용), 내려앉은 널빤지 ' + T.np + '/' + NP + ', 흐름 속도 ' + T.m.toFixed(2) + '배. 분필 원칙 다섯 줄(자기 평가): ' + CH.join(', ') + '. 빈 괄호 ' + n + '/' + NB + ': ' + D.SEALED.map(function (s) { return s.name; }).join(', ') + ' 모두 (  ).';
    },
    drag: function (dx, S) { setH(S, 'flow', (S.h.flow == null ? 100 : S.h.flow) + dx * 0.25); }
  });
  return { face: function (c, b, rm) { var L = lay(b); planks(c, L, ALL, rm, 1); content(c, L, ALL, rm, ALL, 1); }, lay: lay };
})();

// ---- 마지막 칸: 종이 성좌 조견판. 바깥 원판(월·일 365칸) 위에 안쪽 원판(시각 24칸, 타원 창)이 얹혀 있음. 관측 일시는 원판을 돌리는 손만 정함
(function () {
  var ML = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31], MC = [0], KD = [], DM = [], TILT = -Math.PI - 0.21, X0 = 1 / 48, RI = 0.86, WA = 0.58, WB = 0.44, WO = 0.12, LWD = 0.0075, NIB = 0.085,
    NUM = ['c2', 'c1', 'sv', 'a12', 'as1', 'stars'], TAG = ['칸 2', '칸 1', '조사일'], PINT = [0.4, 0.44, 0.47], PENK = [[0.56, 0], [0.7, 6.6], [0.722, 6.86], [0.732, 6.875], [0.74, 7], [0.76, 7], [0.84, 11]],
    NQ = [[0.006, 0.0016], [0.045, 0.014], [0.07, 0.012], [0.085, 0.0085], [0.5, 0.0095]], WST = [], PIN, BST = null, LCF = null, BLK = null, i, j,
    BGF = big('fin', [0.872, 0.92, 2, 3], { ink: true, inkStay: true, style: 'tick', al: 0.85, noBand: true, box: function (b) { return base(b).gb; } });
  for (i = 0; i < 12; i++) { MC.push(MC[i] + ML[i]); for (j = 1; j <= ML[i]; j++) { DM.push(j); KD.push(j === 1 ? 2 : j % 5 === 0 && j < 30 ? 1 : 0); } }
  for (i = 0; i < 12; i++) WST.push([(MINI.st[i][0] / 24 - 0.5) * 2 * WA * 0.84, WO - MINI.st[i][1] / 45 * WB * 0.78]); // 미니 성도의 열두 별을 타원 창 안에
  function doy(s) { return MC[+s.slice(5, 7) - 1] + (+s.slice(8, 10)) - 1; }
  PIN = [doy(D.V.d2), doy(D.V.d1), doy(D.SURVEY)]; // 바늘 셋의 자리: 칸 2, 칸 1, 조사일 (한 바퀴 365일)
  function thd(d, TL) { return TL - Math.PI / 2 + d / 365 * TAU; }
  function pll(p, k) { var n; if (p <= k[0][0]) return k[0][1]; for (n = 1; n < k.length; n++) if (p <= k[n][0]) return lerp(k[n - 1][1], k[n][1], (p - k[n - 1][0]) / (k[n][0] - k[n - 1][0])); return k[k.length - 1][1]; }
  function off(x, y, m) { return x < -m || x > E.W + m || y < -m || y > E.H + m; }
  function hands(S) { // 독자의 손. 돌린 적이 없으면 어느 눈금에도 맞지 않는 처음 자리
    var t = !!(S.touched.rot || S.touched.hour), rot = cl(S.h.rot | 0, 0, 364), hr = cl(S.h.hour | 0, 0, 23);
    return { t: t, rot: rot, hr: hr, X: t ? rot + hr * 365 / 24 : X0, lst: (((hr + (rot - 264) * 24 / 365) % 24) + 24) % 24 }; // 항성시 근사식: 추분 무렵(264째 날) 자정을 0시로
  }
  function reading(Hd) { var d = Hd.rot, m = 0; while (d >= ML[m]) { d -= ML[m]; m++; } return (m + 1) + '월 ' + (d + 1) + '일 ' + Hd.hr + '시'; }
  function nst() { var n = 0, k; if (E.plate || MINI.thr.length < 12) return 12; for (k = 0; k < 12; k++) if (E.Pt >= MINI.thr[k] - 1e-6) n++; return n; }
  function upd(S) { // 맞춘 값은 화면의 칸에만 옮겨 적음. 저장하지 않고 어디로도 보내지 않음
    var e = BLK || (BLK = $('#fin .info .blank')), t = reading(hands(S));
    if (e && e.textContent !== t) e.textContent = t;
    if (E.still && BY.fin) $$('.pl', BY.fin.el).forEach(function (f) { if (PQ.indexOf(f) < 0) PQ.push(f); });
    poke();
  }
  function lw(S, k, t) {
    var L = S.lbs[k], c; if (!L) return 0;
    if (E.plate) { c = E.plate.c; c.font = FS(L.kind === 'deco' ? 17 : 12.5, L.kind === 'deco' ? 'p' : 's'); return c.measureText((t != null ? t : L.t) + (L.vd ? ' ' + vdt(L.vd, L.src) : '')).width; }
    return L.w || L.t.length * 8.5 + (L.vd ? 120 : 0);
  }
  function base(b) { // 마지막 쪽의 자리: 넓으면 왼쪽에 글과 숫자, 오른쪽에 조견판. 좁으면 위에서 아래로 쌓음
    var S = st('fin'), pl = !!E.plate, nw = 0, k, key, L, yT, yB, hh, rh, R, cx, x0, x1, wl, z0, z1, gh, px, sn, sk;
    for (k = 0; k < NUM.length; k++) nw = Math.max(nw, lw(S, NUM[k]));
    key = [E.W, E.H, b.x0, b.y0, b.x1, b.y1, E.fonts ? 1 : 0, pl ? 1 : 0, nw | 0].join();
    if (LCF && LCF.key === key) return LCF;
    yT = E.mobile && !pl ? 46 : b.y0; yB = b.y1; hh = yB - yT; rh = E.mobile ? (hh < 400 ? 18 : 19) : 23;
    L = { key: key, yT: yT, yB: yB, rh: rh, vx: b.cx, vy: (yT + yB) / 2, ms: Math.min(b.w, hh), x0: b.x0 + 4, ls: 1 };
    if (b.w >= 860 && b.h >= 300) {
      R = Math.min(b.h / 2.2, b.w * 0.26); cx = b.x1 - 1.1 * R - 4; x0 = b.x0 + 14; x1 = cx - 1.1 * R - 22; wl = x1 - x0;
      z0 = yT + 10 + 6 * rh + 8; z1 = yB - 80; gh = Math.max(60, z1 - z0);
      L.wide = true; L.x0 = x0; L.gb = { cx: x0 + wl / 2, w: wl, cy: (z0 + z1) / 2, h: Math.min(gh, Math.max(60, (gh - 30) / 0.8)) };
      px = gsize(BGF.t, 520, L.gb.h * 0.8, L.gb.w * 0.96); L.px = px; L.ly = yT + 10; L.lx = x0 + 26;
      L.A = L.B = { cx: cx, cy: b.cy, R: R, bx: L.gb.cx, by: L.gb.cy + 0.45 * px, ny: yB - 64, ky: yB - 36, ry: 0, nsh: 1, ksh: 1, rsh: 1 };
      return (LCF = L);
    }
    sn = pl || hh >= 400; sk = pl || hh >= 520;
    z0 = yT + 94; z1 = yB - 24; R = Math.max(40, Math.min((b.w - 4) / 2.18, (z1 - z0) / 2.18)); // 처음: 빈 칸과 메모가 위, 조견판이 아래
    L.A = { cx: b.cx, cy: (z0 + z1) / 2, R: R, bx: b.cx, by: yT + 22, ny: yT + 54, ky: yT + 78, ry: yB - 10, nsh: 1, ksh: 1, rsh: 1 };
    gh = cl(hh * 0.24, 64, 230); L.gb = { cx: b.cx, w: b.w * 0.96, cy: yT + gh / 2, h: gh }; px = gsize(BGF.t, 520, gh * 0.8, L.gb.w * 0.96); L.px = px; // 끝: 거대한 숫자가 위, 수치 여섯 줄이 아래
    z0 = yT + gh + 14 + (sn ? 24 : 0) + (sk ? 24 : 0); z1 = yB - 6 * rh - (sn ? 26 : 6); R = Math.max(40, Math.min((b.w - 4) / 2.18, (z1 - z0) / 2.18));
    L.B = { cx: b.cx, cy: (z0 + z1) / 2, R: R, bx: b.cx, by: L.gb.cy + 0.45 * px, ny: yT + gh + 22, ky: yT + gh + (sn ? 46 : 22), ry: yB - 6 * rh - 13, nsh: sn ? 1 : 0, ksh: sk ? 1 : 0, rsh: sn ? 1 : 0 };
    L.wide = false; L.ly = yB - 6 * rh; L.lx = b.x0 + 26; L.ls = Math.min(1, (b.w - 30) / Math.max(1, nw));
    return (LCF = L);
  }
  function geo(L, p) { // 그 순간의 자리: 조견판은 3단계에 오른쪽에서 들어와 앉고, 8단계에 수치 줄에 자리를 내줌
    var u = sseg(p, 0.84, 0.87), A = L.A, B = L.B, en = 1 - sseg(p, 0.19, 0.275);
    return { u: u, en: en, R: lerp(A.R, B.R, u), cx: lerp(A.cx, B.cx, u) + en * E.W * 0.75, cy: lerp(A.cy, B.cy, u) - en * E.H * 0.05, TL: TILT + en * 0.8, bx: lerp(A.bx, B.bx, u), by: lerp(A.by, B.by, u),
      ny: lerp(A.ny, B.ny, u), ky: lerp(A.ky, B.ky, u), ry: lerp(A.ry, B.ry, u), nsh: u < 0.5 ? A.nsh : B.nsh, ksh: u < 0.5 ? A.ksh : B.ksh, rsh: u < 0.5 ? A.rsh : B.rsh };
  }
  function la(p, k, fin) { return fin ? 1 : seg(p, 0.868 + 0.007 * k, 0.88 + 0.007 * k); }
  function fibres(c, K, vx, vy, fx, fy, al, col) { // 종이 결: 쪽에 붙은 짧은 섬유. 배율이 바뀌어도 제자리에 있음
    var mn = [32, 30, 22][E.tier], n, cs, sp, a, k, q, k0, k1, q0, q1, x, y, th, l;
    for (n = -3; n < 10; n++) {
      cs = 48 / Math.pow(3, n); sp = cs * K; if (sp < mn || sp >= mn * 6) continue;
      a = al * Math.min(c01((sp - mn) / (mn * 0.6)), c01((mn * 6 - sp) / (mn * 3))); if (a <= 0.01) continue;
      k0 = Math.floor((fx - vx / K) / cs) - 1; k1 = Math.ceil((fx + (E.W - vx) / K) / cs) + 1; q0 = Math.floor((fy - vy / K) / cs) - 1; q1 = Math.ceil((fy + (E.H - vy) / K) / cs) + 1;
      c.strokeStyle = col(0.075 * a); c.lineWidth = cl(sp / 70, 0.8, 2.4); c.beginPath();
      for (k = k0; k <= k1; k++) for (q = q0; q <= q1; q++) {
        x = vx + ((k + h2(k * 3 + n * 7919, q * 5 + 1)) * cs - fx) * K; y = vy + ((q + h2(k * 5 + 2, q * 3 + n * 104729)) * cs - fy) * K; th = h2(k + n * 31, q * 7 + 3) * Math.PI; l = (0.25 + 0.55 * h2(k * 11 + 5, q + n * 17)) * sp * 0.36;
        c.moveTo(x - Math.cos(th) * l, y - Math.sin(th) * l); c.lineTo(x + Math.cos(th) * l, y + Math.sin(th) * l);
      }
      c.stroke();
    }
  }
  function rtx(c, s, x, y, ang, px, kind, col) { c.save(); c.translate(x, y); c.rotate(ang); c.font = FS(px, kind); c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, 0, 0); c.restore(); }
  function mott(c, x1, y1, x2, y2, w, seed) { // 인쇄선에서 잉크가 덜 앉은 자리
    var n, t, o, l = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / l, ny = (x2 - x1) / l, q = Math.max(1.5, w * 0.16);
    c.fillStyle = pa(0.32);
    for (n = 0; n < 14; n++) { t = h2(seed, n); o = (h2(seed + 7, n) - 0.5) * w * 0.9; c.fillRect(lerp(x1, x2, t) + nx * o - q / 2, lerp(y1, y2, t) + ny * o - q / 2, q * (0.6 + h2(seed + 9, n)), q * (0.6 + h2(seed + 11, n))); }
  }
  function pen(c, x, y, ang, u, al) { // 펜촉과 펜대. 끝이 (x, y)에 닿아 있음. 펜촉은 먹보다 밝은 금속빛이라 선 위에서도 보임
    var n;
    c.save(); c.translate(x, y); c.rotate(ang);
    c.fillStyle = da(0.96 * al); c.beginPath(); c.moveTo(NQ[3][0] * u, -NQ[3][1] * u); c.lineTo(NQ[4][0] * u, -NQ[4][1] * u); c.lineTo(NQ[4][0] * u, NQ[4][1] * u); c.lineTo(NQ[3][0] * u, NQ[3][1] * u); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(0, 0);
    for (n = 0; n < 4; n++) c.lineTo(NQ[n][0] * u, -NQ[n][1] * u);
    for (n = 3; n >= 0; n--) c.lineTo(NQ[n][0] * u, NQ[n][1] * u);
    c.closePath(); c.fillStyle = pa(al); c.fill(); c.fillStyle = ia(0.2 * al); c.fill(); c.strokeStyle = ia(0.9 * al); c.lineWidth = cl(0.0011 * u, 1, 4); c.stroke();
    c.lineWidth = cl(0.0005 * u, 1, 26); ln(c, 0.002 * u, 0, 0.045 * u, 0); // 갈라진 틈에는 먹이 차 있음
    c.fillStyle = ia(0.9 * al); disc(c, 0.045 * u, 0, Math.max(1, 0.0034 * u)); // 숨구멍
    c.strokeStyle = pa(0.6 * al); c.lineWidth = cl(0.0008 * u, 1, 3); ln(c, 0.02 * u, -0.0042 * u, 0.062 * u, -0.0082 * u);
    c.restore();
  }
  function put(S, k, ax, ay, a, d) { // 바늘과 호 곁의 수치: 바깥쪽으로, 자리가 모자라면 위아래로
    var ca = Math.cos(a), sa = Math.sin(a), w = lw(S, k);
    if (Math.abs(ca) <= 0.35 || (ca > 0 && ax + d + w > E.W - 6) || (ca < 0 && ax - d - w < 6)) lb(S, k, ax, ay + (sa >= 0 ? 1 : -1) * d * 1.5, { a: 'c', v: sa >= 0 ? 't' : 'b' });
    else lb(S, k, ax + (ca > 0 ? d : -d), ay + sa * d, { a: ca > 0 ? 'l' : 'r' });
  }
  def('fin', {
    flip: true, big: BGF,
    mag: function (p, S) {
      var K = S.C ? S.C.K : 1;
      return p >= 0.295 && p < 0.385 && K > 4 ? '접사 · 맞닿은 두 눈금' : p >= 0.385 && p < 0.5 && K > 1.6 ? '고배율 · 바늘 자리' : p >= 0.708 && p < 0.742 && K > 40 ? '접사 · 펜촉과 종이 결' : p >= 0.742 && p < 0.79 && K > 5 ? '고배율 · 펜촉' : p >= 0.5 && p < 0.85 && K > 1.2 ? '저배율 · 타원 창' : '';
    },
    sky: function (p) { if (E.plate && p < 0.05) p = 0.05; return { k: 1, lim: sseg(p, 0.07, 0.165) * 1.02, hide: p >= 0.17 }; },
    far: function (c, p) { // 종이색 새벽빛: 틈으로 새어 들다가 화면 전체가 됨. 그 종이색이 마지막 쪽
      if (E.plate && p < 0.05) p = 0.05;
      var a = 0.5 * sseg(p, 0, 0.07) + 0.5 * sseg(p, 0.09, 0.17);
      if (a > 0.003) { c.fillStyle = pa(a); c.fillRect(-2, -14, E.W + 4, E.H + 28); }
    },
    mid: function (c, p, S, Z) {
      var b = E.vb, W = E.W, H = E.H, L = base(b), G = geo(L, p), Hd = hands(S), live = !E.plate, fin = !live && E.plate.labels && p >= 1, pp = !live && p < 0.05 ? 0.05 : p,
        R = G.R, cx = G.cx, cy = G.cy, TL = G.TL, WS = [], Lr = S.lbs.read, rm, PH, phi, cs, sn, s, si, sf, T, dl, dx, dy, K, wr, wt, wv, fx, fy, vx, vy, sx, sy, Rs, r0, m, al, pg, tch, lwp, dev, rw, rh, bs,
        a, e, d, k, n, q, t, x, y, x1, y1, x2, y2, ux, uy, sl, ll, ds, sd, h, g, th, bk, ca, sa, vt;
      function X(wx) { return vx + K * (wx - fx); }
      function Y(wy) { return vy + K * (wy - fy); }
      S.L = L; S.G = G; S.Hd = Hd; S.pe = S.pe || [0, 0, 0]; E.ink = p >= 0.13;
      if (p < 0.185) { // 1·2단계: 제12야의 닫힌 셔터 면. 틈 일곱 줄로 빛이 새어 들고, 널빤지가 아래 장부터 걷힘
        rm = []; for (k = 0; k < 8; k++) rm.push(sseg(p, 0.08 + (7 - k) * 0.009, 0.115 + (7 - k) * 0.009));
        N12.face(c, live && BY.n12 ? BY.n12.vb : b, rm); PH = H / 8; a = sseg(pp, 0.004, 0.07) * (1 - sseg(p, 0.1, 0.16));
        if (a > 0.01) for (k = 0; k < 7; k++) {
          if (rm[k] > 0.98) continue; y = k * PH + (PH - 2) * (1 - rm[k]);
          c.fillStyle = pa(0.06 * a); c.fillRect(-2, y - 7, W + 4, 7); c.fillStyle = pa(0.17 * a); c.fillRect(-2, y - 2, W + 4, 2);
          if (rm[k + 1] < 0.5) { c.fillStyle = pa(0.07 * a); c.fillRect(-2, (k + 1) * PH, W + 4, 5); }
        }
      }
      if (p < 0.175) { S.C = null; return; }
      t = '관측 일시: ' + (Hd.t ? reading(Hd) : '____'); S.rt = t;
      if (live) { rw = Lr && Lr.w ? Lr.w : 150; rh = Lr && Lr.h ? Lr.h : 30; } else { rw = lw(S, 'read', t) + 24; rh = 28; }
      bs = lerp(1, Math.min(1, (4.8 * L.px - 10) / rw), G.u); S.bs = bs;
      // 조견판의 자세와 펜 끝
      phi = TL + Math.PI + (Hd.X - X0) / 365 * TAU; cs = Math.cos(phi); sn = Math.sin(phi);
      for (k = 0; k < 12; k++) WS.push([cx + R * (WST[k][0] * cs - WST[k][1] * sn), cy + R * (WST[k][0] * sn + WST[k][1] * cs)]);
      s = pll(p, PENK); si = Math.min(10, Math.floor(s)); sf = s - si;
      dx = WS[si + 1][0] - WS[si][0]; dy = WS[si + 1][1] - WS[si][1]; dl = Math.hypot(dx, dy) || 1; dx /= dl; dy /= dl; T = [WS[si][0] + dx * dl * sf, WS[si][1] + dy * dl * sf];
      // 사진기: 쪽 전체 → 맞닿은 눈금 → 바늘 자리 → 조견판 → 타원 창 → 펜촉 → 쪽 전체
      a = 0.6 * E.S / (0.12 * R); e = 0.48 * L.ms / (0.62 * R); d = 0.49 * L.ms / (1.09 * R);
      K = kf(p, [[0.28, 1], [0.305, a], [0.37, a], [0.4, 3.2 * E.S / R], [0.44, 1.5 * E.S / R], [0.47, 1.15 * E.S / R], [0.505, d], [0.56, d], [0.62, e], [0.7, e], [0.722, 0.5 * W / (LWD * R)], [0.732, 0.5 * W / (LWD * R)], [0.75, 0.9 * E.S / (NIB * R)], [0.765, 0.9 * E.S / (NIB * R)], [0.8, e], [0.84, e], [0.87, 1]], true);
      h = 182.52; q = 400; // 접사가 보는 자리: 한여름 눈금에 가장 가까운 시각 눈금 (돌리지 않았으면 12시 눈금이 두 날 사이에 걸쳐 있음)
      for (k = 0; k < 24; k++) { g = ((Hd.X - k * 365 / 24) % 365 + 365) % 365; if (Math.abs(g - 182.52) < q) { q = Math.abs(g - 182.52); h = g; } }
      d = kf(p, [[0.37, h], [0.4, PIN[0]], [0.44, PIN[1]], [0.447, PIN[1]], [0.47, PIN[2]]]); a = thd(d, TL); e = lerp(0.865, 0.97, sseg(p, 0.37, 0.4));
      wr = sseg(p, 0.28, 0.289) - sseg(p, 0.475, 0.505); wt = sseg(p, 0.7, 0.708) - sseg(p, 0.785, 0.8); wv = sseg(p, 0.28, 0.289) - sseg(p, 0.855, 0.87);
      fx = lerp(cx, cx + e * R * Math.cos(a), wr); fy = lerp(cy, cy + e * R * Math.sin(a), wr);
      fx = lerp(fx, T[0] + dx * 0.225 * LWD * R, wt); fy = lerp(fy, T[1] + dy * 0.225 * LWD * R, wt); // 선 끝의 둥근 머리가 화면 안에 들도록 펜 끝보다 조금 앞을 봄
      vx = lerp(fx, L.vx, wv); vy = lerp(fy, L.vy, wv);
      sx = X(cx); sy = Y(cy); Rs = R * K; r0 = RI * Rs; lwp = LWD * Rs; m = 0.1 * Rs + 30;
      S.C = { K: K, pg: wv < 0.02 && Math.abs(K - 1) < 0.04 }; G.sx = sx; G.sy = sy; G.Rs = Rs; S.T = [X(T[0]), Y(T[1])];
      al = sseg(p, 0.175, 0.2); pg = 1 - Math.max(sseg(K, 1.03, 1.5), c01(wv * 3)); tch = ev(S, 'tch', Hd.t, 0);
      if (p < 0.27) { // 3단계: 열렸던 하늘이 접혀 빈 칸이 됨
        t = sseg(p, 0.18, 0.255); x1 = sm(c01(t / 0.62)); y1 = sm(c01((t - 0.3) / 0.7)); a = Math.min(sseg(p, 0.18, 0.19), 1 - sseg(p, 0.245, 0.262));
        x = lerp(-4, G.bx - rw * bs / 2, x1); y = lerp(-4, G.by - rh * bs / 2, y1); x2 = lerp(W + 8, rw * bs, x1); y2 = lerp(H + 8, rh * bs, y1);
        c.fillStyle = ia(0.035 * a); c.fillRect(x, y, x2, y2); c.strokeStyle = ia(0.55 * a); c.lineWidth = 1; c.strokeRect(x, y, x2, y2);
        c.strokeStyle = ia(0.25 * a * (1 - t)); c.beginPath(); for (k = 1; k < 4; k++) { c.moveTo(x + x2 * k / 4, y); c.lineTo(x + x2 * k / 4, y + y2); } c.moveTo(x, y + y2 / 2); c.lineTo(x + x2, y + y2 / 2); c.stroke();
      }
      a = fin ? 1 : sseg(p, 0.238, 0.262) * pg;
      if (a > 0.01) { c.strokeStyle = ra(0.95 * a); c.lineWidth = 1.2; c.strokeRect(X(G.bx - rw * bs / 2), Y(G.by - rh * bs / 2), rw * bs * K, rh * bs * K); } // 빈 칸의 테두리
      dev = !(wt > 0.999 && Rs > 1.7 * Math.hypot(W, H));
      if (!dev) { c.fillStyle = ia(0.035); c.fillRect(-2, -14, W + 4, H + 28); }
      else { // 바깥 원판(쪽보다 한 톤 어두운 종이), 안쪽 원판(덮개)과 타원 창
        c.fillStyle = ia(0.035); disc(c, sx, sy, Rs); c.strokeStyle = ia(0.62); c.lineWidth = Math.max(1, 0.0016 * Rs); ring(c, sx, sy, Rs);
        c.save(); c.translate(sx, sy); c.rotate(phi);
        c.fillStyle = pa(1); c.beginPath(); c.arc(0, 0, r0, 0, TAU); c.closePath(); c.moveTo(WA * Rs, WO * Rs); c.ellipse(0, WO * Rs, WA * Rs, WB * Rs, 0, 0, TAU); c.fill('evenodd');
        ring(c, 0, 0, r0); c.beginPath(); c.ellipse(0, WO * Rs, WA * Rs, WB * Rs, 0, 0, TAU); c.stroke();
        c.strokeStyle = ia(0.2); c.lineWidth = 1; c.beginPath(); c.ellipse(0, WO * Rs, WA * Rs + 3, WB * Rs + 3, 0, 0, TAU); c.stroke();
        c.strokeStyle = ia(0.7); ring(c, 0, 0, Math.max(2.5, 0.016 * Rs));
        e = 0.03 * Rs;
        if (e >= 6 && e < 160) { tx(c, '북', 0, (WO - WB - 0.045) * Rs, e, 's', ia(0.6), 'center', 'middle'); tx(c, '남', 0, (WO + WB + 0.045) * Rs, e, 's', ia(0.6), 'center', 'middle'); tx(c, '동', (-WA - 0.045) * Rs, WO * Rs, e, 's', ia(0.6), 'center', 'middle'); tx(c, '서', (WA + 0.045) * Rs, WO * Rs, e, 's', ia(0.6), 'center', 'middle'); }
        c.restore();
      }
      fibres(c, K, vx, vy, fx, fy, al, ia);
      if (dev) {
        vt = Rs > 1800 ? [] : null;
        for (k = 0; k < 3; k++) { // 월·일 눈금 365칸: 하루, 닷새, 달의 첫날
          q = Math.max(1, [0.001, 0.0013, 0.002][k] * Rs); e = [0.028, 0.042, 0.065][k] * Rs; c.strokeStyle = ia([0.5, 0.72, 0.9][k]); c.lineWidth = q; c.beginPath();
          for (d = 0; d < 365; d++) {
            if (KD[d] !== k) continue; a = thd(d, TL); ca = Math.cos(a); sa = Math.sin(a); x1 = sx + r0 * ca; y1 = sy + r0 * sa; if (off(x1, y1, m)) continue;
            c.moveTo(x1, y1); c.lineTo(x1 + e * ca, y1 + e * sa); if (vt && q >= 4) vt.push([x1, y1, x1 + e * ca, y1 + e * sa, q, d]);
          }
          c.stroke();
        }
        c.strokeStyle = ia(0.9); q = Math.max(1, 0.0022 * Rs); c.lineWidth = q; e = 0.055 * Rs; c.beginPath();
        for (k = 0; k < 24; k++) { // 시각 눈금 24칸: 날짜와 거꾸로 돎
          a = phi + Math.PI / 2 + X0 / 365 * TAU - k / 24 * TAU; ca = Math.cos(a); sa = Math.sin(a); x1 = sx + r0 * ca; y1 = sy + r0 * sa; if (off(x1, y1, m)) continue;
          c.moveTo(x1, y1); c.lineTo(x1 - e * ca, y1 - e * sa); if (vt && q >= 4) vt.push([x1, y1, x1 - e * ca, y1 - e * sa, q, 400 + k]);
        }
        c.stroke();
        if (vt) for (k = 0; k < vt.length; k++) mott(c, vt[k][0], vt[k][1], vt[k][2], vt[k][3], vt[k][4], 1300 + vt[k][5]);
        if (Hd.t && tch > 0.01) { // 독자가 맞댄 두 눈금
          a = thd(Hd.rot, TL); ca = Math.cos(a); sa = Math.sin(a); c.strokeStyle = ia(0.95 * tch); c.lineWidth = Math.max(2.2, 0.0045 * Rs); ln(c, sx + (r0 - 0.06 * Rs) * ca, sy + (r0 - 0.06 * Rs) * sa, sx + (r0 + 0.075 * Rs) * ca, sy + (r0 + 0.075 * Rs) * sa);
          x = sx + 0.735 * Rs * ca; y = sy + 0.735 * Rs * sa; e = Math.max(3, 0.014 * Rs); c.fillStyle = ia(0.9 * tch); c.beginPath(); c.moveTo(x, y); c.lineTo(x - 2.2 * e * ca - e * sa, y - 2.2 * e * sa + e * ca); c.lineTo(x - 2.2 * e * ca + e * sa, y - 2.2 * e * sa - e * ca); c.closePath(); c.fill();
        }
        e = 0.036 * Rs;
        if (e >= 5.5) for (k = 0; k < 12; k++) { a = thd(MC[k] + ML[k] / 2 - 0.5, TL); x = sx + 0.957 * Rs * Math.cos(a); y = sy + 0.957 * Rs * Math.sin(a); if (!off(x, y, e * 2)) rtx(c, (k + 1) + '월', x, y, a + Math.PI / 2, e, 's', ia(0.85)); }
        e = 0.02 * Rs;
        if (e >= 6) for (d = 0; d < 365; d++) { if (DM[d] !== 10 && DM[d] !== 20) continue; a = thd(d, TL); x = sx + 0.918 * Rs * Math.cos(a); y = sy + 0.918 * Rs * Math.sin(a); if (!off(x, y, e * 2)) rtx(c, String(DM[d]), x, y, a + Math.PI / 2, e, 'm', ia(0.7)); }
        e = 0.04 * Rs;
        if (e >= 5.5) for (k = 0; k < 24; k++) { a = phi + Math.PI / 2 + X0 / 365 * TAU - k / 24 * TAU; x = sx + 0.775 * Rs * Math.cos(a); y = sy + 0.775 * Rs * Math.sin(a); if (!off(x, y, e * 2)) rtx(c, String(k), x, y, a + Math.PI / 2, e, 'm', ia(0.85)); }
        if (tch > 0.01) { // 창 아래로 지나가는 바깥 원판의 별밭 (시뮬레이션용): 맞댄 눈금에 따라 그 밤의 하늘이 창에 듦
          if (!BST) { BST = []; q = rng(4177); for (k = 0; k < 460; k++) BST.push([Math.sqrt(q()) * 0.845, q() * TAU, Math.pow(q(), 2.6)]); }
          e = cl(Math.sqrt(Rs / 300), 0.8, 3);
          for (k = 0; k < BST.length; k++) {
            q = BST[k]; x = q[0] * Math.cos(q[1] + TL - TILT); y = q[0] * Math.sin(q[1] + TL - TILT); d = x * cs + y * sn; a = -x * sn + y * cs - WO; if (d * d / (WA * WA) + a * a / (WB * WB) > 0.93) continue;
            a = (0.8 + 2.1 * q[2]) * e; c.fillStyle = ia((0.3 + 0.55 * q[2]) * tch); c.fillRect(sx + x * Rs - a / 2, sy + y * Rs - a / 2, a, a);
          }
        }
        // 5단계: 바늘 사이의 호 (가는 호는 칸 2에서 칸 1까지, 굵은 호는 칸 1에서 조사일까지)
        if (p > PINT[0]) { c.strokeStyle = ia(0.88); c.lineWidth = Math.max(1.1, 0.0032 * Rs); c.beginPath(); c.arc(sx, sy, 1.035 * Rs, thd(PIN[0], TL), thd(kf(p, [[PINT[0], PIN[0] + 0.01], [PINT[1], PIN[1]]]), TL)); c.stroke(); }
        if (p > 0.447) { c.strokeStyle = ia(0.88); c.lineWidth = Math.max(2.6, 0.009 * Rs); c.beginPath(); c.arc(sx, sy, 1.035 * Rs, thd(PIN[1], TL), thd(kf(p, [[0.447, PIN[1] + 0.01], [PINT[2], PIN[2]]]), TL)); c.stroke(); }
        for (k = 0; k < 3; k++) { // 바늘 셋: 칸 2, 칸 1, 조사일. 셋째에서 확정
          e = ev(S, 'pin' + k, p >= PINT[k], k === 2 ? 6 : 3); S.pe[k] = e; if (e <= 0.02) continue;
          a = thd(PIN[k], TL); ca = Math.cos(a); sa = Math.sin(a); q = 1.065 + 0.12 * (1 - Math.min(1, e)); x1 = sx + 0.892 * Rs * ca; y1 = sy + 0.892 * Rs * sa; x2 = sx + q * Rs * ca; y2 = sy + q * Rs * sa; if (off(x2, y2, m)) continue;
          c.strokeStyle = ia(0.92 * c01(e * 1.5)); c.lineWidth = Math.max(1.4, 0.004 * Rs); ln(c, x1, y1, x2, y2);
          h = Math.max(3.2, 0.012 * Rs) * (0.55 + 0.45 * e); c.fillStyle = ia(0.92 * c01(e * 1.5)); disc(c, x2, y2, h); disc(c, x1, y1, Math.max(1.2, 0.003 * Rs)); c.fillStyle = pa(0.5); disc(c, x2 - h * 0.3, y2 - h * 0.3, h * 0.24);
          d = cl(0.034 * Rs, 11, 19); tx(c, TAG[k], x2 + sa * (h + 5 + d * 0.8), y2 - ca * (h + 5 + d * 0.8), d, 's', ia(0.8 * c01(e * 1.5)), sa > 0.5 ? 'left' : sa < -0.5 ? 'right' : 'center', 'middle');
        }
      }
      // 창 안의 열두 별
      e = Math.max(2.2, 0.0115 * Rs); g = al * (1 - sseg(lwp / E.S, 0.12, 0.3)); // 먹 번짐 접사에서는 별 둘레의 고리를 거둠
      for (k = 0; k < 12; k++) {
        x = X(WS[k][0]); y = Y(WS[k][1]); if (off(x, y, e * 3)) continue;
        c.fillStyle = ia(0.92 * al); disc(c, x, y, e);
        if (g > 0.01) { c.strokeStyle = ia((p >= 0.56 && k <= s + 0.001 ? 0.8 : 0.4) * g); c.lineWidth = Math.max(1, 0.0014 * Rs); ring(c, x, y, Math.max(5, 0.027 * Rs)); }
      }
      if (s > 0) { // 7단계: 펜이 관측한 순서대로 이음
        c.strokeStyle = ia(0.9); c.lineWidth = Math.max(1.4, lwp); c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(X(WS[0][0]), Y(WS[0][1]));
        for (k = 1; k <= si; k++) c.lineTo(X(WS[k][0]), Y(WS[k][1]));
        c.lineTo(S.T[0], S.T[1]); c.stroke(); c.lineCap = 'butt'; c.lineJoin = 'miter';
        a = sseg(lwp, 6, 30);
        if (a > 0.01) { // 접사: 먹은 가장자리가 짙고 속이 조금 옅음. 종이 결을 따라 가늘게 번지고, 펜 끝에서 멀수록 더 번져 있음
          c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = pa(0.075 * a); c.lineWidth = lwp * 0.84; c.beginPath(); c.moveTo(X(WS[0][0]), Y(WS[0][1]));
          for (k = 1; k <= si; k++) c.lineTo(X(WS[k][0]), Y(WS[k][1]));
          c.lineTo(S.T[0], S.T[1]); c.stroke(); c.strokeStyle = pa(0.05 * a); c.lineWidth = lwp * 0.1; c.stroke(); c.lineCap = 'butt'; c.lineJoin = 'miter';
          fibres(c, K, vx, vy, fx, fy, sseg(lwp, 20, 80) * 1.5, pa); // 먹 아래로 비치는 결
          ds = LWD * R / 40;
          for (n = Math.max(0, si - 1); n <= si; n++) {
            ux = WS[n + 1][0] - WS[n][0]; uy = WS[n + 1][1] - WS[n][1]; sl = Math.hypot(ux, uy) || 1; ux /= sl; uy /= sl; ll = n < si ? sl : sl * sf;
            for (bk = 0; bk < 4; bk++) {
              c.strokeStyle = ia(a * [0.9, 0.7, 0.5, 0.9][bk]); c.fillStyle = ia(a * 0.9); c.lineWidth = cl(lwp * [0.007, 0.0045, 0.003, 0][bk], 0.7, 5); c.beginPath();
              for (k = bk; k * ds <= ll; k += 4) for (sd = -1; sd <= 1; sd += 2) {
                h = h2(700 + n * 2 + (sd > 0 ? 1 : 0), k); if (h < 0.3) continue;
                x = X(WS[n][0] + ux * k * ds - uy * sd * LWD * R * 0.49); y = Y(WS[n][1] + uy * k * ds + ux * sd * LWD * R * 0.49); if (off(x, y, 90)) continue;
                g = c01((ll - k * ds) / (1.2 * LWD * R));
                if (bk === 3) { q = lwp * (0.006 + 0.022 * h * h) * g; c.moveTo(x + q, y); c.arc(x, y, q, 0, TAU); continue; }
                th = Math.atan2(ux * sd, -uy * sd) + (h2(711 + n, k * 2 + (sd > 0 ? 1 : 0)) - 0.5) * 1.7; q = lwp * (0.012 + 0.1 * h * h * h) * g;
                c.moveTo(x, y); c.lineTo(x + Math.cos(th) * q, y + Math.sin(th) * q);
              }
              if (bk === 3) c.fill(); else c.stroke();
            }
          }
          th = Math.atan2(dy, dx); c.strokeStyle = ia(a * 0.75); c.lineWidth = cl(lwp * 0.0045, 0.7, 4); c.beginPath();
          for (k = 0; k < 44; k++) { g = th + (k / 43 - 0.5) * 3; x = S.T[0] + Math.cos(g) * lwp * 0.49; y = S.T[1] + Math.sin(g) * lwp * 0.49; q = lwp * (0.008 + 0.05 * h2(733, k) * h2(735, k)); g += (h2(734, k) - 0.5) * 1.5; c.moveTo(x, y); c.lineTo(x + Math.cos(g) * q, y + Math.sin(g) * q); }
          c.stroke();
        }
      }
      a = sseg(p, 0.545, 0.553) * (1 - sseg(p, 0.848, 0.856));
      if (a > 0.01) { // 펜: 오른쪽 위에서 잡고 있음. 선이 그쪽에서 오면 반대편으로 뉨
        th = Math.atan2(-dy, -dx) + 0.9; th = Math.abs(Math.atan2(Math.sin(th), Math.cos(th))) < 0.6 ? -2.24 : -0.9; e = ((1 - sseg(p, 0.545, 0.56)) + sseg(p, 0.84, 0.856)) * 0.45 * Rs;
        pen(c, S.T[0] + Math.cos(th) * e, S.T[1] + Math.sin(th) * e, th, Rs, a);
      }
      if (pg > 0.5 && !live && !E.plate.labels) { // 작은 건판: 수치 줄은 큰 건판에 있음. 빈 칸의 글자와 빈 이름 칸만 찍음
        if (p >= 0.24) tx(c, S.rt, G.bx, G.by, 12.5 * bs, 's', ia(0.92), 'center', 'middle');
        if (p >= 0.905) { x = G.cx - 46; y = Math.min(L.yB - 14, G.cy + G.R * 1.12 + 22); tx(c, '이름', x, y, 12.5, 's', ia(0.92), 'left', 'middle'); c.strokeStyle = ia(0.6); c.lineWidth = 1; c.strokeRect(x + 34, y - 8, 56, 16); }
      } else if (pg > 0.5) { // 8단계: 수치 줄 머리의 표시 (바늘, 가는 호, 굵은 호, 별)와 빈 이름 칸
        for (k = 0; k < 6; k++) {
          a = la(p, k, fin); if (a <= 0) continue; x = L.lx - 13 + (1 - sm(a)) * 10; y = L.ly + L.rh * (k + 0.5); c.strokeStyle = ia(0.85 * a); c.fillStyle = ia(0.85 * a);
          if (k < 3) { c.lineWidth = 1.3; ln(c, x - 5, y + 5, x + 2, y - 2); disc(c, x + 3, y - 3, 2.6); }
          else if (k < 5) { c.lineWidth = k === 3 ? 1.1 : 2.6; c.beginPath(); c.arc(x - 3, y + 9, 12, -1.85, -0.55); c.stroke(); }
          else { disc(c, x, y, 2.4); c.lineWidth = 1; ring(c, x, y, 5.5); }
        }
        if (fin || p >= 0.905) { x = L.lx + lw(S, 'stars') * L.ls + 14 + lw(S, 'name') * L.ls + 8; y = L.ly + L.rh * 5.5; c.strokeStyle = ia(0.6); c.lineWidth = 1; c.strokeRect(x, y - 8, 56, 16); }
      }
    },
    lab: function (p, S, Z) {
      var b = E.vb, L = S.L, G = S.G, C = S.C, Hd = S.Hd, live = !E.plate, fin = !live && E.plate.labels && p >= 1, pre = p < 0.2, Lr = S.lbs.read, K, k, a, x, t, d, ax, ay;
      if (live && E.sec && E.sec.sc === 'fin' && S.pre !== pre) { S.pre = pre; E.sec.st.classList.toggle('pre', pre); }
      if (!L || !C || !G) return;
      K = C.K;
      if (C.pg) { // 쪽 전체: 빈 칸, 메모, 눈금 풀이, 정리된 수치
        if (p >= 0.24) lb(S, 'read', live && Lr ? G.bx + (Lr.w || 0) * (1 - S.bs) / 2 : G.bx, G.by, { a: 'c', t: S.rt, s: S.bs });
        if (p >= 0.255) {
          if (G.nsh) lb(S, 'note', L.wide ? L.x0 + 4 : b.cx, G.ny, { a: L.wide ? 'l' : 'c' });
          if (G.ksh) lb(S, 'keep', L.wide ? L.x0 + 4 : b.cx, G.ky, { a: L.wide ? 'l' : 'c' });
        }
        t = '항성시 ' + (Hd.t ? Hd.lst.toFixed(1) : '(  )') + 'h (근사)';
        if (p >= 0.27) {
          if (L.wide) { lb(S, 'lst', L.x0 + 4, L.yB - 10, { t: t }); lb(S, 'turn', G.cx - 1.08 * G.R, b.y0 + 12, {}); lb(S, 'scale', G.cx - 1.08 * G.R, b.y1 - 12, {}); }
          else if (G.rsh) {
            x = b.x0 + 4; lb(S, 'turn', x, G.ry, {}); x += lw(S, 'turn') + 12; lb(S, 'scale', x, G.ry, {}); x += lw(S, 'scale') + 12;
            if (!live && x + lw(S, 'lst', t) > b.x1) lb(S, 'lst', b.x1 - 2, L.ly + L.rh * 2.5, { a: 'r', t: t }); else lb(S, 'lst', x, G.ry, { t: t });
          }
        }
        for (k = 0; k < 6; k++) { a = la(p, k, fin); if (a > 0) lb(S, NUM[k], L.lx + (1 - sm(a)) * 10, L.ly + L.rh * (k + 0.5), { s: L.ls, fit: true, t: k === 5 ? '관측한 별 ' + nst() + '/12' : null }); }
        if (fin || p >= 0.905) lb(S, 'name', L.lx + lw(S, 'stars') * L.ls + 14, L.ly + L.rh * 5.5, { s: L.ls, fit: true });
      } else if (p < 0.385) { if (p >= 0.295 && K > 4) lb(S, 'scale', b.x0 + 10, L.vy + E.S * 0.3, {}); } // 4단계 접사
      else if (p < 0.505) { // 5단계: 바늘과 호 곁의 수치
        if (K > 1.6) lb(S, 'turn', L.vx, L.yB - 12, { a: 'c' });
        for (k = 0; k < 3; k++) {
          if (S.pe[k] < 0.5) continue; a = thd(PIN[k], G.TL); ax = G.sx + 1.065 * G.Rs * Math.cos(a); ay = G.sy + 1.065 * G.Rs * Math.sin(a);
          if (ax > 24 && ax < E.W - 24 && ay > L.yT + 30 && ay < L.yB - 14) put(S, NUM[k], ax, ay, a, 24);
        }
        for (k = 0; k < 2; k++) {
          d = k ? kf(p, [[0.447, PIN[1]], [PINT[2], PIN[2]]]) : kf(p, [[PINT[0], PIN[0]], [PINT[1], PIN[1]]]); if (d - PIN[k] < (k ? 12 : 26)) continue;
          a = thd(k ? (PIN[1] + d) / 2 : d - cl(130 / (1.035 * G.Rs) / TAU * 365, 4, 14), G.TL); ax = G.sx + 1.035 * G.Rs * Math.cos(a); ay = G.sy + 1.035 * G.Rs * Math.sin(a);
          if (ax > 24 && ax < E.W - 24 && ay > L.yT + 30 && ay < L.yB - 14) put(S, NUM[3 + k], ax, ay, a, 20);
        }
      } else if (p < 0.85) { // 6·7단계: 타원 창과 펜
        if (K < 12) lb(S, 'stars', L.vx, L.yB - 12, { a: 'c', t: '관측한 별 ' + nst() + '/12' });
        if (p >= 0.736 && p < 0.778) lb(S, 'nib', L.vx, L.vy + E.S * 0.24, { a: 'c' });
      }
    },
    alt: function (p, S) {
      var Hd = hands(S);
      return '마지막 칸 관측 일시. ' + (p < 0.08 ? '제12야의 닫힌 셔터 면. 널빤지 틈 일곱 줄로 종이색 빛이 새어 듦.' : p < 0.18 ? '널빤지가 아래 장부터 걷히고 화면이 종이색이 됨. 별은 어두운 것부터 꺼짐.' : p < 0.28 ? '일지의 마지막 쪽. 빈 칸 옆에 조견판이 비스듬히 놓임.' : p < 0.38 ? '접사. 월·일 눈금과 시각 눈금이 어긋난 채 맞닿아 있음.' : p < 0.48 ? '바깥 원판에 바늘이 차례로 꽂히고 그 사이에 호가 그어짐.' : p < 0.56 ? '타원 창 전체. 열두 별이 찍혀 있고 선은 없음.' : p < 0.84 ? '펜이 별을 관측한 순서대로 이음.' + (p >= 0.71 && p < 0.78 ? ' 펜촉 접사, 여덟째 별까지.' : '') : '조견판과 빈 칸 전체. 열두 별이 이어져 있고 이름 칸은 비어 있음.')
        + (p >= PINT[0] ? ' 바늘: 칸 2 ' + D.V.ym2 + '(6월 말)' + (p >= PINT[1] ? ', 칸 1 ' + D.V.d1 + ', 칸 1 − 칸 2 = ' + DV.d12 + '일' : '') + (p >= PINT[2] ? ', 조사일 ' + D.SURVEY + ', 조사일 − 칸 1 = ' + DV.ds1 + '일' : '') + '.' : '')
        + ' 관측한 별 12/12. 이름 (  ). 관측 일시: ' + (Hd.t ? reading(Hd) + ' (원판을 돌린 손이 맞춘 값. 항성시 ' + Hd.lst.toFixed(1) + 'h, 근사)' : '____ (비어 있음. 원판을 돌린 손만 채움)') + '.';
    },
    on: function (k, S) { upd(S); },
    key: function (k, S, e) { // ←/→ 하루, Shift와 함께 한 달. 끝에서 처음으로 이어짐
      var d = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -1 : 0;
      if (k !== 'rot' || !d) return;
      e.preventDefault(); setH(S, 'rot', ((S.h.rot | 0) + d * (e.shiftKey ? 30 : 1) + 730) % 365); upd(S);
    },
    down: function (x, y, S) { S.px = x; S.py = y; S.acc = 0; },
    drag: function (dx, S, x, y) { // 안쪽 원판을 손끝으로 돌림: 중심 둘레로 돈 각만큼 날짜가 넘어감
      var G = S.G, C = S.C, a, n;
      if (G && C && C.K < 3 && G.en < 0.02 && Math.hypot(x - G.sx, y - G.sy) < G.Rs * 1.2 && Math.hypot(S.px - G.sx, S.py - G.sy) > 8) {
        a = Math.atan2(y - G.sy, x - G.sx) - Math.atan2(S.py - G.sy, S.px - G.sx); if (a > Math.PI) a -= TAU; if (a < -Math.PI) a += TAU;
        S.acc = (S.acc || 0) + a / TAU * 365; n = S.acc < 0 ? Math.ceil(S.acc) : Math.floor(S.acc);
        if (n) { S.acc -= n; setH(S, 'rot', ((S.h.rot | 0) + n + 3650) % 365); upd(S); }
      }
      S.px = x; S.py = y;
    }
  });
})();
