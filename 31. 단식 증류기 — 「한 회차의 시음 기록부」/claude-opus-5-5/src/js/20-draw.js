// ── 그리기 도구(월드 좌표) ─────────────────────────────────────────────
const F = {
  serif: '"Gowun Batang","AppleMyungjo","Batang",serif',
  mono: '"Nanum Gothic Coding","D2Coding",monospace',
  chalk: '"Gaegu","Gowun Batang",serif',
  sten: '"Stardos Stencil","Nanum Gothic Coding",monospace'
};
const lw = (g, px) => { g.c.lineWidth = px * g.px; };
function line(g, x0, y0, x1, y1, col, px = 1) { const c = g.c; c.strokeStyle = col; lw(g, px); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); }
function rect(g, x, y, w, h, col) { g.c.fillStyle = col; g.c.fillRect(x, y, w, h); }
function srect(g, x, y, w, h, col, px = 1) { g.c.strokeStyle = col; lw(g, px); g.c.strokeRect(x, y, w, h); }
function circ(g, x, y, r, col) { const c = g.c; c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
function scirc(g, x, y, r, col, px = 1, a0 = 0, a1 = TAU) { const c = g.c; c.strokeStyle = col; lw(g, px); c.beginPath(); c.arc(x, y, r, a0, a1); c.stroke(); }
function poly(g, pts, col, close = true) { const c = g.c; c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); if (close) c.closePath(); c.fillStyle = col; c.fill(); }
// 화면 안에 들었는가(월드 사각형)
const inView = (g, x0, y0, x1, y1, m = 0) => x1 >= g.x0 - m && x0 <= g.x1 + m && y1 >= g.y0 - m && y0 <= g.y1 + m;
// 픽셀 크기 → 월드
const pw = (g, px) => px * g.px;

// 월드 좌표의 글자(화면 px로 다시 그린다: 늘리지 않음)
function wtext(g, str, x, y, hW, fam, col, align = 'left', base = 'alphabetic', weight = '400', maxPx = 900) {
  const px = hW * g.k; if (px < 1.6 || px > maxPx) return false;
  const c = g.c, d = g.d;
  c.save(); c.setTransform(d, 0, 0, d, d * (g.ox + x * g.k), d * (g.oy + y * g.k));
  c.font = `${weight} ${px.toFixed(2)}px ${fam}`; c.textAlign = align; c.textBaseline = base; c.fillStyle = col; c.fillText(str, 0, 0); c.restore();
  return true;
}
// 10의 거듭제곱(지수를 작게 올려 그린다: 글꼴의 위첨자 글리프에 기대지 않음)
function wpow(g, e, x, y, hW, fam, col, align = 'left') {
  const px = hW * g.k; if (px < 1.6 || px > 900) return false;
  const c = g.c, d = g.d, ep = px * 0.62;
  c.save(); c.setTransform(d, 0, 0, d, d * (g.ox + x * g.k), d * (g.oy + y * g.k)); c.fillStyle = col; c.textBaseline = 'alphabetic'; c.textAlign = 'left';
  c.font = `400 ${px.toFixed(2)}px ${fam}`; const wb = c.measureText('10').width;
  c.font = `400 ${ep.toFixed(2)}px ${fam}`; const we = c.measureText(String(e)).width;
  const x0 = align === 'right' ? -(wb + we) : align === 'center' ? -(wb + we) / 2 : 0;
  c.font = `400 ${px.toFixed(2)}px ${fam}`; c.fillText('10', x0, 0);
  c.font = `400 ${ep.toFixed(2)}px ${fam}`; c.fillText(String(e), x0 + wb + px * 0.04, -px * 0.42);
  c.restore(); return true;
}
// 화면 픽셀 글자(무대 좌표)
function stext(g, str, X, Y, px, fam, col, align = 'left', base = 'alphabetic', weight = '400') {
  const c = g.c; c.save(); g.screen(); c.font = `${weight} ${px}px ${fam}`; c.textAlign = align; c.textBaseline = base; c.fillStyle = col; c.fillText(str, X, Y); c.restore(); g.world();
}

// 면으로 덮여 오는 빛(번쩍임 대신): dir 'up' | 'right' | 'left' | 'down'
function wipe(g, dir, t, col, soft = 0.15) {
  if (t <= 0) return; const c = g.c; c.save(); g.screen();
  const W = g.W, H = g.H, R = g.R; const y0 = R.y < 0 ? 0 : 0;
  let gr;
  if (dir === 'up') { const e = H * (1 - t * (1 + soft)); gr = c.createLinearGradient(0, e, 0, e + H * soft); }
  else if (dir === 'down') { const e = H * t * (1 + soft); gr = c.createLinearGradient(0, e, 0, e - H * soft); }
  else if (dir === 'right') { const e = W * t * (1 + soft); gr = c.createLinearGradient(e, 0, e - W * soft, 0); }
  else { const e = W * (1 - t * (1 + soft)); gr = c.createLinearGradient(e, 0, e + W * soft, 0); }
  gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, col);
  c.fillStyle = gr; c.fillRect(0, y0, W, H); c.restore(); g.world();
}

// 구리 면: 농도만 바꿔 입체를 낸다
function cuGrad(g, x0, x1, dark = 0.0) {
  const gr = g.c.createLinearGradient(x0, 0, x1, 0);
  gr.addColorStop(0, mix('cu', 'soot', 0.55 + dark * 0.3)); gr.addColorStop(0.32, mix('cu', 'paper', 0.12 - dark * 0.1));
  gr.addColorStop(0.55, mix('cu', 'soot', 0.15 + dark * 0.3)); gr.addColorStop(1, mix('cu', 'soot', 0.7 + dark * 0.2));
  return gr;
}

// 양파형 솥 + 백조목 + 라인 암. (cx, by) 바닥 가운데, w 솥 너비
function potPath(c, cx, by, w, h) {
  const r = w / 2;
  c.moveTo(cx - r * 0.55, by);
  c.bezierCurveTo(cx - r * 1.05, by - h * 0.05, cx - r * 1.08, by - h * 0.62, cx - r * 0.42, by - h * 0.86);
  c.quadraticCurveTo(cx - r * 0.22, by - h * 0.95, cx - r * 0.18, by - h);
  c.lineTo(cx + r * 0.18, by - h);
  c.quadraticCurveTo(cx + r * 0.22, by - h * 0.95, cx + r * 0.42, by - h * 0.86);
  c.bezierCurveTo(cx + r * 1.08, by - h * 0.62, cx + r * 1.05, by - h * 0.05, cx + r * 0.55, by);
  c.closePath();
}
function still(g, cx, by, w, o = {}) {
  const c = g.c, h = w * 0.86, r = w / 2;
  const neckH = o.neck || w * 1.25, top = by - h - neckH;
  // 목(백조목)
  c.beginPath();
  c.moveTo(cx - r * 0.18, by - h + w * 0.01);
  c.bezierCurveTo(cx - r * 0.16, by - h - neckH * 0.4, cx - r * 0.1, top + neckH * 0.2, cx - r * 0.06, top);
  c.lineTo(cx + r * 0.08, top);
  c.bezierCurveTo(cx + r * 0.12, top + neckH * 0.2, cx + r * 0.18, by - h - neckH * 0.4, cx + r * 0.18, by - h + w * 0.01);
  c.closePath(); c.fillStyle = cuGrad(g, cx - r * 0.2, cx + r * 0.2, o.dark || 0); c.fill();
  // 라인 암
  if (o.arm) {
    c.strokeStyle = cuGrad(g, cx, o.arm[0], (o.dark || 0) + 0.1); c.lineWidth = w * 0.05; c.lineCap = 'round';
    c.beginPath(); c.moveTo(cx + r * 0.01, top + w * 0.02); c.quadraticCurveTo(cx + r * 0.3, top - w * 0.05, o.arm[0], o.arm[1]); c.stroke(); c.lineCap = 'butt';
  }
  c.beginPath(); potPath(c, cx, by, w, h); c.fillStyle = cuGrad(g, cx - r, cx + r, o.dark || 0); c.fill();
  if (o.rim !== false) { c.strokeStyle = rgba('cu', 0.5); lw(g, 1); c.stroke(); }
  return { h, neckTop: top, shoulder: [cx - r * 0.62, by - h * 0.78], head: [cx, top], r };
}
// 단면 솥 안쪽(액면까지 채우기)
function potInside(g, cx, by, w, level, col) {
  const c = g.c, h = w * 0.86; c.save(); c.beginPath(); potPath(c, cx, by - w * 0.03, w * 0.92, h * 0.93); c.clip();
  const y = by - h * level, tilt = -g.vel * 0.105; // 최대 6°
  c.fillStyle = col; c.beginPath(); c.moveTo(cx - w, y - tilt * w); c.lineTo(cx + w, y + tilt * w); c.lineTo(cx + w, by + w); c.lineTo(cx - w, by + w); c.fill(); c.restore();
  return y;
}

// 유리 실린더(벽의 반사로 맑음을 그린다)
function glassCyl(g, x, y0, w, h, o = {}) {
  const c = g.c;
  if (o.level != null && o.level > 0) {
    const ly = y0 + h * (1 - o.level), tilt = -g.vel * 0.105;
    c.fillStyle = o.col || rgba('amber', 0.55);
    c.beginPath(); c.moveTo(x, ly - tilt * w * 0.5); c.lineTo(x + w, ly + tilt * w * 0.5); c.lineTo(x + w, y0 + h); c.lineTo(x, y0 + h); c.fill();
    // 메니스커스
    c.strokeStyle = rgba('paper', 0.5); lw(g, 1); c.beginPath(); c.moveTo(x, ly - tilt * w * 0.5 - w * 0.06); c.quadraticCurveTo(x + w * 0.5, ly + w * 0.02, x + w, ly + tilt * w * 0.5 - w * 0.06); c.stroke();
    afterLines(g, x, x + w, ly, h);
  }
  c.strokeStyle = rgba('paper', o.a || 0.5); lw(g, o.px || 1.2);
  c.beginPath(); c.moveTo(x, y0); c.lineTo(x, y0 + h); c.lineTo(x + w, y0 + h); c.lineTo(x + w, y0); c.stroke();
  c.strokeStyle = rgba('paper', 0.22); lw(g, 2); c.beginPath(); c.moveTo(x + w * 0.18, y0 + h * 0.06); c.lineTo(x + w * 0.18, y0 + h * 0.94); c.stroke();
  if (o.ticks) { c.strokeStyle = rgba('paper', 0.6); lw(g, 1); for (let i = 0; i <= o.ticks; i++) { const yy = y0 + h - (h * 0.94) * i / o.ticks; const L = i % 5 === 0 ? w * 0.36 : w * 0.18; c.beginPath(); c.moveTo(x + w, yy); c.lineTo(x + w - L, yy); c.stroke(); } }
}
// 속도의 잔상: 유리 벽에 액면 선 최대 여섯 겹(멈추면 0.5초 안에 사라짐)
function afterLines(g, x0, x1, y, span) {
  const n = Math.min(6, Math.round(Math.abs(g.vel) * 6)); if (!n) return;
  const c = g.c; c.strokeStyle = rgba('paper', 0.18); lw(g, 1);
  const w = (x1 - x0) * 0.16, dir = g.vel > 0 ? -1 : 1;
  for (let i = 1; i <= n; i++) { const yy = y + dir * i * span * 0.018; c.beginPath(); c.moveTo(x0, yy); c.lineTo(x0 + w, yy); c.moveTo(x1 - w, yy); c.lineTo(x1, yy); c.stroke(); }
}
// 관의 떨림(최대 6px)
const jit = (g, seed = 0) => pw(g, 6 * Math.abs(g.vel) * Math.sin(g.t * 47 + seed * 2.1));
// 줄기: 속도에 따라 최대 12% 늘어진다
function stream(g, x0, y0, x1, y1, wd, col) {
  const c = g.c, sag = Math.abs(g.vel) * 0.12, mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + Math.hypot(x1 - x0, y1 - y0) * sag;
  c.strokeStyle = col; c.lineWidth = wd; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(mx, my, x1, y1); c.stroke(); c.lineCap = 'butt';
}
// 방울(테이트 법칙 모양: 목이 가늘어지는 물방울)
function drop(g, x, y, r, neck = 0, col = rgba('paper', 0.32)) {
  const c = g.c; c.beginPath();
  c.moveTo(x, y - r * (1 + neck * 1.8)); c.bezierCurveTo(x + r * 0.2, y - r * (1 + neck), x + r, y - r * 0.5, x + r, y);
  c.arc(x, y, r, 0, Math.PI); c.bezierCurveTo(x - r, y - r * 0.5, x - r * 0.2, y - r * (1 + neck), x, y - r * (1 + neck * 1.8));
  c.fillStyle = col; c.fill(); c.strokeStyle = rgba('paper', 0.75); lw(g, 1.2); c.stroke();
  c.fillStyle = rgba('paper', 0.8); c.beginPath(); c.ellipse(x - r * 0.38, y - r * 0.2, r * 0.16, r * 0.3, -0.5, 0, TAU); c.fill();
}
// 튤립 잔(노징 잔)
function tulipPath(c, cx, by, h) {
  const w = h * 0.36;
  c.moveTo(cx - w * 0.5, by); c.lineTo(cx + w * 0.5, by);
  c.lineTo(cx + w * 0.06, by - h * 0.04); c.lineTo(cx + w * 0.06, by - h * 0.4);
  c.bezierCurveTo(cx + w * 0.9, by - h * 0.44, cx + w * 0.75, by - h * 0.8, cx + w * 0.38, by - h);
  c.lineTo(cx - w * 0.38, by - h);
  c.bezierCurveTo(cx - w * 0.75, by - h * 0.8, cx - w * 0.9, by - h * 0.44, cx - w * 0.06, by - h * 0.4);
  c.lineTo(cx - w * 0.06, by - h * 0.04); c.closePath();
}
function tulip(g, cx, by, h, fill = 0, o = {}) {
  const c = g.c, w = h * 0.36;
  if (fill > 0) {
    c.save(); c.beginPath(); c.moveTo(cx - w * 0.9, by - h * 0.42); c.bezierCurveTo(cx - w * 0.9, by - h * 0.44, cx + w * 0.9, by - h * 0.44, cx + w * 0.9, by - h * 0.42); c.lineTo(cx + w, by - h); c.lineTo(cx - w, by - h); c.closePath();
    c.beginPath(); tulipPath(c, cx, by, h); c.clip();
    const ly = by - h * 0.42 - h * 0.3 * fill, tilt = -g.vel * 0.105;
    c.fillStyle = o.col || rgba('amber', 0.6); c.beginPath(); c.moveTo(cx - w, ly - tilt * w); c.lineTo(cx + w, ly + tilt * w); c.lineTo(cx + w, by - h * 0.4); c.lineTo(cx - w, by - h * 0.4); c.fill(); c.restore();
  }
  c.beginPath(); tulipPath(c, cx, by, h); c.strokeStyle = o.stroke || rgba('paper', 0.6); lw(g, o.px || 1.2); c.stroke();
  c.strokeStyle = rgba('paper', 0.2); lw(g, 2); c.beginPath(); c.moveTo(cx - w * 0.5, by - h * 0.55); c.quadraticCurveTo(cx - w * 0.55, by - h * 0.75, cx - w * 0.3, by - h * 0.92); c.stroke();
}
// 통 마구리(정면)
function caskHead(g, cx, cy, r, o = {}) {
  const c = g.c;
  c.fillStyle = o.fill || mix('amber', 'soot', 0.72); c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.fill();
  if (g.k * r > 14) {
    c.save(); c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.clip();
    const n = 7; c.strokeStyle = rgba('soot', 0.55); lw(g, 1);
    for (let i = 1; i < n; i++) { const x = cx - r + (2 * r) * i / n; c.beginPath(); c.moveTo(x, cy - r); c.lineTo(x, cy + r); c.stroke(); }
    c.restore();
  }
  c.strokeStyle = o.hoop || rgba('ink', 0.9); c.lineWidth = r * 0.07; c.beginPath(); c.arc(cx, cy, r * 0.965, 0, TAU); c.stroke();
  c.strokeStyle = rgba('soot', 0.8); lw(g, 1); c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.stroke();
}
// 분필 글씨(알갱이): 글자 마스크를 표본으로 떠서 높이장 h > 1 − 압력인 점에만 남긴다
const GRAIN = new Map();
function grainsOf(str, fam, n) {
  const key = str + '|' + fam + '|' + n; if (GRAIN.has(key)) return GRAIN.get(key);
  const H = 40, cv = document.createElement('canvas'), x = cv.getContext('2d');
  x.font = `400 ${H}px ${fam}`; const W = Math.ceil(x.measureText(str).width) + 4; cv.width = W; cv.height = H * 1.3;
  x.font = `400 ${H}px ${fam}`; x.fillStyle = '#fff'; x.textBaseline = 'alphabetic'; x.fillText(str, 2, H);
  const im = x.getImageData(0, 0, cv.width, cv.height).data, pts = [];
  for (let yy = 0; yy < cv.height; yy++) for (let xx = 0; xx < W; xx++) if (im[(yy * W + xx) * 4 + 3] > 120) pts.push(xx, yy);
  const r = rng(str.length * 977 + n), out = new Float32Array(n * 2);
  const m = pts.length / 2;
  for (let i = 0; i < n && m; i++) { const j = (r() * m) | 0; out[i * 2] = (pts[j * 2] + r() - 0.5) / H; out[i * 2 + 1] = (pts[j * 2 + 1] + r() - 0.5 - H) / H; }
  const res = { pts: m ? out : new Float32Array(0), w: W / H }; GRAIN.set(key, res); return res;
}
function chalkText(g, str, x, y, hW, o = {}) {
  const px = hW * g.k; if (px < 3) return;
  if (px < 14 || !o.grain) { wtext(g, str, x, y, hW, F.chalk, o.col || CHALK, o.align || 'left'); return; }
  const n = Math.min(4200, Math.round(str.length * 140 * (o.q || 1)));
  const G = grainsOf(str, F.chalk, n), c = g.c, pr = o.pressure == null ? 0.6 : o.pressure;
  const s = pw(g, Math.max(1, px / 34)), sx = o.align === 'center' ? -G.w * hW / 2 : 0;
  c.fillStyle = o.col || CHALK;
  for (let i = 0; i < G.pts.length; i += 2) {
    const gx = x + sx + G.pts[i] * hW, gy = y + G.pts[i + 1] * hW;
    if (fbm(gx * 900, gy * 900) < 1 - pr) continue; c.fillRect(gx, gy, s, s);
  }
}
// 판 결(나뭇결, 구리 결)
function grainLines(g, x0, y0, x1, y1, n, col, seed = 1) {
  const c = g.c; c.strokeStyle = col; lw(g, 1); const r = rng(seed);
  for (let i = 0; i < n; i++) { const y = y0 + (y1 - y0) * (i + r() * 0.6) / n; c.beginPath(); c.moveTo(x0, y); const k = 6; for (let j = 1; j <= k; j++) c.lineTo(x0 + (x1 - x0) * j / k, y + (r() - 0.5) * (y1 - y0) / n * 0.8); c.stroke(); }
}
// 화면 짧은 변 대비 크기(접사 판정 보조)
const shortW = (g) => Math.min(g.W, g.H) / g.k;
