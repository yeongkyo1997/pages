// 공통 엔진: 하늘 한 벌(원경 / 중경·근경), 장면 표 보간, 문턱 스프링, 감광 숫자, 라벨.
var E = { W: 0, H: 0, S: 0, R: 1, dpr: 1, tier: 2, mobile: false, still: false, now: 0, dt: 0.016, fid: 0,
  sy: 0, sy0: 0, docH: 1, P: 0, Pt: 0, dirty: true, anim: 2, vel: 0, vn: 0, vs: 1, kick: null, plate: null,
  fonts: false, cur: null, slow: 0, miniH: 72, vb: null, tilt: 0, ink: false, live: false };
var SC = {}, SEC = [], BY = {}, ST = {}, SKY = null, SPR = [], CF, CN, cF, cN;
function def(id, o) { o.id = id; SC[id] = o; }
function big(id, P, o) { o = o || {}; o.t = D.BIG[id][0].map(function (t) { return fill(t, DV); }); o.sub = D.BIG[id][1]; o.P = P; return o; }
function st(id) { return ST[id] || (ST[id] = { id: id, h: {}, touched: {}, sp: {}, lbs: {}, mem: {} }); }
function poke(t) { E.anim = Math.max(E.anim, E.now + (t || 0.7)); E.dirty = true; }
function kf45(Z) { return Math.pow(Z, 0.45); }
function kf75(Z) { return Math.pow(Z, 0.75); }
function magName(Z) { return Z < 2.5 ? '×1 맨눈' : Z < 9 ? '×4 파인더' : Z < 30 ? '×15 주경 저배율' : Z < 85 ? '×50 고배율' : '×120 건판의 은 입자'; }
function zoomOf(sc, p) { return sc.Z ? kf(p, sc.Z, true) : 1; }

// ---- 원경 별밭 (극을 원점으로 한 단위 원판, 밝기 순)
function buildSky() {
  var n = [2400, 3600, 6000][E.tier], r = rng(9173), a = [], i, x, y, m, t, w, cs = Math.cos(0.36), sn = Math.sin(0.36);
  while (a.length < n) {
    if (a.length % 10 < 3) { t = (r() * 2 - 1) * 1.05; w = gss(r) * 0.06; x = t * cs - w * sn; y = 0.26 + t * sn + w * cs; m = Math.pow(r(), 3.4) * 0.8; }
    else { t = Math.sqrt(r()); w = r() * TAU; x = t * Math.cos(w); y = t * Math.sin(w); m = Math.pow(r(), 3.2); }
    if (x * x + y * y > 1) continue;
    a.push([x, y, m]);
  }
  a.sort(function (p, q) { return q[2] - p[2]; });
  SKY = { n: n, X: new Float32Array(n), Y: new Float32Array(n), M: new Float32Array(n), RD: new Float32Array(n), AN: new Float32Array(n) };
  for (i = 0; i < n; i++) { SKY.X[i] = a[i][0]; SKY.Y[i] = a[i][1]; SKY.M[i] = a[i][2]; SKY.RD[i] = Math.hypot(a[i][0], a[i][1]); SKY.AN[i] = Math.atan2(a[i][1], a[i][0]); }
  SKY.nb0 = Math.round(n * 0.004); SKY.nb1 = Math.round(n * 0.014); SKY.nb = Math.round(n * 0.03);
  SKY.bk = [[0.03, 0.10, 0.9, 1.6], [0.10, 0.25, 0.75, 1.3], [0.25, 0.45, 0.62, 1], [0.45, 0.70, 0.45, 1], [0.70, 1, 0.3, 1]];
  SPR = [mkSprite(1.1), mkSprite(1.6), mkSprite(2.3)];
}
function mkSprite(r) {
  var s = Math.ceil(r * 7), cv = document.createElement('canvas'), x, i; cv.width = cv.height = s * 4; x = cv.getContext('2d'); x.scale(2, 2);
  for (i = 6; i >= 2; i--) { x.fillStyle = 'rgba(216,210,192,' + (0.03 * (7 - i)).toFixed(3) + ')'; x.beginPath(); x.arc(s, s, r * i * 0.9, 0, TAU); x.fill(); }
  x.fillStyle = PAPER; x.beginPath(); x.arc(s, s, r, 0, TAU); x.fill(); cv.hw = s; return cv;
}
function skyCount(lim) { if (!(lim > 0)) return SKY.n; var lo = 0, hi = SKY.n, M = SKY.M, md; while (lo < hi) { md = (lo + hi) >> 1; if (M[md] >= lim) lo = md + 1; else hi = md; } return lo; }
function skyPole(o) {
  var k = o.k || 1, cx = E.W / 2, cy = E.H / 2;
  return o.pole ? o.pole : [cx + k * (E.W * 0.5 - cx) + (o.ox || 0), cy + k * (E.H * 0.38 - cy) + (o.oy || 0)];
}
function sky(c, o) {
  o = o || {};
  var k = o.k || 1, rot = o.rot || 0, cs = Math.cos(rot), sn = Math.sin(rot), W = E.W, H = E.H, R = E.R * k, pl = skyPole(o), px = pl[0], py = pl[1],
    a = o.a == null ? 1 : o.a, X = SKY.X, Y = SKY.Y, fx = o.flip ? -1 : 1, nv = skyCount(o.lim), nb = Math.min(nv, SKY.nb), i, x, y, sp, hw, b, B, s, e,
    stv = E.plate ? 1 : 1 + 0.12 * E.vn, gs = Math.min(1.7, 1 + 0.1 * (k - 1));
  if (a <= 0.003) return;
  c.globalAlpha = GA * a;
  for (i = 0; i < nb; i++) {
    x = px + R * (fx * X[i] * cs - Y[i] * sn); y = py + R * (fx * X[i] * sn + Y[i] * cs);
    if (x < -10 || x > W + 10 || y < -10 || y > H + 10) continue;
    sp = SPR[i < SKY.nb0 ? 2 : i < SKY.nb1 ? 1 : 0]; hw = sp.hw * gs;
    c.drawImage(sp, x - hw, y - hw * stv, hw * 2, hw * 2 * stv);
  }
  c.globalAlpha = 1;
  for (b = 0; b < SKY.bk.length; b++) {
    B = SKY.bk[b]; s = B[3] * gs; e = Math.min(nv, Math.round(B[1] * SKY.n)); c.fillStyle = pa(B[2] * a);
    for (i = Math.max(nb, Math.round(B[0] * SKY.n)); i < e; i++) {
      x = px + R * (fx * X[i] * cs - Y[i] * sn); if (x < 0 || x > W) continue;
      y = py + R * (fx * X[i] * sn + Y[i] * cs); if (y < 0 || y > H) continue;
      c.fillRect(x, y, s, s * stv);
    }
  }
}
// 일주 궤적: 극 둘레의 호
function arcs(c, o) {
  var n = Math.min(SKY.n, o.n || [1200, 1800, 3000][E.tier]), k = o.k || 1, R = E.R * k, pl = skyPole(o), px = pl[0], py = pl[1], rot = o.rot || 0, sw = o.sweep || 0,
    far = Math.hypot(Math.max(px, E.W - px), Math.max(py, E.H - py)) + 4, fx = o.flip ? -1 : 1, a = o.a == null ? 1 : o.a, i, r, a0, g, b, lo, hi,
    bk = [[0, 0.15, 0.85, 1.3], [0.15, 0.5, 0.55, 1], [0.5, 1, 0.34, 0.8]];
  if (sw < 0.0005 || a <= 0.003) return;
  for (b = 0; b < 3; b++) {
    lo = Math.round(bk[b][0] * n); hi = Math.round(bk[b][1] * n); c.strokeStyle = pa(bk[b][2] * a); c.lineWidth = bk[b][3]; c.beginPath();
    for (i = lo; i < hi; i++) { r = SKY.RD[i] * R; if (r > far || r < 2) continue; a0 = (fx < 0 ? Math.PI - SKY.AN[i] : SKY.AN[i]) + rot; c.moveTo(px + r * Math.cos(a0), py + r * Math.sin(a0)); c.arc(px, py, r, a0, a0 + sw); }
    c.stroke();
  }
  g = E.plate ? 0 : Math.round(6 * E.vn);
  if (g > 0) { // 궤적 끝의 잔상 (최대 여섯 겹)
    hi = Math.min(n, 260);
    for (b = 1; b <= g; b++) {
      c.strokeStyle = pa(0.3 * a * (1 - b / 7)); c.lineWidth = 1; c.beginPath();
      for (i = 0; i < hi; i++) { r = SKY.RD[i] * R; if (r > far || r < 2) continue; a0 = (fx < 0 ? Math.PI - SKY.AN[i] : SKY.AN[i]) + rot + sw + (b - 1) * 0.012 * E.vs; c.moveTo(px + r * Math.cos(a0), py + r * Math.sin(a0)); c.arc(px, py, r, a0, a0 + 0.012 * E.vs, E.vs < 0); }
      c.stroke();
    }
  }
}

// ---- 배율별 별상: 점 / 무리 / 원반 / 회절 고리 / 은 알갱이 뭉치
var GRN = {};
function grains(seed) {
  var g = GRN[seed]; if (g) return g;
  var n = [1600, 2400, 4000][E.tier], r = rng(seed * 7919 + 13), a = new Float32Array(n * 4), i, d, th;
  for (i = 0; i < n; i++) { d = Math.abs(gss(r)) * 0.36; th = r() * TAU; a[i * 4] = d * Math.cos(th); a[i * 4 + 1] = d * Math.sin(th); a[i * 4 + 2] = 0.6 + r() * 1.2; a[i * 4 + 3] = d; }
  return (GRN[seed] = { n: n, a: a });
}
function grainClump(c, x, y, R, seed, al, frac) {
  var g = grains(seed), a = g.a, n = Math.round(g.n * (frac == null ? 1 : frac)), i, s = Math.max(1, R / 150), b, q;
  for (b = 0; b < 3; b++) {
    c.fillStyle = pa(al * [0.95, 0.7, 0.45][b]);
    for (i = b; i < n; i += 3) { q = i * 4; if (a[q + 3] > 1.25) continue; c.fillRect(x + a[q] * R, y + a[q + 1] * R, a[q + 2] * s, a[q + 2] * s); }
  }
}
function star(c, x, y, R, Z, seed, al) {
  al = al == null ? 1 : al; if (al <= 0.004) return;
  var j = E.plate ? 0 : E.vn, g, i, wg = sseg(Z, 72, 100), wa = sseg(Z, 26, 40) * (1 - wg), wd = 1 - sseg(Z, 26, 40);
  if (j > 0) {
    g = Math.round(6 * j);
    for (i = g; i >= 1; i--) { c.fillStyle = pa(al * 0.16 * (1 - i / 7)); disc(c, x, y - E.vs * i * (3 + Math.min(40, R * 0.25)) * j, Math.max(0.8, Math.min(30, R * (Z >= 35 ? 0.4 : 0.9)))); }
    x += (h2(seed, E.fid) - 0.5) * 12 * j; y += (h2(seed + 31, E.fid) - 0.5) * 12 * j;
  }
  c.save(); c.translate(x, y); c.scale(1, 1 + 0.12 * j);
  if (wg > 0.01) grainClump(c, 0, 0, R, seed, al * wg);
  if (wa > 0.01) {
    c.fillStyle = pa(al * wa); disc(c, 0, 0, R * 0.4);
    for (i = 0; i < 3; i++) { c.strokeStyle = pa(al * wa * [0.5, 0.28, 0.14][i]); c.lineWidth = Math.max(1, R * [0.07, 0.055, 0.04][i]); ring(c, (h2(seed + i, E.fid) - 0.5) * R * 0.06 * j, 0, R * [0.62, 0.82, 1][i]); }
  }
  if (wd > 0.01) {
    if (Z >= 10) { c.fillStyle = pa(al * wd * 0.16); disc(c, 0, 0, R * 1.9); c.fillStyle = pa(al * wd * 0.3); disc(c, 0, 0, R * 1.35); }
    else if (Z >= 3) { c.fillStyle = pa(al * wd * 0.22); disc(c, 0, 0, R * 1.8); }
    c.fillStyle = pa(al * wd); disc(c, 0, 0, R);
  }
  c.restore();
}
// 배율 다섯 단계에 맞춘 크기 보간 (×1, ×4, ×15, ×50, ×120)
function zr(Z, a) { return kf(Math.log(Z), [[0, a[0]], [1.386, a[1]], [2.708, a[2]], [3.912, a[3]], [4.787, a[4]]], true); }
function poleTo(o, tx, ty) { var k = o.k || 1; o.ox = tx - E.W / 2; o.oy = ty - (E.H / 2 + k * (E.H * 0.38 - E.H / 2)); return o; }
// 파인더의 둥근 시야와 십자선 (근경)
function reticle(c, x, y, r, a, cross) {
  if (a <= 0.004) return;
  var t = E.plate ? 0 : E.vs * E.vn * 0.105;
  c.save(); c.fillStyle = da(a); c.beginPath(); c.rect(-2, -2, E.W + 4, E.H + 4); c.arc(x, y, r, 0, TAU, true); c.fill('evenodd');
  c.translate(x, y); c.rotate(t); c.strokeStyle = pa(0.5 * a); c.lineWidth = 1.5; ring(c, 0, 0, r);
  if (cross !== 0) { c.strokeStyle = pa(0.4 * a); c.lineWidth = 1; ln(c, -r, 0, -r * 0.08, 0); ln(c, r * 0.08, 0, r, 0); ln(c, 0, -r, 0, -r * 0.08); ln(c, 0, r * 0.08, 0, r); }
  c.restore();
}
// 능선과 돔 테두리 (근경, 맨눈). k가 커지면 화면 밖으로 밀려남
function ridge(c, k, a, seed) {
  var W = E.W, H = E.H, off = (k - 1) * H * 0.9, y0 = H - E.miniH - Math.max(40, H * 0.1) + off, i, n = 48, x, y;
  if (off > H * 0.5 || a <= 0.004) return;
  c.fillStyle = da(a); c.beginPath(); c.moveTo(-2, H + 2);
  for (i = 0; i <= n; i++) { x = i / n * W; y = y0 - (h2(seed || 3, i) * 0.5 + h2(seed || 3, (i / 4) | 0) * 1.2 + Math.sin(i * 0.31 + (seed || 0)) * 0.8) * H * 0.025; c.lineTo(x, y); }
  c.lineTo(W + 2, H + 2); c.closePath(); c.fill();
  c.strokeStyle = pa(0.1 * a); c.lineWidth = 1; c.stroke();
  c.fillStyle = da(a); c.beginPath(); c.moveTo(-2, -2); c.lineTo(W * 0.22 - off, -2); c.quadraticCurveTo(W * 0.02 - off, H * 0.04, -2 - off, H * 0.3); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(W + 2, -2); c.lineTo(W * 0.78 + off, -2); c.quadraticCurveTo(W * 0.98 + off, H * 0.04, W + 2 + off, H * 0.3); c.closePath(); c.fill();
}
function arrow(c, x1, y1, x2, y2, hd) {
  var a = Math.atan2(y2 - y1, x2 - x1), h = hd || 7; ln(c, x1, y1, x2, y2);
  c.beginPath(); c.moveTo(x2, y2); c.lineTo(x2 - h * Math.cos(a - 0.4), y2 - h * Math.sin(a - 0.4)); c.moveTo(x2, y2); c.lineTo(x2 - h * Math.cos(a + 0.4), y2 - h * Math.sin(a + 0.4)); c.stroke();
}
function chalk(c, s, x, y, px, a, al, seed) { // 분필 글씨: 손글씨 서체에 가루 결
  c.font = FS(px, 'p'); c.textAlign = al || 'left'; c.textBaseline = 'middle'; c.fillStyle = pa(a * 0.82); c.fillText(s, x, y);
  var w = c.measureText(s).width, x0 = al === 'center' ? x - w / 2 : al === 'right' ? x - w : x, i, n = Math.min(260, Math.round(w * px / 160));
  c.fillStyle = da(a * 0.75); for (i = 0; i < n; i++) c.fillRect(x0 + h2(seed || 5, i) * w, y - px * 0.4 + h2(seed || 5, i + 999) * px * 0.8, 1.4, 1.4);
}

// ---- 감광 숫자: 글자 꼴 안만 궤적 / 은 알갱이 / 하루 눈금으로 메움
var GM = {}, MEAS = null;
function gmask(lines, px) {
  var id = px.toFixed(0) + '|' + lines.join('/'), m = GM[id], i, w = 0, f = '700 ' + px.toFixed(0) + 'px "Space Mono","Noto Serif KR",monospace';
  if (m) return m;
  if (!MEAS) MEAS = document.createElement('canvas').getContext('2d');
  MEAS.font = f; for (i = 0; i < lines.length; i++) w = Math.max(w, MEAS.measureText(lines[i]).width);
  m = { w: Math.ceil(w + px * 0.2), lh: px * 1.0, h: Math.ceil(px * 1.0 * lines.length + px * 0.16) };
  m.cv = document.createElement('canvas'); m.cv.width = m.w; m.cv.height = m.h;
  var x = m.cv.getContext('2d'); x.font = f; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff';
  for (i = 0; i < lines.length; i++) x.fillText(lines[i], m.w / 2, px * 0.08 + m.lh * (i + 0.52));
  var d = x.getImageData(0, 0, m.w, m.h).data, N = [1600, 2400, 4000][E.tier], r = rng(px * 31 + lines.join('').length * 977 + 5), pts = new Float32Array(N * 2), n = 0, t = 0, X, Y;
  m.yt = 0; m.yb = m.h; // 글자 꼴이 실제로 차지한 위아래 끝
  for (Y = 0; Y < m.h && !t; Y++) for (X = 0; X < m.w; X += 2) if (d[(Y * m.w + X) * 4 + 3] > 128) { m.yt = Y; t = 1; break; }
  for (Y = m.h - 1, t = 0; Y >= 0 && !t; Y--) for (X = 0; X < m.w; X += 2) if (d[(Y * m.w + X) * 4 + 3] > 128) { m.yb = Y; t = 1; break; }
  t = 0;
  while (n < N && t < N * 60) { t++; X = r() * m.w; Y = r() * m.h; if (d[((Y | 0) * m.w + (X | 0)) * 4 + 3] > 128) { pts[n * 2] = X; pts[n * 2 + 1] = Y; n++; } }
  m.pts = pts; m.n = n; m.tk = -1; return (GM[id] = m);
}
function gsize(lines, cap, hmax, wmax) {
  if (!MEAS) MEAS = document.createElement('canvas').getContext('2d');
  MEAS.font = '700 100px "Space Mono","Noto Serif KR",monospace';
  var i, w = 0; for (i = 0; i < lines.length; i++) w = Math.max(w, MEAS.measureText(lines[i]).width / 100);
  return Math.max(24, Math.min(cl(E.W * 0.28, 96, cap), (wmax || E.W * 0.94) / Math.max(0.6, w), hmax / (lines.length * 1.0 + 0.16)));
}
function gback(c, m, x, y) { // 글자 꼴을 조금 부풀린 어두운 밑판 (건판 전용)
  var t = m.bk, k = 14, q;
  if (!t) { t = m.bk = document.createElement('canvas'); t.width = m.w + 2 * k; t.height = m.h + 2 * k; q = t.getContext('2d'); q.shadowColor = '#000'; q.shadowBlur = 9; q.drawImage(m.cv, k, k); q.drawImage(m.cv, k, k); q.shadowBlur = 0; q.globalCompositeOperation = 'source-in'; q.fillStyle = INK; q.fillRect(0, 0, t.width, t.height); }
  c.globalAlpha = 0.9; c.drawImage(t, x - k, y - k); c.globalAlpha = 1;
}
function giant(c, lines, cx, cy, px, e, a, style, ink) {
  if (!E.fonts || a <= 0.004 || e <= 0) return;
  var m = gmask(lines, Math.round(px)), x0 = cx - m.w / 2, y0 = cy - m.h / 2, i, n, k, b, col = ink ? ia : pa, th = cl(px * 0.05, 3, 8);
  if (style === 'trail') {
    k = Math.round(e * 48); // 궤적의 길이는 이 눈금 값으로만 정함 (다가온 방향과 상관없이 같은 그림)
    if (m.tk !== k || !m.tr) {
      if (!m.tr) { m.tr = document.createElement('canvas'); m.tr.width = m.w; m.tr.height = m.h; }
      var t = m.tr.getContext('2d'), N = [1200, 1800, 3000][E.tier], r = rng(m.w * 13 + m.h), px0 = m.w * 0.42, py0 = m.h * 2.1, rr, a0, sw, g = GA;
      GA = 1; t.globalCompositeOperation = 'source-over'; t.clearRect(0, 0, m.w, m.h);
      for (b = 0; b < 3; b++) {
        t.strokeStyle = pa([0.95, 0.7, 0.45][b]); t.lineWidth = [1.6, 1.2, 1][b]; t.beginPath();
        for (i = b; i < N; i += 3) { rr = m.h * (1.02 + r() * 1.25); a0 = -Math.PI / 2 + (r() - 0.5) * 1.5 * (m.w / m.h) / (rr / m.h) * 0.9; sw = (0.02 + 0.55 * (k / 48) * (0.4 + r() * 0.9)) * m.h / rr; t.moveTo(px0 + rr * Math.cos(a0), py0 + rr * Math.sin(a0)); t.arc(px0, py0, rr, a0, a0 + sw); }
        t.stroke();
      }
      t.globalCompositeOperation = 'destination-in'; t.drawImage(m.cv, 0, 0); m.tk = k; GA = g;
    }
    c.globalAlpha = GA * a; c.drawImage(m.tr, x0, y0); c.globalAlpha = 1; return;
  }
  n = Math.round(m.n * e);
  for (b = 0; b < 3; b++) {
    c.fillStyle = col(a * [0.95, 0.7, 0.5][b]);
    for (i = b; i < n; i += 3) {
      if (style === 'tick') c.fillRect(x0 + m.pts[i * 2], y0 + m.pts[i * 2 + 1] - th / 2, 1.2, th + (i % 5 === 0 ? th * 0.62 : 0)); // 눈금 길이는 글자 획보다 길지 않게
      else if (style === 'band') c.fillRect(x0 + m.pts[i * 2] - 2.5, y0 + m.pts[i * 2 + 1], 5 + (i % 4), 1.6);
      else { k = 1.4 + (i % 7) * 0.32; c.fillRect(x0 + m.pts[i * 2], y0 + m.pts[i * 2 + 1], k, k); }
    }
  }
}

// ---- 문턱의 충격: 스프링(초과 약 12%, 0.4초 정착)과 하늘 밀기
function ev(S, name, on, amp) {
  var s = S.sp[name]; on = on ? 1 : 0;
  if (!s) { s = S.sp[name] = { x: on, v: 0, on: on, f: -1 }; }
  if (E.plate) return on;
  if (s.f === E.fid) return s.x;
  if (s.on !== on) { s.on = on; if (S.fresh) { s.x = on; s.v = 0; } else { if (amp !== 0) E.kick = { t: E.now, a: (amp == null ? 6 : amp) * (on ? 1 : -1) }; poke(0.7); } }
  if (S.fresh) { s.x = on; s.v = 0; s.f = E.fid; return on; }
  var dt = Math.min(0.033, E.dt), k = 324, cdamp = 2 * 0.55 * 18;
  s.v += (k * (on - s.x) - cdamp * s.v) * dt; s.x += s.v * dt;
  if (Math.abs(on - s.x) < 0.0008 && Math.abs(s.v) < 0.01) { s.x = on; s.v = 0; } else poke(0.2);
  s.f = E.fid; return s.x;
}
function kickY() { if (!E.kick || E.plate) return 0; var t = E.now - E.kick.t; if (t > 0.5) { E.kick = null; return 0; } return E.kick.a * Math.exp(-9 * t) * Math.cos(20 * t); }

// ---- 라벨: 하늘 위 DOM 글자(정지 건판에서는 캔버스에 찍음)
function lb(S, k, x, y, o) {
  var L = S.lbs[k]; if (!L) return;
  o = o || {};
  if (o.t != null) o.t = String(o.t);
  if (E.plate) { // 건판: 자리만 적어 두고, 장면이 표찰을 다 놓은 뒤 plateLabels()가 한꺼번에 찍음 (서로 비키는 셈이 살아 있는 화면과 같도록)
    if (!E.plate.labels) return;
    var c = E.plate.c; L.ps = (o.t != null ? o.t : L.t) + (L.vd ? ' ' + vdt(L.vd, L.src) : ''); L.pk = !(o.ink == null ? E.ink : o.ink);
    c.font = FS(L.kind === 'deco' ? 17 : 12.5, L.kind === 'deco' ? 'p' : 's');
    L.w = c.measureText(L.ps).width + 8; L.h = L.kind === 'deco' ? 24 : 19; L.x = x; L.y = y; L.a = o.a || 'l'; L.v = o.v || 'm';
    if (L.pf !== E.plate.id) { L.pf = E.plate.id; E.plate.q.push(L); }
    return;
  }
  if (o.t != null && o.t !== L.t) { L.t = o.t; L.nt = true; }
  L.f = E.fid; L.x = x; L.y = y; L.a = o.a || 'l'; L.v = o.v || 'm'; L.s = o.s == null ? 1 : o.s; L.fit = !!o.fit;
}
function flushLabels(S, sec) {
  var k, L, x, y, s, top = E.mobile ? 40 : 44, bot = sec.vb.y1 + (E.mobile ? 2 : 6), tr;
  for (k in S.lbs) {
    L = S.lbs[k];
    if (L.nt) { L.te.textContent = L.t; L.nt = false; L.m = true; }
    if (L.f === E.fid) {
      x = L.a === 'c' ? L.x - L.w / 2 : L.a === 'r' ? L.x - L.w : L.x; y = L.v === 't' ? L.y : L.v === 'b' ? L.y - L.h : L.y - L.h / 2;
      s = L.w > E.W - 12 ? Math.min(L.s, (E.W - 12) / L.w) : L.s; // 화면보다 넓은 표찰은 줄여서 끝까지 보이게
      x = cl(x, 6, Math.max(6, E.W - L.w * (L.fit || s < L.s ? Math.min(1, s) : 1) - 6)); y = cl(y, top, Math.max(top, bot - L.h));
      tr = 'translate3d(' + Math.round(x) + 'px,' + Math.round(y) + 'px,0)' + (s !== 1 ? ' scale(' + s.toFixed(3) + ')' : '');
      if (tr !== L.tr) { L.el.style.transform = tr; L.tr = tr; }
      if (!L.on) { L.el.classList.add('on'); L.on = true; }
    } else if (L.on) { L.el.classList.remove('on'); L.on = false; }
  }
}
function lbOn(L) { return !!L && (E.plate ? L.pf === E.plate.id : L.f === E.fid); } // 이번 프레임(건판)에 놓인 표찰인가
function plateLabels() { // 건판의 표찰: 밑을 바탕색으로 깔아 별의 궤적 위에서도 읽히게 하고, 거대한 숫자의 이름표는 덮지 않음
  var P = E.plate, c = P.c, q = P.cap, i, L, x, y;
  for (i = 0; i < P.q.length; i++) {
    L = P.q[i];
    x = cl(L.a === 'c' ? L.x - L.w / 2 : L.a === 'r' ? L.x - L.w : L.x, 0, Math.max(0, E.W - L.w)); y = cl(L.v === 't' ? L.y : L.v === 'b' ? L.y - L.h : L.y - L.h / 2, 1, Math.max(1, E.H - L.h - 1));
    if (q && x < q.x1 + 4 && x + L.w > q.x0 - 4 && y < q.y1 + 2 && y + L.h > q.y0 - 2) y = y + L.h / 2 < (q.y0 + q.y1) / 2 ? q.y0 - 4 - L.h : q.y1 + 4;
    c.font = FS(L.kind === 'deco' ? 17 : 12.5, L.kind === 'deco' ? 'p' : 's'); c.textAlign = 'left'; c.textBaseline = 'middle';
    c.fillStyle = (L.pk ? ia : pa)(0.82); c.fillRect(x, y, L.w, L.h);
    c.fillStyle = (L.pk ? pa : ia)(L.kind === 's' ? 0.5 : 0.95); c.fillText(L.ps, x + 4, y + L.h / 2);
  }
}
function lbHit(S, a, b) { // 이번 프레임에 놓인 두 표찰이 겹치는지 (2px 여유)
  var A = S.lbs[a], B = S.lbs[b], ax, ay, bx, by;
  if (!lbOn(A) || !lbOn(B)) return false;
  ax = A.a === 'c' ? A.x - A.w / 2 : A.a === 'r' ? A.x - A.w : A.x; ay = A.v === 't' ? A.y : A.v === 'b' ? A.y - A.h : A.y - A.h / 2;
  bx = B.a === 'c' ? B.x - B.w / 2 : B.a === 'r' ? B.x - B.w : B.x; by = B.v === 't' ? B.y : B.v === 'b' ? B.y - B.h : B.y - B.h / 2;
  return ax < bx + B.w + 2 && bx < ax + A.w + 2 && ay < by + B.h + 2 && by < ay + A.h + 2;
}
function lbCap(S, ks, dir) { // 표찰(묶음)이 거대한 숫자의 이름표를 덮게 되면 묶음째 위(dir<0)나 아래(dir>0)로, 0이면 가까운 쪽으로 비킴. 이름표가 떠오르는 만큼만 움직임
  var q = E.plate ? E.plate.cap : S.cap, qa = q && q.a != null ? q.a : 1, i, L, x, y, x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, dy;
  if (!q || qa < 0.05) return;
  if (typeof ks === 'string') ks = [ks];
  for (i = 0; i < ks.length; i++) {
    L = S.lbs[ks[i]]; if (!lbOn(L)) continue;
    x = L.a === 'c' ? L.x - L.w / 2 : L.a === 'r' ? L.x - L.w : L.x; y = L.v === 't' ? L.y : L.v === 'b' ? L.y - L.h : L.y - L.h / 2;
    x0 = Math.min(x0, x); x1 = Math.max(x1, x + L.w); y0 = Math.min(y0, y); y1 = Math.max(y1, y + L.h);
  }
  if (x0 > q.x1 + 4 || x1 < q.x0 - 4 || y0 > q.y1 + 2 || y1 < q.y0 - 2) return;
  dy = dir < 0 || (!dir && y1 - q.y0 < q.y1 - y0) ? q.y0 - 4 - y1 : q.y1 + 4 - y0; dy *= sseg(qa, 0.05, 0.4);
  for (i = 0; i < ks.length; i++) { L = S.lbs[ks[i]]; if (lbOn(L)) L.y += dy; }
}
function ro(S, html) { if (E.plate || S.roH === html || !S.roEl) return; S.roH = html; S.roEl.innerHTML = html; if (S.roQ) poke(0.15); } // 읽기 창 자리를 묻는 장면은 글이 바뀐 다음 프레임에 표찰을 다시 놓음
function roBox(S) { // 읽기 창이 차지한 자리: 표찰이 그 밑으로 들어가지 않게 장면이 물어봄 (글이 바뀔 때만 다시 잼)
  var e = S.roEl; S.roQ = true; if (E.plate || !e || !S.roH) return { x: E.W, b: 0 };
  if (!S.roB || S.roB.h !== S.roH || S.roB.W !== E.W) S.roB = { h: S.roH, W: E.W, x: e.offsetLeft, b: e.offsetTop + e.offsetHeight };
  return S.roB;
}
function setAlt(s) { if (E.plate || s === E.alt) return; E.alt = s; if (E.now - (E.altT || 0) < 0.3) { E.altP = true; return; } E.altT = E.now; E.altP = false; CN.setAttribute('aria-label', s); }
function srcName(n) { var s = D.SRC[n]; return s ? s.title : ''; }
function srcLinks(a) { return a.map(function (n) { return '<a class="sref" href="#s' + n + '">' + n + '</a>'; }).join(''); }

// ---- 장면 그리기 (원경 → 중경 → 근경). 장면 표는 자료이고 이 보간기 하나가 읽음
function skyOf(sc, p, S) {
  var Z = zoomOf(sc, p), o = sc.sky ? sc.sky(p, S, Z) : {};
  if (o.k == null) o.k = kf45(Z); if (o.rot == null) o.rot = 0; if (o.a == null) o.a = 1; if (o.lim == null) o.lim = 0; if (o.ox == null) o.ox = 0; if (o.oy == null) o.oy = 0;
  if (sc.flip) { o.flip = true; o.rot += E.rot2 || 0; } return o;
}
// 밤 번호: 궤적으로 메운 큰 숫자
function nightNo(c, no, P, p, b) {
  var e = seg(p, P[0], P[1]), a = Math.min(sseg(p, P[0], P[0] + 0.015), 1 - sseg(p, P[1] + 0.02, P[1] + 0.07));
  if (a > 0) giant(c, [no], b.cx, b.cy, gsize([no], 420, b.h * 0.9), Math.max(0.02, e), a * 0.9, 'trail');
}
function bigOf(c, sc, S, p, b) { // 확정의 문턱에서 떠오르는 거대한 숫자와 그 이름표
  var g = sc.big, q = g.P, bd = E.plate && E.plate.band, bb = bd || (g.box ? g.box(b, p) : b), ik = g.ink, e = seg(p, q[0], q[1]), a = Math.min(sseg(p, q[0], q[0] + 0.012), 1 - sseg(p, q[2], q[3])), px, cy, m, bk, sy, sp, sa, sw;
  if (E.plate && E.plate.labels && p >= 1 && g.stay !== false) { e = 1; a = 1; ik = !!g.inkStay; } // 정지 건판에는 최종 값이 찍혀 있음
  if (E.plate) E.plate.cap = null; else S.cap = null;
  if (a <= 0) return;
  px = gsize(g.t, 520, bb.h * 0.8, g.box || bd ? bb.w * 0.96 : 0); cy = bb.cy - (g.sub ? px * 0.07 : 0); m = E.fonts ? gmask(g.t, Math.round(px)) : null; bk = E.plate && E.plate.labels && g.back && m;
  if (bk) gback(c, m, bb.cx - m.w / 2, cy - m.h / 2); // 건판: 빽빽한 궤적 위에서도 최종 값이 읽히게 글자 꼴만큼 바탕을 가라앉힘
  giant(c, g.t, bb.cx, cy, px, e, a * (g.al || 0.92), g.style || 'grain', ik);
  if (g.sub && m) {
    sy = cy - m.h / 2 + m.yb + Math.max(17, px * 0.075); sp = Math.max(13, Math.min(22, px * 0.1)); sa = a * sseg(e, 0.3, 0.8);
    c.font = FS(sp, 's'); sw = c.measureText(g.sub).width / 2;
    if (bk) { c.fillStyle = (ik ? pa : ia)(0.82); c.fillRect(bb.cx - sw - 8, sy - sp * 0.72, sw * 2 + 16, sp * 1.44); }
    tx(c, g.sub, bb.cx, sy, sp, 's', (ik ? ia : pa)(sa), 'center', 'middle');
    if (E.plate) E.plate.cap = { x0: bb.cx - sw, x1: bb.cx + sw, y0: sy - sp * 0.62, y1: sy + sp * 0.62 }; // 건판에 찍는 표찰도 이 자리를 비켜 감
    else S.cap = { f: E.fid, a: sa, x0: bb.cx - sw, x1: bb.cx + sw, y0: sy - sp * 0.62, y1: sy + sp * 0.62 }; // 거대한 숫자의 이름표 자리(표찰이 덮지 않게 장면이 물어봄)
  }
}
function farOf(c, sc, S, p, o) {
  var b = E.vb;
  o.rot += E.P * TAU * 2;
  if (!o.hide) sky(c, o);
  if (sc.no && sc.noP) nightNo(c, sc.no, sc.noP, p, b);
  if (sc.far) sc.far(c, p, S, o);
  if (sc.big && !(E.plate && E.plate.band)) bigOf(c, sc, S, p, b);
}
function drawScene(sec, sc, S, pf, pm, pn, doFar, doMid, al) {
  var ky = kickY(), d = E.dpr, c;
  E.vb = sec.vb; E.tilt = E.vs * E.vn * 0.105; GA = al == null ? 1 : al;
  if (doFar) { c = cF; c.setTransform(d, 0, 0, d, 0, ky * d * 0.6); if (al == null) { c.fillStyle = INK; c.fillRect(-2, -12, E.W + 4, E.H + 24); } farOf(c, sc, S, pf, skyOf(sc, pf, S)); }
  if (doMid) { c = cN; c.setTransform(d, 0, 0, d, 0, ky * d); if (al == null) c.clearRect(-2, -12, E.W + 4, E.H + 24); if (sc.mid) sc.mid(c, pm, S, zoomOf(sc, pm)); if (sc.near) sc.near(c, pn, S, zoomOf(sc, pn)); }
  GA = 1;
}
function lerpSky(a, b, t) {
  return { k: Math.exp(lerp(Math.log(a.k), Math.log(b.k), t)), rot: lerp(a.rot, b.rot, t), a: lerp(a.a, b.a, t), lim: lerp(a.lim, b.lim, t), ox: lerp(a.ox, b.ox, t), oy: lerp(a.oy, b.oy, t), flip: t < 0.5 ? a.flip : b.flip, hide: t < 0.5 ? a.hide : b.hide };
}
function drawHead(sec, doFar, doMid) {
  var prev = SEC[sec.i - 1], next = SEC[sec.i + 1], d = E.dpr, t = cl((sec.pf - 0.278) / 0.444, 0, 1), tm = cl((sec.pm - 0.278) / 0.444, 0, 1), o, a, b;
  var ps = prev && prev.kind === 'pin' ? SC[prev.sc] : null, ns = next && next.kind === 'pin' ? SC[next.sc] : null;
  if (doFar) {
    cF.setTransform(d, 0, 0, d, 0, 0); cF.fillStyle = INK; cF.fillRect(0, 0, E.W, E.H);
    E.vb = (next || sec).vb;
    a = ps ? skyOf(ps, 1, st(prev.sc)) : null; b = ns ? skyOf(ns, 0, st(next.sc)) : null;
    o = a && b ? lerpSky(a, b, sm(t)) : (b || a || { k: 1, rot: 0, a: 1, lim: 0, ox: 0, oy: 0 });
    var md = sm((1 - Math.abs(t - 0.5) * 2) / 0.6);
    o.hide = false; o.a = lerp(o.a, 1, md); o.lim = lerp(o.lim, 0, md); o.rot += E.P * TAU * 2; sky(cF, o);
  }
  if (doMid) {
    cN.setTransform(d, 0, 0, d, 0, 0); cN.clearRect(0, 0, E.W, E.H);
    var S2;
    if (ps && tm < 0.4) { S2 = st(prev.sc); S2.fresh = true; E.vb = prev.vb; GA = 1 - sm(tm / 0.4); if (ps.mid) ps.mid(cN, 1, S2, zoomOf(ps, 1)); if (ps.near) ps.near(cN, 1, S2, zoomOf(ps, 1)); S2.fresh = false; }
    if (ns && tm > 0.6) { S2 = st(next.sc); S2.fresh = true; E.vb = next.vb; GA = sm((tm - 0.6) / 0.4); if (ns.mid) ns.mid(cN, 0, S2, zoomOf(ns, 0)); if (ns.near) ns.near(cN, 0, S2, zoomOf(ns, 0)); S2.fresh = false; }
    GA = 1; E.ink = false;
  }
}
// 핀 무대의 DOM: 슬릿의 날, 배율 표시, 라벨
function slit(sec, S) { // 슬릿의 두 날: 구간 처음에 열리고 끝에 닫힘. 첫 밤의 날은 표지의 창 틈(앞 칸 머리)이 벌어진 만큼에서 이어 받음
  var p = sec.pn, o0 = sec.open0 || 0, o = 1, b, t, h = o0 && sec.i > 0 ? SEC[sec.i - 1] : null, on = p >= 0.06 && (!sec.closeE || p < 0.94);
  if (h && h.kind === 'head' && h.on) o0 *= sseg(h.pn, 0.56, 1);
  if (sec.openS) o = Math.min(o, o0 + (1 - o0) * sseg(p, 0, 0.06));
  if (sec.closeE) o = Math.min(o, 1 - sseg(p, 0.94, 1));
  if (!sec.openS && !sec.closeE) o = 1;
  b = sec.openS ? (ev(S, '_slit', on, 5) - (on ? 1 : 0)) * 14 : 0;
  t = (o * 101).toFixed(2) + '%';
  if (sec.bt !== t + b.toFixed(1)) { sec.bt = t + b.toFixed(1); sec.bl.style.transform = 'translate3d(calc(-' + t + ' - ' + b.toFixed(1) + 'px),0,0)'; sec.br.style.transform = 'translate3d(calc(' + t + ' + ' + b.toFixed(1) + 'px),0,0)'; }
  return o;
}
function domPin(sec, sc, S) {
  var o = slit(sec, S), mg = magName(zoomOf(sc, sec.pm)); if (sc.mag) mg = sc.mag(sec.pm, S) || mg;
  if (mg !== sec.mg) { sec.mg = mg; sec.mgEl.textContent = mg; }
  if (E.ink !== sec.inkOn) { sec.inkOn = E.ink; sec.st.classList.toggle('on-paper', E.ink); }
  var open = o > 0.5; if (open !== sec.ui) { sec.ui = open; sec.st.classList.toggle('open', open); }
  var out = sec.top > 2 || sec.top < -(sec.hh - E.H) - 2; if (out !== sec.out) { sec.out = out; sec.st.classList.toggle('out', out); }
}
function draw(sec, doFar, doMid) {
  var sc, S;
  E.ink = sec.kind === 'pin' && !doMid ? !!sec.inkOn : false;
  if (sec.kind === 'pin') {
    sc = SC[sec.sc]; S = st(sec.sc); S.fresh = sec.enter; E.sec = sec; sec.sp = -1;
    drawScene(sec, sc, S, sec.pf, sec.pm, sec.pn, doFar, doMid);
    E.vb = sec.vb; if (sc.lab) sc.lab(sec.pm, S, zoomOf(sc, sec.pm));
    domPin(sec, sc, S); flushLabels(S, sec);
    if (sc.alt) setAlt(sc.alt(sec.pm, S));
    sec.enter = false; S.fresh = false;
  } else if (sec.kind === 'head') { drawHead(sec, doFar, doMid); setAlt('칸 머리. 창 틈으로 일주 운동하는 별밭이 보임.'); }
  if (typeof miniDay === 'function') miniDay(E.ink);
}
// 지금 장면이 아닌 핀 무대: 화면 가장자리에 걸친 날·이름표·바탕이 그 구간 끝(p = 0 또는 1)의 차림이 되게 함.
// 따라잡기를 기다리지 않고 바로 맞추므로, 밤을 떠난 방향과 빠르기에 상관없이 같은 자리면 같은 화면
var DCX = null;
function settle(sec) {
  var sc = SC[sec.sc], S = st(sec.sc), p = sec.pt, sv = { ink: E.ink, vb: E.vb, sec: E.sec, f: cF, n: cN }, cv;
  if (!DCX) { cv = document.createElement('canvas'); cv.width = cv.height = 2; DCX = cv.getContext('2d'); }
  sec.pn = sec.pm = sec.pf = p; sec.sp = p;
  S.fresh = true; E.sec = sec; E.ink = false; cF = cN = DCX; // 그림은 버리는 캔버스에: 장면이 정하는 바탕(종이/먹)과 스프링의 끝 상태만 얻음
  try { drawScene(sec, sc, S, p, p, p, true, true); domPin(sec, sc, S); } finally { cF = sv.f; cN = sv.n; S.fresh = false; E.ink = sv.ink; E.vb = sv.vb; E.sec = sv.sec; }
}
function domFlow() { // 칸 머리의 손글씨와 뒷면의 연필, 돔 단면 (transform만)
  var i, s, t, o, nx;
  for (i = 0; i < SEC.length; i++) {
    s = SEC[i]; if (!s.on) continue;
    if (s.kind === 'head') {
      t = (sseg(s.pn, 0.2, 0.56) * 101).toFixed(1); if (t !== s.pt2) { s.pt2 = t; if (s.pen) s.pen.style.transform = 'translate3d(' + t + '%,0,0)'; }
      if (s.open0) { // 표지의 창 틈이 벌어짐. 좁은 화면에서는 아래 틈의 두 쪽만 움직임 (글 칸은 화면 폭이라 밀면 넘침)
        o = (s.open0 * sseg(s.pn, 0.56, 1) * 101).toFixed(2); t = o + (E.mobile ? 'm' : 'w');
        if (t !== s.o2) { s.o2 = t; s.pl.forEach(function (e) { e.style.transform = E.mobile && e.classList.contains('hp') ? 'none' : 'translate3d(-' + o + '%,0,0)'; }); s.pr.forEach(function (e) { e.style.transform = E.mobile && e.classList.contains('hp') ? 'none' : 'translate3d(' + o + '%,0,0)'; }); }
        nx = SEC[i + 1]; if (nx && nx.kind === 'pin' && nx.on && nx.bl) slit(nx, st(nx.sc)); // 바로 아래 첫 밤의 슬릿 날도 같은 틈으로
      }
    } else if (s.kind === 'back' && typeof backFlow === 'function') backFlow(s);
  }
}

// ---- 정지 건판: 같은 엔진으로 한 장면의 한 순간을 찍어 그림으로 넘김
var PLC = null;
var PLN = 0;
function plate(id, p, w, h, scale, labels, band) {
  var sc = SC[id], S = st(id), sec = BY[id], sv = { W: E.W, H: E.H, S: E.S, R: E.R, vb: E.vb, mobile: E.mobile, miniH: E.miniH, P: E.P, ink: E.ink };
  if (!PLC) PLC = document.createElement('canvas');
  PLC.width = Math.round(w * scale); PLC.height = Math.round(h * scale);
  var c = PLC.getContext('2d'); c.setTransform(scale, 0, 0, scale, 0, 0); c.fillStyle = INK; c.fillRect(0, 0, w, h);
  E.W = w; E.H = h; E.S = Math.min(w, h); E.R = Math.hypot(w * 0.5, h * 0.62) * 1.03; E.miniH = 0; E.mobile = w <= 700; E.ink = false;
  E.P = sec ? sec.P0 + (sec.P1 - sec.P0) * p : 0;
  var m = w <= 700 ? 8 : 16, vb = { x0: m, y0: m + 6, x1: w - m, y1: h - m - 4 - (band || 0) }; vb.w = vb.x1 - vb.x0; vb.h = vb.y1 - vb.y0; vb.cx = (vb.x0 + vb.x1) / 2; vb.cy = (vb.y0 + vb.y1) / 2; vb.s = Math.min(vb.w, vb.h);
  E.vb = vb; E.plate = { c: c, labels: !!labels, id: ++PLN, q: [], cap: null, band: band ? { cx: w / 2, cy: h - m - band / 2, w: w - 2 * m, h: band } : null }; GA = 1;
  try {
    if (sc.relay) sc.relay(S);
    farOf(c, sc, S, p, skyOf(sc, p, S)); E.vb = vb;
    if (sc.mid) sc.mid(c, p, S, zoomOf(sc, p)); if (sc.near) sc.near(c, p, S, zoomOf(sc, p));
    if (band && sc.big) bigOf(c, sc, S, p, vb); // 좁은 건판: 장면을 다 그린 뒤 아래 여백에 최종 값을 찍음
    if (sc.lab) sc.lab(p, S, zoomOf(sc, p));
    plateLabels();
  } finally {
    E.plate = null; E.W = sv.W; E.H = sv.H; E.S = sv.S; E.R = sv.R; E.vb = sv.vb; E.mobile = sv.mobile; E.miniH = sv.miniH; E.P = sv.P; E.ink = sv.ink;
    if (sc.relay) sc.relay(S);
  }
  return PLC.toDataURL('image/jpeg', 0.9);
}

// ---- 치수: 너비가 바뀔 때와 서체가 준비된 뒤에 다시 잼
function vbOf(sec) { // 좁은 화면: 읽기 창 줄 수(rl)만큼 장면이 아래에서 시작
  var W = E.W, H = E.H, m = E.mobile, rl = sec && SC[sec.sc] && SC[sec.sc].rl || 2, top = m ? 56 + Math.ceil(16.675 * rl) : 60, sh = sec ? sec.stripH || 0 : 0, bot = m ? E.miniH + 57 + sh + 8 : E.miniH + Math.max(sh, 60) + 22,
    x0 = m ? 10 : 28, x1 = W - x0, y1 = Math.max(top + 180, H - bot), b = { x0: x0, y0: top, x1: x1, y1: y1 };
  b.w = x1 - x0; b.h = y1 - top; b.cx = (x0 + x1) / 2; b.cy = (top + y1) / 2; b.s = Math.min(b.w, b.h); return b;
}
function layout() {
  var r = CF.getBoundingClientRect(), w = Math.round(r.width), h = Math.round(r.height), wch = w !== E.W, i, s, k, L, d;
  if (!w || !h) return;
  E.W = w; E.H = h; E.S = Math.min(w, h); E.mobile = w <= 720; E.miniH = E.mobile ? 48 : 72; E.R = Math.hypot(w * 0.5, h * 0.62) * 1.03;
  d = E.dpr = Math.min(2, window.devicePixelRatio || 1);
  if (CF.width !== Math.round(w * d) || CF.height !== Math.round(h * d)) { CF.width = CN.width = Math.round(w * d); CF.height = CN.height = Math.round(h * d); }
  var top0 = window.scrollY, de = document.documentElement; E.docH = Math.max(1, de.scrollHeight - h); E.sy = top0;
  for (i = 0; i < SEC.length; i++) {
    s = SEC[i]; r = s.el.getBoundingClientRect(); s.P0 = cl((r.top + top0) / E.docH, 0, 1); s.P1 = cl((r.top + top0 + r.height - h) / E.docH, 0, 1);
    k = SC[s.sc] && SC[s.sc].rl || 2; if (s.kind === 'pin' && s.rl !== k) { s.rl = k; s.el.style.setProperty('--rl', k); }
    s.stripH = s.strip ? s.strip.offsetHeight : 0; s.vb = vbOf(s);
    if (s.kind === 'pin') { var S = st(s.sc); for (k in S.lbs) { L = S.lbs[k]; L.w = L.el.offsetWidth; L.h = L.el.offsetHeight; L.tr = ''; } }
  }
  E.rot2 = BY.t2 ? -0.25 - TAU * 2 * BY.t2.P1 : -0.25; // 돔이 돈 뒤의 하늘: 은하수 띠가 대각선으로 놓이는 각
  if (wch) for (k in SC) if (SC[k].relay) { E.vb = BY[k] ? BY[k].vb : null; SC[k].relay(st(k)); }
  if (typeof miniLayout === 'function') miniLayout();
  E.dirty = true;
}
function measureLabels(sec) { var S = st(sec.sc), k, L; for (k in S.lbs) { L = S.lbs[k]; if (L.m) { L.w = L.el.offsetWidth; L.h = L.el.offsetHeight; L.m = false; L.tr = ''; } } }

// ---- 루프 하나: 읽기를 앞머리에 몰고, 쓰기는 그 뒤
function frame(ts) {
  requestAnimationFrame(frame);
  var now = ts / 1000, raw = now - E.now, dt = cl(raw, 0.001, 0.05), i, s, r, cur = null, H = E.H, fm = false, mm = false, dm = false, e, v, vn;
  if (!E.live) { E.now = now; return; }
  if (raw > 0.02 && raw < 0.2 && E.busy) { if (++E.slow >= 10) { E.slow = 0; if (E.tier > 0) { E.tier--; buildSky(); GRN = {}; GM = {}; for (i in SC) if (SC[i].relay) { E.vb = BY[i] ? BY[i].vb : E.vb; SC[i].relay(st(i)); } E.dirty = true; } } } else E.slow = 0;
  E.now = now; E.dt = dt; E.fid++;
  if (E.still) { E.busy = false; if (typeof stillFrame === 'function') stillFrame(); return; }
  if (E.jump) { E.jump = false; E.sy0 = E.sy; E.vel = 0; E.P = cl(E.sy / E.docH, 0, 1); for (i = 0; i < SEC.length; i++) SEC[i].fresh = true; }
  for (i = 0; i < SEC.length; i++) {
    s = SEC[i]; if (!s.on) continue;
    r = s.el.getBoundingClientRect(); s.top = r.top; s.hh = r.height;
    s.pt = s.kind === 'pin' ? cl(-r.top / Math.max(1, r.height - H), 0, 1) : cl((H - r.top) / (H + r.height), 0, 1);
    if (r.top <= H / 2 && r.top + r.height > H / 2) cur = s;
  }
  if (cur && cur.kind === 'pin') measureLabels(cur);
  v = (E.sy - E.sy0) / dt; E.sy0 = E.sy; E.vel += (v - E.vel) * (1 - Math.exp(-dt / 0.13));
  vn = Math.min(1, Math.abs(E.vel) / 2600); if (vn < 0.004) { vn = 0; } E.vn = vn; E.vs = E.vel < 0 ? -1 : 1;
  E.Pt = cl(E.sy / E.docH, 0, 1); if (E.P !== E.Pt) { E.P += (E.Pt - E.P) * (1 - Math.exp(-dt / 0.2)); if (Math.abs(E.Pt - E.P) < 0.00002) E.P = E.Pt; fm = true; }
  for (i = 0; i < SEC.length; i++) {
    s = SEC[i]; if (!s.on) continue;
    if (s.fresh) { s.pn = s.pm = s.pf = s.pt; s.fresh = false; s.enter = true; fm = mm = true; continue; }
    // 따라잡기의 마지막 프레임(목표 값에 딱 붙는 프레임)까지 그려야, 멈춘 화면이 다가온 방향과 상관없이 p만으로 정해짐
    e = s.pt - s.pn; if (e) { if (Math.abs(e) < 0.0005) s.pn = s.pt; else s.pn += e * (1 - Math.exp(-dt / 0.08)); dm = true; if (s === cur) mm = true; }
    e = s.pt - s.pm; if (e) { if (Math.abs(e) < 0.0005) s.pm = s.pt; else s.pm += e * (1 - Math.exp(-dt / 0.12)); if (s === cur) mm = true; }
    e = s.pt - s.pf; if (e) { if (Math.abs(e) < 0.0005) s.pf = s.pt; else s.pf += e * (1 - Math.exp(-dt / 0.20)); if (s === cur) fm = true; }
  }
  var force = vn > 0 || E.vn0 > 0 || now < E.anim || E.dirty || cur !== E.cur; E.vn0 = vn; // 속도 효과가 0으로 돌아온 프레임도 한 번 더 그림
  E.busy = force || fm || mm;
  if (cur !== E.cur) { if (E.cur && E.cur.kind === 'pin') leave(E.cur); if (cur) cur.enter = true; E.cur = cur; E.nc = (E.nc || 0) + 1; }
  for (i = 0; i < SEC.length; i++) { s = SEC[i]; if (s.on && s.kind === 'pin' && s !== cur && s.sp !== s.pt) settle(s); } // 화면에 걸친 이웃 무대는 구간 끝의 차림으로
  if (cur && E.busy) draw(cur, force || fm, force || mm);
  if (E.busy || dm) domFlow();
  if (E.altP && now - E.altT > 0.3) { var a = E.alt; E.alt = null; setAlt(a); }
  if (typeof miniFrame === 'function') miniFrame(E.busy);
  E.dirty = false;
}
function leave(sec) { var S = st(sec.sc), sc = SC[sec.sc]; if (S.grab) setGrab(S, sec, false); if (sc.up) sc.up(S); }
function setGrab(S, sec, on) { S.grab = on; sec.st.classList.toggle('grab', on); var b = $('[data-c="grab"]', sec.el); if (b) { b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.textContent = on ? b.dataset.on : b.dataset.off; } poke(); }

// ---- 손: Pointer Events 한 경로. 가로 끌기는 pan-y 안에서, 세로 끌기는 '조작 중'에만
var PT = null;
function bindStage(sec) {
  var sc = SC[sec.sc], S = st(sec.sc), el = sec.st;
  function xy(e) { var r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  el.addEventListener('pointerdown', function (e) {
    if (E.still || e.target.closest('button,input,a,label,select,.ctl,.ro')) return;
    var q = xy(e); PT = { id: e.pointerId, x0: q[0], y0: q[1], x: q[0], y: q[1], drag: false, sec: sec };
    if (S.grab) { try { el.setPointerCapture(e.pointerId); } catch (err) {} }
    if (sc.down) sc.down(q[0], q[1], S); poke();
  });
  el.addEventListener('pointermove', function (e) {
    if (!PT || PT.id !== e.pointerId || PT.sec !== sec) return;
    var q = xy(e), dx = q[0] - PT.x, dy = q[1] - PT.y;
    if (!PT.drag && (Math.abs(q[0] - PT.x0) > 6 || (S.grab && Math.abs(q[1] - PT.y0) > 6))) PT.drag = true;
    if (PT.drag) { if (S.grab && sc.vdrag) sc.vdrag(dy, S); else if (sc.drag && Math.abs(q[0] - PT.x0) >= Math.abs(q[1] - PT.y0)) sc.drag(dx, S, q[0], q[1]); PT.x = q[0]; PT.y = q[1]; poke(); }
  });
  function end(e, cancel) {
    if (!PT || PT.id !== e.pointerId || PT.sec !== sec) return;
    var q = xy(e); if (!cancel && !PT.drag && Math.hypot(q[0] - PT.x0, q[1] - PT.y0) < 10 && sc.tap) sc.tap(q[0], q[1], S);
    if (sc.up) sc.up(S); PT = null; poke();
  }
  el.addEventListener('pointerup', function (e) { end(e, false); });
  el.addEventListener('pointercancel', function (e) { end(e, true); });
  $$('[data-c]', sec.el).forEach(function (n) {
    var k = n.dataset.c;
    if (n.tagName === 'INPUT') {
      S.h[k] = +n.value; S.inp = S.inp || {}; S.inp[k] = n;
      n.addEventListener('input', function () { S.h[k] = +n.value; S.touched[k] = true; if (sc.on) sc.on(k, S); poke(); });
      n.addEventListener('keydown', function (e) { if (e.key === 'Enter') { S.touched[k] = true; if (sc.on) sc.on(k, S); poke(); } else if (sc.key) sc.key(k, S, e); });
      if (n.dataset.wheel) { n.addEventListener('focus', function () { wheelOn(n, S, sc, k, true); }); n.addEventListener('blur', function () { wheelOn(n, S, sc, k, false); }); }
    } else if (k === 'grab') n.addEventListener('click', function () { setGrab(S, sec, !S.grab); });
    else {
      n.addEventListener('click', function (e) { if (sc.act) sc.act(k, S, e); poke(); });
      n.addEventListener('focus', function (e) { if (sc.focus) sc.focus(k, S, e); poke(); });
      if (n.dataset.hold) {
        n.addEventListener('pointerdown', function () { if (sc.hold) sc.hold(true, S); poke(); }); n.addEventListener('pointerup', function () { if (sc.hold) sc.hold(false, S); }); n.addEventListener('pointerleave', function () { if (sc.hold) sc.hold(false, S); }); n.addEventListener('pointercancel', function () { if (sc.hold) sc.hold(false, S); });
        n.addEventListener('keydown', function (e) { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat && sc.hold) { sc.hold(true, S); poke(); } }); n.addEventListener('keyup', function (e) { if ((e.key === ' ' || e.key === 'Enter') && sc.hold) sc.hold(false, S); }); n.addEventListener('blur', function () { if (sc.hold) sc.hold(false, S); });
      }
    }
  });
}
function setH(S, k, v) { var n = S.inp && S.inp[k]; if (n) { v = cl(v, +n.min, +n.max); n.value = v; S.h[k] = +n.value; } else S.h[k] = v; S.touched[k] = true; poke(); }
// 휠은 다이얼을 눌러 '조작 중'일 때만: 다이얼을 감싼 상자가 스스로 구르고 그 양을 읽음 (페이지 스크롤은 건드리지 않음)
function wheelOn(n, S, sc, k, on) {
  var box = n.closest('.wheel'); if (!box) return;
  box.classList.toggle('grab', on); if (!on) return;
  box.scrollTop = 2000; box._y = 2000;
  if (!box._b) { box._b = true; box.addEventListener('scroll', function () {
    if (!box.classList.contains('grab')) return;
    var d = box.scrollTop - box._y; if (!d) return;
    setH(S, k, S.h[k] + d / 400 * (+n.max - +n.min)); if (sc.on) sc.on(k, S);
    if (box.scrollTop < 400 || box.scrollTop > 3600) box.scrollTop = 2000; box._y = box.scrollTop;
  }, { passive: true }); }
}
