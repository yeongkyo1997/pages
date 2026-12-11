// ── S-07 스피릿 세이프: 절단(중반 절정 세트피스) ──────────────────────
// 월드(거리1 전경): 가운데 세이프(놋쇠 테 유리 상자, 회전 주둥이, 세 출구), 왼쪽에 스피릿 스틸과 냉각 통,
// 오른쪽 벽에 유출 곡선판, 세이프 아래에 수기 셋(초류·본류·후류).
// 줄기에는 S-01-S-06의 한 줄 여섯과 수치 라벨 일곱이 휘발도 순서(「자가 품평」)로 흐른다. 펜이 첫 절단선에 닿는 p 0.39,
// 둘째 절단선에 닿는 p 0.73이 문턱이므로, 흐른 양 V(p)는 손님이 옮긴 두 선에 맞춰 구간마다 늘어난다.
(function () {
  const SF = { x0: -0.065, x1: 0.065, y0: -0.095, y1: -0.005 };
  const PIV = { x: 0, y: -0.083 }, LS = 0.042, BX = [-0.035, 0, 0.035], BY = -0.03;
  const ANG = BX.map((x) => Math.asin(clamp(-x / LS, -1, 1)));           // 주둥이 각(끝이 왼쪽이면 양수)
  const CP = { x0: 0.19, x1: 0.31, y0: -0.1375, y1: -0.0625 };           // 유출 곡선판
  const RX = [-0.1, 0.02, 0.14], RW = 0.075, RY0 = 0.09, RY1 = 0.235, RH = 0.13;
  const STL = { cx: -0.47, by: 0.25, w: 0.32, neck: 0.17 }, TUB = { x0: -0.3, x1: -0.175, y0: -0.16, y1: 0.08 };
  const NM = ['초류', '본류', '후류'];
  const P1 = 0.39, P2 = 0.73, PE = 0.95;
  // 둘째 증류의 유출 도수 y(V): S-05와 같은 평형 모형(상대 휘발도 3.2), 레일리 식(설명용)
  const AL = 3.2, X0 = 0.6, yEq = (x) => AL * x / (1 + (AL - 1) * x);
  const RAY = (() => { const n = 120, xs = [X0], l = [0]; let I = 0; for (let i = 1; i <= n; i++) { const xa = X0 - (X0 - 0.01) * (i - 1) / n, xb = X0 - (X0 - 0.01) * i / n, xm = (xa + xb) / 2; I += (xa - xb) / (yEq(xm) - xm); xs.push(xb); l.push(-I); } return { xs, l }; })();
  const xOfW = (wf) => { const L = Math.log(Math.max(1e-6, wf)), { xs, l } = RAY; for (let i = 1; i < xs.length; i++) if (l[i] <= L) return lerp(xs[i - 1], xs[i], inv(l[i - 1], l[i], L)); return xs[xs.length - 1]; };
  const yOfV = (v) => yEq(xOfW(1 - 0.97 * clamp(v)));

  // 흐르는 줄 열셋(원래 순서). 수치 라벨은 화면에 이미 센 값을 옮겨 적은 것이라 다시 세지 않는다
  const strip = (t) => t.replace(/\{\d+\}/g, '');
  const LN = (id) => strip(D.copy.LINES[id].sents.map((s) => s.t).join(' '));
  const dd = DER.days(), ot = DER.outTime(), nose = D.chalk.items.filter((i) => i.nose === '모름').length, full = D.ledger.cells.filter((c) => c.state === '찬 병').length;
  const IT = [
    { k: 'l', s: 'S-01', t: LN('S-01') }, { k: 'n', s: 'S-01', t: `첫 출고에서 ${dd != null ? nf(dd) : '—'}일` },
    { k: 'l', s: 'S-02', t: LN('S-02') }, { k: 'n', s: 'S-02', t: `칠판의 모름 ${nose}줄` },
    { k: 'l', s: 'S-03', t: LN('S-03') }, { k: 'n', s: 'S-03', t: `찬 병 ${full} / 28` },
    { k: 'l', s: 'S-04', t: LN('S-04') }, { k: 'n', s: 'S-04', t: `충전량 ${isFilled(6) ? CELL(6).v.tokens / 10000 + '만' : '—'} 토큰` },
    { k: 'l', s: 'S-05', t: LN('S-05') }, { k: 'n', s: 'S-05', t: `수기까지 ${ot != null ? nf(Math.round(ot)) : '—'}초` },
    { k: 'l', s: 'S-06', t: LN('S-06') }, { k: 'n', s: 'S-06', t: `원료값 ${isFilled(8) ? nf(CELL(8).v.usd) : '—'} USD / 100만 토큰` },
    { k: 'n', s: 'S-06', t: `캐시 읽기 ${isFilled(10) ? nf(CELL(10).v.cacheRead, 2) : '—'} USD` }
  ];
  const NI = IT.length, FLOW = [1, 0, 8, 7, 4, 5, 2, 9, 11, 3, 10, 12, 6];   // 휘발도 순서(「자가 품평」, 높은 것부터)
  const RANK = []; FLOW.forEach((o, r) => { RANK[o] = r; });

  // 흐른 양 V(p)와 줄마다의 갈 곳·흐른 때·가라앉은 때
  const Vof = (p, st) => { const v1 = st.c1 / NI, v2 = st.c2 / NI; if (p <= P1) return v1 * p / P1; if (p <= P2) return v1 + (v2 - v1) * (p - P1) / (P2 - P1); return Math.min(1, v2 + (1 - v2) * (p - P2) / (PE - P2)); };
  const pOfV = (v, st) => { const v1 = st.c1 / NI, v2 = st.c2 / NI; if (v <= v1) return v1 > 0 ? P1 * v / v1 : 0; if (v <= v2) return P1 + (P2 - P1) * (v - v1) / Math.max(1e-6, v2 - v1); return P2 + (PE - P2) * (v - v2) / Math.max(1e-6, 1 - v2); };
  function plan(st) {
    const nh = st.c2 - st.c1, out = [];
    for (let r = 0; r < NI; r++) {
      const o = FLOW[r], dst = r < st.c1 ? 0 : r < st.c2 ? 1 : 2, pf = pOfV((r + 0.5) / NI, st);
      const ps = dst === 1 ? 0.45 + 0.39 * (r - st.c1 + 1) / nh : pf + 0.04;
      out[o] = { o, r, dst, pf, ps };
    }
    st.plan = out;
    const ch = [0, 0, 0], ln = [0, 0, 0], nails = [0, 0, 0];
    for (const q of out) { ch[q.dst] += st.len[q.o]; ln[q.dst]++; if (IT[q.o].k === 'n') nails[q.dst]++; }
    st.ch = ch; st.ln = ln; st.nails = nails; st.total = st.len.reduce((a, b) => a + b, 0);
    st.yield = st.total ? Math.round(ch[1] / st.total * 100) : 0;
    let s = 0, n = 0; for (let v = st.c1 / NI; v < st.c2 / NI; v += 0.004) { s += yOfV(v); n++; } st.abv = n ? Math.round(s / n * 100) : null;
  }
  // 받은 글자: 줄이 가라앉으면 액면이 p 0.02 동안 그 글자 수만큼 오른다
  const sunk = (st, dst, p) => { let a = 0; for (const q of st.plan) if (q.dst === dst) a += st.len[q.o] * smr(q.ps, q.ps + 0.02, p); return a; };
  const lvl = (st, chars) => RY1 - RH * chars / Math.max(1, st.total);

  // ── 그림 ──
  function wall(g) {
    const c = g.c;
    rect(g, -2, -1.4, 4, 2.8, mix('ink', 'soot', 0.5));
    c.strokeStyle = rgba('ink', 0.85); lw(g, 1); c.beginPath(); for (let y = -1.3; y < 0.25; y += 0.05) { c.moveTo(-2, y); c.lineTo(2, y); } c.stroke();
    // 높은 창(새벽빛)과 바닥에 떨어진 빛
    const wx = -0.74, wy0 = -0.42, wy1 = -0.02, ww = 0.16;
    c.fillStyle = rgba('paper', 0.07); c.beginPath(); c.moveTo(wx, wy1); c.lineTo(wx, wy0 + ww / 2); c.arc(wx + ww / 2, wy0 + ww / 2, ww / 2, Math.PI, 0); c.lineTo(wx + ww, wy1); c.closePath(); c.fill();
    c.strokeStyle = rgba('paper', 0.16); lw(g, 1.5); c.stroke(); c.beginPath(); c.moveTo(wx + ww / 2, wy0); c.lineTo(wx + ww / 2, wy1); c.moveTo(wx, (wy0 + wy1) / 2 + 0.04); c.lineTo(wx + ww, (wy0 + wy1) / 2 + 0.04); c.stroke();
    rect(g, -2, 0.25, 4, 1.4, mix('ink', 'soot', 0.2));
    c.fillStyle = rgba('paper', 0.035); c.beginPath(); c.moveTo(wx - 0.02, 0.25); c.lineTo(wx + ww + 0.02, 0.25); c.lineTo(wx + ww + 0.3, 0.5); c.lineTo(wx + 0.12, 0.5); c.fill();
    line(g, -2, 0.25, 2, 0.25, rgba('cu', 0.35), 1);
  }
  function spiritStill(g, p) {
    const c = g.c, s = still(g, STL.cx, STL.by, STL.w, { neck: STL.neck, dark: 0.12 });
    // 라인 암 → 냉각 통
    c.strokeStyle = cuGrad(g, STL.cx, TUB.x0, 0.2); c.lineWidth = STL.w * 0.045; c.lineCap = 'round';
    c.beginPath(); c.moveTo(STL.cx + 0.004, s.neckTop + 0.008); c.quadraticCurveTo(STL.cx + 0.08, s.neckTop - 0.04, TUB.x0 + 0.03, TUB.y0 + 0.02); c.stroke(); c.lineCap = 'butt';
    // 나무 냉각 통(세로 널과 쇠 테)
    const tg = c.createLinearGradient(TUB.x0, 0, TUB.x1, 0); tg.addColorStop(0, mix('ink', 'cu', 0.2)); tg.addColorStop(0.45, mix('ink', 'cu', 0.42)); tg.addColorStop(1, mix('ink', 'cu', 0.15));
    c.fillStyle = tg; c.fillRect(TUB.x0, TUB.y0, TUB.x1 - TUB.x0, TUB.y1 - TUB.y0);
    c.strokeStyle = rgba('soot', 0.55); lw(g, 1); c.beginPath(); for (let k = 1; k < 9; k++) { const x = TUB.x0 + (TUB.x1 - TUB.x0) * k / 9; c.moveTo(x, TUB.y0); c.lineTo(x, TUB.y1); } c.stroke();
    for (const f of [0.12, 0.5, 0.88]) rect(g, TUB.x0 - 0.002, TUB.y0 + (TUB.y1 - TUB.y0) * f - 0.004, TUB.x1 - TUB.x0 + 0.004, 0.008, mix('soot', 'paper', 0.12));
    srect(g, TUB.x0, TUB.y0, TUB.x1 - TUB.x0, TUB.y1 - TUB.y0, mix('cu', 'soot', 0.3), 1.2);
    // 끓음: 솥 어깨의 들여다보는 창
    const wx = STL.cx, wy = STL.by - STL.w * 0.42, wr = STL.w * 0.09;
    circ(g, wx, wy, wr * 1.2, mix('brass', 'cu', 0.6));
    circ(g, wx, wy, wr, mix('soot', 'brass', 0.25));
    c.save(); c.beginPath(); c.arc(wx, wy, wr, 0, TAU); c.clip();
    for (let k = 0; k < 9; k++) { const ph = (p * 30 + k * 0.37) % 1, bx = wx + (((k * 0.61) % 1) - 0.5) * wr * 1.5, by = wy + wr - ph * wr * 2; scirc(g, bx, by, wr * (0.08 + 0.06 * ((k * 0.3) % 1)), rgba('paper', 0.55), 1); }
    c.restore();
    safeFeed(g, false);
  }
  // 냉각 통 → 세이프 윗면으로 드는 관과 세이프 받침(전환 ㄴ은 냉각 통 없이 위에서 내려오는 관만)
  function safeFeed(g, alone, legTo, pipeTop) {
    const c = g.c, y0 = pipeTop != null ? pipeTop : -0.7;
    c.strokeStyle = mix('cu', 'soot', 0.25); c.lineWidth = 0.007; c.lineJoin = 'round';
    c.beginPath(); if (alone) c.moveTo(-0.11, y0); else { c.moveTo(TUB.x1, TUB.y1 - 0.02); c.lineTo(-0.11, TUB.y1 - 0.02); } c.lineTo(-0.11, -0.14); c.lineTo(0, -0.14); c.lineTo(0, SF.y0); c.stroke();
    if (alone && pipeTop != null) rect(g, -0.118, y0 - 0.004, 0.016, 0.006, mix('cu', 'soot', 0.1));   // 벽에서 나오는 관 끝 테
    c.fillStyle = mix('ink', 'cu', 0.3); c.fillRect(SF.x0 + 0.01, SF.y1, SF.x1 - SF.x0 - 0.02, 0.006);
    const ly = legTo != null ? legTo : 0.25;
    for (const x of [SF.x0 + 0.014, SF.x1 - 0.014]) rect(g, x - 0.002, SF.y1 + 0.006, 0.004, ly - SF.y1 - 0.006, mix('ink', 'cu', 0.22));
  }
  // 세 출구 → 수기 관
  function pipes(g) {
    const c = g.c; c.strokeStyle = mix('cu', 'soot', 0.3); c.lineWidth = 0.005; c.lineJoin = 'round';
    for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(BX[i], SF.y1); c.lineTo(BX[i], 0.03 + i * 0.012); c.lineTo(RX[i], 0.03 + i * 0.012); c.lineTo(RX[i], RY0 + 0.004); c.stroke(); }
  }
  const tipOf = (a) => ({ x: PIV.x - Math.sin(a) * LS, y: PIV.y + Math.cos(a) * LS });
  function spoutAng(g, p, st) {
    if (st.fix != null) return ANG[st.fix];
    const t1 = g.th('cut1'), t2 = g.th('cut2');
    return ANG[0] + (ANG[1] - ANG[0]) * t1 + (ANG[2] - ANG[1]) * t2;
  }
  // 지금 흐르는 줄(V가 지나는 자리)
  const curItem = (st, p) => { const v = Vof(p, st); if (v <= 0 || v >= 1) return null; const r = Math.min(NI - 1, Math.floor(v * NI)); return { r, o: FLOW[r], f: v * NI - r }; };
  function safe(g, p, st) {
    const c = g.c, { x0, x1, y0, y1 } = SF;
    // 뒷판과 안쪽
    c.fillStyle = mix('soot', 'ink', 0.4); c.fillRect(x0, y0, x1 - x0, y1 - y0);
    const gl = c.createLinearGradient(x0, y0, x1, y1); gl.addColorStop(0, rgba('paper', 0.06)); gl.addColorStop(0.5, rgba('brass', 0.04)); gl.addColorStop(1, rgba('paper', 0.02)); c.fillStyle = gl; c.fillRect(x0, y0, x1 - x0, y1 - y0);
    // 그릇 셋과 새김 이름
    for (let i = 0; i < 3; i++) {
      const x = BX[i], w = 0.0105, bowl = () => { c.beginPath(); c.moveTo(x - w, BY); c.bezierCurveTo(x - w, BY + 0.011, x - 0.003, BY + 0.0145, x - 0.0022, BY + 0.016); c.lineTo(x + 0.0022, BY + 0.016); c.bezierCurveTo(x + 0.003, BY + 0.0145, x + w, BY + 0.011, x + w, BY); c.closePath(); };
      c.fillStyle = mix('cu', 'soot', 0.3); c.fillRect(x - 0.0022, BY + 0.016, 0.0044, y1 - BY - 0.016);
      bowl(); c.fillStyle = rgba('paper', 0.08); c.fill();
      c.save(); bowl(); c.clip(); c.fillStyle = i === 2 ? rgba('cu', 0.4) : rgba('paper', 0.24); c.fillRect(x - w, BY + 0.0085, 2 * w, 0.01); c.restore();
      bowl(); c.strokeStyle = rgba('paper', 0.6); lw(g, 1.2); c.stroke();
      line(g, x - w * 0.62, BY + 0.003, x - w * 0.7, BY + 0.009, rgba('paper', 0.5), 2);
      rect(g, x - w - 0.001, BY - 0.0012, 2 * w + 0.002, 0.0024, mix('brass', 'cu', 0.3));
      if (i === 1) { line(g, x + 0.002, BY - 0.012, x + 0.002, BY + 0.006, rgba('paper', 0.75), 1.2); c.fillStyle = rgba('paper', 0.35); c.beginPath(); c.ellipse(x + 0.002, BY + 0.0085, 0.0018, 0.0034, 0, 0, TAU); c.fill(); }   // 도수계
      wtext(g, NM[i], x, -0.0085, 0.0034, F.mono, PAL.paper, 'center');
    }
    // 흐르는 줄기: 위 관 → 주둥이 → 그릇
    const a = spoutAng(g, p, st), tp = tipOf(a), it = curItem(st, p), flow = it ? 1 : 0;
    const dst = !it ? 0 : st.plan[it.o].dst, oily = dst === 2;
    if (flow && g.s < 30) {
      line(g, 0, y0, 0, PIV.y, rgba('paper', 0.5), 2.2);
      const sw = 0.0026;
      const gs = c.createLinearGradient(tp.x - sw, 0, tp.x + sw, 0); gs.addColorStop(0, rgba('paper', 0.25)); gs.addColorStop(0.35, rgba('paper', 0.75)); gs.addColorStop(1, rgba('paper', 0.3));
      c.fillStyle = gs; c.fillRect(tp.x - sw / 2, tp.y, sw, BY - tp.y + 0.002);
      if (oily) { c.fillStyle = rgba('ink', 0.65); for (let k = 0; k < 6; k++) { const yy = tp.y + ((k / 6 + p * 9) % 1) * (BY - tp.y); c.fillRect(tp.x - sw / 2, yy, sw, 0.0016); } }
      // 줄기에 실린 글자(아래로 흘러내린다)
      const tx = IT[it.o].t, n = Array.from(tx), step = 0.0016, len = BY - tp.y - 0.003, off = it.f * n.length * step;
      c.save(); c.beginPath(); c.rect(tp.x - 0.003, tp.y + 0.002, 0.006, len); c.clip();
      for (let k = 0; k < n.length; k++) { const yy = tp.y + 0.003 + off - k * step; if (yy < tp.y || yy > tp.y + len + step) continue; wtext(g, n[k], tp.x, yy, 0.0013, F.mono, oily ? PAL.ink : PAL.ink, 'center'); }
      c.restore();
    }
    // 회전 주둥이
    c.save(); c.translate(PIV.x, PIV.y); c.rotate(a);
    const sg = c.createLinearGradient(-0.004, 0, 0.004, 0); sg.addColorStop(0, mix('cu', 'soot', 0.35)); sg.addColorStop(0.45, mix('brass', 'paper', 0.35)); sg.addColorStop(1, mix('cu', 'soot', 0.4));
    c.fillStyle = sg; c.fillRect(-0.0032, 0, 0.0064, LS); c.fillStyle = mix('brass', 'paper', 0.2); c.fillRect(-0.0036, LS - 0.0012, 0.0072, 0.0012);
    c.restore();
    circ(g, PIV.x, PIV.y, 0.0058, mix('brass', 'cu', 0.4)); circ(g, PIV.x, PIV.y, 0.0028, mix('brass', 'paper', 0.3));
    // 유리 반사와 놋쇠 테
    c.save(); c.beginPath(); c.rect(x0, y0, x1 - x0, y1 - y0); c.clip();
    c.fillStyle = rgba('paper', 0.07); for (const [a0, w] of [[-0.05, 0.012], [-0.02, 0.005], [0.03, 0.02]]) { c.beginPath(); c.moveTo(a0, y0); c.lineTo(a0 + w, y0); c.lineTo(a0 + w - 0.05, y1); c.lineTo(a0 - 0.05, y1); c.fill(); }
    c.restore();
    c.strokeStyle = mix('brass', 'cu', 0.35); c.lineWidth = 0.004; c.strokeRect(x0, y0, x1 - x0, y1 - y0);
    c.strokeStyle = mix('brass', 'paper', 0.3); lw(g, 1); c.strokeRect(x0 + 0.002, y0 + 0.002, x1 - x0 - 0.004, y1 - y0 - 0.004);
    for (const [bx, by] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1], [0, y0], [0, y1]]) circ(g, bx, by, 0.0016, mix('brass', 'soot', 0.3));
    // 검정관의 자물쇠(잠김)
    const lx = x1 - 0.012, ly = y1 + 0.001;
    c.strokeStyle = mix('brass', 'soot', 0.2); c.lineWidth = 0.0012; c.beginPath(); c.arc(lx, ly, 0.0028, Math.PI, 0); c.stroke();
    c.fillStyle = mix('brass', 'cu', 0.3); c.fillRect(lx - 0.0036, ly, 0.0072, 0.006);
    return { a, tp, it, dst };
  }
  // 유출 곡선판: 판 텍스처 세 장(초류·본류·후류 쪽)이 transform만으로 갈라진다
  function plateFace(g, p, st, v) {
    const c = g.c, { x0, x1, y0, y1 } = CP, W = x1 - x0, H = y1 - y0, px = (vv) => x0 + 0.008 + (W - 0.016) * vv, py = (yy) => y1 - 0.008 - (H - 0.02) * yy;
    c.fillStyle = mix('paper', 'brass', 0.12); c.fillRect(x0, y0, W, H);
    c.strokeStyle = rgba('ink', 0.14); lw(g, 1); c.beginPath(); for (let k = 0; k <= 10; k++) { c.moveTo(px(k / 10), py(0)); c.lineTo(px(k / 10), py(1)); c.moveTo(px(0), py(k / 10)); c.lineTo(px(1), py(k / 10)); } c.stroke();
    line(g, px(0), py(0), px(1), py(0), PAL.ink, 1.4); line(g, px(0), py(0), px(0), py(1), PAL.ink, 1.4);
    wtext(g, '0', px(0) - 0.0016, py(0) + 0.0034, 0.0028, F.mono, PAL.ink, 'right');
    wtext(g, '흐른 양 →', px(0.5), py(0) + 0.0042, 0.0026, F.mono, PAL.ink, 'center');
    wtext(g, '도수', px(0) + 0.0014, py(1) - 0.0008, 0.0026, F.mono, PAL.ink, 'left');
    // 미리 그은 연필 곡선과 펜이 지나간 잉크 곡선
    c.setLineDash([pw(g, 3), pw(g, 3)]); c.strokeStyle = rgba('ink', 0.35); lw(g, 1); c.beginPath(); for (let k = 0; k <= 80; k++) { const vv = k / 80; k ? c.lineTo(px(vv), py(yOfV(vv))) : c.moveTo(px(vv), py(yOfV(vv))); } c.stroke(); c.setLineDash([]);
    c.strokeStyle = mix('cu', 'ink', 0.45); lw(g, 2.2); c.beginPath(); for (let k = 0; k <= 120; k++) { const vv = v * k / 120; k ? c.lineTo(px(vv), py(yOfV(vv))) : c.moveTo(px(vv), py(yOfV(vv))); } c.stroke();
    // 줄의 자리(휘발도 순): 한 줄은 동그라미, 수치 라벨은 네모
    for (let r = 0; r < NI; r++) { const vv = (r + 0.5) / NI, x = px(vv), y = py(0) - 0.0024, o = FLOW[r], on = v >= vv; if (IT[o].k === 'n') { c.fillStyle = on ? PAL.cu : 'transparent'; c.strokeStyle = PAL.ink; lw(g, 1); c.fillRect(x - 0.0011, y - 0.0011, 0.0022, 0.0022); c.strokeRect(x - 0.0011, y - 0.0011, 0.0022, 0.0022); } else { circ(g, x, y, 0.0012, on ? PAL.cu : mix('paper', 'ink', 0.25)); scirc(g, x, y, 0.0012, PAL.ink, 1); } }
    return { px, py };
  }
  function plate(g, p, st) {
    const vis = st.fix != null ? 1 : p < 0.445 ? 1 : p < 0.47 ? 1 - smr(0.445, 0.47, p) : p < 0.655 ? 0 : p < 0.68 ? smr(0.655, 0.68, p) : 1 - smr(0.79, 0.82, p);
    if (vis <= 0.01) return null;
    const c = g.c; c.save(); c.globalAlpha = vis; const r = plateIn(g, p, st); c.restore(); return r;
  }
  function plateIn(g, p, st) {
    const c = g.c, v = Vof(p, st), { x0, x1, y0, y1 } = CP, W = x1 - x0, H = y1 - y0;
    const fx = (vv) => x0 + 0.008 + (W - 0.016) * vv, cx1 = fx(st.c1 / NI), cx2 = fx(st.c2 / NI);
    const s1 = Math.max(0, smr(P1, P1 + 0.06, p) + Math.max(0, g.th('cut1') - 1)), s2 = Math.max(0, smr(P2, P2 + 0.05, p) + Math.max(0, g.th('cut2') - 1));
    const pieces = [[x0 - 0.01, cx1, -0.16 * s1], [cx1, cx2, 0], [cx2, x1 + 0.01, 0.16 * s2]];
    let geo = null;
    for (const [a, b, dx] of pieces) {
      if (b <= a) continue;
      c.save(); c.translate(dx, 0); c.beginPath(); c.rect(a, y0 - 0.02, b - a, H + 0.04); c.clip();
      c.fillStyle = mix('brass', 'cu', 0.35); c.fillRect(x0 - 0.004, y0 - 0.004, W + 0.008, H + 0.008);
      geo = plateFace(g, p, st, v);
      c.restore();
      if (dx) { c.save(); c.translate(dx, 0); line(g, dx < 0 ? b : a, y0 - 0.004, dx < 0 ? b : a, y1 + 0.004, mix('cu', 'ink', 0.3), 2); c.restore(); }
    }
    // 두 절단선(구리 띠): 판 위에 서 있고 갈라진 뒤에도 자리를 지킨다
    for (const [x, k] of st.noCuts ? [] : [[cx1, 1], [cx2, 2]]) {
      const hl = st.drag === k ? 1 : 0;
      c.fillStyle = cuGrad(g, x - 0.0014, x + 0.0014, 0); c.fillRect(x - 0.0012, y0 - 0.006, 0.0024, H + 0.012);
      line(g, x, y0 - 0.006, x, y1 + 0.006, mix('brass', 'paper', 0.4 + 0.4 * hl), 1);
    }
    // 펜
    const pxv = fx(v), pyv = y1 - 0.008 - (H - 0.02) * yOfV(v);
    line(g, pxv, y0 - 0.012, pxv, pyv - 0.003, mix('brass', 'soot', 0.2), 1.6);
    c.fillStyle = PAL.ink; c.beginPath(); c.moveTo(pxv, pyv); c.lineTo(pxv - 0.0016, pyv - 0.004); c.lineTo(pxv + 0.0016, pyv - 0.004); c.fill();
    return geo;
  }
  // 수기 셋: 글자 눈금(한 칸 = 10자, 0에서 시작), 액면, 놋쇠 못(남은 수치)
  function receivers(g, p, st) {
    const c = g.c, step = RH * 10 / Math.max(1, st.total);
    for (let i = 0; i < 3; i++) {
      const xc = RX[i], x0 = xc - RW / 2, ch = sunk(st, i, p), ly = lvl(st, ch);
      // 액
      if (ch > 0) {
        const lg = c.createLinearGradient(x0, 0, x0 + RW, 0); const base = i === 2 ? 'cu' : 'paper', al = i === 2 ? 1 : 0.42;
        lg.addColorStop(0, mix(base, 'soot', i === 1 ? 0.25 : 0.4, 0.75 * al)); lg.addColorStop(0.5, mix(base, 'paper', 0.2, 0.7 * al)); lg.addColorStop(1, mix(base, 'soot', 0.45, 0.75 * al));
        c.fillStyle = lg; c.fillRect(x0 + 0.002, ly, RW - 0.004, RY1 - ly - 0.002);
        line(g, x0 + 0.002, ly, x0 + RW - 0.002, ly, rgba('paper', 0.7), 1.2);
        if (i === 2) { c.fillStyle = rgba('ink', 0.35); for (let k = 0; k < 4; k++) c.fillRect(x0 + 0.002, ly + 0.003 + k * 0.006, RW - 0.004, 0.0012); }
      }
      // 글자 눈금(안쪽 벽)
      c.strokeStyle = rgba('paper', 0.75); lw(g, 1); c.beginPath();
      for (let k = 0, y = RY1; y >= RY0 + 0.004; k++, y -= step) { const L = k % 10 ? 0.004 : 0.008; c.moveTo(xc - 0.016, y); c.lineTo(xc - 0.016 + L, y); }
      c.stroke();
      // 유리 원통과 놋쇠 띠
      c.strokeStyle = rgba('paper', 0.55); lw(g, 1.3); c.beginPath(); c.moveTo(x0, RY0); c.lineTo(x0, RY1); c.lineTo(x0 + RW, RY1); c.lineTo(x0 + RW, RY0); c.stroke();
      line(g, x0 + RW * 0.16, RY0 + 0.006, x0 + RW * 0.16, RY1 - 0.006, rgba('paper', 0.18), 3);
      rect(g, x0 - 0.002, RY0 - 0.006, RW + 0.004, 0.006, mix('brass', 'cu', 0.4));
      rect(g, x0 - 0.002, RY1, RW + 0.004, 0.006, mix('brass', 'cu', 0.4));
      wtext(g, NM[i], xc, RY1 + 0.016, 0.006, F.mono, PAL.paper, 'center');
    }
    // 본류 곁 '남은 수치' 놋쇠 띠: 수치 라벨이 가라앉은 높이에 못이 박힌다
    const nx = RX[1] + 0.012;
    rect(g, nx - 0.0012, RY0 + 0.008, 0.0024, RY1 - RY0 - 0.012, mix('brass', 'cu', 0.45));
    let acc = 0;
    for (const q of st.plan.filter((q2) => q2.dst === 1).sort((a, b) => a.ps - b.ps)) {
      acc += st.len[q.o];
      if (IT[q.o].k !== 'n' || p < q.ps) continue;
      const y = lvl(st, acc) + 0.0015, k = smr(q.ps, q.ps + 0.015, p), x = nx + 0.006 * (1 - k);
      circ(g, x, y, 0.0019, mix('brass', 'paper', 0.3)); circ(g, x - 0.0005, y - 0.0005, 0.0007, rgba('paper', 0.8)); scirc(g, x, y, 0.0019, mix('brass', 'soot', 0.45), 1);
    }
  }

  // 접사: 주둥이 입술의 놋쇠 연마 결과 모세관 둔덕(입술 끝에 매달린 방울과 떨어지는 실)
  function lip(g, p, a) {
    const vis = smr(40, 90, g.s); if (vis <= 0.01) return;
    const c = g.c, tp = tipOf(a), dx = -Math.sin(a), dy = Math.cos(a), nx = dy, ny = -dx, ro = 0.0032, ri = 0.0021;
    c.save(); c.globalAlpha = vis;
    // 관 겉면의 연마 결(축을 따라 가는 고운 줄), 관 안에서만
    const back = 0.03, B = [tp.x - dx * back, tp.y - dy * back];
    c.save(); c.beginPath(); c.moveTo(B[0] + nx * ro, B[1] + ny * ro); c.lineTo(tp.x + nx * ro, tp.y + ny * ro); c.lineTo(tp.x - nx * ro, tp.y - ny * ro); c.lineTo(B[0] - nx * ro, B[1] - ny * ro); c.closePath(); c.clip();
    const R = rng(77); for (let k = 0; k < 220; k++) { const o = (R() - 0.5) * 2 * ro, al = 0.04 + R() * 0.14; c.strokeStyle = R() < 0.55 ? rgba('paper', al) : rgba('soot', al); lw(g, 0.6 + R()); c.beginPath(); c.moveTo(B[0] + nx * o, B[1] + ny * o); c.lineTo(tp.x + nx * o, tp.y + ny * o); c.stroke(); }
    c.restore();
    // 입술 끝면: 둥글게 돌린 연마 자국
    c.save(); c.translate(tp.x, tp.y); c.rotate(Math.atan2(ny, nx));
    c.fillStyle = mix('brass', 'paper', 0.35); c.beginPath(); c.ellipse(0, 0, ro, 0.0009, 0, 0, TAU); c.fill();
    c.strokeStyle = rgba('soot', 0.25); lw(g, 0.8); for (let k = 1; k < 7; k++) { c.beginPath(); c.ellipse(0, 0, ro * k / 7, 0.0009 * k / 7, 0, 0, TAU); c.stroke(); }
    c.fillStyle = mix('soot', 'brass', 0.25); c.beginPath(); c.ellipse(0, 0, ri, 0.00062, 0, 0, TAU); c.fill();
    c.restore();
    // 둔덕: 구멍 아래 입술에 매달린 방울. 목을 거쳐 가는 실로 떨어진다
    const lo = { x: tp.x - nx * ri * 0.2 + dx * 0.0006, y: tp.y + 0.0006 }, bc = { x: lo.x - 0.0004, y: lo.y + 0.0021 }, br = 0.0019, th = 0.00042, bot = bc.y + 0.02;
    c.beginPath();
    c.moveTo(tp.x + nx * ri, tp.y + ny * ri);
    c.quadraticCurveTo(bc.x + br * 1.05, bc.y - br * 0.9, bc.x + br, bc.y);
    c.quadraticCurveTo(bc.x + br * 0.9, bc.y + br * 0.95, bc.x + th * 2.4, bc.y + br * 1.45);
    c.quadraticCurveTo(bc.x + th, bc.y + br * 1.9, bc.x + th, bot);
    c.lineTo(bc.x - th, bot);
    c.quadraticCurveTo(bc.x - th, bc.y + br * 1.9, bc.x - th * 2.4, bc.y + br * 1.45);
    c.quadraticCurveTo(bc.x - br * 0.95, bc.y + br * 0.95, bc.x - br, bc.y);
    c.quadraticCurveTo(bc.x - br * 1.05, bc.y - br * 0.8, tp.x - nx * ri, tp.y - ny * ri);
    c.closePath();
    const lg = c.createRadialGradient(bc.x - br * 0.35, bc.y - br * 0.35, br * 0.1, bc.x, bc.y, br * 1.3);
    lg.addColorStop(0, rgba('paper', 0.55)); lg.addColorStop(0.45, rgba('brass', 0.32)); lg.addColorStop(1, rgba('cu', 0.5));
    c.fillStyle = lg; c.fill(); c.strokeStyle = rgba('paper', 0.7); lw(g, 1.6); c.stroke();
    // 방울 속에 거꾸로 비친 입술과 빛점
    c.strokeStyle = rgba('brass', 0.7); lw(g, 2); c.beginPath(); c.ellipse(bc.x, bc.y + br * 0.35, br * 0.55, br * 0.16, 0, 0, Math.PI); c.stroke();
    circ(g, bc.x - br * 0.45, bc.y - br * 0.4, br * 0.13, rgba('paper', 0.95));
    line(g, bc.x + th * 0.35, bc.y + br * 1.7, bc.x + th * 0.35, bot, rgba('paper', 0.6), 1.4);
    c.restore();
  }

  SC['S-07'] = {
    init(sc) {
      const st = sc.st;
      st.c1 = D.defaultCut.v1; st.c2 = D.defaultCut.v2; st.moved = false; st.fix = null;
      // 센 값의 원천: 흐르는 줄 열셋(DOM). 본문에 이미 센 줄의 사본이라 body-dup
      const ol = el('ol', 'sr', IT.map((it) => `<li>${esc(it.t)}</li>`).join('')); ol.setAttribute('data-t', 'body-dup'); ol.setAttribute('aria-label', '줄기에 실린 줄 열셋(원래 순서)'); sc.el.appendChild(ol);
      st.len = $$('li', ol).map((li) => glen(li.textContent));
      plan(st);
      // 흐르는 줄 알림판
      st.tick = addLab(sc, `<span class="lab r s7tick"><b class="s7d"></b> <span class="s7t"></span></span>`, { cls: 'wide', sx: () => 16, sy: (R) => R.h * 0.13, vis: (p) => p > 0.005 && p < 0.78 && !(p > 0.105 && p < 0.225) });
      // 곡선판 설명(판 안 왼쪽 아래, 먹색 글씨)
      const onPlate = (p) => (p > 0.34 && p < 0.44) || (p > 0.69 && p < 0.78);
      addLab(sc, `<div class="lstack">${ilab('y(V) · S-05의 평형 모형으로 셈한 유출 도수')}${rlab('줄의 자리 = 휘발도 순서(「자가 품평」) · ● 한 줄 ■ 수치 라벨')}</div>`, { cls: 'wide onp', a: [CP.x0, CP.y1], f: (s2, k) => E.mob ? [0, 10] : [(CP.x0 + 0.008 + (CP.x1 - CP.x0 - 0.016) * st.c1 / NI - CP.x0 + 0.005) * k, -0.034 * k], vis: onPlate });
      st.cutNote = addLab(sc, `<span class="lab r s7cut"></span>`, { cls: 'wide', sx: () => 16, sy: (R) => R.h * 0.13 + (st.tick.h || 40) + 6, vis: onPlate });
      // 절단선 손잡이(넓은 화면: 판 위에서 가로로 끈다, ←/→)
      const hx = (k) => (s2, kk) => { const v = (k === 1 ? st.c1 : st.c2) / NI; return [(CP.x0 + 0.008 + (CP.x1 - CP.x0 - 0.016) * v - CP.x0) * kk, 0]; };
      st.hd = [1, 2].map((k) => {
        const h = addHot(sc, `${k === 1 ? '첫' : '둘째'} 절단선, ←/→로 옮김`, { a: [CP.x0, CP.y0 - 0.003], cls: 'cut', html: `<span>${k === 1 ? '첫 선' : '둘째 선'}</span>`, f: hx(k), vis: (p) => !E.mob && ((p > 0.22 && p < 0.445) || (p > 0.67 && p < 0.78)) && (CP.x1 - CP.x0) * camFor(sc, p).s * Math.min(E.W, sc.hs || E.H) > 420 });
        h.el.style.touchAction = 'pan-y';
        const setFrom = (cx) => { const cam = camFor(sc, sc.pL.mid), kk = cam.s * Math.min(E.W, sc.hs || E.H), wx = cam.x + (cx - E.W / 2) / kk; const v = (wx - CP.x0 - 0.008) / (CP.x1 - CP.x0 - 0.016); move(k, Math.round(v * NI)); };
        h.el.addEventListener('pointerdown', (e) => { st.drag = k; h.el.setPointerCapture(e.pointerId); e.preventDefault(); });
        h.el.addEventListener('pointermove', (e) => { if (st.drag === k && h.el.hasPointerCapture(e.pointerId)) setFrom(e.clientX); });
        const end = () => { if (st.drag === k) { st.drag = 0; E.hands++; sc.st.dirty = true; } };
        h.el.addEventListener('pointerup', end); h.el.addEventListener('pointercancel', end);
        h.el.addEventListener('keydown', (e) => { const d = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0; if (!d) return; e.preventDefault(); move(k, (k === 1 ? st.c1 : st.c2) + d); E.hands++; });
        return h;
      });
      // 좁은 화면과 키보드: 손잡이 줄의 끌기 막대 둘
      const fmt = (v) => `${v}번째 줄 앞`;
      st.sl = [ctlSlider(sc, { label: '첫 절단선', min: 0, max: NI, step: 1, val: st.c1, fmt, on: (v) => { if (v !== st.c1) move(1, v, true); } }),
        ctlSlider(sc, { label: '둘째 절단선', min: 0, max: NI, step: 1, val: st.c2, fmt, on: (v) => { if (v !== st.c2) move(2, v, true); } })];
      function move(k, v, fromSl) {
        v = clamp(Math.round(v), 0, NI);
        if (k === 1) { st.c1 = v; if (st.c2 < v) st.c2 = v; } else { st.c2 = v; if (st.c1 > v) st.c1 = v; }
        st.moved = true; plan(st); st.dirty = true; st.para = null;
        if (!fromSl) { st.sl[0].set(st.c1); st.sl[1].set(st.c2); } else { if (st.sl[0].get() !== st.c1) st.sl[0].set(st.c1); if (st.sl[1].get() !== st.c2) st.sl[1].set(st.c2); }
        fillYield(st, sc);
      }
      // 본류 문단(DOM 글자, 이미 센 줄이라 body-dup)
      st.para = null;
      st.pl = addLab(sc, `<div class="para s7para" data-t="body-dup" aria-live="polite"></div>`, { cls: 'wide', a: [RX[1] - RW / 2 + 0.003, RY0 + 0.004],
        f: (s2, k) => E.mob ? [-(RX[1] - RW / 2 + 0.003 - camFor(sc, sc.pL.mid).x) * k - E.W / 2 + 8, 0] : [0, 0],
        vis: (p) => p > 0.445 && p < 0.565 });
      // 수기 곁 수치
      addLab(sc, rlab('수기 안 눈금 한 칸 = 10자 · 0에서 시작'), { a: [RX[1] - 0.016, RY0], f: (s2, k) => [-8, (s2.st.lvlNow - RY0) * k + 40], vis: (p) => p > 0.57 && p < 0.66 });
      addLab(sc, blab(D.copy.DECO2['S-07']), { a: [RX[1] + 0.012, RY0], f: (s2, k) => [E.mob ? -(st.nailL.w || 180) - 14 : 12, (s2.st.lvlNow - RY0) * k - (E.mob ? 136 : 118)], vis: (p) => p > 0.57 && p < 0.66 });
      st.nailL = addLab(sc, clab('<span class="s7n">0</span>개', '본류에 남은 수치 라벨 · 놋쇠 못'), { a: [RX[1] + 0.012, RY0], f: (s2, k) => [E.mob ? -(st.nailL.w || 180) - 14 : 12, (s2.st.lvlNow - RY0) * k - (E.mob ? 96 : 70)], vis: (p) => p > 0.57 && p < 0.66 });
      st.nailLab = st.nailL.el.firstElementChild;
      addLab(sc, isFilled(7) ? vlab(7, `수기 한 통 ${nf(CELL(7).v.tokens)} 토큰`, { sub: '본류 수기의 용량' }) : ulab('토큰', '수기 용량 미검정'), { a: [RX[1], RY0], c: true, dy: -58, vis: (p) => p > 0.79 });
      st.cnt = [0, 1, 2].map((i) => addLab(sc, clab(`<span class="s7c">—</span>`, NM[i]), { cls: 's7cnt', a: [RX[i], RY0 + 0.012], c: true, f: (s2, k) => E.mob ? [0, (RY1 - RY0 + 0.03) * k] : [0, 30], vis: (p) => p > 0.9 }));
      // 끝: 수기 셋 오른쪽의 기록 칸(본류 문단, 남은 수치, 7번, 평균 도수)
      st.endP = addLab(sc, `<div class="lstack s7end"><div class="para s7para s7pe" data-t="body-dup"></div><div class="s7slot"></div>${ilab(`<span>본류 평균 도수 <span class="s7a">—</span>%</span>`)}</div>`, { cls: 'wide',
        sx: () => endBox(sc).x, sy: () => endBox(sc).y, vis: (p) => p > 0.9 });
      st.abvL = st.endP;
      addLab(sc, rlab('황 냄새 · S-06에서 목을 스테인리스로 바꿈'), { a: [RX[1], RY0], c: true, dy: -100, vis: (p) => E.share.steel && p > 0.45 });
      // 수기를 누르면 든 줄 목록
      [0, 1, 2].forEach((i) => addHot(sc, `${NM[i]} 수기에 든 줄`, { a: [RX[i], (RY0 + RY1) / 2], cls: 'tag', html: `<span>${NM[i]} 수기</span>`, vis: (p) => p > 0.78,
        on: (ev, h) => { const pl = st.plan.filter((q) => q.dst === i).sort((a, b) => a.o - b.o); note(sc, `<h4>${NM[i]} 수기 · ${pl.length}줄 · ${st.ch[i]}자</h4>${pl.map((q) => `<p>${esc(IT[q.o].t)}</p>`).join('') || '<p>든 줄이 없다.</p>'}<p>${st.moved ? '손님이 옮긴 절단선' : '증류기의 기본 절단 ' + selfmark('「자가 품평」')}</p>`, h.el); } }));
      fillYield(st);
    },
    update(sc, p) {
      const st = sc.st;
      // 지금 흐르는 줄
      st.lvlNow = lvl(st, sunk(st, 1, p));
      let d = '', t = '줄기가 아직 오지 않았다';
      if (p > 0.445 && p < 0.67) { const last = st.plan.filter((q) => q.dst === 1 && p >= q.ps).sort((a, b) => b.ps - a.ps)[0]; d = '본류에 가라앉음'; t = last ? IT[last.o].t : '아직 가라앉은 줄이 없다'; }
      else { const it = curItem(st, p); if (it) { d = `${NM[st.plan[it.o].dst]}로`; t = IT[it.o].t; } }
      if (st.tk !== d + t) { st.tk = d + t; $('.s7d', st.tick.el).textContent = d; $('.s7t', st.tick.el).textContent = t; remeasure(st.tick); }
      // 절단 설명
      const ck = `${st.c1},${st.c2},${st.moved}`;
      if (st.ck !== ck) { st.ck = ck; st.cutNote.el.firstChild.innerHTML = st.moved ? `손님이 옮긴 절단 · 첫 선 ${st.c1}번째 줄 앞, 둘째 선 ${st.c2}번째 줄 앞` : `증류기의 기본 절단 ${selfmark('「자가 품평」')}`; }
      // 본류 문단: 가라앉은 줄만, 원래 순서로
      const hs = st.plan.filter((q) => q.dst === 1 && p >= q.ps).sort((a, b) => a.o - b.o).map((q) => q.o), pk = hs.join(',');
      if (st.para !== pk) { st.para = pk; const tx = hs.map((o) => IT[o].k === 'n' ? IT[o].t + '.' : IT[o].t).join(' '); $('.s7para', st.pl.el).textContent = tx; $('.s7pe', st.endP.el).textContent = tx; remeasure(st.pl); remeasure(st.endP); }
      const nn = hs.filter((o) => IT[o].k === 'n').length;
      if (st.nn !== nn) { st.nn = nn; $('.s7n', st.nailLab).textContent = String(nn); }
      const em = p > 0.8, eb = endBox(sc);
      if (st.em !== em) { st.em = em; (em ? $('.s7slot', st.endP.el) : st.nailL.el).appendChild(st.nailLab); remeasure(st.endP); remeasure(st.nailL); }
      const ew = Math.round(eb.w); if (st.ew !== ew) { st.ew = ew; const box = st.endP.el.firstElementChild; box.style.width = ew + 'px'; box.classList.toggle('mob', !!eb.m); remeasure(st.endP); }
    },
    cam(sc, p, c) {
      const st = sc.st, short = Math.min(E.W, sc.hs || E.H);
      // 곡선판 장면: 화면비가 좁아도 판 전체가 폭에 들어오게 물러선다
      const lim = 0.95 * E.W / (0.13 * short), wP = 1 - smr(0.02, 0.12, Math.abs(c.x - 0.25));
      if (wP > 0 && c.s > lim) c = { ...c, s: lerp(c.s, lim, wP) };
      if (p > 0.86) return endCam(sc, p, c); if (p < 0.555 || p > 0.685 || !st.plan) return c; const w = smr(0.555, 0.58, p) * (1 - smr(0.66, 0.685, p)); return { ...c, y: lerp(c.y, lvl(st, sunk(st, 1, p)) - 0.002, w) }; },
    far(g) { wall(g); },
    mid(g, p, sc) {
      const st = sc.st;
      spiritStill(g, p);
      pipes(g);
      receivers(g, p, st);
      const r = safe(g, p, st);
      st.ang = r.a;
      plate(g, p, st);
    },
    near(g, p, sc) {
      const st = sc.st;
      lip(g, p, st.ang != null ? st.ang : ANG[0]);
    },
    cuts: [0.05, 0.3, 0.5, 0.75, 0.95],
    cutCap: (i) => ['초류 쪽으로 흐르는 첫 줄', '증류동 전체와 곡선판의 두 절단선', '본류 수기에 가라앉는 문단', '둘째 절단', '세 수기와 수율'][i],
    // 전환 ㄴ이 빌려 그리는 첫 장면(세이프 안쪽)
    scene0(g, part, legTo, pipeTop) {
      const st = { c1: D.defaultCut.v1, c2: D.defaultCut.v2, fix: 0, len: IT.map((it) => glen(it.t)), noCuts: part === 'safe' }; plan(st);
      const g2 = Object.create(g); g2.th = () => 0;
      if (part === 'safe') safeFeed(g2, true, legTo, pipeTop); else spiritStill(g2, 0);
      pipes(g2); receivers(g2, 0, st); safe(g2, 0, st); plate(g2, 0, st);
    },
    // 절단선 자리(곡선판 위 구리 띠): 전환 ㄴ의 띠가 내려앉는 곳
    // S-10의 1차 판: 기본 절단(손님이 옮긴 선과 무관)의 본류 문단, 원래 순서
    firstPint() { const st = { c1: D.defaultCut.v1, c2: D.defaultCut.v2, len: IT.map((it) => glen(it.t)) }; plan(st); return st.plan.filter((q) => q.dst === 1).sort((a, b) => a.o - b.o).map((q) => IT[q.o].k === 'n' ? IT[q.o].t + '.' : IT[q.o].t).join(' '); },
    cutAt(k) { const v = (k === 1 ? D.defaultCut.v1 : D.defaultCut.v2) / NI; return { x: CP.x0 + 0.008 + (CP.x1 - CP.x0 - 0.016) * v, y0: CP.y0 - 0.006, y1: CP.y1 + 0.006, w: 0.0024 }; },
    CP, SF
  };
  // 끝 장면의 기록 칸: 넓은 화면은 수기 셋 오른쪽(카메라를 왼쪽으로 민다), 세로 화면은 세이프 오른쪽, 좁은 화면은 위쪽 띠
  const GW = RX[2] + RW / 2 - (RX[0] - RW / 2), PW = 300;
  function endCam(sc, p, c) {
    if (E.mob) return c;
    const short = Math.min(E.W, sc.hs || E.H), b = smr(0.88, 0.91, p);
    const kMax = (E.W - PW - 64) / GW, s = lerp(c.s, Math.min(c.s, kMax / short), b), k = s * short;
    const m = (E.W - (GW * k + 16 + PW)) / 2, x = RX[0] - RW / 2 + (E.W / 2 - m) / k;
    return { ...c, s, x: lerp(c.x, x, b), y: c.y + 0.02 * b };   // 수기 이름이 손잡이 상자에 덮이지 않게 조금 올린다
  }
  function endBox(sc) {
    const st = sc.st, p = Math.max(0.91, sc.pL.mid), c = camFor(sc, p), H = sc.hs || E.H, k = c.s * Math.min(E.W, H);
    const X = (wx) => E.W / 2 + (wx - c.x) * k, Y = (wy) => H / 2 + (wy - c.y) * k;
    if (E.mob) return { x: 8, y: 0.03 * H + Math.max(Math.min(Math.max(72, 0.24 * E.W), 400), Math.min(Math.max(96, 0.28 * E.W), 520)) + 10, w: E.W - 16, m: 1 };
    const key = E.W + 'x' + H; if (st.ctlK !== key) { st.ctlK = key; const cb = ctlBox(sc); st.ctlT = cb.offsetTop || H - 120; }
    const gnB = 0.02 * H + Math.min(Math.max(72, 0.24 * E.W), 400) * 0.9 + 8, xa = X(RX[2] + RW / 2) + 16;
    return { x: xa, y: Math.max(8, Math.min(Math.max(gnB, Y(SF.y0)), st.ctlT - 10 - (st.endP ? st.endP.h : 300))), w: Math.min(330, E.W - xa - 16) };
  }
  // 글이 바뀌는 라벨은 크기를 다시 잰다(엔진은 화면 크기가 바뀔 때만 잰다)
  const remeasure = (l) => { if (l && l.el.isConnected) { l.w = l.el.offsetWidth; l.h = l.el.offsetHeight; } };
  function fillYield(st, sc) {
    for (const b of $$('[data-yield]')) b.textContent = String(st.yield);
    if (sc && sc.gnBox) measureGiants(sc);
    for (const [i, l] of (st.cnt || []).entries()) { $('.s7c', l.el).textContent = `${st.ln[i]}줄 · ${st.ch[i]}자`; remeasure(l); }
    if (st.abvL) $('.s7a', st.abvL.el).textContent = st.abv != null ? String(st.abv) : '—';
  }
})();
