// 장면들이 함께 쓰는 것: 인화지의 자리, 액면, 집게, 서체 마스크, 공정 시계
function paperState(G) {
  const B = BY; if (G < B.expose.g0) return null;
  let pos = Lw.DS;
  const mv = (id, a, b, P, Q) => { const p = G - B[id].g0; if (p > a) { const t = sm(seg(p, a, b)); pos = [lerp(P[0], Q[0], t), lerp(P[1], Q[1], t)]; } };
  mv('t1', 0.08, 0.5, Lw.DS, Lw.DEV); mv('t2', 0.3, 0.7, Lw.DEV, Lw.STOP); mv('fix', 0, 0.2, Lw.STOP, Lw.FIX);
  mv('t3', 0.2, 0.6, Lw.FIX, Lw.WASH); mv('wash', 1, 2, Lw.WASH, Lw.DRY); mv('dry', 1.3, 2, Lw.DRY, Lw.DS);
  const pdv = G - B.dev.g0, pdry = G - B.dry.g0, psp = G - B.spot.g0, po = G - B.out.g0;
  const st = { x: pos[0], y: pos[1], pd: pdv <= 0 ? 0 : seg(pdv, 0.12, 0.7), hide: pdry > 0.21 && pdry < 1.3, o: null, tilt: 0 };
  if (psp > 0.84) st.tilt = 12 * sm(seg(psp, 0.84, 1)) * (1 - sm(seg(psp, 1, 1.5)));
  if (psp > 1) {   // 반출: 한 장을 층층이 다시 올린다. 넘어가는 동안에는 같은 길을 거꾸로 걷는다.
    if (po < 0) { const h = psp - 1; st.o = { st: { sent: 1 - sm(seg(h, 0, 0.6)), late: 1 - seg(h, 0, 0.2) } }; st.pd = 1 - sm(seg(h, 0.6, 1)); }
    else { st.pd = seg(po, 0.1, 0.24); st.o = { st: { sent: seg(po, 0.24, 0.4), late: seg(po, 0.52, 0.62) } }; }
  }
  return st;
}
function roomPaper(V, F) {
  if (V.G > BY.t2.g0) benchExtras(V, F);
  const po = V.G - BY.out.g0; if (po >= 0) { outSheet(V, clamp(po)); return; }
  const st = paperState(V.G); if (!st || st.hide) return;
  const c = V.ctx, fx = F.lt.split && F.lt.split.r === 2 ? F.lt.split.x : null, gs = V.G - BY.t1.g0, k = V.G > BY.spot.g0 + 1 ? st.pd : 1;
  if (st.tilt) { const cy = Y(V, st.y); c.save(); c.translate(0, cy); c.scale(1, Math.cos(st.tilt * Math.PI / 180)); c.translate(0, -cy); }
  drawPaper(V, st.x, st.y, st.pd, fx, st.o);
  if (gs > 0) drawStrip(V, st.x, st.y, seg(gs, 0.08, 0.48) * k, stripFill(V.G - BY.dev.g0) * k);   // 1초 띠는 인화지의 일부로 끝까지 남는다
  if (V.G > BY.fix.g0) fixMarks(V, st);
  if (st.tilt) c.restore();
}
// 액면: 세계에 붙은 잔물결. fr(c) 가 있으면 그 길 안쪽만 잠긴 쪽이다.
function liquid(V, r, fr, ph, amp) {
  const c = V.ctx, x0 = Math.max(0, X(V, r[0])), y0 = Math.max(0, Y(V, r[1])), x1 = Math.min(V.W, X(V, r[0] + r[2])), y1 = Math.min(V.H, Y(V, r[1] + r[3]));
  if (x1 <= x0 || y1 <= y0) return;
  c.save(); c.beginPath(); c.rect(x0, y0, x1 - x0, y1 - y0); c.clip();
  if (fr) { c.beginPath(); fr(c); c.clip(); }
  const g = Math.pow(2, Math.round(Math.log2(30 / V.k))), wx0 = V.cx + (x0 - V.ox) / V.k, wy0 = V.cy + (y0 - V.oy) / V.k, wx1 = V.cx + (x1 - V.ox) / V.k, wy1 = V.cy + (y1 - V.oy) / V.k;
  c.beginPath();
  for (let y = Math.floor(wy0 / g) * g; y < wy1; y += g) { const odd = Math.round(y / g) & 1;
    for (let x = Math.floor(wx0 / (2 * g)) * 2 * g + odd * g; x < wx1; x += 2 * g) { const o = Math.sin(x * 0.7 / g + y * 1.3 / g + ph * 6.283) * (amp == null ? 0.12 : amp) * g; ln(V, x + o, y, x + o + g * 0.5, y + Math.cos(ph * 6.283 + x / g) * g * 0.05); } }
  c.strokeStyle = PAL.s; c.globalAlpha = V.C.m === 1 ? 0.3 : 0.45; c.lineWidth = 1; c.stroke(); c.globalAlpha = 1;
  c.restore();
}
function tongs(V, x, y, bite) {   // 근경의 집게: (x, y) 귀퉁이를 문다
  const c = V.ctx, g = 2.2 * (1 - clamp(bite));
  c.beginPath(); ln(V, x - 1 - g, y + 3, x + 26, y - 30); ln(V, x + 3 + g, y + 1, x + 30, y - 27); ln(V, x + 26, y - 30, x + 31, y - 33); ln(V, x + 30, y - 27, x + 31, y - 33);
  stroke(V, V.C.ln, 0.9, Math.max(1.5, V.k * 0.5));
}
// 서체에서 뜬 낱칸 마스크 (접사에서 입자로 다시 그릴 글자)
function maskText(str, font, h) {
  const oc = document.createElement('canvas'), c = oc.getContext('2d', { willReadFrequently: true }); c.font = font.replace('%', h * 0.86);
  const w = Math.max(4, Math.ceil(c.measureText(str).width) + 2); oc.width = w; oc.height = h;
  c.font = font.replace('%', h * 0.86); c.fillStyle = '#fff'; c.textBaseline = 'alphabetic'; c.fillText(str, 1, h * 0.8);
  const d = c.getImageData(0, 0, w, h).data, m = new Uint8Array(w * h); for (let i = 0; i < w * h; i++) m[i] = d[i * 4 + 3] > 110 ? 1 : 0;
  return { w, h, m };
}
// 마스크를 세계에 붙여 그린다: 칸이 작으면 점, 크면 입자 뭉치. dens = 켜진 칸의 비율(문턱 지도 순서)
function drawMask(V, M, x, y, cellW, dens, col, seed) {
  const c = V.ctx, cp = cellW * V.k, sx = X(V, x), sy = Y(V, y);
  const i0 = Math.max(0, Math.floor(-sx / cp)), i1 = Math.min(M.w, Math.ceil((V.W - sx) / cp)), j0 = Math.max(0, Math.floor(-sy / cp)), j1 = Math.min(M.h, Math.ceil((V.H - sy) / cp));
  if (i1 <= i0 || j1 <= j0) return; c.beginPath(); const s = seed || 0;
  for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) { if (!M.m[j * M.w + i] || TT[((j + s) & 127) * 128 + ((i + s * 3) & 127)] >= dens) continue;
    if (cp < 15) c.rect(sx + i * cp + cp * 0.1, sy + j * cp + cp * 0.1, cp * 0.8, cp * 0.8); else grains(c, sx + i * cp, sy + j * cp, cp, i + s * 17, j + s * 5, 1); }
  c.fillStyle = col; c.fill();
}
function wrapTxt(V, str, x, y, maxW, size, lh, maxLines, o) {   // 세계 단위로 줄바꿈하는 글
  const px = size * V.k; if (px < ((o && o.min) || 5.5)) return 0;
  const c = V.ctx; c.font = ((o && o.w) || 400) + ' ' + px.toFixed(1) + 'px ' + (o && o.mono ? MONO : SERIF);
  const words = str.split(' '), lines = []; let line = '';
  for (const w of words) { const t = line ? line + ' ' + w : w; if (c.measureText(t).width > maxW * V.k && line) { lines.push(line); line = w; } else line = t; }
  lines.push(line);
  lines.slice(0, maxLines).forEach((l, i) => txt(V, l + (i === maxLines - 1 && lines.length > maxLines ? ' …' : ''), x, y + i * lh, size, o));
  return Math.min(lines.length, maxLines);
}
// 공정 시계: 행의 시각 사이를 진행도로 잇는다. 기기의 시계는 읽지 않는다.
const ROWT = DATA.rows.map((r) => { const m = /^(-?)(\d+):(\d+)$/.exec(r.t); return m ? (m[1] ? -1 : 1) * (+m[2] * 60 + +m[3]) : null; });
function clockAt(G) {
  const lc = locate(G), i = lc.a.i, t0 = ROWT[i] != null ? ROWT[i] : 570, t1 = ROWT[i + 1] != null ? ROWT[i + 1] : 570;
  return Math.round(lerp(t0, t1, lc.b ? 1 : lc.p));
}
const fmtClock = (s) => 'T' + (s < 0 ? '-' : '+') + pad2(Math.floor(Math.abs(s) / 60)) + 'm' + pad2(Math.abs(s) % 60) + 's';
const clockText = (s) => (s < 0 ? '-' : '') + pad2(Math.floor(Math.abs(s) / 60)) + ':' + pad2(Math.abs(s) % 60);
function trackClock(G) { const t = clockAt(G); if (ST.clockMin == null || t < ST.clockMin) ST.clockMin = t; if (ST.clockMax == null || t > ST.clockMax) ST.clockMax = t; }
// 화면 좌표의 사각형(세계 → 화면)
const scr = (V, r) => [X(V, r[0]), Y(V, r[1]), r[2] * V.k, r[3] * V.k];
