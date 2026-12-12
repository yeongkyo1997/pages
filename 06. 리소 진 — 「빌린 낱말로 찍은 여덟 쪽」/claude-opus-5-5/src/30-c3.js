/* ───────── 30-c3: 3호 · 주고받는 호 (앞표지 · 2쪽) ───────── */
'use strict';
const I3 = { issue: 3, issueName: TXT.issues[2] };
/* 쪽 폭이 화면 폭과 같아지는 배율 / 쪽이 화면을 다 덮는 배율 */
const zPage = e => e.W / (1000 * baseOf(e));
const zFill = e => Math.max(e.W / (1000 * baseOf(e)), e.H / (1414 * baseOf(e)));
const fmtDeg = x => String(Math.round(x * 10) / 10);
/* 둥근 망점이 칸을 덮는 비율. rho는 칸 한 변에 대한 반지름(격자 표본으로 셈) */
const covOf = (() => {
  const M = new Map(), N = 40;
  return rho => {
    const key = Math.round(rho * 1000); if (M.has(key)) return M.get(key);
    let n = 0;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const x = (i + 0.5) / N, y = (j + 0.5) / N; let hit = false;
      for (let a = -1; a <= 1 && !hit; a++) for (let b = -1; b <= 1 && !hit; b++) if (Math.hypot(x - 0.5 - a, y - 0.5 - b) <= rho) hit = true;
      if (hit) n++;
    }
    const c = n / (N * N); M.set(key, c); return c;
  };
})();
const rhoOf = c => { let lo = 0, hi = 0.71; for (let k = 0; k < 22; k++) { const m = (lo + hi) / 2; if (covOf(m) < c) lo = m; else hi = m; } return hi; };
/* 굵은 잉크 줄 하나. 크게 보면 가장자리가 섬유 따라 번진 꼴(보이는 구간만 그림) */
function roughBar(ctx, v, x0, y0, x1, y1, w, color, seed) {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy); if (L < 1e-6) return;
  if (v.L(w) < 8) { wline(ctx, v, [x0, y0, x1, y1], Math.max(0.7, v.L(w)), color); return; }
  let t0 = 0, t1 = 1; const pad = w * 2;
  const cut = (p, q) => { if (Math.abs(p) < 1e-12) return q >= 0; const r = q / p; if (p < 0) { if (r > t1) return false; if (r > t0) t0 = r; } else { if (r < t0) return false; if (r < t1) t1 = r; } return true; };
  if (!(cut(-dx, x0 - (v.x0 - pad)) && cut(dx, v.x1 + pad - x0) && cut(-dy, y0 - (v.y0 - pad)) && cut(dy, v.y1 + pad - y0))) return;
  const nx = -dy / L, ny = dx / L, n = Math.min(360, Math.max(6, Math.ceil(v.L(L * (t1 - t0)) / 5))), fq = 1 / Math.max(0.08, w * 0.45);
  ctx.fillStyle = color; ctx.beginPath();
  for (let s = 0; s <= 1; s++) for (let i = 0; i <= n; i++) {
    const t = t0 + (t1 - t0) * ((s ? n - i : i) / n), d = t * L;
    const e = (w / 2) * (1 + 0.3 * (fbm2(d * fq, s * 5.3 + seed * 0.013, (seed | 0) + s) - 0.5)) * (s ? -1 : 1);
    const X = v.X(x0 + dx * t + nx * e), Y = v.Y(y0 + dy * t + ny * e);
    if (s || i) ctx.lineTo(X, Y); else ctx.moveTo(X, Y);
  }
  ctx.closePath(); ctx.fill();
}
/* 가로 끌기·방향키 다이얼(DOM). 끌기는 잡았을 때만 포인터 캡처 */
function dialEl(parent, { label, min, max, value, fmt, onInput }) {
  const el = mk('div', 'dial', `<span class="dl">${label}</span><span class="dtrack" aria-hidden="true"></span><span class="dv"></span>`, parent);
  el.tabIndex = 0; el.setAttribute('role', 'slider'); el.setAttribute('aria-label', label);
  el.setAttribute('aria-valuemin', min); el.setAttribute('aria-valuemax', max);
  const tr = el.querySelector('.dtrack'), dv = el.querySelector('.dv');
  for (let i = min; i <= max; i++) mk('i', null, null, tr).style.left = `${((i - min) / (max - min)) * 100}%`;
  const knob = mk('b', 'dknob', null, tr);
  let val = value, sv = value;
  const show = () => { el.setAttribute('aria-valuenow', val); el.setAttribute('aria-valuetext', fmt(val)); dv.textContent = fmt(val); knob.style.left = `${((val - min) / (max - min)) * 100}%`; };
  const set = (x, user) => { x = clamp(Math.round(x), min, max); if (x === val) return; val = x; show(); if (user && onInput) onInput(val); };
  grabbable(el, {
    horizontal: true,
    onGrab: e => { const r = tr.getBoundingClientRect(); if (r.width && e.clientX >= r.left - 8 && e.clientX <= r.right + 8) set(min + ((e.clientX - r.left) / r.width) * (max - min), true); sv = val; },
    onMove: (e, dx) => { const r = tr.getBoundingClientRect(); if (r.width) set(sv + (dx / r.width) * (max - min), true); }
  });
  el.addEventListener('keydown', e => {
    const d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key];
    if (d) { e.preventDefault(); set(val + d, true); } else if (e.key === 'Home') { e.preventDefault(); set(min, true); } else if (e.key === 'End') { e.preventDefault(); set(max, true); }
  });
  show();
  return { el, set: x => set(x, false), get: () => val };
}

/* ════════ 3호 앞표지 「시험 인쇄」 ════════ */
SC((() => {
  const C12 = CELL(12), C13 = CELL(13), T12 = C12.tests || [], T13 = C13.tests || [], TESTS = T12.concat(T13), NT = TESTS.length;
  const words = TXT.zine.split(' '), L1 = words.slice(0, 2).join(' '), L2 = words.slice(2).join(' ');
  const TS = 116, TX = 70, Y1 = -500, Y2 = -364, ROT = 1.4, CW = 3.2;
  const NS = 640, NX = 560, NY = 150, NC = 9;
  const SX0 = 60, SY0 = 186, SW = 88, SH = 46, SCW = 6, SRHO = Array.from({ length: 10 }, (_, k) => rhoOf((k + 1) / 10) * SCW);
  const BX = 60, BW = 880, BY = i => 262 + i * 68;
  const MARKS = [[500, -670], [500, 670], [26, 0], [974, 0]], MOFF = [1.2, -0.8], MA = 26, MR = 13, MLW = 1.1;
  const st = { lvl: 3, b: 0.72 };
  const fac = L => 0.4 + 0.2 * L;
  const lvlCell = L => clamp(Math.round(covOf(fac(L) / 2) * 10) - 1, 0, 9);
  const fillT = (i, cp) => (E.pimg || E.printing ? 1 : inv(0.6 + (i * 0.15) / Math.max(1, NT), 0.6 + ((i + 1) * 0.15) / Math.max(1, NT), cp));
  function mark(ctx, v, x, y, color) {
    roughBar(ctx, v, x - MA, y, x + MA, y, MLW, color, x * 3 + y + 1);
    roughBar(ctx, v, x, y - MA, x, y + MA, MLW, color, x + y * 7 + 2);
    if (v.sees(x - MR - 2, y - MR - 2, x + MR + 2, y + MR + 2)) wcirc(ctx, v, x, y, MR, color, Math.max(0.7, v.L(MLW)));
  }
  function marks(ctx, v) {
    MARKS.forEach(([x, y]) => mark(ctx, v, x, y, BLUE));
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; MARKS.forEach(([x, y]) => mark(ctx, v, x + MOFF[0], y + MOFF[1], PINK)); ctx.restore();
  }
  function strip(ctx, v, cp, all) {
    wtext(ctx, v, '농도 견본 · 망점 10-100%', SX0, SY0 - 14, 14, F_MONO, BLUE);
    for (let k = 0; k < 10; k++) {
      const x = SX0 + k * SW, w = SW - 6;
      if (!v.sees(x, SY0, x + w, SY0 + SH + 20)) continue;
      wht(ctx, v, BLUE, 15, SCW, [x, SY0, x + w, SY0 + SH], () => SRHO[k], { seed: k * 13 });
      wrect(ctx, v, x, SY0, w, SH, BLUE, 0.6);
      wtext(ctx, v, String((k + 1) * 10), x + w / 2, SY0 + SH + 15, 12, F_MONO, BLUE, 'center');
    }
    const scan = !all && cp >= 0.6 && cp < 0.72, k = scan ? Math.min(9, Math.floor(inv(0.6, 0.72, cp) * 10)) : lvlCell(st.lvl);
    wrect(ctx, v, SX0 + k * SW - 4, SY0 - 4, SW + 2, SH + 8, PINK, Math.max(1.4, v.L(scan ? 1.4 : 2.8)));
  }
  function tests(ctx, v, cp, S, all) {
    if (!NT) { wtext(ctx, v, '성적 조회 결과 없음', BX, BY(0) + 16, 16, F_MONO, BLUE); wrect(ctx, v, BX, BY(0) + 38, BW, 14, BLUE, 0.8, [6, 4]); return; }
    TESTS.forEach((t, i) => {
      const y = BY(i), dev = t.by === '개발사 발표', f = fillT(i, cp), xe = BX + BW * (t.value / 100) * f, by = y + 38, bh = 14;
      if (!v.sees(BX - 10, y - 4, BX + BW + 10, y + 70)) return;
      wtext(ctx, v, fitW(`${t.name} · ${t.value}${t.unit}${fnMark(t.fn)}`, 14, F_MONO, 540), BX, y + 14, 14, F_MONO, BLUE);
      wtext(ctx, v, fitW(`${t.by} · ${t.date}`, 12, F_MONO, 330), BX + BW, y + 14, 12, F_MONO, BLUE, 'right');
      wtext(ctx, v, fitW(t.cond, 11, F_MONO, BW), BX, y + 30, 11, F_MONO, BLUE);
      if (xe > BX + 0.3) wht(ctx, v, BLUE, 15, 2.4, [BX, by, xe, by + bh], () => 1.05, { seed: 40 + i });
      wrect(ctx, v, BX, by, BW, bh, BLUE, 0.9, dev ? null : [5, 4]);
      wline(ctx, v, [BX, by - 5, BX, by + bh + 5], 0.8, BLUE); wline(ctx, v, [BX + BW, by - 5, BX + BW, by + bh + 5], 0.8, BLUE);
      wtext(ctx, v, '0', BX, by + bh + 14, 10, F_MONO, BLUE, 'center');
      wtext(ctx, v, t.scaleNote ? '100 · 설명용' : '100%', BX + BW, by + bh + 14, 10, F_MONO, BLUE, 'right');
      if (i === NT - 1 && f >= 1 && !all) { const s = confirm(S, 0, cp); wline(ctx, v, [xe, by + bh + 3, xe, by - 3 - 16 * s], Math.max(1, v.L(2.4)), PINK); }
    });
  }
  function cover(ctx, v, p, S) {
    const f = fac(st.lvl), all = E.pimg || E.printing;
    drawWG(ctx, v, wGlyph(L1, F_DISP, TS, CW, 15, ROT), TX, Y1, (CW / 2) * f, BLUE, { smear: E.fx.smear });
    drawWG(ctx, v, wGlyph(L2, F_DISP, TS, CW, 15, ROT), TX, Y2, (CW / 2) * f, BLUE, { smear: E.fx.smear });
    drawWG(ctx, v, wGlyph(`${I3.issueName} · ${TXT.issueSub[2]}`, F_BODY, 34, 1.4, 15), TX, -272, 0.7 * f, BLUE);
    const ink = all ? 1 : inv(0.04, 0.25, p);
    if (ink > 0) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; drawWG(ctx, v, wGlyph('3', F_DISP, NS, NC, 75), NX, NY, (NC / 2) * f * Math.sqrt(ink) * 1.04, PINK, { jx: E.fx.jitter }); ctx.restore(); }
    marks(ctx, v);
    strip(ctx, v, p, all);
    tests(ctx, v, p, S, all);
  }
  let K = null;
  return {
    id: 'c3-cover', ...I3, no: '앞표지', title: '시험 인쇄', sub: '농도는 네가 정한다', kind: 'pin', len: [230, 175], leaf: 0,
    pn: '3', isCover: true, th: [[0.75, 5]],
    gnum: { text: String(NT), unit: '줄', kind: '센', cap: '칸 12·13 · 시험 한 건에 띠 한 줄, 점수만큼 망점', at: 'l', ink: p => inv(0.6, 0.75, p), show: p => p > 0.56 },
    cams: e => {
      const b = st.b = baseOf(e), g = wGlyph('3', F_DISP, NS, NC, 75), z3 = (0.7 * e.H) / (g.asc * b);
      const [mx, my] = MARKS[3], zm = (0.55 * Math.min(e.W, e.H)) / (2.6 * b), zs = Math.min((0.96 * e.W) / (520 * b), (0.9 * e.H) / (440 * b));
      return [[0, 500, 0, zOne(e)], [0.25, NX + g.width / 2, NY - g.asc / 2, z3], [0.5, mx + MOFF[0] / 2, my + MOFF[1] / 2, zm], [0.6, 320, 390, zs], [0.75, 680, 390, zs], [0.82, 680, 390, zs], [1, 500, 0, zOne(e)]];
    },
    init(S) {
      lab(S, 'c12', `칸 12 개발사 발표 ${RN(String(T12.length), C12.fn)}건 · 실선 테`);
      lab(S, 'c13', LL(`칸 13 제3자 측정 ${RN(String(T13.length), C13.fn)}건 · 점선 테`, `끝 눈금 100은 ${XN('설명용')}`, `만점 정의 ${UNK('문서에 없음')}`), 'wide');
      lab(S, 'reg', `맞춤표 교차점 · 두 판이 ${XN('1.4')}만큼 어긋남`);
      const rows = TESTS.map((t, i) => ({ rect: [BX, BY(i), BW, 58], label: esc(t.name), html: `<p>${RN(esc(t.value + t.unit), t.fn)} · ${esc(t.cond)}</p><p>${esc(t.by)} · 발표 ${esc(t.date)}${t.scaleNote ? ` · ${esc(t.scaleNote)}` : ''}</p>${t.fn.map(srcHTML).join('')}` }));
      if (rows.length) K = rowKit(S, 't', rows, `시험 띠 ${NT}줄`);
      const box = mk('div', 'ctl dialbox', '', S.ui);
      let fxp = null;
      const fx = () => setH(fxp, LL(`반경 배율 = ${XN('0.4')} + ${XN('0.2')} × 단`, `= ${XN(fac(st.lvl).toFixed(1))} · 견본 띠 ${XN((lvlCell(st.lvl) + 1) * 10 + '%')} 칸에 테`, T('think', '판에 없는 글자는 어떤 단에서도 안 생겨')));
      dialEl(box, { label: '농도 다이얼', min: 1, max: 5, value: st.lvl, fmt: L => `${L}단 · 반경 ${fac(L).toFixed(1)}배`, onInput: L => { st.lvl = L; fx(); userTouched(S); } });
      fxp = mk('p', 'dfx', '', box); fx();
    },
    page(ctx, v, p, side, S) {
      if (!pageBase(ctx, v, side, S, { noTitle: true })) return;
      cover(ctx, v, p, S);
      printLines(ctx, v, side, S, [`농도 다이얼 ${st.lvl}단`]);
    },
    dom(cp, S) {
      const v = S.vMid; if (!v) return;
      const low = cp > 0.55 && cp < 0.9 && v.z < 6;
      placeLab(S, 'c12', BX, BY(0), low, 0, -34);
      placeLab(S, 'c13', BX, BY(Math.max(0, NT - 1)) + 76, low && cp > 0.7, 0, 0);
      placeLab(S, 'reg', MARKS[3][0], MARKS[3][1], cp > 0.42 && cp < 0.58, -240, 40);
      if (K) rowPlace(S, K, low || (cp > 0.9 && v.z < 3));
    },
    alt: cp => cp < 0.12 ? '접혀 나온 3호 앞표지. 가장자리에 맞춤표 넷과 농도 견본 띠가 남은 시험 인쇄지' : cp < 0.38 ? '호수 3이 핑크 망점으로 차오른다' : cp < 0.56 ? '핑크 십자와 블루 십자가 살짝 어긋난 맞춤표 교차점이 화면 가득' : cp < 0.86 ? '농도 견본 띠를 10%부터 100%까지 훑고, 시험마다 한 줄씩 점수만큼 망점이 찬다' : `다이얼 ${st.lvl}단 농도로 다시 찍힌 3호 앞표지`
  };
})());

/* ════════ 3호 2쪽 「모아레」 ════════ */
SC((() => {
  const H23 = CELL(23).honesty, CW = 10, RW = CW * Math.sqrt(0.5 / Math.PI), PV = [-520, 40];
  const DX = -660, DY = 470, DR = 110, SCR = [-1000, -707, 0, 640];
  const st = { user: null, lift: false, b: 0.72 };
  const angAt = cp => (st.user != null ? st.user : Math.round(lerp(75, 19, clamp(cp)) * 10) / 10);
  const fold = d => { d = ((d % 90) + 90) % 90; return Math.min(d, 90 - d); };
  const per = a => (a < 0.05 ? Infinity : 1 / (2 * Math.sin((a / 2) * D2R)));
  const arcF = cp => (E.pimg || E.printing ? 1 : inv(0.5, 0.75, cp));
  const rot = (a, x, y) => { const c = Math.cos(a * D2R), s = Math.sin(a * D2R); return [x * c - y * s, x * s + y * c]; };
  /* 쪽 가득한 스크린 한 장: 두 판 다 같은 중심(PV)에서 돈다 */
  function screen(ctx, v, color, ang, seed, jx) {
    const sx0 = Math.max(v.X(SCR[0]), 0), sx1 = Math.min(v.X(SCR[2]), v.W), sy0 = Math.max(v.Y(SCR[1]), v.top), sy1 = Math.min(v.Y(SCR[3]), v.top + v.H);
    if (sx1 <= sx0 || sy1 <= sy0) return 0;
    const cell = v.L(CW), r = v.L(RW), ox = v.X(PV[0]) + (jx || 0), oy = v.Y(PV[1]);
    ctx.save(); ctx.beginPath(); ctx.rect(sx0, sy0, sx1 - sx0, sy1 - sy0); ctx.clip();
    let n = 0;
    if (cell > 46) { eachDot(ang, cell, sx0, sy0, sx1, sy1, ox, oy, (x, y, i, j) => { inkDot(ctx, x, y, r, color, (((i * 31 + j * 17 + seed) % 997) + 997) % 997 + 1, 0.14); n++; }); HT_COUNT.n += n; }
    else if (cell >= 1.5) n = htDots(ctx, color, ang, cell, sx0, sy0, sx1, sy1, () => r, ox, oy, E.fx.smear);
    else htFill(ctx, c => c.rect(sx0, sy0, sx1 - sx0, sy1 - sy0), color, ang, 2, 0.5, [sx0, sy0, sx1, sy1], ox, oy);
    ctx.restore(); return n;
  }
  function dial(ctx, v, cp, S) {
    if (!v.sees(DX - DR - 50, DY - DR - 50, DX + DR + 50, DY + DR + 50)) return;
    ctx.fillStyle = PAPER; ctx.beginPath(); ctx.arc(v.X(DX), v.Y(DY), v.L(DR + 34), 0, TAU); ctx.fill();
    wcirc(ctx, v, DX, DY, DR + 34, BLUE, Math.max(0.6, v.L(0.8)));
    wcirc(ctx, v, DX, DY, DR, BLUE, Math.max(1, v.L(1.6)));
    ctx.strokeStyle = BLUE; ctx.beginPath(); ctx.lineWidth = Math.max(0.6, v.L(0.8));
    for (let d = 0; d < 360; d += 5) { const a = d * D2R, l = d % 45 ? (d % 15 ? 5 : 10) : 18; ctx.moveTo(v.X(DX + Math.cos(a) * DR), v.Y(DY + Math.sin(a) * DR)); ctx.lineTo(v.X(DX + Math.cos(a) * (DR - l)), v.Y(DY + Math.sin(a) * (DR - l))); }
    ctx.stroke();
    const ap = angAt(cp), nd = (deg, color, len, w) => { const a = deg * D2R; wline(ctx, v, [DX - Math.cos(a) * 20, DY - Math.sin(a) * 20, DX + Math.cos(a) * len, DY + Math.sin(a) * len], Math.max(1.2, v.L(w)), color); };
    nd(15, BLUE, DR - 22, 3);
    if (!st.lift) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; nd(ap, PINK, DR - 6, 3.4); ctx.restore(); }
    wcirc(ctx, v, DX, DY, 6, BLUE);
    /* 칸 23 사실성 순점수: 바깥 테의 호. 0°는 위, 시계 방향, 한 바퀴 = 만점 */
    const f = arcF(cp), sw = 360 * (H23.value / H23.max) * f, R2 = DR + 18;
    wline(ctx, v, [DX, DY - DR - 6, DX, DY - DR - 32], Math.max(0.8, v.L(1)), BLUE);
    if (sw > 0.3) { ctx.strokeStyle = BLUE; ctx.lineWidth = Math.max(2, v.L(10)); ctx.lineCap = 'butt'; ctx.beginPath(); ctx.arc(v.X(DX), v.Y(DY), v.L(R2), -Math.PI / 2, -Math.PI / 2 + sw * D2R); ctx.stroke(); }
    if (f >= 1 && !E.pimg && !E.printing) { const s = confirm(S, 0, cp), a = (-90 + sw) * D2R; wline(ctx, v, [DX + Math.cos(a) * (R2 - 8), DY + Math.sin(a) * (R2 - 8), DX + Math.cos(a) * (R2 + 8 + 14 * s), DY + Math.sin(a) * (R2 + 8 + 14 * s)], Math.max(1.2, v.L(3)), PINK); }
    const d = Math.abs(ap - 15), al = fold(d);
    wtext(ctx, v, `차 ${fmtDeg(d)}° · α ${fmtDeg(al)}°`, DX, DY + 52, 15, F_MONO, BLUE, 'center');
    wtext(ctx, v, `칸 23 · ${H23.value} / ${H23.max}${fnMark(H23.fn)}`, DX, DY - 40, 13, F_MONO, BLUE, 'center');
  }
  let SS = null, ctl = null, back = null, liftB = null;
  function setUser(a) {
    st.user = clamp(Math.round(a), 0, 90);
    const h = SS.labs.dial; h.setAttribute('aria-valuenow', st.user); h.setAttribute('aria-valuetext', `핑크 판 ${st.user}°`);
    back.hidden = false; userTouched(SS);
  }
  return {
    id: 'c3-p2', ...I3, no: '2쪽', title: '모아레', sub: '어느 판에도 없는 무늬', kind: 'pin', len: [290, 220], gut: ['p2', 'p3'],
    pn: '2', th: [[0.75, 5]],
    gnum: { text: String(H23.value), unit: `/ ${H23.max}${fnSup(H23.fn)}`, kind: '조사', cap: `칸 23 · 다이얼 바깥 테 · 한 바퀴 = ${H23.max}`, at: 'r', ink: p => arcF(p), show: p => p > 0.46 && p < 0.82 },
    cams: e => {
      const b = st.b = baseOf(e), a5 = lerp(75, 19, 0.5);
      const c1 = rot(15, CW / 2, CW / 2), c2 = rot(a5, CW / 2, CW / 2), d = Math.hypot(c1[0] - c2[0], c1[1] - c2[1]);
      const tx = PV[0] + (c1[0] + c2[0]) / 2, ty = PV[1] + (c1[1] + c2[1]) / 2, zd = (0.55 * Math.min(e.W, e.H)) / (Math.max(1, 2 * RW - d) * b);
      const zr = (0.9 * Math.min(e.W, e.H)) / (80 * b), zl = (0.9 * Math.min(e.W, e.H)) / (200 * b);
      const zf = zFill(e), vh = e.H / (zf * b), cy = clamp(DY + DR + 40 - vh / 2, -707 + vh / 2, Math.max(-707 + vh / 2, 707 - vh / 2));
      return [[0, -500, 0, zOne(e)], [0.25, PV[0], PV[1], zr], [0.5, tx, ty, zd], [0.75, PV[0], PV[1], zl], [1, -500, cy, zf]];
    },
    init(S) {
      SS = S;
      lab(S, 'c23', LL(`칸 23 ${RN(String(H23.value), H23.fn)} / ${H23.max} <i>${esc(H23.by)}</i>`, ...wrapL(`${H23.name} · ${H23.cond.split(', ').slice(1).join(' · ')}`).map(esc)), 'wide');
      lab(S, 'unk', LL(T('think', '멀쩡한 조각이 겹쳐 없는 숫자가 생기는 비유'), `실제 내 안의 일은 ${UNK('나도 들여다볼 수 없음')}`), 'wide');
      const h = hand(S, 'dial', 'dialh', '핑크 판 각도 다이얼: 좌우 화살표로 1°씩, 가로로 끌기', '');
      h.setAttribute('role', 'slider'); h.setAttribute('aria-valuemin', '0'); h.setAttribute('aria-valuemax', '90');
      let a0 = 0;
      grabbable(h, { horizontal: true, onGrab: () => { a0 = angAt(S.cpPrev >= 0 ? S.cpPrev : 1); setUser(a0); }, onMove: (e, dx) => setUser(a0 + dx / 4) });
      h.addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key]; if (!d) return; e.preventDefault(); setUser(angAt(S.cpPrev >= 0 ? S.cpPrev : 1) + d * (e.shiftKey ? 5 : 1)); });
      ctl = mk('div', 'ctl', '<p class="ctl-t">핑크 판 각도</p>', S.ui);
      const row = mk('p', 'kbrow', '', ctl);
      btn(row, 'kb', '◀ 1°', '핑크 판 1° 왼쪽으로').addEventListener('click', () => setUser(angAt(S.cpPrev >= 0 ? S.cpPrev : 1) - 1));
      btn(row, 'kb', '1° ▶', '핑크 판 1° 오른쪽으로').addEventListener('click', () => setUser(angAt(S.cpPrev >= 0 ? S.cpPrev : 1) + 1));
      back = btn(row, 'kb wide', '스크롤에 맡기기', '핑크 판 각도를 다시 스크롤에 맡기기'); back.hidden = true;
      back.addEventListener('click', () => { st.user = null; back.hidden = true; userTouched(S); });
      liftB = btn(row, 'kb wide', '핑크 판 들기', '핑크 판 들기'); liftB.setAttribute('aria-pressed', 'false');
      liftB.addEventListener('click', () => { st.lift = !st.lift; liftB.setAttribute('aria-pressed', st.lift ? 'true' : 'false'); liftB.textContent = st.lift ? '핑크 판 다시 얹기' : '핑크 판 들기'; userTouched(S); });
      S.moEl = mk('p', 'mo', '', ctl); S.moEl.setAttribute('aria-live', 'polite');
    },
    page(ctx, v, p, side, S) {
      if (!pageBase(ctx, v, side, S, { noTitle: true })) return;
      screen(ctx, v, BLUE, 15, 0, 0);
      if (!st.lift) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; screen(ctx, v, PINK, angAt(p), 500, E.fx.jitter); ctx.restore(); }
      sheet(ctx, v, -970, -690, 330, 100, 0.8);
      wtext(ctx, v, '모아레', -950, -628, 34, F_BODY, BLUE, 'left', '700');
      wtext(ctx, v, '어느 판에도 없는 무늬', -950, -604, 15, F_MONO, BLUE);
      dial(ctx, v, p, S);
      printLines(ctx, v, side, S, [`핑크 판 ${fmtDeg(angAt(p))}° · 블루 판 15°${st.lift ? ' · 핑크 판 듦' : ''}`]);
    },
    dom(cp, S) {
      const v = S.vMid; if (!v) return;
      const ap = angAt(cp), d = Math.abs(ap - 15), al = fold(d), T0 = per(al);
      setH(S.moEl, LL(`블루 판 ${XN('15°')} · 핑크 판 ${XN(fmtDeg(ap) + '°')}`, `차 ${XN(fmtDeg(d) + '°')} → 접은 각 α ${XN(fmtDeg(al) + '°')}`, `무늬 주기 T = ${st.lift ? '무늬 없음(핑크 판 듦)' : T0 === Infinity ? XN('∞') : XN(T0.toFixed(1)) + '칸'}`, 'T = 칸 ÷ (2·sin(α/2))'));
      const h = S.labs.dial, showD = v.sees(DX - DR, DY - DR, DX + DR, DY + DR) && !E.staticMode;
      placeLab(S, 'dial', DX - DR - 34, DY - DR - 34, showD);
      if (!h.hidden) { const s = Math.max(44, v.L(2 * (DR + 34))); sizeEl(h, s, s); if (st.user == null) { h.setAttribute('aria-valuenow', Math.round(ap)); h.setAttribute('aria-valuetext', `핑크 판 ${Math.round(ap)}°`); } }
      placeLab(S, 'c23', DX + DR + 40, DY - DR, showD && cp > 0.7 && v.z < 4, 0, 0);
      placeLab(S, 'unk', -960, -580, v.z < 2.6 && (cp < 0.12 || cp > 0.9), 0, 0);
    },
    alt: cp => { const ap = angAt(cp), al = fold(Math.abs(ap - 15)); return st.lift ? '핑크 판을 든 쪽. 블루 망점만 고르게 남고 무늬가 없다' : cp < 0.12 ? '블루 15°, 핑크 75° 두 스크린이 고르게 겹친 쪽' : cp < 0.38 ? '두 판 점이 꽃송이처럼 모인 로제트 몇 송이' : cp < 0.62 ? '블루 점과 핑크 점이 겹친 자리 하나가 화면 가득. 이 거리에선 아무 문제 없다' : `핑크 판 ${fmtDeg(ap)}°, 접은 각 ${fmtDeg(al)}°. 어느 판에도 없는 물결무늬가 쪽을 가로지른다`; }
  };
})());
