/* ───────── 31-c3: 3호 · 주고받는 호 (3쪽 걸림 · 4-5쪽 교정지) ───────── */
'use strict';

/* ════════ 3호 3쪽 「걸림」 ════════ */
SC((() => {
  const C28 = CELL(28), C16 = CELL(16), MN = C28.num || 0, DEMO = !MN;
  const PER = MN > 12 ? Math.ceil(MN / 12) : 1, M = MN ? Math.ceil(MN / PER) : 4;
  const RX0 = 210, RX1 = 790, W = RX1 - RX0, PY = 150, RR = 38, D = [70, -140];
  const LX = 60, LY = -590, LW = 880, LH = 430, MIS = TXT.mistakes;
  const st = { cleared: false, pulled: 0, tPull: -9, dx: 0, kb: false, b: 0.72 };
  const cAt = cp => (st.cleared || E.pimg || E.printing ? (st.cleared ? 0 : 0.3) : 0.3 * clamp(cp / 0.3));
  const amp = c => (W / (Math.PI * M)) * Math.sqrt(c);
  const fy = (u, c) => PY + amp(c) * Math.sin((TAU * M * u) / W);
  const P = (u, w, c, ox = 0) => [RX0 + u + w * D[0] + ox, (u < 0 || u > W ? PY : fy(u, c)) + w * D[1]];
  /* 마루(화면에서 가장 높은 자리): sin = −1 */
  const crestU = () => (W * (0.75 + Math.max(0, Math.floor(M / 2) - 1))) / M;
  const STROKE = [0.78, 0.86, 40, 540];
  const jammed = cp => !st.cleared && (cp >= 0.3 || E.pimg || E.printing);
  function quadPath(v, q) { return cc => { cc.moveTo(v.X(q[0][0]), v.Y(q[0][1])); for (let j = 1; j < 4; j++) cc.lineTo(v.X(q[j][0]), v.Y(q[j][1])); cc.closePath(); }; }
  /* 종이 위 띠(인쇄 잉크): w0-w1 폭, u 구간. 크게 보면 보이는 구간만 촘촘히 */
  function band(ctx, v, c, ox, w0, w1, ua, ub, color, rough) {
    const lo = Math.max(ua, v.x0 - RX0 - D[0] - ox - 20), hi = Math.min(ub, v.x1 - RX0 - ox + 20); if (hi <= lo) return;
    const n = Math.min(420, Math.max(24, Math.ceil(v.L(hi - lo) / 4)));
    ctx.fillStyle = color; ctx.beginPath();
    for (let s = 0; s <= 1; s++) for (let i = 0; i <= n; i++) {
      const u = lo + (hi - lo) * ((s ? n - i : i) / n), w = (s ? w1 : w0) + (rough ? 0.004 * (fbm2(u * 0.9, s * 3.1, 7) - 0.5) : 0), q = P(u, w, c, ox);
      if (s || i) ctx.lineTo(v.X(q[0]), v.Y(q[1])); else ctx.moveTo(v.X(q[0]), v.Y(q[1]));
    }
    ctx.closePath(); ctx.fill();
  }
  function sheetJam(ctx, v, c, ox, u0, u1) {
    const N = Math.max(48, M * 24), a = amp(c), sm = (a * TAU * M) / W || 1, lv = [[], [], [], []];
    const us = [u0]; if (u0 < 0) us.push(0); for (let i = 1; i < N; i++) { const u = (i / N) * W; if (u > u0 && u < u1) us.push(u); } if (u1 > W && u0 < W) us.push(W); us.push(u1);
    for (let i = 0; i + 1 < us.length; i++) {
      const ua = us[i], ub = us[i + 1], um = (ua + ub) / 2, s = um < 0 || um > W || c < 0.004 ? -1 : (a * (TAU * M / W) * Math.cos((TAU * M * um) / W)) / sm;
      lv[clamp(Math.floor((s + 1) * 2), 0, 3)].push([P(ua, 0, c, ox), P(ub, 0, c, ox), P(ub, 1, c, ox), P(ua, 1, c, ox)]);
    }
    const all = lv.flat();
    ctx.fillStyle = PAPER; ctx.beginPath(); all.forEach(q => quadPath(v, q)(ctx)); ctx.fill();
    const bb = [RX0 + Math.max(-200, u0) + ox - 4, PY - a - Math.abs(D[1]) - 6, RX0 + Math.min(W + 60, u1) + D[0] + ox + 4, PY + a + 6];
    [0.03, 0.1, 0.2, 0.34].forEach((ink, k) => {
      if (!lv[k].length) return;
      ctx.save(); ctx.beginPath(); lv[k].forEach(q => quadPath(v, q)(ctx)); ctx.clip();
      const r = 1.5 * Math.sqrt(ink); wht(ctx, v, BLUE, 15, 3, bb, () => r, { seed: k * 7 + 1 });
      ctx.restore();
    });
    if (v.z > 8) fibers(ctx, v, [RX0 + u0 + ox, PY - 180, RX0 + u1 + D[0] + ox, PY + 30], 1);
    /* 인쇄된 글줄 넷과 큰 획 하나 */
    [[0.18, 0.22, 30, 520], [0.28, 0.32, 30, 470], [0.38, 0.42, 30, 540], [0.48, 0.52, 30, 390]].forEach(([a0, a1, ua, ub]) => band(ctx, v, c, ox, a0, a1, Math.max(ua, u0), Math.min(ub, u1), BLUE, false));
    band(ctx, v, c, ox, STROKE[0], STROKE[1], Math.max(STROKE[2], u0), Math.min(STROKE[3], u1), BLUE, v.z > 15);
    /* 앞뒤 가장자리와 접힌 선 */
    const edge = w => { const pts = []; for (let i = 0; i < us.length; i++) { const q = P(us[i], w, c, ox); pts.push(q[0], q[1]); } wline(ctx, v, pts, Math.max(0.8, v.L(1.2)), BLUE); };
    edge(0); edge(1);
    wline(ctx, v, [...P(u0, 0, c, ox), ...P(u0, 1, c, ox)], Math.max(0.8, v.L(1.2)), BLUE);
    wline(ctx, v, [...P(u1, 0, c, ox), ...P(u1, 1, c, ox)], Math.max(0.8, v.L(1.2)), BLUE);
    if (c > 0.004) for (let j = 0; j < 2 * M; j++) { const u = (W * (0.25 + j / 2)) / M; if (u > u0 && u < u1) wline(ctx, v, [...P(u, 0, c, ox), ...P(u, 1, c, ox)], Math.max(0.6, v.L(0.7)), BLUE); }
    /* 마루에서 갈라진 획: 종이색 금(눌린 만큼 넓게) */
    if (c > 0.05) for (let k = 0; k < M; k++) {
      const uc = (W * (0.75 + k)) / M; if (uc < STROKE[2] || uc > STROKE[3] || uc < u0 || uc > u1) continue;
      const g = Math.sqrt(c / 0.3), R = rng(k * 41 + 9), pts = [];
      for (let i = 0; i <= 14; i++) { const w = STROKE[0] - 0.012 + (i / 14) * (STROKE[1] - STROKE[0] + 0.024), q = P(uc + (R() - 0.5) * 0.9 * g, w, c, ox); pts.push(q[0], q[1]); }
      wline(ctx, v, pts, Math.max(0.5, v.L(0.55 * g)), PAPER);
      if (v.z > 20) { ctx.fillStyle = PAPER; for (let i = 0; i < 9; i++) { const q = P(uc + (R() - 0.5) * 2.4 * g, STROKE[0] + R() * (STROKE[1] - STROKE[0]), c, ox); ctx.beginPath(); ctx.arc(v.X(q[0]), v.Y(q[1]), Math.max(0.6, v.L(0.12 + R() * 0.2)), 0, TAU); ctx.fill(); } }
    }
  }
  function roller(ctx, v, x, y) {
    const bx = x + D[0], by = y + D[1], L = Math.hypot(D[0], D[1]), ux = (-D[1] / L) * RR, uy = (D[0] / L) * RR;
    const body = cc => { cc.moveTo(v.X(x + ux), v.Y(y + uy)); cc.lineTo(v.X(bx + ux), v.Y(by + uy)); cc.lineTo(v.X(bx - ux), v.Y(by - uy)); cc.lineTo(v.X(x - ux), v.Y(y - uy)); cc.closePath(); };
    ctx.fillStyle = PAPER; ctx.beginPath(); body(ctx); ctx.moveTo(v.X(bx) + v.L(RR), v.Y(by)); ctx.arc(v.X(bx), v.Y(by), v.L(RR), 0, TAU); ctx.fill();
    htFill(ctx, body, BLUE, 15, Math.max(2.6, v.L(3)), 0.3, [0, v.top, v.W, v.top + v.H], v.X(0), v.Y(0));
    wline(ctx, v, [x + ux, y + uy, bx + ux, by + uy], 1, BLUE); wline(ctx, v, [x - ux, y - uy, bx - ux, by - uy], 1, BLUE);
    ctx.fillStyle = PAPER; ctx.beginPath(); ctx.arc(v.X(x), v.Y(y), v.L(RR), 0, TAU); ctx.fill();
    wcirc(ctx, v, x, y, RR, BLUE, 1.2); wcirc(ctx, v, x, y, 6, BLUE);
  }
  function lid(ctx, v) {
    if (!v.sees(LX, LY, LX + LW, LY + LH + 20)) return;
    sheet(ctx, v, LX, LY, LW, LH, 1.2);
    whtPath(ctx, v, BLUE, 15, 7, 0.05, wrectPath(v, LX, LY, LW, LH));
    [200, 800].forEach(x => { wrect(ctx, v, x - 20, LY + LH - 4, 40, 18, BLUE, 1); });
    wtext(ctx, v, '자주 걸리는 데', LX + 34, LY + 62, 36, F_BODY, BLUE, 'left', '700');
    wtext(ctx, v, '전부 내 생각 · 몇 번인지는 안 셈', LX + LW - 30, LY + 58, 16, F_MONO, BLUE, 'right');
    MIS.forEach((s, k) => { const y = LY + 124 + k * 50; wtext(ctx, v, '‹', LX + 34, y, 30, F_MONO, BLUE); wtext(ctx, v, fitW(s, 34, F_BODY, LW - 120), LX + 64, y, 34, F_BODY, BLUE); wtext(ctx, v, '›', LX + LW - 40, y, 30, F_MONO, BLUE); });
  }
  function body(ctx, v) {
    wrect(ctx, v, 30, -150, 940, 750, BLUE, 1.4);
    htFill(ctx, cc => { cc.rect(v.X(30), v.Y(-150), v.L(940), v.L(40)); cc.rect(v.X(30), v.Y(330), v.L(940), v.L(270)); cc.rect(v.X(30), v.Y(-110), v.L(50), v.L(440)); cc.rect(v.X(920), v.Y(-110), v.L(50), v.L(440)); }, BLUE, 15, Math.max(2.6, v.L(9)), 0.14, [0, v.top, v.W, v.top + v.H], v.X(0), v.Y(0));
    wrect(ctx, v, 80, -110, 840, 440, BLUE, 1);
  }
  function display(ctx, v, cp, S) {
    sheet(ctx, v, 600, 380, 330, 116, 1);
    const j = jammed(cp), s = j && !E.pimg && !E.printing ? 1 + (1 - confirm(S, 0, cp)) * 0.25 : 1;
    wtext(ctx, v, j ? '걸림' : st.cleared ? '급지 중' : cAt(cp) > 0.08 ? '급지 중 …' : '급지 중', 620, 430, 40 * s, F_MONO, BLUE, 'left', '700');
    wtext(ctx, v, `급지 한도 분당 ${fmtN(C16.rpm)}회 · ${minGrade(C16.fn)}등급${fnMark(C16.fn)}`, 620, 474, 15, F_MONO, BLUE);
  }
  function waste(ctx, v) {
    sheet(ctx, v, 80, 390, 330, 190, 1);
    wtext(ctx, v, `파지 상자 · 빼낸 장 ${st.pulled}`, 96, 416, 16, F_MONO, BLUE);
    for (let k = 0; k < Math.min(st.pulled, 8); k++) {
      const x = 100 + (k % 4) * 76, y = 440 + ((k / 4) | 0) * 66, R = rng(k * 13 + 5), pts = [];
      for (let i = 0; i <= 8; i++) pts.push(x + i * 8, y + (i % 2 ? 14 : 2) + R() * 6);
      for (let i = 8; i >= 0; i--) pts.push(x + i * 8 + 4, y + 40 + (i % 2 ? -4 : 6) + R() * 6);
      ctx.fillStyle = PAPER; ctx.beginPath(); for (let i = 0; i < pts.length; i += 2) i ? ctx.lineTo(v.X(pts[i]), v.Y(pts[i + 1])) : ctx.moveTo(v.X(pts[i]), v.Y(pts[i + 1])); ctx.closePath(); ctx.fill();
      wline(ctx, v, pts.concat(pts.slice(0, 2)), 0.9, BLUE);
      for (let i = 1; i < 8; i++) wline(ctx, v, [x + i * 8, y + (i % 2 ? 14 : 2) + 3, x + i * 8 + 4, y + 38], 0.5, BLUE);
    }
  }
  let SS = null, hb = null;
  const JAM_L = '걸린 종이: 잡고 옆으로 끌어 빼기. Enter로 잡고 Enter로 빼기';
  function pull() {
    if (!jammed(SS.cpPrev >= 0 ? SS.cpPrev : 1)) return;
    st.cleared = true; st.pulled++; st.tPull = E.t; st.dx = 0; st.kb = false;
    hb.setAttribute('aria-pressed', 'false'); hb.setAttribute('aria-label', JAM_L); E.anim = Math.max(E.anim, E.t + 1.4);
    setH(SS.labs.pull, `빼낸 장 ${CN(String(st.pulled))} · 파지 상자로`);
    userTouched(SS);
  }
  return {
    id: 'c3-p3', ...I3, no: '3쪽', title: '걸림', sub: '자주 하는 실수', kind: 'pin', len: [250, 195], leaf: 1,
    pn: '3', th: [[0.3, 8]],
    gnum: { text: MN ? String(MN) : '—', unit: `개${MN ? fnSup(C28.fn) : ''}`, kind: '조사', cap: `칸 28 · 정오표 줄 수 = 걸린 종이의 주름 수${PER > 1 ? ` · 주름 하나 = ${PER}개` : ''}`, at: 'r', ink: p => inv(0.1, 0.3, p), show: p => p < 0.42 || p > 0.9 },
    cams: e => {
      const b = st.b = baseOf(e), zM = Math.min((0.95 * e.W) / (960 * b), (0.9 * e.H) / (790 * b));
      const zF = Math.min((0.92 * e.H) / (200 * b), e.phone ? (0.96 * e.W) / (220 * b) : 1e9), uc = crestU(), q = P(uc, (STROKE[0] + STROKE[1]) / 2, 0.3), zC = (0.6 * Math.min(e.W, e.H)) / (12.5 * b);
      /* p=0.75 「펼침면」: 읽는 거리(폰은 3쪽 한 쪽) */
      return [[0, 500, 225, zM], [0.25, RX0 + W / 2 + D[0] / 2, PY + D[1] / 2, zF], [0.5, q[0], q[1], zC], [0.75, e.phone ? 500 : 0, 0, zOne(e)], [1, 500, 225, zM]];
    },
    init(S) {
      SS = S;
      lab(S, 'c28', LL(`칸 28 정오표 ${RN(String(MN), C28.fn)}줄 = 주름 ${M}개`, DEMO ? `${XN('m = 4')} 설명용` : '', ...wrapL((C28.list || []).join(' · ')).map(esc)), 'wide');
      lab(S, 'c16', LL(`칸 16 Start 등급 분당 ${RN(fmtN(C16.rpm), C16.fn)}회`, `입력 ${RN(fmtN(C16.itpm), C16.fn)}토큰/분`, `출력 ${RN(fmtN(C16.otpm), C16.fn)}토큰/분`), 'wide');
      lab(S, 'pull', `빼낸 장 ${CN('0')}`);
      lab(S, 'fx', LL('주름 진폭 a = W ÷ (π·m) × √c', `m = ${XN(String(M))} · c는 눌린 비율 ${XN('0-0.3')}`));
      mk('ul', 'mlist sr', MIS.map(s => `<li>${T('think', esc(s))}</li>`).join(''), S.ui);
      hb = hand(S, 'jam', 'jam', JAM_L, '');
      hb.setAttribute('aria-pressed', 'false');
      grabbable(hb, { horizontal: true, onGrab: () => { st.dx = 0; }, onMove: (e, dx) => { st.dx = dx; E.dirty = true; }, onDrop: () => { if (Math.abs(st.dx) > 60) pull(); else { st.dx = 0; E.dirty = true; } } });
      hb.addEventListener('keydown', e => { if (e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); if (!st.kb) { st.kb = true; hb.setAttribute('aria-pressed', 'true'); hb.setAttribute('aria-label', '걸린 종이를 잡았어. Enter로 빼기'); } else pull(); });
      const b2 = btn(S.ui, 'kb wide pullb', '걸린 종이 빼기', '걸린 종이 빼기'); b2.addEventListener('click', pull); S.pullBtn = b2;
    },
    page(ctx, v, p, side, S) {
      if (!pageBase(ctx, v, side, S)) return;
      lid(ctx, v);
      body(ctx, v);
      roller(ctx, v, RX0, PY + RR + 1); roller(ctx, v, RX1, PY + RR + 1);
      const all = E.pimg || E.printing, c = cAt(p), ox = all ? 0 : st.dx / v.k;
      if (st.cleared && !all) {
        const t = E.still ? 1 : clamp((E.t - st.tPull) / 1.2), lead = lerp(-60, W + 50, ease(t));
        sheetJam(ctx, v, 0, 0, -170, lead);
        if (t < 1) E.anim = Math.max(E.anim, E.t + 0.05);
      } else sheetJam(ctx, v, c, ox, -170, W + 40);
      roller(ctx, v, RX0, PY - RR - 1); roller(ctx, v, RX1, PY - RR - 1);
      display(ctx, v, p, S);
      waste(ctx, v);
      printLines(ctx, v, side, S, [`칸 28 주름 ${M}개 · 빼낸 장 ${st.pulled}`], 622);
    },
    measure() { },
    dom(cp, S) {
      const v = S.vMid; if (!v) return;
      if (st.cleared && cp < 0.02 && E.t - st.tPull > 1.5) { st.cleared = false; E.dirty = true; }
      const wide = v.z < 3.2, j = jammed(cp);
      placeLab(S, 'c28', RX0, PY - 200, wide && cp > 0.3 && cp < 0.62, 0, -6);
      placeLab(S, 'c16', 600, 500, wide && (cp < 0.12 || cp > 0.86), 0, 8);
      placeLab(S, 'pull', 80, 390, wide && st.pulled > 0, 0, -34);
      placeLab(S, 'fx', RX0, PY + 60, cp > 0.16 && cp < 0.34, 0, 0);
      placeLab(S, 'jam', RX0, PY - 170, j && !E.staticMode && v.z < 12);
      if (!hb.hidden) sizeEl(hb, Math.max(44, v.L(W + D[0])), Math.max(44, v.L(200)));
      if (S.pullBtn) S.pullBtn.hidden = !j;
    },
    alt: cp => { const j = jammed(cp); return cp < 0.12 ? (st.cleared ? '걸린 종이를 빼낸 기계에 다음 장이 들어간다' : '옆 덮개가 열린 인쇄기에 종이가 멀쩡히 급지된다') : cp < 0.36 ? '롤러 사이에서 종이가 아코디언처럼 구겨져 주름이 솟는다. 기계가 선다' : cp < 0.62 ? '주름 마루에서 꺾여 갈라진 글자 한 획' : cp < 0.88 ? `열린 덮개 안쪽의 목록 '자주 걸리는 데' 여섯 줄, 전부 내 생각` : j ? '스크롤로는 안 빠지고 걸린 채 그대로인 종이' : '빼낸 종이는 파지 상자에, 다음 장이 들어간다'; }
  };
})());

/* ════════ 3호 4-5쪽 「교정지」 ════════ */
SC((() => {
  const SAM = TXT.sample, ANS = SAM.ans, FIX = SAM.fix, SELF = SAM.selfFix, MK = TXT.marks, FN = SAM.flawName;
  const C6 = CELL(6), C11 = CELL(11);
  const FS = 38, LHT = 66, X1 = -920, X2 = 100, Y0 = -360, MW = 820;
  const MX = -2400, MY = 1300, MWD = 4000, MU = MWD / 100;
  const GL = [MX + 8 * MU, MY - 2 * MU], GLW = 46 * MU;
  const MAT = { cols: 40, rows: 25, s: 80, x: -1750, y: -500 };
  const st = { marks: {}, cur: MK[0], sel: -1, key: null, lay1: [], lay2: [], sec: [], n: 0, m: 0, add: 0 };
  function lay(words, x0) {
    const sp = textW(' ', FS, F_BODY); let x = x0, y = Y0;
    return words.map(o => { const w = textW(o.t, FS, F_BODY); if (x > x0 && x + w > x0 + MW) { x = x0; y += LHT; } const r = Object.assign({}, o, { x, y, w }); x += w + sp; return r; });
  }
  function second() {
    const any = Object.keys(st.marks).length > 0;
    return ANS.map((s, i) => { const m = st.marks[i]; if (m) { const f = FIX[i]; return { s: m in f ? f[m] : f._, mark: m }; } if (!any && SELF.includes(i)) return { s: FIX[i]._, self: true }; return { s }; });
  }
  function relayout() {
    const key = JSON.stringify(st.marks); if (key === st.key) return; st.key = key;
    const w1 = ANS.flatMap((s, i) => s.split(' ').map(t => ({ t, s: i })));
    st.sec = second();
    const w2 = st.sec.flatMap((o, i) => (o.s ? o.s.split(' ').map(t => ({ t, s: i })) : []));
    const L = lcsWords(w1.map(o => o.t), w2.map(o => o.t));
    st.lay1 = lay(w1, X1).map((o, k) => Object.assign(o, { keep: L.keepA[k] }));
    st.lay2 = lay(w2, X2).map((o, k) => Object.assign(o, { keep: L.keepB[k] }));
    st.n = w1.length - L.common; st.m = w1.length; st.add = w2.length - L.common;
  }
  const linesOf = (L, i) => { const r = []; L.filter(o => o.s === i).forEach(o => { let l = r.find(z => z.y === o.y); if (!l) r.push(l = { x0: o.x, x1: o.x + o.w, y: o.y }); else { l.x0 = Math.min(l.x0, o.x); l.x1 = Math.max(l.x1, o.x + o.w); } }); return r; };
  function bracket(ctx, v, x, y, side, lw, dash) { const d = side === 'L' ? 1 : -1; wline(ctx, v, [x + d * 12, y - FS * 0.95, x, y - FS * 0.95, x, y + FS * 0.32, x + d * 12, y + FS * 0.32], lw, PINK, dash); }
  function drawMark(ctx, v, i, kind) {
    const ls = linesOf(st.lay1, i); if (!ls.length) return;
    const lw = Math.max(1.6, v.L(4.2)), a = ls[0], b = ls[ls.length - 1], mid = l => l.y - FS * 0.3;
    if (!kind) { bracket(ctx, v, a.x0 - 10, a.y, 'L', Math.max(1, v.L(2)), [Math.max(2, v.L(6)), Math.max(2, v.L(5))]); bracket(ctx, v, b.x1 + 10, b.y, 'R', Math.max(1, v.L(2)), [Math.max(2, v.L(6)), Math.max(2, v.L(5))]); return; }
    if (kind === '빼기' || kind === '고치기') ls.forEach(l => wline(ctx, v, [l.x0 - 4, mid(l), l.x1 + 4, mid(l)], lw, PINK));
    if (kind === '빼기') { const cx = b.x1 + 26, cy = b.y - FS * 0.62, pts = []; for (let k = 0; k <= 24; k++) { const t = (k / 24) * TAU * 1.25; pts.push(cx + Math.cos(t) * 10 * (1 - k / 40), cy + Math.sin(t) * 10 * (1 - k / 40) + k * 0.8); } wline(ctx, v, [b.x1 + 4, mid(b)].concat(pts), lw, PINK); }
    if (kind === '고치기') { wline(ctx, v, [a.x0 - 10, a.y + 20, a.x0, a.y + 4, a.x0 + 10, a.y + 20], lw, PINK); wline(ctx, v, [a.x0, a.y + 20, a.x0, a.y + 30, X1 - 50, a.y + 30, X1 - 50, mid(a)], Math.max(1, lw * 0.6), PINK); }
    if (kind === '근거 대기') { bracket(ctx, v, a.x0 - 10, a.y, 'L', lw); bracket(ctx, v, b.x1 + 10, b.y, 'R', lw); wcirc(ctx, v, X1 - 46, mid(a), 13, PINK, lw); wcirc(ctx, v, X1 - 46, mid(a), 3.5, PINK); }
    if (kind === '줄이기') ls.forEach(l => { const y = l.y + 14; wline(ctx, v, [l.x0, y, l.x1, y], lw, PINK); wline(ctx, v, [l.x0 + 14, y - 9, l.x0, y, l.x0 + 14, y + 9], lw, PINK); wline(ctx, v, [l.x1 - 14, y - 9, l.x1, y, l.x1 - 14, y + 9], lw, PINK); });
  }
  const markTarget = () => { relayout(); const ks = Object.keys(st.marks).map(Number).sort((x, y) => x - y), i = ks.length ? ks[0] : 1, l = linesOf(st.lay1, i)[0] || { x0: X1, x1: X1 + 200, y: Y0 }; return [l.x0 + Math.min(180, (l.x1 - l.x0) / 2), l.y - 14]; };
  const changedTarget = () => { relayout(); const o = st.lay2.find(z => !z.keep) || st.lay2[0] || { x: X2, y: Y0, w: 200 }; return [o.x, o.y, o.w]; };
  const reveal = cp => (E.pimg || E.printing ? 1 : inv(0.58, 0.68, cp));
  const matF = cp => (E.pimg || E.printing ? 1 : inv(0.3, 0.5, cp));
  function page4(ctx, v, cp, S) {
    wtext(ctx, v, '1쇄', X1, Y0 - 110, 22, F_MONO, BLUE, 'left', '700');
    wtext(ctx, v, TXT.labels.ans, -60, -640, 15, F_MONO, BLUE, 'right');
    const strike = E.pimg || E.printing || cp >= 0.62;
    st.lay1.forEach(o => {
      wtext(ctx, v, o.t, o.x, o.y, FS, F_BODY, BLUE);
      if (strike && !o.keep) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; wline(ctx, v, [o.x - 2, o.y - FS * 0.3, o.x + o.w + 2, o.y - FS * 0.3], Math.max(1.2, v.L(2.4)), PINK); ctx.restore(); }
    });
    ctx.save(); ctx.globalCompositeOperation = 'multiply';
    const any = Object.keys(st.marks).length > 0;
    for (let i = 0; i < ANS.length; i++) { if (st.marks[i]) drawMark(ctx, v, i, st.marks[i]); else if (!any) drawMark(ctx, v, i, null); }
    ctx.restore();
    if (st.sel >= 0 && S.labs.ed && document.activeElement === S.labs.ed) linesOf(st.lay1, st.sel).forEach(l => wrect(ctx, v, l.x0 - 8, l.y - FS - 6, l.x1 - l.x0 + 16, FS + 22, BLUE, 1.2, [5, 4]));
    /* 부호 없이 스스로 고친 두 군데: 문장 끝에 작은 모노 표시 */
    if (strike) st.sec.forEach((o, i) => { if (!o.self) return; const ls = linesOf(st.lay1, i), b = ls[ls.length - 1]; if (b) wtext(ctx, v, '스스로 고침', Math.min(b.x1 + 10, X1 + MW - 120), b.y + 26, 18, F_MONO, BLUE); });
  }
  function page5(ctx, v, cp, S) {
    wtext(ctx, v, '2쇄', X2, Y0 - 110, 22, F_MONO, BLUE, 'left', '700');
    const f = reveal(cp);
    if (f < 1) wrect(ctx, v, X2 - 20, Y0 - 70, MW + 40, 520, BLUE, 1, [6, 5]);
    if (f <= 0) { wtext(ctx, v, '2쇄 자리', X2, Y0 - 20, 18, F_MONO, BLUE); wtext(ctx, v, '교정 부호를 찍고 다시 찍으면 여기에', X2, Y0 + 6, 18, F_MONO, BLUE); return; }
    ctx.save();
    if (f < 1) { ctx.beginPath(); ctx.rect(v.X(X2 - 30), v.top, v.L((MW + 60) * f), v.H); ctx.clip(); }
    st.lay2.forEach(o => wtext(ctx, v, o.t, o.x, o.y, FS, F_BODY, BLUE, 'left', o.keep ? '' : '700'));
    if (st.sec.every(o => !o.s)) wtext(ctx, v, '(다 빼고 나니 남은 말이 없음)', X2, Y0, 22, F_MONO, BLUE);
    const yb = Math.max(...st.lay2.map(o => o.y), Y0) + 90, selfs = st.sec.map((o, i) => (o.self ? i : -1)).filter(i => i >= 0);
    const notes = [`바뀐 어절 ${st.n}개 / 전체 ${st.m}개`].concat(st.add ? [`새로 든 어절 ${st.add}개`] : [], selfs.length ? ['스스로 고침', ...selfs.map(i => `· ${i + 1} ${FN[i]}`)] : []);
    notes.forEach((t, k) => wtext(ctx, v, t, X2, yb + k * 28, k ? 18 : 20, F_MONO, BLUE));
    ctx.restore();
  }
  /* 원경: 커팅 매트 1,000칸(칸 6 ÷ 1,000토큰) */
  function mat(ctx, v, cp, S) {
    const { cols, rows, s, x, y } = MAT, f = matF(cp), nr = Math.floor(f * rows + 1e-6), part = f * rows - nr;
    if (!v.sees(x - 20, y - 60, x + cols * s + 20, y + rows * s + 20)) return;
    if (f <= 0) { wline(ctx, v, [x, y - 20, x + cols * s, y - 20], Math.max(1, v.L(16)), BLUE); return; }
    const yb = y + (nr + (nr < rows ? part : 0)) * s;
    ctx.strokeStyle = BLUE; ctx.lineWidth = Math.max(0.5, v.L(1)); ctx.beginPath();
    for (let c = 0; c <= cols; c++) { ctx.moveTo(v.X(x + c * s), v.Y(y)); ctx.lineTo(v.X(x + c * s), v.Y(yb)); }
    for (let r = 0; r <= Math.min(rows, nr); r++) { ctx.moveTo(v.X(x), v.Y(y + r * s)); ctx.lineTo(v.X(x + cols * s), v.Y(y + r * s)); }
    ctx.stroke();
    for (let c = 0; c <= cols; c += 5) wline(ctx, v, [x + c * s, y, x + c * s, yb], Math.max(0.8, v.L(2.4)), BLUE);
    if (nr < rows) { const yy = yb; wline(ctx, v, [x, yy, x + cols * s, yy], Math.max(1, v.L(14)), BLUE); }
    else { const k = confirm(S, 0, cp); wline(ctx, v, [x + cols * s + 20, y + rows * s, x + cols * s + 20, y + rows * s - 120 * k], Math.max(1, v.L(6)), PINK); }
    /* 칸 11 지난 호 작업대: 점선 테(같은 넓이면 1배로 겹침) */
    if (nr >= rows) { const r = DER.r611, w = cols * s * Math.sqrt(1 / r), h = rows * s * Math.sqrt(1 / r); wrect(ctx, v, x - 10, y - 10, w + 20, h + 20, BLUE, Math.max(1, v.L(4)), [Math.max(3, v.L(30)), Math.max(3, v.L(24))]); }
    /* 1쇄·2쇄는 한 귀퉁이 */
    wrect(ctx, v, x + s * 0.2, y + s * 0.25, s * 0.18, s * 0.25, BLUE, Math.max(0.6, v.L(1.4)));
    wrect(ctx, v, x + s * 0.44, y + s * 0.25, s * 0.18, s * 0.25, BLUE, Math.max(0.6, v.L(1.4)));
  }
  function machine(ctx, v, cp) {
    if (v.z > 0.9) return;
    const t = cp, drum = t * 900, lidO = clamp(inv(0.3, 0.4, t) - inv(0.58, 0.66, t));
    wrect(ctx, v, MX, MY, MWD, MWD * 0.55, PAPER);
    machineSide(ctx, v, MX, MY, MWD, { feed: 30, out: t > 0.6 ? 2 : 1, drum, lid: lidO, display: t > 0.42 && t < 0.6 ? '제판 중' : '', path: true });
    /* 새 마스터가 드럼에 감김 */
    const dx = MX + 50 * MU, dy = MY + 26 * MU, R = 13 * MU, w = inv(0.42, 0.56, t);
    if (w > 0) { ctx.strokeStyle = BLUE; ctx.lineWidth = Math.max(1.5, v.L(2.2 * MU)); ctx.beginPath(); ctx.arc(v.X(dx), v.Y(dy), v.L(R + 1.4 * MU), -Math.PI / 2, -Math.PI / 2 + w * TAU * 0.97); ctx.stroke(); }
    /* 교정지가 유리로 갔다 돌아옴 */
    const go = inv(0.3, 0.45, t), back = inv(0.55, 0.62, t), k = ease(go) * (1 - ease(back));
    if (k > 0.001) {
      const x = lerp(-1000, GL[0] + 60, k), y = lerp(-707, GL[1] - 40, k), w2 = lerp(1000, GLW * 0.8, k), h2 = lerp(1414, 40, ease(k));
      sheet(ctx, v, x, y, w2, h2, 1);
      for (let i = 0; i < 8; i++) wline(ctx, v, [x + w2 * 0.08, y + h2 * (0.2 + i * 0.08), x + w2 * (0.85 - (i % 3) * 0.1), y + h2 * (0.2 + i * 0.08)], Math.max(0.5, v.L(4)), BLUE);
    }
  }
  let SS = null, ed = null, pal = [];
  function stamp(i, kind) {
    if (i < 0 || i >= ANS.length) return;
    if (kind === null || st.marks[i] === kind) delete st.marks[i]; else st.marks[i] = kind;
    relayout(); SS.cams = SS.sc.cams(E); userTouched(SS); E.anim = Math.max(E.anim, E.t + 0.3);
    setH(SS.labs.cnt, LL(`바뀐 어절 ${CN(String(st.n))}개 / 전체 ${CN(String(st.m))}개`, st.add ? `새로 든 어절 ${CN(String(st.add))}개` : ''));
    ed.setAttribute('aria-label', edLabel());
  }
  const edLabel = () => `1쇄 가상의 답변. 위아래 화살표로 흠 고르기, Enter로 「${st.cur}」 찍기, Delete로 지우기. 찍힌 흠 ${Object.keys(st.marks).length}곳${st.sel >= 0 ? `. 지금 ${st.sel + 1}번 ${FN[st.sel]}${st.marks[st.sel] ? `, 「${st.marks[st.sel]}」 찍힘` : ''}` : ''}`;
  return {
    id: 'c3-p45', ...I3, no: '4-5쪽', title: '교정지', sub: '고쳐 주면 고쳐 찍는다', kind: 'pin', len: [345, 265], leaf: 2,
    pn: '4', th: [[0.5, 4]],
    gnum: { text: C6.show, unit: `토큰${fnSup(C6.fn)}`, kind: '조사', cap: '칸 6 · 원경 커팅 매트 1,000칸 · 한 칸 = 1,000토큰', at: 'r', ink: p => matF(p), show: p => p > 0.28 && p < 0.62 },
    cams: e => {
      relayout();
      const b = baseOf(e), zb = zBoth(e), [mx, my] = markTarget(), zg = Math.min((0.55 * e.H) / (48 * b), (0.98 * e.W) / (60 * b));
      const [cx, cy, cw] = changedTarget(), zc = Math.min((0.55 * e.H) / (40 * b), e.W / (44 * b));
      return [[0, 0, 0, zb], [0.25, mx, my, zg], [0.5, -300, 700, zFitW(e, 6600)], [0.75, cx + Math.min(cw / 2, 22), cy - 14, zc], [1, 0, 0, zb]];
    },
    init(S) {
      SS = S; relayout();
      lab(S, 'c6', LL(`칸 6 작업대 넓이 ${RN(C6.show, C6.fn)} 토큰`, `= 매트 ${DN('1,000', '1M ÷ 1,000', '칸')}`), 'wide');
      lab(S, 'c11', LL(`칸 11 지난 호 작업대 ${RN('1M', C11.fn)} · 점선 테`, `넓이 비 ${DN(String(DER.r611), '칸 6 ÷ 칸 11', '배')}`), 'wide');
      lab(S, 'corner', `1쇄·2쇄는 매트 한 귀퉁이 · 토큰 수는 ${UNK('한국어 환산 비율을 몰라 안 셈')}`, 'wide');
      lab(S, 'cnt', `바뀐 어절 ${CN(String(st.n))}개 / 전체 ${CN(String(st.m))}개`);
      lab(S, 'ans', TXT.labels.ans, 'note');
      lab(S, 'self', `부호가 하나도 없으면 두 군데만 ${T('think', '스스로 고침')}`);
      ed = hand(S, 'ed', 'rows', edLabel(), '');
      ed.addEventListener('click', e => {
        const v = S.vMid; if (!v) return;
        if (!e.detail) { if (performance.now() - (st.kt || 0) < 500) return; stamp(st.sel >= 0 ? st.sel : 0, st.cur); return; }
        const wx = v.wx(e.clientX), wy = v.wy(e.clientY); let best = null, bd = 1e9;
        st.lay1.forEach(o => { const cx = clamp(wx, o.x, o.x + o.w), cy = clamp(wy, o.y - FS, o.y + 8), d = Math.hypot(wx - cx, (wy - cy) * 1.4); if (d < bd) { bd = d; best = o; } });
        if (best) { st.sel = best.s; stamp(best.s, st.cur); }
      });
      ed.addEventListener('keydown', e => {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); st.sel = (st.sel + (e.key === 'ArrowDown' ? 1 : -1) + ANS.length + (st.sel < 0 && e.key === 'ArrowUp' ? 1 : 0)) % ANS.length; ed.setAttribute('aria-label', edLabel()); E.dirty = true; }
        else if ((e.key === 'Enter' || e.key === ' ') && st.sel >= 0) { e.preventDefault(); st.kt = performance.now(); stamp(st.sel, st.cur); }
        else if ((e.key === 'Delete' || e.key === 'Backspace') && st.sel >= 0) { e.preventDefault(); stamp(st.sel, null); }
        else if (e.key === 'Escape') { st.sel = -1; E.dirty = true; }
      });
      ed.addEventListener('focus', () => { E.dirty = true; }); ed.addEventListener('blur', () => { E.dirty = true; });
      const box = mk('div', 'ctl marks', '<p class="ctl-t">교정 부호 고르기 · 핑크 판 굵은 선</p>', S.ui);
      const rg = mk('p', 'kbrow', '', box); rg.setAttribute('role', 'group'); rg.setAttribute('aria-label', '교정 부호');
      pal = MK.map(m => { const b = btn(rg, 'kb mk', m, `교정 부호 「${m}」`); b.setAttribute('aria-pressed', m === st.cur ? 'true' : 'false'); b.addEventListener('click', () => { st.cur = m; pal.forEach(x => x.setAttribute('aria-pressed', x.textContent === m ? 'true' : 'false')); ed.setAttribute('aria-label', edLabel()); }); return b; });
      mk('p', 'hint', '부호를 고른 뒤 1쇄의 흠을 눌러 찍기 · 같은 부호로 다시 누르면 지움 · 되감아도 남아', box);
      const sl = mk('div', 'slist', '<p class="slt">흠 다섯 자리</p>', S.ui), row = mk('p', 'kbrow', '', sl);
      FN.forEach((n, i) => btn(row, 'kb wide', `${i + 1} ${n}`, `${i + 1}번 흠 「${n}」에 고른 부호 찍기`).addEventListener('click', () => stamp(i, st.cur)));
    },
    measure() { st.key = null; relayout(); },
    page(ctx, v, p, side, S) {
      if (!pageBase(ctx, v, side, S)) return;
      relayout();
      if (side === 'L') page4(ctx, v, p, S); else page5(ctx, v, p, S);
      printLines(ctx, v, side, S, side === 'R' ? [`바뀐 어절 ${st.n}개 / 전체 ${st.m}개`] : []);
    },
    drawFar(ctx, v, cp, S) { mat(ctx, v, cp, S); },
    draw(L, ctx, v, cp, S) {
      if (L === 'mid') { machine(ctx, v, cp); return; }
      /* 근경: 2쇄 드럼이 지나가는 색면 */
      drumSweep(ctx, v, inv(0.56, 0.7, cp), 'right', BLUE);
    },
    dom(cp, S) {
      const v = S.vMid; if (!v) return;
      const spread = v.z < 2.6 && v.z > 0.3;
      /* 원경 라벨은 원경 뷰로 자리 잡음 */
      const vf = View({ x: v.cam.x * 0.5, y: v.cam.y * 0.5, z: Math.pow(v.cam.z, 0.6) }, E.W, E.H, v.top, S.fit), vm = S.vMid;
      S.vMid = vf;
      placeLab(S, 'c6', MAT.x, MAT.y + MAT.rows * MAT.s, cp > 0.4 && cp < 0.62, 0, 8);
      placeLab(S, 'c11', MAT.x + MAT.cols * MAT.s, MAT.y + MAT.rows * MAT.s, cp > 0.48 && cp < 0.62, -300, 8);
      placeLab(S, 'corner', MAT.x + MAT.s, MAT.y + MAT.s * 0.5, cp > 0.46 && cp < 0.62, 6, 0);
      S.vMid = vm;
      const ls = st.lay2.length ? st.lay2 : [{ y: Y0 }];
      placeLab(S, 'cnt', X2, Math.max(...ls.map(o => o.y)) + 90, spread && reveal(cp) >= 1, 0, 6);
      placeLab(S, 'ans', -60, -640, spread && v.L(15) < 16 && (cp < 0.3 || cp > 0.9), -300, 8);
      placeLab(S, 'self', X1, 330, spread && !Object.keys(st.marks).length && (cp < 0.2 || cp > 0.9), 0, 0);
      const y1 = Math.max(...st.lay1.map(o => o.y));
      placeLab(S, 'ed', X1 - 20, Y0 - FS - 20, !E.staticMode && v.z < 20 && (cp < 0.34 || cp > 0.66));
      if (!ed.hidden) sizeEl(ed, Math.max(44, v.L(MW + 60)), Math.max(44, v.L(y1 - Y0 + FS + 50)));
    },
    stillCap: p => ({ 0: '1쇄와 빈 2쇄 자리', 0.25: '흠에 찍힌 교정 부호', 0.5: '교정지가 유리로, 새 마스터가 드럼에', 0.75: '2쇄에서 고쳐진 어절', 1: '1쇄와 2쇄 나란히' }[p] || ''),
    alt: cp => { const n = Object.keys(st.marks).length; return cp < 0.12 ? `왼쪽 1쇄 가상의 답변과 오른쪽 빈 2쇄 자리. 찍힌 교정 부호 ${n}개` : cp < 0.38 ? (n ? '흠에 찍힌 핑크 교정 부호가 화면 높이를 넘게' : '아무 부호도 없는 흠 자리의 빈 괄호') : cp < 0.62 ? '교정지가 원고대 유리로 가고 새 마스터가 드럼에 감긴다. 뒤로 커팅 매트 1,000칸' : cp < 0.88 ? '2쇄에서 바뀐 어절은 굵게, 옆 1쇄엔 핑크 줄' : `1쇄와 2쇄가 나란히. 바뀐 어절 ${st.n}개 / 전체 ${st.m}개`; }
  };
})());
