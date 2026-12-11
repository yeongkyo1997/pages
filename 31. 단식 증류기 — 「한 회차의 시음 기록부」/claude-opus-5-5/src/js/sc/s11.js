// ── S-11 공비점: 더 줄일 수 없는 자리 ───────────────────────────────────
// 월드(거리1): 증류동 지붕을 뚫고 솟은 정류탑. 바닥 가까이 점검 유리가 있어 안쪽의 접시와 버블 캡이 보이고,
// 그 유리에 매케이브-틸레 선도가 새겨져 있다(축 0-1, 평형 곡선은 공비점 xa에서 대각선과 만난다).
// p는 그어진 이론단의 수다(설명용). 계단은 운전선과 평형 곡선을 번갈아 읽어 공비점으로 다가가고 |xa − x| < 0.001에서 멈춘다.
// 끝(거리5)에 토큰 한 방울이 맺히고 22번 값만큼 글자 알갱이가 찬다(p 0.9 문턱). 곁에 S-10의 4차 판과 더 졸인 문장.
(function () {
  const FLOOR = 0.42, TW = 0.2, SEC = 0.03, PORTX = -0.075, PORTR = 0.0055, NPORT = 16;      // 바닥, 탑 너비, 단 높이, 접시 창
  const WX0 = -0.05, WX1 = 0.07, WY0 = FLOOR - 6 * SEC, WY1 = FLOOR - 2 * SEC, WFR = 0.007;   // 점검 유리(셋째-여섯째 단 앞)와 테
  const DS = 0.094, DX0 = WX0 + 0.016, DY0 = WY1 - 0.016;                                    // 선도: 축 0-1을 월드 DS에
  const RIDGE = -0.1, PITCH = 0.35, RT = 0.034;                                              // 지붕 용마루·물매·두께
  const XA = 0.89, AA = 3, X0 = 0.12, RD = 0.25 / 150;                                       // 공비점·곡선 세기·계단 시작(설명용), 방울 반지름(거리5에서 짧은 변의 1/4)
  const CAPX = [-0.025, 0.01, 0.045], CAPW = 0.014, MDECK = FLOOR - 3 * SEC;                 // 버블 캡 자리, 접사로 보는 접시
  const C22 = isFilled(22) ? CELL(22) : null;
  const DXw = (x) => DX0 + x * DS, DYw = (y) => DY0 - y * DS;
  // 평형 곡선 y = x + a × x × (1 − x) × (xa − x)(설명용)
  const eq = (x) => x + AA * x * (1 - x) * (XA - x);
  const roofY = (x) => RIDGE + PITCH * Math.abs(x);
  const mOn = (p) => smr(0.36, 0.42, p) - smr(0.56, 0.62, p);          // 접사(버블 캡)에 있는 정도
  const lit = (j, n) => smr(j + 0.3, j + 1, n);                         // j번째 접시: 그 단을 그으면 밝아진다

  // ── 계단: 운전선에서 위로 평형 곡선, 옆으로 운전선(R마다 한 번) ──
  let SK = { R: -1 };
  function stepsOf(R) {
    if (SK.R === R) return SK;
    const m = R / (R + 1), b = XA / (R + 1), s = []; let x = X0;
    for (let i = 0; i < 400; i++) {
      const y0 = m * x + b, y1 = eq(x); if (y1 <= y0) break;
      const x1 = (y1 - b) / m; s.push([x, y0, y1, x1]);
      if (Math.abs(XA - x1) < 0.001) break;
      x = x1;
    }
    SK = { R, m, b, s, N: s.length }; return SK;
  }
  // 그은 단 수: 거리2에서 첫 여섯 단, 접사 동안 멈추고, 거리3에서 거의 다, 거리5로 가며 나머지(설명용)
  function drawnOf(p, N) {
    const nB = Math.min(6, N), nC = Math.max(nB, N - 4);
    if (p <= 0.18) return 0;
    if (p <= 0.34) return nB * inv(0.18, 0.34, p);
    if (p <= 0.6) return nB;
    if (p <= 0.8) return lerp(nB, nC, inv(0.6, 0.8, p));
    return lerp(nC, N, inv(0.8, 0.86, p));
  }

  // ── 자리(화면비마다 한 번) ──
  let LC = { key: '' };
  function lay(sc) {
    const live = !E.stillWH, VW = live ? E.W : E.stillWH[0], VH = live ? ((sc && sc.hs) || E.H) : E.stillWH[1], res = live ? botRes(sc) : 0;
    const key = VW + 'x' + VH + 'x' + res; if (LC.key === key) return LC;
    const S = Math.min(VW, VH), port = VW < VH * 0.9, vh = VH / S, vhu = (VH - res) / S;
    // 거리1: 바닥이 쓸 수 있는 높이의 93%에 서고, 탑 꼭대기와 증기관은 화면 위 가장자리 안쪽(세로 화면일수록 높은 탑)
    const yTop = FLOOR - 0.93 * vhu, yc = yTop + vh / 2, TOPY = yTop + 0.14;
    LC = { key, live, VW, VH, S, res, port, vhu, yTop, yc, TOPY, xc: port ? 0 : 0.04 };
    return LC;
  }

  // ── 카메라: 거리1(탑) → 거리2(접시 창과 선도) → 거리4(버블 캡) → 거리3(공비점 가까이) → 거리5(토큰 한 방울) ──
  function cam11(sc, p) {
    const L = lay(sc), { VW, VH, S, res, port, live } = L, st = sc.st || {}, VHu = VH - res;
    const fH = (st.lf && st.lf.h) || 70;
    const A = { s: 1, x: L.xc, y: L.yc };
    // 거리2: 접시 창 줄과 점검 유리 전체. 넓은 화면은 한 줄 띠 오른쪽, 세로 화면은 식 라벨 아래(띠가 아래쪽을 지난다)
    const bx0 = -TW / 2 - 0.014, bx1 = WX1 + 0.016, by0 = WY0 - 0.03, by1 = FLOOR + 0.012, bw = bx1 - bx0, bh = by1 - by0;
    const topB = 12 + fH + 12;
    let sB = Math.min(4, (VW - 24) / (bw * S), (VHu - (port && live ? topB : 0) - 24) / (bh * S)), left = null;
    if (live && !port) { const bandR = st.bandR || (0.03 * VW + Math.min(476, 0.46 * VW)), s2 = Math.min(sB, (VW - bandR - 28) / (bw * S)); if (s2 >= 3) { sB = s2; left = bandR + 16; } }
    const kB = sB * S; if (left == null) left = (VW - bw * kB) / 2;
    const top = port && live ? topB : (VHu - bh * kB) / 2;
    const B = { s: sB, x: bx0 + (VW / 2 - left) / kB, y: by0 + (VH / 2 - top) / kB };
    // 거리4: 넷째 단 접시의 가운데 버블 캡. 넓은 화면은 한 줄 띠 오른쪽, 세로 화면은 아래쪽(띠가 위쪽을 지난다)
    const kM = 40 * S, ch2 = CAPW / 2 * kM, bR = st.bandR || (0.03 * VW + Math.min(476, 0.46 * VW));
    const mX = port || !live ? VW / 2 : Math.min(VW - ch2 - 12, Math.max(VW / 2, bR + 16 + ch2)), mY = port && live ? 0.72 * VHu : VHu / 2;
    const M = { s: 40, x: CAPX[1] + (VW / 2 - mX) / kM, y: MDECK - 0.0072 + (VH / 2 - mY) / kM };
    // 거리3: 선도의 오른쪽 위(계단이 공비점에 모인다). 식 라벨은 아래에 둔다
    const cx0 = DXw(0.55), cx1 = DXw(0.97), cy0 = DYw(0.95), cy1 = DYw(0.62), cw = cx1 - cx0, ch = cy1 - cy0, av = VHu - fH - 36;
    const sC = Math.min(12, (VW - 24) / (cw * S), av / (ch * S)), kC = sC * S;
    const topC = port ? Math.max(12, av - ch * kC) : Math.max(12, (av - ch * kC) / 2);
    const C = { s: sC, x: (cx0 + cx1) / 2, y: cy0 + (VH / 2 - topC) / kC };
    // 거리5: 공비점의 방울. 넓은 화면은 왼쪽(오른쪽 위에 주 수치), 세로 화면은 주 수치 아래
    const kF = 150 * S, rp = RD * kF;
    const gv = live && sc.gnBox ? sc.gnBox.find((b) => b.el.classList.contains('gv')) : null, gvB = gv ? gv.y + gv.h : 0.18 * VHu;
    let fx = VW / 2, fy = VHu / 2;
    if (live) {
      if (port && VW <= 560) { fx = rp + 10; fy = Math.min(VHu - rp - 12, gvB + 14 + rp); }   // 좁은 세로 화면: 방울은 왼쪽, 곁 칸에 출처와 기준물
      else if (port) fy = Math.min(VHu - rp - 150, gvB + 18 + rp); else fx = Math.max(rp + 24, 0.36 * VW);
    }
    if (sc.st) sc.st.FP = { fx, fy, rp, gvB };
    const Fv = { s: 150, x: DXw(XA) + (VW / 2 - fx) / kF, y: DYw(XA) + (VH / 2 - fy) / kF };
    const keys = [[0, A], [0.08, { s: 1, x: A.x, y: A.y + 0.01 }], [0.18, B], [0.34, { s: sB, x: B.x, y: B.y - 0.003 }], [0.42, M], [0.56, { s: 40, x: M.x + 0.0005, y: M.y }],
      [0.64, C], [0.76, { s: sC, x: C.x + 0.001, y: C.y - 0.001 }], [0.82, Fv], [1, Fv]];
    return camAt(keys.map(([q, v]) => [q, distOf(v.s), v.x, v.y]), p);
  }

  // ── 그림: 원경(하늘과 먼 지붕은 원경의 시차, 지붕 단면과 안벽은 탑과 같은 자리) ──
  function sky(g, L) {
    const c = g.c, gr = c.createLinearGradient(0, L.yTop - 0.4, 0, 0.25);
    gr.addColorStop(0, mix('soot', 'ink', 0.3)); gr.addColorStop(0.6, mix('ink', 'cu', 0.16)); gr.addColorStop(1, mix('cu', 'brass', 0.3));
    c.fillStyle = gr; c.fillRect(g.x0, g.y0, g.x1 - g.x0, g.y1 - g.y0);
    if (g.s > 2.4) return;
    const a0 = 1 - smr(1.3, 2.4, g.s), r = rng(1111);
    for (let i = 0; i < 90; i++) {
      const x = -2.2 + r() * 4.4, y = L.yTop - 0.5 + r() * (0.4 - L.yTop), s = 0.5 + r() * 1.1, a = (0.15 + r() * 0.45) * a0 * (1 - smr(-0.3, 0.05, y));
      if (a > 0.02 && inView(g, x, y, x, y)) circ(g, x, y, pw(g, s), rgba('paper', a));
    }
    // 먼 지붕들과 굴뚝
    const rr = rng(2222); c.fillStyle = mix('soot', 'ink', 0.55); c.beginPath(); c.moveTo(-3, 0.7); let x = -3;
    while (x < 3) {
      const w = 0.09 + rr() * 0.17, h = 0.02 + rr() * 0.07, base = 0.06 + rr() * 0.05;
      c.lineTo(x, base); c.lineTo(x + w * 0.5, base - h); c.lineTo(x + w, base);
      if (rr() < 0.3) { const cx = x + w * 0.72; c.lineTo(cx, base); c.lineTo(cx, base - h - 0.05); c.lineTo(cx + 0.018, base - h - 0.05); c.lineTo(cx + 0.018, base); }
      x += w;
    }
    c.lineTo(3, 0.7); c.closePath(); c.fill();
  }
  function bricks(g, x0, x1, y0, y1) {
    const c = g.c, bh = 0.028, bw = 0.064, r0 = Math.floor(y0 / bh), r1 = Math.ceil(y1 / bh);
    if (r1 - r0 > 90 || (x1 - x0) / bw > 140) return;
    for (let r = r0; r < r1; r++) {
      const off = (r & 1) ? bw / 2 : 0, j0 = Math.floor((x0 - off) / bw), j1 = Math.ceil((x1 - off) / bw);
      for (let j = j0; j <= j1; j++) { const h = hash2(j * 5 + 11, r * 17 + 3); if (h > 0.6) rect(g, j * bw + off, r * bh, bw, bh, h > 0.87 ? rgba('cu', 0.07) : rgba('paper', 0.025)); }
    }
    c.strokeStyle = rgba('soot', 0.55); lw(g, 1); c.beginPath();
    for (let r = r0; r <= r1; r++) {
      const y = r * bh; c.moveTo(x0, y); c.lineTo(x1, y);
      const off = (r & 1) ? bw / 2 : 0, j0 = Math.floor((x0 - off) / bw), j1 = Math.ceil((x1 - off) / bw);
      for (let j = j0; j <= j1; j++) { const x = j * bw + off; c.moveTo(x, y); c.lineTo(x, y + bh); }
    }
    c.stroke();
  }
  function house(g) {
    const c = g.c, x0 = g.x0 - 0.02, x1 = g.x1 + 0.02, yb = Math.max(g.y1, FLOOR) + 0.02;
    // 지붕 밑 안벽(벽돌)과 끓는 접시의 빛
    c.save(); c.beginPath(); c.moveTo(x0, roofY(x0) + RT); c.lineTo(0, RIDGE + RT); c.lineTo(x1, roofY(x1) + RT); c.lineTo(x1, FLOOR); c.lineTo(x0, FLOOR); c.closePath(); c.clip();
    const yw = Math.max(g.y0, RIDGE);
    if (yw < FLOOR) {
      rect(g, x0, yw, x1 - x0, FLOOR - yw, mix('ink', 'soot', 0.45));
      bricks(g, x0, x1, yw, Math.min(g.y1, FLOOR));
      const gl = c.createRadialGradient(0.01, 0.3, 0.01, 0.01, 0.3, 0.45); gl.addColorStop(0, rgba('brass', 0.22)); gl.addColorStop(1, rgba('brass', 0));
      c.fillStyle = gl; c.fillRect(x0, yw, x1 - x0, FLOOR - yw);
    }
    c.restore();
    door(g);
    // 지붕 단면(기와 금과 서까래 끝)
    if (g.y0 < roofY(g.x0) + RT || g.y0 < roofY(g.x1) + RT) {
      c.beginPath(); c.moveTo(x0, roofY(x0)); c.lineTo(0, RIDGE); c.lineTo(x1, roofY(x1)); c.lineTo(x1, roofY(x1) + RT); c.lineTo(0, RIDGE + RT); c.lineTo(x0, roofY(x0) + RT); c.closePath();
      c.fillStyle = mix('soot', 'ink', 0.32); c.fill();
      c.strokeStyle = rgba('paper', 0.16); lw(g, 1.2); c.beginPath(); c.moveTo(x0, roofY(x0)); c.lineTo(0, RIDGE); c.lineTo(x1, roofY(x1)); c.stroke();
      c.strokeStyle = rgba('soot', 0.8); lw(g, 1); c.beginPath();
      for (let x = Math.ceil(x0 / 0.03) * 0.03; x < x1; x += 0.03) { const y = roofY(x); c.moveTo(x, y + 0.002); c.lineTo(x + (x < 0 ? 0.012 : -0.012), y + 0.002 + 0.012 * PITCH + 0.008); }
      c.stroke();
      for (let x = Math.ceil(x0 / 0.09) * 0.09; x < x1; x += 0.09) { if (Math.abs(x) < 0.13) continue; rect(g, x - 0.006, roofY(x) + RT - 0.004, 0.012, 0.012, mix('soot', 'cu', 0.18)); }
    }
    // 바닥
    if (g.y1 > FLOOR) {
      rect(g, x0, FLOOR, x1 - x0, yb - FLOOR, mix('soot', 'ink', 0.3));
      c.strokeStyle = rgba('soot', 0.6); lw(g, 1); c.beginPath(); for (let y = FLOOR + 0.03; y < yb; y += 0.03) { c.moveTo(x0, y); c.lineTo(x1, y); } c.stroke();
      rect(g, x0, FLOOR, x1 - x0, pw(g, 1.5), rgba('paper', 0.12));
    }
  }

  // 정류탑 옆 출입구(충전실로 통하는 문): 돌 문설주와 상인방, 안쪽은 어둠 위로 먼 등빛이 덮여 내린다
  const DOOR = { x0: -0.3, x1: -0.19, y0: 0.285 };
  function door(g) {
    const { x0, x1, y0 } = DOOR; if (!inView(g, x0 - 0.02, y0 - 0.03, x1 + 0.02, FLOOR)) return;
    const c = g.c, gr = c.createLinearGradient(0, y0, 0, FLOOR); gr.addColorStop(0, mix('soot', 'ink', 0.15)); gr.addColorStop(0.7, mix('soot', 'ink', 0.4)); gr.addColorStop(1, mix('ink', 'paper', 0.08));
    rect(g, x0, y0, x1 - x0, FLOOR - y0, gr);
    const lg = c.createRadialGradient((x0 + x1) / 2 + 0.02, FLOOR - 0.03, 0.005, (x0 + x1) / 2 + 0.02, FLOOR - 0.03, 0.09); lg.addColorStop(0, rgba('paper', 0.07)); lg.addColorStop(1, rgba('paper', 0));
    c.fillStyle = lg; c.fillRect(x0, y0, x1 - x0, FLOOR - y0);
    for (const [a, b] of [[x0 - 0.012, x0], [x1, x1 + 0.012]]) { rect(g, a, y0 - 0.012, b - a, FLOOR - y0 + 0.012, mix('soot', 'paper', 0.16)); for (let y = y0; y < FLOOR; y += 0.026) line(g, a, y, b, y, rgba('soot', 0.6), 1); }
    rect(g, x0 - 0.016, y0 - 0.02, x1 - x0 + 0.032, 0.012, mix('soot', 'paper', 0.2)); rect(g, x0 - 0.016, y0 - 0.02, x1 - x0 + 0.032, 0.0015, rgba('paper', 0.18));
    rect(g, x0, FLOOR - 0.004, x1 - x0, 0.004, mix('soot', 'paper', 0.22));
  }

  // ── 그림: 중경(탑, 접시 창, 점검 유리 안쪽의 접시와 버블 캡) ──
  function port(g, x, y, lt) {
    const c = g.c, r = PORTR;
    if (lt > 0.01) { const gw = c.createRadialGradient(x, y, r * 0.6, x, y, r * 3.4); gw.addColorStop(0, rgba('brass', 0.34 * lt)); gw.addColorStop(1, rgba('brass', 0)); c.fillStyle = gw; c.beginPath(); c.arc(x, y, r * 3.4, 0, TAU); c.fill(); }
    circ(g, x, y, r + 0.0018, mix('brass', 'cu', 0.55));
    c.strokeStyle = rgba('soot', 0.75); lw(g, 1); c.beginPath(); c.arc(x, y, r + 0.0018, 0, TAU); c.stroke();
    const gg = c.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
    gg.addColorStop(0, mix('soot', 'brass', 0.12 + 0.8 * lt)); gg.addColorStop(1, mix('soot', 'cu', 0.08 + 0.45 * lt));
    c.fillStyle = gg; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    c.strokeStyle = rgba('paper', 0.35); lw(g, 1.2); c.beginPath(); c.arc(x, y, r * 0.72, Math.PI * 1.1, Math.PI * 1.45); c.stroke();
  }
  function tower(g, L, n) {
    const c = g.c, x0 = -TW / 2, x1 = TW / 2, top = L.TOPY;
    if (!inView(g, x0 - 0.05, top - 0.12, x1 + 0.6, FLOOR + 0.02)) return;
    // 증기관: 돔에서 오른쪽으로 꺾여 지붕 속 응축기로 내려간다
    c.lineCap = 'round';
    c.strokeStyle = rgba('soot', 0.85); c.lineWidth = 0.03; c.beginPath(); c.moveTo(0, top - 0.02); c.quadraticCurveTo(0, top - 0.09, 0.1, top - 0.09); c.lineTo(0.42, top - 0.09); c.quadraticCurveTo(0.5, top - 0.09, 0.5, top - 0.01); c.lineTo(0.5, roofY(0.5) + 0.01); c.stroke();
    c.strokeStyle = mix('cu', 'soot', 0.22); c.lineWidth = 0.024; c.stroke();
    c.strokeStyle = mix('cu', 'paper', 0.25, 0.5); c.lineWidth = 0.005; c.beginPath(); c.moveTo(-0.006, top - 0.03); c.quadraticCurveTo(-0.006, top - 0.096, 0.1, top - 0.096); c.lineTo(0.42, top - 0.096); c.stroke();
    c.lineCap = 'butt';
    // 몸통과 돔
    c.fillStyle = cuGrad(g, x0, x1, 0.08); c.fillRect(x0, top + 0.03, TW, FLOOR - top - 0.03);
    c.beginPath(); c.moveTo(x0, top + 0.031); c.quadraticCurveTo(x0, top - 0.02, 0, top - 0.025); c.quadraticCurveTo(x1, top - 0.02, x1, top + 0.031); c.closePath(); c.fill();
    // 단 이음 테와 볼트
    for (let j = 0; ; j++) {
      const y = FLOOR - SEC * j; if (y < top + 0.03) break;
      if (y < g.y0 - 0.01 || y > g.y1 + 0.01) continue;
      rect(g, x0 - 0.004, y - 0.0022, TW + 0.008, 0.0044, mix('cu', 'soot', 0.45)); rect(g, x0 - 0.004, y - 0.0022, TW + 0.008, 0.0008, rgba('paper', 0.18));
      if (g.k * 0.0016 > 2) for (let b = 0; b < 9; b++) { const bx = x0 + 0.004 + b * (TW - 0.008) / 8; circ(g, bx, y, 0.0011, mix('soot', 'cu', 0.3)); circ(g, bx - 0.0003, y - 0.0003, 0.0004, rgba('paper', 0.35)); }
    }
    // 지붕을 지나는 자리의 깃
    const fy = roofY(0.13);
    if (inView(g, -0.14, RIDGE - 0.03, 0.14, fy + 0.02)) {
      poly(g, [-0.14, roofY(0.14) + 0.003, -0.1, RIDGE - 0.006, 0.1, RIDGE - 0.006, 0.14, roofY(0.14) + 0.003], mix('soot', 'paper', 0.14));
      rect(g, x0 - 0.006, RIDGE - 0.02, TW + 0.012, 0.014, mix('soot', 'cu', 0.25)); rect(g, x0 - 0.006, RIDGE - 0.02, TW + 0.012, 0.002, rgba('paper', 0.2));
    }
    // 접시 창: 그은 이론단 하나마다 하나씩 밝아진다(지붕 밑 열여섯 단)
    for (let j = 0; j < NPORT; j++) { const y = FLOOR - SEC * (j + 0.5); if (inView(g, PORTX - 0.03, y - 0.03, PORTX + 0.03, y + 0.03)) port(g, PORTX, y, lit(j, n)); }
    // 받침
    rect(g, x0 - 0.025, FLOOR - 0.014, TW + 0.05, 0.014, mix('soot', 'paper', 0.2)); rect(g, x0 - 0.025, FLOOR - 0.014, TW + 0.05, 0.0012, rgba('paper', 0.2));
  }
  // 버블 캡 하나: 굴뚝 위에 엎은 잔, 치마 아래 틈으로 증기가 빠져 액체를 거품으로 뒤집는다
  function cap(g, x, d, lq, lt, det, ph, seed) {
    const c = g.c, w = CAPW / 2, top = d - 0.0135, sk = d - 0.0025, rs = 0.0028, ns = 9;
    rect(g, x - rs, d - 0.0105, 2 * rs, 0.0105, mix('cu', 'soot', 0.5));
    c.fillStyle = cuGrad(g, x - w, x + w, 0.12); c.beginPath(); c.moveTo(x - w, sk); c.lineTo(x - w, top + 0.002); c.quadraticCurveTo(x - w, top - 0.0012, x, top - 0.0012); c.quadraticCurveTo(x + w, top - 0.0012, x + w, top + 0.002); c.lineTo(x + w, sk); c.closePath(); c.fill();
    c.strokeStyle = rgba('soot', 0.6); lw(g, 1); c.stroke();
    // 틈
    for (let s = 0; s < ns; s++) { const sx = x - w + (s + 0.5) * (2 * w) / ns, sw = 2 * w / ns * 0.46; rect(g, sx - sw / 2, sk - 0.003, sw, 0.003, mix('soot', 'brass', 0.3 * lt)); }
    if (!det) return;
    // 틈에서 나온 증기 방울(스크롤로 오른다)
    const r = rng(seed);
    for (let s = 0; s < ns; s++) {
      const sx = x - w + (s + 0.5) * (2 * w) / ns, side = (sx - x) / w;
      for (let b = 0; b < 3; b++) {
        const sp = 0.8 + r() * 0.5, t = ((ph * sp + r()) % 1 + 1) % 1, wob = Math.sin(t * 9 + s) * 0.0003;
        const bx = sx + side * 0.0028 * t + wob, by = lerp(sk - 0.0016, lq + 0.0004, Math.pow(t, 0.8)), br = 0.00024 + 0.00062 * t, a = 0.75 * (1 - smr(0.82, 1, t)) * smr(0, 0.08, t);
        if (a < 0.03) continue;
        c.fillStyle = rgba('paper', 0.13 * a); c.beginPath(); c.arc(bx, by, br, 0, TAU); c.fill();
        c.strokeStyle = rgba('paper', 0.62 * a); lw(g, 1.2); c.stroke();
        circ(g, bx - br * 0.35, by - br * 0.35, br * 0.22, rgba('paper', 0.7 * a));
      }
    }
  }
  function froth(g, d, lq, lt, det, ph, seed) {
    const c = g.c;
    if (!det) { rect(g, WX0, lq - 0.0012, WX1 - WX0, 0.0016, mix('paper', 'brass', 0.5, 0.3 + 0.3 * lt)); return; }
    const r = rng(seed);
    for (let i = 0; i < 70; i++) {
      const x = WX0 + r() * (WX1 - WX0), rr = 0.0004 + r() * 0.001, t = ((ph * (0.5 + r()) + r()) % 1 + 1) % 1, a = Math.sin(t * Math.PI) * (0.35 + 0.35 * lt);
      const y = lq - rr * 0.5 - t * 0.0016;
      if (a < 0.03 || !inView(g, x - rr, y - rr, x + rr, y + rr)) continue;
      c.fillStyle = mix('paper', 'brass', 0.45, 0.5 * a); c.beginPath(); c.arc(x, y, rr, 0, TAU); c.fill();
      c.strokeStyle = rgba('paper', 0.6 * a); lw(g, 1); c.stroke();
    }
    // 튀는 물방울
    for (let i = 0; i < 24; i++) {
      const x = WX0 + r() * (WX1 - WX0), t = ((ph * (1.2 + r()) + r()) % 1 + 1) % 1, y = lq - 0.0015 - Math.sin(t * Math.PI) * (0.003 + r() * 0.004);
      circ(g, x, y, 0.00016 + r() * 0.0002, rgba('brass', 0.7 * Math.sin(t * Math.PI)));
    }
  }
  function interior(g, p, n) {
    if (!inView(g, WX0, WY0, WX1, WY1)) return;
    const c = g.c, det = g.k * 0.0006 > 1.6 && g.s < 60, ph = p * 26;
    c.save(); c.beginPath(); c.rect(WX0, WY0, WX1 - WX0, WY1 - WY0); c.clip();
    rect(g, WX0, WY0, WX1 - WX0, WY1 - WY0, mix('soot', 'cu', 0.1));
    for (let j = 2; j <= 6; j++) {
      const d = FLOOR - SEC * j, lt = 0.3 + 0.7 * lit(j, n), lq = d - 0.0085;
      if (!inView(g, WX0, d - SEC, WX1, d + 0.003)) continue;
      const vg = c.createLinearGradient(0, d - SEC, 0, d); vg.addColorStop(0, rgba('brass', 0)); vg.addColorStop(1, rgba('brass', 0.18 * lt)); c.fillStyle = vg; c.fillRect(WX0, d - SEC, WX1 - WX0, SEC);
      const dcx = j % 2 ? WX1 - 0.012 : WX0 + 0.012; rect(g, dcx - 0.0008, d - SEC + 0.004, 0.0016, SEC - 0.0125, mix('cu', 'soot', 0.4));
      const lg = c.createLinearGradient(0, lq, 0, d); lg.addColorStop(0, mix('brass', 'paper', 0.12, 0.55 + 0.3 * lt)); lg.addColorStop(0.45, mix('brass', 'cu', 0.45, 0.5 + 0.3 * lt)); lg.addColorStop(1, mix('cu', 'soot', 0.45, 0.6 + 0.3 * lt));
      c.fillStyle = lg; c.fillRect(WX0, lq, WX1 - WX0, d - lq);
      for (let i = 0; i < 3; i++) cap(g, CAPX[i], d, lq, lt, det, ph + i * 0.37 + j * 0.61, 31 + i * 7 + j * 101);
      rect(g, WX0, lq, WX1 - WX0, d - 0.0025 - lq, mix('brass', 'cu', 0.3, 0.22 + 0.12 * lt));   // 잠긴 치마 위로 비치는 액체
      froth(g, d, lq, lt, det, ph + j * 0.3, 500 + j);
      rect(g, WX0, d, WX1 - WX0, 0.0016, mix('cu', 'soot', 0.3)); rect(g, WX0, d, WX1 - WX0, 0.0004, rgba('paper', 0.25));
    }
    c.restore();
  }
  function frame(g) {
    if (!inView(g, WX0 - WFR, WY0 - WFR, WX1 + WFR, WY1 + WFR)) return;
    const c = g.c;
    c.fillStyle = mix('brass', 'cu', 0.5); c.beginPath(); c.rect(WX0 - WFR, WY0 - WFR, WX1 - WX0 + 2 * WFR, WY1 - WY0 + 2 * WFR); c.rect(WX0, WY0, WX1 - WX0, WY1 - WY0); c.fill('evenodd');
    srect(g, WX0 - WFR, WY0 - WFR, WX1 - WX0 + 2 * WFR, WY1 - WY0 + 2 * WFR, rgba('soot', 0.7), 1);
    srect(g, WX0, WY0, WX1 - WX0, WY1 - WY0, rgba('soot', 0.9), 2);
    rect(g, WX0 - WFR, WY0 - WFR, WX1 - WX0 + 2 * WFR, 0.0012, rgba('paper', 0.25));
    if (g.k * 0.0012 < 1.5) return;
    const bolts = []; for (let i = 0; i <= 4; i++) { const x = lerp(WX0 - WFR / 2, WX1 + WFR / 2, i / 4); bolts.push([x, WY0 - WFR / 2], [x, WY1 + WFR / 2]); }
    for (let i = 1; i < 4; i++) { const y = lerp(WY0 - WFR / 2, WY1 + WFR / 2, i / 4); bolts.push([WX0 - WFR / 2, y], [WX1 + WFR / 2, y]); }
    for (const [x, y] of bolts) { c.fillStyle = mix('cu', 'soot', 0.55); c.beginPath(); for (let q = 0; q < 6; q++) { const t = q * TAU / 6 + 0.3; c.lineTo(x + Math.cos(t) * 0.0018, y + Math.sin(t) * 0.0018); } c.closePath(); c.fill(); circ(g, x - 0.0005, y - 0.0005, 0.0005, rgba('paper', 0.3)); }
  }

  // ── 그림: 근경(점검 유리의 선도와 토큰 한 방울; 유리는 탑에 붙어 있어 중경과 같은 자리에 그린다) ──
  function diagram(g, K, n, lens) {
    const c = g.c, a = lens ? 0.6 : 1, px = (v) => v / g.k, fs = (v) => Math.min(v / g.k, 0.0055);
    const ax0 = clamp((g.x0 - DX0) / DS - 0.02), ax1 = clamp((g.x1 - DX0) / DS + 0.02);
    if (!lens) {
      srect(g, DXw(0), DYw(1), DS, DS, rgba('paper', 0.34), 1);
      c.strokeStyle = rgba('paper', 0.3); lw(g, 1); c.beginPath();
      for (let i = 1; i < 10; i++) { const t = i / 10, e = px(i === 5 ? 6 : 3.5); c.moveTo(DXw(t), DYw(0)); c.lineTo(DXw(t), DYw(0) - e); c.moveTo(DXw(0), DYw(t)); c.lineTo(DXw(0) + e, DYw(t)); }
      c.stroke();
      const tc = rgba('paper', 0.62), f11 = fs(11);
      wtext(g, '0', DXw(0) - px(3), DYw(0) + px(3), f11, F.mono, tc, 'right', 'top');
      wtext(g, '1', DXw(1), DYw(0) + px(3), f11, F.mono, tc, 'center', 'top');
      wtext(g, '1', DXw(0) - px(4), DYw(1), f11, F.mono, tc, 'right', 'middle');
      wtext(g, '액체 속 가벼운 몫 x', DXw(1) - px(2), DYw(0) + px(3), f11, F.mono, tc, 'right', 'top');
      wtext(g, '증기 속 y', DXw(0) + px(4), DYw(1) + px(3), f11, F.mono, tc, 'left', 'top');
    }
    // 대각선 y = x
    c.setLineDash([px(6), px(5)]); line(g, DXw(0), DYw(0), DXw(1), DYw(1), rgba('paper', 0.42 * a), 1.1); c.setLineDash([]);
    // 운전선
    const m = K.m, b = K.b; line(g, DXw(0), DYw(b), DXw(1), DYw(m + b), rgba('brass', 0.9 * a), 1.5);
    // 평형 곡선(보이는 구간만 촘촘히)
    c.strokeStyle = rgba('paper', 0.94 * a); lw(g, 1.8); c.beginPath();
    for (let i = 0; i <= 180; i++) { const x = lerp(ax0, ax1, i / 180), X = DXw(x), Y = DYw(eq(x)); i ? c.lineTo(X, Y) : c.moveTo(X, Y); }
    c.stroke();
    // 계단(그은 만큼)과 단의 점
    const s = K.s, N = Math.min(n, s.length), nf = Math.floor(N);
    c.strokeStyle = rgba('paper', 0.88 * a); lw(g, 1.3); c.beginPath();
    for (let i = 0; i < nf; i++) { const [x, y0, y1, x1] = s[i]; if (!inView(g, DXw(x), DYw(y1), DXw(x1), DYw(y0), px(4))) continue; c.moveTo(DXw(x), DYw(y0)); c.lineTo(DXw(x), DYw(y1)); c.lineTo(DXw(x1), DYw(y1)); }
    c.stroke();
    for (let i = 0; i < nf; i++) { const [x, , y1] = s[i]; if (inView(g, DXw(x), DYw(y1), DXw(x), DYw(y1), px(4))) circ(g, DXw(x), DYw(y1), px(2.2), rgba('paper', 0.9 * a)); }
    if (nf < s.length && N > nf) {
      const f = N - nf, [x, y0, y1, x1] = s[nf], fv = Math.min(1, f * 2);
      c.strokeStyle = rgba('brass', a); lw(g, 1.8); c.beginPath(); c.moveTo(DXw(x), DYw(y0)); c.lineTo(DXw(x), DYw(y0 + (y1 - y0) * fv));
      if (f > 0.5) c.lineTo(DXw(x + (x1 - x) * (f * 2 - 1)), DYw(y1));
      c.stroke();
    }
    if (lens) return;
    // 이름(새긴 글자)
    const nc = rgba('paper', 0.72), f12 = fs(12);
    wtext(g, '평형 곡선', DXw(0.2), DYw(eq(0.2)) - px(8), f12, F.mono, nc, 'right', 'bottom');
    wtext(g, '운전선', DXw(0.42), DYw(m * 0.42 + b) + px(8), f12, F.mono, rgba('brass', 0.9), 'left', 'top');
    wtext(g, '대각선', DXw(0.5) + px(8), DYw(0.5) + px(6), f12, F.mono, rgba('paper', 0.5), 'left', 'top');
    circ(g, DXw(XA), DYw(XA), px(3.2), rgba('brass', 0.95));
    const rd = K.rd || 0, ro = Math.max(px(10), rd + px(6)) * 0.72;
    if (rd > 0 && (DXw(XA) - rd - g.x0) * g.k < 96) wtext(g, '공비점 xa', DXw(XA), DYw(XA) + rd + px(5), f12, F.mono, rgba('brass', 0.95), 'center', 'top');
    else wtext(g, '공비점 xa', DXw(XA) - ro, DYw(XA) - ro, f12, F.mono, rgba('brass', 0.95), 'right', 'bottom');
  }
  function glassAndDiagram(g, p, K, n, rd) {
    if (!inView(g, WX0, WY0, WX1, WY1)) return;
    const c = g.c, mo = mOn(p), td = smr(0.76, 0.86, p); K.rd = rd != null ? rd : td > 0.01 ? RD * (0.25 + 0.75 * td) : 0;
    c.save(); c.beginPath(); c.rect(WX0, WY0, WX1 - WX0, WY1 - WY0); c.clip();
    rect(g, WX0, WY0, WX1 - WX0, WY1 - WY0, rgba('soot', 0.7 - 0.62 * mo + 0.1 * smr(0.6, 0.66, p) + 0.14 * smr(0.76, 0.84, p)));
    const sh = c.createLinearGradient(WX0, WY0, WX1, WY1); sh.addColorStop(0.18, rgba('paper', 0)); sh.addColorStop(0.3, rgba('paper', 0.06)); sh.addColorStop(0.4, rgba('paper', 0));
    c.fillStyle = sh; c.fillRect(WX0, WY0, WX1 - WX0, WY1 - WY0);
    if (mo < 0.99) { c.globalAlpha = 1 - mo; diagram(g, K, n, false); c.globalAlpha = 1; }
    c.restore();
  }
  // 토큰 한 방울: 계단 끝(공비점)에 맺히고, 22번 값만큼 글자 알갱이가 찬다(알갱이 하나 = 1글자)
  const GR = [[-0.34, 0.16, '말', 1], [0.3, 0.22, '이', 1], [0.0, -0.3, '맞', 0.5]];
  function tokenDrop(g, p, K, n, th) {
    const t = smr(0.76, 0.86, p); if (t < 0.01) return;
    const gf = [0, 1, 2].map((i) => inv(0.8 + 0.04 * i, i === 2 ? 0.9 : 0.84 + 0.04 * i, p));
    dropBody(g, DXw(XA), DYw(XA), RD * (0.25 + 0.75 * t) * (0.94 + 0.06 * th), th, gf, 1, K, n);
  }
  // 방울의 몸: 그늘, 렌즈(아래 선도가 크게 비친다), 유리 구슬, 글자 알갱이(gf: 알갱이마다 찬 정도), 빛
  function dropBody(g, x, y, r, th, gf, lensA, K, n) {
    const c = g.c;
    if (!inView(g, x - r * 1.3, y - r * 1.3, x + r * 1.3, y + r * 1.3)) return;
    // 유리 위의 그늘
    const sg = c.createRadialGradient(x + r * 0.14, y + r * 0.2, r * 0.6, x + r * 0.14, y + r * 0.2, r * 1.15); sg.addColorStop(0, rgba('soot', 0.4)); sg.addColorStop(1, rgba('soot', 0));
    c.fillStyle = sg; c.beginPath(); c.arc(x + r * 0.14, y + r * 0.2, r * 1.15, 0, TAU); c.fill();
    // 렌즈: 방울 아래의 선도가 크게 비친다
    c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip();
    c.fillStyle = rgba('soot', 0.35); c.fillRect(x - r, y - r, 2 * r, 2 * r);
    if (lensA > 0.01 && K) {
      c.globalAlpha = lensA; c.translate(x, y); c.scale(1.45, 1.45); c.translate(-x, -y);
      const g2 = Object.assign({}, g, { k: g.k * 1.45, px: g.px / 1.45, x0: x - (x - g.x0) / 1.45, x1: x + (g.x1 - x) / 1.45, y0: y - (y - g.y0) / 1.45, y1: y + (g.y1 - y) / 1.45 });
      diagram(g2, K, n, true);
    }
    c.restore();
    // 몸(가장자리가 짙고 가운데가 맑은 유리 구슬)
    const bg = c.createRadialGradient(x - r * 0.25, y - r * 0.3, r * 0.1, x, y, r);
    bg.addColorStop(0, rgba('paper', 0.1)); bg.addColorStop(0.78, rgba('paper', 0.05)); bg.addColorStop(0.95, rgba('paper', 0.3)); bg.addColorStop(1, rgba('paper', 0.55));
    c.fillStyle = bg; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    c.strokeStyle = rgba('soot', 0.55); lw(g, 1.5); c.stroke();
    if (th > 0.01) { c.strokeStyle = rgba('brass', 0.5 * Math.min(1, th)); lw(g, 3); c.beginPath(); c.arc(x, y, r * 1.012, 0, TAU); c.stroke(); }
    // 글자 알갱이
    if (C22) {
      GR.forEach(([gx, gy, ch, part], i) => {
        const f = gf[i]; if (f <= 0) return;
        const e = sm(f), cx = x + gx * r, cy = lerp(y - r * 0.92, y + gy * r, e), gr = r * 0.25 * (0.45 + 0.55 * e);
        c.save(); c.globalAlpha = Math.min(1, f * 1.6);
        if (part < 1) { c.beginPath(); c.rect(cx - gr * 1.2, cy - gr * 1.2, gr * 1.2, gr * 2.4); c.clip(); }
        const gg = c.createRadialGradient(cx - gr * 0.3, cy - gr * 0.35, gr * 0.1, cx, cy, gr);
        gg.addColorStop(0, mix('paper', 'brass', 0.25)); gg.addColorStop(1, mix('brass', 'cu', 0.35));
        c.fillStyle = gg; c.beginPath(); c.arc(cx, cy, gr, 0, TAU); c.fill();
        c.strokeStyle = rgba('soot', 0.6); lw(g, 1.2); c.stroke();
        wtext(g, ch, cx, cy + gr * 0.06, gr * 1.15, F.serif, rgba('ink', 0.92), 'center', 'middle', '700');
        c.restore();
        if (part < 1) { c.strokeStyle = rgba('paper', 0.9 * Math.min(1, f * 1.6)); lw(g, 1.6); c.beginPath(); c.moveTo(cx, cy - gr); c.lineTo(cx, cy + gr); c.stroke(); }
      });
    }
    // 빛
    c.fillStyle = rgba('paper', 0.75); c.beginPath(); c.ellipse(x - r * 0.4, y - r * 0.45, r * 0.24, r * 0.11, -0.7, 0, TAU); c.fill();
    circ(g, x + r * 0.45, y + r * 0.4, r * 0.04, rgba('paper', 0.6));
  }
  // 앞 유리의 엷은 김(카메라가 움직이면 1.5배로 미끄러진다)
  function haze(g) {
    const c = g.c; c.save(); g.screen();
    const sg = c.createLinearGradient(0, 0, 0, g.H * 0.16); sg.addColorStop(0, rgba('soot', 0.4)); sg.addColorStop(1, rgba('soot', 0));
    c.fillStyle = sg; c.fillRect(0, 0, g.W, g.H * 0.16);
    c.restore(); g.world();
  }

  // ── 라벨 ──
  const remeasure = (l) => { if (l && l.el.isConnected) { l.w = l.el.offsetWidth; l.h = l.el.offsetHeight; } };
  function reanchor(sc, L) {
    const st = sc.st;
    st.lt.ax = TW / 2 + 0.006; st.lt.ay = (WY0 + WY1) / 2;
    if (L.port && L.live) { st.lt.sx = () => 12; st.lt.sy = () => 12; } else st.lt.sx = null;
    if (L.port && L.live) { st.lc.sx = () => 12; st.lc.sy = () => 12; }
    else {
      const left = L.live; st.lc.sx = null;
      st.lc.ax = left ? CAPX[1] - CAPW / 2 : CAPX[1]; st.lc.ay = left ? MDECK - 0.0025 : MDECK + 0.0016;
      st.lc.f = left ? () => [-(st.lc.w || 200) - 24, -(st.lc.h || 40) / 2] : () => [-(st.lc.w || 200) / 2, 14];
    }
  }
  // 두 판의 같은 앞부분을 뺀 나머지에 밑줄(빠진 조건, 새로 생긴 주장)
  function marked(a, b) {
    let i = 0; while (i < a.length && a[i] === b[i]) i++;
    while (i > 0 && a[i - 1] !== ' ') i--;
    const tail = (s, cls) => { const body = s.slice(i).replace(/[.。]$/, ''), end = s.slice(i + body.length); return `${esc(s.slice(0, i))}<mark class="${cls}">${esc(body)}</mark>${esc(end)}`; };
    return [tail(a, 'gone'), tail(b, 'new')];
  }

  SC['S-11'] = {
    init(sc) {
      const st = sc.st; st.R = 6;
      st.lt = addLab(sc, '<span class="lab plate">정류탑<small>점검 유리에 새긴 매케이브-틸레 선도</small></span>', { vis: (p) => p < 0.15 });
      st.lt.f = () => [14, -(st.lt.h || 40) / 2];
      const K0 = stepsOf(6);
      st.lf = addLab(sc, ilab(`평형 y = x + a × x × (1 − x) × (xa − x)<br>운전선 y = R / (R + 1) × x + xD / (R + 1)<br><span class="s11f">a ${AA} · xa ${XA} · xD = xa · R 6 · 기울기 ${K0.m.toFixed(2)} · 그은 단 ${K0.N} / ${K0.N}</span>`),
        { cls: 'wide s11i', vis: (p) => (p > 0.15 && p < 0.39) || (p > 0.6 && p < 0.79) });
      st.lc = addLab(sc, '<span class="lab plate">버블 캡<small>증기가 캡 아래 틈으로 빠져 접시의 액체를 거품으로 뒤집는다</small></span>', { vis: (p) => p > 0.41 && p < 0.59 });
      // 방울 곁: 22번(주 수치와 같은 값이라 다시 세지 않음), 기준물, 두 판과 글자 수(페이지가 센 값)
      st.l22 = addLab(sc, C22 ? vlab(22, '방울당 글자', { fact: true, sub: `토큰 한 방울 · ${C22.detail || '언어 미지정'}` }) : ulab('글자 / 토큰', '22번 빈 병'), { vis: (p) => p > 0.83 });
      st.lg = addLab(sc, rlab(C22 ? '알갱이 하나 = 1글자 · 방울 하나 = 토큰 하나 · 반쪽 알갱이 = 반 글자' : '빈 유리 구슬: 방울당 글자를 찾지 못했다'), { cls: 'wide s11lg', vis: (p) => p > 0.83 });
      const v4 = D.copy.PINTS[3], last = D.copy.LAST, [m4, mL] = marked(v4, last);
      st.lv = addLab(sc, `<div class="s11v"><p><span class="s11k">S-10의 4차 판</span><span class="s11t" data-t="body-dup">${m4}</span><span class="lab c" data-num="counted"><b class="s11n">0자</b></span></p>`
        + `<p><span class="s11k">더 졸인 문장</span><span class="s11t" data-t="body">${mL}</span><span class="lab c" data-num="counted"><b class="s11n">0자</b></span></p>`
        + '<p class="s11w">밑줄: 빠진 조건과 새로 생긴 주장 · 글자 수는 페이지가 센 값</p></div>', { cls: 'wide', vis: (p) => p > 0.83 });
      const ts = $$('.s11t', st.lv.el), ns = $$('.s11n', st.lv.el); ts.forEach((e, i) => { ns[i].textContent = `${glen(e.textContent)}자`; });
      st.sl = ctlSlider(sc, { label: '환류비 R', min: 3, max: 20, step: 1, val: 6, fmt: (v) => String(v), on: (v) => { st.R = v; st.fk = null; } });
    },
    update(sc, p) {
      const st = sc.st, L = lay(sc), VH = sc.hs || E.H, key = E.W + 'x' + VH;
      if (st.bk !== key && !E.rm) { st.bk = key; const b = $('.band', sc.el); if (b) st.bandR = b.getBoundingClientRect().right; }
      if (st.lk !== L.key) { st.lk = L.key; reanchor(sc, L); }
      const K = stepsOf(st.R), n = drawnOf(p, K.N), fk = `${st.R}|${Math.floor(n)}`;
      if (st.fk !== fk) { st.fk = fk; $('.s11f', st.lf.el).textContent = `a ${AA} · xa ${XA} · xD = xa · R ${st.R} · 기울기 ${K.m.toFixed(2)} · 그은 단 ${Math.floor(n)} / ${K.N}`; remeasure(st.lf); }
      // 식 라벨: 거리2에서는 위, 거리3에서는 아래(한 줄 띠와 엇갈린다)
      const VHu = VH - botRes(sc);
      st.lf.sx = () => 12; st.lf.sy = () => (p < 0.5 ? 12 : VHu - (st.lf.h || 70) - 12);
      // 방울 곁 라벨: 넓은 화면은 방울 오른쪽(주 수치 아래), 세로 화면은 방울 아래
      const FP = st.FP;
      if (FP) {
        const side = L.port && L.live && L.VW <= 560, cx = FP.fx + FP.rp + 10, mw = side ? Math.floor(L.VW - cx - 8) : 0;
        if (st.mw !== mw) { st.mw = mw; for (const l of [st.l22, st.lg]) { l.el.style.maxWidth = mw ? mw + 'px' : ''; remeasure(l); } }
        const put = (l, x, y) => { l.sx = () => x; l.sy = () => y; return y + (l.h || 40) + 8; };
        if (side) { const y1 = put(st.lg, cx, put(st.l22, cx, FP.fy - FP.rp)); put(st.lv, 12, Math.max(FP.fy + FP.rp + 26, y1)); }
        else {
          const x = L.port ? 12 : FP.fx + FP.rp + 32;
          let y = L.port ? FP.fy + FP.rp + 18 : Math.max(FP.gvB + 14, FP.fy - FP.rp * 0.9);
          for (const l of [st.l22, st.lg, st.lv]) y = put(l, x, y);
        }
      }
    },
    cam(sc, p) { return cam11(sc, p); },
    // 정지 그림은 모든 층이 한 카메라를 쓰므로 그대로, 움직일 때는 중경의 카메라로 다시 짠다
    far(g, p, sc) { const L = lay(sc); sky(g, L); house(g.still ? g : mkG(sc, 'mid', g.c)); },
    mid(g, p, sc) {
      const L = lay(sc), K = stepsOf(sc.st.R || 6), n = drawnOf(p, K.N);
      tower(g, L, n); interior(g, p, n); frame(g);
    },
    near(g, p, sc) {
      const K = stepsOf(sc.st.R || 6), n = drawnOf(p, K.N), gm = g.still ? g : mkG(sc, 'mid', g.c);
      glassAndDiagram(gm, p, K, n); tokenDrop(gm, p, K, n, g.th('grains'));
      g.world(); haze(g);
    },
    // 거대한 숫자 11은 거리2로 내려가며 엷어진다(접시 창을 가리지 않게)
    gnXf(sc, b) { return b.el.classList.contains('gn') ? { m: 1, a: 1 - smr(0.17, 0.23, sc.pL.near), cx: 0, cy: 0 } : null; },
    // 전환 ㄷ이 쓰는 것: 이 잔의 끝 화면(한 카메라로, 방울은 빼고 그릴 수 있다)과 토큰 한 방울
    paint(g, o) {
      const L = lay(o.sc), K = stepsOf(o.R || 6), n = K.N;
      sky(g, L); house(g); g.world(); tower(g, L, n); interior(g, 1, n); frame(g);
      glassAndDiagram(g, 1, K, n, o.rd != null ? o.rd : o.drop ? null : 0); if (o.drop) tokenDrop(g, 1, K, n, 1);
    },
    dropAt(g, x, y, r, lensA, R) { const K = stepsOf(R || 6); dropBody(g, x, y, r, 1, [1, 1, 1], lensA, K, K.N); },
    XA: () => [DXw(XA), DYw(XA)], RD, FLOOR, DOOR,
    cuts: [0, 0.25, 0.5, 0.75, 1],
    cutCap: (i) => ['지붕 위로 솟은 정류탑', '접시가 하나씩 빛나고 선도 왼쪽 아래에서 계단이 시작된다', '버블 캡: 증기가 틈으로 빠져 액체를 뒤집는다', '계단이 공비점에 다가갈수록 작아져 거의 겹친다', '공비점의 토큰 한 방울과 글자 알갱이'][i]
  };
})();
