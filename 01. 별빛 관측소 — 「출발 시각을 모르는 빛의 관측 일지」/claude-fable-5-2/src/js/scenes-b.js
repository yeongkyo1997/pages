// 둘째 묶음 「성표와 맞춘 빛」: 제4야 · 제5야 · 제6야 · 제7야, 그리고 전환 「돔 회전」
// 손이 고른 대상에 따라 라벨의 성표 번호를 바꿔 닮
function lbSrc(S, k, src) {
  var L = S.lbs[k], e, key = src.join(',');
  if (!L || L.sk === key) return; L.sk = key; L.src = src;
  e = $('.sn', L.el); if (e) { e.innerHTML = srcLinks(src); L.m = true; }
}
function lbCls(S, k, cls, on) { var L = S.lbs[k]; if (L && L['c_' + cls] !== on) { L['c_' + cls] = on; L.el.classList.toggle(cls, on); } }
function finalPlate(p) { return !!(E.plate && E.plate.labels && p >= 1); }

// ---- 제4야: 슬릿 분광기
(function () {
  var NL = 2048, SG = 0.002, V = D.V, IT = D.ITEMS, U7 = V.out / V.ctx, UP = V.pctx / V.ctx, UB = N4X[14] + 0.026,
    SAT = [[6, -0.011], [6, 0.011], [7, -0.011], [7, 0.011], [8, 0.011], [9, 0.011]], // 선에 딸린 칸의 곁선: 칸 7·22, 17·18, 19, 20
    ATT = { 6: ['c7', 'c22'], 7: ['c17', 'c18a', 'c18b'], 8: ['c19'], 9: ['c20'], 14: ['c21'] };
  function erf(x) { var s = x < 0 ? -1 : 1, t; x = Math.abs(x); t = 1 / (1 + 0.3275911 * x); return s * (1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x)); }
  function slitOf(S) { return cl(S.h.slit || 3, 1, 40); }
  // 선윤곽: 가우스 꼴에 슬릿 폭만큼의 상자 핵을 합성곱한 것
  function prof(T, w, g) {
    var ls = [], i, j, x, s, k = SG * 1.2533141 / w, q = SG * 1.41421356, m = w / 2 + 5 * SG, gi, xj;
    for (i = 0; i < 16; i++) { gi = g[i]; if (gi > 0.01) ls.push([N4X[i] + 0.004 * (1 - Math.min(1, gi)), 0.92 * Math.min(1.06, gi)]); }
    for (j = 0; j < SAT.length; j++) { gi = g[SAT[j][0]]; if (gi > 0.01) ls.push([N4X[SAT[j][0]] + SAT[j][1] + 0.004 * (1 - Math.min(1, gi)), 0.6 * Math.min(1.06, gi)]); }
    for (i = 0; i < NL; i++) {
      x = (i + 0.5) / NL; s = 0;
      for (j = 0; j < ls.length; j++) { xj = ls[j][0]; if (x - xj > m || xj - x > m) continue; s += ls[j][1] * k * (erf((x + w / 2 - xj) / q) - erf((x - w / 2 - xj) / q)); }
      T[i] = s >= 1 ? 0 : 1 - s;
    }
  }
  function lut(S) {
    var slit = slitOf(S), g = S.g, key = String(slit), i, L = S.L, d, gq = [];
    for (i = 0; i < 16; i++) { gq[i] = Math.round(g[i] * 60) / 60; key += ',' + Math.round(g[i] * 60); } // 표는 열쇠와 같은 눈금 값으로만 만듦: 같은 열쇠면 언제나 같은 표
    if (!L) { L = S.L = { T: new Float32Array(NL), cv: document.createElement('canvas'), key: '' }; L.cv.width = NL; L.cv.height = 1; L.x = L.cv.getContext('2d'); L.im = L.x.createImageData(NL, 1); }
    if (L.key === key) return L;
    L.key = key; L.slit = slit; L.w = slit * 0.0015; prof(L.T, L.w, gq);
    d = L.im.data; for (i = 0; i < NL; i++) { d[i * 4] = 216; d[i * 4 + 1] = 210; d[i * 4 + 2] = 192; d[i * 4 + 3] = Math.round(255 * L.T[i]); }
    L.x.putImageData(L.im, 0, 0); return L;
  }
  function tAt(T, u) { var f = u * NL - 0.5, k = Math.floor(f); if (k < 0) return T[0]; if (k >= NL - 1) return T[NL - 1]; return T[k] + (T[k + 1] - T[k]) * (f - k); }
  function mk(S) {
    var slit = slitOf(S), n = Math.round(V.ctx / 1000), r, T, a, i, u, k = 0, one = [], nf = [1600, 2400, 4000][E.tier];
    if (!S.g) { S.g = []; for (i = 0; i < 16; i++) S.g[i] = 0; }
    if (!S.mem.open) S.mem.open = {};
    if (S.fpn !== nf) { r = rng(4477); S.fp = new Float32Array(nf * 4); for (i = 0; i < nf * 4; i++) S.fp[i] = r(); S.fpn = nf; }
    if (S.gr && S.grs === slit) return;
    // 은 알갱이: 칸 6 ÷ 1,000 알. 슬릿 폭이 바뀌면 선윤곽에 맞춰 다시 뿌림
    for (i = 0; i < 16; i++) one[i] = 1;
    T = new Float32Array(NL); prof(T, slit * 0.0015, one); r = rng(4400 + slit); a = [];
    while (a.length < n && k < n * 60) { k++; u = r(); if (r() < 0.12 + 0.88 * T[Math.min(NL - 1, (u * NL) | 0)]) a.push([u, r(), 0.8 + r() * 1.4]); }
    a.sort(function (p, q) { return p[0] - q[0]; });
    S.gr = a; S.grs = slit;
  }
  function cam(q, b, w) {
    var g0 = Math.max(8, 0.018 * b.s) / b.w, WC = 0.7 * E.W / (w + 5 * SG), m8 = E.mobile ? 0.375 : 0.3, BW, uc;
    BW = b.w * kf(q, [[0.18, g0], [0.3, 3.2], [0.4, 0.92], [0.45, 0.92], [0.5, 2.6], [0.62, 2.6], [0.632, 2], [0.655, WC * 0.9 / b.w], [0.705, WC / b.w], [0.76, 0.92], [0.9, 0.86], [0.93, g0 * 0.4]], true);
    uc = q < 0.5 ? kf(q, [[0.25, 0.5], [0.3, 0.16], [0.31, 0.16], [0.4, 0.5], [0.45, 0.5], [0.5, 0]]) : q < 0.62 ? (q - 0.5) / 0.12 : kf(q, [[0.62, 1], [0.642, N4X[0]], [0.705, N4X[0]], [0.76, 0.5]]);
    return { BW: BW, uc: uc, WC: WC, x0: b.cx - uc * BW, q: q,
      by: b.y0 + b.h * kf(q, [[0.3, 0.5], [0.4, 0.15], [0.45, 0.15], [0.5, 0.46], [0.62, 0.46], [0.655, 0.5], [0.705, 0.5], [0.76, m8], [0.9, m8], [0.93, 0.5]]),
      bh: b.s * kf(q, [[0.18, 0.13], [0.3, 0.3], [0.4, 0.14], [0.45, 0.14], [0.5, 0.22], [0.62, 0.22], [0.655, 3], [0.705, 3.2], [0.76, 0.12], [0.9, 0.12], [0.93, 0.012]], true) };
  }
  // 띠 아래 라벨 줄의 높이 (좁은 화면은 한 줄에 하나씩)
  function rows(G, b) {
    var y = G.by + G.bh / 2;
    return b.w < 1180 ? { nw: true, c7: y + 32, r67: y + 54, c6: y + 76, ch: y + 102, c22: y + 114, c622: y + 136 } : { nw: false, c7: y + 32, r67: y + 32, c6: y + 32, ch: y + 60, c22: y + 72, c622: y + 72 };
  }
  // 띠의 한 구간: 선윤곽 표를 늘여 그림
  function band(c, L, G, u0, u1, al) {
    var x0 = G.x0 + u0 * G.BW, x1 = G.x0 + u1 * G.BW;
    if (u1 <= u0 || x1 < 0 || x0 > E.W || al <= 0.004) return;
    if (x0 < -4) { u0 += (-4 - x0) / G.BW; x0 = -4; }
    if (x1 > E.W + 4) { u1 -= (x1 - E.W - 4) / G.BW; x1 = E.W + 4; }
    if (u1 <= u0) return;
    c.globalAlpha = GA * Math.min(1, al); c.drawImage(L.cv, u0 * NL, 0, Math.max(0.01, (u1 - u0) * NL), 1, x0, G.by - G.bh / 2, x1 - x0, G.bh); c.globalAlpha = 1;
  }
  // 위쪽 도표: 십자선 자리의 선윤곽 (깊이와 반치폭)
  function chart(c, S, L, b, a) {
    var w = Math.min(250, b.w * 0.44), h = E.mobile ? 44 : 60, x0 = b.x0 + 4, y0 = b.y0 + 8, n = 64, hw = Math.max(0.03, L.w * 0.9), T = L.T, i, u, t, k, mn = 1, mi = -1, d, hl, l, r, x;
    c.fillStyle = da(0.92 * a); c.fillRect(x0 - 4, y0 - 4, w + 8, h + 8);
    c.strokeStyle = pa(0.4 * a); c.lineWidth = 1; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0, y0 + h); c.lineTo(x0 + w, y0 + h); c.stroke();
    c.strokeStyle = pa(0.95 * a); c.lineWidth = 1.3; c.beginPath();
    for (i = 0; i <= n; i++) { u = S.uX + (i / n - 0.5) * 2 * hw; t = u < 0 || u > 1 ? 1 : tAt(T, u); x = x0 + i / n * w; if (i) c.lineTo(x, y0 + h - t * (h - 4)); else c.moveTo(x, y0 + h - t * (h - 4)); }
    c.stroke();
    l = cl(Math.round((S.uX - hw * 0.5) * NL), 0, NL - 1); r = cl(Math.round((S.uX + hw * 0.5) * NL), 0, NL - 1);
    for (k = l; k <= r; k++) if (T[k] < mn) { mn = T[k]; mi = k; }
    d = mi > l && mi < r ? 1 - mn : 0; S.pd = d; S.pfw = 0; // 창 끝에 걸린 값은 이 자리의 선이 아님
    if (d > 0.03) {
      hl = 1 - d / 2; l = mi; while (l > 0 && T[l] < hl) l--; r = mi; while (r < NL - 1 && T[r] < hl) r++;
      S.pfw = (r - l) / NL * 1000;
      c.setLineDash([2, 3]); c.strokeStyle = pa(0.6 * a); x = x0 + ((mi + 0.5) / NL - S.uX) / (2 * hw) * w + w / 2; ln(c, x - (r - l) / NL / (2 * hw) * w / 2, y0 + h - hl * (h - 4), x + (r - l) / NL / (2 * hw) * w / 2, y0 + h - hl * (h - 4)); c.setLineDash([]);
    }
  }
  def('n4', { rl: 4,
    no: '4', noP: [0.02, 0.1],
    Z: [[0, 1], [0.06, 4], [0.1, 50], [0.3, 50], [0.4, 15], [0.6, 15], [0.655, 120], [0.705, 120], [0.76, 4], [0.9, 4], [0.955, 1], [1, 1]],
    big: big('n4', [0.4, 0.465, 0.475, 0.5], { style: 'band', box: function (b) { return { cx: b.cx, cy: b.y0 + b.h * (b.w < 1180 ? 0.72 : 0.715), w: b.w, h: b.h * (b.w < 1180 ? 0.56 : 0.86) }; } }),
    sky: function (p, S, Z) { return { k: kf45(Z), a: 1 - sseg(p, 0.165, 0.18) + sseg(p, 0.925, 0.95), hide: p > 0.19 && p < 0.92 }; },
    mid: function (c, p, S, Z) {
      mk(S);
      var b = E.vb, W = E.W, H = E.H, fin = finalPlate(p), q = fin ? 0.44 : p, g = S.g, i, j, k, n = 0, on, L, G, e, hit, hp, a, t, x, y, u, R, gap, la, ua, yT, yB, yr, aR, aC, s8, yC, aX, a5, zf, T, sz, aP, e2, yP, hP, fo, gs, RW;
      for (i = 0; i < 16; i++) { on = fin || p >= 0.5 + 0.12 * N4X[i]; g[i] = ev(S, 'l' + i, on, 4); if (on) n++; }
      hit = ev(S, 'hit', fin || p >= 0.4); hp = ev(S, 'prev', !fin && p >= 0.84);
      L = lut(S); G = cam(q, b, L.w); G.fin = fin; S.G = G; S.n = n; S.hit = hit; S.hp = hp;
      e = fin ? 1 : seg(q, 0.3, 0.4); S.e = e;
      // 측정 십자선의 자리와 그 곁의 선
      u = S.touched.x ? (S.xf != null ? S.xf : S.h.x) / 1000 : q >= 0.5 && q < 0.62 ? (q - 0.5) / 0.12 : N4X[0];
      S.uX = u; S.li = -1;
      for (i = 0; i < 16; i++) { t = u - N4X[i]; if (Math.abs(t) <= 0.014 || (i === 14 && t > 0 && t <= 0.036)) S.li = i; }
      if (S.li >= 0 && S.touched.x && !E.plate) S.mem.open[S.li] = 1;
      // ① 별 하나와 십자선
      a = 1 - sseg(q, 0.2, 0.26) + sseg(q, 0.915, 0.94);
      if (a > 0.01) star(c, b.cx, b.cy, zr(Z, [2.6, 3.6, 6, b.s * 0.06, b.s * 0.2]), Z, 401, a);
      a = 1 - sseg(q, 0.09, 0.15);
      if (a > 0.01) { R = b.s * 0.1; c.strokeStyle = pa(0.6 * a); c.lineWidth = 1; ln(c, b.cx - R, b.cy, b.cx - 9, b.cy); ln(c, b.cx + 9, b.cy, b.cx + R, b.cy); ln(c, b.cx, b.cy - R, b.cx, b.cy - 9); ln(c, b.cx, b.cy + 9, b.cx, b.cy + R); }
      // ② 슬릿의 두 날: 좌우에서 닫혀 와 세로 틈 하나만 남김
      gap = cl(0.018 * b.s * Math.sqrt(L.slit / 3), 6, b.s * 0.12); S.gap = gap;
      t = q < 0.5 ? sseg(q, 0.085, 0.17) : 1 - sseg(q, 0.925, 0.955); a = q < 0.5 ? 1 - sseg(q, 0.26, 0.3) : sseg(q, 0.9, 0.925);
      if (t > 0.001 && a > 0.004) {
        x = lerp(-8, b.cx - gap / 2, t); c.fillStyle = da(a); c.fillRect(-8, -14, x + 8, H + 28); c.fillRect(W - x, -14, x + 8, H + 28);
        c.strokeStyle = pa(0.3 * a); c.lineWidth = 1; ln(c, x, -14, x, H + 14); ln(c, W - x, -14, W - x, H + 14);
        c.fillStyle = pa(0.16 * a); for (i = 0; i < 14; i++) { y = (i + 0.5) / 14 * H; c.fillRect(x - 13, y, 3, 3); c.fillRect(W - x + 10, y, 3, 3); }
      }
      yT = G.by - G.bh / 2; yB = G.by + G.bh / 2; S.yT = yT; S.yB = yB; S.yC = yB + 30; zf = G.BW / G.WC;
      if (q > 0.18 && q < 0.935) {
        la = lerp(0.9, 0.12, sseg(q, 0.18, 0.3)); ua = 0.22 + 0.5 * Math.pow(L.slit / 40, 0.55); fo = 1 - sseg(q, 0.9, 0.93);
        // ③ 틈을 지난 빛이 가로로 늘어난 띠, ④ 왼쪽부터 감광되는 구간과 칸 7의 더 밝은 구간
        band(c, L, G, e, 1, la);
        if (e > 0) { band(c, L, G, 0, e, Math.max(la, ua)); band(c, L, G, 0, Math.min(e, U7), 0.2); }
        gs = cl(G.bh / 60, 1.2, 3); a = S.gr;
        for (k = 0; k < 3; k++) {
          c.fillStyle = pa([0.95, 0.75, 0.55][k]);
          for (i = k; i < a.length; i += 3) { if (a[i][0] > e) break; x = G.x0 + a[i][0] * G.BW; if (x < -4 || x > W + 4) continue; t = a[i][2] * gs; c.fillRect(x - t / 2, G.by + (a[i][1] - 0.5) * G.bh * 0.9 - t / 2, t, t); }
        }
        // ⑦ 은 입자: 선 안쪽은 성기고 바깥은 촘촘함
        if (zf > 0.2) {
          a = sseg(zf, 0.2, 0.6); T = L.T; RW = 1.25 * W; x = G.x0 + N4X[0] * G.BW;
          for (k = 0; k < 3; k++) {
            c.fillStyle = pa(a * [0.9, 0.7, 0.5][k]);
            for (i = k; i < S.fpn; i += 3) { j = i * 4; u = N4X[0] + (S.fp[j] - 0.5) * RW / G.WC; if (S.fp[j + 2] > 0.08 + 0.92 * tAt(T, u)) continue; sz = 1.6 + 2.8 * S.fp[j + 3]; c.fillRect(x + (S.fp[j] - 0.5) * RW * zf, G.by + (S.fp[j + 1] - 0.5) * 1.3 * H * zf, sz, sz); }
          }
          if (zf > 0.35) { // 선 하나의 윤곽
            a = sseg(zf, 0.35, 0.8); y = b.y1 - 26; R = b.h * 0.22; c.strokeStyle = pa(0.5 * a); c.lineWidth = 1; ln(c, 0, y, W, y);
            c.strokeStyle = pa(0.95 * a); c.lineWidth = 1.6; c.beginPath();
            for (i = 0; i <= 96; i++) { x = i / 96 * W; t = tAt(T, cl(G.uc + (x - b.cx) / G.BW, 0, 1)); if (i) c.lineTo(x, y - t * R); else c.moveTo(x, y - t * R); }
            c.stroke();
          }
        }
        // 토큰 눈금자: 0에서 시작, 눈금 한 칸 = 100,000토큰
        aR = sseg(q, 0.29, 0.32) * fo; yr = yB + 9;
        if (aR > 0.01 && yr < H) {
          c.strokeStyle = pa(0.75 * aR); c.lineWidth = 1; ln(c, Math.max(-4, G.x0), yr, Math.min(W + 4, G.x0 + G.BW), yr);
          for (i = 0; i <= 10; i++) { x = G.x0 + i / 10 * G.BW; if (x < -4 || x > W + 4) continue; t = i % 5 ? 6 : 10; if (i === 10) t *= 1 + 1.4 * (hit - (fin || p >= 0.4 ? 1 : 0)); ln(c, x, yr, x, yr + t); }
          x = G.x0 + U7 * G.BW; ln(c, x, yr - 5, x, yr + 12);
          if (G.x0 > -10) tx(c, '0', G.x0, yr + 21, 10, 'm', pa(0.8 * aR), 'center', 'middle');
          a5 = fin ? 1 : sseg(q, 0.4, 0.42) * (1 - sseg(q, 0.445, 0.46));
          if (a5 > 0.01) { R = rows(G, b); c.strokeStyle = pa(0.6 * a5); ln(c, G.x0, R.ch, G.x0 + G.BW, R.ch); for (i = 0; i <= 5; i++) { x = G.x0 + i / 5 * G.BW; ln(c, x, R.ch, x, R.ch + 6); } }
        }
        // 비교 스펙트럼: 채택한 성표의 번호가 붙은 눈금 선
        aC = sseg(q, 0.47, 0.5) * fo; s8 = sseg(q, 0.72, 0.765); yC = yB + lerp(30, Math.max(70, 0.15 * b.h), s8); S.yC = yC;
        if (aC > 0.01 && yC < H) {
          c.lineWidth = 1; c.strokeStyle = pa(0.35 * aC); ln(c, Math.max(-4, G.x0), yC, Math.min(W + 4, G.x0 + G.BW), yC);
          for (i = 0; i < 16; i++) {
            x = G.x0 + N4X[i] * G.BW; if (x < -30 || x > W + 30) continue;
            c.strokeStyle = pa(0.9 * aC); ln(c, x, yC - 7, x, yC + 7);
            tx(c, IT[i].src.join('·'), x, yC + 17 + (E.mobile && s8 > 0.5 && i % 2 ? 11 : 0), E.mobile ? 9 : 10, 'm', pa(0.85 * aC), 'center', 'middle');
            if (s8 > 0 && q >= 0.765 + 0.09 * N4X[i]) { c.strokeStyle = pa(0.5 * aC); ln(c, x, yB + 22, x, yC - 9); }
          }
          c.strokeStyle = pa(0.55 * aC); for (j = 0; j < SAT.length; j++) { x = G.x0 + (N4X[SAT[j][0]] + SAT[j][1]) * G.BW; ln(c, x, yC - 4, x, yC + 4); }
        }
        // 칸 21: 선 없는 자리의 빈 괄호
        if (g[14] > 0.5 && e >= UB) { sz = cl(G.bh * 0.26, 10, 22); x = G.x0 + UB * G.BW; if (x > -40 && x < W + 40) tx(c, '(  )', x, G.BW * 0.026 < sz * 1.2 + 4 ? yT - sz * 0.75 : G.by, sz, 'b', pa(0.95 * fo), 'center', 'middle'); }
        // 측정 십자선과 위쪽 도표
        aX = sseg(q, 0.47, 0.5) * fo;
        if (aX > 0.01) {
          x = G.x0 + S.uX * G.BW;
          if (x > -2 && x < W + 2) { c.strokeStyle = pa(0.95 * aX); c.lineWidth = 1; ln(c, x, Math.max(b.y0, yT - 16), x, Math.min(b.y1, yB + 16)); y = cl(G.by, b.y0 + 20, b.y1 - 20); ln(c, x - 11, y, x - 3, y); ln(c, x + 3, y, x + 11, y); }
          chart(c, S, L, b, aX);
        }
        // ⑧ 앞 별의 엷은 띠 (칸 11), 같은 눈금
        aP = sseg(q, 0.75, 0.78) * fo; hP = G.bh * 0.55; yP = b.y0 + b.h * 0.74;
        if (E.mobile) yP = Math.max(yP, Math.min(yB + Math.max(70, 0.15 * b.h) + 86 + hP / 2, b.y1 - 68 - hP / 2)); // 좁은 화면: 비교 눈금의 이름표와 앞 별 띠의 이름표가 한 줄씩 차지하게
        S.yP = yP; S.hP = hP;
        if (aP > 0.01) {
          e2 = seg(q, 0.765, 0.84) * UP; x = G.x0;
          c.fillStyle = pa(0.15 * aP); c.fillRect(x, yP - hP / 2, e2 * G.BW, hP); c.fillStyle = pa(0.08 * aP); c.fillRect(x, yP - hP / 2, Math.min(e2, V.pout0 / V.ctx) * G.BW, hP);
          c.fillStyle = pa(0.45 * aP); a = S.gr; for (i = 0; i < a.length; i += 3) { if (a[i][0] * UP > e2) break; c.fillRect(x + a[i][0] * UP * G.BW, yP + (a[i][1] - 0.5) * hP * 0.9, 1.4, 1.4); }
          yr = yP + hP / 2 + 8; c.strokeStyle = pa(0.6 * aP); c.lineWidth = 1; ln(c, x, yr, x + UP * G.BW, yr);
          for (i = 0; i <= 10; i++) { if (i / 10 > UP + 1e-9) break; t = i % 5 ? 5 : 9; if (Math.abs(i / 10 - UP) < 1e-9) t *= 1 + 1.4 * (hp - (p >= 0.84 ? 1 : 0)); ln(c, x + i / 10 * G.BW, yr, x + i / 10 * G.BW, yr + t); }
          if (hp > 0.02) { c.setLineDash([3, 4]); c.strokeStyle = pa(0.6 * Math.min(1, hp) * aP); ln(c, G.x0 + G.BW, yB + 22, x + UP * G.BW, yP - hP / 2 - 3); c.setLineDash([]); }
        }
      }
      // 독자가 열어 본 선의 연필 표시 (띠가 접혀도 남음)
      fo = q > 0.18 && q < 0.935 ? sseg(q, 0.26, 0.3) * (1 - sseg(q, 0.9, 0.93)) : 0;
      c.strokeStyle = pa(0.9); c.lineWidth = 1.4;
      for (i = 0; i < 16; i++) if (S.mem.open[i]) {
        x = lerp(b.x0 + b.w * N4X[i], G.x0 + N4X[i] * G.BW, fo); y = lerp(b.y0 + 12, Math.max(b.y0 + 12, yT - 9), fo); if (x < -8 || x > W + 8) continue;
        c.beginPath(); c.moveTo(x - 4, y - 2); c.lineTo(x - 1, y + 2); c.lineTo(x + 5, y - 6); c.stroke();
      }
    },
    near: function (c, p, S, Z) {
      var b = E.vb, q = finalPlate(p) ? 0.44 : p, a = (sseg(Z, 1.7, 3.4) - sseg(Z, 6.5, 12)) * (q > 0.5 ? sseg(q, 0.915, 0.935) : 1);
      if (q < 0.2 || q > 0.9) { ridge(c, kf75(Z), q > 0.5 ? sseg(q, 0.93, 0.96) : 1, 17); if (a > 0.01) reticle(c, b.cx, b.cy, b.s * 0.47 * (1.5 - 0.5 * sseg(Z, 1.7, 3.4)) * (1 + 0.8 * sseg(Z, 6.5, 12)), a, 1); }
    },
    lab: function (p, S, Z) {
      var b = E.vb, G = S.G, q, li, x0, x1, xU, xX, R, j, att, y, yN, it, m = E.mobile;
      if (!G) return;
      q = G.q; li = S.li; x0 = Math.max(b.x0 + 2, G.x0); x1 = Math.min(b.x1 - 2, G.x0 + G.BW); xX = G.x0 + S.uX * G.BW; xU = Math.max(b.x0 + 2, G.x0 + U7 * G.BW);
      if (q >= 0.1 && q < 0.26) lb(S, 'slitw', b.cx + S.gap / 2 + 14, b.cy + b.s * 0.24, { t: '슬릿 폭 ' + S.L.slit + ' (시뮬레이션용)' });
      else if (S.touched.slit && q >= 0.3 && q < 0.9) lb(S, 'slitw', b.x0 + 2, b.y1 - 2, { v: 'b', t: '슬릿 폭 ' + S.L.slit + ' (시뮬레이션용)' });
      if (q >= 0.2 && q < 0.3) lb(S, 'gr', b.cx, S.yB + 22, { a: 'c', v: 't' });
      if (q >= 0.3 && q < 0.455) {
        R = rows(G, b);
        lb(S, 'one', b.x0 + 2, S.yT - 8, { v: 'b' });
        if (G.fin) lb(S, 'matched', b.x1 - 4, S.yT - 8, { a: 'r', v: 'b', t: '대조된 선 ' + S.n + '/16' });
        if (S.e >= U7) lb(S, 'c7', xU, R.c7, { v: 't' });
        if (S.hit > 0.02) {
          lb(S, 'c6', x1, R.c6, { a: 'r', v: 't', s: 0.55 + 0.45 * Math.min(1.15, S.hit) });
          lb(S, 'r67', R.nw ? xU : (xU + 292 + x1 - 307) / 2, R.r67, { a: R.nw ? 'l' : 'c', v: 't' });
          lb(S, 'c22', x0, R.c22, { v: 't' }); lb(S, 'c622', x1, R.c622, { a: 'r', v: 't' });
        } else lb(S, 'ruler', x0, R.c22, { v: 't' });
      } else if (q >= 0.5 && q < 0.63) {
        lb(S, 'matched', b.x1 - 4, S.yT - 12, { a: 'r', v: 'b', t: '대조된 선 ' + S.n + '/16' });
        att = li >= 0 && S.g[li] > 0.5 && xX > 0 && xX < E.W ? ATT[li] : null;
        if (li >= 0 && xX > 0 && xX < E.W) lb(S, 'cross', xX, S.yT - 38, { a: 'c', v: 'b', t: '선 ' + (li + 1) + ' · ' + IT[li].name });
        if (att) for (j = 0; j < att.length; j++) lb(S, att[j], xX, S.yC + 30 + 22 * j, { a: 'c', v: 't' });
        lb(S, 'cmpn', b.x1 - 4, S.yC + 30 + (att ? 22 * att.length : 0), { a: 'r', v: 't' });
      } else if (q >= 0.645 && q < 0.725) {
        yN = b.y0 + b.h * (m ? 0.42 : 0.3);
        lb(S, 'nm', G.x0 + N4X[0] * G.BW, yN, { a: 'c' });
        if (li >= 0 && xX > 0 && xX < E.W) lb(S, 'cross', xX, yN - 30, { a: 'c', t: '선 ' + (li + 1) + ' · ' + IT[li].name });
      } else if (q >= 0.745 && q < 0.9) {
        lb(S, 'matched', !m && S.yT - 45 < b.y0 + 96 ? Math.max(x0, b.x0 + 18 + (S.lbs.prof && S.lbs.prof.w ? S.lbs.prof.w : 330)) : x0, S.yT - 26, { v: 'b', t: '대조된 선 ' + S.n + '/16' }); // 선윤곽 풀이와 같은 높이면 그 오른쪽에
        lb(S, 'c6', x1, S.yT - (m ? 48 : 26), { a: 'r', v: 'b' });
        lb(S, 'cmpn', x0, S.yC + (m ? 40 : 30), { v: 't' });
        if (q >= 0.765) lb(S, 'prevn', x0, S.yP - S.hP / 2 - 8, { v: 'b' });
        if (S.hp > 0.02) {
          y = S.yP + S.hP / 2 + 26; j = b.w < 1180;
          lb(S, 'c11', x1, y, { a: 'r', v: 't' });
          lb(S, 'r611', j ? x1 : x1 - (S.lbs.c11 && S.lbs.c11.w ? S.lbs.c11.w : 350) - 16, y + (j ? 22 : 0), { a: 'r', v: 't', s: 0.55 + 0.45 * Math.min(1.15, S.hp) });
        }
        if (S.touched.x && li >= 0 && xX > 0 && xX < E.W) {
          lb(S, 'cross', xX, S.yT - (m ? 72 : 50), { a: 'c', v: 'b', t: '선 ' + (li + 1) + ' · ' + IT[li].name });
          att = S.g[li] > 0.5 ? ATT[li] : null; if (att) for (j = 0; j < att.length; j++) lb(S, att[j], xX, S.yC + (m ? 62 : 30) + 22 * j, { a: 'c', v: 't' });
        }
      }
      if (q >= 0.48 && q < 0.9) lb(S, 'prof', b.x0 + 4, b.y0 + (m ? 58 : 74), { v: 't', t: S.pd > 0.03 ? '선윤곽 · 깊이 ' + S.pd.toFixed(2) + ' · 반치폭 ' + S.pfw.toFixed(1) + '눈금 (시뮬레이션용)' : '선윤곽 · 선 없는 자리 (시뮬레이션용)' });
      if (li >= 0 && (S.touched.x || (q >= 0.5 && q < 0.9 && S.g[li] > 0.5))) {
        it = IT[li];
        ro(S, '<b>선 ' + it.n + '</b> ' + esc(it.name) + ' (' + esc(it.mean) + ')<br>' + esc(it.v) + ' ' + vdh(it.vd, it.src) + '<br>문서: ' + esc(srcName(it.src[0])) + ' <span class="vd" data-vd="why">' + it.why + '</span>'
          + (li === 14 ? '<br>칸 21 · 총수 (  )개 ' + vdh('na', [15]) + ' <span class="vd" data-vd="why">비공개 확인</span>' : ''));
      } else ro(S, '<b>측정 십자선</b> 눈금 ' + Math.round(S.uX * 1000) + ' <span class="sim">시뮬레이션용</span> · 선에 대면 값과 판정이 펼쳐짐');
    },
    alt: function (p, S) {
      var li = S.li, s = p < 0.08 ? '십자선 한가운데의 별 하나.' : p < 0.18 ? '슬릿의 두 날이 닫혀 세로 틈 하나만 남음.' : p < 0.3 ? '틈을 지난 빛이 가로 띠로 늘어남.' : p < 0.4 ? '은 알갱이가 왼쪽부터 쌓임.' : p < 0.5 ? '띠가 칸 6, ' + fmt(V.ctx) + '토큰만큼 감광됨.' : p < 0.62 ? '시선이 띠를 훑으며 선이 판정대로 새겨짐.' : p < 0.72 ? '은 입자 접사, 이름 선의 윤곽.' : p < 0.9 ? '띠와 비교 스펙트럼과 앞 별의 띠가 나란히 놓임.' : '띠가 한 점으로 접히고 슬릿이 열림.';
      return '제4야 흡수선을 읽는다. ' + magName(zoomOf(SC.n4, p)) + '. ' + s + ' 대조된 선 ' + (S.n || 0) + '/16.' + (li >= 0 && S.touched.x ? ' 십자선은 선 ' + (li + 1) + ' ' + IT[li].name + ', 값 ' + IT[li].v + '.' : '') + ' 슬릿 폭 ' + slitOf(S) + '(시뮬레이션용).';
    },
    tap: function (x, y, S) { var G = S.G; if (!G || G.q < 0.3 || G.q > 0.93) return; S.xf = cl((x - G.x0) / G.BW * 1000, 0, 1000); setH(S, 'x', S.xf); },
    drag: function (dx, S) { var G = S.G; if (!G || G.q < 0.3 || G.q > 0.93) return; S.xf = cl((S.touched.x && S.xf != null ? S.xf : S.uX * 1000) + dx / G.BW * 1000, 0, 1000); setH(S, 'x', S.xf); },
    on: function (k, S) { if (k === 'x') S.xf = S.h.x; },
    act: function (k, S, e) { if (k === 'ln') { S.xf = N4X[+e.currentTarget.dataset.i] * 1000; setH(S, 'x', S.xf); } },
    focus: function (k, S, e) { if (k === 'ln') { S.xf = N4X[+e.currentTarget.dataset.i] * 1000; setH(S, 'x', S.xf); } }
  });
})();
// 좁은 칸에 글을 맞춰 자름
function fitTx(c, s, w) { if (c.measureText(s).width <= w) return s; var n = s.length; while (n > 3 && c.measureText(s.slice(0, n) + '…').width > w) n--; return s.slice(0, n) + '…'; }
// 먹색 은 알갱이 뭉치 (종이색 조명 위의 음화)
function inkClump(c, x, y, R, seed, al, frac) {
  var g = grains(seed), a = g.a, n = Math.round(g.n * (frac == null ? 1 : frac)), i, q, s = Math.max(1, R / 150);
  c.fillStyle = ia(al); for (i = 0; i < n; i++) { q = i * 4; if (a[q + 3] > 1.25) continue; c.fillRect(x + a[q] * R, y + a[q + 1] * R, a[q + 2] * s, a[q + 2] * s); }
}

// ---- 제5야: 운동 성단 판별기
(function () {
  var CL = D.CLUSTER, NM = CL.length, V = D.V, A = 0.6 / kf75(50), CX = 0.30, CY = -0.33, RCL = 0.05, SV = 12.6, HX = 1.25, HY = 1.3, ME = 0,
    PM = CL.map(function (m) { return m.date ? 0.30 + 0.40 * ddiff(m.date, V.first) / DV.dsf : 0.70; }), PL = Math.max.apply(null, PM),
    ORD = CL.map(function (m) { var n = 0, same = 0, j; for (j = 0; j < NM; j++) { if (CL[j].date < m.date) n++; if (CL[j].date === m.date) same++; } return same > 1 ? '돋은 순서 ' + (n + 1) + '·' + (n + same) + '째 (같은 날 ' + (same === 2 ? '둘' : same) + ')' : '돋은 순서 ' + (n + 1) + '째'; });
  CL.forEach(function (m, i) { if (m.me) ME = i; });
  function mk(S) {
    var N = E.mobile ? 900 : 2000, ng = Math.round(N * 0.0445), r, i, j, x, y, th, m, d, ok, X, Y, VX, VY, M, fa = [], sx = 0, sy = 0;
    if (S.N === N) return;
    S.N = N; r = rng(5511); X = S.X = new Float32Array(N); Y = S.Y = new Float32Array(N); VX = S.VX = new Float32Array(N); VY = S.VY = new Float32Array(N); M = S.M = new Float32Array(N);
    for (i = 0; i < NM; i++) { // 구성원: 수렴점을 향한 같은 크기의 벡터
      do { x = (r() * 2 - 1) * RCL; y = (r() * 2 - 1) * RCL; ok = Math.hypot(x, y) <= RCL; for (j = 0; ok && j < i; j++) if (Math.hypot(x - X[j], y - Y[j]) < RCL * 0.36) ok = false; } while (!ok);
      th = Math.atan2(CY - y, CX - x) + (r() - 0.5) * 0.014; m = A * (1 + (r() - 0.5) * 0.08);
      X[i] = x; Y[i] = y; VX[i] = m * Math.cos(th); VY[i] = m * Math.sin(th); M[i] = 0.5; sx += VX[i]; sy += VY[i];
    }
    S.mvx = sx / NM; S.mvy = sy / NM;
    for (i = NM; i < N; i++) { // 나머지 별: 방향이 제각각이고 판별 규칙에 걸리지 않음
      if (i < NM + ng) { x = gss(r) * 0.16; y = gss(r) * 0.16; } else { x = (r() * 2 - 1) * HX; y = (r() * 2 - 1) * HY; }
      do { th = r() * TAU; m = A * (0.3 + 1.3 * r()); d = Math.atan2(CY - y, CX - x) - th; d = Math.abs(Math.atan2(Math.sin(d), Math.cos(d))); } while (d <= 0.08 && Math.abs(m / A - 1) <= 0.15);
      X[i] = x; Y[i] = y; VX[i] = m * Math.cos(th); VY[i] = m * Math.sin(th); M[i] = Math.pow(r(), 2.2);
      if (Math.hypot(x, y) < 0.11) fa.push(i);
    }
    S.fa = fa;
    // 판별 규칙을 별밭 전체에 적용해 셈: 각 3° 안, 크기 차 10% 안
    for (i = 0, j = 0; i < N; i++) { d = Math.atan2(CY - Y[i], CX - X[i]) - Math.atan2(VY[i], VX[i]); d = Math.abs(Math.atan2(Math.sin(d), Math.cos(d))); if (d <= 0.05236 && Math.abs(Math.hypot(VX[i], VY[i]) / A - 1) <= 0.1) j++; }
    S.rule = j;
  }
  function geo(p, S, b, Z) {
    var k = kf75(Z), sel = cl(S.h.mem == null ? ME : S.h.mem | 0, 0, NM - 1), mx = S.X[sel] + S.VX[sel] / 2, my = S.Y[sel] + S.VY[sel] / 2,
      t = E.plate ? 0 : (S.af != null ? S.af : S.h.age || 0) / 50000, w = sseg(k, 1.2, 2.6);
    return { k: k, u: b.s * k, sel: sel, t: t,
      cx: kf(p, [[0, 0.12], [0.25, 0], [0.62, 0.008], [0.75, mx], [0.82, mx], [0.95, 0.14]]) + S.mvx * SV * t * w,
      cy: kf(p, [[0, -0.1], [0.25, 0], [0.62, -0.009], [0.75, my], [0.82, my], [0.95, -0.14]]) + S.mvy * SV * t * w };
  }
  function XP(b, v) { return b.x0 + v * b.w; }
  def('n5', { rl: 3,
    no: '5', noP: [0.07, 0.2],
    Z: [[0, 1], [0.12, 1], [0.25, 4], [0.36, 4], [0.5, 15], [0.62, 15], [0.75, 50], [0.82, 50], [0.95, 1], [1, 1]],
    big: big('n5', [0.633, 0.68, 0.69, 0.73], { box: function (b) { return E.plate ? { cx: b.x0 + b.w * 0.2, cy: b.cy - b.h * 0.04, w: b.w * 0.38, h: b.h * 0.6 } : b; } }), // 건판: 화살 다발이 지나는 가운데를 비켜 왼쪽에 찍음
    sky: function (p, S, Z) { return { k: kf45(Z), a: 0.3 }; },
    mid: function (c, p, S, Z) {
      mk(S);
      var b = E.vb, G = geo(p, S, b, Z), W = E.W, H = E.H, X = S.X, Y = S.Y, VX = S.VX, VY = S.VY, M = S.M, N = S.N, u = G.u, d = SV * G.t, ox = b.cx - G.cx * u, oy = b.cy - G.cy * u,
        zs = 1 + 0.3 * Math.log(G.k), fa = sseg(G.k, 3.2, 6.5), i, j, k, x, y, x0, y0, s, g, on, n = 0, R, e, q, t;
      S.G = G;
      if (d > 0) { // 세월: 제 벡터만큼 움직이며 남기는 가는 꼬리
        c.strokeStyle = pa(0.2); c.lineWidth = 1; c.beginPath();
        for (i = NM; i < N; i++) { x0 = ox + X[i] * u; y0 = oy + Y[i] * u; x = x0 + VX[i] * d * u; y = y0 + VY[i] * d * u; if ((x < 0 && x0 < 0) || (x > W && x0 > W) || (y < 0 && y0 < 0) || (y > H && y0 > H)) continue; c.moveTo(x0, y0); c.lineTo(x, y); }
        c.stroke();
      }
      for (k = 0; k < 3; k++) {
        c.fillStyle = pa([0.95, 0.7, 0.45][k]);
        for (i = NM + k; i < N; i += 3) { x = ox + (X[i] + VX[i] * d) * u; if (x < -2 || x > W + 2) continue; y = oy + (Y[i] + VY[i] * d) * u; if (y < -2 || y > H + 2) continue; s = (0.8 + 1.7 * M[i]) * zs; c.fillRect(x - s / 2, y - s / 2, s, s); }
      }
      if (fa > 0.01) { // 제각각인 화살
        c.strokeStyle = pa(0.42 * fa); c.lineWidth = 1;
        for (j = 0; j < S.fa.length; j++) { i = S.fa[j]; x = ox + (X[i] + VX[i] * d) * u; y = oy + (Y[i] + VY[i] * d) * u; if (x < -80 || x > W + 80 || y < -80 || y > H + 80) continue; arrow(c, x, y, x + VX[i] * u, y + VY[i] * u, 6); }
      }
      // 구성원: 제 공개일의 스크롤 시각에 화살이 돋음. 모두 같은 크기의 점, 오늘 처음 본 이름은 속이 빈 점
      R = zr(Z, [2.4, 3, 4.4, 5.5, 5.5]); S.pos = [];
      for (i = 0; i < NM; i++) {
        on = p >= PM[i]; g = ev(S, 'm' + i, on, 0); if (on) n++;
        x0 = ox + X[i] * u; y0 = oy + Y[i] * u; x = x0 + VX[i] * d * u; y = y0 + VY[i] * d * u; S.pos[i] = [x, y, x + VX[i] * u, y + VY[i] * u, g];
        if (d > 0 && g > 0.5) { c.strokeStyle = pa(0.55); c.lineWidth = 1; ln(c, x0, y0, x, y); }
        if (g <= 0.02) { s = 1.65 * zs; c.fillStyle = pa(0.7); c.fillRect(x - s / 2, y - s / 2, s, s); continue; }
        e = Math.min(1.08, g); c.strokeStyle = pa(0.92); c.lineWidth = 1.4; arrow(c, x, y, x + VX[i] * u * e, y + VY[i] * u * e, cl(R * 1.6, 6, 10));
        if (CL[i].seen) { c.fillStyle = pa(1); disc(c, x, y, R * Math.min(1.15, g)); }
        else { c.fillStyle = ia(1); disc(c, x, y, R * Math.min(1.15, g)); c.strokeStyle = pa(1); c.lineWidth = 1.4; ring(c, x, y, R * Math.min(1.15, g)); }
        if (i === G.sel && (S.touched.mem || (p >= 0.66 && p < 0.84))) { c.strokeStyle = pa(0.85); c.lineWidth = 1; c.setLineDash([3, 3]); ring(c, x, y, R + 6); c.setLineDash([]); }
      }
      S.n = n; S.hit = ev(S, 'mem', p >= PL); S.cq = null;
      // 화살의 연장선이 화면을 가로질러 한 점으로 모임
      e = seg(p, 0.84, 0.95);
      if (e > 0) {
        c.strokeStyle = pa(0.5); c.lineWidth = 1; c.setLineDash([2, 4]);
        for (i = 0; i < NM; i++) { q = S.pos[i]; t = 2.3 * Math.hypot(CX - X[i], CY - Y[i]) / A * e; if (t > 1) ln(c, q[2], q[3], q[0] + (q[2] - q[0]) * t, q[1] + (q[3] - q[1]) * t); }
        c.setLineDash([]);
        x = ox + CX * u; y = oy + CY * u; S.cq = [x, y];
        if (e > 0.45) { c.strokeStyle = pa(0.95 * sseg(e, 0.45, 0.6)); c.lineWidth = 1.2; ln(c, x - 7, y, x + 7, y); ln(c, x, y - 7, x, y + 7); }
      }
    },
    near: function (c, p, S, Z) {
      var b = E.vb, a = sseg(Z, 1.7, 3.4) - sseg(Z, 6.5, 12), yr = b.y1 - (E.mobile ? 34 : 30), i, j, x, t, g;
      ridge(c, kf75(Z), 1, 29);
      if (a > 0.01) reticle(c, b.cx, b.cy, b.s * 0.47 * (1.5 - 0.5 * sseg(Z, 1.7, 3.4)) * (1 + 0.8 * sseg(Z, 6.5, 12)), a, 1);
      // 가장자리의 날짜 눈금: 가장 이른 공개일이 p 0.30, 조사일이 p 0.70. 눈금 한 칸 = 90일
      a = sseg(p, 0.04, 0.1); S.yr = yr; if (a <= 0.01 || !S.pos) return;
      c.strokeStyle = pa(0.65 * a); c.lineWidth = 1; ln(c, XP(b, 0.3), yr, XP(b, 0.7), yr);
      for (j = 0; j * 90 <= DV.dsf; j++) { x = XP(b, 0.3 + 0.4 * j * 90 / DV.dsf); ln(c, x, yr, x, yr + 7); }
      ln(c, XP(b, 0.7), yr - 7, XP(b, 0.7), yr + 7);
      for (i = 0; i < NM; i++) {
        g = S.pos[i] ? S.pos[i][4] : 0; if (g <= 0.02) continue; x = XP(b, PM[i]) + (i > 0 && PM[i] === PM[i - 1] ? 6 : 0); t = Math.min(1.25, g);
        c.strokeStyle = pa(0.9 * a); ln(c, x, yr, x, yr - 6 * t);
        if (CL[i].seen) { c.fillStyle = pa(a); disc(c, x, yr - 10, 2.6 * t); } else { c.lineWidth = 1.1; ring(c, x, yr - 10, 2.6 * t); c.lineWidth = 1; }
      }
      if (S.hit > 0.02) { t = yr - 42; c.strokeStyle = pa(0.8 * a * Math.min(1, S.hit)); ln(c, XP(b, 0.3), t, XP(b, PM[ME]), t); ln(c, XP(b, 0.3), t - 4, XP(b, 0.3), t + 4); ln(c, XP(b, PM[ME]), t - 4, XP(b, PM[ME]), t + 4); }
      x = XP(b, p); c.fillStyle = pa(0.95 * a); c.beginPath(); c.moveTo(x, yr + 2); c.lineTo(x - 4, yr + 10); c.lineTo(x + 4, yr + 10); c.closePath(); c.fill();
    },
    lab: function (p, S, Z) {
      var b = E.vb, G = S.G, m = E.mobile, y0 = b.y0 + (m ? 22 : 12), yr = S.yr, cm, q;
      if (!G) return; cm = CL[G.sel]; q = S.pos[G.sel];
      lb(S, 'member', b.x1 - 2, y0, { a: 'r', v: 't', t: '구성원 ' + S.n, s: S.n === NM ? 0.6 + 0.4 * Math.min(1.2, S.hit) : 1 });
      if (S.hit > 0.02) lb(S, 'c5', b.x1 - 2, y0 + (m ? 42 : 22), { a: 'r', v: 't' });
      if (p >= 0.29 && p < 0.96) { lb(S, 'rule', b.x0 + 2, y0, { v: 't' }); lb(S, 'hollow', b.x0 + 2, y0 + 21, { v: 't' }); }
      if (G.t > 0 || S.touched.age) lb(S, 'age', b.x0 + 2, y0 + (m ? 63 : 42), { v: 't', t: '세월 ' + fmt(Math.round(G.t * 50000)) + '년 (시뮬레이션용)' });
      if (yr) {
        if (p >= 0.1) lb(S, 'scale', XP(b, 0.3), yr + 13, { v: 't' });
        if (p >= 0.08 && p < 0.5) lb(S, 'first', XP(b, 0.3), yr - 18, { v: 'b' });
        if (p > 0.6) lb(S, 'sv', XP(b, 0.7), yr - 18, { a: 'r', v: 'b' });
        if (S.hit > 0.02) lb(S, 'd1f', (XP(b, 0.3) + XP(b, PM[ME])) / 2, yr - 46, { a: 'c', v: 'b', s: 0.55 + 0.45 * Math.min(1.15, S.hit) });
      }
      if (p >= 0.9 && S.cq) lb(S, 'conv', S.cq[0] + 10, S.cq[1] - 12, {});
      if (q && q[4] > 0.5 && p < 0.97 && (S.touched.mem || (p >= 0.68 && p < 0.84)) && q[2] > -20 && q[2] < E.W + 20 && q[3] > 0 && q[3] < E.H) {
        lb(S, 'sel', q[2] + 10, q[3] - 12, { t: cm.name.replace('Claude ', '') + ' · ' + cm.date }); lb(S, 'ord', q[2] + 10, q[3] + 10, { t: ORD[G.sel] });
      }
      ro(S, '<b>' + esc(cm.name) + '</b>' + (cm.me ? ' (나)' : '') + ' · 공개일 ' + cm.date + ' ' + vdh('ok', [cm.src]) + '<br>' + ORD[G.sel] + ' · ' + (cm.seen ? '환경이 알려 준 이름' : '오늘 조사에서 처음 본 이름')
        + (G.t > 0 ? ' · 세월 ' + fmt(Math.round(G.t * 50000)) + '년 <span class="sim">시뮬레이션용</span>' : ''));
    },
    alt: function (p, S) {
      var cm = CL[cl(S.h.mem == null ? ME : S.h.mem | 0, 0, NM - 1)];
      return '제5야 같은 성운에서 난 별들. ' + magName(zoomOf(SC.n5, p)) + '. 별밭 ' + fmt(S.N || 2000) + '개(시뮬레이션용) 가운데 화살이 돋은 구성원 ' + (S.n || 0) + '/' + NM + '.' + (p >= PL ? ' 마지막 화살이 돋아 구성원 ' + NM + '로 확정됨.' : '')
        + (p >= 0.84 ? ' 화살의 연장선이 한 점으로 모임.' : '') + ' 고른 구성원 ' + cm.name + ', 공개일 ' + cm.date + ', ' + (cm.seen ? '환경이 알려 준 이름' : '오늘 처음 본 이름, 속이 빈 점') + '.';
    },
    tap: function (x, y, S) { var i, q, best = -1, bd = 44, d; if (!S.pos) return; for (i = 0; i < NM; i++) { q = S.pos[i]; if (!q) continue; d = Math.min(Math.hypot(q[0] - x, q[1] - y), Math.hypot((q[0] + q[2]) / 2 - x, (q[1] + q[3]) / 2 - y)); if (d < bd) { bd = d; best = i; } } if (best >= 0) setH(S, 'mem', best); },
    drag: function (dx, S) { var b = E.vb; S.af = cl((S.af != null ? S.af : S.h.age || 0) + dx * 50000 / (b.w * 0.7), 0, 50000); setH(S, 'age', S.af); },
    on: function (k, S) { if (k === 'age') S.af = S.h.age; }
  });
})();

// ---- 제6야: 좌표 측정기
(function () {
  var CM = D.CMP, NC = CM.length, ND = DV.cmpD, DJ = [], KN = ['겹침', '짧은 어긋남', '긴 어긋남'], KC = 0.65 / (0.75 * 0.07), i0, j0 = 0;
  for (i0 = 0; i0 < NC; i0++) DJ[i0] = CM[i0].k ? j0++ : -1; // 어긋난 칸의 순번
  function pj(i) { return 0.5 + 0.25 * (DJ[i] + 1) / ND; } // 그 칸의 화살이 그어지는 스크롤 시각
  function sel(S) { return cl(S.h.item == null ? 2 : S.h.item | 0, 0, NC - 1); }
  function geo(p, S, b) {
    var e = sseg(p, 0.08, 0.22), top = b.y0 + 26, R = { x: lerp(b.cx + 8, b.x0, e), y: top, w: lerp(b.w / 2 - 8, b.w, e), h: b.y1 - 4 - top },
      pw = b.w / 2 - 8, PG = { x: b.x0 - (pw + 60) * sseg(p, 0.08, 0.24), y: b.y0, w: pw, h: b.h }, cols = b.w >= b.h ? 5 : 4, rows = NC / cols,
      K = kf(p, [[0.25, 1], [0.5, 2.2], [0.62, 2.2], [0.75, KC], [0.84, KC], [0.93, 1]], true), w = kf(p, [[0.36, 0], [0.5, 0.6], [0.62, 0.6], [0.75, 1], [0.84, 1], [0.93, 0]]),
      s = sel(S), it = [], i, u, v, th, L, tx, ty, scx = R.x + R.w / 2, scy = R.y + R.h / 2;
    for (i = 0; i < NC; i++) {
      u = (i % cols + 0.5 + (h2(61, i) - 0.5) * 0.36) / cols; v = (((i / cols) | 0) + 0.5 + (h2(62, i) - 0.5) * 0.3) / rows;
      th = (h2(63, i) < 0.5 ? 1 : -1) * Math.PI / 2 + (h2(64, i) - 0.5) * Math.PI / 3; L = [0, 0.03, 0.07][CM[i].k] * b.s * p; // x(p) = x₀ + Δ·p
      it[i] = { x: R.x + (0.06 + 0.88 * u) * R.w, y: R.y + (0.09 + 0.82 * v) * R.h, dx: L * Math.cos(th), dy: L * Math.sin(th) };
    }
    tx = it[s].x + it[s].dx / 2; ty = it[s].y + it[s].dy / 2; // 고른 별은 화면 가운데와 제 자리 사이를 배율과 무관하게 오감
    return { R: R, PG: PG, K: K, it: it, s: s, scx: scx, scy: scy, cx: tx - (tx - scx) * (1 - w) / K, cy: ty - (ty - scy) * (1 - w) / K };
  }
  def('n6', { rl: 5,
    no: '6', noP: [0.24, 0.36],
    Z: [[0, 4], [0.14, 4], [0.25, 1], [0.36, 1], [0.5, 15], [0.62, 15], [0.75, 120], [0.84, 120], [0.93, 1], [1, 1]],
    big: big('n6', [0.755, 0.85, 0.885, 0.93], { box: function (b) { return E.mobile ? { cx: b.cx, cy: b.y1 - b.h * 0.15, w: b.w, h: b.h * 0.27 } : b; } }), // 좁은 화면: 가운데의 표찰 묶음 아래에
    sky: function (p, S, Z) { return { k: kf45(Z), a: 0.35 }; },
    mid: function (c, p, S, Z) {
      var b = E.vb, G = geo(p, S, b), K = G.K, W = E.W, H = E.H, R = G.R, PG = G.PG, m = E.mobile, i, it, x, y, xi, yi, n = 0, g, arm, Rs, a, t, d, ux, uy, len, e, fs, rh = (PG.h - 34) / NC, col, q,
        sc = cl(S.sf != null ? S.sf : S.h.screw || 0, 0, 100) / 100;
      function TX(v) { return G.scx + (v - G.cx) * K; } function TY(v) { return G.scy + (v - G.cy) * K; }
      S.G = G; S.q = [];
      // 건판: 유리의 테두리와 엷은 면
      x = TX(R.x); y = TY(R.y); c.fillStyle = pa(0.035); c.fillRect(x, y, R.w * K, R.h * K); c.strokeStyle = pa(0.5); c.lineWidth = 1; c.strokeRect(x, y, R.w * K, R.h * K);
      c.strokeStyle = pa(0.2); c.strokeRect(x + 5, y + 5, R.w * K - 10, R.h * K - 10);
      if (p < 0.245) { // 옛 성표의 한 쪽: 종이색 면에 항목과 기억 값 (원기는 배운 시점)
        c.fillStyle = pa(1); c.fillRect(PG.x, PG.y, PG.w, PG.h); fs = m ? cl(rh * 0.42, 8.5, 10.5) : cl(rh * 0.42, 11, 13.5);
        c.strokeStyle = ia(0.3); c.lineWidth = 1; ln(c, PG.x + 8, PG.y + 30, PG.x + PG.w - 8, PG.y + 30);
        c.textBaseline = 'middle'; c.textAlign = 'left';
        for (i = 0; i < NC; i++) {
          y = PG.y + 34 + rh * (i + 0.5); c.fillStyle = ia(0.92); c.font = FS(fs, 's');
          if (m) { c.fillText(fitTx(c, CM[i].name, PG.w - 34), PG.x + 26, y - rh * 0.24); c.font = FS(fs, 'm'); c.fillText(fitTx(c, CM[i].mem, PG.w - 34), PG.x + 26, y + rh * 0.24); }
          else { c.fillText(fitTx(c, CM[i].name, PG.w * 0.5 - 34), PG.x + 30, y); c.font = FS(fs, 'm'); c.fillText(fitTx(c, CM[i].mem, PG.w * 0.5 - 14), PG.x + PG.w * 0.5, y); }
          c.strokeStyle = ia(0.12); ln(c, PG.x + 8, y + rh / 2, PG.x + PG.w - 8, y + rh / 2);
        }
      }
      for (i = 0; i < NC; i++) if (CM[i].k && p >= pj(i)) n++;
      arm = b.s * 0.011 * Math.pow(K, 0.52); Rs = zr(Z, [2.6, 3.2, 4.6, 13, b.s * 0.16]); a = sseg(p, 0.18, 0.25);
      for (i = 0; i < NC; i++) {
        it = G.it[i]; e = sseg(p, 0.08 + 0.1 * i / NC, 0.15 + 0.1 * i / NC);
        x = lerp(PG.x + 15, TX(it.x), e); y = lerp(PG.y + 34 + rh * (i + 0.5), TY(it.y), e); xi = TX(it.x + it.dx); yi = TY(it.y + it.dy); S.q[i] = [x, y, xi, yi];
        g = CM[i].k ? ev(S, 'a' + i, p >= pj(i), 0) : 0;
        if ((x < -80 && xi < -80) || (x > W + 80 && xi > W + 80) || (y < -80 && yi < -80) || (y > H + 80 && yi > H + 80)) continue;
        // 성표의 자리: 인쇄된 가는 십자표
        col = p < 0.245 && x < PG.x + PG.w ? ia : pa; t = e < 1 ? lerp(5, arm, e) : arm;
        c.strokeStyle = col(0.85); c.lineWidth = 1; ln(c, x - t, y, x - t * 0.25, y); ln(c, x + t * 0.25, y, x + t, y); ln(c, x, y - t, x, y - t * 0.25); ln(c, x, y + t * 0.25, x, y + t);
        if (i === G.s && K < 4 && p >= 0.25) { c.strokeStyle = pa(0.6); d = t + 6; ln(c, x - d, y - d, x - d + 5, y - d); ln(c, x - d, y - d, x - d, y - d + 5); ln(c, x + d, y + d, x + d - 5, y + d); ln(c, x + d, y + d, x + d, y + d - 5); }
        // 오늘 잰 자리: 별상. 어긋난 칸에는 십자표에서 별상 중심까지 화살 하나
        if (a > 0.01) star(c, xi, yi, Rs, Z, 600 + i, a);
        if (g > 0.02) {
          len = Math.hypot(xi - x, yi - y); d = Math.max(0, len - (Z > 85 ? Rs * 0.72 : Rs + 3)) * Math.min(1.06, g); ux = (xi - x) / (len || 1); uy = (yi - y) / (len || 1);
          if (d > 3) { c.strokeStyle = pa(0.92); c.lineWidth = i === G.s ? 1.7 : 1.2; arrow(c, x + ux * t * 0.3, y + uy * t * 0.3, x + ux * d, y + uy * d, cl(d * 0.4, 3, 9)); }
        }
      }
      S.n = n; S.hit = ev(S, 'cnt', p >= 0.75); S.rd = null;
      // 측미 나사: 십자선이 십자표에서 별상 중심까지 옮겨 가고 눈금통이 넘어감
      if (S.touched.screw && !E.plate && p >= 0.25) {
        q = S.q[G.s]; x = lerp(q[0], q[2], sc); y = lerp(q[1], q[3], sc);
        c.strokeStyle = pa(0.5); c.lineWidth = 1; ln(c, x, Math.max(0, TY(R.y)), x, Math.min(H, TY(R.y + R.h))); ln(c, Math.max(0, TX(R.x)), y, Math.min(W, TX(R.x + R.w)), y);
        t = sc * Math.hypot(G.it[G.s].dx, G.it[G.s].dy) / b.s * 100; S.rd = t; x = b.x1 - 22;
        c.fillStyle = da(0.95); c.fillRect(x - 12, b.cy - 64, 30, 128); c.strokeStyle = pa(0.5); c.strokeRect(x - 11.5, b.cy - 63.5, 29, 127);
        c.strokeStyle = pa(0.8);
        for (i = -8; i <= 8; i++) { y = b.cy + i * 8 + (t * 40) % 8; if (y < b.cy - 62 || y > b.cy + 62) continue; ln(c, x - 10, y, x + ((((i - Math.floor(t * 5)) % 5) + 5) % 5 === 0 ? 8 : 0), y); }
        c.strokeStyle = pa(1); ln(c, x - 12, b.cy, x + 18, b.cy);
      }
    },
    lab: function (p, S, Z) {
      var b = E.vb, G = S.G, m = E.mobile, s, cm, q, K, full, cx, cy, al, dy = 21, rows, y, t, rbx, px, py;
      if (!G) return; s = G.s; cm = CM[s]; q = S.q[s]; K = G.K;
      rbx = roBox(S); px = p < 0.245 ? Math.max(G.R.x + 2, G.PG.x + G.PG.w + 8) : G.R.x + 2; py = b.y0 + 12;
      if (E.mobile || px + (S.lbs.plate && S.lbs.plate.w ? S.lbs.plate.w : 320) > rbx.x - 4) py = Math.max(py, rbx.b + 11);
      if (p < 0.2) lb(S, 'page', G.PG.x + 8, E.mobile && p >= 0.04 ? Math.max(G.PG.y + 15, py + 20) : G.PG.y + 15, {});
      if (p >= 0.04) lb(S, 'plate', px, py, {});
      if (p >= 0.25) lb(S, 'count', b.x0 + 2, b.y0 + 34, { t: '어긋난 칸 ' + S.n + ' / 대조한 칸 ' + NC, s: S.n === ND ? 0.6 + 0.4 * Math.min(1.2, S.hit) : 1 });
      if (p >= 0.86) lb(S, 'kinds', b.x0 + 2, b.y0 + 56, {});
      if (p >= 0.25 && q) {
        full = K > 1.5 || S.touched.item;
        // 쪽지는 십자표와 별상 사이의 빈 유리에: 넓은 화면에서는 화살 곁, 좁은 화면에서는 화살 위
        al = q[0] < E.W * 0.62 ? 'l' : 'r'; cx = al === 'l' ? Math.max(q[0], q[2]) + 18 : Math.min(q[0], q[2]) - 18; cy = (q[1] + q[3]) / 2;
        if (K > 3) {
          t = sseg(K, 3, 6);
          if (b.w >= 700) { if (al === 'l') cx = lerp(cx, (q[0] + q[2]) / 2 + 46, t); else if (t > 0.5) { al = 'l'; cx = (q[0] + q[2]) / 2 + 46; } }
          else if (t > 0.5) { al = 'c'; cx = (q[0] + q[2]) / 2; }
          cy += (cm.k ? 0 : b.s * 0.22) * t;
        }
        rows = cm.diff ? 5 : 4; y = cy - dy * (rows - 1) / 2;
        if (y < b.y0 + 26 || y + dy * (rows - 1) > b.y1 - 12) { /* 화면 밖으로 나간 쪽지는 접어 둠: 값은 위 읽개에 있음 */ }
        else if (!full) lb(S, 'name', cx, cy, { a: al, t: cm.name });
        else {
          lb(S, 'name', cx, y, { a: al, t: cm.name }); lb(S, 'mem', cx, y + dy, { a: al, t: '기억 ' + cm.mem }); lbCls(S, 'mem', 'strike', cm.k > 0);
          lb(S, 'got', cx, y + 2 * dy, { a: al, t: '조사 ' + cm.got }); lbSrc(S, 'got', cm.src);
          if (cm.diff) lb(S, 'diff', cx, y + 3 * dy, { a: al, t: '차이 ' + cm.diff });
          lb(S, 'follow', cx, y + (rows - 1) * dy, { a: al, t: cm.k ? '따르는 쪽: 오늘 잰 자리' : '같은 값 · 상충 없음' });
        }
      }
      if (S.rd != null) lb(S, 'screw', b.x1 - 44, b.cy + 80, { a: 'r', t: '측미 나사 ' + S.rd.toFixed(2) + ' (시뮬레이션용)' });
      ro(S, '<b>' + esc(cm.name) + '</b> · ' + KN[cm.k] + '<br>기억 <span class="' + (cm.k ? 'strike' : '') + '">' + esc(cm.mem) + '</span> ' + vdh('mem') + (cm.k ? ' → ' : ' = ') + '조사 ' + esc(cm.got) + ' ' + vdh('ok', cm.src)
        + '<br>' + (cm.k ? '따르는 쪽: 오늘 잰 자리 <span class="vd" data-vd="why">등급 높음</span><span class="vd" data-vd="why">날짜 새로움</span>' + (cm.diff ? ' · 차이 ' + esc(cm.diff) + ' ' + vdh('mem') : '') : '같은 값 · 상충 없음'));
    },
    alt: function (p, S) {
      var cm = CM[sel(S)];
      return '제6야 옛 성표와 오늘 잰 자리. ' + magName(zoomOf(SC.n6, p)) + '. ' + (p < 0.12 ? '종이색 성표 한 쪽과 빈 유리 건판.' : p < 0.4 ? '건판에 십자표 ' + NC + '개가 찍히고 별상이 그 위에 있음.' : p < 0.7 ? '별상이 십자표를 떠나고 어긋남 화살이 그어짐.' : p < 0.86 ? '은 입자 접사. 십자표와 별상 사이의 빈 유리에 대조 쪽지.' : '건판 전체와 어긋남 화살. 겹침 ' + DV.cmp0 + ', 짧은 어긋남 ' + DV.cmp1 + ', 긴 어긋남 ' + DV.cmp2 + '.')
        + ' 어긋난 칸 ' + (S.n || 0) + ' / 대조한 칸 ' + NC + '. 고른 별: ' + cm.name + ', 기억 ' + cm.mem + '(육안 기억), 조사 ' + cm.got + '(성표 대조), ' + KN[cm.k] + '.';
    },
    tap: function (x, y, S) { var i, q, best = -1, bd = 44, d; if (!S.q) return; for (i = 0; i < NC; i++) { q = S.q[i]; if (!q) continue; d = Math.min(Math.hypot(q[0] - x, q[1] - y), Math.hypot(q[2] - x, q[3] - y)); if (d < bd) { bd = d; best = i; } } if (best >= 0) setH(S, 'item', best); },
    drag: function (dx, S) { var b = E.vb; S.sf = cl((S.sf != null ? S.sf : S.h.screw || 0) + dx * 100 / (b.w * 0.4), 0, 100); setH(S, 'screw', S.sf); },
    on: function (k, S) { if (k === 'screw') S.sf = S.h.screw; }
  });
})();

// ---- 제7야: 건판 보관함 (돔 회전이 마지막 화면을 이어받으므로 그리기 함수를 밖에 내어 둠)
var N7 = (function () {
  var MK = D.MARKS, KEYS = ['mark', 'mark2', 'mark3'], IDN, ICL, I2;
  function mi(d) { return 63 - mdiff(D.SURVEY, d); } // 그 달의 건판은 64장 가운데 몇째인가. 맨 뒤 장이 조사일의 달
  IDN = mi(D.FADE.dense); ICL = mi(D.FADE.clear); I2 = mi(D.V.ym2);
  function dm(i) { return i <= IDN ? 1 : i >= ICL ? 0 : 1 - (i - IDN) / (ICL - IDN); }
  function dn(d) { return d >= 1 ? '짙음' : d > 0.5 ? '조금 엷음' : d > 0 ? '엷음' : '맑은 유리'; }
  function bisect(den) { // 가운데 장부터 뽑아 가며 '마지막으로 또렷한 장'과 '처음으로 빈 장'을 찾음
    var n = den.length, lo = 0, hi = n - 1, md, seq = [], a;
    while (hi - lo > 1) { md = (lo + hi) >> 1; seq.push(md); if (den[md] >= 1) lo = md; else hi = md; }
    a = lo; hi = n - 1;
    while (hi - lo > 1) { md = (lo + hi) >> 1; if (seq.indexOf(md) < 0) seq.push(md); if (den[md] <= 0) hi = md; else lo = md; }
    return { seq: seq, a: a, b: hi };
  }
  function model(S) {
    var NP = E.mobile ? 32 : 64, mpp = 64 / NP, j, i, k, d;
    if (S.NP === NP) return S;
    S.NP = NP; S.mpp = mpp; S.den = []; S.mk = []; S.dots = {};
    for (j = 0; j < NP; j++) { d = 0; for (i = 0; i < mpp; i++) d += dm(j * mpp + i); S.den[j] = d / mpp; S.mk[j] = []; }
    for (k = 0; k < MK.length; k++) { j = Math.floor(mi(MK[k].date) / mpp); if (j >= 0 && j < NP) S.mk[j].push(k); }
    for (j = 0; j < NP; j++) S.mk[j].sort(function (a, b) { return MK[a].date < MK[b].date ? -1 : MK[a].date > MK[b].date ? 1 : a - b; });
    S.last = Math.floor(I2 / mpp); S.ncl = NP - 1 - S.last; S.bs = bisect(S.den);
    S.T = NP === 64 ? [[0.12, 0], [0.25, 6.5], [0.42, 46.5], [0.5, 52.5], [0.6, 55.5], [0.68, 56.6], [0.72, 57.5]] : [[0.12, 0], [0.25, 3.5], [0.42, 23.5], [0.5, 26.5], [0.62, 27.6], [0.72, 28.5]];
    return S;
  }
  function pc(S, k) { return 0.80 + 0.155 * (k + 1) / S.ncl; } // 맑은 유리 한 장이 조명 상자에 닿는 스크롤 시각
  function turned(S, p) { // 넘긴 건판의 장수 0 → NP
    var k = S.T, i, n = 0;
    if (p >= 0.8) { for (i = 0; i < S.ncl; i++) if (p >= pc(S, i)) n++; return S.last + 1 + n; }
    if (p >= k[k.length - 1][0]) return S.last + 0.5;
    if (p <= k[0][0]) return 0;
    for (i = 1; i < k.length; i++) if (p <= k[i][0]) return lerp(k[i - 1][1], k[i][1], (p - k[i - 1][0]) / (k[i][0] - k[i - 1][0]));
    return S.last + 0.5;
  }
  function lay(S, b, p) {
    var wide = b.w >= 700, ee = seg(p, 0.12, 0.24), ys = b.y0 + (wide ? 40 : 12), BH = ys - b.y0 + (wide ? 108 : 130), yb = lerp(E.H + 12, b.y0 + BH, ee), ytop = b.y0 + BH + 12, ybot = b.y1 - 6, AH = Math.max(120, ybot - ytop),
      PH = AH * 0.9, PW = Math.min(b.w * (wide ? 0.6 : 0.8), PH * 1.3), n = S.ncl + 1, sw = Math.min(b.w * 0.94 / n, AH * 0.5), w = sw * 0.9, h = Math.min(w * 0.8, AH * 0.34);
    PH = Math.min(PH, PW * 1.25);
    return { wide: wide, ee: ee, ys: ys, yb: yb, ytop: ytop, ybot: ybot, AH: AH, PW: PW, PH: PH, pcy: ytop + AH / 2, pitch: PW + b.w * 0.06, KP: kf(p, [[0.66, 1], [0.72, 14], [0.79, 14], [0.84, 1]], true), e7: sseg(p, 0.79, 0.84),
      T: turned(S, p), Tc: p >= 0.72 ? S.last + 0.5 : turned(S, p), jc: cl(p >= 0.8 ? turned(S, p) - 1 : Math.floor(turned(S, p)), 0, S.NP - 1), sw: sw, w: w, h: h, rcy: ytop + Math.max(AH * 0.26, (wide ? 78 : 94) + h / 2), rx0: b.cx - sw * n / 2 };
  }
  function tickX(S, i, b) { return b.x0 + (i + 0.5) / S.NP * b.w; }
  function dots(S, j) {
    var d = S.dots[j], n, r, i, a;
    if (d) return d;
    n = Math.round(S.den[j] * (S.NP === 32 ? 420 : 900)); r = rng(7000 + j * 13 + S.NP); a = new Float32Array(n * 3);
    for (i = 0; i < n; i++) { a[i * 3] = r() - 0.5; a[i * 3 + 1] = r() - 0.5; a[i * 3 + 2] = 1 + Math.pow(r(), 5) * 2.4; }
    return (S.dots[j] = { n: n, a: a });
  }
  function flag(c, m, k, x, y, s, al, h) { // 표지: 건판 위 모서리에 꽂은 꼭지(찬 것은 공개일, 빈 것은 출발 시각)와 그 아래 새 별의 자리
    var w = 8 * s + 3, t = 12 * s + 3, sy = y + h * (0.32 + 0.4 * h2(91, k)), se = m.mem === '또렷함' ? 0.9 : m.mem === '희미함' ? 0.35 : 0;
    c.lineWidth = 1.2; c.strokeStyle = ia(0.85 * al);
    if (m.k === 'r') { c.fillStyle = ia(0.85 * al); c.fillRect(x - w / 2, y - t, w, t); }
    else { c.fillStyle = pa(al); c.fillRect(x - w / 2, y - t, w, t); c.strokeRect(x - w / 2, y - t, w, t); if (m.date === D.V.ym2) { c.fillStyle = ia(0.85 * al); disc(c, x, y - t / 2, w * 0.22); } }
    c.strokeStyle = ia(0.3 * al); c.lineWidth = 1; ln(c, x, y, x, sy - 6 * s - 2);
    c.strokeStyle = ia(0.7 * al); ring(c, x, sy, 6 * s + 2); if (se) { c.fillStyle = ia(se * al); disc(c, x, sy, 2 * s + 0.6); }
  }
  function plateAt(c, S, j, cx, cy, w, h, al, dal) { // 유리 한 장: 테두리, 음화의 별(먹 점), 표지
    var d, a, i, x0 = cx - w / 2, y0 = cy - h / 2, den = S.den[j], mk = S.mk[j], s = Math.max(1, Math.sqrt(w / 600));
    if (al <= 0.004 || x0 > E.W + 20 || x0 + w < -20) return;
    c.fillStyle = ia(0.05 * den * al); c.fillRect(x0, y0, w, h);
    c.strokeStyle = ia(0.55 * al); c.lineWidth = 1.2; c.strokeRect(x0, y0, w, h);
    if (S.mpp > 1 && w > 60) { c.strokeStyle = ia(0.25 * al); c.setLineDash([3, 5]); ln(c, cx, y0 + 4, cx, y0 + h - 4); c.setLineDash([]); }
    if (dal > 0.01 && den > 0) { d = dots(S, j); a = d.a; c.fillStyle = ia((0.3 + 0.6 * den) * al * dal); for (i = 0; i < d.n; i++) c.fillRect(x0 + (a[i * 3] + 0.5) * w, y0 + (a[i * 3 + 1] + 0.5) * h, a[i * 3 + 2] * s, a[i * 3 + 2] * s); }
    for (i = 0; i < mk.length; i++) flag(c, MK[mk[i]], mk[i], x0 + w * (0.1 + 0.16 * i), y0, Math.min(1, w / 240), al, h);
  }
  function face(c, p, b, G, off) { // 보관함 옆면(어두운 면)과 아래에서 올라오는 조명 상자의 종이색 면
    var H = E.H, W = E.W;
    c.fillStyle = da(E.plate ? 1 : sseg(p, 0, 0.03)); c.fillRect(off - 2, -12, W + 4, Math.min(H + 24, G.yb + 12));
    if (G.yb < H + 10) { c.fillStyle = pa(1); c.fillRect(off - 2, G.yb, W + 4, H + 14 - G.yb); c.fillStyle = ia(0.35); c.fillRect(off - 2, G.yb, W + 4, 2); }
  }
  function edges(c, S, b, G, jc, jp) { // 건판 모서리 줄: 화면을 채웠다가 위쪽 색인 띠로 줄어듦
    var i, x, y0 = lerp(b.y0 + 8, G.ys + 36, G.ee), y1 = lerp(b.y1 - 8, G.ys + 54, G.ee), a = 1 - G.ee;
    c.lineWidth = 1;
    for (i = 0; i < S.NP; i++) { x = tickX(S, i, b); c.strokeStyle = pa(0.28 + 0.62 * S.den[i]); ln(c, x, y0, x, y1); }
    if (a > 0.01) { c.strokeStyle = pa(0.35 * a); ln(c, b.x0, y0 - 5, b.x1, y0 - 5); ln(c, b.x0, y1 + 5, b.x1, y1 + 5); }
    if (G.ee >= 1 && jc >= 0) { x = tickX(S, jc, b); c.strokeStyle = pa(1); c.lineWidth = 2; ln(c, x, y0 - 3, x, y1 + 3); }
    if (G.ee >= 1 && jp >= 0) { x = tickX(S, jp, b); c.strokeStyle = pa(0.95); c.lineWidth = 1.2; ring(c, x, y0 - 6, 3.5); }
  }
  function deco(c, S, b, G, p, al, band) { // 색인 띠 위의 표지 꼭지, 이분 탐색의 띠, 칸 2의 자리
    var a = al * sseg(p, 0.2, 0.26), i, j, m, x, x1, y = G.ys;
    if (a <= 0.004) return;
    c.lineWidth = 1;
    for (j = 0; j < S.NP; j++) for (i = 0; i < S.mk[j].length; i++) {
      m = MK[S.mk[j][i]]; x = tickX(S, j, b);
      if (m.k === 'r') { c.fillStyle = pa(0.9 * a); c.fillRect(x - 2.5, y + 23.5 - i * 7, 5, 5); } else { c.strokeStyle = pa(0.9 * a); c.strokeRect(x - 2, y + 24 - i * 7, 4, 4); }
    }
    x = tickX(S, S.last, b); c.fillStyle = pa(0.95 * a); c.beginPath(); c.moveTo(x, y + 62); c.lineTo(x - 4, y + 69); c.lineTo(x + 4, y + 69); c.closePath(); c.fill();
    if (band > 0.01) { x = tickX(S, S.bs.a, b); x1 = tickX(S, S.bs.b, b); c.strokeStyle = pa(0.9 * a * band); c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, y + 55); c.lineTo(x, y + 59.5); c.lineTo(x1, y + 59.5); c.lineTo(x1, y + 55); c.stroke(); }
  }
  function row(c, S, b, G, p, off, al) { // 맑은 유리가 차례로 조명 상자에 놓임: 그 넓이가 곧 개월 수
    var k, t, n = 0, g = (G.sw - G.w) / 2, xa = G.rx0 + G.sw + g + off, xb, y = G.rcy + G.h / 2 + 12, i, m;
    for (k = 0; k < S.ncl; k++) {
      t = sseg(p, pc(S, k) - 0.035, pc(S, k)); if (t <= 0) continue; if (p >= pc(S, k)) n++;
      plateAt(c, S, S.last + 1 + k, lerp(E.W + G.sw, G.rx0 + G.sw * (k + 1.5), t) + off, G.rcy, G.w, G.h, al, 1);
    }
    if (n) {
      xb = G.rx0 + G.sw * (n + 1) - g + off; m = n * S.mpp; c.strokeStyle = ia(0.75 * al); c.lineWidth = 1.2; ln(c, xa, y, xb, y);
      for (i = 0; i <= m; i++) ln(c, xa + (xb - xa) * i / m, y - 5, xa + (xb - xa) * i / m, y);
    }
    return n;
  }
  def('n7', {
    Z: [[0, 1], [0.12, 1], [0.25, 15], [0.66, 15], [0.72, 120], [0.79, 120], [0.84, 15], [1, 15]],
    big: big('n7', [0.8, 0.955, 0.97, 1.0], { ink: true, al: 0.5, inkStay: true, box: function (b, p) {
      var G = lay(model(st('n7')), b, p), y0 = G.rcy + G.h / 2 + (G.wide ? 46 : 70); return { cx: b.cx, cy: (y0 + G.ybot) / 2, w: b.w, h: Math.max(60, G.ybot - y0) };
    } }),
    sky: function () { return { k: 1, a: 0, hide: true }; },
    far: function (c, p, S) { var b = E.vb; face(c, p, b, lay(model(S), b, p), 0); nightNo(c, '7', [0.02, 0.1], p, b); },
    mid: function (c, p, S, Z) {
      var b = E.vb, W = E.W, H = E.H, live = !E.plate, G, NP, j, j0, j1, k, x, y, w, h, ga, R, i, s, pulled, jp = -1;
      model(S); NP = S.NP; G = lay(S, b, p); S.G = G; E.ink = S.day = G.ee > 0.5;
      if (live && S.bin) { // 이분 탐색: 가운데 장부터 한 장씩 뽑음
        k = Math.floor((E.now - S.bin.t0) / 0.42);
        if (k !== S.bin.k) { S.bin.k = k; if (k < S.bs.seq.length) setH(S, 'plate', S.bs.seq[k] * S.mpp); else { S.band = true; S.bin = null; } }
        poke(0.5);
      }
      pulled = live && !!S.touched.plate;
      if (pulled) { jp = cl(Math.floor(S.h.plate / S.mpp), 0, NP - 1); if (!S.pulls) { S.pulls = {}; S.npull = 0; } if (!S.pulls[jp]) { S.pulls[jp] = 1; S.npull++; } }
      S.jp = jp; S.hit = ev(S, 'last', p >= 0.955);
      edges(c, S, b, G, G.jc, jp);
      deco(c, S, b, G, p, 1, S.band || !live ? 1 : sseg(p, 0.62, 0.66));
      S.ins = null;
      if (G.yb >= H) return;
      c.save(); c.beginPath(); c.rect(0, G.yb + 2, W, H - G.yb); c.clip();
      ga = sseg(G.KP, 4, 11);
      if (G.e7 < 1) { // 조명 상자 위로 넘어가는 건판
        j0 = Math.max(0, Math.floor(G.Tc - 0.5 - W / G.pitch)); j1 = Math.min(NP - 1, Math.ceil(G.Tc - 0.5 + W / G.pitch));
        for (j = j0; j <= j1; j++) { if (j === S.last && G.e7 > 0) continue; plateAt(c, S, j, b.cx + (j + 0.5 - G.Tc) * G.pitch * G.KP, G.pcy, G.PW * G.KP, G.PH * G.KP, 1 - G.e7, 1 - ga); }
      }
      if (G.e7 > 0) { // 끝자락의 장은 접사에서 물러나 줄의 첫 자리로 가고, 맑은 유리가 그 옆에 놓임
        plateAt(c, S, S.last, lerp(b.cx + (S.last + 0.5 - G.Tc) * G.pitch * G.KP, G.rx0 + G.sw * 0.5, G.e7), lerp(G.pcy, G.rcy, G.e7), lerp(G.PW * G.KP, G.w, G.e7), lerp(G.PH * G.KP, G.h, G.e7), 1, 1 - ga);
        S.nc = row(c, S, b, G, p, 0, 1);
      } else S.nc = 0;
      if (ga > 0.01) { // 은 입자: 드문드문한 알갱이. 별인지 잡음인지 가릴 수 없음
        R = 0.34 * Math.min(E.S, G.AH * 1.1); inkClump(c, b.cx, G.pcy, R, 707, 0.85 * ga, 0.12);
        c.fillStyle = ia(0.6 * ga); for (i = 0; i < 900; i++) { s = (1.2 + h2(83, i) * 2.4) * Math.max(1, R / 150); c.fillRect(h2(81, i) * W, G.ytop - 8 + h2(82, i) * (H - G.ytop), s, s); }
      }
      if (pulled) { // 뽑아서 조명 상자에 댄 장
        w = Math.min(b.w * (G.wide ? 0.26 : 0.42), 300); h = w * 0.8; x = b.x1 - 8 - w / 2; y = G.ybot - 4 - h / 2;
        c.strokeStyle = ia(0.3); c.lineWidth = 1; ln(c, tickX(S, jp, b), G.yb + 2, x, y - h / 2 - 18);
        c.fillStyle = pa(1); c.fillRect(x - w / 2 - 4, y - h / 2 - 20, w + 8, h + 25); plateAt(c, S, jp, x, y, w, h, 1, 1); S.ins = [x - w / 2, y - h / 2, w, h];
      }
      c.restore();
    },
    lab: function (p, S, Z) {
      var b = E.vb, G = S.G, live = !E.plate, NP, jf, mk, i, n = 0, x, y, st7 = 21, m, seen = [], vis = true, xc, d, k;
      if (!G) return; NP = S.NP; jf = S.jp >= 0 ? S.jp : G.jc; mk = S.mk[jf]; d = S.den[jf];
      lb(S, 'turned', b.x0 + 2, G.ys + 12, { t: '넘긴 건판 ' + Math.min(NP, Math.floor(G.T)) + '/' + NP, ink: false });
      if (S.jp >= 0 || S.band || !live) lb(S, 'pulled', b.x0 + 10 + (live ? S.lbs.turned.w : 124), G.ys + 12, { t: '뽑은 장수 ' + (live ? S.npull || 0 : S.bs.seq.length), ink: false });
      if (p >= 0.25) { // 칸 2와 칸 29: 띠 곁에 꽂은 성표 대조 표지
        if (G.wide) { lb(S, 'c29', b.x1 - 2, G.ys + 97, { a: 'r', ink: false }); lb(S, 'c2', b.x1 - 12 - (live ? S.lbs.c29.w : 300), G.ys + 97, { a: 'r', ink: false }); }
        else { lb(S, 'c2', b.x1 - 2, G.ys + 97, { a: 'r', ink: false }); lb(S, 'c29', b.x1 - 2, G.ys + 118, { a: 'r', ink: false }); }
      }
      if (S.band || p >= 0.64 || !live) lb(S, 'band', b.x1 - 2, G.ys + 77, { a: 'r', ink: false });
      if (G.ee < 1) { ro(S, ''); return; } // 조명 상자가 올라오기 전에는 읽기 창이 비어 있음 (되감아 와도 같음)
      if (p < (E.mobile ? 0.6 : 0.8)) lb(S, 'box', b.x1 - 8, G.ytop + 6, { a: 'r' });
      // 표지의 글: 뽑은 장이 있으면 그 장, 없으면 지금 조명 상자 위의 장
      if (S.ins) { x = S.ins[0]; y = S.ins[1] - 34; st7 = -21; lb(S, 'dens', x, S.ins[1] - 13 - (mk.length ? 16 : 0), { t: '유제의 짙기: ' + dn(d) }); if (mk.length) y -= 16; }
      else {
        if (!live || E.W >= 1024 || p < 0.8) lb(S, 'dens', b.x0 + 8, G.ybot - 12, { t: '유제의 짙기: ' + dn(d) }); // 좁은 화면에서 거대한 숫자가 뜬 동안은 읽기 창의 첫 줄이 같은 말을 맡음
        if (G.e7 > 0.5) { k = jf - S.last; x = G.rx0 + G.sw * (k + 0.5) - G.w / 2; y = G.rcy - G.h / 2 - 30; st7 = -21; }
        else if (G.KP > 2) { x = b.x0 + 8; y = G.ytop + 16; }
        else { xc = b.cx + (jf + 0.5 - G.Tc) * G.pitch; x = xc - G.PW / 2 + 12; y = G.pcy - G.PH / 2 + 34; vis = Math.abs(xc - b.cx) < G.PW * 0.8; }
      }
      if (vis && mk.length) {
        for (i = 0; i < mk.length; i++) {
          m = MK[mk[i]]; seen.push(m.mem + (m.k === 'c' && m.date === D.V.ym2 ? ' (칸 2)' : ''));
          if (m.k === 'c' && m.date === D.V.ym2) continue; // 칸 2의 표지는 색인 띠 곁의 표찰이 맡음
          if (n < 3) { lb(S, KEYS[n], x, y + st7 * n, { t: m.label.replace('출발 시각', '출발') + ' · ' + m.date }); lbSrc(S, KEYS[n], [m.src]); n++; }
        }
        lb(S, 'seen', x, y + st7 * n, { t: '기억에 있는가: ' + seen.join(' · ') });
      }
      if (S.nc > 0) lb(S, 'clear', G.rx0 + G.sw + G.sw * S.ncl / 2, G.rcy + G.h / 2 + 32, { a: 'c', s: p >= 0.955 ? 0.75 + 0.25 * Math.min(1.3, S.hit) : 0.82 });
      if (p >= 0.9) lb(S, 'end', b.x1 - 6, G.rcy + G.h / 2 + (G.wide ? 32 : 58), { a: 'r' });
      ro(S, '<b>건판 ' + (jf + 1) + '/' + NP + '</b>' + (S.jp >= 0 ? ' · 뽑아 본 장' : '') + ' · 유제의 짙기: ' + dn(d) + ' ' + vdh('self')
        + (E.W < 1024 ? '' : mk.map(function (q) { var e = MK[q]; return '<br>' + esc(e.label) + ' ' + e.date + ' ' + vdh('ok', [e.src]) + ' · 기억에 ' + e.mem + ' ' + vdh('self'); }).join(''))); // 좁은 화면에서는 건판 곁의 표찰이 같은 내용을 맡음
    },
    alt: function (p, S) {
      var NP = S.NP || 64, t = S.G ? Math.min(NP, Math.floor(S.G.T)) : 0;
      return '제7야 성표에 없던 별. ' + magName(zoomOf(SC.n7, p)) + '. ' + (p < 0.12 ? '건판 보관함 옆면, 건판 모서리 ' + NP + '줄.' : p < 0.66 ? '조명 상자 위로 건판이 넘어가며 별밭이 장마다 엷어짐.' : p < 0.8 ? '끝자락의 엷은 건판 접사. 드문드문한 은 알갱이, 별인지 잡음인지 가릴 수 없음.' : '맑은 유리가 차례로 놓임. 조사일 − 칸 2 = ' + DV.ms2 + '개월.' + (p >= 0.955 ? ' 이 뒤는 감광되지 않음.' : ''))
        + ' 넘긴 건판 ' + t + '/' + NP + '.' + (S.band ? ' 이분 탐색으로 좁힌 띠 안에 내 기억의 끝이 있음(자기 평가).' : '');
    },
    tap: function (x, y, S) {
      var b = E.vb, G = S.G, j, k; if (!G || G.ee < 1) return;
      if (y < G.yb + 8) j = Math.floor((x - b.x0) / b.w * S.NP);
      else if (G.e7 > 0.5 && Math.abs(y - G.rcy) < G.h / 2 + 16) { k = Math.floor((x - G.rx0) / G.sw); if (k < 0 || k > S.ncl) return; j = S.last + k; }
      else return;
      setH(S, 'plate', cl(j, 0, S.NP - 1) * S.mpp);
    },
    drag: function (dx, S) {
      var n; S.acc = (S.acc || 0) + dx; if (Math.abs(S.acc) < 14 || !S.G) return;
      n = (S.acc / 14) | 0; S.acc -= n * 14; setH(S, 'plate', cl((S.touched.plate ? Math.floor(S.h.plate / S.mpp) : S.G.jc) + n, 0, S.NP - 1) * S.mpp);
    },
    act: function (k, S) { if (k === 'bin' && S.bs) { S.pulls = {}; S.npull = 0; S.band = false; S.bin = { t0: E.now, k: -1 }; } }
  });
  return {
    np: function () { return model(st('n7')).NP; },
    tick: function (i, b) { var S = model(st('n7')), G = lay(S, b, 1), x = tickX(S, i, b); return [x, G.ys + 36, x, G.ys + 54]; },
    last: function (c, b, off) { // 돔 회전의 첫 화면: 제7야의 마지막 화면을 그대로 옆으로 밂
      var S = model(st('n7')), G = lay(S, b, 1);
      face(c, 1, b, G, off); c.save(); c.translate(off, 0); deco(c, S, b, G, 1, 1, 1);
      c.beginPath(); c.rect(0, G.yb + 2, E.W, E.H - G.yb); c.clip(); plateAt(c, S, S.last, G.rx0 + G.sw * 0.5, G.rcy, G.w, G.h, 1, 1); row(c, S, b, G, 1, 0, 1); c.restore();
    }
  };
})();

// ---- 전환: 돔 회전 (망원경을 반대쪽 하늘로 돌림)
(function () {
  var L0 = 0.93, R0 = 2.221, C0 = 1.663, CE = D.CELLS, NCELL = CE.length, WALL = D.SCENES.filter(function (s) { return s.id === 'n8'; })[0].group.split(' ');
  WALL = [WALL[0], WALL.slice(1).join(' ')];
  function pan(p) { return 0.1 * sm(p / 0.14) + 0.99 * sseg(p, 0.14, 0.46) + 0.16 * seg(p, 0.4, 0.62) + 1.26 * sseg(p, 0.58, 0.9); } // 돔이 돈 양 (화면 폭 단위)
  function geo(p, b) {
    var W = E.W, q = E.plate && p < 0.1 ? 0.1 : p, s = pan(q), cxw = (C0 - s) * W, wide = W >= 900, rx = wide ? Math.min(0.17 * W, 250) : Math.min(0.4 * W, 170), ry = wide ? rx * 0.3 : Math.min(rx * 0.3, b.h * 0.07);
    return { q: q, s: s, wl: (L0 - s) * W, wr: (R0 - s) * W, cxw: cxw, wide: wide, bw: Math.max(70, 0.09 * W), rx: rx, ry: ry, rcx: cxw + (wide ? 0.2 * W : 0), rcy: b.y0 + (wide ? b.h * 0.22 : ry + 30),
      po: -W * 1.02 * sseg(q, 0, 0.13), lx: cxw - (wide ? 0.43 : 0.4) * W, ly: b.y0 + (wide ? b.h * 0.1 : 14), rot: -Math.PI / 2 - TAU * 0.35 * q };
  }
  function gbox(b, p) { // 거대한 숫자의 자리: 벽에 붙어 벽과 함께 흘러감
    var G = geo(p, b), y0;
    if (finalPlate(p)) return b;
    if (G.wide) { y0 = b.y0 + b.h * 0.42; return { cx: G.rcx, cy: (y0 + b.y1 - 10) / 2, w: 0.5 * E.W, h: b.y1 - 10 - y0 }; }
    return { cx: G.cxw, cy: b.y0 + b.h * 0.378, w: b.w, h: b.h * 0.245 };
  }
  def('t2', {
    big: big('t2', [0.5, 0.54, 0.57, 0.6], { box: gbox }),
    sky: function (p) { return { flip: p > 0.5, rot: p > 0.5 ? E.rot2 : 0, k: 1 }; },
    far: function (c, p, S) {
      var b = E.vb, G = geo(p, b), x0 = Math.max(-2, G.wl), x1 = Math.min(E.W + 2, G.wr);
      if (x1 > x0) { c.fillStyle = da(1); c.fillRect(x0, -12, x1 - x0, E.H + 24); } // 돔 안벽
      if (G.po > -E.W) N7.last(c, E.plate || !BY.n7 ? b : BY.n7.vb, G.po); // 제7야의 맑은 유리와 조명 상자가 걷힘
    },
    mid: function (c, p, S, Z) {
      var b = E.vb, W = E.W, H = E.H, G = geo(p, b), q = G.q, b7 = E.plate || !BY.n7 ? b : BY.n7.vb, b8 = E.plate || !BY.n8 ? b : BY.n8.vb, NT = N7.np(), PN = typeof n8Panel === 'function' ? n8Panel(b8) : null,
        i, k, e1, e2, A, B, Cn, th, ex, ey, x0, y0, x1, y1, a0, a1, on, px, w, y, x, hit;
      S.G = G; hit = S.hit = ev(S, 'conf', q >= 0.5);
      function rdg(xa, xb, seed) { if (xb - xa < 2) return; c.save(); c.beginPath(); c.rect(xa, 0, xb - xa, H); c.clip(); ridge(c, 1, 1, seed); c.restore(); }
      rdg(Math.max(0, G.po + W), Math.min(W, G.wl), 31); rdg(Math.max(0, G.wr), W, 37);
      if (G.wl < W && G.wr > 0) {
        c.save(); c.beginPath(); c.rect(Math.max(0, G.wl), -12, Math.min(W, G.wr) - Math.max(0, G.wl), H + 24); c.clip();
        for (k = 0; k < 2; k++) { // 슬릿의 날: 리벳 줄이 박힌 철판 (벽의 양 끝)
          x = k ? G.wr - G.bw : G.wl; if (x > W || x + G.bw < 0) continue;
          c.fillStyle = pa(0.045); c.fillRect(x, -12, G.bw, H + 24); c.strokeStyle = pa(0.32); c.lineWidth = 1; ln(c, x + 0.5, -12, x + 0.5, H + 12); ln(c, x + G.bw - 0.5, -12, x + G.bw - 0.5, H + 12);
          c.fillStyle = pa(0.42); for (y = 18; y < H; y += 36) { disc(c, x + G.bw * 0.22, y, 2.2); disc(c, x + G.bw * 0.78, y + 18, 2.2); }
        }
        c.fillStyle = ra(0.22); disc(c, G.lx, G.ly, 10); c.fillStyle = ra(1); disc(c, G.lx, G.ly, 3.6); // 적색 관측등 한 점
        // 방위 눈금환: 스물아홉 호. 확인한 칸의 호만 분필로 메움
        c.strokeStyle = pa(0.28); c.lineWidth = 1; c.beginPath(); c.ellipse(G.rcx, G.rcy, G.rx, G.ry, 0, 0, TAU); c.stroke();
        for (i = 0; i < NCELL; i++) {
          a0 = G.rot + (i + 0.1) / NCELL * TAU; a1 = G.rot + (i + 0.9) / NCELL * TAU; on = q >= 0.36 + 0.14 * i / NCELL;
          if (CE[i].ok) { if (on) { c.strokeStyle = pa(0.88); c.lineWidth = 6 + (i === NCELL - 1 ? 4 * (hit - (q >= 0.5 ? 1 : 0)) : 0); c.beginPath(); c.ellipse(G.rcx, G.rcy, G.rx, G.ry, 0, a0, a1); c.stroke(); } }
          else { c.strokeStyle = pa(0.7); c.lineWidth = 1; c.setLineDash([3, 3]); for (k = -1; k <= 1; k += 2) { c.beginPath(); c.ellipse(G.rcx, G.rcy, G.rx + k * 3.5, G.ry + k * 3.5, 0, a0, a1); c.stroke(); } c.setLineDash([]); }
        }
        // 벽에 분필로 쓴 다음 묶음의 이름 (두 줄, 화면 높이의 40%)
        px = 0.2 * H; c.font = FS(px, 'p'); w = Math.max(c.measureText(WALL[0]).width, c.measureText(WALL[1]).width); if (w > (G.wide ? 0.42 : 0.9) * W) px *= (G.wide ? 0.42 : 0.9) * W / w;
        x = G.wide ? G.cxw - 0.23 * W : G.cxw; y = G.wide ? b.cy : b.y0 + b.h * 0.75;
        chalk(c, WALL[0], x, y - (G.wide ? 0.1 * H : b.h * 0.125), px, 1, 'center', 21); chalk(c, WALL[1], x, y + (G.wide ? 0.1 * H : b.h * 0.125), px, 1, 'center', 22);
        c.restore();
      }
      // 제7야의 건판 모서리 줄 → 눈금환의 잔눈금 → 제8야 기록판의 눈금선
      c.lineWidth = 1;
      for (i = 0; i < NT; i++) {
        e1 = sseg(q, 0.02 + 0.1 * i / NT, 0.15 + 0.1 * i / NT); e2 = PN ? sseg(p, 0.74 + 0.08 * i / NT, 0.85 + 0.08 * i / NT) : 0;
        A = N7.tick(i, b7); th = G.rot + (i + 0.5) / NT * TAU; ex = Math.cos(th); ey = Math.sin(th);
        x0 = lerp(A[0], G.rcx + (G.rx + 9) * ex, e1); y0 = lerp(A[1], G.rcy + (G.ry + 9) * ey, e1); x1 = lerp(A[2], G.rcx + (G.rx + 16) * ex, e1); y1 = lerp(A[3], G.rcy + (G.ry + 16) * ey, e1);
        if (e2 > 0) { Cn = PN[Math.floor(i * PN.length / NT)]; x0 = lerp(x0, Cn[0], e2); y0 = lerp(y0, Cn[1], e2); x1 = lerp(x1, Cn[2], e2); y1 = lerp(y1, Cn[3], e2); }
        if ((x0 < -20 && x1 < -20) || (x0 > W + 20 && x1 > W + 20)) continue;
        c.strokeStyle = pa(lerp(lerp(0.7, 0.55, e1), 0.4, e2)); ln(c, x0, y0, x1, y1);
      }
    },
    lab: function (p, S) {
      var b = E.vb, G = S.G, q, W = E.W; if (!G) return; q = G.q;
      if (finalPlate(p)) { lb(S, 'conf', b.x0 + 4, b.y0 + 12, {}); lb(S, 'empty', b.x0 + 4, b.y0 + 33, {}); return; }
      if (G.rcx > G.rx * 0.6 && G.rcx < W - G.rx * 0.6 && q > 0.3 && q < 0.72) {
        lb(S, 'ring', G.rcx, G.rcy + G.ry + 26, { a: 'c' });
        if (q >= 0.5) { lb(S, 'conf', G.rcx, G.rcy - G.ry - 22, { a: 'c', s: 0.6 + 0.4 * Math.min(1.25, S.hit) }); lb(S, 'empty', G.rcx, G.rcy + G.ry + 47, { a: 'c' }); }
      }
      if (G.lx > 10 && G.lx < W - 120 && q >= 0.38 && q < 0.64) lb(S, 'lamp', G.lx + 14, G.ly, {});
    },
    alt: function (p) {
      return '전환 돔 회전. ' + (p < 0.14 ? '제7야의 맑은 유리가 걷히고 맨눈의 하늘, 오른쪽 끝에 슬릿의 날.' : p < 0.37 ? '돔이 돌며 리벳 줄이 박힌 슬릿의 날이 화면을 쓸고 지나감.' : p < 0.58 ? '돔 안벽. 적색 관측등 한 점, 방위 눈금환, 벽에 분필로 쓴 「' + WALL.join(' ') + '」.' + (p >= 0.5 ? ' 확인한 칸 ' + D.MAKING.confirmed + '/' + D.MAKING.asked + '.' : '') : p < 0.9 ? '반대쪽 날이 지나가며 다른 하늘이 열림.' : '은하수 띠가 대각선으로 가로지르는 새 하늘.');
    }
  });
})();
