/* ───────── 11-c1: 창간호 · 빚진 호 (4-5쪽 · 6쪽 · 7쪽 · 뒤표지) ───────── */
'use strict';
/* 「펼침면」 배율: 데스크톱은 두 쪽이 화면을 덮고, 폰은 한 쪽 폭이 화면 폭 */
const zOne = e => (e.phone ? (e.W * 0.98) / (1000 * baseOf(e)) : 1);

/* ════════ 창간호 4-5쪽 「START를 누르면」 ════════ */
SC((() => {
  const C7 = CELL(7), C14 = CELL(14), C15 = CELL(15), LINES = TXT.lines45, LIM = C7.numK;
  const st = { N: 20, buf: '', stopK: null, b: 0.72 };
  const kAt = p => Math.min(Math.round(clamp(p) * st.N), st.stopK == null ? 1e9 : st.stopK);
  const sh = () => 0.6 / st.b; /* 종이 한 장 두께: 펼침면 배율에서 0.6px */
  const LX = 130, LS = 38, LCW = 1.4, LY = i => -470 + i * 82;
  const survive = (i, ink) => clamp((ink - LINES[i][1] + 0.08) / 0.16);
  /* 맨 위 장이 1-2px씩 비뚤게: 장마다 누적 어긋남(시드 고정) */
  function skewAt(k) { let dx = 0, dy = 0; const s = 1.5 / st.b; for (let n = 1; n <= k; n++) { dx += (hash2(n, 1, 3) - 0.5) * 2 * s; dy += (hash2(n, 2, 5) - 0.5) * 2 * s; } return [dx, dy]; }
  let SS = null;
  function press(t) {
    if (/^[0-9]$/.test(t)) st.buf = (st.buf + t).replace(/^0+/, '').slice(-2);
    else if (t === 'C') { if (st.buf) st.buf = ''; else st.stopK = kAt(SS.cpPrev >= 0 ? SS.cpPrev : 0); }
    else { const n = parseInt(st.buf, 10); if (n >= 1 && n <= 99) st.N = n; st.buf = ''; st.stopK = null; SS.cams = SS.sc.cams(E); }
    userTouched(SS);
  }
  function timeScale(ctx, v) {
    const x0 = -910, w = 800, y = 196, Tm = 360, X = s => x0 + (s / Tm) * w;
    wline(ctx, v, [x0, y, x0 + w, y], 1, BLUE);
    for (let s = 0; s <= Tm; s += 30) wline(ctx, v, [X(s), y, X(s), y - (s % 60 ? 8 : 16)], 0.8, BLUE);
    for (let s = 0; s <= Tm; s += 60) wtext(ctx, v, String(s), X(s), y + 26, 16, F_MONO, BLUE, 'center');
    wtext(ctx, v, `초 · START에서 첫 장까지${fnMark(C15.fn)}`, x0, y - 34, 18, F_MONO, BLUE);
    if (C15.alt) wline(ctx, v, [X(C15.alt.num), y + 4, X(C15.alt.num), y - 40], 2.4, PINK);
    if (C15.num != null) wline(ctx, v, [X(C15.num), y + 4, X(C15.num), y - 56], 3.2, BLUE);
  }
  function feedTray(ctx, v, p, rem, S) {
    const bx = -910, bw = 420, by = 640, s = sh();
    wline(ctx, v, [bx - 10, by - 40, bx - 10, by, bx + bw + 10, by, bx + bw + 10, by - 40], 1.4, BLUE);
    if (rem > 0) {
      const top = by - rem * s;
      whtPath(ctx, v, BLUE, 15, 1.6, 0.3, wrectPath(v, bx, top, bw, rem * s));
      if (v.L(s) > 2.5) { ctx.strokeStyle = BLUE; ctx.lineWidth = 0.5; ctx.beginPath(); for (let n = 0; n <= rem; n++) { const yy = v.Y(by - n * s); ctx.moveTo(v.X(bx), yy); ctx.lineTo(v.X(bx + bw), yy); } ctx.stroke(); }
      wline(ctx, v, [bx, top, bx + bw, top], 0.8, BLUE);
    }
    /* 칸 7: 적재 한계선(종이 한 장 = 1,000토큰, 0부터) */
    const ly = by - (LIM || 0) * s;
    wline(ctx, v, [bx - 40, ly, bx + bw + 40, ly], 1.6, BLUE, LIM ? null : [4, 4]);
    const lc = confirm(S, 0, p), la = lerp(-62, 0, clamp(lc, 0, 1.2)) * D2R, hx = bx + bw + 40;
    wline(ctx, v, [hx, ly, hx + Math.cos(la) * 34, ly + Math.sin(la) * 34, hx + Math.cos(la) * 34 - 8, ly + Math.sin(la) * 34 + 10], 2, BLUE);
    /* 0부터 세운 눈금 */
    const rx = bx - 60; wline(ctx, v, [rx, by, rx, ly - 10], 0.8, BLUE);
    for (let n = 0; n <= (LIM || 0); n += 32) { const yy = by - n * s; wline(ctx, v, [rx - 10, yy, rx, yy], 0.8, BLUE); }
    wtext(ctx, v, '0', rx - 14, by + 6, 16, F_MONO, BLUE, 'right');
    wtext(ctx, v, '급지대', bx, by + 30, 18, F_MONO, BLUE);
  }
  function panel(ctx, v, p, S) {
    const k = kAt(p), rem = st.N - k;
    wrect(ctx, v, -950, -575, 900, 640, BLUE, 1.2);
    whtPath(ctx, v, BLUE, 15, 6, 0.05, wrectPath(v, -950, -575, 900, 640));
    wrect(ctx, v, -910, -535, 420, 140, BLUE, 1.4);
    wtext(ctx, v, st.stopK != null && !st.buf ? '매수 · 멈춤' : '매수', -895, -505, 22, F_MONO, BLUE);
    wtext(ctx, v, st.buf || String(rem), -505, -415, 84, F_MONO, BLUE, 'right');
    drawWG(ctx, v, wGlyph('잉크 0.93ⁿ · 기본 매수 20 · 설명용', F_MONO, 20, 1.2), -910, -362, 0.3, BLUE);
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', ''].forEach((t, i) => { const c = i % 3, r = (i / 3) | 0, x = -910 + c * 136, y = -325 + r * 98; wrect(ctx, v, x, y, 120, 84, BLUE, 1); if (t) wtext(ctx, v, t, x + 60, y + 57, 40, F_MONO, BLUE, 'center'); });
    whtPath(ctx, v, PINK, 75, 3, 0.95, c => c.arc(v.X(-250), v.Y(-205), v.L(105), 0, TAU));
    wcirc(ctx, v, -250, -205, 105, BLUE, 1);
    wtext(ctx, v, 'START', -250, -194, 34, F_MONO, BLUE, 'center', '700');
    timeScale(ctx, v);
    feedTray(ctx, v, p, rem, S);
  }
  function topSheet(ctx, v, k, ox, oy) {
    const ink = Math.pow(0.93, k);
    sheet(ctx, v, 80 + ox, -600 + oy, 840, 560, 0.9);
    /* 맨 위 장의 섬유: 글자가 날아간 자리엔 누런 섬유만 남음 */
    if (v.L(840) > 120) fibers(ctx, v, [80 + ox, -600 + oy, 920 + ox, -40 + oy], v.z > 4 ? 1.3 : 0.55, 0.7);
    LINES.forEach(([s], i) => {
      const sv = survive(i, ink); if (sv <= 0) return;
      drawWG(ctx, v, wGlyph(s, F_BODY, LS, LCW, 15), LX + ox, LY(i) + oy, (LCW / 2) * Math.sqrt(ink) * 1.25, BLUE, { rf: (px, py) => (hash2(Math.round(px * 7), Math.round(py * 7), i + 3) < sv ? 1 : 0), smear: E.fx.smear });
    });
    wtext(ctx, v, `${k}장째`, 900 + ox, -560 + oy, 26, F_MONO, BLUE, 'right');
  }
  function tray(ctx, v, p) {
    const k = kAt(p);
    for (let n = Math.max(1, k - 14); n < k; n++) { const o = skewAt(n); sheet(ctx, v, 80 + o[0], -600 + o[1], 840, 560, 0.6); }
    if (k >= 1) { const o = skewAt(k); topSheet(ctx, v, k, o[0], o[1]); } else wtext(ctx, v, '트레이 빔', 500, -300, 32, F_BODY, BLUE, 'center');
    /* 옆에서 본 배지 트레이: 한 장에 0.6px */
    const by = 600, s = sh();
    wline(ctx, v, [100, by - 50, 120, by, 880, by, 900, by - 50], 1.4, BLUE);
    if (k) { whtPath(ctx, v, BLUE, 15, 1.6, 0.32, wrectPath(v, 130, by - k * s, 740, k * s)); wline(ctx, v, [130, by - k * s, 870, by - k * s], 0.8, BLUE); }
    for (let n = 0; n <= Math.max(20, k); n += 5) wline(ctx, v, [910, by - n * s, 924, by - n * s], 0.7, BLUE);
    wtext(ctx, v, '배지 트레이 · 한 장 0.6px · 설명용', 130, by + 34, 18, F_MONO, BLUE);
  }
  return {
    id: 'c1-p45', ...I1, no: '4-5쪽', title: 'START를 누르면', sub: '출처를 기억하지 못한다', kind: 'pin', len: [345, 265], leaf: 2,
    pn: '4-5', th: [[0.25, 5]],
    gnum: { text: LIM == null ? '—' : C7.show, unit: `토큰${fnSup(C7.fn)}`, kind: '조사', cap: '칸 7 · 적재 한계선 높이', at: 'r', ink: p => inv(0, 0.25, p), show: p => p < 0.42 || p > 0.88 },
    /* 동작 줄이기: 인쇄기는 1·5·10·15·20장째(기본 20장일 때) */
    stills: [0.05, 0.25, 0.5, 0.75, 1],
    stillCap: p => (p === 0 ? '급지대 가득, 트레이 빔' : `${kAt(p)}장째 · 잉크 ${Math.pow(0.93, kAt(p)).toFixed(2)}`),
    cams: e => {
      st.b = baseOf(e);
      const k5 = Math.max(1, kAt(0.5)), k75 = Math.max(1, kAt(0.75)), ink = Math.pow(0.93, k75);
      let li = LINES.findIndex((l, i) => survive(i, ink) > 0 && survive(i, ink) < 1);
      if (li < 0) li = LINES.findIndex((l, i) => survive(i, ink) > 0);
      if (li < 0) li = LINES.length - 1;
      const g = wGlyph(LINES[li][0], F_BODY, LS, LCW, 15), sv = survive(li, ink); let tp = [40, -14];
      for (let j = 0; j < g.pts.length; j += 2) { const px = g.pts[j], py = g.pts[j + 1]; if (hash2(Math.round(px * 7), Math.round(py * 7), li + 3) < sv) { tp = [px, py]; if (j > g.pts.length * 0.3) break; } }
      const o5 = skewAt(k5), o75 = skewAt(k75);
      return [[0, 0, -3990, zFitW(e, 9200)], [0.25, 0, 0, zBoth(e)], [0.5, LX + o5[0] + 160, LY(0) + o5[1] - 14, 14], [0.75, LX + o75[0] + tp[0], LY(li) + o75[1] + tp[1], 110], [1, 500, -300, e.phone ? 1 : 1.12]];
    },
    init(S) {
      SS = S;
      lab(S, 'c7', LL(`적재 한계 ${RN(C7.show, C7.fn)} 토큰`, `= 종이 ${XN(String(LIM))}장 <i>한 장 = ${XN('1,000')}토큰</i>`));
      lab(S, 'c15', LL(`첫 장까지 ${RN(String(C15.num), C15.fn)}초 <i>max 노력</i>`, `${RN(String(C15.alt.num), C15.fn)}초 <i>${C15.alt.label}</i>`, C15.by), 'wide');
      lab(S, 'c14', `인쇄 속도 ${RN(String(C14.num), C14.fn)} 토큰/초 · ${C14.by}`);
      lab(S, 'k', ''); lab(S, 'at', '');
      const kp = mk('div', 'keypad', '', S.ui);
      kp.setAttribute('role', 'group'); kp.setAttribute('aria-label', '인쇄기 조작판. 숫자 키로 매수, Enter로 START, C로 멈춤');
      kp.innerHTML = `<div class="kd"><span class="kl">매수</span><output class="kv" aria-live="polite">20</output></div><p class="kx">잉크 ${XN('0.93ⁿ')} · 기본 매수 ${XN('20')} · 설명용</p><div class="kk"></div>`;
      const kk = kp.querySelector('.kk');
      ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'START'].forEach(t => btn(kk, 'kb' + (t === 'START' ? ' start' : ''), t, t === 'C' ? 'C: 멈추기, 지우기' : t === 'START' ? 'START: 이 매수로 찍기' : `숫자 ${t}`).addEventListener('click', () => press(t)));
      kp.addEventListener('keydown', e => { if (/^[0-9]$/.test(e.key)) { e.preventDefault(); press(e.key); } else if (e.key === 'Enter') { e.preventDefault(); press('START'); } else if (e.key === 'Escape' || e.key === 'Backspace' || e.key === 'c' || e.key === 'C') { e.preventDefault(); press('C'); } });
      S.kv = kp.querySelector('.kv'); S.kd = kp.querySelector('.kl');
    },
    page(ctx, v, p, side, S) {
      if (!pageBase(ctx, v, side, S)) return;
      if (side === 'L') panel(ctx, v, p, S); else tray(ctx, v, p);
      printLines(ctx, v, side, S, side === 'L' ? [] : [`맨 위 ${kAt(p)}장째`]);
    },
    draw(L, ctx, v, cp) {
      if (L !== 'mid' || v.z > 0.8) return;
      const k = kAt(cp);
      machineSide(ctx, v, -2600, -5400, 5200, { feed: st.N - k, out: k, drum: cp * 900, display: st.buf || String(st.N - k), path: true });
    },
    dom(cp, S) {
      const v = S.vMid; if (!v) return;
      const k = kAt(cp), ink = Math.pow(0.93, k), spread = v.z < 2.2 && v.z > 0.25, s = sh();
      S.kv.textContent = st.buf || String(st.N - k);
      S.kd.textContent = st.stopK != null && !st.buf ? '매수 · 멈춤' : '매수';
      placeLab(S, 'c7', -910 + 420 + 90, 640 - (LIM || 0) * s, spread, 0, -14);
      placeLab(S, 'c15', -910, 196, spread, 0, -v.L(56) - 40);
      placeLab(S, 'c14', -360, -80, spread);
      setH(S.labs.k, `맨 위 ${CN(String(k))}장째 · 잉크 ${XN(ink.toFixed(2))}`);
      const o = skewAt(k); placeLab(S, 'k', 80 + o[0], -600 + o[1], spread && k > 0, 0, -36);
      /* 「글자」·「망점」 배율: 지금 보는 자리가 어느 줄인지 */
      const near = v.z > 4 && k > 0, gone = cp < 0.62 && survive(0, ink) <= 0;
      if (near) setH(S.labs.at, gone ? `출처 묻던 줄 자리 · ${CN(String(k))}장째` : `남은 획 · ${CN(String(k))}장째 · 잉크 ${XN(ink.toFixed(2))}`);
      placeLab(S, 'at', v.wx(E.W * 0.3), v.wy(v.top + E.H * 0.6), near, 0, 0);
    },
    alt: cp => cp < 0.12 ? '리소 인쇄기 옆모습이 화면 폭을 채운다. 급지대는 가득, 트레이는 비었다' : cp < 0.38 ? '펼침면. 왼쪽 조작판과 급지대 적재 한계선, 오른쪽 트레이에 쌓이는 종이. 어디서 배웠는지 묻는 줄이 막 흐려진다' : cp < 0.62 ? '맨 위 장의 그 줄 자리엔 누런 섬유뿐' : cp < 0.88 ? '남은 글자 한 획이 망점 몇 알로 흩어졌다' : '트레이를 내려다본다. 비뚤게 쌓인 장들, 맨 위 장은 거의 다 날아갔다'
  };
})());

/* ════════ 창간호 6쪽 「베끼지 않기」 ════════ */
SC((() => {
  const SM = TXT.sample, ORIG = SM.orig.split(' '), MINE = SM.mine.split(' '), J = MINE.length;
  const beneath = j => MINE.slice(0, j).concat(ORIG.slice(Math.ceil((j * ORIG.length) / J))).join(' ');
  const OV = Array.from({ length: J + 1 }, (_, j) => jaccard2(SM.orig, beneath(j)));
  const A = grams2(SM.orig), PUNC = /[\s.,!?·…'"「」()\-]/;
  const jAt = cp => Math.round(inv(0.04, 0.96, cp) * J);
  const TPX = -950, TPY = -520, TPW = 900, TPH = 420, TROT = -2.4;
  const BX = -900, BY = -400, BS = 40, BW = 800, BLH = 1.6;
  const SQ = [-900, 150, 230];
  const st = { lift: 0, liftT: 0 };
  let CW6 = 200;
  const pct = j => Math.round(OV[j] * 100);
  function hits(text) {
    const ch = [...text], keep = [], idx = [];
    ch.forEach((c, i) => { if (!PUNC.test(c)) { idx.push(i); keep.push(c); } });
    const hit = new Array(ch.length).fill(false);
    for (let c = 0; c + 1 < keep.length; c++) if (A.has(keep[c] + keep[c + 1])) { hit[idx[c]] = true; hit[idx[c + 1]] = true; }
    return hit;
  }
  /* 어절 w의 첫 글자 자리(세계) */
  function wordPos(text, w) {
    const lines = wrapLines(text, BW, BS, F_BODY); let n = 0;
    for (let li = 0; li < lines.length; li++) { const ws = lines[li].split(' '); if (w < n + ws.length) { const pre = ws.slice(0, w - n).join(' '); return [BX + textW(pre ? pre + ' ' : '', BS, F_BODY), BY + li * BS * BLH]; } n += ws.length; }
    const li = lines.length - 1; return [BX + textW(lines[li], BS, F_BODY), BY + li * BS * BLH];
  }
  function textBlock(ctx, v, text, x, y, color, fine) {
    const lines = wrapLines(text, BW, BS, F_BODY);
    lines.forEach((l, i) => { if (fine) drawWG(ctx, v, wGlyph(l, F_BODY, BS, 0.9, 15), x, y + i * BS * BLH, 0.56, color, { smear: E.fx.smear }); else wtext(ctx, v, l, x, y + i * BS * BLH, BS, F_BODY, color); });
    return lines;
  }
  /* 트레이싱지에 연필로 따라 그린 원문: 글자 윤곽만 가는 선으로 */
  function pencilBlock(ctx, v, text, x, y) {
    const px = v.L(BS); if (px < 2.2) return;
    const lines = wrapLines(text, BW, BS, F_BODY);
    ctx.font = `${px}px ${F_BODY}`; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.strokeStyle = BLUE; ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(0.55, Math.min(v.L(0.45), 14));
    lines.forEach((l, i) => { const Y = v.Y(y + i * BS * BLH); if (Y < v.top - px * 0.3 || Y - px > v.top + v.H) return; ctx.strokeText(l, v.X(x), Y); });
  }
  function highlight(ctx, v, text) {
    const lines = wrapLines(text, BW, BS, F_BODY), hit = hits(text); let off = 0; const rs = [];
    lines.forEach((l, li) => { const ch = [...l]; ch.forEach((c, ci) => { if (hit[off + ci]) { const x = BX + textW(ch.slice(0, ci).join(''), BS, F_BODY); rs.push([x, BY + li * BS * BLH - BS * 0.86, textW(c, BS, F_BODY), BS * 1.08]); } }); off += ch.length + 1; });
    if (!rs.length) return;
    ctx.save(); ctx.globalCompositeOperation = 'multiply';
    whtPath(ctx, v, PINK, 75, 2.4, 0.75, c => rs.forEach(r => c.rect(v.X(r[0]), v.Y(r[1]), v.L(r[2]), v.L(r[3]))));
    ctx.restore();
  }
  function tracing(ctx, v, j, S) {
    const cx = TPX + TPW / 2, cy = TPY + TPH / 2, lift = st.lift, c = Math.cos(lift * Math.PI);
    ctx.save();
    const sx = v.X(cx), sy = v.Y(cy), ty = v.Y(TPY);
    ctx.translate(sx, sy); ctx.rotate(TROT * D2R); ctx.translate(-sx, -sy);
    if (lift > 0.001) { ctx.translate(0, ty); ctx.scale(1, Math.sign(c) * Math.max(0.02, Math.abs(c))); ctx.translate(0, -ty); }
    ctx.globalCompositeOperation = 'source-over';
    whtPath(ctx, v, PAPER, 45, 3, lift > 0.5 ? 0.62 : 0.5, wrectPath(v, TPX, TPY, TPW, TPH));
    wrect(ctx, v, TPX, TPY, TPW, TPH, BLUE, 0.6);
    pencilBlock(ctx, v, SM.orig, BX + 12, BY + 10);
    wtext(ctx, v, TXT.labels.orig, TPX + 16, TPY + 30, 18, F_MONO, BLUE);
    ctx.restore();
    void j; void S;
  }
  function areaSample(ctx, v, j) {
    const [x, y, s] = SQ, f = OV[j];
    wrect(ctx, v, x, y, s, s, BLUE, 1);
    for (let k = 1; k < 10; k++) { wline(ctx, v, [x + (k * s) / 10, y, x + (k * s) / 10, y + s], 0.4, BLUE); wline(ctx, v, [x, y + (k * s) / 10, x + s, y + (k * s) / 10], 0.4, BLUE); }
    if (f > 0) {
      const h = s * f; ctx.save(); ctx.globalCompositeOperation = 'multiply';
      whtPath(ctx, v, BLUE, 15, 3.2, 0.9, wrectPath(v, x, y + s - h, s, h));
      whtPath(ctx, v, PINK, 75, 3.2, 0.9, wrectPath(v, x, y + s - h, s, h));
      ctx.restore();
    }
    wtext(ctx, v, '겹친 면적 · 견본 칸', x, y + s + 30, 18, F_MONO, BLUE);
  }
  function pencil(ctx, v, cp) {
    if (cp < 0.12 || cp > 0.62) return;
    const j = jAt(cp), t = beneath(j), p = wordPos(t, Math.max(0, j - 1)), q = wordPos(t, j);
    const tx = q[0] - 4, ty = q[1] + 6, a = -55 * D2R, ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux, w = 13;
    const pt = (d, o) => [tx + ux * d + nx * o, ty + uy * d + ny * o];
    if (j > 0) { const y = p[1] + 8; wline(ctx, v, [BX, y, p[0] + textW(MINE[j - 1] || '', BS, F_BODY), y + 1.5], Math.max(0.8, v.L(0.7)), BLUE); }
    if (v.z > 40) return;
    const poly = [pt(0, 0), pt(60, -w), pt(560, -w), pt(560, w), pt(60, w)];
    ctx.beginPath(); poly.forEach((q2, i) => (i ? ctx.lineTo(v.X(q2[0]), v.Y(q2[1])) : ctx.moveTo(v.X(q2[0]), v.Y(q2[1])))); ctx.closePath();
    ctx.fillStyle = PAPER; ctx.fill(); ctx.strokeStyle = BLUE; ctx.lineWidth = Math.max(1, v.L(1.2)); ctx.stroke();
    whtPath(ctx, v, BLUE, 15, 3, 0.4, c => { const a1 = pt(60, -w), a2 = pt(560, -w), a3 = pt(560, w), a4 = pt(60, w); c.moveTo(v.X(a1[0]), v.Y(a1[1])); c.lineTo(v.X(a2[0]), v.Y(a2[1])); c.lineTo(v.X(a3[0]), v.Y(a3[1])); c.lineTo(v.X(a4[0]), v.Y(a4[1])); c.closePath(); });
    wline(ctx, v, [...pt(0, 0), ...pt(22, -4.8), ...pt(22, 4.8), ...pt(0, 0)], Math.max(1, v.L(1)), BLUE);
  }
  return {
    id: 'c1-p6', ...I1, no: '6쪽', title: '베끼지 않기', sub: '원칙', kind: 'pin', len: [230, 175], gut: ['p6', 'p7'],
    pn: '6', th: [[0.97, 4]],
    gnum: { text: String(pct(J)), unit: '% 겹침', kind: '센', cap: '음절 2-그램 자카드 지수 · 낮을수록 잘 바꿔 씀', at: 'r', ink: p => inv(0.04, 0.97, p), show: p => p < 0.4 || p > 0.62 },
    cams: e => {
      const j25 = jAt(0.25), j5 = jAt(0.5), q25 = wordPos(beneath(j25), j25), q5 = wordPos(beneath(j5), j5);
      CW6 = textW('겹침 100%', 40, F_MONO);
      const zc = Math.min(10, (e.W * 0.8) / (CW6 * baseOf(e)));
      return [[0, -500, 0, zOne(e)], [0.25, q25[0] + 60, q25[1] - 40, 14], [0.5, q5[0] + BS * 0.42, q5[1] - BS * 0.36, 110], [0.75, -60 - CW6 / 2, 588, zc], [1, -500, 0, zOne(e)]];
    },
    init(S) {
      lab(S, 'ov', '');
      lab(S, 'words', '');
      const b = btn(S.ui, 'kb wide', '트레이싱지 들추기', '트레이싱지 들추기');
      b.setAttribute('aria-controls', 'alt-' + S.id);
      b.setAttribute('aria-pressed', 'false');
      const tog = () => { st.liftT = st.liftT ? 0 : 1; if (E.staticMode) st.lift = st.liftT; b.setAttribute('aria-pressed', st.liftT ? 'true' : 'false'); b.textContent = st.liftT ? '트레이싱지 내리기' : '트레이싱지 들추기'; E.anim = Math.max(E.anim, E.t + 0.8); userTouched(S); };
      b.addEventListener('click', tog);
      const c = hand(S, 'corner', 'corner', '트레이싱지 모서리 잡아 넘기기', '');
      c.addEventListener('click', tog);
      S.tog = tog;
    },
    page(ctx, v, p, side, S) {
      if (!pageBase(ctx, v, side, S)) return;
      const j = jAt(p), t = beneath(j), fine = v.z >= 4;
      highlight(ctx, v, t);
      textBlock(ctx, v, t, BX, BY, BLUE, fine);
      tracing(ctx, v, j, S);
      areaSample(ctx, v, j);
      wtext(ctx, v, `겹침 ${pct(j)}%`, -60, 600, 40, F_MONO, BLUE, 'right', '700');
      wtext(ctx, v, `바꾼 어절 ${j} / ${J}`, -60, 640, 18, F_MONO, BLUE, 'right');
      printLines(ctx, v, side, S, []);
    },
    draw(L, ctx, v, cp) { if (L === 'near') pencil(ctx, v, cp); },
    dom(cp, S) {
      const v = S.vMid; if (!v) return;
      const j = jAt(cp);
      if (Math.abs(st.liftT - st.lift) > 0.002) { st.lift += (st.liftT - st.lift) * (1 - Math.exp(-E.dt / 0.12)); E.anim = Math.max(E.anim, E.t + 0.2); } else st.lift = st.liftT;
      setH(S.labs.ov, `겹침 ${CN(String(pct(j)))}% <i>음절 2-그램 자카드</i>`);
      setH(S.labs.words, `바꾼 어절 ${CN(String(j))} / ${CN(String(J))}`);
      const near = v.z < 12;
      placeLab(S, 'ov', -60 - CW6, 600, near && cp > 0.6, 0, -v.L(40) - 44);
      placeLab(S, 'words', SQ[0], SQ[1] + SQ[2] + 40, v.z < 2.2, 0, 4);
      const c = S.labs.corner;
      if (v.z < 2.2 && !E.staticMode) { placeLab(S, 'corner', TPX + TPW - 70, TPY + TPH - 70, true); sizeEl(c, Math.max(44, v.L(90)), Math.max(44, v.L(90))); } else if (!c.hidden) c.hidden = true;
    },
    alt: cp => cp < 0.12 ? '가상의 원문 위에 트레이싱지가 비뚤게 얹혔다. 밑 문장이 원문과 같아 겹침이 다 찬다' : cp < 0.38 ? '연필 끝이 첫 어절들을 내 말로 갈아 끼운다' : cp < 0.62 ? '글자 한 자에서 밑글자 획, 트레이싱지의 종이색 망점, 연필 선이 세 겹으로 어긋난다' : cp < 0.88 ? '귀퉁이 겹침 숫자가 어절마다 다시 재어져 내려간다' : '다 바꿔 쓴 문장과 마지막 겹침'
  };
})());

/* ════════ 창간호 7쪽 「독자 편지」 (흐름) ════════ */
SC((() => {
  const CX = 120, CY = -330, CWd = 760, CHt = 520, x0 = 735, lam = 40, D = DER.dR1, wy = -235, R0 = 58;
  const x1 = D == null ? x0 : x0 - (D / 7) * lam;
  const rollerX = cp => cp < 0.46 ? lerp(x0 + 40, x1, ease(cp / 0.46)) : cp < 0.54 ? x1 : lerp(x1, CX + 8, ease((cp - 0.54) / 0.46));
  const st = { flip: false };
  function cardFront(ctx, v, cp, roller) {
    sheet(ctx, v, CX, CY, CWd, CHt, 1);
    if (v.L(CWd) > 120) fibers(ctx, v, [CX, CY, CX + CWd, CY + CHt], 0.5);
    /* 2도 판화: 창문과 핑크 해 */
    whtPath(ctx, v, PINK, 75, 3.4, 0.62, c => c.arc(v.X(400), v.Y(-120), v.L(96), 0, TAU));
    ctx.save(); ctx.globalCompositeOperation = 'multiply';
    whtPath(ctx, v, BLUE, 15, 3.4, 0.22, wrectPath(v, 214, -60, 322, 184));
    ctx.restore();
    wrect(ctx, v, 210, -250, 330, 380, BLUE, Math.max(1, v.L(5)));
    wline(ctx, v, [375, -250, 375, 130], Math.max(1, v.L(4)), BLUE); wline(ctx, v, [210, -60, 540, -60], Math.max(1, v.L(4)), BLUE);
    whtPath(ctx, v, BLUE, 15, 2.6, 0.8, wrectPath(v, 190, 130, 370, 22));
    wtext(ctx, v, '창 · 2도 판화', 210, 186, 18, F_MONO, BLUE);
    /* 우표 */
    wrect(ctx, v, 745, -305, 110, 134, BLUE, Math.max(1, v.L(2)), [3, 3]);
    whtPath(ctx, v, PINK, 75, 2.4, 0.5, wrectPath(v, 757, -293, 86, 110));
    wrect(ctx, v, 777, -270, 46, 56, BLUE, 1); wline(ctx, v, [800, -270, 800, -214, 777, -242, 823, -242], 0.8, BLUE);
    /* 소인: 롤러가 지나간 오른쪽만 */
    const rx = roller == null ? -1e9 : roller;
    ctx.save(); ctx.beginPath(); const cl = Math.max(0, v.X(rx)); ctx.rect(cl, v.top, v.W - cl, v.H); ctx.clip();
    const fine = v.z > 4;
    for (const dy of [-20, 0, 20]) {
      const pts = []; for (let x = x0; x >= x1 + R0 * 0.6; x -= 3) pts.push(x, wy + dy + 7 * Math.sin(((x0 - x) / lam) * TAU));
      if (pts.length > 2) wline(ctx, v, pts, Math.max(0.8, v.L(2.6)), BLUE);
    }
    wline(ctx, v, [x1 - R0, wy, CX + 10, wy], Math.max(0.8, v.L(2.2)), BLUE, [Math.max(2, v.L(4)), Math.max(3, v.L(9))]);
    wcirc(ctx, v, x1, wy, R0, PAPER); wcirc(ctx, v, x1, wy, R0, BLUE, Math.max(1, v.L(3))); wcirc(ctx, v, x1, wy, R0 - 9, BLUE, Math.max(0.6, v.L(1)));
    if (fine) {
      const g = wGlyph('날짜 미상', F_BODY, 21, 0.55, 15), gx = x1 - g.width / 2;
      drawWG(ctx, v, g, gx + 0.7, wy + 8 + 0.7, 0.16, BLUE);
      drawWG(ctx, v, g, gx, wy + 8, 0.34, BLUE);
    } else wtext(ctx, v, '날짜 미상', x1, wy + 8, 21, F_BODY, BLUE, 'center', '700');
    wline(ctx, v, [x0, wy - 46, x0, wy - 30], 1.2, BLUE);
    ctx.restore();
  }
  function roller(ctx, v, cp) {
    const rx = rollerX(cp), y0 = wy - 80, h = 160, r = 30;
    ctx.fillStyle = PAPER; ctx.fillRect(v.X(rx - r), v.Y(y0), v.L(2 * r), v.L(h));
    ctx.strokeStyle = BLUE; ctx.lineWidth = Math.max(0.6, v.L(0.8)); ctx.beginPath();
    const ph = (x0 - rx) / r;
    for (let k = 0; k < 18; k++) { const a = ((k / 18) * TAU + ph) % TAU; if (Math.cos(a) <= 0) continue; const x = v.X(rx + Math.sin(a) * r); ctx.moveTo(x, v.Y(y0)); ctx.lineTo(x, v.Y(y0 + h)); }
    ctx.stroke();
    wrect(ctx, v, rx - r, y0, 2 * r, h, BLUE, Math.max(1, v.L(1.6)));
    ctx.save(); ctx.globalCompositeOperation = 'multiply';
    wht(ctx, v, BLUE, 15, 4, [rx - r, y0, rx + r, y0 + h], (wx) => { const s = Math.abs(wx - rx) / r; return 2 * 0.5 * Math.sqrt(clamp(0.05 + s * s * 0.7)); });
    ctx.restore();
    wline(ctx, v, [rx, y0, rx + 130, y0 - 190], Math.max(1, v.L(5)), BLUE);
    wrect(ctx, v, rx + 110, y0 - 260, 44, 90, BLUE, Math.max(1, v.L(2)));
  }
  let SS = null;
  function setFlip(on) {
    const S = SS; st.flip = on; const pc = S.pc;
    S.labs.flip.setAttribute('aria-pressed', on ? 'true' : 'false');
    if (on) {
      const v = S.vMid, wpx = Math.min(900, Math.round(v ? v.L(CWd) : 600)), hpx = Math.round((wpx * CHt) / CWd), cv = S.pcf, d = Math.min(2, E.dpr);
      cv.width = Math.round(wpx * d); cv.height = Math.round(hpx * d); const c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0);
      c.fillStyle = PAPER; c.fillRect(0, 0, wpx, hpx);
      cardFront(c, kView(wpx / CWd, CX + CWd / 2, CY + CHt / 2, wpx, hpx, v ? v.z : 1, v ? v.base : 0.7), S.cpPrev, rollerX(Math.max(0, S.cpPrev)));
      pc.hidden = false; requestAnimationFrame(() => requestAnimationFrame(() => pc.classList.add('flipped')));
    } else { pc.classList.remove('flipped'); clearTimeout(S.pcT); S.pcT = setTimeout(() => { if (!st.flip) pc.hidden = true; }, 700); }
    E.dirty = true;
  }
  return {
    id: 'c1-p7', ...I1, no: '7쪽', title: '독자 편지', sub: '읽는 사람에게', kind: 'flow', len: [155, 130], leaf: 3,
    pn: '7', th: [[0.5, 4]],
    gnum: { text: D == null ? '—' : String(D), unit: '일', kind: '파생', cap: '조사일 − 칸 1 · 소인 물결선 길이', at: 'l', ink: p => inv(0.05, 0.5, p), show: p => p < 0.3 || p > 0.68 },
    cams: e => [[0, 500, 0, zOne(e)], [0.5, x1 + 10, wy, 12], [1, 500, 0, zOne(e)]],
    init(S) {
      SS = S;
      lab(S, 'd0', `펴낸 날 ${RN(CELL(1).date, CELL(1).fn)} <i>칸 1</i>`);
      lab(S, 'd1', `조사일 ${PN(RD)} <i>제작 기록</i>`);
      lab(S, 'unk', `네가 받는 날 ${UNK('독자가 엽서를 받는 날은 알 수 없음')}`);
      lab(S, 'len', LL(DN(String(D), '조사일 − 칸 1', '일'), `물결 한 마디 = ${XN('7')}일`));
      const pc = mk('div', 'pc hand', '<div class="pc-in"><div class="pc-f"><canvas></canvas></div><div class="pc-b"><p class="pc-h">엽서 뒷면</p></div></div>', S.labsEl);
      pc.hidden = true; S.pc = pc; S.pcf = pc.querySelector('canvas');
      if (S.plate) pc.querySelector('.pc-b').appendChild(S.plate);
      const f = hand(S, 'flip', 'flipb', '엽서 뒤집기 (Enter)', '');
      f.setAttribute('aria-pressed', 'false');
      f.addEventListener('click', () => setFlip(!st.flip));
      pc.addEventListener('click', () => setFlip(!st.flip));
      const b = btn(S.ui, 'kb wide noStatic', '엽서 뒤집기', '엽서 뒤집기'); b.addEventListener('click', () => setFlip(!st.flip));
    },
    page(ctx, v, p, side, S) {
      if (!pageBase(ctx, v, side, S)) return;
      cardFront(ctx, v, p, rollerX(p));
      printLines(ctx, v, side, S, []);
    },
    draw(L, ctx, v, cp) { if (L === 'near' && cp < 0.995) roller(ctx, v, cp); },
    dom(cp, S) {
      const v = S.vMid; if (!v) return;
      if (E.staticMode && S.plate && S.plate.parentNode !== S.ui) S.ui.appendChild(S.plate);
      const spread = v.z < 2.2;
      placeLab(S, 'd0', x0, wy - 60, spread, -20, -34);
      placeLab(S, 'd1', x1, wy - R0, spread && cp >= 0.45, -40, -40);
      placeLab(S, 'unk', CX + 10, wy + 30, spread && cp >= 0.6, 0, 6);
      placeLab(S, 'len', x0 - 300, wy + 60, spread, 0, 8);
      const f = S.labs.flip;
      if (spread && !E.staticMode) { placeLab(S, 'flip', CX, CY, true); sizeEl(f, v.L(CWd), v.L(CHt)); } else if (!f.hidden) f.hidden = true;
      const pc = S.pc;
      if (!pc.hidden) {
        const show = spread && !E.staticMode;
        pc.style.visibility = show ? '' : 'hidden';
        pc.style.transform = `translate3d(${Math.round(v.X(CX))}px,${Math.round(v.Y(CY) - v.top)}px,0)`; sizeEl(pc, v.L(CWd), v.L(CHt));
      }
    },
    alt: cp => cp < 0.25 ? '엽서 한 장. 앞면은 창문과 해를 두 도로 찍은 판화, 우표 옆에 소인 롤러' : cp < 0.7 ? '롤러 밑에서 날짜 미상 소인이 반쯤 찍히고 물결선이 조사일 눈금까지 왔다' : '날짜 미상 소인과 물결선이 엽서 끝까지. 조사일 뒤는 점선'
  };
})());

/* ════════ 창간호 뒤표지 「고마워」 (흐름, 끝까지가 장면) ════════ */
SC((() => {
  const WORD = '고마워', TY = 40, C8 = CELL(8), C9 = CELL(9), C10 = CELL(10);
  const cache = C8.num != null && C10.cache != null ? C8.num * (1 - C10.cache / 100) : null;
  /* 값 노이즈 두 옥타브 + 가는 가로 결 */
  const mask = (x, y) => fbm2(x / 90, y / 90, 7) * 0.72 + vnoise(x / 240, y / 6, 11) * 0.28;
  const thrAt = cp => lerp(1.0, 0.62, clamp(cp));
  let TSv = 0;
  const TSZ = () => TSv || (TSv = Math.round(Math.min(330, 900 / Math.max(0.5, textW(WORD, 1, F_DISP)))));
  const TX = () => -500 - textW(WORD, TSZ(), F_DISP) / 2;
  const BASE = 610, PER = 10; /* $1 = 10 세계 단위, 0부터 */
  const bars = () => [[-470, C8.num, C8.fn], [-370, C9.num, C9.fn], [-270, cache, C10.fn]];
  function word(ctx, v, cp) {
    const thr = thrAt(cp), fine = v.z >= 3, cw = fine ? 2 : 4, g = wGlyph(WORD, F_DISP, TSZ(), cw, 15), x = TX();
    const rf = (px, py) => (mask(x + px, TY + py) < thr ? 1 : 0);
    drawWG(ctx, v, g, x, TY, cw * 0.62, BLUE, { rf, smear: E.fx.smear });
    ghosts(ctx, (dy, k) => drawWG(ctx, v, g, x, TY + dy / v.k, cw * 0.16 / k, BLUE, { rf }));
  }
  function barcode(ctx, v, cp, S) {
    const R = rng(29); let x = -940;
    wtext(ctx, v, '가격 자리', -940, 400, 18, F_MONO, BLUE);
    ctx.save(); ctx.globalCompositeOperation = 'multiply';
    while (x < -620) { const w = 2 + R() * 7; wrect(ctx, v, x, 420, w, 190, BLUE); x += w + 3 + R() * 6; }
    ctx.restore();
    /* 0부터 통화 눈금 */
    wline(ctx, v, [-520, BASE, -520, BASE - 20 * PER - 10], 0.8, BLUE);
    for (let d = 0; d <= 20; d += 5) { wline(ctx, v, [-532, BASE - d * PER, -520, BASE - d * PER], 0.8, BLUE); wtext(ctx, v, '$' + d, -538, BASE - d * PER + 6, 16, F_MONO, BLUE, 'right'); }
    const up = clamp(inv(0.1, 0.5, cp)) * (cp >= 0.5 ? confirm(S, 0, cp) : 1);
    bars().forEach(([bx, val, fn], i) => {
      if (val == null) { wrect(ctx, v, bx, BASE - 60, 64, 60, BLUE, 1, [4, 4]); wtext(ctx, v, '—', bx + 32, BASE - 70, 20, F_MONO, BLUE, 'center'); return; }
      const h = val * PER * up;
      if (h > 0.2) { whtPath(ctx, v, BLUE, 15, 2.4, 0.95, wrectPath(v, bx, BASE - h, 64, h)); wrect(ctx, v, bx, BASE - h, 64, h, BLUE, 0.8); }
      wtext(ctx, v, ['입력', '출력', '캐시 읽기'][i] + fnMark(fn), bx + 32, BASE + 24, 16, F_MONO, BLUE, 'center');
    });
    wline(ctx, v, [-540, BASE, -180, BASE], 1, BLUE);
    if (C10.cache != null) wtext(ctx, v, `−${C10.cache}% · 일괄 −${C10.batch}%${fnMark(C10.fn)}`, -196, BASE - 12, 18, F_MONO, BLUE);
  }
  return {
    id: 'c1-back', ...I1, no: '뒤표지', title: '고마워', sub: '고마움', kind: 'flow', len: [155, 130],
    pn: '8', th: [[0.5, 4]],
    gnum: { text: C9.show, unit: `출력 · 100만 토큰당${fnSup(C9.fn)}`, kind: '조사', cap: '칸 9 · 입력 칸 8, 할인 칸 10은 막대 옆', at: 'r', ink: p => inv(0.1, 0.5, p), show: p => p < 0.3 || p > 0.68 },
    cams: e => {
      TSv = 0;
      const b = baseOf(e), ts = TSZ(), cw = 2, g = wGlyph(WORD, F_DISP, ts, cw, 15), x = TX(), a = textW('고', ts, F_DISP), bb = textW('고마', ts, F_DISP);
      const z0 = Math.min(e.phone ? 9 : 2.2, (e.W * 0.94) / (textW(WORD, ts, F_DISP) * b));
      const z1 = Math.min(z0, e.phone ? (e.W * 0.96) / (1000 * b) : e.H / (1040 * b));
      let best = null, bv = 9;
      for (let i = 0; i < g.pts.length; i += 2) { const px = g.pts[i], py = g.pts[i + 1]; if (px < a + 20 || px > bb - 20) continue; const d = Math.abs(mask(x + px, TY + py) - 0.81); if (d < bv) { bv = d; best = [x + px, TY + py]; } }
      best = best || [-500, TY - ts * 0.4];
      return [[0, -500, TY - ts * 0.36, z0], [0.5, best[0], best[1], 110], [1, -500, e.phone ? 120 : 180, z1]];
    },
    init(S) {
      lab(S, 'c8', `입력 ${RN(C8.show, C8.fn)}`);
      lab(S, 'c9', `출력 ${RN(C9.show, C9.fn)}`);
      lab(S, 'c10', LL(`캐시 읽기 ${NUM('파생', '$' + (cache == null ? '—' : cache.toFixed(2)))}`, '<span class="fx">칸 8 × (1 − 칸 10)</span>', `캐시 할인 ${RN(C10.cache + '%', C10.fn)} · 일괄 ${RN(C10.batch + '%', C10.fn)}`), 'wide');
      lab(S, 'ratio', DN(DER.r98 == null ? '—' : String(DER.r98), '칸 9 ÷ 칸 8', '배'));
      lab(S, 'thr', '');
    },
    page(ctx, v, p, side, S) {
      if (!pageBase(ctx, v, side, S, { noTitle: true })) return;
      word(ctx, v, p);
      barcode(ctx, v, p, S);
      printLines(ctx, v, side, S, []);
    },
    dom(cp, S) {
      const v = S.vMid; if (!v) return;
      const spread = v.z < 2.6, b = bars();
      placeLab(S, 'c8', b[0][0], BASE - (b[0][1] || 0) * PER, spread && cp > 0.2, -6, -40);
      placeLab(S, 'c9', b[1][0], BASE - (b[1][1] || 0) * PER, spread && cp > 0.3, -6, -40);
      placeLab(S, 'c10', -196, BASE - 40, spread && cp > 0.35, 0, -64);
      placeLab(S, 'ratio', -300, BASE - 20 * PER - 20, spread && cp > 0.45, 0, -30);
      setH(S.labs.thr, `잉크 마스크 문턱 ${XN(thrAt(cp).toFixed(2))} · 설명용`);
      placeLab(S, 'thr', -940, 300, spread, 0, 0);
    },
    alt: cp => cp < 0.3 ? '뒤표지에 고마워 세 글자가 꽉 차게 찍혔다' : cp < 0.7 ? '마 자의 획 속. 섬유 결을 따라 잉크가 빠진 흰 틈이 화면 가득' : '잔뜩 끊겼는데도 고마워가 읽힌다. 아래 가격 막대 셋'
  };
})());
