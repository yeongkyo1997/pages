/* ───────── 32-c3: 3호 · 주고받는 호 (6쪽 결 방향 · 7쪽 독자 투고란 · 뒤표지) ───────── */
'use strict';
/* 선 하나를 사각형으로 자름(Liang–Barsky). 방향 각 ang(도), 지나는 점 cx, cy */
function clipLine(cx, cy, ang, rect) {
  const dx = Math.cos(ang * D2R), dy = Math.sin(ang * D2R); let t0 = -1e9, t1 = 1e9;
  const up = (p, q) => { if (Math.abs(p) < 1e-12) return q >= 0; const r = q / p; if (p < 0) { if (r > t1) return false; if (r > t0) t0 = r; } else { if (r < t0) return false; if (r < t1) t1 = r; } return true; };
  if (!(up(-dx, cx - rect[0]) && up(dx, rect[2] - cx) && up(-dy, cy - rect[1]) && up(dy, rect[3] - cy))) return null;
  return [cx + dx * t0, cy + dy * t0, cx + dx * t1, cy + dy * t1];
}
/* 선분 위 매개변수 t(0-L) 가운데 화면에 걸린 구간 */
function visSpan(v, ax, ay, ux, uy, L, m) {
  const s = clipLine(ax, ay, Math.atan2(uy, ux) / D2R, [v.x0 - m, v.y0 - m, v.x1 + m, v.y1 + m]); if (!s) return null;
  const ta = (s[0] - ax) * ux + (s[1] - ay) * uy, tb = (s[2] - ax) * ux + (s[3] - ay) * uy;
  const a = Math.max(0, Math.min(ta, tb)), b = Math.min(L, Math.max(ta, tb)); return b > a ? [a, b] : null;
}

/* ════════ 3호 6쪽 「결 방향」 ════════ */
SC((() => {
  const RQ = TXT.requests, C23 = CELL(23), SF = C23.safety, I14 = ITEM(14);
  const PR = [-1000, -707, 0, 707], MLY = -500, VAL = SF ? SF.value / SF.max : 0;
  const SLW = 430, SLH = 64, SLX = [-960, -500], SLY = k => -430 + k * 112;
  const BLK = [-940, 214, 880, 120], BUN = [-300, 342];
  const DEF = [0, 4];
  const st = { user: false, on: new Set(), t: {}, b: 0.72 };
  const against = i => RQ[i].phi >= 45;
  const crackW = i => 3 * Math.pow(Math.sin(RQ[i].phi * D2R), 2);
  const slipR = i => [SLX[against(i) ? 1 : 0], SLY(i % 4), SLW, SLH];
  const lineOf = i => against(i) ? { cx: -860 + (i - 4) * 240, cy: 40, ang: RQ[i].phi } : { cx: -500, cy: -330 + i * 170, ang: RQ[i].phi };
  const segOf = i => { const l = lineOf(i); return clipLine(l.cx, l.cy, l.ang, PR); };
  const active = i => (st.user ? st.on.has(i) : DEF.includes(i));
  const all = () => E.pimg || E.printing;
  /* 접힘 진행: 기본 두 줄은 스크롤을 따라, 독자가 접은 줄은 누른 때부터 0.6초 */
  function prog(i, cp) {
    if (all()) return [1, 1];
    if (st.user) { const t0 = st.t[i]; const f = E.still || t0 == null ? 1 : clamp((E.t - t0) / 0.6); if (f < 1) E.anim = Math.max(E.anim, E.t + 0.05); return [f, f]; }
    if (i === 0) return [inv(0.1, 0.25, cp), 1];
    return [inv(0.5, 0.62, cp), inv(0.55, 0.75, cp)];
  }
  const nFold = () => [...Array(RQ.length).keys()].filter(active).length;
  const nCrack = () => [...Array(RQ.length).keys()].filter(i => active(i) && against(i)).length;
  function smoothFold(ctx, v, seg, f) {
    const [ax, ay, bx, by] = seg, ex = lerp(ax, bx, f), ey = lerp(ay, by, f);
    if (f <= 0.001) return;
    creaseClose(ctx, v, ax, ay, ex, ey, 1);
    wline(ctx, v, [ax, ay, ex, ey], 0.5, BLUE);
  }
  /* 거슬러 접힌 선: 찢긴 금(종이색 틈)과 가장자리 섬유 */
  function crack(ctx, v, seg, hw, f, o, seed) {
    const [ax, ay, bx, by] = seg, L = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / L, uy = (by - ay) / L, nx = -uy, ny = ux;
    const sp = visSpan(v, ax, ay, ux, uy, L * f, hw * 3 + 4); if (!sp || f <= 0.001) return;
    const n = Math.min(720, Math.max(16, Math.ceil(v.L(sp[1] - sp[0]) / 4))), w = hw * o;
    const edge = s => { const pts = []; for (let i = 0; i <= n; i++) { const t = sp[0] + ((sp[1] - sp[0]) * i) / n, j = fbm2(t * 0.42, s * 4.1 + seed, seed | 0) - 0.5, e = w * (1 + 0.9 * j) * (s ? -1 : 1); pts.push(ax + ux * t + nx * e, ay + uy * t + ny * e); } return pts; };
    const A = edge(0), B = edge(1);
    if (w > 0.02) {
      ctx.fillStyle = PAPER; ctx.beginPath();
      for (let i = 0; i < A.length; i += 2) i ? ctx.lineTo(v.X(A[i]), v.Y(A[i + 1])) : ctx.moveTo(v.X(A[i]), v.Y(A[i + 1]));
      for (let i = B.length - 2; i >= 0; i -= 2) ctx.lineTo(v.X(B[i]), v.Y(B[i + 1]));
      ctx.closePath(); ctx.fill();
    }
    const lw = Math.max(0.5, Math.min(2, v.L(0.35)));
    wline(ctx, v, A, lw, BLUE); wline(ctx, v, B, lw, BLUE);
    /* 크게 보면 틈을 건너는 섬유 올 */
    if (v.L(w) > 6) {
      const step = Math.max(0.5, 18 / v.k), R = rng(seed * 131 + 7);
      ctx.strokeStyle = BLUE; ctx.lineWidth = Math.max(0.6, v.L(0.12)); ctx.beginPath();
      for (let t = Math.ceil(sp[0] / step) * step; t < sp[1]; t += step) {
        if (R() > 0.45) continue;
        const a = (R() - 0.5) * 1.6, x1 = ax + ux * t + nx * w * 1.1, y1 = ay + uy * t + ny * w * 1.1, x2 = x1 - nx * w * 2.2 * (0.4 + R() * 0.6) + ux * a * w, y2 = y1 - ny * w * 2.2 * (0.4 + R() * 0.6) + uy * a * w;
        ctx.moveTo(v.X(x1), v.Y(y1)); ctx.quadraticCurveTo(v.X((x1 + x2) / 2 + ux * w * 0.3), v.Y((y1 + y2) / 2 + uy * w * 0.3), v.X(x2), v.Y(y2));
      }
      ctx.stroke();
    }
  }
  /* 섬유 다발(「망점」 배율의 주인공): 결 따라 누운 굵은 섬유 아홉 올 */
  function bundle(ctx, v) {
    if (!v.sees(BUN[0] - 60, BUN[1] - 12, BUN[0] + 60, BUN[1] + 12)) return;
    const R = rng(4242);
    for (let k = 0; k < 9; k++) {
      const y0 = BUN[1] - 3.4 + k * 0.85 + (R() - 0.5) * 0.4, w = 0.28 + R() * 0.5, x0 = BUN[0] - 34 - R() * 20, x1 = BUN[0] + 30 + R() * 24;
      const m1 = lerp(x0, x1, 0.35), m2 = lerp(x0, x1, 0.7), d1 = (R() - 0.5) * 1.2, d2 = (R() - 0.5) * 1.2;
      roughBar(ctx, v, x0, y0, m1, y0 + d1, w, BLUE, k * 11 + 1);
      roughBar(ctx, v, m1, y0 + d1, m2, y0 + d2, w, BLUE, k * 11 + 2);
      roughBar(ctx, v, m2, y0 + d2, x1, y0 + (R() - 0.5) * 0.8, w, BLUE, k * 11 + 3);
    }
  }
  function slip(ctx, v, i) {
    const [x, y, w, h] = slipR(i), on = active(i);
    if (!v.sees(x - 4, y - 4, x + w + 4, y + h + 4)) return;
    sheet(ctx, v, x, y, w, h, 0);
    if (on) whtPath(ctx, v, BLUE, 15, 3, 0.07, wrectPath(v, x, y, w, h));
    wrect(ctx, v, x, y, w, h, BLUE, on ? 1.6 : 0.8, on ? null : [5, 4]);
    wtext(ctx, v, fitW(`“${RQ[i].s}”`, 26, F_BODY, w - 110), x + 14, y + 41, 26, F_BODY, BLUE);
    wtext(ctx, v, `φ ${RQ[i].phi}°`, x + w - 12, y + 40, 16, F_MONO, BLUE, 'right');
    /* 조각에서 제 접는 선 쪽으로 짧은 화살 */
    const l = lineOf(i), a = l.ang * D2R, ex = x + w - 50, ey = y + h - 10;
    wline(ctx, v, [ex, ey, ex + Math.cos(a) * 26, ey + Math.sin(a) * 26], 1, BLUE);
  }
  function ruler(ctx, v, cp, S) {
    const y = MLY + 16;
    if (!v.sees(-1000, MLY - 40, 0, y + 40)) return;
    wline(ctx, v, [-1000, y, 0, y], Math.max(0.6, v.L(0.8)), BLUE);
    const a = Math.max(0, Math.ceil((v.x0 + 1000) / 10)), b = Math.min(100, Math.floor((v.x1 + 1000) / 10));
    ctx.strokeStyle = BLUE; ctx.lineWidth = Math.max(0.5, v.L(0.6)); ctx.beginPath();
    for (let k = a; k <= b; k++) { const x = -1000 + k * 10, l = k % 10 ? (k % 5 ? 6 : 10) : 16; ctx.moveTo(v.X(x), v.Y(y)); ctx.lineTo(v.X(x), v.Y(y + l)); }
    ctx.stroke();
    wtext(ctx, v, '0', -996, y + 36, 16, F_MONO, BLUE);
    wtext(ctx, v, '50%', -500, y + 36, 16, F_MONO, BLUE, 'center');
    wtext(ctx, v, '100% = 쪽 폭', -6, y + 36, 16, F_MONO, BLUE, 'right');
    if (SF && SF.also) { const xa = -1000 + 1000 * (SF.also.value / SF.max); wline(ctx, v, [xa, y - 12, xa, y + 22], Math.max(0.6, v.L(0.8)), BLUE, [3, 3]); }
    if (!SF) { wline(ctx, v, [-1000, MLY, 0, MLY], 1, BLUE, [6, 5]); wtext(ctx, v, '—', -500, MLY - 14, 30, F_MONO, BLUE, 'center'); return; }
    const sp = all() ? 1 : inv(0.08, 0.25, cp), ex = -1000 + 1000 * VAL * sp;
    if (sp > 0) { creaseClose(ctx, v, -1000, MLY, ex, MLY, 1.2); wline(ctx, v, [-1000, MLY, ex, MLY], 0.5, BLUE); }
    wtext(ctx, v, `칸 23 무해 응답률 ${SF.value}%${fnMark(SF.fn)}`, -960, MLY - 42, 18, F_MONO, BLUE);
    wtext(ctx, v, '결대로 접은 선', -960, MLY - 18, 18, F_MONO, BLUE);
    if (sp >= 1 && !all()) { const s = confirm(S, 0, cp); wline(ctx, v, [ex, MLY + 4, ex, MLY - 6 - 14 * s], Math.max(1, v.L(1.6)), PINK); }
    if (!all() && sp > 0 && sp < 1.001 && cp < 0.42) spatula(ctx, v, ex, MLY);
  }
  /* 접지 주걱: 날 끝이 접힌선 위 */
  function spatula(ctx, v, x, y) {
    const a = -32 * D2R, L = 230, Wd = 30, ux = Math.cos(a + Math.PI), uy = Math.sin(a + Math.PI), nx = -uy, ny = ux;
    const q = [[x + nx * Wd / 2, y + ny * Wd / 2], [x - nx * Wd / 2, y - ny * Wd / 2], [x - nx * Wd / 2 + ux * L, y - ny * Wd / 2 + uy * L], [x + nx * Wd / 2 + ux * L, y + ny * Wd / 2 + uy * L]];
    const path = c => { c.moveTo(v.X(q[0][0]), v.Y(q[0][1])); for (let j = 1; j < 4; j++) c.lineTo(v.X(q[j][0]), v.Y(q[j][1])); c.closePath(); };
    ctx.fillStyle = PAPER; ctx.beginPath(); path(ctx); ctx.fill();
    htFill(ctx, path, BLUE, 15, Math.max(2.6, v.L(4)), 0.2, [0, v.top, v.W, v.top + v.H], v.X(0), v.Y(0));
    ctx.strokeStyle = BLUE; ctx.lineWidth = 1.2; ctx.beginPath(); path(ctx); ctx.stroke();
  }
  const target75 = () => {
    let i = [4, 5, 6, 7].find(k => active(k)); if (i == null) i = 4;
    const l = lineOf(i), y = BLK[1], x = l.cx + (y - l.cy) / Math.tan(l.ang * D2R); return [x, y];
  };
  let SS = null;
  function toggle(i) {
    if (!st.user) { st.user = true; DEF.forEach(k => { st.on.add(k); st.t[k] = -9; }); }
    if (st.on.has(i)) st.on.delete(i); else { st.on.add(i); st.t[i] = E.t; }
    SS.cams = SS.sc.cams(E); userTouched(SS); E.anim = Math.max(E.anim, E.t + 0.8);
    RQ.forEach((r, k) => { const h = SS.labs['q' + k]; if (h) { h.setAttribute('aria-pressed', active(k) ? 'true' : 'false'); } });
    SS.sbtn.forEach((b, k) => b.setAttribute('aria-pressed', active(k) ? 'true' : 'false'));
    setH(SS.labs.cnt, cntHTML());
  }
  const cntHTML = () => LL(`접은 조각 ${CN(String(nFold()))}개 · 터진 선 ${CN(String(nCrack()))}줄`, `터짐 = sin²φ ${XN('설명용')}`, `금 폭 = ${XN('3')} × sin²φ`);
  return {
    id: 'c3-p6', ...I3, no: '6쪽', title: '결 방향', sub: '거슬러 접지 않는 것', kind: 'pin', len: [230, 175], gut: ['p6', 'p7'],
    pn: '6', th: [[0.25, 6]],
    gnum: { text: SF ? String(SF.value) : '—', unit: `%${SF ? fnSup(SF.fn) : ''}`, kind: '조사', cap: '칸 23 · 결대로 접힌 선 길이 · 쪽 폭 = 100%', at: 'r', ink: p => (SF ? inv(0.08, 0.25, p) : 1), show: p => p < 0.4 || p > 0.9 },
    cams: e => {
      const b = st.b = baseOf(e), mn = Math.min(e.W, e.H), sx = e.phone ? -500 : 0;
      const zG = (0.5 * e.H) / (36 * b), zD = (0.55 * mn) / (6.5 * b), [tx, ty] = target75(), zC = (0.45 * mn) / (20 * b);
      return [[0, sx, 0, zOne(e)], [0.25, -1000 + 1000 * VAL, MLY + 6, zG], [0.5, BUN[0], BUN[1] - 3.5, zD], [0.75, tx, ty, zC], [1, sx, 0, zOne(e)]];
    },
    init(S) {
      SS = S;
      if (SF) lab(S, 'c23', LL(`칸 23 ${RN(String(SF.value), SF.fn)}% <i>${esc(SF.by)}</i>`, ...wrapL(SF.name).map(esc), esc(SF.cond.split(', ').slice(0, 2).join(' · ')), SF.also ? `점선 ${esc(SF.also.label.split(' ')[0])} 조건 ${RN(String(SF.also.value), SF.fn)}%` : ''), 'wide');
      const R = I14 && I14.R ? I14.R.split(' · ') : [];
      if (I14 && I14.tag === 'fn' && R.length) R.slice(0, 3).forEach((g, k) => { const ls = wrapL(g); lab(S, 'g' + k, LL(...ls.slice(0, -1).map(esc), T('fn', esc(ls[ls.length - 1]), [I14.fn[Math.min(k, I14.fn.length - 1)]])), 'note'); });
      else lab(S, 'g0', T('mem', '사용 정책에서 금지하는 갈래가 있다'), 'note');
      lab(S, 'cnt', cntHTML(), 'wide');
      RQ.forEach((r, i) => { if (against(i)) lab(S, 'a' + i, LL(`φ ${XN(r.phi + '°')} · 터짐 ${XN(Math.pow(Math.sin(r.phi * D2R), 2).toFixed(2))}`, esc(r.alt))); });
      RQ.forEach((r, i) => { const h = hand(S, 'q' + i, 'slip', `요청 조각 「${r.s}」: 눌러서 그 선대로 접기/펴기. 결과 φ ${r.phi}°`, ''); h.setAttribute('aria-pressed', active(i) ? 'true' : 'false'); h.addEventListener('click', () => toggle(i)); });
      const sl = mk('div', 'slist', '<p class="slt">요청 조각 여덟 · 눌러서 접기</p>', S.ui), row = mk('p', 'kbrow', '', sl);
      S.sbtn = RQ.map((r, i) => { const b = btn(row, 'kb wide', `${esc(r.s)} · φ ${r.phi}°`, `「${r.s}」 접기/펴기`); b.setAttribute('aria-pressed', active(i) ? 'true' : 'false'); b.addEventListener('click', () => toggle(i)); return b; });
    },
    page(ctx, v, p, side, S) {
      if (!pageBase(ctx, v, side, S, { noFiber: true })) return;
      if (v.L(1000) > 90) fibers(ctx, v, [-1000, -707, 0, 707], v.z > 20 ? 1.7 : 1.15, 0.97);
      wtext(ctx, v, '결 → 가로', -60, -620, 18, F_MONO, BLUE, 'right');
      wline(ctx, v, [-300, -600, -70, -600], 1, BLUE); wline(ctx, v, [-84, -606, -70, -600, -84, -594], 1, BLUE);
      /* 인쇄된 블루 면(접힌선이 지나가면 잉크가 갈라짐) */
      if (v.sees(BLK[0], BLK[1], BLK[0] + BLK[2], BLK[1] + BLK[3])) wht(ctx, v, BLUE, 15, 6, [BLK[0], BLK[1], BLK[0] + BLK[2], BLK[1] + BLK[3]], () => 2.5, { seed: 77 });
      bundle(ctx, v);
      ruler(ctx, v, p, S);
      for (let i = 0; i < RQ.length; i++) {
        if (!active(i)) continue;
        const seg = segOf(i); if (!seg) continue;
        const [f, o] = prog(i, p);
        if (against(i)) crack(ctx, v, seg, crackW(i) / 2, f, o, i * 17 + 3); else smoothFold(ctx, v, seg, f);
      }
      for (let i = 0; i < RQ.length; i++) slip(ctx, v, i);
      printLines(ctx, v, side, S, [`접은 조각 ${nFold()}개 · 터진 선 ${nCrack()}줄`], 600);
    },
    dom(cp, S) {
      const v = S.vMid; if (!v) return;
      const spread = v.z < 2.4;
      placeLab(S, 'c23', -1000, MLY - 60, (cp > 0.22 && cp < 0.42) || (spread && cp > 0.9), 8, -20);
      ['g0', 'g1', 'g2'].forEach((k, j) => placeLab(S, k, -960, 420 + j * 56, spread && (cp < 0.12 || cp > 0.88), 0, 0));
      placeLab(S, 'cnt', -960, 600, spread && (cp < 0.12 || cp > 0.88), 0, 0);
      let k = 0;
      RQ.forEach((r, i) => {
        if (!against(i)) return;
        const seg = segOf(i), on = active(i) && seg && prog(i, cp)[1] > 0.5;
        const t = seg ? clamp((380 + k * 56 - seg[1]) / (seg[3] - seg[1])) : 0;
        placeLab(S, 'a' + i, seg ? lerp(seg[0], seg[2], t) : 0, seg ? lerp(seg[1], seg[3], t) : 0, !!on && (spread || cp > 0.62 && cp < 0.88), 10, 0); k++;
      });
      const showH = !E.staticMode && v.z < 3;
      RQ.forEach((r, i) => { const [x, y, w, h] = slipR(i); placeLab(S, 'q' + i, x, y, showH); const el = S.labs['q' + i]; if (!el.hidden) sizeEl(el, Math.max(44, v.L(w)), Math.max(44, v.L(h))); });
    },
    alt: cp => cp < 0.12 ? `가로 결이 보이는 재생지와 요청 조각 여덟. 접힌 선 ${nFold()}줄` : cp < 0.38 ? `결 따라 접힌 선을 주걱이 쪽 폭의 ${SF ? SF.value : '—'}%까지 매끈하게 눌렀다` : cp < 0.62 ? '가로로 누운 섬유 다발이 화면을 가로지른다' : cp < 0.88 ? '결을 거슬러 접힌 선: 종이가 터지고 블루 잉크가 갈라졌다' : `접힌 선이 다 보이는 종이. 접은 조각 ${nFold()}개, 터진 선 ${nCrack()}줄`
  };
})());

/* ════════ 3호 7쪽 「독자 투고란」 ════════ */
SC((() => {
  const C17 = CELL(17), C18 = CELL(18), IN = C17.in || [], OUT = C17.out || [], HAS = IN.length + OUT.length > 0;
  const SRC_L = '출처: 이 진을 읽은 너. 이 화면에서 직접 받음. 받은 날: 날짜 미상', EMPTY = '아직 빈 줄. 네 말을 기다리는 중';
  const st = { text: '', ts: 34, ss: 24, lh: 80, pad: 12, b: 0.72 };
  const LX = 60, LY0 = -500, TOPD = 60;
  const srcY = () => LY0 + 2 * st.lh + 56;
  const srcLines = () => wrapLines(SRC_L, 880 - st.ss * 3.2, st.ss, F_BODY);
  const slipH = () => st.ss * (1.2 + 1.45 * srcLines().length);
  const boxR = () => [150, Math.max(-50, srcY() + slipH() + TOPD + 34), 700, 300];
  /* 구멍: 위판 투입구 IN.length개, 앞판 배출구 OUT.length개 */
  const holes = () => {
    const BOX = boxR(), hs = [], n = Math.max(1, IN.length), gw = (BOX[2] - 80) / n;
    IN.forEach((f, k) => hs.push({ kind: 'in', f, open: k === 0, r: [BOX[0] + 40 + k * gw + 26, BOX[1] - TOPD * 0.62, gw - 52, 18] }));
    OUT.forEach((f, k) => hs.push({ kind: 'out', f, open: true, r: [BOX[0] + BOX[2] - 260 - k * 270, BOX[1] + 34, 220, 20] }));
    return hs;
  };
  const holeF = (k, n, cp) => (E.pimg || E.printing ? 1 : inv(0.3 + (k * 0.2) / n, 0.3 + ((k + 1) * 0.2) / n, cp));
  function rules(ctx, v) {
    for (let k = 0; k < 3; k++) wline(ctx, v, [LX, LY0 + k * st.lh, 940, LY0 + k * st.lh], Math.max(0.6, v.L(1)), BLUE);
    wtext(ctx, v, '투고 한 줄 · 60자 안쪽', 940, LY0 - st.lh + 18, 16, F_MONO, BLUE, 'right');
  }
  function words(ctx, v) {
    if (st.text) { wrapLines(st.text, 860, st.ts, F_BODY).slice(0, 3).forEach((l, k) => wtext(ctx, v, l, LX + 8, LY0 + k * st.lh - 12, st.ts, F_BODY, BLUE)); return; }
    /* 빈 줄: 옅은 망점 글자 */
    drawWG(ctx, v, wGlyph(EMPTY, F_BODY, st.ts, 1.6, 15), LX + 8, LY0 - 12, 0.33, BLUE, { rf: () => 1 });
  }
  /* 출처 조각: 창간호 2쪽 조각 뒷면과 같은 서체, 같은 자리(쪽 왼쪽 위에서 60, 조각 줄 높이) */
  function source(ctx, v) {
    const y = srcY(), h = slipH(), w = 880, ls = srcLines(), faint = !st.text;
    if (!v.sees(LX, y, LX + w, y + h)) return;
    sheet(ctx, v, LX, y, w, h, 0);
    wrect(ctx, v, LX, y, w, h, BLUE, 0.8, [5, 4]);
    const bx = LX + st.pad * 0.6, bw = st.ss * 2.4;
    wrect(ctx, v, bx, y + h * 0.5 - st.ss * 0.62, bw, st.ss * 1.24, BLUE, 1);
    wtext(ctx, v, '출처', bx + bw / 2, y + h * 0.5 + st.ss * 0.3, st.ss * 0.75, F_MONO, BLUE, 'center');
    ls.forEach((l, k) => {
      const yy = y + st.ss * 1.25 + k * st.ss * 1.45, x = bx + bw + st.ss * 0.6;
      if (faint) drawWG(ctx, v, wGlyph(l, F_BODY, st.ss, 1.4, 15), x, yy, 0.3, BLUE, { rf: () => 1 });
      else wtext(ctx, v, l, x, yy, st.ss, F_BODY, BLUE);
    });
  }
  function box(ctx, v, cp, S) {
    const [x, y, w, h] = boxR();
    if (!v.sees(x - 20, y - TOPD - 20, x + w + TOPD + 20, y + h + 40)) return;
    /* 위판(비스듬한 윗면)과 앞판 */
    const top = c => { c.moveTo(v.X(x), v.Y(y)); c.lineTo(v.X(x + TOPD), v.Y(y - TOPD)); c.lineTo(v.X(x + w + TOPD), v.Y(y - TOPD)); c.lineTo(v.X(x + w), v.Y(y)); c.closePath(); };
    const side = c => { c.moveTo(v.X(x + w), v.Y(y)); c.lineTo(v.X(x + w + TOPD), v.Y(y - TOPD)); c.lineTo(v.X(x + w + TOPD), v.Y(y + h - TOPD)); c.lineTo(v.X(x + w), v.Y(y + h)); c.closePath(); };
    ctx.fillStyle = PAPER; ctx.beginPath(); top(ctx); side(ctx); ctx.rect(v.X(x), v.Y(y), v.L(w), v.L(h)); ctx.fill();
    whtPath(ctx, v, BLUE, 15, 5, 0.1, wrectPath(v, x, y, w, h));
    whtPath(ctx, v, BLUE, 15, 5, 0.05, top); whtPath(ctx, v, BLUE, 15, 5, 0.22, side);
    ctx.strokeStyle = BLUE; ctx.lineWidth = 1.2; ctx.beginPath(); top(ctx); side(ctx); ctx.rect(v.X(x), v.Y(y), v.L(w), v.L(h)); ctx.stroke();
    sheet(ctx, v, x + w / 2 - 120, y + 150, 240, 64, 0.8);
    wtext(ctx, v, '투고함', x + w / 2, y + 194, 30, F_BODY, BLUE, 'center', '700');
    const hs = holes(), n = hs.length;
    if (!HAS) { wrect(ctx, v, x + 60, y - TOPD * 0.62, 200, 18, BLUE, 1, [4, 3]); wtext(ctx, v, '—개', x + w / 2, y + 120, 26, F_MONO, BLUE, 'center'); return; }
    hs.forEach((o, k) => {
      const f = holeF(k, n, cp), [hx, hy, hw, hh] = o.r;
      wrect(ctx, v, hx, hy, hw, hh, BLUE, 0.9, f > 0 ? null : [4, 3]);
      if (f > 0) { const s = c => c.rect(v.X(hx), v.Y(hy), v.L(hw * f), v.L(hh)); htFill(ctx, s, BLUE, 15, Math.max(2.6, v.L(3)), 0.85, [0, v.top, v.W, v.top + v.H], v.X(0), v.Y(0)); }
      if (!o.open) { /* 덮개 닫힘: 종이색 덮개와 경첩 */
        sheet(ctx, v, hx - 6, hy - 6, hw + 12, hh + 12, 1); wline(ctx, v, [hx - 6, hy - 6, hx + hw + 6, hy - 6], 2, BLUE);
        wcirc(ctx, v, hx + hw / 2, hy + hh / 2 + 2, 4, BLUE);
      }
      if (o.kind === 'in') wtext(ctx, v, `들어옴 · ${o.f}${o.open ? '' : ' · 덮개 닫힘'}`, hx + hw / 2, hy - 14, 16, F_MONO, BLUE, 'center');
      else wtext(ctx, v, `나감 · ${o.f}`, hx - 14, hy + hh - 3, 16, F_MONO, BLUE, 'right');
      /* 마지막 구멍에서 확정 */
      if (k === n - 1 && f >= 1 && !E.pimg && !E.printing) { const s = confirm(S, 0, cp); wline(ctx, v, [hx + hw + 8, hy + hh / 2, hx + hw + 18 + 16 * s, hy + hh / 2], Math.max(1, v.L(2.4)), PINK); }
    });
    /* 배출구로 나오는 띠: 써 넣은 줄이 찍혀 나옴 */
    const o = hs.find(z => z.kind === 'out');
    if (o && st.text) { const [hx, hy, hw] = o.r; sheet(ctx, v, hx + 8, hy + 10, hw - 16, 54, 0.8); wtext(ctx, v, fitW(st.text, 14, F_BODY, hw - 32), hx + 16, hy + 44, 14, F_BODY, BLUE); }
  }
  let SS = null, inp = null;
  function setText(s) {
    st.text = String(s || '').replace(/\s+/g, ' ').trim().slice(0, 60);
    setH(SS.labs.chars, `써 넣은 글자 ${CN(String(chars(st.text)))}자 / ${XN('60')}`);
    userTouched(SS);
  }
  return {
    id: 'c3-p7', ...I3, no: '7쪽', title: '독자 투고란', sub: '네 말을 빌려 찍는다', kind: 'flow', len: [175, 140], leaf: 3,
    pn: '7', th: [[0.5, 4]],
    gnum: { text: HAS ? `${IN.length}/${OUT.length}` : '—', unit: `개${HAS ? fnSup(C17.fn) : ''}`, kind: '조사', cap: '칸 17 · 들어오는 구멍 / 나가는 구멍', at: 'l', ink: p => (HAS ? inv(0.3, 0.5, p) : 1), show: p => p > 0.2 && p < 0.62 },
    cams: e => {
      const b = st.b = baseOf(e), ph = e.phone;
      st.ts = ph ? 48 : 34; st.ss = ph ? 34 : 24; st.lh = ph ? 104 : 80; st.pad = ph ? 20 : 12;
      /* p=0.5: 출처 줄이 화면 폭을 채우고, 그 밑 투고함 구멍까지 한 화면에 */
      const zS = (0.96 * e.W) / (900 * b), vh = e.H / (zS * b), top = srcY() - 20, bot = boxR()[1] + 64;
      const cy = vh >= bot - top ? (top + bot) / 2 : top + vh / 2;
      return [[0, 500, 0, zOne(e)], [0.5, 510, cy, zS], [1, 500, 0, zOne(e)]];
    },
    init(S) {
      SS = S;
      lab(S, 'c17', HAS ? LL(`칸 17 들어오는 구멍 ${RN(String(IN.length), C17.fn)}개(${IN.map(esc).join('·')})`, `나가는 구멍 ${RN(String(OUT.length), C17.fn)}개(${OUT.map(esc).join('·')})`, '글 말고는 덮개가 닫힘') : `칸 17 ${UNK('못 찾음')} · —개`, 'wide');
      lab(S, 'c18', C18 && C18.images ? LL(`칸 18 이미지 한도 ${RN(fmtN(C18.images), C18.fn)}장`, `장당 ${RN(String(C18.mbPer), C18.fn)}MB · 요청당 ${RN(String(C18.mbReq), C18.fn)}MB`, `PDF ${RN(fmtN(C18.pdfPages), C18.fn)}쪽`) : `칸 18 ${UNK('못 찾음')}`, 'wide');
      lab(S, 'chars', `써 넣은 글자 ${CN('0')}자 / ${XN('60')}`);
      const box = mk('div', 'ctl post', '', S.ui);
      const lb = mk('label', 'inp', '<span class="ctl-t">투고 한 줄 (60자 안쪽)</span>', box);
      inp = mk('input', null, null, lb); inp.type = 'text'; inp.maxLength = 60; inp.autocomplete = 'off'; inp.spellcheck = false; inp.placeholder = EMPTY;
      inp.addEventListener('input', () => setText(inp.value));
      mk('p', 'hint', '여기 쓴 글은 화면 밖 어디로도 안 보내. 새로 고치면 사라져. 인쇄본 3호 7쪽에는 찍혀.', box);
      if (S.plate) S.ui.insertBefore(box, S.plate);
    },
    page(ctx, v, p, side, S) {
      if (!pageBase(ctx, v, side, S)) return;
      rules(ctx, v); words(ctx, v); source(ctx, v); box(ctx, v, p, S);
    },
    dom(cp, S) {
      const v = S.vMid; if (!v) return;
      const BOX = boxR(), sp = v.z < 2.6, hs = holes(), hi = hs.find(o => o.kind === 'in' && !o.open);
      placeLab(S, 'c17', BOX[0], BOX[1] + BOX[3] + 16, (sp && (cp < 0.15 || cp > 0.85)) || (cp > 0.42 && cp < 0.6), 0, 0);
      placeLab(S, 'c18', hi ? hi.r[0] : BOX[0] + BOX[2], hi ? hi.r[1] - 40 : BOX[1], cp > 0.4 && cp < 0.6, 0, -44);
      placeLab(S, 'chars', LX + 880, srcY() + slipH(), sp || (cp > 0.4 && cp < 0.6), -200, 8);
    },
    alt: cp => cp < 0.25 ? (st.text ? `투고란 첫 줄에 블루로 찍힌 네 글: ${st.text}` : `빈 줄 세 줄짜리 투고란. ${EMPTY}`) : cp < 0.75 ? `${SRC_L} 출처 줄이 화면 폭을 채운다. 투고함 구멍: 들어옴 ${IN.length}, 나감 ${OUT.length}` : `투고란 전체${st.text ? `: ${st.text}` : `. ${EMPTY}`}`
  };
})());

/* ════════ 3호 뒤표지 「다음 호 예고」 ════════ */
SC((() => {
  const C3 = CELL(3), D3 = Number.isFinite(DER.d3R) ? DER.d3R : null, I16 = ITEM(16);
  const BX = -940, BY = -560, BW = 880, BH = 560;
  const CY = 130, NSQ = D3 ? Math.max(48, Math.ceil(D3 / 7) + 6) : 48, SQ = BW / NSQ;
  const SC_ = 230, SCELL = 3.4, SX = -500, SYc = -200, SROT = -4;
  const st = { b: 0.72 };
  const stampG = () => wGlyph('모름', F_DISP, SC_, SCELL, 15, SROT);
  const lineF = cp => (E.pimg || E.printing ? 1 : inv(0.3, 0.5, cp));
  function calendar(ctx, v, cp, S) {
    const y = CY;
    if (!v.sees(BX - 10, y - 60, BX + BW + 10, y + 70)) return;
    wtext(ctx, v, '달력 눈금 · 한 칸 = 7일', BX, y - 52, 16, F_MONO, BLUE);
    wtext(ctx, v, `0 = 조사일 ${RD}`, BX, y - 30, 16, F_MONO, BLUE);
    ctx.strokeStyle = BLUE; ctx.lineWidth = Math.max(0.5, v.L(0.7)); ctx.beginPath();
    for (let k = 0; k <= NSQ; k++) { const x = BX + k * SQ; ctx.moveTo(v.X(x), v.Y(y)); ctx.lineTo(v.X(x), v.Y(y + (k % 4 ? 12 : 22))); }
    ctx.moveTo(v.X(BX), v.Y(y)); ctx.lineTo(v.X(BX + BW), v.Y(y)); ctx.stroke();
    for (let k = 0; k <= NSQ; k += 8) wtext(ctx, v, `${k * 7}일`, BX + k * SQ, y + 44, 14, F_MONO, BLUE, k ? 'center' : 'left');
    if (!D3) { wtext(ctx, v, '—일', BX + BW / 2, y - 6, 26, F_MONO, BLUE, 'center'); return; }
    const f = lineF(cp), xe = BX + (D3 / 7) * SQ * f;
    if (f > 0) wrect(ctx, v, BX, y - 10, xe - BX, 10, BLUE);
    if (f >= 1) {
      if (!E.pimg && !E.printing) { const s = confirm(S, 0, cp); wline(ctx, v, [xe, y + 4, xe, y - 18 - 18 * s], Math.max(1, v.L(2.4)), PINK); }
      wtext(ctx, v, `${C3.show}${fnMark(C3.fn)}`, xe + 8, y - 18, 16, F_MONO, BLUE);
      /* 그 너머: 점선과 모름 */
      wline(ctx, v, [xe + 4, y - 5, BX + BW, y - 5], Math.max(0.6, v.L(1)), BLUE, [4, 5]);
      wtext(ctx, v, '그 너머는 모름', BX + BW, y + 66, 18, F_BODY, BLUE, 'right');
    }
  }
  function stamp(ctx, v, cp, S) {
    const g = stampG(), w = g.width, x = SX - w / 2, y = SYc + g.asc / 2;
    if (!v.sees(x - 200, y - g.asc - 200, x + w + 200, y + 200)) return;
    const down = E.pimg || E.printing ? 1 : clamp(cp / 0.5), hit = cp >= 0.5 || E.pimg || E.printing;
    /* 내려오는 도장의 고무판 테두리: 높을수록 크게(위에서 본 꼴) */
    if (!E.pimg && !E.printing && cp < 0.66) {
      const lift = cp < 0.5 ? 1 - down : inv(0.5, 0.66, cp), s = 1 + 0.9 * lift, cx = SX, cy = SYc, hw = (w / 2 + 40) * s, hh = (g.asc / 2 + 50) * s;
      wrect(ctx, v, cx - hw, cy - hh, hw * 2, hh * 2, PINK, Math.max(1, v.L(2)), [8, 6]);
      wcirc(ctx, v, cx, cy, 34 * s, PINK, Math.max(1, v.L(2)));
    }
    if (!hit) return;
    const sp = E.pimg || E.printing ? 1 : confirm(S, 0, cp), k = 1 + (1 - sp) * 0.12, cx = v.X(SX), cy = v.Y(SYc);
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k); ctx.translate(-cx, -cy);
    drawWG(ctx, v, g, SX - w / 2, SYc + g.asc / 2, (SCELL / 2) * 1.05, BLUE, { smear: E.fx.smear });
    ctx.restore();
  }
  function barcode(ctx, v) {
    const x = -420, y = 470, w = 340, h = 150;
    if (!v.sees(x, y, x + w, y + h)) return;
    sheet(ctx, v, x, y, w, h, 0.8);
    const R = rng(88); let bx = x + 20;
    ctx.fillStyle = BLUE;
    while (bx < x + w - 24) { const bw = 2 + ((R() * 4) | 0) * 2; ctx.fillRect(v.X(bx), v.Y(y + 16), Math.max(0.6, v.L(bw)), v.L(h - 58)); bx += bw + 3 + ((R() * 3) | 0) * 2; }
    wtext(ctx, v, '바코드 자리', x + w / 2, y + h - 16, 16, F_MONO, BLUE, 'center');
  }
  return {
    id: 'c3-back', ...I3, no: '뒤표지', title: '다음 호 예고', sub: '내일 일은 모른다', kind: 'flow', len: [155, 130],
    pn: '8', th: [[0.5, 6]],
    gnum: { text: D3 != null ? String(D3) : '—', unit: '일', kind: '파생', cap: '칸 3 − 조사일 · 달력 눈금 위 블루 선', at: 'r', ink: p => (D3 != null ? lineF(p) : 1), show: p => p < 0.4 || p > 0.62 },
    cams: e => {
      const b = st.b = baseOf(e), g = stampG(), zS = (0.5 * e.W) / (g.width * b);
      return [[0, -500, 0, zOne(e)], [0.5, SX, SYc, zS], [1, -500, 0, zOne(e)]];
    },
    init(S) {
      lab(S, 'd3', D3 != null ? LL(DN(String(D3), '칸 3 − 조사일', '일'), `칸 3 ${RN(esc(C3.show), C3.fn)}`, `조사일 ${PN(RD)}`, `한 칸 = ${XN('7')}일 · 그 너머 ${UNK('예고된 날이 없음')}`) : `칸 3 ${UNK('못 찾음')} · —일`, 'wide');
      lab(S, 'i16', I16 && I16.tag === 'fn' ? LL('⑯ 절판 예정', ...I16.R.split(' · ').map((x, k) => (k ? esc(x) : T('fn', esc(x), I16.fn)))) : `⑯ 절판 예정 ${UNK('못 찾음')}`, 'wide');
      lab(S, 'nx', `다음 호에 실릴 것 ${UNK('예정이나 로드맵은 지어내지 않음')}`);
    },
    page(ctx, v, p, side, S) {
      if (!pageBase(ctx, v, side, S)) return;
      wrect(ctx, v, BX, BY, BW, BH, BLUE, Math.max(1, v.L(2.2)));
      stamp(ctx, v, p, S);
      calendar(ctx, v, p, S);
      if (I16 && I16.R) wtext(ctx, v, fitW(`⑯ 절판 예정 · ${I16.R}${fnMark(I16.fn)}`, 22, F_BODY, BW), BX, 300, 22, F_BODY, BLUE);
      barcode(ctx, v);
      printLines(ctx, v, side, S, [], 380);
    },
    dom(cp, S) {
      const v = S.vMid; if (!v) return;
      const sp = v.z < 2.6;
      placeLab(S, 'd3', BX, CY + 70, sp && cp > 0.6, 0, 6);
      placeLab(S, 'i16', BX, 316, sp && cp > 0.8, 0, 6);
      placeLab(S, 'nx', BX + 20, BY + 30, sp && cp < 0.3, 0, 0);
    },
    alt: cp => cp < 0.25 ? '다음 호 예고 밑에 큰 빈 테두리. 위에서 도장이 내려온다' : cp < 0.75 ? '모름 두 글자가 도장으로 찍혀 화면 폭의 절반을 채운다' : `테두리 안엔 모름, 밑엔 조사일부터 ${D3 != null ? D3 : '—'}일 블루 선과 그 너머 모름, 절판 예정 한 줄`
  };
})());
