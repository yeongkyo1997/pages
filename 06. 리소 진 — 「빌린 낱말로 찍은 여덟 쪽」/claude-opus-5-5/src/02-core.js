/* ───────── 02-core: 잉크, 수학, 망점, 카메라, 그리기 연장 ───────── */
'use strict';
const PINK = '#ff4f9a', BLUE = '#1f6fb2', PAPER = '#ece4d2';
const F_DISP = '"Gasoek One","Black Han Sans",sans-serif';
const F_BODY = '"Gowun Batang","Nanum Myeongjo",serif';
const F_MONO = '"IBM Plex Mono","Gowun Batang",monospace';

/* ── 수학 ── */
const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const lerp = (a, b, t) => a + (b - a) * t;
const inv = (a, b, x) => clamp((x - a) / (b - a));
const ss = t => (t = clamp(t), t * t * (3 - 2 * t));
const ease = t => (t = clamp(t), t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const TAU = Math.PI * 2, D2R = Math.PI / 180;
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function hash2(i, j, s) { let h = (i * 374761393 + j * 668265263 + s * 1442695041) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
/* 값 노이즈: 격자 꼭짓점 난수를 smoothstep으로 보간 */
function vnoise(x, y, s) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  const u = fx * fx * (3 - 2 * fx), w = fy * fy * (3 - 2 * fy);
  const a = hash2(xi, yi, s), b = hash2(xi + 1, yi, s), c = hash2(xi, yi + 1, s), d = hash2(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * w + (a - b - c + d) * u * w;
}
/* 두 옥타브 */
const fbm2 = (x, y, s) => vnoise(x, y, s) * 0.62 + vnoise(x * 2.07 + 13.1, y * 2.07 - 7.3, s + 31) * 0.38;

/* ── 글자 셈 ── */
function lev(a, b) {
  a = [...a]; b = [...b];
  const m = a.length, n = b.length; if (!m) return n; if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, j) => j), cur = new Array(n + 1);
  for (let i = 1; i <= m; i++) {
    cur[0] = i;
    for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    [prev, cur] = [cur, prev];
  }
  return prev[n];
}
/* 음절 2-그램 자카드 (공백·문장부호 빼고) */
function grams2(s) { const c = [...s.replace(/[\s.,!?·…'"「」()\-]/g, '')]; const g = new Set(); for (let i = 0; i + 1 < c.length; i++) g.add(c[i] + c[i + 1]); return g; }
function jaccard2(a, b) { const A = grams2(a), B = grams2(b); let k = 0; A.forEach(x => { if (B.has(x)) k++; }); const u = A.size + B.size - k; return u ? k / u : 1; }
/* 어절 LCS: 두 어절 배열의 공통 부분열 표시 */
function lcsWords(a, b) {
  const m = a.length, n = b.length, T = Array.from({ length: m + 1 }, () => new Int16Array(n + 1));
  for (let i = m - 1; i >= 0; i--) for (let j = n - 1; j >= 0; j--) T[i][j] = a[i] === b[j] ? T[i + 1][j + 1] + 1 : Math.max(T[i + 1][j], T[i][j + 1]);
  const keepA = new Array(m).fill(false), keepB = new Array(n).fill(false);
  let i = 0, j = 0;
  while (i < m && j < n) { if (a[i] === b[j]) { keepA[i] = keepB[j] = true; i++; j++; } else if (T[i + 1][j] >= T[i][j + 1]) i++; else j++; }
  return { keepA, keepB, common: T[0][0] };
}
const chars = s => [...s].length;

/* ── 날짜(조사일 기준, 기기 시계 안 씀) ── */
const dUTC = s => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d || 1); };
const daysBetween = (a, b) => Math.round((dUTC(b) - dUTC(a)) / 86400000);
function monthEnd(ym) { const [y, m] = ym.split('-').map(Number); const d = new Date(Date.UTC(y, m, 0)); return `${y}-${String(m).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`; }
const fmtN = n => n.toLocaleString('en-US');

/* ── 스프링: 초과 약 12%, 0.45초 안에 정착 ── */
const SPR_Z = 0.56, SPR_W = 18;
function springStep(t) {
  if (t <= 0) return 0; if (t > 0.9) return 1;
  const wd = SPR_W * Math.sqrt(1 - SPR_Z * SPR_Z);
  return 1 - Math.exp(-SPR_Z * SPR_W * t) * (Math.cos(wd * t) + (SPR_Z / Math.sqrt(1 - SPR_Z * SPR_Z)) * Math.sin(wd * t));
}

/* ── 카메라 ── */
const ZN = { room: 0.07, press: 0.3, spread: 1, glyph: 14, dot: 110 };
const zv = z => (typeof z === 'string' ? ZN[z] : z);
/* 키프레임 보간: z는 로그로, 위치는 화면 위 움직임이 고르게 */
function camAt(cams, p) {
  if (p <= cams[0][0]) return { x: cams[0][1], y: cams[0][2], z: zv(cams[0][3]) };
  for (let i = 1; i < cams.length; i++) {
    const a = cams[i - 1], b = cams[i];
    if (p <= b[0]) {
      const t = ss(inv(a[0], b[0], p)), z0 = zv(a[3]), z1 = zv(b[3]);
      const z = Math.exp(lerp(Math.log(z0), Math.log(z1), t));
      let w = t; if (Math.abs(z1 - z0) / z0 > 0.02) w = (1 / z - 1 / z0) / (1 / z1 - 1 / z0);
      return { x: lerp(a[1], b[1], w), y: lerp(a[2], b[2], w), z };
    }
  }
  const l = cams[cams.length - 1]; return { x: l[1], y: l[2], z: zv(l[3]) };
}
const camMix = (a, b, t) => { const z = Math.exp(lerp(Math.log(a.z), Math.log(b.z), t)); let w = t; if (Math.abs(b.z - a.z) / a.z > 0.02) w = (1 / z - 1 / a.z) / (1 / b.z - 1 / a.z); return { x: lerp(a.x, b.x, w), y: lerp(a.y, b.y, w), z }; };

/* 세계→화면. top은 이 구간 무대의 화면 위쪽 끝(끈적이는 무대 흉내) */
function View(cam, W, H, top, fit) {
  const base = fit === 'contain' ? Math.min(W / 2000, H / 1414) : Math.max(W / 2000, H / 1414);
  const k = base * cam.z, ox = W / 2 - cam.x * k, oy = top + H / 2 - cam.y * k;
  return {
    k, ox, oy, W, H, top, z: cam.z, cam, base,
    X: x => ox + x * k, Y: y => oy + y * k, L: l => l * k,
    wx: sx => (sx - ox) / k, wy: sy => (sy - oy) / k,
    x0: -ox / k, x1: (W - ox) / k, y0: (top - oy) / k, y1: (top + H - oy) / k,
    sees(x0, y0, x1, y1) { return x1 >= this.x0 && x0 <= this.x1 && y1 >= this.y0 && y0 <= this.y1; }
  };
}

/* ── 망점 ── */
/* 패턴 캐시: 색·칸 크기·반경(0.25px 단위). 각도는 패턴 변환으로 */
const PAT = new Map();
function htPattern(ctx, color, cell, r) {
  cell = Math.max(2, Math.round(cell * 2) / 2); r = Math.round(Math.min(r, cell * 0.72) * 4) / 4;
  const key = color + '|' + cell + '|' + r;
  let c = PAT.get(key);
  if (!c) {
    const s = Math.max(1, Math.ceil(16 / cell)), n = Math.round(cell * s), cv = document.createElement('canvas'); cv.width = cv.height = n;
    const g = cv.getContext('2d'), rr = r * s;
    g.fillStyle = color; g.beginPath();
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const ox = n / 2 + a * n, oy = n / 2 + b * n; g.moveTo(ox + rr, oy); g.arc(ox, oy, rr, 0, TAU); }
    g.fill();
    c = { cv, s }; PAT.set(key, c); if (PAT.size > 600) PAT.delete(PAT.keys().next().value);
  }
  return { p: ctx.createPattern(c.cv, 'repeat'), s: c.s };
}
/* 균일한 망점으로 경로 채우기: 칸이 크면 점을 직접, 작으면 패턴. box는 화면 사각형 */
function htFill(ctx, pathFn, color, angle, cell, ink, box, ox = 0, oy = 0) {
  if (ink <= 0.001) return;
  const r = (cell / 2) * Math.sqrt(Math.min(ink, 2));
  ctx.save(); ctx.beginPath(); pathFn(ctx); ctx.clip();
  if (cell >= 22) {
    const b = box || [0, 0, ctx.canvas.width, ctx.canvas.height];
    htDots(ctx, color, angle, cell, b[0], b[1], b[2], b[3], () => r, ox, oy);
  } else {
    const { p, s } = htPattern(ctx, color, cell, r);
    const m = new DOMMatrix(); m.translateSelf(ox, oy); m.rotateSelf(angle); m.scaleSelf(1 / s, 1 / s);
    p.setTransform(m); ctx.fillStyle = p; ctx.fillRect(-1e5, -1e5, 2e5, 2e5);
  }
  ctx.restore();
}
/* 회전 격자 위 점을 직접: rf(x,y)가 반경(px). 화면 사각형 안만 */
function htDots(ctx, color, angle, cell, x0, y0, x1, y1, rf, ox = 0, oy = 0, smear = 0) {
  const a = angle * D2R, ca = Math.cos(a), sa = Math.sin(a);
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, R = Math.hypot(x1 - x0, y1 - y0) / 2 + cell;
  const ucx = (cx - ox) * ca + (cy - oy) * sa, ucy = -(cx - ox) * sa + (cy - oy) * ca;
  const i0 = Math.floor((ucx - R) / cell), i1 = Math.ceil((ucx + R) / cell), j0 = Math.floor((ucy - R) / cell), j1 = Math.ceil((ucy + R) / cell);
  ctx.fillStyle = color; ctx.beginPath(); let n = 0;
  const sy = 1 + smear;
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const u = (i + 0.5) * cell, w = (j + 0.5) * cell;
    const x = ox + u * ca - w * sa, y = oy + u * sa + w * ca;
    if (x < x0 - cell || x > x1 + cell || y < y0 - cell || y > y1 + cell) continue;
    const r = rf(x, y); if (r <= 0.05) continue;
    if (smear) ctx.ellipse(x, y, r, r * sy, 0, 0, TAU); else { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU); }
    n++;
  }
  ctx.fill(); HT_COUNT.n += n; return n;
}
const HT_COUNT = { n: 0 };

/* 섬유에 번진 큰 망점 한 알(「망점」 배율) */
function inkDot(ctx, x, y, r, color, seed, rough = 0.16) {
  ctx.fillStyle = color; ctx.beginPath();
  const N = 96;
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * TAU, nn = fbm2(Math.cos(a) * 2.3 + seed, Math.sin(a) * 2.3 - seed, seed | 0);
    const sp = Math.pow(vnoise(a * 7 + seed, 1.7, (seed | 0) + 5), 6) * 0.22;
    const rr = r * (1 + rough * (nn - 0.5) + sp);
    const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr;
    i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
  }
  ctx.fill();
  /* 섬유 결을 따라 번진 가는 줄 */
  const R = rng(seed * 997 + 3); ctx.lineCap = 'round';
  ctx.strokeStyle = color;
  for (let k = 0; k < 14; k++) {
    const a = R() * TAU, len = r * (0.08 + R() * 0.22), w = Math.max(0.6, r * 0.012 * (1 + R()));
    const sx = x + Math.cos(a) * r * 0.97, sy = y + Math.sin(a) * r * 0.97, d = a + (R() - 0.5) * 0.9;
    ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(sx + Math.cos(d) * len * 0.6, sy + Math.sin(d) * len * 0.6 + (R() - 0.5) * len * 0.3, sx + Math.cos(d) * len, sy + Math.sin(d) * len); ctx.stroke();
  }
}
/* 재생지 섬유: 세계 타일마다 씨앗을 정해 화면 안만 그린다(같은 자리 = 같은 섬유) */
function fibers(ctx, v, rect, dens = 1, horiz = 0.55) {
  /* 타일은 화면에서 약 64px로 고정(배율 단계마다 2배), dens는 타일당 가닥 수만 바꿈 */
  const lvl = Math.round(Math.log2(Math.max(1e-6, 64 / v.k)));
  const T = Math.pow(2, lvl), x0 = Math.max(rect[0], v.x0), y0 = Math.max(rect[1], v.y0), x1 = Math.min(rect[2], v.x1), y1 = Math.min(rect[3], v.y1);
  if (x1 <= x0 || y1 <= y0) return 0;
  const i0 = Math.floor(x0 / T), i1 = Math.floor(x1 / T), j0 = Math.floor(y0 / T), j1 = Math.floor(y1 / T);
  if ((i1 - i0 + 1) * (j1 - j0 + 1) > 2600) return 0;
  ctx.strokeStyle = BLUE; ctx.lineCap = 'round'; let n = 0;
  ctx.lineWidth = Math.max(0.4, Math.min(0.9, 0.4 + Math.log2(1 + v.k) * 0.06)); ctx.beginPath();
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const R = rng((i * 73856093) ^ (j * 19349663) ^ (lvl * 83492791));
    const m = Math.round((4 + R() * 4) * dens);
    for (let k = 0; k < m; k++) {
      const fx = (i + R()) * T, fy = (j + R()) * T, len = T * (0.2 + R() * 0.45);
      const a = (R() < horiz ? (R() - 0.5) * 0.5 : (R() - 0.5) * 3.1);
      const bx = fx + Math.cos(a) * len, by = fy + Math.sin(a) * len, c = (R() - 0.5) * len * 0.35;
      ctx.moveTo(v.X(fx), v.Y(fy)); ctx.quadraticCurveTo(v.X((fx + bx) / 2 - Math.sin(a) * c), v.Y((fy + by) / 2 + Math.cos(a) * c), v.X(bx), v.Y(by)); n++;
    }
  }
  ctx.stroke(); FIB_COUNT.n += n; return n;
}
const FIB_COUNT = { n: 0 };

/* ── 세계 좌표 그리기 ── */
function wline(ctx, v, pts, w, color, dash) {
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.setLineDash(dash || []); ctx.beginPath();
  for (let i = 0; i < pts.length; i += 2) i ? ctx.lineTo(v.X(pts[i]), v.Y(pts[i + 1])) : ctx.moveTo(v.X(pts[i]), v.Y(pts[i + 1]));
  ctx.stroke(); ctx.setLineDash([]);
}
function wrect(ctx, v, x, y, w, h, color, lw, dash) {
  if (lw) { ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.setLineDash(dash || []); ctx.strokeRect(v.X(x), v.Y(y), v.L(w), v.L(h)); ctx.setLineDash([]); }
  else { ctx.fillStyle = color; ctx.fillRect(v.X(x), v.Y(y), v.L(w), v.L(h)); }
}
function wcirc(ctx, v, x, y, r, color, lw, dash) {
  ctx.beginPath(); ctx.arc(v.X(x), v.Y(y), Math.max(0.3, v.L(r)), 0, TAU);
  if (lw) { ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.setLineDash(dash || []); ctx.stroke(); ctx.setLineDash([]); } else { ctx.fillStyle = color; ctx.fill(); }
}
/* 세계 크기 글자. 너무 작거나 화면 밖이면 건너뜀 */
function wtext(ctx, v, s, x, y, size, fam, color, align = 'left', weight = '', rot = 0) {
  const px = v.L(size); if (px < 2.2) return;
  const X = v.X(x), Y = v.Y(y);
  const wEst = px * chars(s) * 1.05;
  const xa = align === 'center' ? X - wEst / 2 : align === 'right' ? X - wEst : X;
  if (xa > v.W + px || xa + wEst < -px || Y < v.top - px * 1.5 || Y - px > v.top + v.H + px) return;
  ctx.font = `${weight} ${px}px ${fam}`; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
  if (rot) { ctx.save(); ctx.translate(X, Y); ctx.rotate(rot * D2R); ctx.fillText(s, 0, 0); ctx.restore(); } else ctx.fillText(s, X, Y);
  /* 인쇄본: 흑백 프린터에서도 읽히게 블루 판 글자에 잉크를 더 얹음(같은 블루로 획을 굵게) */
  if (E.printing && color === BLUE && px > 5) {
    ctx.strokeStyle = BLUE; ctx.lineWidth = Math.min(2.2, px * 0.05); ctx.lineJoin = 'round';
    if (rot) { ctx.save(); ctx.translate(X, Y); ctx.rotate(rot * D2R); ctx.strokeText(s, 0, 0); ctx.restore(); } else ctx.strokeText(s, X, Y);
  }
}
/* 화면 한쪽부터 덮였다 걷히는 잉크 색면(드럼). f: 0 빈 → 0.5 다 덮음 → 1 다시 빈 */
function sweep(ctx, W, top, H, f, dir, color) {
  if (f <= 0 || f >= 1) return;
  const a = f < 0.5 ? 0 : (f - 0.5) * 2, b = f < 0.5 ? f * 2 : 1;
  ctx.fillStyle = color;
  if (dir === 'down') ctx.fillRect(0, top + H * a, W, H * (b - a));
  else if (dir === 'up') ctx.fillRect(0, top + H * (1 - b), W, H * (b - a));
  else if (dir === 'left') ctx.fillRect(W * (1 - b), top, W * (b - a), H);
  else ctx.fillRect(W * a, top, W * (b - a), H);
}
/* 쪽 종이 + 테두리 */
function sheet(ctx, v, x, y, w, h, lw = 0.75) {
  ctx.fillStyle = PAPER; ctx.fillRect(v.X(x), v.Y(y), v.L(w), v.L(h));
  if (lw) { ctx.strokeStyle = BLUE; ctx.lineWidth = lw; ctx.strokeRect(v.X(x) + 0.5, v.Y(y) + 0.5, v.L(w) - 1, v.L(h) - 1); }
}

/* ── 글자 모양 표본(fonts.ready 다음에만) ── */
const GLYPH = new Map();
function glyphDots(text, font, px, cell, angle) {
  const key = text + '|' + font + '|' + px + '|' + cell + '|' + angle;
  if (GLYPH.has(key)) return GLYPH.get(key);
  const cv = document.createElement('canvas'), g = cv.getContext('2d');
  g.font = `${px}px ${font}`; const m = g.measureText(text);
  const asc = m.actualBoundingBoxAscent || px * 0.8, des = m.actualBoundingBoxDescent || px * 0.2;
  const w = Math.ceil(m.width + px * 0.2), h = Math.ceil(asc + des + px * 0.1);
  cv.width = w; cv.height = h; g.font = `${px}px ${font}`; g.fillStyle = '#000'; g.textBaseline = 'alphabetic'; g.fillText(text, px * 0.1, asc + px * 0.05);
  const d = g.getImageData(0, 0, w, h).data, pts = [];
  const a = angle * D2R, ca = Math.cos(a), sa = Math.sin(a), R = Math.hypot(w, h);
  for (let j = -Math.ceil(R / cell); j <= Math.ceil(R / cell); j++) for (let i = -Math.ceil(R / cell); i <= Math.ceil(R / cell); i++) {
    const u = (i + 0.5) * cell, vv = (j + 0.5) * cell, x = w / 2 + u * ca - vv * sa, y = h / 2 + u * sa + vv * ca;
    if (x < 0 || y < 0 || x >= w || y >= h) continue;
    const al = d[((y | 0) * w + (x | 0)) * 4 + 3]; if (al > 90) pts.push(x, y);
  }
  const r = { pts: new Float32Array(pts), w, h, asc: asc + px * 0.05, padX: px * 0.1, width: m.width };
  GLYPH.set(key, r); if (GLYPH.size > 80) GLYPH.delete(GLYPH.keys().next().value);
  return r;
}
/* 표본 점을 반경 r로 한 번에 */
function drawGlyphDots(ctx, gd, x, y, r, color, jx = 0, smear = 0) {
  if (r <= 0.05) return 0;
  ctx.fillStyle = color; ctx.beginPath(); const P = gd.pts;
  for (let i = 0; i < P.length; i += 2) { const px = x + P[i] + jx, py = y + P[i + 1]; if (smear) ctx.ellipse(px, py, r, r * (1 + smear), 0, 0, TAU); else { ctx.moveTo(px + r, py); ctx.arc(px, py, r, 0, TAU); } }
  ctx.fill(); HT_COUNT.n += P.length / 2; return P.length / 2;
}
/* 글자 마스크를 격자로 이진화(마스터 구멍) */
function glyphGrid(text, font, px, step) {
  const cv = document.createElement('canvas'), g = cv.getContext('2d');
  g.font = `${px}px ${font}`; const m = g.measureText(text);
  const w = Math.ceil(m.width + 4), h = Math.ceil(px * 1.3); cv.width = w; cv.height = h;
  g.font = `${px}px ${font}`; g.textBaseline = 'middle'; g.fillText(text, 2, h / 2);
  const d = g.getImageData(0, 0, w, h).data, out = [];
  for (let y = step / 2; y < h; y += step) for (let x = step / 2; x < w; x += step) if (d[((y | 0) * w + (x | 0)) * 4 + 3] > 110) out.push(x, y);
  return { pts: out, w, h };
}
