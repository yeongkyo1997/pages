// ── S-12 물 타기: 다시 늘리면 ───────────────────────────────────────────
// 월드(거리1): 충전실. 바닥 FL. 가운데 희석 실린더, 그 위 벽 받침의 구리 물 주전자, 뒤 벽의 가는 격자선 판.
// 왼쪽 받침대에는 전환 ㄷ에서 굴러 와 고임목에 멈춘 통(마구리에 IV), 오른쪽 낮은 선반에 S-04에서 떠 둔 워시 병.
// 실린더 바닥의 기준 층은 8번 한 칸(전환 ㄷ의 토큰 한 방울이 퍼진 것)이다. p는 더해진 물의 양이고(설명용),
// 물은 같은 눈금으로 9번 높이까지 차서 p 0.72에 9번 ÷ 8번이 물기둥의 높이로 확정된다.
(function () {
  const FL = 0.42, CX = 0, CR = 0.036, GW = 0.003, YB = FL - 0.012, YM = YB - 0.132;           // 바닥, 실린더(안 반지름, 유리 두께, 안 바닥, 아가리)
  const V8 = isFilled(8) ? CELL(8).v.usd : null, V9 = isFilled(9) ? CELL(9).v.usd : null;
  const NR = V8 && V9 ? V9 / V8 : null, NV = NR || 5;                                            // 9번 ÷ 8번(빈 칸이면 다섯 칸의 점선 윤곽)
  const DH = Math.min(0.022, (YB - YM - 0.016) / (NV + 0.3)), LV = (u) => YB - u * DH;           // 눈금 한 칸 = 8번 값
  // 통: 마구리 반지름 RH, 받침대 윗면 YR, 마구리 가운데 (XK, YK). 먼 쪽은 OV만큼 비켜 RHO배 작게(비스듬히 내려다본 깊이)
  const RH = 0.031, XK = -0.098, YR = YM + 0.0645, YK = YR - 0.030, OV = [0.03, -0.1], RHO = 1.15, RB = 1.16 * RH;
  const JP = [0.046, YM - 0.052];                                                                 // 주전자 굴대
  const BENCH = { x0: 0.06, x1: 0.22, y: FL - 0.06 }, BOT = { x: 0.118, h: 0.074, r: 0.02 };      // 낮은 선반과 워시 병
  const BX0 = CX - 0.078, BX1 = CX + 0.078, BY0 = YM - 0.036, BY1 = FL - 0.03, GS = 0.0025;      // 격자선 판(가는 칸 GS)
  const CT = 0.6, BJ = 0.0035;                                                                    // 흐림 문턱 조성, 기름 방울의 B(설명용)

  // ── 모형(설명용) ──
  const wOf = (p) => inv(0.12, 0.72, p);                                     // 부은 물
  const hOf = (p, th) => 1 + (NV - 1) * wOf(p) + Math.max(0, th - 1) * 0.6;  // 물기둥 꼭대기(칸): 문턱에서 조금 넘쳤다 가라앉는다
  const mixOf = (p) => sm(inv(0.14, 0.92, p));                               // 섞인 정도
  const pourOf = (p) => smr(0.08, 0.14, p) * (1 - smr(0.7, 0.75, p));        // 주전자에서 흐르는 정도
  // 조성 c(u) = 원액 몫: 섞이기 전엔 기준 층(1) 위에 물(0), 섞일수록 경계가 넓어지며 평균 1/h로 간다
  function cAt(u, h, m) { const s = 0.07 + 0.6 * m; return lerp(1 - smr(1 - s, 1 + s, u), 1 / h, m); }
  // 흐림: 원액 몫이 문턱 아래로 내려간 정도의 smoothstep(기름이 남아 있어야 흐려진다)
  const cloudOf = (c, chill) => smr(0, 0.22, CT - c) * smr(0.03, 0.12, c) * (chill ? 0.1 : 1);
  // 기름 방울이 맺히는 빈도 J = J0 × exp(−B / Δ²), Δ = 문턱 − c
  const jOf = (c) => { const d = CT - c; return d <= 0 ? 0 : Math.exp(-BJ / (d * d)); };
  function stOf(sc, p, o = {}) {
    const st = (sc && sc.st) || {}, th = o.th != null ? o.th : 0;
    return { p, th, h: hOf(p, th), m: mixOf(p), pour: pourOf(p), fast: !!st.fast, chill: !!st.chill, ref: o.ref != null ? o.ref : 1, ph: p * 40 };
  }
  // p 0.5의 흐림 선단 높이(접사가 겨누는 자리)
  let FU = null;
  function frontU() {
    if (FU != null) return FU;
    const h = hOf(0.5, 0), m = mixOf(0.5); FU = 1;
    for (let u = 0.2; u < h; u += 0.005) if (cloudOf(cAt(u, h, m), false) >= 0.5) { FU = u; break; }
    return FU;
  }

  // ── 자리와 카메라 ──
  let LC = { key: '' };
  function lay(sc) {
    const live = !E.stillWH, VW = live ? E.W : E.stillWH[0], VH = live ? ((sc && sc.hs) || E.H) : E.stillWH[1], res = live ? botRes(sc) : 0;
    const key = VW + 'x' + VH + 'x' + res; if (LC.key === key) return LC;
    LC = { key, live, VW, VH, S: Math.min(VW, VH), res, port: VW < VH * 0.9, VHu: VH - res };
    return LC;
  }
  // 월드 상자 b를 화면의 여백 m 안에 맞춘다
  function fitBox(L, b, sMax, m) {
    const aw = Math.max(40, L.VW - m.l - m.r), ah = Math.max(40, L.VHu - m.t - m.b), bw = b[2] - b[0], bh = b[3] - b[1];
    const s = Math.max(1, Math.min(sMax, aw / (bw * L.S), ah / (bh * L.S))), k = s * L.S;
    return { s, x: (b[0] + b[2]) / 2 + (L.VW / 2 - (m.l + aw / 2)) / k, y: (b[1] + b[3]) / 2 + (L.VH / 2 - (m.t + ah / 2)) / k };
  }
  const gnBot = (sc, L) => { const b = L.live && sc && sc.gnBox ? sc.gnBox.find((x) => x.el.classList.contains('gn')) : null; return b ? b.y + b.h : 0.03 * L.VH + 0.24 * Math.min(L.VW, 1660) * 0.8; };
  const gvBot = (sc, L) => { const b = L.live && sc && sc.gnBox ? sc.gnBox.find((x) => x.el.classList.contains('gv')) : null; return b ? b.y + b.h : 0.5 * L.VH; };
  // 거리2(통과 실린더) → 거리3(물줄기가 든 자리) → 거리5(흐림의 선단) → 거리2(눈금) → 거리1(충전실)
  function camA(sc) { const L = lay(sc); return fitBox(L, [XK - 0.046, YM - 0.072, 0.088, FL + 0.008], 4, L.port ? { l: 10, r: 10, t: gnBot(sc, L) + 8, b: 10 } : { l: 24, r: Math.max(24, 0.25 * L.VW), t: 24, b: 16 }); }
  function cam12(sc, p) {
    const L = lay(sc), { VW, VH, VHu, port, live } = L, st = (sc && sc.st) || {};
    const A = camA(sc);
    const bandR = st.bandR || (0.03 * VW + Math.min(476, 0.46 * VW)), fH = (st.lf && st.lf.h) || 64;
    const B = fitBox(L, [CX - CR - 0.008, LV(2.7), CX + CR + 0.008, LV(0.35)], 12, port ? { l: 8, r: 8, t: 12 + fH + 12, b: 12 } : { l: live ? bandR + 16 : 24, r: 24, t: 24, b: 24 });
    const kM = 150 * L.S, mY = port && live ? 0.58 * VHu : VHu / 2;
    const M = { s: 150, x: CX - 0.013, y: LV(frontU()) + (VH / 2 - mY) / kM };
    const A2 = fitBox(L, [CX - CR - 0.032, YM - 0.024, CX + CR + 0.014, FL + 0.008], 4, port ? { l: 8, r: Math.round(0.44 * VW), t: Math.min(Math.round(0.5 * VHu), gvBot(sc, L) + 12), b: 12 } : { l: 24, r: Math.round(0.56 * VW), t: 24, b: 16 });
    const D = fitBox(L, [XK - 0.2, YM - 0.12, 0.25, FL + 0.03], 1.3, port ? { l: 8, r: 8, t: Math.max(gnBot(sc, L), port ? gvBot(sc, L) : 0) + 8, b: 12 } : { l: 24, r: 24, t: 24, b: 24 });
    if (sc && sc.st) sc.st.cams = { A, A2 };
    const keys = [[0, A], [0.12, A], [0.22, B], [0.34, { s: B.s, x: B.x, y: B.y - 0.004 }], [0.44, M], [0.56, { s: 150, x: M.x + 0.0005, y: M.y - 0.0004 }],
      [0.64, A2], [0.8, { s: A2.s, x: A2.x, y: A2.y - 0.001 }], [0.9, D], [1, D]];
    return camAt(keys.map(([q, v]) => [q, distOf(v.s), v.x, v.y]), p);
  }

  // ── 통(화면 픽셀): 가까운 마구리 가운데 (x, y) 반지름 r, 먼 쪽이 모이는 점 (vx, vy)와 깊이 비 rho, 굴린 각 phi(0이면 마개 구멍이 위) ──
  // 몸통은 단면 원을 먼 쪽부터 겹쳐 칠한다. 가까운 원이 먼 원의 안쪽을 덮으므로 널과 테는 테두리에 남는 만큼만 보인다.
  const NSTAVE = 22, HOOP = [1, 3, 6, 12, 15, 17], MS = 18;
  function cpt(P, t) { const s = 1 / (1 + (P.rho - 1) * t); return { cx: P.vx + (P.x - P.vx) * s, cy: P.vy + (P.y - P.vy) * s, r: P.r * s * (1 + 0.16 * (1 - (2 * t - 1) * (2 * t - 1))) }; }
  function bungOf(P) {
    const a = cpt(P, 0.5), th = P.phi - Math.PI / 2, x = a.cx + a.r * Math.cos(th), y = a.cy + a.r * Math.sin(th);
    let vis = 1;
    for (const t of [0, 0.1, 0.2, 0.3, 0.4, 0.46]) { const b = cpt(P, t); vis = Math.min(vis, clamp((Math.hypot(x - b.cx, y - b.cy) - b.r) / (0.05 * P.r) + 0.5)); }
    return { x, y, vis, nx: Math.cos(th), ny: Math.sin(th), r: a.r };
  }
  function caskDraw(c, P, o = {}) {
    if (P.r < 1) return;
    const lwp = (v) => Math.max(0.6, P.r * v);
    let q = cpt(P, 1); c.fillStyle = mix('ink', 'soot', 0.45); c.beginPath(); c.arc(q.cx, q.cy, q.r, 0, TAU); c.fill();
    for (let i = MS; i >= 1; i--) {
      const a = cpt(P, i / MS), b = cpt(P, (i - 1) / MS);
      const gr = c.createLinearGradient(a.cx, a.cy - a.r, a.cx, a.cy + a.r);
      gr.addColorStop(0, mix('cu', 'paper', 0.1)); gr.addColorStop(0.3, mix('cu', 'ink', 0.38)); gr.addColorStop(1, mix('ink', 'soot', 0.55));
      c.fillStyle = gr; c.beginPath(); c.arc(a.cx, a.cy, a.r, 0, TAU); c.fill();
      if (HOOP.includes(i)) { c.strokeStyle = mix('ink', 'soot', 0.3); c.lineWidth = lwp(0.06); c.beginPath(); c.arc(a.cx, a.cy, a.r - lwp(0.03), 0, TAU); c.stroke(); c.strokeStyle = rgba('paper', 0.14); c.lineWidth = lwp(0.008); c.beginPath(); c.arc(a.cx, a.cy, a.r - lwp(0.058), Math.PI * 1.05, Math.PI * 1.95); c.stroke(); }
      if (i === MS / 2) {   // 마개 구멍(가운데 널)
        const th = P.phi - Math.PI / 2, bx = a.cx + a.r * Math.cos(th) * 0.985, by = a.cy + a.r * Math.sin(th) * 0.985, br = a.r * 0.075;
        c.save(); c.translate(bx, by); c.rotate(th + Math.PI / 2); c.fillStyle = mix('soot', 'ink', 0.2); c.beginPath(); c.ellipse(0, 0, br, br * 0.4, 0, 0, TAU); c.fill();
        c.strokeStyle = mix('cu', 'paper', 0.25, 0.7); c.lineWidth = lwp(0.008); c.beginPath(); c.ellipse(0, 0, br * 1.25, br * 0.55, 0, Math.PI, TAU); c.stroke(); c.restore();
      }
      c.strokeStyle = rgba('soot', 0.6); c.lineWidth = lwp(0.006); c.beginPath();
      for (let j = 0; j < NSTAVE; j++) { const th = P.phi + j * TAU / NSTAVE; c.moveTo(a.cx + a.r * Math.cos(th), a.cy + a.r * Math.sin(th)); c.lineTo(b.cx + b.r * Math.cos(th), b.cy + b.r * Math.sin(th)); }
      c.stroke();
    }
    caskHeadP(c, P, o);
  }
  // 가까운 마구리: 널 끝(전), 홈, 마구리 판 다섯, 나뭇결, 못 자국, 칠한 IV
  function caskHeadP(c, P, o) {
    const { x, y, r, phi } = P, lwp = (v) => Math.max(0.6, r * v);
    const rg = c.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r);
    rg.addColorStop(0, mix('cu', 'paper', 0.18)); rg.addColorStop(0.7, mix('cu', 'ink', 0.42)); rg.addColorStop(1, mix('ink', 'soot', 0.4));
    c.fillStyle = rg; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    c.strokeStyle = mix('ink', 'soot', 0.35); c.lineWidth = lwp(0.05); c.beginPath(); c.arc(x, y, r * 0.955, 0, TAU); c.stroke();     // 전(널 끝)과 홈
    c.strokeStyle = rgba('paper', 0.18); c.lineWidth = lwp(0.01); c.beginPath(); c.arc(x, y, r * 0.99, Math.PI * 1.05, Math.PI * 1.9); c.stroke();
    c.save(); c.beginPath(); c.arc(x, y, r * 0.925, 0, TAU); c.clip();
    c.translate(x, y); c.rotate(phi);
    const hg = c.createLinearGradient(-r, -r, r, r); hg.addColorStop(0, mix('cu', 'paper', 0.08)); hg.addColorStop(1, mix('cu', 'ink', 0.5));
    c.fillStyle = hg; c.fillRect(-r, -r, 2 * r, 2 * r);
    // 판 이음과 나뭇결(판마다 결이 조금씩 다르다)
    const bw = 2 * r / 5;
    c.strokeStyle = rgba('soot', 0.75); c.lineWidth = lwp(0.012); c.beginPath(); for (let i = 1; i < 5; i++) { const bx = -r + i * bw; c.moveTo(bx, -r); c.lineTo(bx, r); } c.stroke();
    if (r > 30) {
      const rr = rng(77); c.strokeStyle = rgba('ink', 0.35); c.lineWidth = lwp(0.0035); c.beginPath();
      const ng = r > 300 ? 9 : r > 90 ? 5 : 3;
      for (let i = 0; i < 5; i++) for (let k = 0; k < ng; k++) { const gx = -r + i * bw + (k + 0.3 + rr() * 0.4) * bw / ng, wv = (rr() - 0.5) * bw * 0.12; c.moveTo(gx, -r); c.bezierCurveTo(gx + wv, -r * 0.3, gx - wv, r * 0.3, gx + wv * 0.5, r); }
      c.stroke();
      for (const [px, py] of [[-0.62, -0.5], [0.62, -0.5], [-0.62, 0.52], [0.62, 0.5]]) { c.fillStyle = rgba('soot', 0.6); c.beginPath(); c.arc(px * r, py * r, r * 0.018, 0, TAU); c.fill(); }
    }
    // 칠한 IV(전환 ㄷ의 스텐실 칠이 남은 것; 판 가운데, 통과 함께 돈다)
    if (o.iv && o.iv.a > 0.01 && o.iv.px > 3) {
      c.globalAlpha = o.iv.a; c.font = `700 ${o.iv.px.toFixed(1)}px ${F.sten}`; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillStyle = rgba('amber', 0.85); c.fillText('IV', 0, o.iv.px * 0.04); c.globalAlpha = 1;
    }
    c.restore();
    // 마구리 가장자리의 그늘(널 끝이 판보다 앞으로 나와 있다)
    const sg = c.createRadialGradient(x, y, r * 0.8, x, y, r * 0.93); sg.addColorStop(0, rgba('soot', 0)); sg.addColorStop(1, rgba('soot', 0.45));
    c.fillStyle = sg; c.beginPath(); c.arc(x, y, r * 0.93, 0, TAU); c.fill();
  }
  // 월드에 놓인 통의 자세(화면 픽셀)
  function poseW(g, wx, wy, rh, phi) { const a = g.toS(wx, wy), b = g.toS(wx + OV[0] * rh / RH, wy + OV[1] * rh / RH); return { x: a[0], y: a[1], r: rh * g.k, vx: b[0], vy: b[1], rho: RHO, phi }; }
  const stagePx = (g) => g.c.setTransform(g.d, 0, 0, g.d, g.d * g.R.x, g.d * g.R.y);
  // 거대한 숫자의 글자 크기(clamp(72px, 24vw, 400px))와 마구리 지름의 비: 전환 ㄷ에서 IV는 마구리 반지름이 화면 대각선의 0.65배일 때 제 크기다
  const ivPx = (g, r) => Math.min(Math.max(72, 0.24 * g.W), 400) * r / (0.65 * Math.hypot(g.W, g.H));

  // ── 그림: 원경(벽, 높은 창, 등) ──
  function wall(g) {
    const c = g.c, x0 = g.x0 - 0.02, x1 = g.x1 + 0.02, y0 = g.y0 - 0.02;
    const gr = c.createLinearGradient(0, -0.3, 0, FL); gr.addColorStop(0, mix('soot', 'ink', 0.55)); gr.addColorStop(1, mix('ink', 'soot', 0.3));
    c.fillStyle = gr; c.fillRect(x0, y0, x1 - x0, FL - y0);
    if (g.s < 30) {
      const r = rng(1212); for (let i = 0; i < 60; i++) { const x = -0.8 + r() * 1.6, y = -0.3 + r() * 0.7, w = 0.02 + r() * 0.08; if (inView(g, x - w, y - w, x + w, y + w)) { c.fillStyle = rgba('paper', 0.012 + r() * 0.02); c.beginPath(); c.ellipse(x, y, w, w * 0.6, r() * 3, 0, TAU); c.fill(); } }
    }
  }
  // 징두리와 바닥(실린더가 서는 자리라 중경과 같은 카메라로 그린다)
  function floor(g) {
    const c = g.c, x0 = g.x0 - 0.02, x1 = g.x1 + 0.02;
    const wy = FL - 0.15; rect(g, x0, wy, x1 - x0, FL - wy, mix('ink', 'cu', 0.12)); rect(g, x0, wy, x1 - x0, 0.004, mix('ink', 'paper', 0.12));
    if (g.k * 0.03 > 3) { c.strokeStyle = rgba('soot', 0.55); lw(g, 1); c.beginPath(); for (let x = Math.ceil(x0 / 0.03) * 0.03; x < x1; x += 0.03) { c.moveTo(x, wy + 0.004); c.lineTo(x, FL); } c.stroke(); }
    if (g.y1 > FL) {
      rect(g, x0, FL, x1 - x0, g.y1 - FL + 0.02, mix('soot', 'ink', 0.32));
      c.strokeStyle = rgba('soot', 0.7); lw(g, 1); c.beginPath(); for (let y = FL + 0.025; y < g.y1 + 0.02; y += 0.025) { c.moveTo(x0, y); c.lineTo(x1, y); } c.stroke();
      rect(g, x0, FL, x1 - x0, pw(g, 1.5), rgba('paper', 0.12));
    }
  }
  function windowLight(g) {
    const c = g.c;
    // 높은 창: 밤빛은 위에서 덮여 내리는 엷은 면
    const wx0 = -0.47, wx1 = -0.33, wy0 = 0.0, wy1 = 0.17;
    if (inView(g, wx0 - 0.05, wy0 - 0.05, wx1 + 0.05, wy1 + 0.4)) {
      rect(g, wx0 - 0.01, wy0 - 0.01, wx1 - wx0 + 0.02, wy1 - wy0 + 0.02, mix('ink', 'soot', 0.2));
      const wg = c.createLinearGradient(0, wy0, 0, wy1); wg.addColorStop(0, mix('ink', 'paper', 0.16)); wg.addColorStop(1, mix('ink', 'soot', 0.3)); rect(g, wx0, wy0, wx1 - wx0, wy1 - wy0, wg);
      c.strokeStyle = mix('ink', 'soot', 0.5); lw(g, 3); c.beginPath(); c.moveTo((wx0 + wx1) / 2, wy0); c.lineTo((wx0 + wx1) / 2, wy1); c.moveTo(wx0, (wy0 + wy1) / 2); c.lineTo(wx1, (wy0 + wy1) / 2); c.stroke();
      const lg = c.createLinearGradient(0, wy1, 0, wy1 + 0.4); lg.addColorStop(0, rgba('paper', 0.05)); lg.addColorStop(1, rgba('paper', 0));
      c.fillStyle = lg; c.beginPath(); c.moveTo(wx0, wy1); c.lineTo(wx1, wy1); c.lineTo(wx1 + 0.18, wy1 + 0.4); c.lineTo(wx0 + 0.12, wy1 + 0.4); c.closePath(); c.fill();
    }
  }
  // 등: 천장에서 내려온 갓, 빛은 아래로 퍼지는 원뿔 면
  function lamp(g) {
    const c = g.c, x = CX + 0.02, y = YM - 0.13;
    if (!inView(g, x - 0.2, -0.5, x + 0.2, FL)) return;
    line(g, x, -0.6, x, y - 0.012, rgba('soot', 0.9), 2);
    const lg = c.createRadialGradient(x, y, 0.004, x, y + 0.08, 0.3); lg.addColorStop(0, rgba('paper', 0.06)); lg.addColorStop(1, rgba('paper', 0));
    c.fillStyle = lg; c.beginPath(); c.moveTo(x - 0.018, y); c.lineTo(x + 0.018, y); c.lineTo(x + 0.2, FL); c.lineTo(x - 0.2, FL); c.closePath(); c.fill();
    poly(g, [x - 0.02, y, x - 0.008, y - 0.014, x + 0.008, y - 0.014, x + 0.02, y], mix('ink', 'soot', 0.2));
    circ(g, x, y + 0.002, 0.005, rgba('paper', 0.55));
  }
  // 격자선 판(실린더 뒤 벽): 가는 칸 GS, 굵은 칸 4GS
  function board(g) {
    if (!inView(g, BX0, BY0, BX1, BY1)) return;
    const c = g.c;
    rect(g, BX0 - 0.004, BY0 - 0.004, BX1 - BX0 + 0.008, BY1 - BY0 + 0.008, mix('ink', 'cu', 0.2)); rect(g, BX0, BY0, BX1 - BX0, BY1 - BY0, mix('soot', 'ink', 0.45));
    gridLines(g, BX0, BY0, BX1, BY1, (x) => x, (y) => y);
  }
  // 격자: fx(x)·fy(y)는 판 위의 자리를 화면에 비친 자리로 옮긴다(실린더 안에서는 굴절)
  function gridLines(g, x0, y0, x1, y1, fx, fy, a = 1) {
    const c = g.c, j0 = Math.ceil((x0 - BX0) / GS), j1 = Math.floor((x1 - BX0) / GS), i0 = Math.ceil((y0 - BY0) / GS), i1 = Math.floor((y1 - BY0) / GS);
    if (j1 - j0 > 400 || i1 - i0 > 400) return;
    for (const major of [false, true]) {
      c.strokeStyle = rgba('paper', (major ? 0.42 : 0.16) * a); lw(g, major ? 1.2 : 0.8); c.beginPath();
      for (let j = j0; j <= j1; j++) { if ((j % 4 === 0) !== major) continue; const x = BX0 + j * GS; c.moveTo(fx(x), y0); c.lineTo(fx(x), y1); }
      for (let i = i0; i <= i1; i++) { if ((i % 4 === 0) !== major) continue; const y = BY0 + i * GS; c.moveTo(x0, fy(y)); c.lineTo(x1, fy(y)); }
      c.stroke();
    }
  }

  // ── 그림: 중경(받침대와 통, 선반과 워시 병, 주전자, 실린더 안쪽) ──
  function stillage(g, S, cask) {
    const c = g.c, x0 = XK - 0.27, x1 = XK + 0.05;
    // 뒤쪽 바닥의 통 둘(멀어서 작다; 칠 없는 마구리)
    for (const [k, xk] of [[0, -0.46], [1, -0.385]]) { const rh = RH * 0.8; if (inView(g, xk - 0.05, FL - 0.07, xk + 0.05, FL)) { c.save(); stagePx(g); caskDraw(c, poseW(g, xk, FL - 0.005 - rh, rh, 0.4 + k * 1.3)); c.restore(); g.world(); } }
    if (!inView(g, x0 - 0.05, YR - 0.1, x1 + 0.02, FL)) { if (cask) cask(g); return; }
    for (const px of [x0 + 0.01, XK - 0.19, XK - 0.1, XK - 0.02, x1 - 0.008]) { rect(g, px - 0.005, YR, 0.01, FL - YR, mix('ink', 'cu', 0.25)); rect(g, px - 0.005, YR, 0.0016, FL - YR, rgba('paper', 0.1)); }
    if (cask) cask(g);
    // 받침대 앞 가로대(통의 아랫부분을 가린다)와 고임목
    rect(g, x0, YR, x1 - x0, 0.012, mix('ink', 'cu', 0.32)); rect(g, x0, YR, x1 - x0, 0.0018, mix('cu', 'paper', 0.2, 0.5));
    poly(g, [XK + 0.017, YR, XK + 0.034, YR - 0.013, XK + 0.04, YR - 0.013, XK + 0.04, YR], mix('cu', 'ink', 0.3));
    line(g, XK + 0.034, YR - 0.013, XK + 0.017, YR, rgba('paper', 0.25), 1);
  }
  function parkedCask(g, S) {
    const c = g.c, P = poseW(g, XK, YK, RH, 0);
    c.save(); stagePx(g); caskDraw(c, P, { iv: { a: S.iv == null ? 1 : S.iv, px: ivPx(g, P.r) } }); c.restore(); g.world();
  }
  function bench(g) {
    const c = g.c, { x0, x1, y } = BENCH;
    if (!inView(g, x0 - 0.01, y - 0.1, x1 + 0.01, FL)) return;
    rect(g, x0 + 0.008, y, 0.008, FL - y, mix('ink', 'cu', 0.25)); rect(g, x1 - 0.016, y, 0.008, FL - y, mix('ink', 'cu', 0.25));
    rect(g, x0, y - 0.008, x1 - x0, 0.008, mix('ink', 'cu', 0.35)); rect(g, x0, y - 0.008, x1 - x0, 0.0014, mix('cu', 'paper', 0.2, 0.5));
    // 워시 병: 둥근 몸, 목, 탁한 갈색(구리와 먹), 바닥의 효모 앙금, 위의 거품 고리, 꼬리표
    const bx = BOT.x, by = y - 0.008, r = BOT.r, h = BOT.h, nk = 0.006;
    const path = () => { c.beginPath(); c.moveTo(bx - nk, by - h); c.lineTo(bx - nk, by - h + 0.024); c.bezierCurveTo(bx - r * 1.1, by - h + 0.03, bx - r * 1.05, by, bx - r * 0.6, by); c.lineTo(bx + r * 0.6, by); c.bezierCurveTo(bx + r * 1.05, by, bx + r * 1.1, by - h + 0.03, bx + nk, by - h + 0.024); c.lineTo(bx + nk, by - h); c.closePath(); };
    c.save(); path(); c.clip();
    const lyq = by - h + 0.03, wg = c.createLinearGradient(0, lyq, 0, by); wg.addColorStop(0, mix('cu', 'ink', 0.4, 0.92)); wg.addColorStop(0.7, mix('cu', 'ink', 0.6, 0.95)); wg.addColorStop(1, mix('ink', 'soot', 0.4));
    c.fillStyle = wg; c.fillRect(bx - r * 1.2, lyq, r * 2.4, by - lyq);
    const rr = rng(404); for (let i = 0; i < 26; i++) circ(g, bx + (rr() - 0.5) * r * 1.6, by - 0.002 - rr() * 0.009, 0.0007 + rr() * 0.0012, mix('ink', 'paper', 0.25, 0.7));
    rect(g, bx - r * 1.2, lyq, r * 2.4, 0.0025, mix('paper', 'cu', 0.3, 0.55));
    c.restore();
    path(); c.strokeStyle = rgba('paper', 0.55); lw(g, 1.2); c.stroke();
    c.strokeStyle = rgba('paper', 0.3); lw(g, 2); c.beginPath(); c.moveTo(bx - r * 0.55, by - 0.008); c.quadraticCurveTo(bx - r * 0.85, by - h * 0.35, bx - r * 0.5, by - h + 0.032); c.stroke();
    rect(g, bx - nk - 0.001, by - h - 0.006, 2 * nk + 0.002, 0.007, mix('ink', 'cu', 0.4));
    // 꼬리표
    const tx = bx + r * 0.75, ty = by - h * 0.62; line(g, bx + nk, by - h + 0.012, tx, ty, rgba('paper', 0.4), 1);
    poly(g, [tx, ty - 0.004, tx + 0.026, ty - 0.004, tx + 0.026, ty + 0.007, tx, ty + 0.007], mix('paper', 'ink', 0.12));
    wtext(g, 'S-04 워시', tx + 0.013, ty + 0.0016, 0.0036, F.mono, PAL.ink, 'center', 'middle', '700');
  }
  // 주전자: 벽 받침의 굴대에 걸려 기울어 붓는다
  const jugAng = (p) => lerp(-0.05, -0.82, smr(0.06, 0.13, p) * (1 - smr(0.7, 0.76, p)));
  const spoutOf = (a) => [JP[0] + (-0.044) * Math.cos(a) - 0.004 * Math.sin(a), JP[1] + (-0.044) * Math.sin(a) + 0.004 * Math.cos(a)];
  function jug(g, S) {
    const c = g.c, a = jugAng(S.p);
    if (!inView(g, JP[0] - 0.08, JP[1] - 0.08, JP[0] + 0.08, JP[1] + 0.08)) return;
    // 받침: 벽에서 나온 팔과 굴대
    rect(g, JP[0] + 0.036, JP[1] - 0.06, 0.006, 0.09, mix('ink', 'cu', 0.3));
    c.lineCap = 'round'; line(g, JP[0] + 0.039, JP[1] - 0.012, JP[0], JP[1], mix('ink', 'cu', 0.4), 3); c.lineCap = 'butt';
    c.save(); c.translate(JP[0], JP[1]); c.rotate(a);
    c.beginPath(); c.moveTo(-0.034, 0.002); c.lineTo(-0.044, -0.002); c.lineTo(-0.04, 0.006); c.lineTo(-0.028, 0.012); c.lineTo(-0.03, 0.052); c.quadraticCurveTo(-0.03, 0.056, -0.026, 0.056); c.lineTo(0.0, 0.056); c.quadraticCurveTo(0.004, 0.056, 0.004, 0.052); c.lineTo(0.002, 0.004); c.closePath();
    c.fillStyle = cuGrad(g, -0.03, 0.004, 0.05); c.fill(); c.strokeStyle = rgba('soot', 0.6); lw(g, 1); c.stroke();
    c.strokeStyle = mix('cu', 'soot', 0.3); lw(g, 3); c.beginPath(); c.moveTo(0.003, 0.012); c.bezierCurveTo(0.022, 0.012, 0.022, 0.044, 0.003, 0.046); c.stroke();
    rect(g, -0.031, 0.004, 0.035, 0.003, mix('cu', 'paper', 0.25)); rect(g, -0.031, 0.05, 0.035, 0.003, mix('cu', 'soot', 0.45));
    c.restore();
    circ(g, JP[0], JP[1], 0.0026, mix('ink', 'paper', 0.3));
  }
  // 실린더 안쪽: 비친 판(어둡게), 원액과 물의 몸
  function cylBack(g, S) {
    if (!inView(g, CX - CR - GW, YM - 0.01, CX + CR + GW, FL)) return;
    rect(g, CX - CR, YM, 2 * CR, YB - YM, mix('soot', 'ink', 0.5));
  }

  // ── 그림: 근경(굴절된 격자와 슐리렌, 흐림, 기름 방울, 물줄기, 유리 앞면, 새긴 눈금) ──
  // 판 위의 자리 xb가 실린더 안에서 비치는 자리(액체 속은 1/0.62배, 빈 유리는 1/0.93배로 커 보인다)와 슐리렌의 밀림
  function shiftAt(x, u, S) {
    const dc = Math.abs(cAt(u + 0.05, S.h, S.m) - cAt(u - 0.05, S.h, S.m)) * 10, f = S.fast ? 1.8 : 1;
    const dep = S.h - u, zx = (x - XSX) / (0.006 + 0.004 * dep), plume = dep > 0 ? Math.exp(-zx * zx) * Math.exp(-dep / 1.1) * S.pour : 0;
    const amp = (0.0011 * dc + 0.004 * plume) * f;
    return amp < 1e-6 ? 0 : amp * (fbm(x * 260 + 3.1, u * 2.4 - S.ph * 0.35, 2) - 0.5) * 2;
  }
  const XSX = CX + 0.014;
  function inside(g, S) {
    const c = g.c, yTop = LV(S.h * S.ref) + 0, hasLiq = S.ref > 0;
    if (!inView(g, CX - CR, YM, CX + CR, YB)) return;
    c.save(); c.beginPath(); c.rect(CX - CR, YM, 2 * CR, YB - YM); c.clip();
    const vx0 = Math.max(CX - CR, g.x0), vx1 = Math.min(CX + CR, g.x1), vy0 = Math.max(YM, g.y0), vy1 = Math.min(YB, g.y1);
    // 빈 유리(액면 위): 조금 커진 곧은 격자
    if (vy0 < yTop) { const L = 0.93; gridLines(g, vx0, vy0, vx1, Math.min(yTop, vy1), (x) => CX + (x - CX) / L, (y) => y, 0.9); }
    // 액체 속: 더 커진 격자, 조성 기울기와 물줄기 자리에서 휜다
    if (hasLiq && vy1 > yTop) {
      const L = 0.62, ya = Math.max(yTop, vy0), yb = vy1, cl = (u) => cloudOf(cAt(u, S.h, S.m), S.chill);
      const n = Math.max(8, Math.min(140, Math.round((yb - ya) * g.k / 5)));
      const j0 = Math.ceil((CX - CR * L - BX0) / GS), j1 = Math.floor((CX + CR * L - BX0) / GS);
      for (const major of [false, true]) {
        c.strokeStyle = rgba('paper', major ? 0.5 : 0.2); lw(g, major ? 1.3 : 0.9); c.beginPath();
        for (let j = j0; j <= j1; j++) {
          if ((j % 4 === 0) !== major) continue;
          const xb = BX0 + j * GS, xa = CX + (xb - CX) / L; if (xa < vx0 - 0.004 || xa > vx1 + 0.004) continue;
          for (let i = 0; i <= n; i++) { const y = lerp(ya, yb, i / n), u = (YB - y) / DH, x = xa + shiftAt(xa, u, S); i ? c.lineTo(x, y) : c.moveTo(x, y); }
        }
        const i0 = Math.ceil((ya - BY0) / GS), i1 = Math.floor((yb - BY0) / GS), m = Math.max(6, Math.min(80, Math.round((vx1 - vx0) * g.k / 6)));
        if (i1 - i0 < 300) for (let i = i0; i <= i1; i++) {
          if ((i % 4 === 0) !== major) continue;
          const y = BY0 + i * GS, u = (YB - y) / DH;
          for (let q = 0; q <= m; q++) { const x = lerp(vx0, vx1, q / m), dy = shiftAt(x + 0.03, u + 0.3, S) * 0.45; q ? c.lineTo(x, y + dy) : c.moveTo(x, y + dy); }
        }
        c.stroke();
      }
      // 흐림: 원액 몫이 문턱 아래인 높이마다 라벨지 농도(유리 가장자리일수록 짙다)
      const N = 40, gr = c.createLinearGradient(0, LV(S.h * S.ref), 0, YB);
      let any = 0;
      for (let i = 0; i <= N; i++) { const t = i / N, y = lerp(LV(S.h * S.ref), YB, t), u = (YB - y) / DH, a = cl(u) * 0.62; any = Math.max(any, a); gr.addColorStop(t, rgba('paper', a)); }
      if (any > 0.005) { c.fillStyle = gr; c.fillRect(CX - CR, ya, 2 * CR, yb - ya); const eg = c.createLinearGradient(CX - CR, 0, CX + CR, 0); eg.addColorStop(0, rgba('soot', 0.28 * any)); eg.addColorStop(0.2, rgba('soot', 0)); eg.addColorStop(0.8, rgba('soot', 0)); eg.addColorStop(1, rgba('soot', 0.3 * any)); c.fillStyle = eg; c.fillRect(CX - CR, ya, 2 * CR, yb - ya); }
      oilDrops(g, S, ya, yb);
      // 원액과 물의 경계에서 비치는 가는 빛(섞이기 전)
      if (S.m < 0.3 && S.h > 1.02) { const y = LV(1); line(g, CX - CR, y, CX + CR, y, rgba('paper', 0.35 * (1 - S.m / 0.3)), 1); }
    }
    c.restore();
  }
  // 기름 방울: 칸마다 하나의 후보, 맺힐 확률 J(c). 접사에서만 보인다
  function oilDrops(g, S, ya, yb) {
    if (g.k < 30000) return;
    const cs = Math.max(0.00009, 7 / g.k);
    const c = g.c, x0 = Math.max(CX - CR, g.x0), x1 = Math.min(CX + CR, g.x1), i0 = Math.floor((x0 - CX) / cs), i1 = Math.ceil((x1 - CX) / cs), j0 = Math.floor((YB - yb) / cs), j1 = Math.ceil((YB - ya) / cs);
    if ((i1 - i0) * (j1 - j0) > 40000) return;
    const k = S.chill ? 0.1 : 1, drift = S.ph * 0.00004;
    for (let j = j0; j <= j1; j++) {
      const yc = YB - (j + 0.5) * cs, u = (YB - yc) / DH, cc = cAt(u, S.h, S.m), J = jOf(cc) * smr(0.03, 0.12, cc) * k; if (J < 0.01) continue;
      for (let i = i0; i <= i1; i++) {
        const h1 = hash2(i * 7 + 3, j * 13 + 5); if (h1 > J * 0.8) continue;
        const h2 = hash2(i + 91, j + 17), h3 = hash2(i * 3 + 1, j * 5 + 2), x = CX + (i + h2) * cs, y = yc + (h3 - 0.5) * cs - drift * (0.5 + h2);
        const r = cs * (0.12 + 0.3 * h3 * h3) * (0.7 + 2.2 * Math.min(0.25, CT - cc));
        c.fillStyle = rgba('paper', 0.5); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
        c.strokeStyle = rgba('soot', 0.45); lw(g, 1); c.stroke();
        circ(g, x - r * 0.35, y - r * 0.35, r * 0.28, rgba('paper', 0.85));
      }
    }
  }
  function streamOf(g, S) {
    const pr = S.pour; if (pr < 0.01) return;
    const c = g.c, sp = spoutOf(jugAng(S.p)), yT = LV(S.h), f = S.fast ? 1.6 : 1, wd = 0.0017 * f * Math.min(1, pr * 1.5);
    stream(g, sp[0], sp[1], XSX, yT, wd, rgba('paper', 0.3));
    stream(g, sp[0], sp[1], XSX, yT, wd * 0.35, rgba('paper', 0.75));
    // 든 자리의 물결 고리
    const ph = S.ph % 1; for (let i = 0; i < 2; i++) { const t = (ph + i * 0.5) % 1; c.strokeStyle = rgba('paper', 0.45 * (1 - t) * pr); lw(g, 1); c.beginPath(); c.ellipse(XSX, yT, 0.002 + 0.012 * t, (0.002 + 0.012 * t) * 0.18, 0, 0, TAU); c.stroke(); }
  }
  // 유리 앞면: 액면의 타원, 벽의 반사 띠, 두꺼운 바닥, 아가리 테(맑음은 색이 아니라 반사와 굴절로)
  function glassFront(g, S) {
    const c = g.c, x0 = CX - CR, x1 = CX + CR;
    if (!inView(g, x0 - GW, YM - 0.01, x1 + GW, FL)) return;
    // 바닥 유리
    rect(g, x0 - GW, YB, 2 * (CR + GW), FL - YB, rgba('paper', 0.1));
    for (let i = 1; i < 4; i++) line(g, x0, YB + (FL - YB) * i / 4, x1, YB + (FL - YB) * i / 4, rgba('paper', 0.12 + 0.05 * i), 1);
    // 벽
    rect(g, x0 - GW, YM, GW, YB - YM, rgba('paper', 0.12)); rect(g, x1, YM, GW, YB - YM, rgba('paper', 0.08));
    line(g, x0 - GW, YM, x0 - GW, FL, rgba('paper', 0.6), 1.3); line(g, x1 + GW, YM, x1 + GW, FL, rgba('paper', 0.45), 1.3);
    const sg = c.createLinearGradient(x0, 0, x1, 0); sg.addColorStop(0.1, rgba('paper', 0)); sg.addColorStop(0.17, rgba('paper', 0.2)); sg.addColorStop(0.24, rgba('paper', 0)); sg.addColorStop(0.82, rgba('paper', 0)); sg.addColorStop(0.88, rgba('paper', 0.1)); sg.addColorStop(0.93, rgba('paper', 0));
    c.fillStyle = sg; c.fillRect(x0, YM + 0.004, 2 * CR, YB - YM - 0.004);
    // 액면(물기둥 꼭대기): 앞 테두리가 밝은 얇은 타원, 이송 반대쪽으로 기운다
    if (S.ref > 0.001) {
      const y = LV(S.h * S.ref), tilt = -g.vel * 0.105, ry = CR * 0.16;
      c.strokeStyle = rgba('paper', 0.75); lw(g, 1.4); c.beginPath(); c.ellipse(CX, y, CR, ry, tilt, 0, Math.PI); c.stroke();
      c.strokeStyle = rgba('paper', 0.3); lw(g, 1); c.beginPath(); c.ellipse(CX, y, CR, ry, tilt, Math.PI, TAU); c.stroke();
      afterLines(g, x0, x1, y, YB - YM);
    }
    // 아가리 테
    c.strokeStyle = rgba('paper', 0.7); lw(g, 2); c.beginPath(); c.ellipse(CX, YM, CR + GW, CR * 0.16, 0, 0, TAU); c.stroke();
  }
  // 새긴 눈금: 0에서 시작, 한 칸 = 8번 값. 1칸에 '읽는 값 1', 맨 위 칸에 9번
  function scale(g, S) {
    const c = g.c, x = CX - CR + 0.002, f = Math.min(0.0052, 11 / g.k);
    if (!inView(g, x - 0.02, LV(NV) - 0.01, x + 0.03, YB + 0.01)) return;
    const col = rgba('paper', 0.85);
    c.strokeStyle = col; lw(g, 1.2); c.beginPath();
    for (let i = 0; i <= NV * 2; i++) { const y = LV(i / 2), L = i % 2 ? 0.006 : 0.012; c.moveTo(x, y); c.lineTo(x + L, y); }
    c.stroke();
    for (let i = 0; i <= NV; i++) wtext(g, String(i), x + 0.014, LV(i) + 0.0004, f, F.mono, col, 'left', 'middle', '700');
    wtext(g, '읽는 값 1', x + 0.014 + f * 1.4, LV(1) + 0.0004, f * 0.9, F.mono, col, 'left', 'middle');
    wtext(g, NR ? '9번' : '9번 —', x + 0.014 + f * 1.4, LV(NV) + 0.0004, f * 0.9, F.mono, col, 'left', 'middle');
    if (!NR) { c.setLineDash([pw(g, 5), pw(g, 4)]); srect(g, CX - CR + 0.003, LV(NV), 2 * CR - 0.006, LV(1) - LV(NV), rgba('paper', 0.6), 1.2); c.setLineDash([]); }
  }
  // 냉각 여과: 아가리 위의 거름 판과 걸린 가닥(S-05의 가닥 일부가 함께 걸러졌다)
  function filterPad(g, S) {
    if (!S.chill) return;
    const c = g.c, y = YM - 0.008;
    rect(g, CX - CR - 0.006, y - 0.004, 2 * CR + 0.012, 0.004, mix('paper', 'ink', 0.35));
    const r = rng(505); c.strokeStyle = PAL.cu; lw(g, 1.4); c.beginPath();
    for (let i = 0; i < 7; i++) { const x = CX - CR + r() * 2 * CR, w = 0.006 + r() * 0.01; c.moveTo(x, y - 0.0045); c.bezierCurveTo(x + w * 0.3, y - 0.008, x + w * 0.7, y - 0.002, x + w, y - 0.006); }
    c.stroke();
  }
  function haze(g) {
    const c = g.c; c.save(); g.screen();
    const sg = c.createLinearGradient(0, 0, 0, g.H * 0.14); sg.addColorStop(0, rgba('soot', 0.35)); sg.addColorStop(1, rgba('soot', 0));
    c.fillStyle = sg; c.fillRect(0, 0, g.W, g.H * 0.14); c.restore(); g.world();
  }
  // 바닥에 떨어져 퍼지는 방울(전환 ㄷ의 끝: ref 0 → 1)은 inside()가 기준 층의 높이로 그린다

  // 층별 그림(전환 ㄷ도 같은 순서로 부른다)
  function drawFar(g, S) { wall(g); windowLight(g); floor(g); lamp(g); board(g); }
  function drawMid(g, S, o = {}) { stillage(g, S, o.caskFn || (o.cask === 'none' ? null : (gg) => parkedCask(gg, S))); bench(g); cylBack(g, S); jug(g, S); }
  function drawNear(g, S) { inside(g, S); streamOf(g, S); glassFront(g, S); scale(g, S); filterPad(g, S); }

  // ── 라벨 ──
  const remeasure = (l) => { if (l && l.el.isConnected) { l.w = l.el.offsetWidth; l.h = l.el.offsetHeight; } };
  // 눈금 라벨 세 장(9번 · 눈금 규칙 · 8번): 실린더 오른쪽에 제 눈금 높이로 두되, 겹치면 아래로, 바닥을 넘으면 위로 민다
  const US = [NV, (1 + NV) / 2 - 0.5, 1];
  function stackOf(sc) {
    const st = sc.st, ls = [st.l9, st.lr, st.l8], R = { w: E.W, h: sc.pin ? sc.hs : sc.h };
    const cam = camFor(sc, sc.pL.mid), k = cam.s * Math.min(R.w, sc.pin ? R.h : E.H);
    const x = R.w / 2 + (CX + CR + GW - cam.x) * k + 14, ys = [];
    let end = -1e9;
    for (let i = 0; i < 3; i++) {
      const l = ls[i]; if (l.vis && !l.vis(sc.pL.mid, sc)) { ys.push(null); continue; }
      const y = Math.max(R.h / 2 + (LV(US[i]) - cam.y) * k - (l.h || 30) / 2, end + 6); ys.push(y); end = y + (l.h || 30);
    }
    const over = end - (R.h - botRes(sc) - 6);
    if (over > 0) for (let i = 0; i < 3; i++) if (ys[i] != null) ys[i] -= over;
    return { x, ys };
  }
  function stackLab(sc, l, i) { l.sx = () => stackOf(sc).x; l.sy = () => { const y = stackOf(sc).ys[i]; return y == null ? -1e4 : y; }; }

  SC['S-12'] = {
    init(sc) {
      const st = sc.st; st.fast = false; st.chill = false;
      st.lt = addLab(sc, '<span class="lab plate">희석 실린더<small>맑은 새 원액 한 칸 위로 물을 붓는다</small></span>', { vis: (p) => p < 0.13 });
      st.lf = addLab(sc, ilab('굴절률 n = 1.333 + 0.031 × c (c = 원액 몫)<br>뒤 격자를 dn/dy에 비례해 밀어 그린다'), { cls: 'wide s12i', vis: (p) => p > 0.15 && p < 0.39 });
      st.lm = addLab(sc, '<span class="lab plate">우윳빛 흐림의 선단<small>원액 몫이 문턱 아래로 내려간 자리에서 녹아 있던 기름이 방울로 나온다</small></span>' + ilab('흐림 = smoothstep(문턱 − c) · 방울 J = J0 × exp(−B / Δ²)'), { cls: 'wide s12i', vis: (p) => p > 0.41 && p < 0.59 });
      st.lr = addLab(sc, rlab(NR ? `눈금 한 칸 = 8번 ${V8} USD / 100만 토큰 · 0에서` : '눈금 한 칸 = 8번 값(빈 칸) · 0에서'), { cls: 'wide s12r', vis: (p) => p > 0.6 && p < 0.88 });
      st.l8 = addLab(sc, V8 ? vlab(8, `읽는 값 ${V8} USD`, { sub: '8번 원료값 · 100만 토큰당 · 바닥 한 칸' }) : ulab('읽는 값', '8번 빈 병'), { vis: (p) => p > 0.6 && p < 0.88 });
      st.l9 = addLab(sc, V9 ? vlab(9, `쓰는 값 ${V9} USD`, { sub: '9번 원액값 · 100만 토큰당 · 물기둥 꼭대기' }) : ulab('쓰는 값', '9번 빈 병'), { vis: (p) => p > 0.71 && p < 0.88 });
      st.lc = addLab(sc, '<span class="lab plate s12c">걸러짐<small>S-05 가닥 \'고유 명사와 숫자\' 일부가 함께 걸렸다</small></span>', { vis: (p, s) => s.st.chill && p > 0.06 });
      st.lc.f = () => [-(st.lc.w || 200) / 2, -(st.lc.h || 40) - 10];
      stackLab(sc, st.l9, 0); stackLab(sc, st.lr, 1); stackLab(sc, st.l8, 2);
      const seg = el('div', 'seg'); seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', '물 붓는 빠르기'); ctlBox(sc).appendChild(seg);
      const pick = (fast) => { st.fast = fast; slow.set(!fast); quick.set(fast); };
      const slow = ctlToggle(sc, '느리게', true, () => pick(false), { host: seg }), quick = ctlToggle(sc, '빠르게', false, () => pick(true), { host: seg });
      // 동작 줄임에서는 라벨이 모두 펼쳐지므로, 거르지 않은 동안 '걸러짐' 판은 목록에서 뺀다
      st.lc.el.classList.add('rmx');
      st.tc = ctlToggle(sc, '냉각 여과', false, (on) => { st.chill = on; st.lc.el.classList.toggle('rmx', !on); });
    },
    update(sc, p) {
      const st = sc.st, L = lay(sc), VH = sc.hs || E.H, key = E.W + 'x' + VH;
      if (st.bk !== key && !E.rm) { st.bk = key; const b = $('.band', sc.el); if (b) st.bandR = b.getBoundingClientRect().right; }
      // 첫 판: 실린더 오른쪽 가운데, 폰에서는 실린더 발치 아래. 식: 위 왼쪽. 접사 판: 넓은 화면은 아래 왼쪽(띠가 위를 지난다), 세로 화면은 위
      if (L.port && E.mob) { st.lt.ax = CX; st.lt.ay = FL; st.lt.f = () => [-(st.lt.w || 160) / 2, 10]; }
      else { st.lt.ax = CX + CR + GW; st.lt.ay = LV(2.2); st.lt.f = () => [14, -(st.lt.h || 40) / 2]; }
      st.lf.sx = () => 12; st.lf.sy = () => 12;
      const VHu = VH - botRes(sc);
      st.lm.sx = () => 12; st.lm.sy = () => (L.port ? 12 : VHu - (st.lm.h || 80) - 12);
      st.lc.ax = CX; st.lc.ay = YM - 0.014;
      // 세로 화면: 눈금 라벨은 실린더 오른쪽 좁은 칸에 맞춘다
      const mw = L.port && L.live ? Math.floor(0.44 * L.VW) - 12 : 0;
      if (st.mw !== mw) { st.mw = mw; for (const l of [st.l8, st.l9, st.lr]) { l.el.style.maxWidth = mw ? mw + 'px' : ''; remeasure(l); } }
    },
    cam(sc, p) { return cam12(sc, p); },
    far(g, p, sc) {
      const gm = g.still ? g : mkG(sc, 'mid', g.c);
      wall(g); windowLight(g); floor(gm); lamp(gm); board(gm);
    },
    mid(g, p, sc) { drawMid(g, stOf(sc, p, { th: g.th('water') })); },
    near(g, p, sc) {
      const gm = g.still ? g : mkG(sc, 'mid', g.c), S = stOf(sc, g.still ? p : sc.pL.mid, { th: g.th('water') });
      drawNear(gm, S); gm.world(); haze(gm);
    },
    // 거대한 숫자 12는 거리3과 접사 동안 엷어진다(물줄기와 선단을 가리지 않게)
    gnXf(sc, b) { return b.el.classList.contains('gn') ? { m: 1, a: 1 - 0.7 * (smr(0.16, 0.22, sc.pL.near) - smr(0.58, 0.64, sc.pL.near)), cx: 0, cy: 0 } : null; },
    // 전환 ㄷ이 쓰는 것: p=0의 충전실(기준 층은 ref만큼 퍼진 방울, 통은 세울지 말지), 통 그리기, 마개 구멍, 자리 값
    paint(g, o = {}) {
      const S = stOf(o.sc, 0, { ref: o.ref, th: 0 }); S.chill = false; S.iv = o.iv;
      drawFar(g, S); drawMid(g, S, o); drawNear(g, S);
    },
    caskDraw, bungOf, poseW, stagePx, ivPx, cpt,
    geo: { FL, CX, CR, YM, YB, XK, YK, YR, RH, RB, OV, RHO, LV },
    cuts: [0, 0.25, 0.5, 0.75, 1],
    cutCap: (i) => ['맑은 실린더 너머 곧은 격자', '물줄기가 든 자리의 슐리렌', '우윳빛 흐림의 선단', '물기둥 꼭대기가 9번 높이에', '흐린 실린더와 워시 병'][i]
  };
})();
