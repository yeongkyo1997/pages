// ── S-05 끓는 차례: 먼저 올라오는 것 ─────────────────────────────────
// 월드: 워시 스틸(가운데 0, 바닥 0.3, 너비 0.56). 왼쪽 절반은 단면(액면, 기포 기둥, 가닥 다섯), 오른쪽은 구리 몸통.
// 라인 암은 백조목에서 손님 쪽으로 꺾여 몸통 앞을 내려오고, 가로 구간(y 0.02)으로 웜 텁에 든다.
// 그 가로 구간에 시간 띠(0초에서 시작)가 감기고, 바로 위 몸통에 x-y 선도(DG)가 새겨진다.
// p는 유출 분율에 묶인다: 남은 액 W/F = wfAt(p).
(function () {
  const BY = 0.3, BW = 0.56, BH = BW * 0.86, NECKH = 0.2, TOPY = BY - BH - NECKH, BIN = BY - BW * 0.03;
  const DG = { x: 0.1, y: -0.04, s: 0.042 };                    // 선도(축 0-1)
  const ARM = { y: 0.02, xd: 0.078, x1: 0.47, r: 0.0068 };      // 가로 구간 높이, 내려오는 x, 웜 텁 입구, 관 반지름
  const BAND = { x0: 0.1, per: 0.0001, L: 1200 };               // 시간 띠: 1초 = 0.0001(선형, 0초에서 시작)
  const DIAL = { x: -0.1, y: -0.262, r: 0.036 };                // 솥 머리 60초 문자판(16번)
  const TUB = { x0: 0.47, x1: 0.64, y0: -0.14 };                // 웜 텁(원경)
  const RB = 0.0062, RD = 0.0055, HJ = 0.016;                   // 접사의 기포, 튄 방울, 물기둥 높이(설명용)
  const AL = 3.2, X0 = 0.6;                                     // 선도의 α와 처음 조성(설명용)
  const yEq = (x) => AL * x / (1 + (AL - 1) * x);
  // 레일리: ln(W/F) = −∫ₓ^x0 dx / (y − x), 100칸 적분
  const RAY = (() => { const n = 100, xs = [X0], lw0 = [0]; let I = 0; const xmin = 0.02; for (let i = 1; i <= n; i++) { const xa = X0 - (X0 - xmin) * (i - 1) / n, xb = X0 - (X0 - xmin) * i / n, xm = (xa + xb) / 2; I += (xa - xb) / (yEq(xm) - xm); xs.push(xb); lw0.push(-I); } return { xs, lw: lw0 }; })();
  function xOfW(wf) { const L = Math.log(Math.max(1e-6, wf)); const { xs, lw: l } = RAY; for (let i = 1; i < xs.length; i++) if (l[i] <= L) return lerp(xs[i - 1], xs[i], inv(l[i - 1], l[i], L)); return xs[xs.length - 1]; }
  // 증류 진행: 접사(0.42-0.56) 동안은 거의 멈춘다
  const U = [[0, 0], [0.42, 0.45], [0.56, 0.5], [1, 1]];
  const uAt = (p) => { for (let i = 1; i < U.length; i++) if (p <= U[i][0]) return lerp(U[i - 1][1], U[i][1], inv(U[i - 1][0], U[i][0], p)); return 1; };
  const wfAt = (p) => 1 - 0.85 * uAt(p);
  const levelAt = (p) => BY - 0.3 * Math.pow(wfAt(p), 0.8);
  const liqCol = (wf, a = 0.94) => mix('amber', 'ink', 0.12 + 0.62 * (1 - wf) / 0.85, a);
  // 가닥 다섯: 휘발도는 「자가 품평」(설명용, 숫자는 보이지 않는다)
  const ST = [
    { nm: '되풀이된 말', a: 6, to: '원액 쪽', col: () => PAL.amber, x: -0.15 },
    { nm: '첫 문단의 주장', a: 4, to: '원액 쪽', col: () => PAL.paper, x: -0.12 },
    { nm: '고유 명사와 숫자', a: 3, to: '원액 쪽', col: () => mix('cu', 'paper', 0.45), x: -0.09 },
    { nm: '단서와 예외', a: 1.4, to: '찌꺼기 쪽', col: () => mix('paper', 'cu', 0.35), x: -0.06 },
    { nm: '글쓴이의 어조', a: 1.2, to: '찌꺼기 쪽', col: () => mix('cu', 'amber', 0.35), x: -0.03 }
  ];
  const MX = ST[0].x;
  const left = (s, wf) => Math.pow(wf, s.a - 1);                 // 솥에 남은 몫
  const rate = (s, wf) => (s.a - 1) * Math.pow(wf, s.a - 2) / 5;  // 떠나는 빠르기(상대)
  const xNeck = (i) => -0.014 + 0.0025 * i;
  const sX = (s, i, t) => lerp(s.x, xNeck(i), Math.pow(t, 1.6));
  const v14 = isFilled(14) ? CELL(14).v.tps : null, v15 = isFilled(15) ? CELL(15).v.sec : null, v16 = isFilled(16) ? CELL(16).v.rpm : null;
  const OUT = DER.outTime();                                      // 7번 ÷ 14번(초)
  // 안쪽 단면 경로
  function inner(c) { potPath(c, 0, BIN, BW * 0.92, BH * 0.93); }
  function neckIn(c) { c.moveTo(-BW / 2 * 0.15, BY - BH + 0.01); c.lineTo(-0.018, TOPY + 0.004); c.lineTo(0.02, TOPY + 0.004); c.lineTo(0.05, BY - BH + 0.01); c.closePath(); }
  // 라인 암: 목 꼭대기 → 백조목 → 몸통 앞으로 내려옴 → 팔꿈치 → 가로 구간 → 웜 텁
  function armPath(c) {
    c.moveTo(0.004, TOPY + 0.008);
    c.bezierCurveTo(0.03, TOPY - 0.05, 0.088, TOPY - 0.045, ARM.xd, TOPY + 0.05);
    c.lineTo(ARM.xd, ARM.y - 0.022);
    c.quadraticCurveTo(ARM.xd, ARM.y, ARM.xd + 0.022, ARM.y);
    c.lineTo(ARM.x1, ARM.y);
  }
  // 구리 관: 어두운 바탕 위에 빛 쪽(왼쪽 위)으로 밀린 밝은 선을 겹쳐 둥근 면을 낸다
  function pipe(g, build, r) {
    const c = g.c; c.lineCap = 'round'; c.lineJoin = 'round';
    const pass = (w, col, ox, oy) => { c.save(); c.translate(ox, oy); c.strokeStyle = col; c.lineWidth = w; c.beginPath(); build(c); c.stroke(); c.restore(); };
    pass(r * 2, mix('cu', 'soot', 0.62), 0, 0);
    pass(r * 1.55, mix('cu', 'soot', 0.28), -r * 0.14, -r * 0.18);
    pass(r * 0.95, PAL.cu, -r * 0.28, -r * 0.34);
    pass(r * 0.3, mix('cu', 'paper', 0.5, 0.85), -r * 0.44, -r * 0.52);
    c.lineCap = 'butt'; c.lineJoin = 'miter';
  }
  const pdx = (v) => DG.x + v * DG.s, pdy = (v) => DG.y + DG.s - v * DG.s;

  // 몸통에 새긴 x-y 선도: p 0.18-0.3에 구리빛으로 떠오른다
  function diagram(g, p, wf) {
    const c = g.c, lit = smr(0.18, 0.3, p), glow = 0.24 + 0.76 * lit;
    if (!inView(g, DG.x - DG.s, DG.y - DG.s, DG.x + DG.s * 2, DG.y + DG.s * 2)) return;
    if (lit > 0) {
      const gr = c.createRadialGradient(pdx(0.5), pdy(0.5), 0, pdx(0.5), pdy(0.5), DG.s * 1.15);
      gr.addColorStop(0, mix('amber', 'cu', 0.3, 0.34 * lit)); gr.addColorStop(1, mix('amber', 'cu', 0.3, 0));
      c.fillStyle = gr; c.fillRect(pdx(0) - DG.s * 0.65, pdy(1) - DG.s * 0.65, DG.s * 2.3, DG.s * 2.3);
    }
    const ln = mix('cu', 'paper', 0.52);
    c.save(); c.globalAlpha = glow;
    // 새긴 홈: 어두운 그림자 선 위에 밝은 구리 선
    const eng = (fn, wpx) => { c.save(); c.translate(g.px * 0.9, g.px * 0.9); c.strokeStyle = rgba('soot', 0.55); lw(g, wpx); c.beginPath(); fn(); c.stroke(); c.restore(); c.strokeStyle = ln; lw(g, wpx); c.beginPath(); fn(); c.stroke(); };
    eng(() => c.rect(pdx(0), pdy(1), DG.s, DG.s), 1.3);
    eng(() => { c.moveTo(pdx(0), pdy(0)); c.lineTo(pdx(1), pdy(1)); }, 0.8);
    eng(() => { for (let i = 1; i < 10; i++) { c.moveTo(pdx(i / 10), pdy(0)); c.lineTo(pdx(i / 10), pdy(0) - DG.s * 0.03); c.moveTo(pdx(0), pdy(i / 10)); c.lineTo(pdx(0) + DG.s * 0.03, pdy(i / 10)); } }, 0.8);
    eng(() => { for (let i = 0; i <= 80; i++) { const x = i / 80; i ? c.lineTo(pdx(x), pdy(yEq(x))) : c.moveTo(pdx(x), pdy(yEq(x))); } }, 1.9);
    const fh = DG.s * 0.07;
    wtext(g, 'x', pdx(1) + fh * 0.35, pdy(0) + fh * 0.3, fh, F.mono, ln);
    wtext(g, 'y', pdx(0) - fh * 0.45, pdy(1) + fh, fh, F.mono, ln, 'right');
    wtext(g, '0', pdx(0) - fh * 0.3, pdy(0) + fh * 0.95, fh, F.mono, ln, 'right');
    // 운전점(곡선 위를 미끄러짐)과 가로선(x0 → y)
    const x = xOfW(wf), y = yEq(x), y0 = yEq(X0), hl = smr(0.2, 0.32, p);
    if (hl > 0) { line(g, pdx(X0), pdy(y0), pdx(lerp(X0, y0, hl)), pdy(y0), PAL.amber, 2.2); if (hl > 0.98) circ(g, pdx(y0), pdy(y0), Math.max(DG.s * 0.012, 3 * g.px), PAL.amber); }
    // 레일리 곡선(0.6부터): 가로 x, 세로 남은 액량 W/F
    const ray = smr(0.6, 0.7, p);
    if (ray > 0) {
      const wEnd = lerp(1, wf, ray);
      c.strokeStyle = rgba('amber', 0.95); lw(g, 2); c.setLineDash([pw(g, 7), pw(g, 4)]); c.beginPath();
      for (let w = 1; w >= wEnd - 1e-9; w -= 0.005) { const xx = xOfW(w); w === 1 ? c.moveTo(pdx(xx), pdy(w)) : c.lineTo(pdx(xx), pdy(w)); } c.stroke(); c.setLineDash([]);
    }
    const mk = smr(0.56, 0.62, p);
    if (mk > 0) {
      c.globalAlpha = glow * mk;
      const tri = (xx, fill) => { const pts = [pdx(xx), pdy(0) + DG.s * 0.012, pdx(xx) - DG.s * 0.035, pdy(0) + DG.s * 0.07, pdx(xx) + DG.s * 0.035, pdy(0) + DG.s * 0.07]; if (fill) poly(g, pts, PAL.cu); else { c.strokeStyle = ln; lw(g, 1.2); c.beginPath(); c.moveTo(pts[0], pts[1]); c.lineTo(pts[2], pts[3]); c.lineTo(pts[4], pts[5]); c.closePath(); c.stroke(); } };
      tri(X0, false); wtext(g, 'x0', pdx(X0), pdy(0) + DG.s * 0.135, fh * 0.85, F.mono, ln, 'center');
      tri(x, true); wtext(g, 'x', pdx(x), pdy(0) + DG.s * 0.135, fh * 0.85, F.mono, PAL.cu, 'center');
    }
    c.globalAlpha = glow;
    const rr = Math.max(DG.s * 0.022, 4 * g.px);
    circ(g, pdx(x), pdy(y), rr, PAL.cu); scirc(g, pdx(x), pdy(y), rr * 1.5, rgba('paper', 0.85), 1.4);
    c.restore();
  }

  // 솥 머리 60초 문자판(16번): 분당 점화 눈금을 실제 개수(400개씩 바퀴)로
  function dial(g, p) {
    const c = g.c, { x, y, r } = DIAL;
    if (!inView(g, x - r * 1.3, y - r * 1.3, 0, y + r * 1.3)) return;
    line(g, -0.03, y, x + r, y, mix('ink', 'cu', 0.3), 4);
    circ(g, x, y, r * 1.14, mix('cu', 'soot', 0.45)); circ(g, x, y, r * 1.05, mix('ink', 'cu', 0.25)); circ(g, x, y, r, mix('paper', 'soot', 0.1));
    c.strokeStyle = PAL.ink; lw(g, 1); c.beginPath();
    for (let i = 0; i < 60; i++) { const a = i / 60 * TAU - Math.PI / 2, L = i % 5 ? 0.05 : 0.11; c.moveTo(x + Math.cos(a) * r * 0.97, y + Math.sin(a) * r * 0.97); c.lineTo(x + Math.cos(a) * r * (0.97 - L), y + Math.sin(a) * r * (0.97 - L)); }
    c.stroke();
    if (v16) {
      const per = 400; c.strokeStyle = rgba('cu', 0.9); lw(g, 0.6); c.beginPath();
      for (let i = 0; i < v16; i++) { const tn = Math.floor(i / per), a = (i % per) / per * TAU - Math.PI / 2, rr = r * (0.8 - 0.052 * tn); c.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); c.lineTo(x + Math.cos(a) * rr * 0.962, y + Math.sin(a) * rr * 0.962); }
      c.stroke();
    } else wtext(g, '—', x, y + r * 0.15, r * 0.4, F.mono, PAL.ink, 'center');
    const ha = ((p * 600) % 60) / 60 * TAU - Math.PI / 2;
    line(g, x, y, x + Math.cos(ha) * r * 0.86, y + Math.sin(ha) * r * 0.86, PAL.cu, 2); circ(g, x, y, r * 0.05, PAL.ink);
  }

  // 시간 띠: 라인 암 가로 구간에 감긴 종이 띠. 0초에서 시작, 100초마다 눈금, 0.6-0.75에 끝이 7번 ÷ 14번에 닿는다
  function band(g, p) {
    const on = smr(0.55, 0.6, p); if (on <= 0) return;
    const c = g.c, h = ARM.r * 1.6, y0 = ARM.y - h / 2, x0 = BAND.x0, L = BAND.L * BAND.per;
    c.save(); c.globalAlpha = on;
    const gp = c.createLinearGradient(0, y0, 0, y0 + h); gp.addColorStop(0, mix('paper', 'soot', 0.3)); gp.addColorStop(0.32, PAL.paper); gp.addColorStop(1, mix('paper', 'soot', 0.5));
    c.fillStyle = gp; c.fillRect(x0, y0, L, h);
    if (OUT) {
      const f = smr(0.6, 0.75, p) + Math.max(0, g.th('band') - 1);
      const ga = c.createLinearGradient(0, y0, 0, y0 + h); ga.addColorStop(0, mix('amber', 'soot', 0.3)); ga.addColorStop(0.32, PAL.amber); ga.addColorStop(1, mix('amber', 'soot', 0.5));
      c.fillStyle = ga; c.fillRect(x0, y0, Math.min(L, OUT * f * BAND.per), h);
    }
    c.strokeStyle = PAL.ink; lw(g, 1.3); c.beginPath();
    for (let t = 0; t <= BAND.L; t += 100) { const xx = x0 + t * BAND.per, len = t % 500 ? h * 0.24 : h * 0.44; c.moveTo(xx, y0); c.lineTo(xx, y0 + len); }
    c.stroke();
    for (let t = 0; t <= 1000; t += 500) wtext(g, `${nf(t)}초`, x0 + t * BAND.per + (t ? 0 : h * 0.1), y0 + h * 0.88, h * 0.34, F.mono, PAL.ink, t ? 'center' : 'left');
    if (v15) { const xx = x0 + v15 * BAND.per; c.strokeStyle = PAL.cu; lw(g, 2.4); c.beginPath(); c.moveTo(xx, y0 - h * 0.12); c.lineTo(xx, y0 + h); c.stroke(); poly(g, [xx, y0, xx - h * 0.22, y0 - h * 0.4, xx + h * 0.22, y0 - h * 0.4], PAL.cu); }
    if (!OUT) wtext(g, '—초', x0 + L * 0.5, y0 + h * 0.72, h * 0.5, F.mono, PAL.ink, 'center');
    line(g, x0 + L, y0, x0 + L, y0 + h, mix('paper', 'soot', 0.55), 1.2);
    c.restore();
  }

  // 튄 방울: 속에 '되풀이된 말' 가닥(앰버 실)이 감겨 있다
  function blob(g, x, y, r, p, wob) {
    const c = g.c, s0 = ST[0];
    c.save(); c.translate(x, y); c.scale(1 + wob, 1 - wob);
    const gr = c.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.05, 0, 0, r);
    gr.addColorStop(0, mix('paper', 'amber', 0.2, 0.5)); gr.addColorStop(0.55, mix('amber', 'paper', 0.3, 0.42)); gr.addColorStop(0.9, mix('amber', 'cu', 0.4, 0.78)); gr.addColorStop(1, mix('cu', 'soot', 0.3, 0.92));
    c.fillStyle = gr; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
    const n = 96, ph = p * 40;
    const P = (u) => { const a = u * TAU * 2.6 + ph, yy = (-0.74 + 1.48 * u) * r, rr = Math.sqrt(Math.max(0, r * r - yy * yy)) * 0.8; return [Math.sin(a) * rr, yy + Math.cos(a) * rr * 0.16, Math.cos(a)]; };
    for (let j = 0; j < n; j++) {
      const A = P(j / n), B = P((j + 1) / n), front = A[2] + B[2] > 0;
      c.globalAlpha = front ? 1 : 0.5; c.strokeStyle = front ? s0.col() : mix('amber', 'soot', 0.45); lw(g, front ? 3.4 : 1.6);
      c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(B[0], B[1]); c.stroke();
    }
    c.globalAlpha = 1;
    scirc(g, 0, 0, r, rgba('paper', 0.72), 1.8);
    c.fillStyle = rgba('paper', 0.88); c.beginPath(); c.ellipse(-r * 0.42, -r * 0.44, r * 0.17, r * 0.09, -0.75, 0, TAU); c.fill();
    c.strokeStyle = rgba('paper', 0.42); lw(g, 2.6); c.beginPath(); c.arc(0, 0, r * 0.84, Math.PI * 0.22, Math.PI * 0.78); c.stroke();
    c.restore();
  }

  // 가닥 이름 단추의 자리(월드): 끓는 동안은 가닥 곁, 끝에는 단면 왼쪽에 한 줄로
  const hotPos = (i, p) => {
    if (p < 0.6) { const yL = levelAt(p), y = yL - 0.035 - 0.03 * i, t = clamp((yL - y) / (yL - TOPY - 0.02)); return [sX(ST[i], i, t) + 0.005, y]; }
    return [-0.255, 0.075 + 0.03 * i];
  };

  SC['S-05'] = {
    init(sc) {
      const st = sc.st; st.sel = -1;
      // 선도와 레일리(설명용)
      addLab(sc, ilab('y = αx ÷ (1 + (α − 1)x)'), { a: [DG.x, DG.y], dy: -32, vis: (p) => p > 0.18 && p < 0.4 });
      addLab(sc, ilab('ln(W ÷ F) = ∫ dx ÷ (y − x) · 100칸'), { a: [DG.x + DG.s, DG.y], dx: 14, dy: -2, vis: (p) => p > 0.6 && p < 0.82 });
      addLab(sc, rlab('x 남은 액 · y 증기 · 점선 W ÷ F · 0에서 시작'), { a: [DG.x + DG.s, DG.y], dx: 14, dy: 34, vis: (p) => p > 0.6 && p < 0.82 });
      addLab(sc, `<span class="lab i"><span class="mk-s">「자가 품평」</span> 떠나는 차례(휘발도) <em>설명용</em></span>`, { a: [-0.15, -0.1], vis: (p) => p > 0.17 && p < 0.4 });
      // 시간 띠(주 수치): 7번 ÷ 14번
      const below = ARM.y + ARM.r;
      addLab(sc, OUT ? dlab(`${nf(OUT)}초`, '7번 ÷ 14번', { sub: '수기 한 통을 내는 시간' }) : ulab('초', '14번 못 찾음'), { a: [BAND.x0 + (OUT || 0) * BAND.per, below], f: () => [-150, 14], vis: (p) => p > 0.745 && p < 0.86 });
      addLab(sc, v14 ? vlab(14, `${nf(v14)} 토큰/초`, { sub: '14번 유출 속도' }) : ulab('토큰/초', '14번 못 찾음'), { a: [BAND.x0, below], dy: 14, vis: (p) => p > 0.6 && p < 0.745 });
      addLab(sc, v15 ? vlab(15, `첫 기포 ${nf(v15, 1)}초`, { sub: '15번 · 생각 시간 포함' }) : ulab('첫 기포', '15번 못 찾음'), { a: [BAND.x0 + (v15 || 0) * BAND.per, below], f: () => E.mob ? [-20, 72] : [-20, 14], vis: (p) => p > 0.66 && p < 0.86 });
      addLab(sc, rlab('0초에서 시작 · 100초마다 눈금'), { a: [BAND.x0, ARM.y - ARM.r], dy: -34, vis: (p) => p > 0.6 && p < 0.7 });
      // 16번: 솥 머리의 60초 문자판
      addLab(sc, v16 ? vlab(16, `분당 ${nf(v16)}회`, { sub: '16번 · 60초 문자판의 점화 눈금' }) : ulab('분당', '16번 못 찾음'), { a: [DIAL.x - DIAL.r, DIAL.y], f: () => E.mob ? [-60, -110] : [-378, -24], vis: (p) => p < 0.12 });
      // '남은 것'(놋쇠 글자, 장식 줄)과 목록: 팟 에일 위에 선다
      st.left = addLab(sc, `<span class="lab brass"><span class="hd" data-t="deco">${esc(D.copy.DECO2['S-05'])}</span><span class="lst"></span></span>`, { a: [-0.13, 0], c: true, f: (s2, k) => [0, levelAt(s2.pL.mid) * k - 58], vis: (p) => p > 0.88 });
      // 가닥 이름(누르면 그 가닥만 진해지고 간 곳과 판정)
      st.hots = ST.map((s, i) => {
        const h = addHot(sc, `가닥 ${s.nm}`, { a: [0, 0], cls: 'tag', html: `<span>${s.nm}</span>`, pressed: false, row: true,
          f: (s2, k) => { const q = hotPos(i, s2.pL.mid); return [q[0] * k, q[1] * k]; },
          vis: (p) => (p > 0.17 && p < 0.4) || p > 0.86,
          on: (ev, hh) => {
            st.sel = st.sel === i ? -1 : i; E.share.strand = st.sel;
            for (const o of st.hots) o.el.setAttribute('aria-pressed', String(o === hh && st.sel === i));
            if (st.sel < 0) { note(sc, null); return; }
            note(sc, `<h4>가닥 · ${s.nm}</h4><p>간 곳: <b>${s.to}</b></p><p class="mk-s">「자가 품평」 ${esc(D.copy.EXTRA.strands[i])}</p><p>${esc(D.copy.EXTRA.strandFixed)}</p>`, hh.el);
          } });
        h.c = false; h.dy = -22; return h;
      });
      // 판정 원문(세기용, 화면에는 쪽지로만 나옴)
      const src = el('p', 'sr', [...D.copy.EXTRA.strands, D.copy.EXTRA.strandFixed].map(esc).join(' ')); src.dataset.t = 'body'; sc.el.appendChild(src);
    },
    update(sc, p) {
      const st = sc.st, wf = wfAt(p);
      const names = ST.filter((s) => left(s, wf) > 0.3).map((s) => s.nm);
      const key = names.join('|');
      if (st.lst !== key) { st.lst = key; const e = $('.lst', st.left.el); if (e) e.innerHTML = names.map((n) => `<i>${esc(n)}</i>`).join(''); }
    },
    far(g, p) {
      const c = g.c;
      rect(g, -2, -1.4, 4, 2.8, mix('ink', 'soot', 0.55));
      c.strokeStyle = rgba('ink', 0.9); lw(g, 1); c.beginPath(); for (let y = -1.3; y < BY + 0.07; y += 0.045) { c.moveTo(-2, y); c.lineTo(2, y); } c.stroke();
      rect(g, -2, BY + 0.066, 4, 1.2, mix('ink', 'soot', 0.25));
      // 웜 텁: 나무 통과 쇠테(라인 암이 왼쪽 벽으로 든다)
      const { x0, x1, y0 } = TUB, y1 = BY + 0.066;
      if (inView(g, x0 - 0.01, y0 - 0.02, x1 + 0.01, y1)) {
        const gr = c.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, mix('amber', 'soot', 0.8)); gr.addColorStop(0.35, mix('amber', 'soot', 0.62)); gr.addColorStop(1, mix('amber', 'soot', 0.86));
        c.fillStyle = gr; c.fillRect(x0, y0, x1 - x0, y1 - y0);
        c.strokeStyle = rgba('soot', 0.5); lw(g, 1); c.beginPath(); for (let x = x0 + 0.012; x < x1; x += 0.012) { c.moveTo(x, y0); c.lineTo(x, y1); } c.stroke();
        for (const hy of [y0 + 0.03, y0 + 0.17, y0 + 0.31, y1 - 0.045]) rect(g, x0 - 0.003, hy, x1 - x0 + 0.006, 0.012, mix('ink', 'soot', 0.35));
        rect(g, x0 - 0.005, y0 - 0.01, x1 - x0 + 0.01, 0.012, mix('amber', 'soot', 0.7));
      }
    },
    mid(g, p, sc) {
      const c = g.c, st = sc.st, wf = wfAt(p), yL = levelAt(p);
      const boil = 0.35 + 0.65 * smr(0, 0.12, p), macro = 1 - smr(14, 30, g.s);
      // 벽돌 화덕과 불 문(직화 워시 스틸)
      rect(g, -0.21, BY - 0.012, 0.42, 0.078, mix('cu', 'soot', 0.74));
      c.strokeStyle = rgba('soot', 0.55); lw(g, 1); c.beginPath(); for (let yy = BY; yy < BY + 0.066; yy += 0.016) { c.moveTo(-0.21, yy); c.lineTo(0.21, yy); } c.stroke();
      { const fx = -0.05, fy = BY + 0.016, gr = c.createRadialGradient(0, fy + 0.02, 0.002, 0, fy + 0.02, 0.07); gr.addColorStop(0, mix('amber', 'paper', 0.2, 0.75 * boil)); gr.addColorStop(1, rgba('amber', 0)); rect(g, fx, fy, 0.1, 0.04, mix('ink', 'soot', 0.3)); c.fillStyle = gr; c.fillRect(fx - 0.03, fy - 0.02, 0.16, 0.08); }
      // 몸통과 목(구리), 선도
      still(g, 0, BY, BW, { neck: NECKH, dark: 0.05 });
      diagram(g, p, wf);
      // 왼쪽 절반 단면
      c.save(); c.beginPath(); c.rect(-1, -1, 1, 2); c.clip();
      c.beginPath(); inner(c); neckIn(c); c.fillStyle = mix('cu', 'soot', 0.86); c.fill();
      c.save(); c.beginPath(); inner(c); c.clip();
      { const gr = c.createLinearGradient(0, BIN, 0, BIN - 0.3); gr.addColorStop(0, mix('amber', 'cu', 0.5, 0.16 * boil)); gr.addColorStop(1, rgba('amber', 0)); c.fillStyle = gr; c.fillRect(-0.4, BIN - 0.3, 0.4, 0.3); }
      c.fillStyle = liqCol(wf); c.fillRect(-0.4, yL, 0.4, BY + 0.05 - yL);
      line(g, -0.4, yL, 0, yL, rgba('paper', 0.5), 1.4);
      // 액 속의 실: 가닥이 솥에 남긴 몫(굵기). 남기 쉬운 가닥일수록 바닥 쪽
      ST.forEach((s, i) => {
        const f = left(s, wf), y = yL + (BIN - yL) * (0.14 + 0.18 * i), sel = st.sel < 0 || st.sel === i, amp = Math.min(0.004, (BIN - yL) * 0.05);
        c.globalAlpha = (sel ? 0.92 : 0.22) * (0.3 + 0.7 * Math.min(1, f * 3)); c.strokeStyle = s.col(); lw(g, (0.8 + 4.5 * f) * (st.sel === i ? 1.6 : 1));
        c.beginPath(); for (let j = 0; j <= 40; j++) { const x = -0.29 + 0.29 * j / 40, yy = y + Math.sin(j * 0.7 + i * 2 + p * 25) * amp; j ? c.lineTo(x, yy) : c.moveTo(x, yy); } c.stroke();
      });
      c.globalAlpha = 1;
      // 기포 기둥(접사 배율에서는 엷어진다)
      if (macro > 0.01) {
        const R = rng(41);
        for (let k = 0; k < 7; k++) { const bx = -0.25 + k * 0.035; for (let i = 0; i < 12; i++) { const f = (R() + p * (5 + k) + i / 12) % 1, y = lerp(BIN - 0.004, yL + 0.004, f); const r = 0.0016 + f * 0.0026; if (y - r < yL) continue; const x = bx + Math.sin(f * 9 + k) * 0.004; scirc(g, x, y, r, rgba('paper', 0.42 * boil * macro), 1); circ(g, x - r * 0.35, y - r * 0.35, r * 0.18, rgba('paper', 0.5 * boil * macro)); } }
      }
      c.restore();
      // 가닥 다섯(액면 → 목): 굵기 = 떠나는 빠르기, 점선이 흐르는 빠르기 = 휘발도 차례
      c.save(); c.beginPath(); inner(c); neckIn(c); c.clip();
      ST.forEach((s, i) => {
        const r = clamp(rate(s, wf) * 1.4), sel = st.sel < 0 || st.sel === i; if (r < 0.01) return;
        c.globalAlpha = (sel ? 1 : 0.16) * (0.25 + 0.75 * r) * (0.4 + 0.6 * smr(0, 0.15, p)) * (0.35 + 0.65 * macro);
        c.strokeStyle = s.col(); lw(g, (1.2 + 4.6 * r) * (st.sel === i ? 1.6 : 1));
        c.setLineDash([pw(g, 12), pw(g, 8)]); c.lineDashOffset = -p * 3000 * s.a * g.px;
        c.beginPath(); for (let j = 0; j <= 48; j++) { const t = j / 48, x = sX(s, i, t) + Math.sin(t * 7 + i + p * 12) * 0.006 * (1 - t), y = lerp(yL, TOPY + 0.02, t); j ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
      });
      c.setLineDash([]); c.globalAlpha = 1;
      c.restore();
      c.restore();
      // 단면의 칼자국(가운데 세로선)
      line(g, 0, TOPY + 0.004, 0, BY - 0.004, mix('cu', 'paper', 0.32), 2.2);
      dial(g, p);
      // 라인 암: 몸통에 지는 그림자 → 관 → 이음 고리
      c.save(); c.beginPath(); potPath(c, 0, BY, BW, BH); c.clip(); c.translate(0.012, 0.012); c.strokeStyle = rgba('soot', 0.36); c.lineWidth = ARM.r * 2.6; c.lineCap = 'round'; c.beginPath(); armPath(c); c.stroke(); c.restore();
      pipe(g, armPath, ARM.r);
      const ring = (x, y, w, h) => { rect(g, x - w / 2, y - h / 2, w, h, mix('cu', 'soot', 0.5)); line(g, x - w / 2, y - h / 2, x + w / 2, y - h / 2, mix('cu', 'paper', 0.35), 1); };
      ring(ARM.xd, ARM.y - 0.022, ARM.r * 2.6, 0.003); ring(ARM.xd + 0.022, ARM.y, 0.003, ARM.r * 2.6); ring(0.004, TOPY + 0.006, 0.05, 0.004); ring(ARM.x1 - 0.002, ARM.y, 0.004, ARM.r * 2.8);
      band(g, p);
    },
    near(g, p) {
      // 접사(0.42-0.56): 기포 하나가 터지며 물기둥이 솟고, 튄 방울에 '되풀이된 말' 가닥이 묻어 떠난다
      if (p < 0.39 || p > 0.6 || g.s < 8) return;
      const c = g.c, yL = levelAt(p), X = MX, s0 = ST[0];
      const lq = (a) => mix('amber', 'paper', 0.18, a);
      // 액 속, 초점 밖의 기포
      const R = rng(7);
      for (let i = 0; i < 8; i++) { const bx = X + (R() - 0.5) * 0.05, by = yL + 0.004 + R() * 0.02, br = 0.002 + R() * 0.004; const gr = c.createRadialGradient(bx, by, 0, bx, by, br); gr.addColorStop(0, rgba('paper', 0)); gr.addColorStop(0.82, rgba('paper', 0.08)); gr.addColorStop(1, rgba('paper', 0)); c.fillStyle = gr; c.beginPath(); c.arc(bx, by, br, 0, TAU); c.fill(); }
      // 1) 떠오르는 기포 → 액면의 막(간섭 띠) → 위부터 열림
      const rise = smr(0.395, 0.44, p), thin = smr(0.44, 0.457, p), burst = smr(0.457, 0.468, p);
      const cy = lerp(yL + 0.018, yL - RB * 0.42, ease(rise));
      if (burst < 1) {
        c.save(); c.beginPath(); c.rect(X - 0.05, yL, 0.1, 0.06); c.clip();
        const g1 = c.createRadialGradient(X - RB * 0.35, cy - RB * 0.35, RB * 0.05, X, cy, RB);
        g1.addColorStop(0, rgba('paper', 0.22)); g1.addColorStop(0.72, rgba('soot', 0.18)); g1.addColorStop(1, rgba('paper', 0.42));
        c.fillStyle = g1; c.beginPath(); c.arc(X, cy, RB, 0, TAU); c.fill(); scirc(g, X, cy, RB, rgba('paper', 0.6), 1.6);
        c.restore();
        const v = clamp((yL - cy) / RB, -1, 1);
        if (v > -0.999) {
          const as = Math.asin(v), a0 = Math.PI - as, a1 = TAU + as, top = Math.PI * 1.5, gap = burst * (top - a0);
          if (burst <= 0) {
            c.fillStyle = rgba('paper', 0.05 + 0.05 * thin); c.beginPath(); c.arc(X, cy, RB, a0, a1); c.closePath(); c.fill();
            for (let k = 1; k <= 3; k++) scirc(g, X, cy, RB * (1 - 0.07 * k), k % 2 ? rgba('amber', 0.32 * thin) : rgba('cu', 0.28 * thin), 2.4, a0 + 0.12 * k, a1 - 0.12 * k);
          }
          c.lineCap = 'round';
          scirc(g, X, cy, RB, rgba('paper', 0.82), 2.2, a0, top - gap); scirc(g, X, cy, RB, rgba('paper', 0.82), 2.2, top + gap, a1);
          c.lineCap = 'butt';
          if (burst > 0) { const R2 = rng(19); for (let k = 0; k < 12; k++) { const side = k % 2 ? 1 : -1, ang = top + side * gap * (0.3 + 0.7 * R2()), rx = X + Math.cos(ang) * RB, ry = cy + Math.sin(ang) * RB, sp = 0.004 + R2() * 0.007, th = -Math.PI / 2 + side * (0.3 + R2() * 1.0); circ(g, rx + Math.cos(th) * sp * burst, ry + Math.sin(th) * sp * burst + 0.005 * burst * burst, 0.0002 + R2() * 0.00032, rgba('paper', 0.8 * (1 - burst * 0.5))); } }
        }
      }
      // 2) 터진 자리에서 퍼지는 물결
      if (p > 0.457) { const t = (p - 0.457) / 0.1; for (let k = 0; k < 3; k++) { const rr = 0.002 + (t - k * 0.25) * 0.03; if (rr <= 0.0022) continue; c.strokeStyle = rgba('paper', 0.32 * Math.max(0, 1 - t)); lw(g, 1.4); c.beginPath(); c.ellipse(X, yL + 0.0002, rr, rr * 0.08, 0, 0, TAU); c.stroke(); } }
      // 3) 물기둥(워딩턴 제트): 0.462-0.49에 솟고 끝 방울이 자라며, 0.49에 떨어져 나간 뒤 가라앉는다
      const up = smr(0.462, 0.49, p), down = smr(0.493, 0.54, p), att = p < 0.49;
      const H = att ? HJ * Math.sin(Math.PI / 2 * up) : (HJ - 1.9 * RD) * (1 - 0.92 * down);
      const rt = att ? lerp(0.0011, RD * 0.95, smr(0.468, 0.49, p)) : 0;
      let ytop = yL;
      if (H > 0.0004) {
        const wb = 0.0026, wc = 0.0009 + 0.0004 * (1 - up); ytop = yL - H + (att ? rt * 1.9 : 0);
        c.fillStyle = lq(0.92); c.beginPath();
        c.moveTo(X - wb * 2.4, yL + 0.0003);
        c.bezierCurveTo(X - wb * 0.7, yL, X - wc, yL - H * 0.2, X - wc, yL - (yL - ytop) * 0.55);
        c.quadraticCurveTo(X - wc * 0.55, ytop + (yL - ytop) * 0.1, X - wc * 0.5, ytop);
        c.lineTo(X + wc * 0.5, ytop);
        c.quadraticCurveTo(X + wc * 0.55, ytop + (yL - ytop) * 0.1, X + wc, yL - (yL - ytop) * 0.55);
        c.bezierCurveTo(X + wc, yL - H * 0.2, X + wb * 0.7, yL, X + wb * 2.4, yL + 0.0003);
        c.closePath(); c.fill();
        c.strokeStyle = rgba('paper', 0.55); lw(g, 1.6); c.beginPath(); c.moveTo(X - wc * 0.9, yL - H * 0.25); c.lineTo(X - wc * 0.55, ytop + 0.0004); c.stroke();
        c.strokeStyle = s0.col(); lw(g, 2.4); c.beginPath(); for (let j = 0; j <= 20; j++) { const t = j / 20, yy = lerp(yL + 0.002, ytop, t), xx = X + Math.sin(t * 9 + p * 80) * wc * 0.35; j ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.stroke();
        if (att) blob(g, X, ytop - rt * 0.95 + 0.0002, rt, p, 0);
      }
      // 4) 떨어져 나간 방울: 가닥이 묻어 떠난다(이름은 방울 곁에)
      let nx = 0, ny = 0, nOn = 0;
      if (!att) {
        const fly = smr(0.49, 0.6, p), yD = yL - HJ + RD * 0.95 - 0.0002 - 0.006 * fly, xD = X + 0.0012 * fly;
        const wob = 0.08 * Math.sin((p - 0.49) * 260) * Math.exp(-(p - 0.49) * 45);
        if (H > 0.0004 && fly < 0.5) { c.strokeStyle = rgba('amber', 0.8 * (1 - fly * 2)); lw(g, 1.4); c.beginPath(); c.moveTo(xD, yD + RD * 0.98); c.lineTo(X, ytop); c.stroke(); }
        blob(g, xD, yD, RD, p, wob);
        nx = xD; ny = yD; nOn = 1 - smr(0.57, 0.6, p);
      } else if (p > 0.47) { nx = X; ny = ytop - rt * 0.95; nOn = smr(0.47, 0.48, p); }
      if (nOn > 0) {
        const fpx = clamp(Math.min(g.W, g.H) * 0.034, 17, 28), hw = fpx / g.k, rr = att ? rt : RD;
        const tw = hw * 0.98 * Array.from(s0.nm).length, rgt = nx + rr * 1.25 + 8 * g.px + tw < g.x1 - 6 * g.px, sd = rgt ? 1 : -1;
        const lx = nx + sd * (rr * 1.25 + 8 * g.px), ly = ny + rr * 0.62;
        c.save(); c.globalAlpha = nOn;
        line(g, nx + sd * rr * 0.8, ny + rr * 0.55, lx - sd * 4 * g.px, ly, rgba('amber', 0.85), 1.2);
        wtext(g, s0.nm, lx, ly, hw, F.serif, PAL.amber, rgt ? 'left' : 'right', 'middle', '700');
        c.restore();
      }
    },
    cuts: [0, 0.25, 0.5, 0.75, 1],
    cutCap: (i) => ['막 끓기 시작한 솥', '선도와 가로선', '튄 방울과 되풀이된 말', '레일리 곡선과 시간 띠', '남은 것'][i]
  };
})();
