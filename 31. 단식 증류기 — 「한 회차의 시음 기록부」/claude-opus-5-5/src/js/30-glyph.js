// ── 거대한 숫자: 글꼴 모양을 표본으로 떠서(document.fonts.ready 뒤) 재료로 채운다 ──
// 응결(물방울 3,000개), 산 부식(서리 결), 스텐실(판 구멍으로 뿜는 칠)
function fitGiants(root) {
  // 긴 주 수치는 화면 절반(폰은 92%) 안에 들도록 글자 크기를 줄인다
  for (const e of $$('.gv', root)) {
    e.style.setProperty('--fit', '999px');
    const w = e.scrollWidth, max = E.W * (E.mob || E.rm ? 0.92 : +(e.dataset.fitw || 0.5));
    if (w > max) { const fs = parseFloat(getComputedStyle(e).fontSize); e.style.setProperty('--fit', Math.max(E.mob ? 56 : 96, Math.floor(fs * max / w)) + 'px'); }
  }
}
function measureGiants(sc) {
  sc.gnBox = [];
  fitGiants(sc.stage);
  if (E.rm) return;
  const sr = sc.stage.getBoundingClientRect();
  for (const e of $$('.gn,.gv,.gx', sc.stage)) {
    const r = e.getBoundingClientRect();
    if (!r.width || !r.height) continue;
    if (e.classList.contains('gv')) e.classList.toggle('gvl', r.left - sr.left + r.width / 2 < sr.width / 2);   // 판정 표시를 숫자의 가까운 가장자리에 맞춘다
    const fill = (e.dataset.fill || '0,1').split(',').map(Number);
    const box = { el: e, x: r.left - sr.left, y: r.top - sr.top, w: r.width, h: r.height, mat: e.dataset.mat || 'dew', fill, rec: e.dataset.rec === '1', t: -1, off: null };
    if (E.fontsOK) buildMask(box);
    sc.gnBox.push(box);
  }
}
function buildMask(b) {
  const s = Math.min(1.5, E.dpr), w = Math.max(1, Math.round(b.w * s)), h = Math.max(1, Math.round(b.h * s));
  const m = document.createElement('canvas'); m.width = w; m.height = h;
  const x = m.getContext('2d'); x.scale(s, s); x.fillStyle = PAL.paper; x.textBaseline = 'middle';
  const er = b.el.getBoundingClientRect();
  const parts = $$('.gt,b,small,sup,i', b.el).filter((p) => p.textContent.trim() && !p.classList.contains('sr'));
  const draw = (node) => {
    const cs = getComputedStyle(node), r = node.getBoundingClientRect();
    x.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const txt = node.textContent.trim(); const tw = x.measureText(txt).width;
    const fs = parseFloat(cs.fontSize);
    x.fillText(txt, r.left - er.left + (r.width - tw) / 2, r.top - er.top + r.height / 2 + fs * 0.04);
  };
  if (parts.length) parts.forEach(draw); else draw(b.el);
  const data = x.getImageData(0, 0, w, h).data, inside = [];
  for (let i = 0, j = 0; i < data.length; i += 4, j++) if (data[i + 3] > 127) inside.push(j);
  b.mask = m; b.mw = w; b.mh = h; b.ms = s; b.n = inside.length;
  b.off = document.createElement('canvas'); b.off.width = w; b.off.height = h; b.ox = b.off.getContext('2d');
  const r = rng((w * 31 + h) | 0);
  if (b.mat === 'dew') {
    const N = Math.round(3000 * (E.tier === 2 ? 0.6 : 1)), base = Math.sqrt(Math.max(1, inside.length) / N) * 0.62;
    b.d = new Float32Array(N * 4);
    for (let i = 0; i < N && inside.length; i++) { const j = inside[(r() * inside.length) | 0]; b.d[i * 4] = j % w; b.d[i * 4 + 1] = (j / w) | 0; b.d[i * 4 + 2] = r() * 0.82; b.d[i * 4 + 3] = base * (0.55 + r() * r() * 2.2); }
  } else if (b.mat === 'etch') {
    b.thr = new Uint8Array(w * h); for (let j = 0; j < w * h; j++) { const xx = j % w, yy = (j / w) | 0; b.thr[j] = Math.round(255 * clamp(fbm(xx * 0.06, yy * 0.06, 3) * 0.75 + hash2(xx, yy) * 0.35)); }
    b.alpha = data;
  } else {
    const N = Math.round(9000 * (E.tier === 2 ? 0.5 : 1)); b.d = new Float32Array(N * 3);
    for (let i = 0; i < N && inside.length; i++) { const j = inside[(r() * inside.length) | 0]; b.d[i * 3] = (j % w) + (r() - 0.5) * 2; b.d[i * 3 + 1] = ((j / w) | 0) + (r() - 0.5) * 2; b.d[i * 3 + 2] = r(); }
  }
}
// 판정 표시의 자리: 숫자 밑, 가리면 숫자 위, 둘 다 라벨·단추·잔 번호에 가리면 접는다(값의 라벨이 같은 판정을 싣는다)
let MKF = 0;
function markPlace(sc, b) {
  const e = b.el;
  if (b.mw == null) { const c = document.createElement('canvas').getContext('2d'); c.font = `400 12px ${F.mono}`; b.mw = c.measureText(e.dataset.mark).width + 12; }
  const g = e.getBoundingClientRect(), W = innerWidth, H = innerHeight, mx = Math.min(W * 0.88, 440), w = Math.min(b.mw, mx), h = 17 * Math.ceil(b.mw / mx) + 3;
  const x0 = e.classList.contains('gvl') ? g.left : g.right - w, bot = H - (E.rowH || 40) - (E.mob ? 64 : 12);
  const obs = [];
  for (const o of sc.el.querySelectorAll('.pl, .hot, .gn')) { if (o.classList.contains('gn')) { const bx = sc.gnBox.find((x) => x.el === o); if (!bx || bx.t <= 0.02 || bx.ga === 0) continue; } const cs = getComputedStyle(o); if (cs.visibility !== 'visible' || cs.display === 'none' || +cs.opacity < 0.05) continue; const r = o.getBoundingClientRect(); if (r.width) obs.push(r); }
  const free = (y) => y >= 4 && y + h <= bot && x0 >= 0 && x0 + w <= W && !obs.some((r) => Math.min(x0 + w, r.right) - Math.max(x0, r.left) > 2 && Math.min(y + h, r.bottom) - Math.max(y, r.top) > 2);
  const k = free(g.bottom + 6) ? '' : free(g.top - 6 - h) ? 'gvu' : 'gvx';
  if (k !== b.mk) { b.mk = k; e.classList.toggle('gvu', k === 'gvu'); e.classList.toggle('gvx', k === 'gvx'); }
}
function giantT(sc, b) {
  const p = sc.pL.near; let t = inv(b.fill[0], b.fill[1], p);
  if (b.rec) t = Math.max(t, inv(b.fill[0], b.fill[1], sc.pMax));
  if (b.el.dataset.hold && sc.st[b.el.dataset.hold] === false) t = 0;
  if (b.el.dataset.until && p > +b.el.dataset.until) t = 0;
  return t;
}
function renderGiant(b, t, grp4) {
  const x = b.ox, w = b.mw, h = b.mh; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h);
  if (t <= 0 || !b.n) return;
  if (b.mat === 'dew') {
    const d = b.d, N = d.length / 4;
    x.fillStyle = rgba('paper', 0.16 + 0.12 * sm(inv(0.75, 1, t)));
    if (t > 0.72) { x.fillStyle = rgba('paper', sm(inv(0.72, 1, t)) * 0.5); x.fillRect(0, 0, w, h); x.fillStyle = rgba('paper', 0.16 + 0.12 * sm(inv(0.75, 1, t))); }
    for (let i = 0; i < N; i++) {
      const bi = d[i * 4 + 2]; if (t <= bi) continue;
      const r = d[i * 4 + 3] * b.ms * Math.pow(Math.min(1, (t - bi) / 0.3), 0.6);
      x.beginPath(); x.arc(d[i * 4], d[i * 4 + 1], r, 0, TAU); x.fill();
    }
    x.fillStyle = rgba('paper', 0.85);
    for (let i = 0; i < N; i += 2) { const bi = d[i * 4 + 2]; if (t <= bi + 0.08) continue; const r = d[i * 4 + 3] * b.ms; x.fillRect(d[i * 4] - r * 0.35, d[i * 4 + 1] - r * 0.4, Math.max(0.8, r * 0.3), Math.max(0.8, r * 0.3)); }
  } else if (b.mat === 'etch') {
    const im = x.createImageData(w, h), o = im.data, a = b.alpha, T = t * 255, c = RGB.paper;
    for (let j = 0, i = 0; j < w * h; j++, i += 4) { if (a[i + 3] < 128 || b.thr[j] > T) continue; o[i] = c[0]; o[i + 1] = c[1]; o[i + 2] = c[2]; o[i + 3] = 70 + (b.thr[j] & 63); }
    x.putImageData(im, 0, 0);
  } else {
    const d = b.d, N = d.length / 3, sweep = t * (w * 1.25) - w * 0.12, col = grp4 ? 'amber' : 'cu';
    if (t > 0.86) { x.fillStyle = rgba(col, sm(inv(0.86, 1, t)) * 0.8); x.fillRect(0, 0, w, h); }
    x.fillStyle = PAL[col];
    for (let i = 0; i < N; i++) { const px = d[i * 3]; const edge = (sweep - px) / (w * 0.12); if (edge < 0 || d[i * 3 + 2] > clamp(edge)) continue; x.fillRect(px, d[i * 3 + 1], 1.6, 1.6); }
  }
  x.globalCompositeOperation = 'destination-in'; x.drawImage(b.mask, 0, 0); x.globalCompositeOperation = 'source-over';
}
function drawGiants(sc, ctx) {
  if (!sc.gnBox.length || !E.fontsOK) return;
  const sh = shakeOf(sc), grp4 = (sc.row.grp || 0) === 4;
  for (const b of sc.gnBox) {
    if (!b.off) buildMask(b);
    const t = giantT(sc, b);
    if (Math.abs(t - b.t) > 0.002 || b.t < 0) { renderGiant(b, t, grp4); b.t = t; }
    const done = t >= 0.999; if (done !== b.done) { b.done = done; b.el.classList.toggle('gvd', done); }
    if (t <= 0) continue;
    const xf = sc.def.gnXf ? sc.def.gnXf(sc, b) : null;   // 장면이 거대한 숫자를 캔버스의 물체와 함께 키우거나 엷게 할 때
    const ga = xf ? (xf.a < 0.35 ? 0 : Math.round(clamp(xf.a) * 20) / 20) : 1; if (ga !== b.ga) { b.ga = ga; b.el.style.setProperty('--ga', String(ga)); }
    if (done && ga > 0 && b.el.dataset.mark && (++MKF % 6 === 0 || b.mk == null)) markPlace(sc, b);
    if (xf && xf.a <= 0.01) continue;
    ctx.setTransform(E.dpr, 0, 0, E.dpr, 0, 0);
    if (xf) {
      ctx.save(); ctx.globalAlpha = xf.a;
      // px, py가 있으면 글자 상자의 가운데를 그 자리로 옮기고 r만큼 돌린다(통 마구리에 칠한 IV)
      if (xf.px != null) { const ocx = b.x + b.w / 2, ocy = b.y + b.h / 2 + sc.sTop + sh; ctx.translate(xf.px, xf.py + sc.sTop + sh); if (xf.r) ctx.rotate(xf.r); ctx.scale(xf.m, xf.m); ctx.translate(-ocx, -ocy); }
      else { const cy = xf.cy + sc.sTop + sh; ctx.translate(xf.cx, cy); ctx.scale(xf.m, xf.m); ctx.translate(-xf.cx, -cy); }
    }
    ctx.drawImage(b.off, b.x, b.y + sc.sTop + sh, b.w, b.h);
    if (xf) ctx.restore();
  }
}
