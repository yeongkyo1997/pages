// 장면: 08:30 건조. 줄에 걸린 다섯 장은 DOM(토막 14개의 rotateX 누적)이고, 접사와 정지 그림에서는 캔버스가 같은 굽이를 다시 그린다.
const DRW = 200, DRH = 250, DRN = 14, DRT = 220, DRNAME = ['밀착 인화', '시험 띠', '본 인화', '대조 띠 · 암기', '대조 띠 · 시트'];
const DRC = (() => { const q = DATA.defects.findIndex((d) => d.col); return q < 0 ? 4 : q; })();   // 23번과 겹치는 결함이 적힌 장
const DR = { u: [0, 0, 0, 0, 0], v: [0, 0, 0, 0, 0], tg: [0, 0, 0, 0, 0], held: -1, armed: -1, kr: 0, py: 0, u0: 0, cv: [], mc: [], key: '' };
const dryX = (i) => Lw.DRY[0] + (i - 2) * Lw.SP, dryTop = () => Lw.LINE + 5;
const dryThN = (pd) => (RM ? 0 : DRT * clamp((pd - 0.2) / 0.8));     // 이웃 넉 장: 마르면 말린 채 남는다
const dryTh = (pd) => dryThN(pd) * (1 - sm(seg(pd, 1, 1.3)));        // 본 인화: 유리판 아래로 가기 전에 다시 펴진다
const dryMo = (pd, u) => (RM ? 1 : Math.max(0.3 + 0.7 * u * u, pd > 1 ? 0 : 0.85 * (1 - sm(seg(pd, 0.2, 0.32)))));   // 젖었을 때와 다 폈을 때 뒷면이 비친다
const dryDom = (V) => { const pd = V.G - BY.dry.g0; return !STILL && !RM && pd >= 0 && pd <= 1 && V.z <= 9.2; };
function dryCorner(pd, z) { const th = Math.max(0.02, dryTh(pd) * Math.PI / 180), t = 0.35 * sm(seg(z, 9.2, 26)), r = PHU / th; return [dryX(2) + PWU / 2 + t * r * (1 - Math.cos(th)), dryTop() + r * Math.sin(th)]; }
function dryFronts() {   // 이웃 넉 장의 앞면(디더)과 다섯 장의 뒷면 메모(서체에서 뜬다)
  const mk = (i, f) => { const cv = DR.cv[i] = document.createElement('canvas'); cv.width = DRW; cv.height = DRH; const c = cv.getContext('2d'), im = c.createImageData(DRW, DRH), d = im.data;
    for (let y = 0, o = 0; y < DRH; y++) for (let x = 0; x < DRW; x++, o += 4) { const on = f(x, y) > TT[((y & 127) << 7) + (x & 127)]; d[o] = on ? 20 : 255; d[o + 1] = on ? 7 : 250; d[o + 2] = on ? 7 : 240; d[o + 3] = 255; }
    c.putImageData(im, 0, 0); };
  mk(0, (x, y) => { const a = x - 16, b = y - 14, i = Math.floor(a / 43), j = Math.floor(b / 57); return a < 0 || b < 0 || i > 3 || j > 3 || a % 43 > 36 || b % 57 > 46 ? 0 : 0.22 + 0.6 * h2(i + 3, j * 7 + 1); });
  mk(1, (x, y) => (x < 14 || x >= 186 || y < 44 || y > 206 ? 0 : 0.12 + 0.2 * Math.floor((x - 14) / 34.4)));
  const stp = (full) => (x, y) => { const b = y - 12, i = Math.floor(b / 8.7); return x < 62 || x > 138 || b < 0 || i >= CN || b % 8.7 > 7.5 ? 0 : full ? 0.96 : 1 - 0.8 * CMP.d[i]; };
  mk(3, stp(0)); mk(4, stp(1));
  DATA.defects.forEach((d, i) => { const cv = DR.mc[i] = document.createElement('canvas'); cv.width = DRW * 2; cv.height = DRH * 2; const c = cv.getContext('2d'); c.fillStyle = PAL.d; c.textBaseline = 'alphabetic';
    c.font = '600 21px ' + SERIF; c.fillText(d.nm, 28, 236);
    c.font = '400 18px ' + SERIF; let line = '', y = 280; for (const w of d.sh.split(' ')) { const t = line ? line + ' ' + w : w; if (c.measureText(t).width > 268 && line) { c.fillText(line, 28, y); y += 26; line = w; } else line = t; } c.fillText(line, 28, y);
    c.font = '400 13px ' + SERIF; c.textAlign = 'right'; c.fillText((d.s ? '「시트 대조」 #' + pad2(d.s) + ' ' : '') + '「자기 평가」', 380, 470); c.textAlign = 'left'; });
}
function dryHero() {   // 본 인화의 앞면: 독자의 손이 남긴 그대로를 한 장으로 뜬다
  const key = [PP.gw, PP.ver, ST.fix.join(''), ST.rew.map((w) => w.s).join(''), spotKey()].join('|');
  if (key === DR.key && DR.cv[2]) return false; DR.key = key;
  const cv = DR.cv[2] = DR.cv[2] || document.createElement('canvas'); cv.width = PP.gw; cv.height = PP.gh;
  const k = PP.gw / PWU, F = { W: PP.gw, H: PP.gh, v: 0, still: true, lt: { m: 2, safe: 0 } };
  const V = { ctx: cv.getContext('2d'), L: 1, cx: Lw.DS[0], cy: Lw.DS[1], z: k, k, ox: PP.gw / 2, oy: PP.gh / 2, W: PP.gw, H: PP.gh, F, C: CM[2], G: BY.dry.g0 };
  drawPaper(V, Lw.DS[0], Lw.DS[1], 1, null, null); drawStrip(V, Lw.DS[0], Lw.DS[1], 1, 1); fixMarks(V, { x: Lw.DS[0], y: Lw.DS[1] });
  return true;
}
function graphite(V, pts, w, seed) {   // 흑연의 결: 획은 낱알의 띠다
  const c = V.ctx; c.beginPath();
  for (let s = 0; s + 1 < pts.length; s++) { const a = pts[s], b = pts[s + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.min(900, Math.ceil(L * Math.max(0.5, w) * 0.5)), nx = -(b[1] - a[1]) / (L || 1), ny = (b[0] - a[0]) / (L || 1);
    for (let i = 0; i < n; i++) { const t = h2(i + seed * 97, s * 7 + 1), o = (h2(i, seed + s * 13 + 5) + h2(i * 3, seed + 9) - 1) * w * 0.5, r = Math.max(0.6, w * (0.03 + 0.07 * h2(i * 5, seed + 2))), x = lerp(a[0], b[0], t) + nx * o, y = lerp(a[1], b[1], t) + ny * o; c.moveTo(x + r, y); c.arc(x, y, r, 0, 6.283); } }
  c.fillStyle = PAL.d; c.fill();
}
function dryCol(V, al, fill) {   // 23번: 0 에서 만점까지의 연필 기둥. 기준물은 만점의 10% 토막.
  const c = V.ctx, cx = dryX(DRC), cy = Lw.DRY[1], x = pX(cx, 0.78), y0 = pY(cy, 0.5), w = PWU * 0.06, h = PHU * 0.2, x2 = pX(cx, 0.87);
  if (al <= 0.02 || !seen(V, x, y0, w * 3, h)) return;
  const hat = (bx, by, bw, bh) => { if (bh <= 0) return; c.save(); c.beginPath(); c.rect(X(V, bx), Y(V, by), bw * V.k, bh * V.k); c.clip(); c.beginPath(); const g = Math.max(0.1, 3 / V.k); for (let q = -bw; q < bh; q += g) ln(V, bx, by + bh - q, bx + bw, by + bh - q - bw); c.stroke(); c.restore(); };
  c.save(); c.globalAlpha = al; c.strokeStyle = PAL.d; c.lineWidth = Math.max(1, V.k * 0.03);
  c.beginPath(); box(V, x, y0, w, h); box(V, x2, y0 + h * 0.9, w, h * 0.1); c.stroke();
  hat(x, y0 + h * (1 - N.omni * fill), w, h * N.omni * fill); if (fill > 0.3) hat(x2, y0 + h * 0.9, w, h * 0.1);
  c.restore();
  txt(V, '0', x - 0.3, y0 + h, 0.42, { mono: 1, col: PAL.d, al: 'right', a: al, min: 6 }); txt(V, '1.0', x - 0.3, y0 + 0.4, 0.42, { mono: 1, col: PAL.d, al: 'right', a: al, min: 6 });
}
function dryCurl(V, i, thDeg, mo, t, dx) {   // 원통의 앞면만 보인다. 가까이서는 오른쪽 끝의 단면과, 곡면 너머로 넘어간 뒷면이 초승달로 드러난다.
  const c = V.ctx, x0 = dryX(i) - PWU / 2 + (dx || 0), top = dryTop(), th = thDeg * Math.PI / 180, mc = DR.mc[i], kk = V.k;
  if (i === 2) dryHero(); const src = DR.cv[i]; if (!src) return;
  const r = th > 0.02 ? PHU / th : 0, yOf = (v) => top + (r ? r * Math.sin(th * v) : PHU * v), zOf = (v) => (r ? r * (1 - Math.cos(th * v)) : 0), vh = th > Math.PI / 2 ? Math.PI / 2 / th : 1, vEnd = Math.min(1, Math.PI / Math.max(th, 0.02));
  const sx = X(V, x0), sw = PWU * kk, n = V.z > 9.2 ? 48 : DRN, P = (uu, v) => [X(V, x0 + uu * PWU + t * zOf(v)), Y(V, yOf(v))];
  const strip = (img, v0, v1, al) => { const ya = Y(V, yOf(v0)), yb = Y(V, yOf(v1)), d = yb - ya; if (Math.abs(d) < 0.05 || Math.max(ya, yb) < -2 || Math.min(ya, yb) > V.H + 2) return;
    const xa = t * zOf(v0) * kk, xb = t * zOf(v1) * kk, sh = (xb - xa) / d; c.save(); c.transform(1, 0, sh, 1, xa - sh * ya, 0); if (d < 0) c.transform(1, 0, 0, -1, 0, ya + yb);
    c.globalAlpha = al; c.drawImage(img, 0, v0 * img.height, img.width, (v1 - v0) * img.height, sx, Math.min(ya, yb), sw, Math.abs(d) + 0.7); c.restore(); };
  c.imageSmoothingEnabled = false; for (let j = 0; j < n; j++) strip(src, j / n * vh, (j + 1) / n * vh, 1);
  c.imageSmoothingEnabled = true; if (mo > 0.02 && mc && PWU * kk / mc.width < 3) for (let j = 0; j < n; j++) strip(mc, j / n * vh, (j + 1) / n * vh, mo);
  if (i === DRC && thDeg < 30) dryCol(V, mo, 1);
  const m = 18; c.beginPath();
  for (let q = 0; q <= m; q++) { const a = P(1, q / m * vh); if (q) c.lineTo(a[0], a[1]); else c.moveTo(a[0], a[1]); }
  for (let q = m; q >= 0; q--) { const a = P(0, q / m * vh); c.lineTo(a[0], a[1]); }
  c.closePath(); stroke(V, PAL.d, 0.7);
  if (t <= 0.01 || th < 0.3) return;
  if (vh < 1) {   // 뒷면의 초승달과 연필 글씨의 끝
    const vf = Math.max(0, (Math.PI - th * vEnd) / th); c.save(); c.beginPath();
    for (let q = 0; q <= m; q++) { const a = P(1, lerp(vf, vh, q / m)); if (q) c.lineTo(a[0], a[1]); else c.moveTo(a[0], a[1]); }
    for (let q = 0; q <= m; q++) { const a = P(1, lerp(vh, vEnd, q / m)); c.lineTo(a[0], a[1]); }
    c.closePath(); c.fillStyle = PAL.w; c.fill(); c.clip(); c.fillStyle = patt(2, 'd'); c.fillRect(0, 0, V.W, V.H);
    const gw = Math.max(1.2, 0.22 * kk), L = (a, b) => graphite(V, [P(a[0], a[1]), P(b[0], b[1])], gw, i * 11 + Math.round(a[0] * 100));
    if (vEnd > 0.9) { L([0.905, 0.945], [0.94, 0.945]); L([0.94, 0.91], [0.94, 0.945]); L([0.83, 0.93], [0.875, 0.93]); L([0.853, 0.912], [0.853, 0.948]); L([0.74, 0.918], [0.79, 0.918]); L([0.765, 0.918], [0.75, 0.948]); L([0.768, 0.918], [0.79, 0.946]); }
    c.restore();
  }
  // 종이의 두께: 오른쪽 끝의 단면
  const lw = Math.max(1.5, 0.5 * (t / 0.35) * kk); c.beginPath(); c.lineJoin = 'round';
  for (let q = 0; q <= 40; q++) { const a = P(1, q / 40 * vEnd); if (q) c.lineTo(a[0], a[1]); else c.moveTo(a[0], a[1]); }
  c.strokeStyle = PAL.d; c.lineWidth = lw + 2; c.stroke(); c.strokeStyle = PAL.w; c.lineWidth = lw; c.stroke(); c.lineJoin = 'miter';
}
function dryRest(V, F) {   // 줄에 걸린 인화지 가운데 캔버스가 그릴 몫 (방의 일부로 끝까지 남는다)
  const pd = V.G - BY.dry.g0; if (pd <= -1 || !DR.cv[0]) return;
  if (!seen(V, dryX(0) - PWU / 2 - 4, Lw.LINE - 8, 4 * Lw.SP + PWU + 70, PHU + 16)) return;
  const c = V.ctx, C = V.C, dom = dryDom(V);
  // 가까이 다가서면 본 인화의 말린 끝이 비스듬히 드러난다: 오른쪽 이웃은 그만큼 시야 밖으로 비켜난다
  const tz = 0.35 * sm(seg(V.z, 9.2, 26)), hth = Math.max(0.02, dryTh(pd) * (1 - DR.u[2]) * Math.PI / 180), push = pd >= 0 && pd < 1.3 ? tz * (PHU / hth * (1 - Math.cos(hth)) + 18) : 0;
  for (let i = 0; i < 5; i++) {
    const hero = i === 2, dx = i > 2 ? push : 0; if (hero && (pd < 0 || pd >= 1.3)) continue;
    c.beginPath(); box(V, dryX(i) + dx - 1.6, Lw.LINE - 3.6, 3.2, 8.4); ln(V, dryX(i) + dx - 1.6, Lw.LINE + 1.6, dryX(i) + dx + 1.6, Lw.LINE + 1.6); stroke(V, C.ln, 0.8);
    if (pd > -0.2) txt(V, DRNAME[i], dryX(i) + dx - PWU / 2, Lw.LINE - 5.5, 3.4, { col: C.dim, a: 0.8, max: 30 });
    if (dom || (hero && pd <= 0.21)) continue;   // 평평한 본 인화는 방이 그린다
    const u = DR.u[i]; dryCurl(V, i, (hero ? dryTh(pd) : dryThN(pd)) * (1 - u), hero && pd > 1 ? 0.3 * (1 - seg(pd, 1, 1.25)) : dryMo(pd, u), hero ? tz : 0, dx);
  }
}
SC.dry = {
  mac: [0.68, 0.84],
  keys: (L) => { const D = L.DRY, top = L.LINE + 5, zA = clamp(W / ((5 * L.SP + 16) * S1), 1.75, 3), zB = Math.max(5, L.ZP * 1.1), cx = pX(D[0], 0.74), cy = pY(D[1], 0.6), cyE = Math.min(320, L.LINE + ((H + 0.6 * STRIP) / 2 - STRIP - 24) / S1), zM = clamp(0.9 * W / (16 * S1), 40, 70), q1 = dryCorner(0.72, zM), q2 = dryCorner(0.8, zM);   // 접사: 말린 모서리와 연필 글씨의 끝이 한 화면에 든다
    return [[0, cx, cy, 24], [0.14, cx, cy, 24], [0.25, D[0], top + PHU * 0.42, zA], [0.32, D[0], top + PHU * 0.42, zA], [0.5, D[0], top + PHU * 0.36, zB], [0.56, D[0], top + PHU * 0.36, zB], [0.72, q1[0] - 5, q1[1] + 3, zM], [0.8, q2[0] - 5, q2[1] + 3, zM], [1, 500, cyE, 1]]; },
  camFix(c, p) { if (p > 0.72 && p < 0.8) { const q = dryCorner(p, c[2]); c[0] = q[0] - 5; c[1] = q[1] + 3; } return c; },
  numD: (p) => seg(p, 0.03, 0.2),
  dom(s) {
    const D = DATA.defects, dw = s.dw = el('div', { class: 'dryw', hidden: '' }); s.sf.appendChild(dw); s.pr = [];
    const arm = (i) => { DR.armed = i; s.pr.forEach((q, k) => q.classList.toggle('on', i === k)); };
    D.forEach((d, i) => {
      let h = ''; for (let j = DRN - 1; j >= 0; j--) h = '<span class="seg" style="--j:' + j + '"><span class="fr"><span class="mm">' + (i === DRC ? '<i class="col"></i><i class="p10"></i>' : '') + '</span></span>' + h + '</span>';
      const b = el('button', { class: 'pr', type: 'button', 'aria-label': DRNAME[i] + ' 인화지. 누른 뒤 아래로 끌거나 아래 화살표를 눌러 편다. 뒷면 메모: ' + d.nm }, h);
      dw.appendChild(b); s.pr.push(b);
      const rel = () => { if (DR.held === i) { DR.held = -1; wake(1600); } };
      b.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch' && DR.armed !== i) return; DR.kr = 0; DR.held = i; DR.py = e.clientY; DR.u0 = DR.u[i]; DR.tg[i] = DR.u[i]; try { b.setPointerCapture(e.pointerId); } catch (_) {} wake(1600); });
      b.addEventListener('pointermove', (e) => { if (DR.held !== i || e.buttons === 0 && e.pointerType === 'mouse') return; DR.tg[i] = clamp(DR.u0 + (e.clientY - DR.py) / Math.max(70, b.getBoundingClientRect().width * 0.9)); wake(600); });
      b.addEventListener('pointerup', rel); b.addEventListener('pointercancel', rel);
      b.addEventListener('click', () => { if (DR.armed !== i) arm(i); });   // 탭·Enter 로 '작업 중'에 든다
      // ↓ 를 누르고 있으면 펴진다. 짧게 끊어 누르는 손도 있으므로 뗀 뒤 0.9초는 잡은 것으로 친다
      b.addEventListener('keydown', (e) => { if (e.key === 'ArrowDown') { e.preventDefault(); DR.kr = 0; if (DR.held !== i) { DR.held = i; DR.tg[i] = DR.u[i]; } DR.tg[i] = clamp(DR.tg[i] + 0.34); wake(1600); } else if (e.key === 'Escape') { DR.kr = 0; rel(); arm(-1); } });
      b.addEventListener('keyup', (e) => { if (e.key === 'ArrowDown' && DR.held === i) { DR.kr = performance.now() + 900; wake(1400); } });
      b.addEventListener('blur', () => { if (DR.held === i) DR.kr = 0; rel(); if (DR.armed === i) arm(-1); });
    });
    document.addEventListener('pointerdown', (e) => { if (DR.armed >= 0 && !(e.target.closest && e.target.closest('.pr'))) arm(-1); });
    const marks = (d, link) => '<span class="mk">「자기 평가」' + (d.s ? ' 「시트 대조」 ' + (link ? snb(d.s) : '#' + pad2(d.s)) + ' · 열람 ' + DAY : '') + '</span>';
    s.dm = el('div', { class: 'drymemo', 'aria-live': 'polite' }); s.sf.appendChild(s.dm);
    s.showMemo = (i) => { if (s._mi === i) return; s._mi = i; s.dm.innerHTML = i < 0 ? '' : '<span class="tm">' + DRNAME[i] + ' 뒷면</span> <b>' + esc(D[i].nm) + '</b> ' + esc(D[i].sh) + ' ' + marks(D[i], true); };
    s.dl = el('ul', { class: 'vh dml', 'aria-label': '다섯 장의 뒷면 메모' }, D.map((d, i) => '<li><span class="tm">' + DRNAME[i] + ' 뒷면</span> <b>' + esc(d.nm) + '</b> <span class="ln">' + esc(d.sh) + '</span> ' + marks(d, false) + '</li>').join(''));
    s.sf.appendChild(s.dl);
    const flat = (p, F) => p < 0.2 && F.V[1].z > 13, sn = s.r.num.s[0];
    LB(s, 1, '23번 · 연필 기둥 <b>' + N.omni.toFixed(2) + '</b> ÷ 만점 1.0 <span class="mk">「시트 대조」 ' + snb(sn) + ' · 열람 ' + DAY + '</span>', (p, F) => (flat(p, F) ? (MOB ? [F.W * 0.04, STRIP + 70, 1] : [pX(dryX(DRC), 0.52), pY(Lw.DRY[1], 0.53)]) : null));
    LB(s, 1, '<span class="ex">견줌 토막 = 만점의 10%</span>', (p, F) => (flat(p, F) ? (MOB ? [F.W * 0.04, STRIP + 118, 1] : [pX(dryX(DRC), 0.87), pY(Lw.DRY[1], 0.655)]) : null));
  },
  layout(s) {
    dryFronts(); DR.key = '';
    s.pr.forEach((b, i) => { b.style.left = (i * Lw.SP / PWU * DRW).toFixed(1) + 'px'; if (i !== 2) b.style.setProperty('--img', 'url(' + DR.cv[i].toDataURL() + ')'); b.style.setProperty('--mimg', 'url(' + DR.mc[i].toDataURL() + ')'); b._a = b._mo = null; });
    s.dw.style.perspectiveOrigin = (2 * Lw.SP / PWU * DRW + DRW / 2).toFixed(0) + 'px ' + (DRH / 2) + 'px';
    s.dw.style.setProperty('--colf', (N.omni * 100).toFixed(0) + '%');
  },
  rm(s) { s.dl.classList.remove('vh'); s.dw.hidden = true; },
  upd(s, p, F) {
    const V = F.V[1], pd = F.G[1] - s.g0, dom = dryDom(V), dt = F.dt; let flatI = -1;
    TH(s, 'num', p >= 0.25, 5);
    if (DR.kr && F.now > DR.kr) { DR.kr = 0; DR.held = -1; wake(1600); }
    for (let i = 0; i < 5; i++) {   // 잡고 있으면 따라오고, 놓으면 임계 감쇠 스프링(ω = 9)으로 다시 말린다
      if (DR.held === i) { DR.u[i] += (DR.tg[i] - DR.u[i]) * Math.min(1, dt * 28); DR.v[i] = 0; wake(300); }
      else if (DR.u[i] > 0.0005 || Math.abs(DR.v[i]) > 0.002) { DR.v[i] += (-81 * DR.u[i] - 18 * DR.v[i]) * dt; DR.u[i] = clamp(DR.u[i] + DR.v[i] * dt); wake(300); } else DR.u[i] = 0;
      if (DR.u[i] >= 0.97 && addOnce(ST.unrolled, i)) touch();
      if (DR.u[i] >= 0.9) flatI = i;
    }
    s.showMemo(flatI);
    if (s._dom !== dom) { s._dom = dom; s.dw.hidden = !dom; }
    if (!dom) return;
    const sy = F.sy == null ? window.scrollY : F.sy, sc = PWU * V.k / DRW, tr = 'translate3d(' + X(V, dryX(0) - PWU / 2).toFixed(1) + 'px,' + (Y(V, dryTop()) - stageY(s, sy)).toFixed(1) + 'px,0) scale(' + sc.toFixed(4) + ')';
    if (tr !== s._tr) { s._tr = tr; s.dw.style.transform = tr; }
    const base = dryThN(pd), tilt = 'rotateZ(' + (clamp(F.v / 3000, -1, 1) * 6).toFixed(2) + 'deg)';
    for (let i = 0; i < 5; i++) { const b = s.pr[i], a = (base * (1 - DR.u[i]) / DRN).toFixed(2), mo = dryMo(pd, DR.u[i]).toFixed(2), op = i !== 2 || pd > 0.21 ? '1' : '0';
      if (b._a !== a) { b._a = a; b.style.setProperty('--a', a); } if (b._mo !== mo) { b._mo = mo; b.style.setProperty('--mo', mo); }
      if (b._t !== tilt) { b._t = tilt; b.style.transform = tilt; } if (b._o !== op) { b._o = op; b.style.opacity = op; } }
    if (dryHero() || !s._img) { s._img = 1; s.pr[2].style.setProperty('--img', 'url(' + DR.cv[2].toDataURL() + ')'); }
  },
  mid(V, p, s) {
    const c = V.ctx, F = V.F, pd = V.G - s.g0, D = Lw.DRY;
    if (pd <= 0 || pd > 1.05) return;
    if (pd <= 0.21 || STILL) { const mc = DR.mc[2], mo = dryMo(pd, 0);   // 평평한 본 인화 위로 비치는 뒷면 연필과 기둥
      if (pd <= 0.21 && mc && PWU * V.k / mc.width < 3) { c.globalAlpha = mo; c.drawImage(mc, X(V, D[0] - PWU / 2), Y(V, D[1] - PHU / 2), PWU * V.k, PHU * V.k); c.globalAlpha = 1; }
      if (pd <= 0.21) dryCol(V, mo, seg(pd, 0.03, 0.2)); }
    const e = seg(pd, 0.015, 0.145);   // 스퀴지: 날의 오른쪽은 아직 물막이다
    if (e < 1) { const xb = lerp(-24, F.W + 24, e); liquid(V, [D[0] - PWU / 2, D[1] - PHU / 2, PWU, PHU], (cc) => cc.rect(xb, 0, F.W - xb + 30, F.H), pd * 3, 0.1); }
    if (pd > 0.16 && pd < 0.56) {   // 아래 모서리의 물방울: v 에 늘어진다
      const a = sm(seg(pd, 0.16, 0.22)) * (1 - sm(seg(pd, 0.44, 0.56))), st = 1 + (F.still ? 0 : 1.6 * clamp(Math.abs(F.v) / 2500)); c.beginPath();
      for (let i = 0; i < 5; i++) { const th = dryThN(pd) * (1 - DR.u[i]) * Math.PI / 180, yb = dryTop() + (th > 0.02 ? PHU / th * Math.sin(Math.min(th, Math.PI / 2)) : PHU);
        for (let d = 0; d < 3; d++) { const x = dryX(i) - PWU / 2 + PWU * (0.12 + 0.36 * d + 0.08 * h2(i, d + 60)), L = (1.2 + 2.2 * h2(i * 3 + d, 61)) * st; ln(V, x, yb, x, yb + L); c.moveTo(X(V, x) + 0.45 * V.k, Y(V, yb + L)); c.arc(X(V, x), Y(V, yb + L), 0.45 * V.k, 0, 6.3); } }
      stroke(V, PAL.s, 0.7 * a); }
  },
  near(V, p, s) {
    const pd = V.G - s.g0, e = seg(pd, 0.015, 0.145), c = V.ctx; if (pd <= 0 || e <= 0 || e >= 1) return;
    const xb = lerp(-24, V.W + 24, e); c.fillStyle = V.C.bg; c.fillRect(xb - 8, 0, 16, V.H);
    c.beginPath(); c.moveTo(xb - 8, 0); c.lineTo(xb - 8, V.H); c.moveTo(xb + 8, 0); c.lineTo(xb + 8, V.H); c.moveTo(xb + 2, 0); c.lineTo(xb + 2, V.H); stroke(V, PAL.s, 0.85, 1.5);
  }
};
