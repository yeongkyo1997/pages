// ── S-09 새 원액 노징: 원문에 없던 향 ────────────────────────────────
// 월드: 시음실 높은 창 앞 탁자의 튤립 잔 하나(잔 좌표: 가운데 원점, Y는 아래로). 잔에는 S-07의 본류가 따라져 있고, 곁에 시음 카드(DOM).
// 잔은 높이각 e로 투영한다: 화면 = (X, Y·cos e + Z·sin e). 벽의 점은 X = r sin θ, Z = −r cos θ
// (θ는 위에서 보아 뒤쪽 가운데부터 시계 방향, 테의 각도 눈금과 같은 0°). p 0.8-0.94에 옆에서 본 잔이 위에서 본 잔으로 눕는다.
// p: 잔을 돌린 뒤 벽을 타고 오른 막이 눈물로 흘러내리는 경과. 모두 p와 돌린 세기로 정해져, 되감으면 눈물이 둔덕으로 돌아간다.
(function () {
  const GT = -0.034, GB = 0.016, RR = 0.0135, RM = 0.021, UM = 0.6, YL = 0.004, SB = 0.046, FR = 0.017;
  function rOf(Y) {
    const u = (Y - GT) / (GB - GT);
    if (u <= 0) return RR; if (u >= 1) return 0;
    return u < UM ? RR + (RM - RR) * Math.sin(Math.PI / 2 * u / UM) : RM * Math.sqrt(Math.max(0, 1 - ((u - UM) / (1 - UM)) ** 2));
  }
  // 막과 눈물(설명용): H = H0 × (ω/ω0)², λ = 2π × √2 × r, n = floor(2π × R / λ)
  const H0 = 0.02, RID = 0.00045, LAM = 2 * Math.PI * Math.SQRT2 * RID, DR = 0.0013;
  const yR = (w) => Math.max(GT + 0.004, YL - H0 * w * w);
  const nT = (w) => Math.floor(2 * Math.PI * rOf(yR(w)) / LAM);
  const DEG = Math.PI / 180;
  const elev = (p) => (10 + 8 * smr(0.56, 0.7, p) + 72 * smr(0.8, 0.94, p)) * DEG;
  // 25번(바깥 호)과 23번(안쪽 둘째 호): 점수 ÷ 만점 × 360°, 0°는 뒤쪽 가운데
  const C25 = isFilled(25) ? CELL(25) : null, C23 = isFilled(23) ? CELL(23) : null;
  const A25 = C25 ? C25.v.score / C25.v.max * TAU : 0, A23 = C23 ? C23.v.score / C23.v.max * TAU : 0;
  const RSC = RR + 0.0011, R25 = RR + 0.0027, R23 = RR - 0.0019;
  const arcP = (p) => smr(0.6, 0.75, p);
  const pj = (X, Y, Z, e) => [X, Y * Math.cos(e) + Z * Math.sin(e)];
  const wallPt = (th, Y, e, r = rOf(Y)) => pj(r * Math.sin(th), Y, -r * Math.cos(th), e);
  const ringPt = (a, R, e) => pj(R * Math.sin(a), GT, -R * Math.cos(a), e);
  const ell = (c, Y, R, e, a0 = 0, a1 = TAU) => { const ce = Math.cos(e), se = Math.sin(e); c.ellipse(0, Y * ce, R, Math.max(R * se, 1e-6), 0, a0 - Math.PI / 2, a1 - Math.PI / 2); };
  const { NOSE_CARD, NOSING } = D.copy;
  // 낮은 세로 화면에서는 향의 지도 식을 접는다(잔과 카드가 먼저)
  const lmOn = (sc) => E.W >= (sc.hs || E.H) || (sc.hs || E.H) >= 800;

  // 둔덕의 높이: 아치는 위가 둥글고, 이웃 아치가 만나는 뾰족한 골((2k+1)π/n)에서 눈물이 맺힌다
  const ridgeY = (th, yr, n, sag) => yr + sag * Math.pow(1 - Math.abs(Math.sin(n * (th - Math.PI / n) / 2)), 1.25);
  function thetas(t0, t1, n) {
    const N = Math.max(96, n * 8), a = [];
    for (let i = 0; i <= N; i++) a.push(lerp(t0, t1, i / N));
    for (let k = Math.ceil((t0 * n / Math.PI - 1) / 2); (2 * k + 1) * Math.PI / n < t1; k++) { const ck = (2 * k + 1) * Math.PI / n; if (ck > t0) a.push(ck); }
    return a.sort((x, y) => x - y);
  }
  function tear(k, p) {
    const h = hash2(k, 9), form = smr(0.4, 0.52, p) * (0.8 + 0.35 * h), fall = smr(0.56 + 0.05 * h, 0.74 + 0.04 * hash2(k, 3), p);
    return { b: DR * form * (1 - 0.32 * fall), form, fall, reach: 0.25 + 0.4 * hash2(k, 5) };
  }
  // 벽에 붙은 방울: 목은 둔덕(또는 자국)으로 넓게 퍼지며 이어지고, 방울 안은 가장자리가 어둡고 아래쪽에 창빛이 모인다
  function bead(g, x0, y0, x, y, rx, ry, al, nw) {
    const c = g.c, dy = y - y0;
    if (Math.max(rx, ry) * g.k < 2.5) { circ(g, x, y, Math.max(rx, 0.6 * g.px), rgba('brass', 0.7 * al)); return; }
    const outline = () => {
      c.moveTo(x0 - nw, y0);
      c.bezierCurveTo(x0 - nw * 0.45, y0 + dy * 0.4, x - rx * 0.6, y - ry * 0.95, x - rx * 0.97, y - ry * 0.25);
      c.ellipse(x, y, rx, ry, 0, Math.PI + 0.25, -0.25, true);
      c.bezierCurveTo(x + rx * 0.6, y - ry * 0.95, x0 + nw * 0.45, y0 + dy * 0.4, x0 + nw, y0);
    };
    c.save(); c.globalAlpha *= al;
    c.beginPath(); outline(); c.closePath();
    const fg = c.createLinearGradient(0, y0, 0, y + ry); fg.addColorStop(0, rgba('brass', 0.28)); fg.addColorStop(0.55, rgba('brass', 0.46)); fg.addColorStop(1, mix('brass', 'cu', 0.5, 0.72));
    c.fillStyle = fg; c.fill();
    c.save(); c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.clip();
    const R = Math.max(rx, ry), eg = c.createRadialGradient(x, y, R * 0.5, x, y, R * 1.02); eg.addColorStop(0, rgba('soot', 0)); eg.addColorStop(1, rgba('soot', 0.4));
    c.fillStyle = eg; c.fillRect(x - R * 1.1, y - R * 1.1, R * 2.2, R * 2.2);
    c.translate(x + rx * 0.08, y + ry * 0.5); c.scale(1, ry / rx * 0.5);
    const cg = c.createRadialGradient(0, 0, 0, 0, 0, rx * 0.6); cg.addColorStop(0, rgba('paper', 0.5)); cg.addColorStop(0.55, rgba('paper', 0.16)); cg.addColorStop(1, rgba('paper', 0));
    c.fillStyle = cg; c.beginPath(); c.arc(0, 0, rx * 0.6, 0, TAU); c.fill();
    c.restore();
    c.strokeStyle = rgba('soot', 0.3); c.lineWidth = Math.max(rx * 0.045, g.px); c.beginPath(); outline(); c.stroke();
    c.fillStyle = rgba('paper', 0.85); c.beginPath(); c.ellipse(x - rx * 0.44, y - ry * 0.42, rx * 0.14, ry * 0.08, -0.7, 0, TAU); c.fill();
    c.restore();
  }

  // ── 원경: 시음실 벽과 높은 창, 탁자(옆) / 탁자 윗면(위) / 접사의 흐린 창빛 ──
  function room(g, e) {
    const c = g.c, top = smr(40, 80, e / DEG), ce = Math.cos(e), se = Math.sin(e);
    if (top < 1) {
      c.save(); c.globalAlpha *= 1 - top;
      rect(g, g.x0, g.y0, g.x1 - g.x0, g.y1 - g.y0, mix('soot', 'ink', 0.3));
      const wx = -0.11, wy = -0.19, ww = 0.095, wh = 0.235;
      const wg = c.createLinearGradient(wx, wy, wx + ww, wy + wh); wg.addColorStop(0, rgba('paper', 0.55)); wg.addColorStop(1, rgba('brass', 0.3));
      c.fillStyle = wg; c.beginPath(); c.moveTo(wx, wy + wh); c.lineTo(wx, wy + ww / 2); c.arc(wx + ww / 2, wy + ww / 2, ww / 2, Math.PI, 0); c.lineTo(wx + ww, wy + wh); c.closePath(); c.fill();
      c.strokeStyle = mix('ink', 'soot', 0.4); c.lineWidth = 0.0026;
      c.beginPath(); c.moveTo(wx + ww / 2, wy); c.lineTo(wx + ww / 2, wy + wh); for (let i = 1; i < 5; i++) { c.moveTo(wx, wy + wh * i / 5); c.lineTo(wx + ww, wy + wh * i / 5); } c.stroke();
      // 창빛이 탁자로 드리운 자리
      c.fillStyle = rgba('paper', 0.04); c.beginPath(); c.moveTo(wx, wy + wh * 0.3); c.lineTo(wx + ww, wy + wh * 0.25); c.lineTo(wx + ww + 0.25, SB + 0.2); c.lineTo(wx + 0.12, SB + 0.2); c.fill();
      // 탁자: 먼 가장자리가 위, 앞면은 아래
      const tY = SB * ce - 0.09 * se;
      if (g.y1 > tY) {
        const tg = c.createLinearGradient(0, tY, 0, tY + 0.12); tg.addColorStop(0, mix('cu', 'ink', 0.7)); tg.addColorStop(1, mix('cu', 'ink', 0.5));
        c.fillStyle = tg; c.fillRect(g.x0, tY, g.x1 - g.x0, g.y1 - tY);
        line(g, g.x0, tY, g.x1, tY, rgba('brass', 0.3), 1.2);
        if (g.s < 20) grainLines(g, g.x0, tY + 0.004, g.x1, Math.min(g.y1, tY + 0.2), 9, rgba('soot', 0.18), 3);
      }
      c.restore();
    }
    if (top > 0) {
      c.save(); c.globalAlpha *= top;
      rect(g, g.x0, g.y0, g.x1 - g.x0, g.y1 - g.y0, mix('cu', 'ink', 0.64));
      c.strokeStyle = rgba('soot', 0.35); c.lineWidth = 0.0012;
      for (let x = Math.floor((g.x0 - 0.025) / 0.05) * 0.05 + 0.025; x < g.x1; x += 0.05) { c.beginPath(); c.moveTo(x, g.y0); c.lineTo(x, g.y1); c.stroke(); }
      if (g.s < 20) grainLines(g, g.x0, g.y0, g.x1, g.y1, 30, rgba('soot', 0.14), 5);
      circ(g, 0, 0, 0.034, rgba('paper', 0.09));
      c.restore();
    }
    // 접사: 창빛이 흐린 동그라미로(화면 좌표)
    if (g.s > 25) {
      const a = smr(25, 90, g.s), r = rng(909), W = g.W, H = g.H;
      c.save(); g.screen();
      for (let i = 0; i < 9; i++) {
        const x = W * (0.05 + 0.6 * r()), y = H * (0.05 + 0.8 * r()), rad = Math.min(W, H) * (0.08 + 0.18 * r());
        const rg = c.createRadialGradient(x, y, 0, x, y, rad); rg.addColorStop(0, rgba(i % 3 ? 'brass' : 'paper', 0.16 * a)); rg.addColorStop(0.7, rgba('brass', 0.06 * a)); rg.addColorStop(1, rgba('brass', 0));
        c.fillStyle = rg; c.fillRect(x - rad, y - rad, rad * 2, rad * 2);
      }
      c.restore(); g.world();
    }
  }

  // ── 중경: 잔, 술, 막, 둔덕, 눈물, 각도 눈금과 두 호, 향의 지도 ──
  function glass(g, p, st) {
    const c = g.c, e = elev(p), ce = Math.cos(e), se = Math.sin(e), w = st.w, yr = yR(w), n = nT(w);
    const front = smr(30, 70, e / DEG), side = 1 - smr(45, 85, e / DEG);
    const swt = E.t - (st.swT == null ? -9 : st.swT), wav = swt < 1.8 ? 0.0026 * Math.exp(-swt * 2) : 0;
    const rise = smr(0.07, 0.21, p), sag = 0.0028 * smr(0.56, 0.76, p), thick = RID * (1 + 1.3 * smr(0.4, 0.56, p));
    const swirl = 4 * rise * (1 - rise);
    const topY = (th) => lerp(YL, ridgeY(th, yr, n, sag), rise) - 0.004 * swirl * Math.sin(th - p * 40) - wav * Math.sin(th - swt * 9);
    if (!inView(g, -0.05, GT - 0.03, 0.05, SB + 0.03)) return;
    // 굽 그림자와 굽, 대(옆에서 볼 때)
    if (side > 0) {
      c.save(); c.globalAlpha *= side;
      c.fillStyle = rgba('soot', 0.4); c.beginPath(); c.ellipse(0.004, SB * ce + 0.001, FR * 1.15, FR * se * 1.1 + 0.0008, 0, 0, TAU); c.fill();
      c.fillStyle = rgba('paper', 0.06); c.beginPath(); ell(c, SB, FR, e); c.fill();
      c.strokeStyle = rgba('paper', 0.5); lw(g, 1.2); c.beginPath(); ell(c, SB, FR, e); c.stroke();
      c.fillStyle = rgba('paper', 0.1); c.beginPath(); c.moveTo(-0.0016, GB * ce); c.lineTo(-0.0013, (SB - 0.004) * ce); c.quadraticCurveTo(-0.0013, SB * ce - 0.0005, -0.006, SB * ce); c.lineTo(0.006, SB * ce); c.quadraticCurveTo(0.0013, SB * ce - 0.0005, 0.0013, (SB - 0.004) * ce); c.lineTo(0.0016, GB * ce); c.fill();
      line(g, -0.0014, GB * ce, -0.0012, (SB - 0.004) * ce, rgba('paper', 0.45), 1); line(g, 0.0014, GB * ce, 0.0012, (SB - 0.004) * ce, rgba('paper', 0.3), 1);
      c.restore();
    }
    // 잔 몸(겹친 단면의 합집합): 안쪽 벽의 엷은 빛
    c.beginPath();
    for (let i = 0; i <= 40; i++) { const Y = lerp(GT, GB, i / 40), r = rOf(Y); if (r < 2e-4) continue; c.moveTo(r, Y * ce); c.ellipse(0, Y * ce, r, Math.max(r * se, 1e-6), 0, 0, TAU); }
    c.fillStyle = rgba('paper', 0.045); c.fill();
    // 술(S-07의 본류): 액면 아래의 단면들, 액면은 속도에 따라 6° 안쪽으로 기운다
    const tilt = clamp(-g.vel * 0.105, -0.105, 0.105) * side;
    c.save(); c.beginPath();
    for (let i = 0; i <= 14; i++) { const Y = lerp(YL, GB, i / 14), r = rOf(Y); if (r < 2e-4) continue; c.moveTo(r, Y * ce); c.ellipse(0, Y * ce, r, Math.max(r * se, 1e-6), 0, 0, TAU); }
    const lg = c.createLinearGradient(0, YL * ce - RM, 0, GB * ce + 0.004); lg.addColorStop(0, rgba('brass', 0.62)); lg.addColorStop(1, mix('brass', 'cu', 0.6, 0.75));
    c.fillStyle = lg; c.fill(); c.restore();
    const rl = rOf(YL);
    c.save(); c.translate(0, YL * ce); c.rotate(tilt); c.fillStyle = mix('brass', 'paper', 0.25, 0.55); c.beginPath(); c.ellipse(0, 0, rl, Math.max(rl * se, 1e-6), 0, 0, TAU); c.fill();
    c.strokeStyle = rgba('paper', 0.35); lw(g, 1); c.stroke(); c.restore();
    // 막(뒤쪽 벽, 위에서 보면 앞쪽도): 둔덕까지 엷은 호박빛
    const halves = front > 0.02 ? [[-Math.PI / 2, Math.PI / 2, 1], [Math.PI / 2, Math.PI * 1.5, front]] : [[-Math.PI / 2, Math.PI / 2, 1]];
    if (rise > 0.01) {
      for (const [t0, t1, al] of halves) {
        c.save(); c.globalAlpha *= al; c.beginPath();
        const TH = thetas(t0, t1, n);
        TH.forEach((th, i) => { const q = wallPt(th, topY(th), e); i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); });
        for (let i = TH.length - 1; i >= 0; i--) { const q = wallPt(TH[i], YL, e); c.lineTo(q[0], q[1]); }
        c.closePath(); c.fillStyle = rgba('brass', 0.17); c.fill();
        // 둔덕: 굵어지는 띠와 윗가장자리의 빛
        if (rise > 0.6) {
          const a = smr(0.6, 1, rise);
          const path = (dy) => { c.beginPath(); TH.forEach((th, i) => { const q = wallPt(th, topY(th) + dy, e); i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }); };
          c.lineJoin = 'round'; c.lineCap = 'round';
          path(thick * 0.2); c.strokeStyle = mix('brass', 'cu', 0.45, 0.5 * a); c.lineWidth = Math.max(thick * 0.95, 1.2 * g.px); c.stroke();
          c.strokeStyle = rgba('brass', 0.45 * a); c.lineWidth = Math.max(thick * 0.5, 0.8 * g.px); c.stroke();
          path(-thick * 0.26); c.strokeStyle = rgba('paper', 0.55 * a); c.lineWidth = Math.max(thick * 0.1, 0.7 * g.px); c.stroke();
          c.lineCap = 'butt';
        }
        c.restore();
      }
    }
    // 눈물: 둔덕의 골에 맺힌 방울이 목을 늘이며 처지다가 흘러내리고, 지나간 자리에 엷은 자국이 남는다
    if (p > 0.42 && rise > 0.99) {
      for (let k = 0; k < n; k++) {
        const th = (2 * k + 1) * Math.PI / n, cz = Math.cos(th), al = cz > 0 ? 1 : front;
        if (al < 0.02) continue;
        const T = tear(k, p); if (T.b <= 0) continue;
        const yTip = ridgeY(th, yr, n, sag) + thick * 0.5;
        const hang = 0.0013 * T.form * (1 - T.fall), Yc = yTip + T.b * 0.9 + hang + (YL - 0.002 - yTip) * T.fall * T.reach;
        const q = wallPt(th, Yc, e), q0 = wallPt(th, yTip, e);
        if (!inView(g, q[0] - 0.004, q0[1] - 0.004, q[0] + 0.004, q[1] + 0.004)) continue;
        const fx = Math.max(0.25, Math.abs(cz) * ce + se * 0.8), rx = T.b * fx, ry = T.b * (ce * (1 + 0.35 * T.fall) + se * 0.8);
        if (T.fall > 0.01) {
          // 자국(벽에 남은 엷은 막): 골에서 방울 목까지 이어지는 가는 띠, 목의 너비와 맞물린다
          const neckY = q[1] - ry * (1.2 + 0.8 * T.fall), w0 = rx * 0.1, w1 = rx * 0.2;
          c.save(); c.globalAlpha *= al;
          const tg = c.createLinearGradient(0, q0[1], 0, neckY + 1e-6); tg.addColorStop(0, rgba('brass', 0.1)); tg.addColorStop(1, rgba('brass', 0.26)); c.fillStyle = tg;
          c.beginPath(); c.moveTo(q0[0] - w0, q0[1]); c.lineTo(q[0] - w1, neckY); c.lineTo(q[0] + w1, neckY); c.lineTo(q0[0] + w0, q0[1]); c.fill(); c.restore();
          bead(g, q[0], neckY, q[0], q[1], rx, ry, al, w1);
        } else bead(g, q0[0], q0[1], q[0], q[1], rx, ry, al, rx * (0.78 - 0.38 * T.form));
      }
    }
    // 향의 지도(위에서 본 잔): c(r) = c0 × exp(−r² / (4 × D × t)), t는 p에 묶인다. 선 하나 = c0의 0.2
    if (front > 0.05) {
      const f4 = 0.00009 + 0.00032 * smr(0.8, 1, p), rmax = Math.sqrt(f4 * Math.log(5));
      c.save(); c.globalAlpha *= front;
      const rg = c.createRadialGradient(0, 0, 0, 0, 0, rmax * 1.15); rg.addColorStop(0, rgba('brass', 0.3)); rg.addColorStop(1, rgba('brass', 0));
      c.fillStyle = rg; c.beginPath(); c.arc(0, 0, rmax * 1.15, 0, TAU); c.fill();
      c.setLineDash([pw(g, 5), pw(g, 4)]);
      for (const cc of [0.8, 0.6, 0.4, 0.2]) scirc(g, 0, 0, Math.sqrt(f4 * Math.log(1 / cc)), rgba('paper', 0.18 + 0.5 * cc), 1.2);
      c.setLineDash([]); c.restore();
    }
    // 유리 가장자리: 옆모습 윤곽(눕힐수록 엷게), 테, 가장 넓은 둘레(위에서)
    c.save(); c.globalAlpha *= side;
    c.strokeStyle = rgba('paper', 0.55); lw(g, 1.3); c.beginPath();
    for (const sgn of [-1, 1]) { for (let i = 0; i <= 40; i++) { const Y = lerp(GT, GB, i / 40), q = [sgn * rOf(Y), Y * ce]; i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); } }
    c.stroke();
    c.strokeStyle = rgba('paper', 0.22); lw(g, 3); c.beginPath();
    for (let i = 0; i <= 20; i++) { const Y = lerp(GT + 0.01, YL - 0.002, i / 20), x = -rOf(Y) * 0.72; i ? c.lineTo(x, Y * ce) : c.moveTo(x, Y * ce); } c.stroke();
    c.restore();
    c.strokeStyle = rgba('paper', 0.7); lw(g, 1.4); c.beginPath(); ell(c, GT, RR, e); c.stroke();
    if (front > 0.02) { c.save(); c.globalAlpha *= front; c.strokeStyle = rgba('paper', 0.3); lw(g, 1); c.beginPath(); ell(c, GT + (GB - GT) * UM, RM, e); c.stroke(); c.restore(); }
    scale(g, p, e);
  }

  // 놋쇠 각도 눈금(0°에서 시작)과 두 호. 호 끝을 도는 눈물 방울이 끝에 닿는 p 0.75에 확정
  function scale(g, p, e) {
    const c = g.c, ce = Math.cos(e), ry = (R) => Math.max(R * Math.sin(e), 1e-6), px = 1 / g.k;
    c.strokeStyle = mix('brass', 'cu', 0.35); lw(g, 2); c.beginPath(); c.ellipse(0, GT * ce, RSC, ry(RSC), 0, 0, TAU); c.stroke();
    c.beginPath();
    for (let i = 0; i < 36; i++) { const a = i * 10 * DEG, L = i % 9 === 0 ? 0.0013 : 0.0006, q0 = ringPt(a, RSC - 0.0003, e), q1 = ringPt(a, RSC + L, e); c.moveTo(q0[0], q0[1]); c.lineTo(q1[0], q1[1]); }
    c.strokeStyle = rgba('brass', 0.8); lw(g, 1); c.stroke();
    if (RR * g.k > 60) { c.save(); c.shadowColor = 'rgba(20,16,13,.95)'; c.shadowBlur = 4; for (const [a, t] of [[0, '0°'], [90, '90°'], [180, '180°'], [270, '270°']]) { const q = ringPt(a * DEG, RSC + 0.0022 + 12 * px, e); wtext(g, t, q[0], q[1] + 4 * px, 12 * px, F.mono, rgba('brass', 0.95), 'center'); } c.restore(); }
    const u = arcP(p), th = g.th('arc'), wpx = 3 + 1.6 * Math.max(0, th - 1) * 10;
    const arc = (R, A, col, wd) => { if (A <= 0 || u <= 0) return; c.lineCap = 'round'; c.beginPath(); c.ellipse(0, GT * ce, R, ry(R), 0, -Math.PI / 2, -Math.PI / 2 + A * u); c.strokeStyle = rgba('soot', 0.55); lw(g, wd + 3); c.stroke(); c.strokeStyle = col; lw(g, wd); c.stroke(); c.lineCap = 'butt'; };
    if (C25) arc(R25, A25, mix('brass', 'paper', 0.2), wpx);
    if (C23) arc(R23, A23, rgba('paper', 0.75), wpx * 0.6);
    // 호 끝을 도는 눈물 방울(자국이 호가 된다)
    if (u > 0 && u < 1) for (const [R, A] of [[R25, A25], [R23, A23]]) { if (A <= 0) continue; const q = ringPt(A * u, R, e); circ(g, q[0], q[1], Math.max(0.0005, 3 * px), rgba('paper', 0.9 * (1 - smr(0.94, 1, u)))); }
    if (!C25) { c.setLineDash([pw(g, 4), pw(g, 4)]); c.strokeStyle = rgba('paper', 0.4); lw(g, 1.5); c.beginPath(); c.ellipse(0, GT * ce, R25, ry(R25), 0, 0, TAU); c.stroke(); c.setLineDash([]); }
  }

  // ── 근경: 접사의 흐린 앞 유리(초점 밖 방울) ──
  function nearGlass(g) {
    if (g.s < 40) return;
    const c = g.c, a = smr(40, 140, g.s), r = rng(4242), W = g.W, H = g.H;
    c.save(); g.screen();
    for (let i = 0; i < 6; i++) {
      const x = W * r(), y = H * (0.55 + 0.45 * r()), rad = Math.min(W, H) * (0.06 + 0.1 * r());
      const rg = c.createRadialGradient(x, y, rad * 0.6, x, y, rad); rg.addColorStop(0, rgba('brass', 0.05 * a)); rg.addColorStop(0.85, rgba('paper', 0.1 * a)); rg.addColorStop(1, rgba('paper', 0));
      c.fillStyle = rg; c.beginPath(); c.arc(x, y, rad, 0, TAU); c.fill();
    }
    const sg = c.createLinearGradient(0, 0, W, 0); sg.addColorStop(0, rgba('paper', 0)); sg.addColorStop(0.12, rgba('paper', 0.05 * a)); sg.addColorStop(0.2, rgba('paper', 0)); c.fillStyle = sg; c.fillRect(0, 0, W, H);
    c.restore(); g.world();
  }

  // ── 카메라: 잔의 꼴과 라벨·거대한 숫자(가로 화면은 오른쪽 위, 세로 화면은 위)의 자리에서 계산 ──
  function cam9(sc, p) {
    const live = !E.stillWH, VW = live ? E.W : E.stillWH[0], VH = live ? (sc.hs || E.H) : E.stillWH[1], S = Math.min(VW, VH), vw = VW / S, port = VW < VH;
    const res = live ? botRes(sc) : 0, vhu = (VH - res) / S, lift = (s) => res / 2 / (s * S);
    const st = sc.st || {}, w = st.w || 1, yr = yR(w), n = nT(w), dim = (l, k, d) => (l && l[k]) || d;
    const e0 = elev(0), c0 = Math.cos(e0), s0 = Math.sin(e0);
    const gTop = GT * c0 - RR * s0 - 0.004, gBot = SB * c0 + FR * s0 + 0.003;
    const sA = Math.min(12, vw / 0.064, vhu / (gBot - gTop)), A = { s: sA, x: 0, y: (gTop + gBot) / 2 + lift(sA) };
    const sB = port ? Math.min(4, vw / 0.085) : Math.min(4, vw / 0.17, vhu / 0.12);
    let B = port ? { s: sB, x: 0, y: 0.045 + lift(sB) } : { s: sB, x: 0.036, y: 0.004 + lift(sB) };
    if (live && !port) {
      const k = sB * S, cw = dim(st.card, 'w', 280);
      const xg = clamp(VW / 2 - 0.036 * k, (st.bandR || 0) + RM * k + 12, VW - 10 - 0.034 * k - cw);
      const fs = Math.min(400, Math.max(72, 0.24 * VW)), gnL = VW * 0.97 - 1.25 * fs, gnB = 0.02 * VH + 0.92 * fs;
      let cy = VH / 2 - (0.004 + lift(sB)) * k;
      if (xg + 0.034 * k + cw > gnL) cy = Math.min(Math.max(cy, gnB + 8 + 0.034 * k), VH - res - 10 - 0.052 * k);
      B = { s: sB, x: (VW / 2 - xg) / k, y: (VH / 2 - cy) / k };
    }
    const th = -Math.PI / n, rr = rOf(yr), M = { s: 150, x: rr * Math.sin(th), y: yr * c0 - rr * Math.cos(th) * s0 + 0.0023 };
    // 거리4(p 0.75): 위에 테의 눈금과 두 호, 그 아래로 아치와 흘러내리는 눈물(가장 멀리 내려온 방울까지)
    const e1 = elev(0.75), c1 = Math.cos(e1), s1 = Math.sin(e1), rS = RSC + 0.0024, rG = rOf(yr) + DR;
    const dY = yr + (YL - 0.002 - yr) * 0.65 + DR, botW = dY * c1 - 0.5 * rOf(dY) * s1 + DR;
    const ringTop = GT * c1 - (RSC + 0.0022) * s1, X25 = C25 ? Math.abs(R25 * Math.sin(A25)) : 0, yE = C25 ? GT * c1 - R25 * Math.cos(A25) * s1 : ringTop;
    const gvH = port ? 0.03 * VH + Math.min(0.28 * VW, 520) + 6 : 0, gvL = VW * 0.67 - 14;
    let D4;
    if (!live) { const k = Math.min(40 * S, (VW - 20) / (2 * rG), (VH - 40) / (botW - ringTop)); D4 = { s: k / S, x: 0, y: (ringTop + botW) / 2 }; }
    else if (port) {
      const lb = dim(st.l25, 'h', 110) + dim(st.l23, 'h', 70) + 24;
      const k = Math.min(40 * S, (VW - 16) / (2 * rG), (VH - res - gvH - lb - 30) / (botW - ringTop));
      D4 = { s: k / S, x: 0, y: ringTop - (gvH + 24) / k + VH / (2 * k) };
    } else {
      // 25번 라벨은 호 끝 왼쪽 위, 테와 둔덕은 거대한 숫자 왼쪽
      const lw = dim(st.l25, 'w', 360), lh = dim(st.l25, 'h', 80);
      const k = Math.min(40 * S, (VH - res - lh - 44) / (botW - Math.min(yE, ringTop)), (gvL - lw - 10) / (rS + X25), (gvL - 10) / (rG + rS), (VW - 20) / (2 * rG));
      const lo = Math.max(lw + 10 + X25 * k, 10 + rG * k), hi = Math.min(gvL - rS * k, VW - 10 - rG * k), xc = lo <= hi ? (lo + hi) / 2 : lo;
      D4 = { s: k / S, x: (VW / 2 - xc) / k, y: Math.min(yE - (lh + 18) / k, ringTop - 24 / k) + VH / (2 * k) };
    }
    // 끝(위에서 본 잔): 가로 화면은 [두 라벨 | 잔 | 카드] 무리를 가운데에, 세로 화면은 위에서부터 거대한 숫자, 잔, 식, 카드
    let T;
    if (!live) { const sT = Math.min(6, vw / 0.07, vhu / 0.07); T = { s: sT, x: 0, y: 0 }; }
    else if (port) {
      const cardH = dim(st.card, 'h', 280), lmH = lmOn(sc) ? dim(st.lm, 'h', 40) + 6 : 0;
      const k = Math.min(6 * S, (VW - 16) / 0.062, (VH - res - gvH - 40 - lmH - cardH) / (RSC + 0.0022 + 0.0296));
      const cy = gvH + 14 + (RSC + 0.0022) * k + 14;
      T = { s: k / S, x: 0, y: (VH / 2 - cy) / k };
    } else {
      const sT = Math.min(6, vw / 0.2, vhu / 0.13), k = sT * S;
      const left = Math.min(-X25 * k - 4 - dim(st.l25, 'w', 360), -(R25 + 0.0012) * k - 6 - dim(st.l23, 'w', 300)), right = 0.034 * k + dim(st.card, 'w', 280);
      T = { s: sT, x: (left + right) / 2 / k, y: 0.004 + lift(sT) };
    }
    const keys = [[0, A], [0.1, A], [0.2, B], [0.33, B], [0.43, M], [0.56, { s: 150, x: M.x + 0.0006, y: M.y + 0.0004 }], [0.65, D4], [0.8, D4], [0.93, T], [1, T]];
    return camAt(keys.map(([q, k]) => [q, distOf(k.s), k.x, k.y]), p);
  }

  SC['S-09'] = {
    init(sc) {
      const st = sc.st; st.w = 1; st.swT = null;
      // 시음 카드: 향·맛·여운(낱말 하나씩, 「자가 품평」)과 '원문에 없던 향' 칸. 목록은 카드 안에 숨겨 두고 그 줄 수를 센다
      const li = (r) => `<li><b data-t="body">${esc(r[0])}</b> — <span data-t="body">${esc(r[1])}</span></li>`;
      const list = `<p class="s9how" data-t="body">${esc(NOSING.how)}</p><h5>원문에 없던 말</h5><ol>${NOSING.added.map(li).join('')}</ol><h5>세진 말</h5><ol>${NOSING.strong.map(li).join('')}</ol>`;
      const rows = ['향', '맛', '여운'].map((k, i) => `<p class="s9r" data-r="${i}"><span class="s9k">${k}</span><span class="s9v" data-t="body">${esc(NOSE_CARD[i])}</span></p>`).join('');
      st.card = addLab(sc, `<div class="s9card"><p class="s9h">시음 카드 <small>S-07의 본류</small></p>${rows}<p class="s9r s9x" data-r="3"><span class="s9k" data-t="deco">${esc(D.copy.DECO2['S-09'])}</span><button type="button" class="s9b">펼치기</button></p><p class="s9n"></p><p class="s9m">${selfmark('「자가 품평」')} 향·맛·여운</p><div class="s9list" hidden>${list}</div></div>`,
        { a: [0.034, -0.034], cls: 'wide s9c', vis: (p2, s) => camFor(s, p2).s < 9 });
      const L = $('.s9list', st.card.el), ols = L.querySelectorAll('ol'), nA = ols[0].children.length, nS = ols[1].children.length;
      $('.s9n', st.card.el).innerHTML = `${clab(`없던 말 ${nA} · 세진 말 ${nS}`, '카드의 못')}<span class="s9nails" aria-hidden="true">${'<i></i>'.repeat(nA + nS)}</span>`;
      $('.s9b', st.card.el).addEventListener('click', (ev) => { E.hands++; note(sc, `<h4>${esc(D.copy.DECO2['S-09'])}</h4>${L.innerHTML.replace(/data-t="body"/g, 'data-t="body-dup"')}`, ev.currentTarget); });
      // 두 호의 끝: 시험 이름·조건·측정 주체·발표일
      const endOn = (p2) => (p2 > 0.74 && p2 < 0.84) || (p2 > 0.95 && E.W >= (sc.hs || E.H));
      st.l25 = addLab(sc, C25 ? vlab(25, `${C25.v.score}%`, { fact: true, sub: `바깥 호 = 점수 ÷ 만점 × 360°(0°에서) · ${C25.v.test} · ${C25.v.cond} · ${C25.v.date} 발표` }) : ulab('호', '25번 못 찾음'), { cls: 'wide s9e', vis: endOn });
      st.l23 = C23 ? addLab(sc, vlab(23, `순점수 ${C23.v.score}`, { sub: `안쪽 호 · ${C23.v.test} · 척도 ${C23.v.min}-${C23.v.max} · ${DOC(C23.src[0]).date} 발표` }), { cls: 'wide s9e', vis: endOn }) : null;
      // 설명용 식
      st.lf = addLab(sc, ilab('<span>막 높이 H = H0 × (ω / ω0)²</span>'), { a: [0.034, -0.034], cls: 'wide s9e s9i', vis: (p2) => p2 > 0.22 && p2 < 0.36 });
      st.lt = addLab(sc, ilab('<span>눈물 n = floor(2πR / λ) = <i class="s9nn"></i>줄 · λ = 2π × √2 × r</span>'), { a: [0, YL], cls: 's9i', f: () => [-(st.lt.w || 200) / 2, -(st.lt.h || 24) - 14], vis: (p2) => p2 > 0.58 && p2 < 0.7 });
      st.lm = addLab(sc, ilab('<span>향의 농도 c(r) = c0 × exp(−r² / 4Dt) · 점선 하나 = c0의 0.2</span>'), { a: [0, RM + 0.007], cls: 'wide s9e s9i', vis: (p2, s2) => p2 > 0.95 && lmOn(s2) });
      // 손: 잔을 가로로 끌어 돌린다(←/→). 돌린 세기가 막의 높이를, 막의 높이가 눈물 수를 정한다
      const setW = (v) => { v = clamp(Math.round(v * 10) / 10, 0.6, 1.4); if (v === st.w) return; st.w = v; st.swT = E.t; st.dirty = true; if (st.sl && st.sl.get() !== Math.round(v * 100)) st.sl.set(Math.round(v * 100)); };
      st.sl = ctlSlider(sc, { label: '잔 돌리기 세기', min: 60, max: 140, step: 10, val: 100, fmt: (v) => `${v}%`, on: (v) => setW(v / 100) });
      const hh = addHot(sc, '잔 돌리기: 가로로 끌거나 ←/→', { a: [0, 0.004], cls: 'g9', html: '<span aria-hidden="true">↔</span>', vis: (p2, s) => camFor(s, p2).s < 14 && p2 < 0.84 });
      let dr = null;
      hh.el.addEventListener('pointerdown', (ev) => { dr = { x: ev.clientX, w: st.w }; hh.el.setPointerCapture(ev.pointerId); });
      hh.el.addEventListener('pointermove', (ev) => { if (dr) setW(dr.w + (ev.clientX - dr.x) / 220); });
      const end = () => { if (dr) { dr = null; E.hands++; } };
      hh.el.addEventListener('pointerup', end); hh.el.addEventListener('pointercancel', end);
      hh.el.addEventListener('keydown', (ev) => { if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') { setW(st.w + (ev.key === 'ArrowRight' ? 0.1 : -0.1)); E.hands++; ev.preventDefault(); } });
      st.rowOn = [];
    },
    update(sc, p) {
      const st = sc.st, e = elev(p), port = (E.W < (sc.hs || E.H));
      // 카드 칸이 차례로 적힌다(향 0.22, 맛 0.5, 여운 0.72, 원문에 없던 향 0.86)
      const on = [0.22, 0.5, 0.72, 0.86].map((t) => E.rm || p >= t);
      on.forEach((v, i) => { if (st.rowOn[i] !== v) { st.rowOn[i] = v; const r = $(`.s9r[data-r="${i}"]`, st.card.el); r.classList.toggle('on', v); if (i === 3) $('.s9n', st.card.el).classList.toggle('on', v); } });
      const VH = sc.hs || E.H, key = E.W + 'x' + VH;
      if (st.bk !== key && !E.rm) {
        st.bk = key; const b = $('.band', sc.el);
        if (b) { const L = sc.row.len[E.mob ? 1 : 0], top = parseFloat(b.style.getPropertyValue(E.mob ? '--bt-m' : '--bt-d')) || 0; st.bandR = b.getBoundingClientRect().right; st.bandB = (top - 0.25 * (L - 100)) * VH / 100 + b.offsetHeight; }
      }
      // 카드 자리: 가로 화면은 잔 오른쪽(위에서 볼 때는 조금 내려 거대한 숫자를 비킨다), 세로 화면은 잔 아래(옆에서 볼 때는 한 줄 띠가 지나갈 틈을 두고, 위에서 볼 때는 향의 지도 식 아래)
      const ce = Math.cos(e), se = Math.sin(e), tv = smr(0.88, 0.95, p);
      if (port) {
        st.card.ax = 0; st.card.ay = Math.max(SB * ce + FR * se + 0.006, 0.0296 * se);
        const cB = camFor(sc, 0.25), kB = cB.s * Math.min(E.W, VH), e25 = elev(0.25), yB = VH / 2 + (SB * Math.cos(e25) + FR * Math.sin(e25) + 0.006 - cB.y) * kB;
        const gap = clamp((st.bandB || 0) + 10 - yB, 6, Math.max(6, VH - botRes(sc) - (st.card.h || 280) - yB));
        st.card.f = () => [-(st.card.w || 280) / 2, gap * (1 - tv) + (6 + (lmOn(sc) ? (st.lm.h || 40) + 6 : 0)) * tv];
        st.lm.ax = 0; st.lm.ay = 0.0296; st.lm.f = () => [-(st.lm.w || 200) / 2, 6];
      } else {
        st.card.ax = 0.034; st.card.ay = -0.034 + 0.008 * tv; st.card.f = null;
        st.lm.ax = 0.034; st.lm.ay = st.card.ay; st.lm.f = () => [0, (st.card.h || 280) + 10];
      }
      // 막 높이 식: 가로 화면은 카드 아래, 세로 화면은 잔 위
      if (port) { st.lf.ax = 0; st.lf.ay = GT * ce - 0.006; st.lf.f = () => [-(st.lf.w || 200) / 2, -(st.lf.h || 30)]; }
      else { st.lf.ax = 0.034; st.lf.ay = -0.034; st.lf.f = () => [0, (st.card.h || 260) + 10]; }
      // 눈물 수 식: 뒤쪽 가운데 둔덕 위
      st.lt.ay = yR(st.w) * ce - rOf(yR(st.w)) * se;
      // 두 호의 끝: 가로 화면은 25번이 호 끝 왼쪽 위, 23번은 바깥 테 아래(옆에서) 또는 바깥 테 왼쪽(위에서). 세로 화면은 화면 아래쪽에 쌓는다
      const q25 = ringPt(A25, R25, e), q23 = ringPt(A23, R23, e), topv = p > 0.9;
      if (port) {
        st.l25.sx = () => 8; st.l25.sy = (R) => R.h - botRes(sc) - (st.l23 ? st.l23.h + 8 : 0) - st.l25.h - 8;
        if (st.l23) { st.l23.sx = () => 8; st.l23.sy = (R) => R.h - botRes(sc) - st.l23.h - 8; }
      } else {
        st.l25.sx = st.l25.sy = null; st.l25.ax = C25 ? q25[0] : 0; st.l25.ay = C25 ? q25[1] : GT * ce;
        st.l25.f = () => [-(st.l25.w || 360) - 4, -(st.l25.h || 80) - 12];
        if (st.l23) {
          st.l23.sx = st.l23.sy = null;
          if (topv) { st.l23.ax = -(R25 + 0.0012); st.l23.ay = q23[1]; st.l23.f = () => [-(st.l23.w || 300) - 6, -(st.l23.h || 60) / 2]; }
          else { st.l23.ax = q23[0]; st.l23.ay = GT * ce + R25 * se; st.l23.f = () => [-(st.l23.w || 300) + 20, 10]; }
        }
      }
      const n = nT(st.w); if (st.nn !== n) { st.nn = n; $('.s9nn', st.lt.el).textContent = String(n); }
      if (st.swT != null && E.t - st.swT < 1.8) st.dirty = true;
    },
    cam(sc, p) { return cam9(sc, p); },
    // 거대한 숫자 09는 접사 전에 엷어진다(방울과 눈물을 가리지 않게)
    gnXf(sc, b) { return b.el.classList.contains('gn') ? { m: 1, a: 1 - smr(0.3, 0.4, sc.pL.near), cx: 0, cy: 0 } : null; },
    far(g, p) { room(g, elev(p)); },
    mid(g, p, sc) { glass(g, p, sc.st); },
    near(g) { nearGlass(g); },
    cuts: [0, 0.25, 0.5, 0.75, 1],
    cutCap: (i) => ['고요한 튤립 잔과 0°의 각도 눈금', '한 번 돈 잔의 액막과 시음 카드', '둔덕에 맺히는 방울', '아치로 흘러내리는 눈물과 두 호', '위에서 본 잔과 향의 지도'][i]
  };
})();
