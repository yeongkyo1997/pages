/* ───────── 40-end: 접지 공통 연장, 사이 셋(접지 하나 · 접지 둘 · 세 권) ───────── */
'use strict';
/* 판(A4 가로) 한 장 = 쪽 칸 4 × 2. 세계 단위로 쪽 1000 × 1414, 판 4000 × 2828.
   판의 가운데(cx, cy)를 기준으로, 가로 접힌선이 y = cy, 가운데 세로 접힌선이 x = cx.
   접어 만든 책은 x ∈ [cx, cx+1000], y ∈ [cy, cy+1414]에 앉는다(cx = 0, cy = −707이면 앞표지 자리 그대로). */
const SHW = 4000, SHH = 2828, TG = 22;
/* 사이 장면: 어느 호에도 안 속함 */
const IG = { issue: 0, issueName: '' };
const ZERO4 = [0, 0, 0, 0];
/* 판이 화면을 덮는 배율(폰은 판 폭이 화면 폭) */
const zSheet = e => (e.phone ? (0.96 * e.W) / (SHW * baseOf(e)) : 0.5);
/* 위에서 본 띠(가로 4400)가 화면 폭에 */
const zStrip = e => (0.92 * e.W) / (4600 * baseOf(e));
const dashW = (v, a, b) => [Math.max(3, v.L(a)), Math.max(3, v.L(b))];
function clipW(ctx, v, x, y, w, h) { ctx.beginPath(); ctx.rect(v.X(x), v.Y(y), v.L(w), v.L(h)); ctx.clip(); }
/* 빈 재생지 한 장 */
function paperRect(ctx, v, x, y, w, h, lw = 0.8) {
  if (!v.sees(x, y, x + w, y + h)) return;
  sheet(ctx, v, x, y, w, h, lw);
  if (v.L(Math.min(w, h)) > 60) fibers(ctx, v, [x, y, x + w, y + h], 0.5, 0.75);
}
/* 쪽 칸 여덟(인쇄된 면). inF(k)가 있으면 칸 k가 미끄러져 들어오는 정도 */
function sheetCells(ctx, v, st) {
  IMPO.forEach(([key, c, r, rot], k) => {
    const a = st.inF ? st.inF(k) : 1; if (a <= 0) return;
    const x = st.cx - 2000 + c * 1000, y = st.cy - 1414 + r * 1414;
    const p = key === 'cover' && st.coverP != null ? st.coverP : 1;
    if (a >= 1) { drawPageAt(ctx, v, st.issue, key, x, y, 1000, p, !!rot); return; }
    const e = ease(a), sx = lerp(st.cx - 500 + (c - 1.5) * 260, x, e), sy = lerp(st.cy + 1414 + 420, y, e), spin = rot ? e : 0;
    if (spin > 0 && spin < 1) { const cx = v.X(sx + 500), cy = v.Y(sy + 707); ctx.save(); ctx.translate(cx, cy); ctx.rotate(Math.PI * spin); ctx.translate(-cx, -cy); drawPageAt(ctx, v, st.issue, key, sx, sy, 1000, p, false); ctx.restore(); }
    else drawPageAt(ctx, v, st.issue, key, sx, sy, 1000, p, !!rot && spin >= 1);
  });
}
/* 접힌선(실선, 가까이선 눌린 골)과 접을 자리(점선), 칼집 자리(핑크 점선), 칼집 */
function crease(ctx, v, ax, ay, bx, by, s) {
  if (v.k > 1.6) creaseClose(ctx, v, ax, ay, bx, by, Math.min(1.6, s));
  else wline(ctx, v, [ax, ay, bx, by], 0.5 + 0.5 * Math.min(1.6, s), BLUE);
}
function sheetMarks(ctx, v, st) {
  const x0 = st.cx - 2000, x1 = st.cx + 2000, y0 = st.cy - 1414, y1 = st.cy + 1414;
  const LN = [[x0, st.cy, x1, st.cy], [st.cx - 1000, y0, st.cx - 1000, y1], [st.cx, y0, st.cx, y1], [st.cx + 1000, y0, st.cx + 1000, y1]];
  const G = st.guide || ZERO4, C = st.crease || ZERO4;
  for (let i = 0; i < 4; i++) {
    const [ax, ay, bx, by] = LN[i];
    if (C[i] > 0) crease(ctx, v, ax, ay, bx, by, C[i]);
    else if (G[i] > 0) wline(ctx, v, [ax, ay, lerp(ax, bx, G[i]), lerp(ay, by, G[i])], 0.9, BLUE, dashW(v, 18, 12));
  }
  if (st.slitG > 0) wline(ctx, v, [st.cx - 1000, st.cy, st.cx - 1000 + 2000 * st.slitG, st.cy], Math.max(1.2, Math.min(18, v.L(1.6))), PINK, dashW(v, 9, 7));
  if (st.slit) cutLine(ctx, v, st.cx + st.slit[0], st.cx + st.slit[1], st.cy, null);
}
/* 칼집 한 줄: 멀리선 선, 가까이선 거친 두 단면과 그 사이로 보이는 바닥 */
function cutLine(ctx, v, xa, xb, y, tip) {
  if (xb - xa < 0.01) return;
  const k = v.k;
  if (k < 6) { wline(ctx, v, [xa, y, xb, y], Math.max(1.2, v.L(1.4)), BLUE); return; }
  const sx0 = Math.max(xa, v.x0 - 2), sx1 = Math.min(xb, v.x1 + 2); if (sx1 <= sx0) return;
  const step = Math.max(0.05, 3 / k), gap = x => { const base = 0.22; if (tip == null) return base; const d = x - tip; return d < 0 ? 0 : Math.min(1.5, base + d * 0.06); };
  const edge = (x, s) => y + s * gap(x) + (fbm2(x * 0.9, s * 7, 41) - 0.5) * 0.35;
  ctx.save();
  ctx.globalCompositeOperation = 'destination-out'; ctx.beginPath();
  for (let x = sx0; x <= sx1; x += step) ctx.lineTo(v.X(x), v.Y(edge(x, -1)));
  for (let x = sx1; x >= sx0; x -= step) ctx.lineTo(v.X(x), v.Y(edge(x, 1)));
  ctx.closePath(); ctx.fill(); ctx.restore();
  ctx.strokeStyle = BLUE; ctx.lineWidth = Math.max(1, k * 0.05);
  for (const s of [-1, 1]) { ctx.beginPath(); for (let x = sx0; x <= sx1; x += step) ctx.lineTo(v.X(x), v.Y(edge(x, s))); ctx.stroke(); }
  /* 끊긴 섬유 끝: 단면에서 삐져나온 가는 털 */
  if (k > 30) {
    const R = rng(77); ctx.lineWidth = Math.max(0.8, k * 0.012); ctx.lineCap = 'round'; ctx.beginPath();
    const n = Math.min(160, Math.ceil((sx1 - sx0) * 6));
    for (let i = 0; i < n; i++) { const x = sx0 + R() * (sx1 - sx0), s = R() < 0.5 ? -1 : 1, yy = edge(x, s), len = 0.25 + R() * 0.6, a = (R() - 0.5) * 1.2; ctx.moveTo(v.X(x), v.Y(yy)); ctx.quadraticCurveTo(v.X(x + Math.sin(a) * len * 0.5), v.Y(yy - s * len * 0.6), v.X(x + Math.sin(a) * len), v.Y(yy - s * len)); }
    ctx.stroke();
  }
}
/* 판 앞면 전체: 바탕, 칸, 표시 */
function sheetFace(ctx, v, st) {
  if (st.face === 'blank' || st.inF) paperRect(ctx, v, st.cx - 2000, st.cy - 1414, SHW, SHH);
  if (st.face !== 'blank') sheetCells(ctx, v, st);
  sheetMarks(ctx, v, st);
}
/* 종이 띠 선분(위에서 본 종이 단면): 두께 th, 겹이면 가운데 선 */
function stripSeg(ctx, v, ax, ay, bx, by, th, dbl) {
  const dx = bx - ax, dy = by - ay, n = Math.hypot(dx, dy); if (n < 0.01) return;
  const t = Math.max(th, 3 / v.k), nx = (-dy / n) * t / 2, ny = (dx / n) * t / 2;
  ctx.beginPath(); ctx.moveTo(v.X(ax + nx), v.Y(ay + ny)); ctx.lineTo(v.X(bx + nx), v.Y(by + ny)); ctx.lineTo(v.X(bx - nx), v.Y(by - ny)); ctx.lineTo(v.X(ax - nx), v.Y(ay - ny)); ctx.closePath();
  ctx.fillStyle = PAPER; ctx.fill(); ctx.strokeStyle = BLUE; ctx.lineWidth = 1; ctx.stroke();
  if (dbl) { ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(v.X(ax), v.Y(ay)); ctx.lineTo(v.X(bx), v.Y(by)); ctx.stroke(); }
}
/* 위에서 본 쪽 이름표 */
function faceTag(ctx, v, s, x, y, nx, ny) {
  const sz = Math.max(46, 16 / v.k), d = sz * 1.05;
  wtext(ctx, v, s, x + nx * d, y + ny * d + sz * 0.36, sz, F_MONO, BLUE, 'center');
}
/* 위에서 본 띠: push 0 → 1이면 양 끝이 밀려 가운데가 마름모로 벌어져 십자, close 0 → 1이면 네 장이 앞표지 뒤로 포개짐 */
function topView(ctx, v, st) {
  const L = 1000, g = TG, ox = st.cx, oy = st.cy, push = st.push || 0, close = st.close || 0;
  if (close <= 0) {
    const s = L * (1 - push), d = Math.sqrt(Math.max(0, L * L - s * s));
    const A = [ox - s - L, oy], B = [ox - s, oy], C = [ox + s, oy], D = [ox + s + L, oy], F = [ox, oy + d], K = [ox, oy - d];
    stripSeg(ctx, v, B[0], B[1], K[0], K[1], g / 2); stripSeg(ctx, v, K[0], K[1], C[0], C[1], g / 2);
    stripSeg(ctx, v, A[0], A[1], B[0], B[1], g, true); stripSeg(ctx, v, C[0], C[1], D[0], D[1], g, true);
    stripSeg(ctx, v, B[0], B[1], F[0], F[1], g / 2); stripSeg(ctx, v, F[0], F[1], C[0], C[1], g / 2);
    if (v.L(L) > 90) {
      const m = (P, Q) => [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2], ab = m(A, B), cd = m(C, D), bf = m(B, F), fc = m(F, C), bk = m(B, K), kc = m(K, C);
      faceTag(ctx, v, '6', ab[0], ab[1], 0, 1); faceTag(ctx, v, '5', ab[0], ab[1], 0, -1);
      faceTag(ctx, v, '앞', cd[0], cd[1], 0, 1); faceTag(ctx, v, '2', cd[0], cd[1], 0, -1);
      if (d > 60) { faceTag(ctx, v, '7', bf[0], bf[1], -d / L, s / L); faceTag(ctx, v, '뒤', fc[0], fc[1], d / L, s / L); faceTag(ctx, v, '4', bk[0], bk[1], -d / L, -s / L); faceTag(ctx, v, '3', kc[0], kc[1], d / L, -s / L); }
    }
    return;
  }
  /* 십자의 네 팔: [처음 각, 도는 각, 앞면, 뒷면, 마지막 겹 자리(앞이 +)] */
  const ARMS = [[90, 270, '7', '뒤', -1.5, 0.5, 1], [180, 180, '5', '6', -0.5, 0.25, 0.7], [-90, 90, '3', '4', 0.5, 0, 0.4], [0, 0, '앞', '2', 1.5, 0, 1]];
  ARMS.forEach(([a0, da, fn, bn, off, t0, t1]) => {
    const t = ease(inv(t0, t1, close)), ang = (a0 + da * t) * D2R, ux = Math.cos(ang), uy = Math.sin(ang), nx = -uy, ny = ux, o = off * g * t;
    const ax = ox + nx * o, ay = oy + ny * o, bx = ax + ux * L, by = ay + uy * L;
    stripSeg(ctx, v, ax, ay, bx, by, g * 0.9, true);
    if (v.L(L) > 90 && t < 0.98) { const mx = (ax + bx) / 2, my = (ay + by) / 2; faceTag(ctx, v, fn, mx, my, nx, ny); faceTag(ctx, v, bn, mx, my, -nx, -ny); }
  });
}
/* 포갠 네 장의 윗변 */
function leafEdge(ctx, v, x0, x1, y, th) {
  if (th < 0.01) return;
  const t = Math.max(th, 2 / v.k);
  ctx.fillStyle = PAPER; ctx.fillRect(v.X(x0), v.Y(y - t / 2), v.L(x1 - x0), v.L(t));
  ctx.strokeStyle = BLUE; ctx.lineWidth = 0.8; ctx.strokeRect(v.X(x0), v.Y(y - t / 2), v.L(x1 - x0), v.L(t));
}
/* 판 한 장의 지금 꼴을 그림. st.mode:
   flat · fold(axis h|v|q, a 0-1) · half(짧은 변끼리 반 접힌 채, cut 0-1) · len(긴 변끼리, 윗반이 뒤로 a 0-1)
   · stand(세워 위에서 보는 쪽으로 a 0-1) · top(push, close) · up(위에서 정면으로 a 1 → 0) */
function drawSheetSt(ctx, v, st) {
  const x0 = st.cx - 2000, y0 = st.cy - 1414, m = st.mode || 'flat';
  if (!v.sees(x0 - 1400, y0 - 1600, x0 + 5400, y0 + 4400)) return;
  const part = (x, y, w, h) => { ctx.save(); clipW(ctx, v, x, y, w, h); sheetFace(ctx, v, st); ctx.restore(); };
  const R = [x0, y0, SHW, SHH], front = () => sheetFace(ctx, v, st);
  if (m === 'flat') { front(); return; }
  if (m === 'fold') {
    if (st.axis === 'h') { part(x0, st.cy, SHW, 1414); foldFlap(ctx, v, R, 'h', st.a, front); }
    else if (st.axis === 'v') { part(x0, y0, 2000, SHH); foldFlap(ctx, v, R, 'v', st.a, front); }
    else { part(x0, y0, 1000, SHH); part(st.cx, y0, 1000, SHH); foldFlap(ctx, v, [x0, y0, 2000, SHH], 'v', st.a, front); foldFlap(ctx, v, [st.cx, y0, 2000, SHH], 'v', st.a, front); }
    return;
  }
  if (m === 'half') {
    /* 반 접힌 판: 보이는 건 오른쪽 반의 뒷면(빈 재생지)이 왼쪽 반 위에. 접기 v의 끝과 같은 그림 */
    foldFlap(ctx, v, R, 'v', 1, null);
    wline(ctx, v, [st.cx, y0, st.cx, y0 + SHH], Math.max(1, Math.min(8, v.L(1.2))), BLUE);
    if (st.cut > 0) cutLine(ctx, v, st.cx - 1000 * st.cut, st.cx, st.cy, st.cx - 1000 * st.cut);
    return;
  }
  if (m === 'len') {
    part(x0, st.cy, SHW, 1414);
    const c = Math.cos(st.a * Math.PI);
    if (c > 0.002) { const sy = v.Y(st.cy); ctx.save(); ctx.translate(0, sy); ctx.scale(1, c); ctx.translate(0, -sy); clipW(ctx, v, x0, y0, SHW, 1414); front(); ctx.restore(); }
    wline(ctx, v, [x0, st.cy, x0 + SHW, st.cy], 1, BLUE);
    return;
  }
  if (m === 'stand') {
    const cb = Math.cos((st.a * Math.PI) / 2), sb = Math.sin((st.a * Math.PI) / 2);
    if (cb > 0.002) { const sy = v.Y(st.cy); ctx.save(); ctx.translate(0, sy); ctx.scale(1, cb); ctx.translate(0, -sy); clipW(ctx, v, x0, st.cy, SHW, 1414); front(); ctx.restore(); }
    if (sb > 0.01) { stripSeg(ctx, v, x0, st.cy, st.cx - 1000, st.cy, TG * sb, true); stripSeg(ctx, v, st.cx + 1000, st.cy, x0 + SHW, st.cy, TG * sb, true); stripSeg(ctx, v, st.cx - 1000, st.cy - TG * sb * 0.25, st.cx + 1000, st.cy - TG * sb * 0.25, TG * sb * 0.5); stripSeg(ctx, v, st.cx - 1000, st.cy + TG * sb * 0.25, st.cx + 1000, st.cy + TG * sb * 0.25, TG * sb * 0.5); }
    return;
  }
  if (m === 'top') { topView(ctx, v, st); return; }
  if (m === 'up') {
    const cb = Math.cos((st.a * Math.PI) / 2), sb = Math.sin((st.a * Math.PI) / 2);
    if (sb > 0.001) for (let i = 3; i >= 0; i--) leafEdge(ctx, v, st.cx, st.cx + 1000, st.cy + (1.5 - i) * TG * sb, TG * 0.8 * sb);
    const p = st.coverP != null ? st.coverP : 1;
    if (sb <= 0.001) { drawPageAt(ctx, v, st.issue, 'cover', st.cx, st.cy, 1000, p, false); return; }
    if (cb > 0.002) {
      const ty = st.cy + 1.5 * TG * sb, sy = v.Y(ty);
      ctx.save(); ctx.translate(0, sy); ctx.scale(1, cb); ctx.translate(0, -sy);
      drawPageAt(ctx, v, st.issue, 'cover', st.cx, ty, 1000, p, false);
      ctx.restore();
    }
  }
}
/* 칼날: 끝(tx, ty)에서 오른쪽으로 벌어진 두 날. 아랫날은 종이 밑(칼집 구멍으로만 보임), 윗날은 위 */
function blades(ctx, v, tx, ty, open, under) {
  const L = 1500, a = (5 + 9 * open) * D2R;
  if (!v.sees(tx - 40, ty - L * 0.6, tx + L + 600, ty + L * 0.6)) return;
  const blade = s => {
    const ex = tx + Math.cos(a) * L, ey = ty + s * Math.sin(a) * L;
    const P = [[tx, ty], [ex, ey], [ex + 30, ey + s * 150], [tx + 260, ty + s * 70]];
    ctx.beginPath(); P.forEach(([x, y], i) => (i ? ctx.lineTo(v.X(x), v.Y(y)) : ctx.moveTo(v.X(x), v.Y(y)))); ctx.closePath();
    ctx.fillStyle = PAPER; ctx.fill();
    ctx.save(); ctx.clip(); ctx.globalCompositeOperation = 'multiply';
    wht(ctx, v, BLUE, 15, 6, [tx - 10, Math.min(ty, ey + s * 160) - 10, ex + 60, Math.max(ty, ey + s * 160) + 10], (wx, wy) => { const d = Math.abs(wy - ty) / Math.max(1, Math.abs(ey - ty) + 150); return 6 * 0.5 * Math.sqrt(clamp(0.18 + 0.7 * d)); }, { seed: s > 0 ? 3 : 9 });
    ctx.restore();
    ctx.strokeStyle = BLUE; ctx.lineWidth = Math.max(1, Math.min(6, v.L(1.2))); ctx.stroke();
    /* 날 끝 선(갈린 면) */
    wline(ctx, v, [tx, ty, ex, ey], Math.max(1.4, Math.min(10, v.L(2))), BLUE);
    /* 손잡이 고리 */
    wcirc(ctx, v, ex + 360, ey + s * 260, 240, BLUE, Math.max(1, v.L(6)));
  };
  if (under) blade(1); else blade(-1);
}

/* ── 사이 장면 공통: 인쇄기 거리, 더미, 드럼 갈기 ── */
/* 앞 장면 끝(뒤표지가 화면을 채운 거리)에선 안 보이는 자리에 기계와 더미를 둠 */
function pressLay(e) {
  const b = baseOf(e);
  const L = e.phone ? { mx: -1800, my: -4300, mw: 3600, px: -500, py: 1500 } : { mx: -600, my: -3900, mw: 3600, px: -3400, py: -900 };
  const u = L.mw / 100, x0 = Math.min(L.px - 80, L.mx - 30 * u), x1 = L.mx + L.mw + 34 * u, y0 = L.my - 4 * u, y1 = Math.max(L.py + 1414 + 60, L.my + L.mw * 0.55 + 30 * u);
  L.cx = (x0 + x1) / 2; L.cy = (y0 + y1) / 2; L.z = Math.min((0.95 * e.W) / ((x1 - x0) * b), (0.92 * e.H) / ((y1 - y0) * b));
  return L;
}
/* 다 읽은 권 더미: 엎어 둔 책(뒤표지가 위). n권, 맨 위는 issue n */
const PILE_ROT = [-2.2, 1.6, -0.9];
function pileBook(ctx, v, issue, x, y, rot, side = 1) {
  if (!v.sees(x - 200, y - 200, x + 1200, y + 1614)) return;
  const cx = v.X(x + 500), cy = v.Y(y + 707);
  ctx.save(); if (rot) { ctx.translate(cx, cy); ctx.rotate(rot * D2R); ctx.translate(-cx, -cy); }
  /* 책 옆구리: 장 넷의 가장자리(side 0이면 겹쳐 안 보임) */
  if (side > 0) for (let k = 3; k >= 1; k--) { const o = k * 6 * side; wrect(ctx, v, x + o, y + o, 1000, 1414, PAPER); wrect(ctx, v, x + o, y + o, 1000, 1414, BLUE, 0.6); }
  drawPageAt(ctx, v, issue, 'back', x, y, 1000, 1, false);
  ctx.restore();
}
function drawPile(ctx, v, L, n) { for (let j = 0; j < n; j++) pileBook(ctx, v, j + 1, L.px - j * 26, L.py - j * 18, PILE_ROT[j]); }
/* 빼낸 드럼: 근경으로 다가오며 커지고 한쪽으로 빠짐(끝에서 본 원통) */
function drumOut(ctx, v, t, color, side, sx, sy, r0) {
  if (t <= 0 || t >= 1) return;
  const e = ease(t), R = lerp(r0, Math.max(v.W, v.H) * 0.62, e * e);
  const x = lerp(sx, side < 0 ? -0.2 * v.W : 1.2 * v.W, e), y = lerp(sy, v.top + v.H * 0.5, e) + E.fx.jitter;
  const cell = Math.max(4, R / 16);
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.fillStyle = PAPER; ctx.fill(); ctx.clip();
  ctx.globalCompositeOperation = 'multiply';
  htDots(ctx, color, 15, cell, x - R, y - R, x + R, y + R, (px, py) => { const d = Math.hypot(px - x, py - y) / R; return cell * 0.5 * Math.sqrt(clamp(0.3 + 0.7 * d * d)); });
  ctx.restore();
  ctx.strokeStyle = color; ctx.lineWidth = Math.max(1.5, R / 50); ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.stroke();
  ctx.lineWidth = Math.max(1, R / 90); ctx.beginPath(); ctx.arc(x, y, R * 0.22, 0, TAU); ctx.stroke();
  for (let k = 0; k < 12; k++) { const a = k * TAU / 12 + E.t * 0.6; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * R * 0.22, y + Math.sin(a) * R * 0.22); ctx.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R); ctx.stroke(); }
  E.anim = Math.max(E.anim, E.t + 0.05);
}
/* 배율 눈금: 1 · ×1/2 · ×1/4 · ×1/8. lvl은 0-3(옮겨 가는 중이면 사이 값), conf는 마지막 확정(핑크) */
function halfBar(ctx, v, S, lvl, conf) {
  const x0 = E.phone ? 16 : 28, len = Math.min(E.phone ? 230 : 300, v.W * 0.56), y = v.top + (S.barY || v.H * 0.22);
  ctx.save();
  ctx.fillStyle = PAPER; ctx.fillRect(x0 - 10, y - 44, len + 34, 80);
  ctx.strokeStyle = BLUE; ctx.lineWidth = 1; ctx.strokeRect(x0 - 10 + 0.5, y - 44 + 0.5, len + 33, 79);
  ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + len, y); ctx.stroke();
  ctx.font = `16px ${F_MONO}`; ctx.fillStyle = BLUE; ctx.textBaseline = 'alphabetic';
  ['1', '×1/2', '×1/4', '×1/8'].forEach((s, i) => { const x = x0 + (len * i) / 3; ctx.beginPath(); ctx.moveTo(x, y - 6); ctx.lineTo(x, y + 6); ctx.stroke(); ctx.textAlign = i === 0 ? 'left' : i === 3 ? 'right' : 'center'; ctx.fillText(s, i === 3 ? x + 10 : x, y + 26); });
  ctx.textAlign = 'left'; ctx.fillText('배율 · 접을 때마다 ×1/2', x0, y - 22);
  const mx = x0 + (len * clamp(lvl, 0, 3)) / 3;
  ctx.beginPath(); ctx.moveTo(mx, y - 3); ctx.lineTo(mx - 7, y - 15); ctx.lineTo(mx + 7, y - 15); ctx.closePath(); ctx.fill();
  if (conf > 0) { ctx.strokeStyle = PINK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0 + len, y + 4); ctx.lineTo(x0 + len, y - 8 - 14 * conf); ctx.stroke(); }
  ctx.restore();
}
/* 쪽 그림 캐시를 한 프레임에 한 장씩 미리(보일 무렵 한꺼번에 그리느라 멈칫하지 않게) */
function warmPages(issue) {
  for (const key of PAGE_ORDER) { const c = PIMG.get(issue + '|' + key + '|400'); if (!c || c.uv !== E.uv) { pageImage(issue, key, 400); return true; } }
  return false;
}
function warmAll() { for (let i = 1; i <= 3; i++) if (warmPages(i)) return; }
/* 주걱(뼈 접지칼): 화면 좌표로 접힌선을 따라 미끄러지며 누름 */
function spatula(ctx, v, x, y, press) {
  const len = Math.max(v.W, v.H) * 0.9, wd = Math.max(26, Math.min(v.W, v.H) * 0.1), a = -24 * D2R, ca = Math.cos(a), sa = Math.sin(a);
  const tip = [x, y - wd * 0.45 * (1 - press)];
  const P = [[0, 0], [len, 0], [len, -wd], [wd * 0.6, -wd]].map(([u, w]) => [tip[0] + u * ca - w * sa, tip[1] + u * sa + w * ca]);
  ctx.save(); ctx.beginPath(); P.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py))); ctx.quadraticCurveTo(tip[0] - wd * 0.3, tip[1] - wd * 0.4, tip[0], tip[1]); ctx.closePath();
  ctx.fillStyle = PAPER; ctx.fill(); ctx.clip(); ctx.globalCompositeOperation = 'multiply';
  htDots(ctx, BLUE, 15, Math.max(4, wd / 7), Math.min(...P.map(q => q[0])) - 10, Math.min(...P.map(q => q[1])) - 10, Math.max(...P.map(q => q[0])) + 10, Math.max(...P.map(q => q[1])) + 10, (px, py) => { const d = ((px - tip[0]) * -sa + (py - tip[1]) * ca) / -wd; return Math.max(4, wd / 7) * 0.5 * Math.sqrt(clamp(0.1 + 0.8 * Math.abs(d - 0.5) * 2)); });
  ctx.restore();
  ctx.strokeStyle = BLUE; ctx.lineWidth = 1.5; ctx.beginPath(); P.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py))); ctx.quadraticCurveTo(tip[0] - wd * 0.3, tip[1] - wd * 0.4, tip[0], tip[1]); ctx.closePath(); ctx.stroke();
}

/* ════════ 사이 — 접지 하나 「여덟 쪽은 한 장이었다」 ════════ */
SC((() => {
  const ISS = 2, CX = 0, CY = -707, GX = CX - 1500;
  const fA = (cp, a, b) => { const u = inv(a, b, cp); return 1 - Math.abs(2 * u - 1); };
  function sheetSt(cp) {
    const s = { issue: ISS, cx: CX, cy: CY, coverP: 0, crease: [cp > 0.53 ? 1 + 0.6 * inv(0.745, 0.765, cp) : 0, cp > 0.65 ? 1 : 0, cp > 0.59 ? 1 : 0, cp > 0.65 ? 1 : 0], mode: 'flat' };
    if (cp >= 0.5 && cp < 0.56) { s.mode = 'fold'; s.axis = 'h'; s.a = fA(cp, 0.5, 0.56); }
    else if (cp >= 0.56 && cp < 0.62) { s.mode = 'fold'; s.axis = 'v'; s.a = fA(cp, 0.56, 0.62); }
    else if (cp >= 0.62 && cp < 0.68) { s.mode = 'fold'; s.axis = 'q'; s.a = fA(cp, 0.62, 0.68); }
    const cut = ease(inv(0.8, 0.83, cp)); if (cut > 0) s.slit = [-1000 * cut, 1000 * cut];
    if (cp >= 0.83 && cp < 0.86) { s.mode = 'len'; s.a = ease(inv(0.83, 0.86, cp)); }
    else if (cp >= 0.86 && cp < 0.88) { s.mode = 'stand'; s.a = ease(inv(0.86, 0.88, cp)); }
    else if (cp >= 0.88 && cp < 0.965) { s.mode = 'top'; s.push = ease(inv(0.88, 0.925, cp)); s.close = inv(0.925, 0.965, cp); }
    else if (cp >= 0.965) { s.mode = 'up'; s.a = 1 - ease(inv(0.965, 0.99, cp)); }
    return s;
  }
  /* 창간호가 펼침면 자리에서 더미로 */
  function bookPos(cp, L) { const t = ease(inv(0.02, 0.16, cp)); return [lerp(-1000, L.px, t), lerp(-707, L.py, t), PILE_ROT[0] * t, t]; }
  const lvlAt = cp => ss(inv(0.5, 0.53, cp)) + ss(inv(0.56, 0.59, cp)) + ss(inv(0.62, 0.65, cp));
  return {
    id: 'gap1', ...IG, no: '사이', title: '접지 하나', sub: '여덟 쪽은 한 장이었다', kind: 'pin', len: [290, 220], noSpread: true,
    th: [[0.755, 5], [0.965, 4]],
    gnum: { text: '1/8', unit: '배', kind: '센', cap: `창간호 ${CN(String(PAGE_ORDER.length))}쪽 · 넘긴 장 ${CN(String(LEAVES.length))} · 접을 때마다 ×1/2 · ½×½×½`, at: 'r', ink: p => inv(0.5, 0.68, p), show: p => (p > 0.5 && p < 0.7) || p > 0.93 },
    stills: [0, 0.25, 0.5, 0.75, 1],
    stillCap: p => ({ 0: '창간호 뒤표지', 0.25: '핑크 드럼을 빼냄', 0.5: '2호 여덟 쪽이 놓인 A4 한 장', 0.75: '접힌선을 누르는 주걱', 1: '접혀 나온 2호 앞표지' }[p] || ''),
    cams: e => {
      const b = baseOf(e), L = pressLay(e), c0 = camAt(E.byId['c1-back'].sc.cams(e), 1);
      const zA = zSheet(e), zG = (0.5 * e.H) / (40 * b), zT = zStrip(e);
      return [[0, c0.x, c0.y, c0.z], [0.16, L.cx, L.cy, L.z], [0.3399, L.cx, L.cy, L.z], [0.34, CX, CY, zA], [0.68, CX, CY, zA], [0.73, GX, CY, zG], [0.775, GX + 30, CY, zG], [0.8, CX, CY, zA], [0.83, CX, CY, zA], [0.86, CX, CY + 707, zT], [0.88, CX, CY, zT], [0.94, CX + 300, CY, zT], [0.965, CX + 500, CY, zT], [0.99, 500, 0, zOne(e)], [1, 500, 0, zOne(e)]];
    },
    measure(S) { const h = S.fr.querySelector('.pghead'); S.barY = h ? h.getBoundingClientRect().bottom - S.fr.getBoundingClientRect().top + 58 : E.H * 0.2; },
    draw(L, ctx, v, cp, S) {
      const P = pressLay(E);
      if (L === 'mid') {
        if (cp < 0.34) {
          machineSide(ctx, v, P.mx, P.my, P.mw, { feed: 60, out: 24, drum: cp * 300, drumColor: PINK, display: cp < 0.12 ? '창간호 끝' : '드럼 교체' });
          if (cp >= 0.12) { const u = P.mw / 100; wcirc(ctx, v, P.mx + 50 * u, P.my + 26 * u, 13 * u, BLUE, 1, [6, 5]); }
          const [bx, by, br, bt] = bookPos(cp, P);
          if (cp < 0.005) drawPage(ctx, v, 1, 'back', 1); else pileBook(ctx, v, 1, bx, by, br, bt);
          if (v.z < 0.6) wtext(ctx, v, '다 읽은 권', P.px + 500, P.py - 60, 90, F_MONO, BLUE, 'center');
          return;
        }
        drawSheetSt(ctx, v, sheetSt(cp));
        return;
      }
      /* 근경: 빼낸 핑크 드럼, 색면, 주걱, 배율 눈금 */
      if (cp > 0.1 && cp < 0.22) { const u = P.mw / 100; drumOut(ctx, v, inv(0.12, 0.22, cp), PINK, -1, v.X(P.mx + 50 * u), v.Y(P.my + 26 * u), v.L(13 * u)); }
      drumSweep(ctx, v, inv(0.18, 0.5, cp), 'right', PINK);
      if (cp > 0.725 && cp < 0.79) { const t = inv(0.73, 0.785, cp); spatula(ctx, v, lerp(-0.15 * v.W, 1.15 * v.W, t), v.Y(CY), clamp(1 - Math.abs(t - 0.5) * 3)); }
      if (cp > 0.5 && !E.pimg) halfBar(ctx, v, S, lvlAt(cp), confirm(S, 1, cp));
    },
    dom(cp, S) { if (cp < 0.5) warmPages(ISS); },
    alt: cp => cp < 0.12 ? '창간호 뒤표지에서 물러나 인쇄기 옆 더미로. 다 읽은 첫 권이 엎어져 눕는다' : cp < 0.34 ? '핑크 드럼을 빼내자 화면이 한쪽부터 통째로 핑크로 덮인다' : cp < 0.5 ? '색면이 걷히며 가로로 놓인 A4 한 장. 2호 여덟 쪽이 4×2로, 윗줄은 거꾸로' : cp < 0.7 ? '긴 변끼리 반, 짧은 변끼리 두 번 접었다 펴서 여덟 칸 자국을 낸다' : cp < 0.8 ? '주걱이 접힌선을 누르고 지나간다. 눌린 선의 종이 결이 화면을 가로지른다' : cp < 0.93 ? '가운데 두 칸에 칼집을 내고 길게 반 접어 세운 뒤 양 끝을 민다. 위에서 보면 마름모가 십자가 된다' : '네 장이 포개져 2호 앞표지가 화면을 채운다'
  };
})());

/* ════════ 사이 — 접지 둘 「칼집 한 군데」 ════════ */
SC((() => {
  const ISS = 3, CX = 0, CY = -707;
  /* 칼집 진행: 망점 배율에선 거의 멈춤(날이 섬유를 끊는 자리를 보이려고) */
  const cutAt = cp => (cp < 0.46 ? 0.6 * ease(inv(0.36, 0.46, cp)) : cp < 0.54 ? 0.6 + 0.012 * inv(0.46, 0.54, cp) : 0.612 + 0.388 * ease(inv(0.54, 0.58, cp)));
  const tipX = cp => CX - 1000 * cutAt(cp);
  function sheetSt(cp) {
    const s = { issue: ISS, cx: CX, cy: CY, coverP: 0, crease: [0, 0, 1, 0], mode: 'half', cut: cutAt(cp) };
    if (cp >= 0.58) { s.slit = [-1000, 1000]; s.mode = 'flat'; }
    if (cp >= 0.58 && cp < 0.64) { s.mode = 'fold'; s.axis = 'v'; s.a = 1 - ease(inv(0.58, 0.64, cp)); }
    else if (cp >= 0.64 && cp < 0.69) { s.mode = 'len'; s.a = ease(inv(0.64, 0.69, cp)); }
    else if (cp >= 0.69 && cp < 0.72) { s.mode = 'stand'; s.a = ease(inv(0.69, 0.72, cp)); }
    else if (cp >= 0.72 && cp < 0.89) { s.mode = 'top'; s.push = ease(inv(0.72, 0.8, cp)); s.close = inv(0.82, 0.89, cp); }
    else if (cp >= 0.89) { s.mode = 'up'; s.a = 1 - ease(inv(0.89, 0.965, cp)); }
    return s;
  }
  function bookPos(cp, L) { const t = ease(inv(0.02, 0.16, cp)); return [lerp(-1000, L.px - 26, t), lerp(-707, L.py - 18, t), PILE_ROT[1] * t, t]; }
  return {
    id: 'gap2', ...IG, no: '사이', title: '접지 둘', sub: '칼집 한 군데', kind: 'pin', len: [290, 220], noSpread: true,
    th: [[0.5, 5], [0.965, 4]],
    gnum: { text: '1/8', unit: '배', kind: '센', cap: `2호 ${CN(String(PAGE_ORDER.length))}쪽 · 칼집 ${CN('1')} · 접을 때마다 ×1/2`, at: 'r', ink: p => inv(0.58, 0.8, p), show: p => (p > 0.6 && p < 0.7) || p > 0.9 },
    stills: [0, 0.25, 0.5, 0.75, 1],
    stillCap: p => ({ 0: '2호 뒤표지', 0.25: '블루 드럼을 빼냄', 0.5: '가위날과 잘리는 종이 단면', 0.75: '양 끝을 밀어 벌어진 마름모', 1: '접혀 나온 3호 앞표지' }[p] || ''),
    cams: e => {
      const b = baseOf(e), L = pressLay(e), c0 = camAt(E.byId['c2-back'].sc.cams(e), 1);
      const zA = zSheet(e), zH = Math.min((0.92 * e.W) / (2000 * b), (0.92 * e.H) / (SHH * b)), zG = (0.5 * e.H) / (36 * b), zD = (0.9 * Math.min(e.W, e.H)) / (9 * b), zT = zStrip(e);
      return [[0, c0.x, c0.y, c0.z], [0.16, L.cx, L.cy, L.z], [0.3299, L.cx, L.cy, L.z], [0.33, CX - 1000, CY, zH], [0.44, tipX(0.46) + 6, CY, zG], [0.5, tipX(0.5) + 2.5, CY, zD], [0.56, tipX(0.54) + 6, CY, zG], [0.6, CX - 1000, CY, zH], [0.64, CX, CY, zA], [0.69, CX, CY + 707, zT], [0.72, CX, CY, zT], [0.82, CX, CY, zT], [0.89, CX + 500, CY, zT], [0.965, 500, 0, zOne(e)], [1, 500, 0, zOne(e)]];
    },
    measure(S) { const h = S.fr.querySelector('.pghead'); S.barY = h ? h.getBoundingClientRect().bottom - S.fr.getBoundingClientRect().top + 58 : E.H * 0.2; },
    draw(L, ctx, v, cp, S) {
      const P = pressLay(E);
      if (L === 'mid') {
        if (cp < 0.33) {
          machineSide(ctx, v, P.mx, P.my, P.mw, { feed: 60, out: 48, drum: cp * 300, drumColor: BLUE, display: cp < 0.12 ? '2호 끝' : '드럼 교체' });
          if (cp >= 0.12) { const u = P.mw / 100; wcirc(ctx, v, P.mx + 50 * u, P.my + 26 * u, 13 * u, BLUE, 1, [6, 5]); }
          pileBook(ctx, v, 1, P.px, P.py, PILE_ROT[0]);
          const [bx, by, br, bt] = bookPos(cp, P);
          if (cp < 0.005) drawPage(ctx, v, 2, 'back', 1); else pileBook(ctx, v, 2, bx, by, br, bt);
          if (v.z < 0.6) wtext(ctx, v, '다 읽은 권', P.px + 500, P.py - 90, 90, F_MONO, BLUE, 'center');
          return;
        }
        const s = sheetSt(cp);
        drawSheetSt(ctx, v, s);
        /* 가위: 칼집을 내는 동안 끝에 */
        if (cp < 0.61) { const tx = cp < 0.58 ? tipX(cp) : lerp(tipX(0.58), CX + 2600, ease(inv(0.58, 0.61, cp))), open = 0.5 + 0.5 * Math.sin(cp * 90); ctx.save(); ctx.beginPath(); ctx.rect(0, v.top, v.W, v.H); ctx.clip(); blades(ctx, v, tx, CY, open, false); ctx.restore(); }
        return;
      }
      if (cp > 0.1 && cp < 0.22) { const u = P.mw / 100; drumOut(ctx, v, inv(0.12, 0.22, cp), BLUE, 1, v.X(P.mx + 50 * u), v.Y(P.my + 26 * u), v.L(13 * u)); }
      drumSweep(ctx, v, inv(0.16, 0.5, cp), 'left', BLUE);
      if (cp > 0.58 && !E.pimg) halfBar(ctx, v, S, 3, confirm(S, 1, cp));
    },
    dom(cp, S) { if (cp < 0.33) warmPages(ISS); },
    alt: cp => cp < 0.12 ? '2호도 덮여 더미에 두 권' : cp < 0.33 ? '블루 드럼이 빠져나가며 반대쪽부터 화면을 통째로 블루로 덮는다' : cp < 0.6 ? '짧은 변끼리 반 접힌 3호 A4. 가운데 두 칸 폭을 자르는 가위날과 섬유가 끊긴 단면이 화면 가득' : cp < 0.72 ? '펼쳐서 길게 반 접어 세운다. 칼집이 위쪽 접힌선에 있다' : cp < 0.89 ? '양 끝을 밀자 가운데가 마름모로 벌어지고 십자가 된 뒤 네 장이 포개진다' : '눌러 접으니 3호 앞표지'
  };
})());

/* 세 권이 도로 펴진 판 j(0 = 3호, 1 = 2호, 2 = 창간호)의 가운데와 그 더미를 담는 카메라(접지 펼침의 p=0) */
const G3C = j => [-2000 + 60 * j, -707 + 60 * j];
const stackCam = e => { const b = baseOf(e), z = Math.min((0.86 * e.W) / (4120 * b), (0.86 * e.H) / (2948 * b)); return [-1940, -647, z]; };
function stackSheets(ctx, v) { for (let j = 0; j < 3; j++) { const [cx, cy] = G3C(j); paperRect(ctx, v, cx - 2000, cy - 1414, SHW, SHH, 0.9); } }

/* ════════ 사이 — 세 권 「쌓였다가 도로 펴진다」 ════════ */
SC((() => {
  const GG = 0.8; /* 더미 옆구리 한 장 두께(세계) */
  /* 더미 옆구리의 줄: 권마다 넷, 권 사이 핑크 하나. 위에서부터 3호, 2호, 창간호 */
  const ROWS = (() => { const r = []; let y = 0; for (let j = 0; j < 3; j++) { for (let k = 0; k < 4; k++) { y += GG; r.push({ y, j, pink: false }); } if (j < 2) { y += GG; r.push({ y, j, pink: true }); } } return r; })();
  const BOT = ROWS[ROWS.length - 1].y;
  /* 권 j의 일정: [아래로 빠짐, 위로 올라옴, 뒤집음, 아랫줄 펼침, 윗줄 세움] 끝 p */
  const TL = [[0.52, 0.52, 0.56, 0.62, 0.66], [0.69, 0.72, 0.745, 0.775, 0.8], [0.825, 0.85, 0.87, 0.9, 0.925]];
  const T0 = [0.5, 0.66, 0.8];
  const issueOf = j => 3 - j;
  function band(ctx, v, cp, gone, S) {
    /* 남은 권의 옆구리 줄. f: 처음엔 한 줄로 겹쳐 있다가 벌어짐 */
    const f = ease(inv(0, 0.1, cp)), y0 = 707;
    if (!v.sees(-1020, y0 - 4, 20, y0 + BOT + 6)) return;
    const k = v.k, rows = ROWS.filter(r => r.j >= gone);
    if (!rows.length) return;
    const shift = rows[0].y - GG;
    if (k > 20) {
      /* 가까이: 장마다 거친 단면과 섬유 */
      rows.forEach((r, i) => {
        const y = y0 + (r.y - shift) * f;
        if (r.pink) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; roughBar(ctx, v, -1000, y - GG * 0.16, 0, y + GG * 0.16, Math.max(0.6, GG * 0.3), PINK, 50 + i); ctx.restore(); return; }
        const yt = y - GG * 0.42, yb = y + GG * 0.32;
        wrect(ctx, v, -1000, yt, 1000, yb - yt, PAPER);
        if (v.sees(-1000, yt, 0, yb)) fibers(ctx, v, [-1000, yt, 0, yb], 1.3, 0.96);
        roughBar(ctx, v, -1000, yt - 0.02, 0, yt + 0.02, 0.05, BLUE, 7 + i);
        roughBar(ctx, v, -1000, yb - 0.02, 0, yb + 0.02, 0.05, BLUE, 17 + i);
      });
      /* 확정: 열두 줄을 묶는 핑크 꺾쇠(스프링) */
      if (cp >= 0.5 && !gone) {
        const s = E.pimg ? 1 : confirm(S, 0, cp), bx = v.wx(Math.min(64, v.W * 0.08)), ya = y0 + GG * 0.5, yb = y0 + BOT + GG * 0.2, ym = (ya + yb) / 2, h = (yb - ya) / 2 * s;
        ctx.save(); ctx.globalCompositeOperation = 'multiply';
        wline(ctx, v, [bx + 0.3, ym - h, bx, ym - h, bx, ym + h, bx + 0.3, ym + h], Math.max(2, v.L(0.08)), PINK);
        ctx.restore();
      }
      return;
    }
    rows.forEach(r => { const y = y0 + (r.y - shift) * f; wline(ctx, v, [-1000, y, 0, y], r.pink ? 1 : 0.6, r.pink ? PINK : BLUE); });
  }
  /* 권 하나: 책 → 뒤집기(뒤표지 → 빈 면) → 아랫줄 셋이 왼쪽으로 펼쳐짐 → 윗줄이 뒤에서 올라옴 */
  function unfold(ctx, v, cp, j) {
    const [tDown, tUp, tFlip, tAcc, tTop] = TL[j], t0 = T0[j], iss = issueOf(j), [scx, scy] = G3C(j);
    const bx = scx + 1000, by = scy; /* 책(앞표지 칸) 자리 = 마지막 판의 오른쪽 아래 칸 */
    if (cp < t0) return;
    /* 빠져나오기: 더미 자리(−1000, −707)에서 아래로, 다시 위로 */
    let x = -1000, y = -707;
    if (j > 0) {
      const lowY = 707 + 60 * j + 40, d = ease(inv(t0, tDown, cp)), u = ease(inv(tDown, tUp, cp));
      x = lerp(-1000, bx, u); y = cp < tDown ? lerp(-707, lowY, d) : lerp(lowY, by, u);
    } else { x = bx; y = by; }
    const fl = inv(tUp, tFlip, cp), acc = inv(tFlip, tAcc, cp), top = inv(tAcc, tTop, cp);
    if (fl < 1) {
      const c = Math.cos(fl * Math.PI), cx = v.X(x + 500);
      ctx.save(); ctx.translate(cx, 0); ctx.scale(Math.max(0.002, Math.abs(c)), 1); ctx.translate(-cx, 0);
      if (c > 0) pileBook(ctx, v, iss, x, y, 0); else paperRect(ctx, v, x, y, 1000, 1414);
      ctx.restore();
      return;
    }
    /* 아랫줄: 앞표지 칸(제자리) 뒤에서 세 칸이 차례로 왼쪽으로 */
    for (let c = 2; c >= 0; c--) {
      const t = ease(inv((2 - c) * 0.22, (2 - c) * 0.22 + 0.56, acc)), cxw = lerp(bx, scx - 2000 + c * 1000, t);
      paperRect(ctx, v, cxw, by, 1000, 1414, 0.6);
    }
    paperRect(ctx, v, bx, by, 1000, 1414, 0.6);
    /* 윗줄: 가로 접힌선(y = scy)을 축으로 뒤에서 일어섬 */
    if (top > 0) {
      const s = Math.sin(ease(top) * Math.PI / 2), sy = v.Y(scy);
      ctx.save(); ctx.translate(0, sy); ctx.scale(1, Math.max(0.002, s)); ctx.translate(0, -sy);
      paperRect(ctx, v, scx - 2000, scy - 1414, SHW, 1414, 0.6);
      ctx.restore();
    }
    if (top >= 1) { wrect(ctx, v, scx - 2000, scy - 1414, SHW, SHH, BLUE, 0.9); }
  }
  /* 다 펴진 판 j(빈 면) */
  function flatSheet(ctx, v, j) { const [cx, cy] = G3C(j); paperRect(ctx, v, cx - 2000, cy - 1414, SHW, SHH, 0.9); }
  return {
    id: 'gap3', ...IG, no: '사이', title: '세 권', sub: '쌓였다가 도로 펴진다', kind: 'pin', len: [230, 175], noSpread: true,
    th: [[0.5, 5]],
    gnum: { text: '12', unit: '장', kind: '센', cap: `넘긴 장 · 권 ${CN('3')} · 더미 두께 = 선 12줄(한 줄 = 한 장)`, at: 'r', ink: p => inv(0.1, 0.5, p), show: p => p > 0.3 && p < 0.55 },
    stills: [0, 0.25, 0.5, 0.75, 1],
    stillCap: p => ({ 0: '3호 뒤표지가 더미 맨 위에', 0.25: '더미 옆구리', 0.5: '세 권의 등, 열두 줄', 0.75: '도로 펴지는 2호', 1: '포개진 A4 석 장' }[p] || ''),
    cams: e => {
      const b = baseOf(e), zA = zSheet(e), zG = (0.5 * e.H) / (40 * b), zD = (0.9 * e.H) / ((BOT + 2 * GG) * b), [sx, sy, sz] = stackCam(e), zO = zOne(e);
      const ph = e.phone;
      return [[0, -500, 0, zO], [0.1, -500, 0, zO], [0.25, -500, 707 + BOT * 0.45, zG], [0.5, -500, 707 + BOT / 2, zD], [0.56, -500, 0, zO], [0.66, -2000, -707, zA], [0.69, ph ? -2000 : -1500, ph ? -400 : -260, zA * (ph ? 1 : 0.86)], [0.72, -1940, -647, zA], [0.8, -1940, -647, zA], [0.825, ph ? -1940 : -1450, ph ? -340 : -160, zA * (ph ? 1 : 0.86)], [0.85, -1880, -587, zA], [0.925, -1880, -587, zA], [1, sx, sy, sz]];
    },
    draw(L, ctx, v, cp, S) {
      if (L !== 'mid') return;
      const started = T0.filter(t => cp >= t).length, f = ease(inv(0, 0.1, cp));
      /* 1. 더미: 아직 안 뜬 권 가운데 맨 위만(나머지는 바로 밑에 가지런히) */
      if (started < 3) { if (started === 0 && cp < 0.002) drawPage(ctx, v, 3, 'back', 1); else pileBook(ctx, v, issueOf(started), -1000, -707, 0, started ? 1 : f); }
      band(ctx, v, cp, started, S);
      /* 2. 판 밑에서 빠져나오는 권(다 펴진 판보다 아래) */
      for (let j = 1; j < 3; j++) if (cp >= T0[j] && cp < TL[j][0]) { const d = ease(inv(T0[j], TL[j][0], cp)); pileBook(ctx, v, issueOf(j), -1000, lerp(-707, 707 + 60 * j + 40, d), 0); }
      /* 3. 다 펴진 판: 먼저 편 것이 아래 */
      for (let j = 0; j < 3; j++) if (cp >= TL[j][4]) flatSheet(ctx, v, j);
      /* 4. 펴지는 중인 권 */
      for (let j = 0; j < 3; j++) if (cp >= T0[j] && (j === 0 || cp >= TL[j][0]) && cp < TL[j][4]) unfold(ctx, v, cp, j);
    },
    dom() { warmAll(); },
    alt: cp => cp < 0.1 ? '3호가 덮여 더미에 세 권' : cp < 0.3 ? '더미 옆구리로 다가간다' : cp < 0.55 ? '세 권의 등. 가장자리 열두 줄과 핑크 틈 두 줄이 가로줄로 화면을 채우고 단면의 섬유가 보인다' : cp < 0.93 ? '맨 위 권부터 뒤집혀 도로 펼쳐지며 A4 한 장이 화면을 덮는다. 한 권씩 차례로' : '살짝 어긋나게 포개진 빈 A4 석 장'
  };
})());
