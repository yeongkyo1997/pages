// ── S-10 피인트: 요약의 요약 ─────────────────────────────────────────
// 월드(거리1): 왼쪽에 피인트 수기(S-07에서 잘린 초류·후류가 모인 통), 가운데 다음 회차의 스피릿 스틸(단면에 세 층),
// 그 오른쪽 탁자에 본류 잔 네 자리. 수기에서 나온 되돌림 관이 거리1 화면의 둘레를 한 바퀴 돌아 솥 옆구리로 든다.
// p는 피인트가 되돌아간 횟수(k = 4p). 잔 i는 PL[i]에 눈금(한 칸 = 10자, 0에서 시작)까지 차고, 넷째 잔이 닿는 p 0.92가 문턱이다.
// 판별 글자 수와 남은 핵심어 수는 페이지가 DOM의 글에서 센다(1차 판은 S-07의 기본 본류 문단, 2-4차 판은 본문).
(function () {
  const FLOOR = 0.2, PW = 0.11, PH = PW * 0.86, NECK = PW * 1.25;
  const GH = 0.045, GWD = 0.022, GSP = 0.045, CW = 0.032, CT = 0.004, TBH = 0.045;   // 잔 높이·너비·간격, 받침 폭·두께, 탁자 높이
  const TY = FLOOR - TBH, GB = TY - CT, GT = GB - GH, RAILY = GT - 0.028, NOZ = GT - 0.011;
  const PD = 0.014, SGR = 0.0085, SGF = 0.0125, RCR = 0.035;                         // 관 굵기, 사이트 글라스 창·테 반지름, 관 모서리
  const PL = [0.23, 0.34, 0.69, 0.92], FILL = 0.07, PLACE = 0.03;                      // 잔이 눈금에 닿는 p, 따르는 동안, 놓이는 동안
  const H0 = 0.1, LIGHT = 0.15, LIQ = 0.72;                                            // 한 회차의 무거운 몫 h, 가벼운 층, 솥 액면(설명용)
  const KW = D.copy.KEYWORDS, NM = ['1차', '2차', '3차', '4차'];
  const C28 = isFilled(28) ? CELL(28).v : null;
  const VT = ['', '', '', ''], VN = [0, 0, 0, 0], VK = [0, 0, 0, 0];
  let TC = 25, TK = GH * 0.92 / 25;                                                    // 잔의 눈금 수와 한 칸(월드)
  const kwOf = (t) => KW.filter((w) => t.includes(w)).length;
  // 무거운 층 m(k) = r × m(k − 1) + h: 되돌림마다 [j − 0.25, j]에 다시 짜인다(설명용)
  const mOf = (k4, r) => { let m = H0; for (let j = 1; j <= 4; j++) m = lerp(m, r * m + H0, smr(j - 0.25, j, k4)); return m; };
  const bump = (k4) => { let b = 0; for (let j = 1; j <= 4; j++) { const t = (k4 - (j - 0.12)) / 0.12; b = Math.max(b, Math.exp(-t * t)); } return b; };
  const placed = (i, p) => smr(PL[i] - FILL - PLACE, PL[i] - FILL, p);
  const level = (i, p) => VN[i] / 10 * TK * inv(PL[i] - FILL, PL[i], p);

  // ── 자리(화면비마다 한 번): 거리1 화면의 둘레를 도는 관 ──
  function roundPath(pts, r) {
    const out = [pts[0]];
    for (let i = 1; i < pts.length - 1; i++) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i], [cx, cy] = pts[i + 1];
      const l1 = Math.hypot(bx - ax, by - ay), l2 = Math.hypot(cx - bx, cy - by), rr = Math.min(r, l1 / 2, l2 / 2);
      const s0 = [bx - (bx - ax) / l1 * rr, by - (by - ay) / l1 * rr], s1 = [bx + (cx - bx) / l2 * rr, by + (cy - by) / l2 * rr];
      for (let j = 0; j <= 8; j++) { const t = j / 8, a = (1 - t) * (1 - t), b = 2 * (1 - t) * t, c = t * t; out.push([a * s0[0] + b * bx + c * s1[0], a * s0[1] + b * by + c * s1[1]]); }
    }
    out.push(pts[pts.length - 1]);
    const cum = [0]; for (let i = 1; i < out.length; i++) cum.push(cum[i - 1] + Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]));
    return { pts: out, cum, len: cum[cum.length - 1] };
  }
  function along(P, u) {
    u = clamp(u, 0, P.len); let lo = 0, hi = P.cum.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (P.cum[m] <= u) lo = m; else hi = m; }
    const a = P.pts[lo], b = P.pts[hi], sl = (P.cum[hi] - P.cum[lo]) || 1, t = (u - P.cum[lo]) / sl;
    return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, tx: (b[0] - a[0]) / sl, ty: (b[1] - a[1]) / sl };
  }
  let LC = { key: '' };
  function lay(sc) {
    const live = !E.stillWH, VW = live ? E.W : E.stillWH[0], VH = live ? ((sc && sc.hs) || E.H) : E.stillWH[1], res = live ? botRes(sc) : 0;
    const lwH = (sc && sc.st && sc.st.lw && sc.st.lw.h) || 160, key = VW + 'x' + VH + 'x' + res + 'x' + lwH; if (LC.key === key) return LC;
    const S = Math.min(VW, VH), port = VW < VH * 0.9, vw = VW / S, vh = VH / S, vhu = (VH - res) / S;
    const PX = port ? -0.02 : -0.1, GX = [0, 1, 2, 3].map((i) => PX + 0.09 + GSP * i);
    // 거리1 화면(p 0): 바닥이 쓸 수 있는 높이의 78%(세로 화면 80%)에 서고, 관은 그 화면 둘레를 돈다
    const xc = port ? -0.05 : -0.19, yTop = FLOOR - (port ? 0.8 : 0.78) * vhu, yc = yTop + vh / 2, mg = 0.045;
    const xL = xc - vw / 2 + mg, xR = xc + vw / 2 - mg, yT = yTop + mg, yB = yTop + vhu - mg - 0.005;
    const R = port ? { cx: -0.27, by: -0.3, w: 0.15, h: 0.24 } : { cx: Math.max(-0.46, xL + 0.2), by: FLOOR, w: 0.15, h: 0.24 };
    const RX = PX - PW / 2 - 0.035, yIn = FLOOR - 0.035, yo = R.by - 0.03, x0 = R.cx - R.w / 2;
    const P = roundPath([[x0, yo], [xL, yo], [xL, yT], [xR, yT], [xR, yB], [RX, yB], [RX, yIn], [PX - PW * 0.44, yIn]], RCR);
    const SG = { x: RX, y: Math.min(FLOOR + 0.075, (FLOOR + yB) / 2) };
    const uAt = (x, y) => { let u = 0, bd = 1e9; for (let i = 1; i < P.pts.length; i++) { const a = P.pts[i - 1], b = P.pts[i], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1e-12, t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / l2), d = Math.hypot(a[0] + dx * t - x, a[1] + dy * t - y); if (d < bd) { bd = d; u = P.cum[i - 1] + t * Math.sqrt(l2); } } return u; };
    const VX = (x0 + xL) / 2, WY = port ? Math.min(yB - 0.12, Math.max(yT + 0.3, R.by - R.h + (lwH / 2 + 14) / S)) : yT + 0.17, WX = port ? xR : xL;
    LC = { key, live, VW, VH, S, res, port, vw, vhu, PX, GX, R, xc, yc, xL, xR, yT, yB, RX, yIn, yo, P, SG, VX, WY, uV: uAt(VX, yo), uW: uAt(WX, WY), uSG: uAt(SG.x, SG.y), T0: GX[0] - 0.028, T1: GX[3] + 0.03 };
    return LC;
  }

  // ── 카메라: 장면 표의 거리(1 → 2 → 4 → 3 → 2)를 자리에서 다시 잰다 ──
  function cam10(sc, p) {
    const L = lay(sc), { VW, VH, S, res, port, live } = L, st = sc.st || {}, dim = (l, k, d) => (l && l[k]) || d;
    const A = { s: 1, x: L.xc, y: L.yc };
    // 거리2(p 0.18-0.34): 솥 단면과 잔 1·2. 넓은 화면은 한 줄 띠 오른쪽에, 세로 화면은 아래쪽에(띠가 위를 지난다)
    const bx0 = L.RX - 0.014, bx1 = L.GX[1] + CW / 2 + 0.012, by0 = -0.005, by1 = FLOOR + 0.012, bw = bx1 - bx0, bh = by1 - by0;
    let sB = Math.min(4, (VW - 24) / (bw * S), (VH - res - 24) / (bh * S)), left = null;
    const bandR = live && !port ? (st.bandR || 0.03 * VW + Math.min(476, 0.46 * VW)) : 0;
    if (bandR) { const s2 = Math.min(sB, (VW - bandR - 28) / (bw * S)); if (s2 >= 3) { sB = s2; left = bandR + 16; } }
    let kB = sB * S; if (left == null) left = (VW - bw * kB) / 2;
    let top = (VH - res - bh * kB) / 2; if (live && port) top = Math.max(top, VH - res - 12 - bh * kB);
    const B = { s: sB, x: bx0 + (VW / 2 - left) / kB, y: by0 + (VH / 2 - top) / kB };
    // 거리4(p 0.44-0.56): 되돌림 관의 사이트 글라스
    const kM = 40 * S, cyM = live && port ? Math.min((VH - res) / 2, 0.42 * VH) : (VH - res) / 2;
    const M = { s: 40, x: L.SG.x, y: L.SG.y + (VH / 2 - cyM) / kM };
    // 거리3(p 0.64-0.78): 잔 셋(잔 밑 라벨까지)
    const glH = dim(st.gl && st.gl[0], 'h', 46) + 10, cx0 = L.PX + 0.012, cx1 = L.GX[2] + CW / 2 + 0.01, cy0 = GT - 0.004, cy1 = FLOOR + 0.004;
    const sC = Math.min(12, (VW - 24) / ((cx1 - cx0) * S), (VH - res - 30) / ((cy1 - cy0) * S)), kC = sC * S;
    const over = (k) => Math.max(0, dim(st.gl && st.gl[0], 'h', 46) + 14 + dim(st.leg, 'h', 30) - (TBH + 0.002) * k);
    const topC = live && port ? Math.max(12, VH - res - 14 - over(kC) - (cy1 - cy0) * kC) : Math.max(12, (VH - res - (cy1 - cy0) * kC) / 2);
    const C = { s: sC, x: (cx0 + cx1) / 2, y: cy0 + (VH / 2 - topC) / kC };
    // 거리2(p 0.86-1): 잔 넷과 라벨. 넓은 화면은 주 수치(오른쪽 위)를 비킨다
    const lgH = dim(st.leg, 'h', 30) + 8, fx0 = L.PX + 0.012, fx1 = L.GX[3] + CW / 2 + 0.012, fy0 = RAILY - 0.008, fy1 = FLOOR + 0.004;
    const sF = Math.min(4, (VW - 24) / ((fx1 - fx0) * S), (VH - res - 30) / ((fy1 - fy0) * S)), kF = sF * S;
    const fw = (fx1 - fx0) * kF, fh = (fy1 - fy0) * kF;
    let fl = (VW - fw) / 2, ft = live && port ? Math.max(12, VH - res - 14 - over(kF) - fh) : (VH - res - fh) / 2;
    const gv = live && sc.gnBox ? sc.gnBox.find((b) => b.el.classList.contains('gv')) : null;
    if (gv && fl + fw > gv.x - 16 && ft < gv.y + gv.h + 12) {
      if (gv.x - 16 - fw >= 12) fl = Math.max(12, (gv.x - 16 - fw) / 2 + 6);
      else ft = Math.min(VH - res - fh - 8, gv.y + gv.h + 12);
    }
    const Fv = { s: sF, x: fx0 + (VW / 2 - fl) / kF, y: fy0 + (VH / 2 - ft) / kF };
    const keys = [[0, A], [0.08, { s: 1, x: A.x + 0.012, y: A.y }], [0.18, B], [0.34, { s: sB, x: B.x + 0.008, y: B.y }], [0.44, M], [0.56, { s: 40, x: M.x, y: M.y - 0.0006 }],
      [0.64, C], [0.78, { s: sC, x: C.x + 0.002, y: C.y }], [0.86, Fv], [1, Fv]];
    return camAt(keys.map(([q, v]) => [q, distOf(v.s), v.x, v.y]), p);
  }

  // ── 그림: 원경 ──
  function wall(g, L, p) {
    const c = g.c, x0 = g.x0, x1 = g.x1, y0 = g.y0, yw = Math.min(g.y1, FLOOR);
    rect(g, x0, y0, x1 - x0, g.y1 - y0, mix('ink', 'soot', 0.58));
    if (yw > y0) {
      const bh = 0.028, bw = 0.064, r0 = Math.floor(y0 / bh), r1 = Math.ceil(yw / bh);
      if (r1 - r0 < 90 && (x1 - x0) / bw < 140) {
        for (let r = r0; r < r1; r++) {
          const off = (r & 1) ? bw / 2 : 0, j0 = Math.floor((x0 - off) / bw), j1 = Math.ceil((x1 - off) / bw);
          for (let j = j0; j <= j1; j++) { const h = hash2(j * 7 + 3, r * 13 + 5); if (h > 0.62) rect(g, j * bw + off, r * bh, bw, Math.min(bh, FLOOR - r * bh), h > 0.86 ? rgba('cu', 0.07) : rgba('paper', 0.025)); }
        }
        c.strokeStyle = rgba('soot', 0.6); lw(g, 1); c.beginPath();
        for (let r = r0; r <= r1; r++) {
          const y = r * bh; if (y > FLOOR) break; c.moveTo(x0, y); c.lineTo(x1, y);
          const off = (r & 1) ? bw / 2 : 0, j0 = Math.floor((x0 - off) / bw), j1 = Math.ceil((x1 - off) / bw);
          for (let j = j0; j <= j1; j++) { const x = j * bw + off; c.moveTo(x, y); c.lineTo(x, Math.min(y + bh, FLOOR)); }
        }
        c.stroke();
      }
    }
    // 높은 창(새벽빛)
    const wx = L.port ? L.xc + 0.08 : L.xc + 0.2, wy0 = L.yT + (L.port ? 0.12 : 0.07), ww = L.port ? 0.17 : 0.13, wh = L.port ? 0.36 : 0.25;
    if (inView(g, wx, wy0, wx + ww, wy0 + wh)) {
      c.fillStyle = rgba('paper', 0.06); c.beginPath(); c.moveTo(wx, wy0 + wh); c.lineTo(wx, wy0 + ww / 2); c.arc(wx + ww / 2, wy0 + ww / 2, ww / 2, Math.PI, 0); c.lineTo(wx + ww, wy0 + wh); c.closePath(); c.fill();
      c.strokeStyle = rgba('paper', 0.14); lw(g, 1.5); c.stroke();
      c.beginPath(); c.moveTo(wx + ww / 2, wy0); c.lineTo(wx + ww / 2, wy0 + wh); for (let i = 1; i < 4; i++) { c.moveTo(wx, wy0 + ww / 2 + (wh - ww / 2) * i / 4); c.lineTo(wx + ww, wy0 + ww / 2 + (wh - ww / 2) * i / 4); } c.stroke();
    }
    // 벽의 증기관과 받침쇠, 넓은 화면은 오른쪽 어둠 속의 워시 스틸
    const sy = L.yT + 0.16; if (inView(g, x0, sy - 0.01, x1, sy + 0.01)) { line(g, x0, sy, x1, sy, mix('ink', 'cu', 0.25), 5); c.fillStyle = mix('ink', 'soot', 0.2); for (let x = Math.ceil(x0 / 0.22) * 0.22; x < x1; x += 0.22) c.fillRect(x - 0.004, sy - 0.006, 0.008, 0.02); }
    const sa = 0.22 * (1 - smr(1.4, 2.6, g.s)); if (!L.port && sa > 0.01) { c.save(); c.globalAlpha = sa; still(g, L.xR - 0.2, FLOOR, 0.3, { neck: 0.3, dark: 0.9, rim: false }); c.restore(); }
    // 수기 뒤의 불빛(처음 밝은 곳)
    const R = L.R, gl = c.createRadialGradient(R.cx, R.by - R.h * 0.5, 0, R.cx, R.by - R.h * 0.5, R.h * 1.3);
    gl.addColorStop(0, rgba('brass', 0.13)); gl.addColorStop(1, rgba('brass', 0)); c.fillStyle = gl; c.fillRect(R.cx - R.h * 1.3, R.by - R.h * 1.8, R.h * 2.6, R.h * 2.6);
    // 바닥
    if (g.y1 > FLOOR) {
      rect(g, x0, FLOOR, x1 - x0, g.y1 - FLOOR + 0.01, mix('ink', 'soot', 0.3));
      c.strokeStyle = rgba('soot', 0.5); lw(g, 1); c.beginPath(); for (let y = FLOOR + 0.04; y < g.y1; y += 0.05) { c.moveTo(x0, y); c.lineTo(x1, y); } c.stroke();
      line(g, x0, FLOOR, x1, FLOOR, rgba('cu', 0.35), 1);
    }
  }

  // ── 그림: 중경 ──
  function mezz(g, L) {
    const R = L.R, x0 = L.xL - 0.02, x1 = R.cx + R.w / 2 + 0.06, y = R.by;
    rect(g, x0, y, x1 - x0, 0.012, mix('ink', 'soot', 0.15));
    line(g, x0, y, x1, y, rgba('cu', 0.4), 1);
    const c = g.c; c.strokeStyle = rgba('paper', 0.12); lw(g, 1.2); c.beginPath();
    for (let x = x0 + 0.01; x < x1; x += 0.05) { c.moveTo(x, y + 0.012); c.lineTo(x + 0.025, y + 0.045); c.moveTo(x + 0.05, y + 0.012); c.lineTo(x + 0.025, y + 0.045); }
    c.stroke();
  }
  function table(g, L) {
    const c = g.c, x0 = L.T0, x1 = L.T1, lg = mix('ink', 'brass', 0.2);
    rect(g, x0 + 0.006, TY, 0.006, TBH, lg); rect(g, x1 - 0.012, TY, 0.006, TBH, lg);
    rect(g, x0 + 0.006, TY + TBH * 0.62, x1 - x0 - 0.012, 0.003, mix('ink', 'brass', 0.14));
    const tg = c.createLinearGradient(0, TY - 0.002, 0, TY + 0.006); tg.addColorStop(0, mix('brass', 'ink', 0.5)); tg.addColorStop(1, mix('brass', 'soot', 0.78));
    c.fillStyle = tg; c.fillRect(x0, TY - 0.002, x1 - x0, 0.008);
    line(g, x0, TY - 0.002, x1, TY - 0.002, rgba('paper', 0.22), 1);
  }
  // 라인 암에서 이어진 본류 관과 잔마다의 꼭지(따르는 동안 열린다)
  function rail(g, L, p) {
    const c = g.c, x0 = L.GX[0] - 0.035, x1 = L.GX[3] + 0.016, th = 0.006;
    const br = c.createLinearGradient(0, RAILY - th / 2, 0, RAILY + th / 2); br.addColorStop(0, mix('brass', 'paper', 0.25)); br.addColorStop(0.45, mix('brass', 'cu', 0.45)); br.addColorStop(1, mix('cu', 'soot', 0.55));
    c.fillStyle = br; c.fillRect(x0, RAILY - th / 2, x1 - x0, th);
    rect(g, x1 - 0.002, RAILY - th * 0.75, 0.004, th * 1.5, mix('brass', 'soot', 0.4));
    for (let i = 0; i < 4; i++) {
      const x = L.GX[i], a = PL[i] - FILL, b = PL[i], open = smr(a - 0.012, a, p) * (1 - smr(b - 0.006, b + 0.004, p));
      rect(g, x - 0.0018, RAILY, 0.0036, NOZ - RAILY, mix('brass', 'cu', 0.5));
      rect(g, x - 0.0026, NOZ - 0.002, 0.0052, 0.002, mix('brass', 'soot', 0.35));
      // 손잡이: 닫힘은 가로, 열림은 아래로 기운다
      const an = -0.15 + open * 1.1, hx = x + 0.0035, hy = RAILY - th / 2 - 0.0015;
      c.strokeStyle = mix('soot', 'paper', 0.3); c.lineWidth = 0.0016; c.lineCap = 'round'; c.beginPath(); c.moveTo(hx, hy); c.lineTo(hx + Math.cos(an) * 0.009, hy + Math.sin(an) * 0.009); c.stroke(); c.lineCap = 'butt';
      if (open > 0.02) {
        const top = NOZ, bot = GB - level(i, p) - 0.0005;
        if (bot > top) stream(g, x, top, x, bot, Math.max(0.0012, pw(g, 1.4)) * (0.4 + 0.6 * open), rgba('brass', 0.82));
      }
    }
  }
  function pot(g, L, k4, r) {
    const c = g.c, cx = L.PX, by = FLOOR, w = PW, h = PH;
    still(g, cx, by, w, { neck: NECK, dark: 0.08, arm: [L.GX[0] - 0.035, RAILY] });
    // 단면(앞쪽 벽을 걷어 낸 자리): 안벽과 세 층(가벼운 것, 본류, 무거운 것)
    const iby = by - w * 0.03, ih = h * 0.93, iw = w * 0.92;
    c.save(); c.beginPath(); potPath(c, cx, iby, iw, ih); c.clip();
    c.fillStyle = mix('soot', 'cu', 0.14); c.fillRect(cx - w, iby - ih - 0.01, 2 * w, ih + 0.02);
    const m = mOf(k4, r), col = ih * LIQ, ys = iby - col, yl = ys + col * LIGHT, yh = iby - col * m;
    const tilt = -g.vel * 0.105, amp = 0.0022 * bump(k4), ph = k4 * 9;
    const edge = (y0, a, f) => { const out = []; for (let j = 0; j <= 28; j++) { const x = cx - w * 0.55 + w * 1.1 * j / 28; out.push([x, y0 + tilt * (x - cx) + a * Math.sin(j * 0.9 + f)]); } return out; };
    const E1 = edge(ys, amp * 0.6, ph), E2 = edge(yl, amp, ph + 1.7), E3 = edge(yh, amp * 1.3, ph + 3.1), E4 = edge(iby + 0.01, 0, 0);
    const bandF = (top, bot, fill) => { c.beginPath(); top.forEach(([x, y], j) => j ? c.lineTo(x, y) : c.moveTo(x, y)); for (let j = bot.length - 1; j >= 0; j--) c.lineTo(bot[j][0], bot[j][1]); c.closePath(); c.fillStyle = fill; c.fill(); };
    bandF(E1, E2, mix('paper', 'brass', 0.35, 0.78));
    bandF(E2, E3, mix('brass', 'cu', 0.12, 0.92));
    bandF(E3, E4, mix('cu', 'soot', 0.5, 0.96));
    // 무거운 층의 기름 알갱이, 가벼운 층의 거품
    const rr = rng(1001); c.fillStyle = rgba('soot', 0.45);
    for (let i = 0; i < 70; i++) { const x = cx - w * 0.45 + rr() * w * 0.9, y = yh + (iby - yh) * rr(), s = 0.0006 + rr() * 0.001; c.fillRect(x, y, s, s); }
    c.fillStyle = rgba('paper', 0.35);
    for (let i = 0; i < 24; i++) { const x = cx - w * 0.4 + rr() * w * 0.8, y = ys + (yl - ys) * rr(); c.beginPath(); c.arc(x, y, 0.0004 + rr() * 0.0007, 0, TAU); c.fill(); }
    c.strokeStyle = rgba('paper', 0.5); lw(g, 1); for (const E of [E1, E2, E3]) { c.beginPath(); E.forEach(([x, y], j) => j ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); }
    // 층 이름(그린 글자, 수치 아님)
    // 화면에 보이는 안쪽 폭의 가운데에 두고, 좁으면 글자를 줄인다(솥 벽의 곡선은 potPath의 오른쪽 베지어)
    const halfAt = (fy) => { let bx = 0, bd = 9; for (let j = 0; j <= 24; j++) { const t = j / 24, u = 1 - t, X = u * u * u * 0.42 + 3 * u * u * t * 1.08 + 3 * u * t * t * 1.05 + t * t * t * 0.55, Y = u * u * u * 0.86 + 3 * u * u * t * 0.62 + 3 * u * t * t * 0.05; if (Math.abs(Y - fy) < bd) { bd = Math.abs(Y - fy); bx = X; } } return bx * iw / 2; };
    const nm = [['가벼운 것', ys, yl, 'ink'], ['본류', yl, yh, 'ink'], ['무거운 것', yh, iby, 'paper']], pad = 6 / g.k;
    if (w * g.k >= 120) for (const [t, a, b, k] of nm) {
      const ym = (a + b) / 2, hx = halfAt((iby - ym) / ih), xr = cx + hx - pad, xl = Math.max(cx - hx + pad, g.x0 + pad), av = xr - xl;
      c.font = `700 100px ${F.mono}`; const ratio = c.measureText(t).width / 100;
      const hw = Math.min(clamp((b - a) * 0.55, 10 / g.k, 14 / g.k), av / ratio);
      if (av > 0 && hw * g.k >= 9) wtext(g, t, (xl + xr) / 2, ym, hw, F.mono, rgba(k, 0.88), 'center', 'middle', '700');
    }
    c.restore();
    c.beginPath(); potPath(c, cx, iby, iw, ih); c.strokeStyle = mix('cu', 'paper', 0.28); lw(g, 1.6); c.stroke();
  }
  function coaster(g, L, i, p, sc) {
    const c = g.c, x = L.GX[i], x0 = x - CW / 2;
    const wg = c.createLinearGradient(0, GB, 0, TY); wg.addColorStop(0, mix('brass', 'ink', 0.35)); wg.addColorStop(1, mix('brass', 'soot', 0.7));
    c.fillStyle = wg; c.beginPath(); c.moveTo(x0 + 0.002, GB); c.lineTo(x0 + CW - 0.002, GB); c.quadraticCurveTo(x0 + CW, GB, x0 + CW, GB + 0.002); c.lineTo(x0 + CW, TY - 0.002); c.lineTo(x0, TY - 0.002); c.lineTo(x0, GB + 0.002); c.quadraticCurveTo(x0, GB, x0 + 0.002, GB); c.fill();
    // 못 자리 열(핵심어 열 개), 남은 수만큼 놋쇠 못. 넷째 잔은 문턱의 스프링으로 박힌다
    const n = KW.length, conf = i === 3 ? g.th('fourth') : smr(PL[i] - 0.004, PL[i] + 0.012, p), yN = GB + (TY - 0.002 - GB) * 0.55;
    for (let j = 0; j < n; j++) {
      const nx = x0 + CW * (j + 0.5) / n;
      circ(g, nx, yN, 0.00055, rgba('soot', 0.7));
      if (j < VK[i] && conf > 0) {
        const d = (1 - Math.min(1, conf)) * 0.004 + (conf > 1 ? (conf - 1) * -0.006 : 0), a = Math.min(1, conf * 1.4);
        c.globalAlpha = a; circ(g, nx, yN - d, 0.0009, mix('brass', 'paper', 0.2)); circ(g, nx - 0.0003, yN - d - 0.0003, 0.0003, rgba('paper', 0.8)); c.globalAlpha = 1;
      }
    }
  }
  function glassAt(g, L, i, p) {
    const c = g.c, x = L.GX[i], pl = placed(i, p); if (pl <= 0.002) return;
    const x0 = x - GWD / 2, x1 = x + GWD / 2, lift = (1 - pl) * 0.01, lv = level(i, p);
    c.save(); c.globalAlpha = pl; c.translate(0, -lift);
    if (lv > 0) {
      const ly = GB - 0.0025 - lv, tilt = -g.vel * 0.105;
      c.fillStyle = mix('brass', 'cu', 0.12 * i, 0.68); c.beginPath(); c.moveTo(x0 + 0.0012, ly - tilt * GWD * 0.5); c.lineTo(x1 - 0.0012, ly + tilt * GWD * 0.5); c.lineTo(x1 - 0.0012, GB - 0.0025); c.lineTo(x0 + 0.0012, GB - 0.0025); c.fill();
      c.strokeStyle = rgba('paper', 0.55); lw(g, 1); c.beginPath(); c.moveTo(x0 + 0.0012, ly - tilt * GWD * 0.5 - 0.0008); c.quadraticCurveTo(x, ly + 0.0004, x1 - 0.0012, ly + tilt * GWD * 0.5 - 0.0008); c.stroke();
      afterLines(g, x0, x1, ly, GH);
    }
    // 벽과 두꺼운 바닥
    { const bg = c.createLinearGradient(0, GB - 0.0025, 0, GB); bg.addColorStop(0, rgba('paper', 0.3)); bg.addColorStop(1, rgba('paper', 0.06)); c.fillStyle = bg; c.fillRect(x0, GB - 0.0025, GWD, 0.0025); }
    c.strokeStyle = rgba('paper', 0.6); lw(g, 1.3); c.beginPath(); c.moveTo(x0 - 0.0006, GT); c.lineTo(x0, GB); c.lineTo(x1, GB); c.lineTo(x1 + 0.0006, GT); c.stroke();
    c.strokeStyle = rgba('paper', 0.2); lw(g, 2); c.beginPath(); c.moveTo(x0 + GWD * 0.2, GT + GH * 0.06); c.lineTo(x0 + GWD * 0.2, GB - GH * 0.08); c.stroke();
    // 눈금(한 칸 = 10자, 바닥 안쪽 0에서), 다섯 칸마다 길게. 1차 잔 왼쪽에 50자마다 눈금 글자
    c.strokeStyle = rgba('paper', 0.62); lw(g, 1); c.beginPath();
    for (let t = 0; t <= TC; t++) { const yy = GB - 0.0025 - t * TK, Lt = t % 5 === 0 ? GWD * 0.34 : GWD * 0.17; c.moveTo(x1, yy); c.lineTo(x1 - Lt, yy); }
    c.stroke();
    if (i === 0) for (let t = 0; t <= TC; t += 5) wtext(g, String(t * 10), x0 - 0.0016, GB - 0.0025 - t * TK, Math.min(0.0024, 11 / g.k), F.mono, rgba('paper', 0.7), 'right', 'middle');
    c.restore();
    // 확정: 액면에 놋쇠 집게가 물린다(넷째 잔은 문턱의 스프링)
    const conf = i === 3 ? g.th('fourth') : smr(PL[i] - 0.004, PL[i] + 0.012, p);
    if (conf > 0.01 && lv > 0) {
      const y = GB - 0.0025 - VN[i] / 10 * TK, s = Math.max(0.3, conf);
      c.save(); c.globalAlpha = Math.min(1, conf * 1.5); c.translate(x1, y); c.scale(s, s);
      c.fillStyle = mix('brass', 'paper', 0.15); c.beginPath(); c.moveTo(0.0004, -0.0011); c.lineTo(0.0042, -0.0016); c.lineTo(0.0042, 0.0016); c.lineTo(0.0004, 0.0011); c.closePath(); c.fill();
      c.restore();
    }
  }
  function receiver(g, L, k4, r) {
    const c = g.c, R = L.R, x0 = R.cx - R.w / 2, x1 = R.cx + R.w / 2, yb = R.by, yt = R.by - R.h, b0 = yt + 0.032, b1 = yb - 0.02;
    // 매단 등과 빛 원뿔
    const lmY = yt - 0.2, lx = R.cx + 0.01;
    line(g, lx, L.yT + PD, lx, lmY - 0.02, rgba('soot', 0.9), 1.5);
    const cone = c.createLinearGradient(0, lmY, 0, yb); cone.addColorStop(0, rgba('brass', 0.16)); cone.addColorStop(1, rgba('brass', 0.02));
    c.fillStyle = cone; c.beginPath(); c.moveTo(lx - 0.02, lmY); c.lineTo(lx + 0.02, lmY); c.lineTo(lx + R.w * 0.95, yb); c.lineTo(lx - R.w * 0.95, yb); c.closePath(); c.fill();
    c.fillStyle = mix('cu', 'soot', 0.45); c.beginPath(); c.moveTo(lx - 0.006, lmY - 0.022); c.lineTo(lx + 0.006, lmY - 0.022); c.lineTo(lx + 0.024, lmY); c.lineTo(lx - 0.024, lmY); c.closePath(); c.fill();
    circ(g, lx, lmY + 0.002, 0.006, rgba('paper', 0.9));
    // 들어오는 관 둘(S-07의 초류와 후류)
    const inl = [[x0 - 0.09, yt - 0.13, R.cx - 0.03, '초류'], [x0 - 0.05, yt - 0.17, R.cx + 0.02, '후류']];
    for (const [ax, ay, bx, t] of inl) {
      c.strokeStyle = mix('cu', 'soot', 0.4); c.lineWidth = 0.006; c.beginPath(); c.moveTo(ax, ay); c.quadraticCurveTo(bx, ay, bx, yt + 0.006); c.stroke();
      rect(g, ax - 0.004, ay - 0.007, 0.008, 0.014, mix('soot', 'paper', 0.2));
      wtext(g, t, ax + 0.01, ay - 0.008, Math.min(0.011, 13 / g.k), F.mono, rgba('paper', 0.75), 'left', 'alphabetic');
    }
    rect(g, x0 + 0.014, b1, 0.012, yb - b1, mix('ink', 'soot', 0.2)); rect(g, x1 - 0.026, b1, 0.012, yb - b1, mix('ink', 'soot', 0.2));
    c.fillStyle = cuGrad(g, x0, x1, 0.22); c.beginPath(); c.moveTo(x0, b1); c.lineTo(x0, b0); c.quadraticCurveTo(x0, yt, R.cx, yt); c.quadraticCurveTo(x1, yt, x1, b0); c.lineTo(x1, b1); c.quadraticCurveTo(R.cx, b1 + 0.014, x0, b1); c.fill();
    c.strokeStyle = rgba('cu', 0.55); lw(g, 1); c.stroke();
    for (const f of [0.14, 0.5, 0.86]) { const y = b0 + (b1 - b0) * f; rect(g, x0 - 0.002, y - 0.003, R.w + 0.004, 0.006, mix('soot', 'paper', 0.12)); }
    // 액면 유리관: 되돌릴 때마다 내려갔다가 다음 회차의 피인트로 다시 찬다. 위에 퓨젤 기름이 뜬다
    const gx = x1 - 0.03, g0 = b0 + 0.014, g1 = b1 - 0.012, lev = clamp(0.56 + 0.17 * r * Math.cos(TAU * k4), 0.08, 0.95), ly = g1 - (g1 - g0) * lev;
    rect(g, gx - 0.006, g0, 0.012, g1 - g0, rgba('soot', 0.75));
    rect(g, gx - 0.005, ly, 0.01, g1 - ly, mix('brass', 'paper', 0.3, 0.72));
    rect(g, gx - 0.005, ly, 0.01, 0.0035, mix('cu', 'brass', 0.45, 0.95));
    srect(g, gx - 0.006, g0, 0.012, g1 - g0, rgba('paper', 0.45), 1);
  }
  // 되돌림 관: 거리1 화면 둘레를 한 바퀴(수기 → 왼쪽 → 위 → 오른쪽 → 아래 → 솥 옆구리)
  function loopPipe(g, L, k4, r, p) {
    const c = g.c, P = L.P, pts = P.pts, jy = jit(g, 3);
    const path = (dx = 0, dy = 0) => { c.beginPath(); c.moveTo(pts[0][0] + dx, pts[0][1] + jy + dy); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0] + dx, pts[i][1] + jy + dy); };
    c.lineJoin = 'round'; c.lineCap = 'butt';
    path(); c.strokeStyle = rgba('soot', 0.9); c.lineWidth = PD + pw(g, 3); c.stroke();
    path(); c.strokeStyle = mix('cu', 'soot', 0.3); c.lineWidth = PD; c.stroke();
    path(-PD * 0.2, -PD * 0.2); c.strokeStyle = mix('cu', 'paper', 0.22, 0.5); c.lineWidth = PD * 0.22; c.stroke();
    const Lap = P.len - L.uV, on = (u) => { const q = along(P, u); return { ...q, y: q.y + jy, nx: -q.ty, ny: q.tx }; };
    // 이음 테(0.3마다)
    c.fillStyle = mix('cu', 'soot', 0.55);
    for (let u = 0.15; u < P.len - 0.05; u += 0.3) { const q = on(u); if (!inView(g, q.x - PD, q.y - PD, q.x + PD, q.y + PD)) continue; c.save(); c.translate(q.x, q.y); c.rotate(Math.atan2(q.ty, q.tx)); c.fillRect(-0.002, -PD * 0.8, 0.004, PD * 1.6); c.restore(); }
    // 흐름: 한 회차의 피인트가 관을 한 바퀴 도는 동안 k가 1 는다(되감으면 거꾸로)
    if (g.s < 16) {
      c.strokeStyle = rgba('paper', 0.32); c.lineWidth = PD * 0.22; c.lineCap = 'round'; c.beginPath();
      for (let j = 0; j * 0.06 < P.len; j++) { const u = ((j * 0.06 + k4 * Lap) % P.len + P.len) % P.len, q = on(u), d = 0.009; if (!inView(g, q.x - d, q.y - d, q.x + d, q.y + d)) continue; c.moveTo(q.x - q.tx * d, q.y - q.ty * d); c.lineTo(q.x + q.tx * d, q.y + q.ty * d); }
      c.stroke(); c.lineCap = 'butt';
      // 피인트 한 덩이(기름진 호박빛)
      const us = L.uV + (k4 % 1) * Lap, fade = smr(0, 0.04, k4 % 1) * (1 - smr(0.96, 1, k4 % 1));
      if (fade > 0.01) for (let j = -8; j <= 8; j++) { const u = us + j * 0.008; if (u < 0 || u > P.len) continue; const q = on(u), a = fade * (1 - Math.abs(j) / 9); c.fillStyle = rgba('brass', 0.75 * a); c.beginPath(); c.arc(q.x, q.y, PD * 0.42, 0, TAU); c.fill(); }
    }
    // 시간 눈금: 관 한 바퀴 = 28번 최대 처리 시간(시간마다 한 줄, 여섯 시간마다 글자, 끝 글자는 솥 벽 앞에서 끝난다). 28번이 비면 눈금 없이 돈다
    if (C28) {
      const n = C28.maxHours;
      c.strokeStyle = rgba('paper', 0.75); lw(g, 1.2); c.beginPath();
      for (let j = 0; j <= n; j++) { const q = on(L.uV + Lap * j / n), e = (j % 6 === 0 ? 0.85 : 0.55) * PD; c.moveTo(q.x - q.nx * e, q.y - q.ny * e); c.lineTo(q.x + q.nx * e, q.y + q.ny * e); }
      c.stroke();
      const ta = 0.8 * (1 - smr(1.5, 2.3, g.s));
      if (ta > 0.02) for (let j = 0; j <= n; j += 6) { const q = on(L.uV + Lap * j / n), o = (j === 0 ? -1.6 : 1.5) * PD; wtext(g, j === n ? `${j}시간` : String(j), q.x + q.nx * o, q.y + q.ny * o, Math.min(0.016, (j === n ? 12 : 13) / g.k), F.mono, rgba('paper', ta), j === n ? 'right' : 'center', 'middle'); }
      // 대부분 1시간 안: 호박빛 고리
      const q1 = on(L.uV + Lap * C28.typicalHours / n); c.strokeStyle = rgba('brass', 0.95); lw(g, 3); c.beginPath(); c.moveTo(q1.x - q1.nx * PD * 0.7, q1.y - q1.ny * PD * 0.7); c.lineTo(q1.x + q1.nx * PD * 0.7, q1.y + q1.ny * PD * 0.7); c.stroke();
    }
    // 되돌림 밸브(손바퀴가 r만큼 돈다)
    const v = on(L.uV), wa = r * Math.PI * 1.5;
    rect(g, v.x - 0.016, v.y - 0.012, 0.032, 0.024, mix('brass', 'cu', 0.55));
    rect(g, v.x - 0.0025, v.y - 0.04, 0.005, 0.028, mix('soot', 'paper', 0.3));
    c.strokeStyle = mix('soot', 'paper', 0.35); lw(g, 2.2); c.beginPath(); c.ellipse(v.x, v.y - 0.041, 0.017, 0.0055, 0, 0, TAU); c.stroke();
    lw(g, 1.4); c.beginPath(); for (let j = 0; j < 3; j++) { const a = wa + j * Math.PI / 3; c.moveTo(v.x - Math.cos(a) * 0.017, v.y - 0.041 - Math.sin(a) * 0.0055); c.lineTo(v.x + Math.cos(a) * 0.017, v.y - 0.041 + Math.sin(a) * 0.0055); } c.stroke();
    // 계량 창(28번: 입력·출력 가격과 최대 처리 시간은 곁의 라벨)
    const wq = on(L.uW);
    rect(g, wq.x - 0.016, wq.y - 0.024, 0.032, 0.048, mix('brass', 'soot', 0.45)); rect(g, wq.x - 0.012, wq.y - 0.02, 0.024, 0.04, mix('paper', 'brass', 0.25, 0.85));
    c.strokeStyle = rgba('ink', 0.85); lw(g, 1.2); c.beginPath(); c.arc(wq.x, wq.y + 0.006, 0.009, Math.PI * 1.1, Math.PI * 1.9); c.moveTo(wq.x, wq.y + 0.006); const na = Math.PI * (1.15 + 0.7 * ((k4 % 1 + 1) % 1)); c.lineTo(wq.x + Math.cos(na) * 0.008, wq.y + 0.006 + Math.sin(na) * 0.008); c.stroke();
    // 솥 옆구리의 이음 테
    const e = pts[pts.length - 1]; rect(g, e[0] - 0.002, e[1] - PD * 0.8 + jy, 0.004, PD * 1.6, mix('cu', 'soot', 0.5));
    sightGlass(g, L, k4);
  }
  // 사이트 글라스: 구리 테와 볼트, 창 안의 피인트와 납작한 렌즈 모양의 퓨젤 기름 방울(흐름은 k에 묶여 오른다)
  const DROPS = (() => { const r = rng(1010), a = []; for (let i = 0; i < 12; i++) a.push({ ph: r(), x: (r() - 0.5) * 1.25, w: 0.14 + r() * r() * 0.5, tl: (r() - 0.5) * 0.3, sp: 0.75 + r() * 0.5 }); a[4].w = 0.62; a[4].x = -0.06; a[9].w = 0.46; a[9].x = 0.22; return a; })();
  function lens(g, cx, cy, w, h, rot) {
    const c = g.c, R = (w * w + h * h) / (2 * h), off = R - h, a = Math.asin(clamp(w / R, -1, 1));
    c.save(); c.translate(cx, cy); c.rotate(rot);
    const path = () => { c.beginPath(); c.arc(0, off, R, -Math.PI / 2 - a, -Math.PI / 2 + a); c.arc(0, -off, R, Math.PI / 2 - a, Math.PI / 2 + a); c.closePath(); };
    const gr = c.createLinearGradient(0, -h, 0, h); gr.addColorStop(0, mix('brass', 'paper', 0.35, 0.95)); gr.addColorStop(0.45, mix('brass', 'cu', 0.35, 0.85)); gr.addColorStop(1, mix('cu', 'soot', 0.45, 0.9));
    path(); c.fillStyle = gr; c.fill();
    c.strokeStyle = rgba('soot', 0.55); lw(g, 1.2); c.stroke();
    // 위 가장자리의 밝은 테와 기름막의 띠
    c.strokeStyle = rgba('paper', 0.8); lw(g, 1.4); c.beginPath(); c.arc(0, off, R, -Math.PI / 2 - a * 0.8, -Math.PI / 2 + a * 0.55); c.stroke();
    c.strokeStyle = rgba('cu', 0.7); lw(g, 1); c.beginPath(); c.arc(0, off + h * 0.35, R, -Math.PI / 2 - a * 0.6, -Math.PI / 2 + a * 0.6); c.stroke();
    c.fillStyle = rgba('paper', 0.85); c.beginPath(); c.ellipse(-w * 0.35, -h * 0.45, w * 0.12, h * 0.16, 0, 0, TAU); c.fill();
    c.restore();
  }
  function sightGlass(g, L, k4) {
    const c = g.c, { x, y } = L.SG;
    if (!inView(g, x - SGF, y - SGF * 1.6, x + SGF, y + SGF * 1.6)) return;
    // 구리 테(볼트 여덟)
    const fg = c.createRadialGradient(x - SGF * 0.3, y - SGF * 0.3, SGR * 0.5, x, y, SGF); fg.addColorStop(0, mix('cu', 'paper', 0.25)); fg.addColorStop(1, mix('cu', 'soot', 0.6));
    c.fillStyle = fg; c.beginPath(); c.arc(x, y, SGF, 0, TAU); c.fill();
    c.strokeStyle = rgba('soot', 0.8); lw(g, 1.5); c.stroke();
    for (let j = 0; j < 8; j++) { const a = j * TAU / 8 + 0.2, bx = x + Math.cos(a) * (SGR + SGF) / 2, by = y + Math.sin(a) * (SGR + SGF) / 2, br = (SGF - SGR) * 0.24; c.fillStyle = mix('cu', 'soot', 0.55); c.beginPath(); for (let q = 0; q < 6; q++) { const t = q * TAU / 6 + a; c.lineTo(bx + Math.cos(t) * br, by + Math.sin(t) * br); } c.closePath(); c.fill(); c.strokeStyle = rgba('soot', 0.7); lw(g, 1); c.stroke(); circ(g, bx - br * 0.25, by - br * 0.3, br * 0.3, rgba('paper', 0.3)); }
    // 창 안
    c.save(); c.beginPath(); c.arc(x, y, SGR, 0, TAU); c.clip();
    c.fillStyle = mix('brass', 'paper', 0.4, 0.55); c.fillRect(x - SGR, y - SGR, 2 * SGR, 2 * SGR);
    if (g.k * SGR > 10) {
      // 미세한 기포(흐름 방향을 보인다)
      const rb = rng(77); c.fillStyle = rgba('paper', 0.5);
      for (let i = 0; i < 40; i++) { const t = ((rb() + k4 * 2.2) % 1 + 1) % 1; c.beginPath(); c.arc(x + (rb() - 0.5) * 2 * SGR, y + (1.1 - 2.2 * t) * SGR, SGR * (0.006 + rb() * 0.012), 0, TAU); c.fill(); }
      for (const d of DROPS) {
        const t = ((d.ph + k4 * 1.5 * d.sp) % 1 + 1) % 1, w = d.w * SGR;
        lens(g, x + d.x * SGR, y + (1.3 - 2.6 * t) * SGR, w, w * 0.3, d.tl);
      }
    }
    // 유리의 그늘과 반사
    const vg = c.createRadialGradient(x, y, SGR * 0.6, x, y, SGR); vg.addColorStop(0, rgba('soot', 0)); vg.addColorStop(1, rgba('soot', 0.5)); c.fillStyle = vg; c.fillRect(x - SGR, y - SGR, 2 * SGR, 2 * SGR);
    c.restore();
    c.strokeStyle = rgba('paper', 0.3); lw(g, 2); c.beginPath(); c.arc(x, y, SGR * 0.82, Math.PI * 1.08, Math.PI * 1.42); c.stroke();
    c.strokeStyle = rgba('paper', 0.16); lw(g, 5); c.beginPath(); c.arc(x, y, SGR * 0.7, Math.PI * 1.12, Math.PI * 1.32); c.stroke();
    c.strokeStyle = rgba('soot', 0.9); lw(g, 2); c.beginPath(); c.arc(x, y, SGR, 0, TAU); c.stroke();
  }

  // ── 그림: 근경(앞 유리의 물방울과 배관 그림자, 카메라가 움직이면 1.5배로 미끄러진다) ──
  const FDROPS = (() => { const r = rng(4242), a = []; for (let i = 0; i < 9; i++) { const side = i % 3; a.push({ x: side === 0 ? r() * 0.12 : side === 1 ? 0.88 + r() * 0.1 : r(), y: side === 2 ? 0.02 + r() * 0.08 : r(), r: 3 + r() * 7 }); } return a; })();
  function frontGlass(g, sc) {
    const c = g.c, W = g.W, H = g.H, k = g.k, par = { x: g.ox - W / 2 + g.fx * k, y: g.oy - g.R.y - H / 2 + g.fy * k - g.sh };
    c.save(); g.screen(); c.translate(par.x, par.y);
    const sg = c.createLinearGradient(0, 0, W * 0.07, 0); sg.addColorStop(0, rgba('soot', 0.55)); sg.addColorStop(1, rgba('soot', 0)); c.fillStyle = sg; c.fillRect(-60, -60, W * 0.07 + 60, H + 120);
    const bg = c.createLinearGradient(0, H, 0, H * 0.9); bg.addColorStop(0, rgba('soot', 0.4)); bg.addColorStop(1, rgba('soot', 0)); c.fillStyle = bg; c.fillRect(-60, H * 0.9, W + 120, H * 0.1 + 60);
    for (const d of FDROPS) {
      const X = d.x * W, Y = d.y * H;
      c.fillStyle = rgba('paper', 0.06); c.beginPath(); c.arc(X, Y, d.r, 0, TAU); c.fill();
      c.strokeStyle = rgba('paper', 0.28); c.lineWidth = 1; c.beginPath(); c.arc(X, Y, d.r, 0.2, 1.9); c.stroke();
      c.fillStyle = rgba('paper', 0.55); c.beginPath(); c.arc(X - d.r * 0.35, Y - d.r * 0.4, Math.max(0.8, d.r * 0.18), 0, TAU); c.fill();
    }
    c.restore(); g.world();
  }

  // ── 판을 펼치는 쪽지 ──
  const hl = (t) => { let h = esc(t); for (const w of KW) h = h.split(esc(w)).join(`<mark>${esc(w)}</mark>`); return h; };
  function openV(sc, i, opener) {
    const from = i === 0 ? 'S-07의 기본 본류 문단' : `${NM[i - 1]} 판을 다시 줄인 판`;
    note(sc, `<h4>${NM[i]} 판 · ${VN[i]}자 · 남은 핵심어 ${VK[i]} / ${KW.length}</h4><p class="s10t">${hl(VT[i])}</p><p class="s10w">${from} · 밑줄은 1차 판에서 고른 핵심어</p>`, opener);
  }
  const remeasure = (l) => { if (l && l.el.isConnected) { l.w = l.el.offsetWidth; l.h = l.el.offsetHeight; } };
  const scaleOK = (s, p) => { const c = camFor(s, p).s; return c > 2.4 && c < 20; };
  function reanchor(sc, L) {
    const st = sc.st;
    st.gl.forEach((l, i) => { l.ax = L.GX[i]; l.ay = TY + 0.002; });
    st.hot.forEach((h, i) => { h.ax = L.GX[i]; h.ay = GT + GH * 0.45; });
    st.leg.ax = L.GX[0] - CW / 2; st.leg.ay = TY + 0.002;
    st.lr.ax = L.R.cx; st.lr.ay = L.R.by - L.R.h;
    st.lp.ax = L.PX - PW * 0.5; st.lp.ay = FLOOR - PH * 0.75;
    st.lf.ax = L.PX + PW * 0.1; st.lf.ay = FLOOR - PH - 0.012;
    const w = along(L.P, L.uW); st.lw.ax = w.x + (L.port ? -0.018 : 0.018); st.lw.ay = w.y; st.lw.f = L.port ? () => [-(st.lw.w || 180), -(st.lw.h || 90) / 2] : () => [0, -(st.lw.h || 90) / 2];
    st.ls.ax = L.SG.x; st.ls.ay = L.SG.y + SGF;
  }

  SC['S-10'] = {
    init(sc) {
      const st = sc.st; st.r = 0.75;
      // 판 넷: 1차는 S-07의 기본 본류 문단(이미 센 줄이라 다시 세지 않음), 2-4차는 본문. 페이지가 이 글에서 글자와 핵심어를 센다
      VT[0] = SC['S-07'] && SC['S-07'].firstPint ? SC['S-07'].firstPint() : '';
      for (let i = 1; i < 4; i++) VT[i] = D.copy.PINTS[i];
      const items = VT.map((t, i) => `<li><b>${NM[i]} 판</b> <span class="s10v" data-t="${i ? 'body' : 'body-dup'}">${esc(t)}</span></li>`).join('');
      st.list = addLab(sc, `<div class="s10vers"><p>판 넷: 1차는 S-07의 기본 본류 문단, 2-4차는 그것을 거듭 줄인 판</p><ol>${items}</ol></div>`, { cls: 'wide', vis: () => false });
      $$('.s10v', st.list.el).forEach((e, i) => { VN[i] = glen(e.textContent); VK[i] = kwOf(e.textContent); });
      TC = Math.max(25, Math.ceil(VN[0] / 10) + 2); TK = GH * 0.92 / TC;
      const mv = $('[data-pint="4"]', sc.el); if (mv) mv.textContent = String(VN[3]);
      // 잔 밑 라벨: 글자 수와 남은 핵심어(받침의 못). 넷째 잔의 글자 수는 거대한 주 수치와 같은 값이라 다시 세지 않는다
      st.gl = [0, 1, 2, 3].map((i) => {
        const l = addLab(sc, `<div class="s10gl"><span class="lab c"${i === 3 ? '' : ' data-num="counted"'}><b>${VN[i]}자</b></span><span class="lab c" data-num="counted"><b>못 ${VK[i]}</b><small>페이지가 센 값</small></span></div>`,
          { vis: (p, s) => p >= PL[i] - 0.004 && scaleOK(s, p) });
        l.f = () => [-(l.w || 60) / 2, 8]; return l;
      });
      st.hot = [0, 1, 2, 3].map((i) => addHot(sc, `${NM[i]} 판 펼치기`, { a: [0, 0], cls: 'g10', html: `<span>${NM[i]}</span>`,
        vis: (p, s) => p >= PL[i] - FILL && scaleOK(s, p), on: (ev, hh) => openV(sc, i, hh.el) }));
      st.leg = addLab(sc, rlab(`눈금 한 칸 = 10자(0에서) · 못 하나 = 남은 핵심어 하나(1차 판에서 고른 ${KW.length}개) · 페이지가 센 값`), { cls: 'wide s10lg', vis: (p, s) => p > 0.2 && scaleOK(s, p) });
      st.leg.f = () => [0, (st.gl[0].h || 46) + 14];
      st.lr = addLab(sc, '<span class="lab plate">피인트 수기<small>S-07에서 잘린 초류와 후류</small></span>', { vis: (p) => p < 0.16 });
      st.lr.f = () => [-(st.lr.w || 160) / 2, -(st.lr.h || 40) - 10];
      st.lp = addLab(sc, '<span class="lab plate">다음 회차의 스피릿 스틸<small>단면: 가벼운 것 · 본류 · 무거운 것</small></span>', { vis: (p) => p > 0.14 && p < 0.4 });
      st.lp.f = () => [-(st.lp.w || 200) - 12, -(st.lp.h || 40) / 2];
      st.lf = addLab(sc, ilab('무거운 층 m(k) = r × m(k − 1) + h<br><span class="s10f">k 0 · r 75% · h 0.10 · m 0.10</span>'), { cls: 'wide s10i', vis: (p) => p > 0.15 && p < 0.4 });
      st.lf.f = () => [12, -(st.lf.h || 40)];
      const w28 = C28 ? `${vlab(28, `${nf(C28.inUsd)} / ${nf(C28.outUsd)} USD`, { sub: '일괄 출하가 · 입력 / 출력, 100만 토큰당' })}${vlab(28, `${nf(C28.maxHours)}시간`, { sub: `관 한 바퀴 = 최대 처리 시간 · 대부분 ${nf(C28.typicalHours)}시간 안` })}`
        : ulab('일괄 출하가', CELL(28) ? CELL(28).state : '빈 병');
      st.lw = addLab(sc, `<div class="lstack">${w28}</div>`, { vis: (p) => p < 0.17 });
      st.lw.f = () => [0, -(st.lw.h || 90) / 2];
      st.ls = addLab(sc, '<span class="lab plate">사이트 글라스<small>되돌림 관 속 퓨젤 기름 방울</small></span>', { vis: (p) => p > 0.41 && p < 0.59 });
      st.ls.f = () => [-(st.ls.w || 160) / 2, 12];
      st.sl = ctlSlider(sc, { label: '되돌림 밸브 r', min: 0, max: 100, step: 5, val: 75, fmt: (v) => `${v}%`, on: (v) => { st.r = v / 100; st.fk = null; } });
      st.lk = null;
    },
    update(sc, p) {
      const st = sc.st, L = lay(sc), VH = sc.hs || E.H, key = E.W + 'x' + VH;
      if (st.bk !== key && !E.rm) { st.bk = key; const b = $('.band', sc.el); if (b) st.bandR = b.getBoundingClientRect().right; }
      if (st.lk !== L.key) { st.lk = L.key; reanchor(sc, L); }
      const top = L.port && L.live && p < 0.4;
      let ty = 8;
      for (const l of [st.lp, st.lf, st.leg]) {
        if (!top) { l.sx = null; continue; }
        const y0 = ty; l.sx = () => 8; l.sy = () => y0;
        if (l.vis(p, sc)) ty += (l.h || 40) + 6;
      }
      const k4 = 4 * p, kn = Math.min(4, Math.floor(k4 + 1e-6)), m = mOf(k4, st.r), fk = `${kn}|${Math.round(st.r * 100)}|${m.toFixed(2)}`;
      if (st.fk !== fk) { st.fk = fk; $('.s10f', st.lf.el).textContent = `k ${kn} · r ${Math.round(st.r * 100)}% · h ${H0.toFixed(2)} · m ${m.toFixed(2)}`; remeasure(st.lf); }
    },
    cam(sc, p) { return cam10(sc, p); },
    far(g, p, sc) { wall(g, lay(sc), p); },
    mid(g, p, sc) {
      const L = lay(sc), st = sc.st, k4 = 4 * p, r = st.r != null ? st.r : 0.75;
      if (L.port) mezz(g, L);
      table(g, L);
      rail(g, L, p);
      pot(g, L, k4, r);
      for (let i = 0; i < 4; i++) { coaster(g, L, i, p, sc); glassAt(g, L, i, p); }
      // 처음에는 피인트 수기와 되돌림 관만 밝다
      const dA = 0.7 * (1 - smr(0.05, 0.2, p));
      if (dA > 0.01) { const c = g.c; c.save(); g.screen(); c.fillStyle = rgba('soot', dA); c.fillRect(0, 0, g.W, g.H); c.restore(); g.world(); }
      receiver(g, L, k4, r);
      loopPipe(g, L, k4, r, p);
    },
    near(g, p, sc) { frontGlass(g, sc); },
    // 거대한 숫자 10은 첫 되돌림 뒤 엷어진다(솥 단면과 잔을 가리지 않게)
    gnXf(sc, b) { return b.el.classList.contains('gn') ? { m: 1, a: 1 - smr(0.19, 0.25, sc.pL.near), cx: 0, cy: 0 } : null; },
    cuts: [0, 0.25, 0.5, 0.75, 1],
    cutCap: (i) => ['피인트 수기와 화면 둘레를 도는 되돌림 관', '첫 되돌림: 솥 단면의 세 층과 첫 잔', '사이트 글라스의 퓨젤 기름 방울', '잔 셋: 짧아지는 판, 두꺼워지는 무거운 층', '잔 넷과 글자 수, 남은 핵심어'][i]
  };
})();
