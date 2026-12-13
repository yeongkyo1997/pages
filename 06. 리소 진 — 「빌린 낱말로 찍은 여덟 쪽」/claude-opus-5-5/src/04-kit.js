/* ───────── 04-kit: 세계 좌표 망점, 글자 점, 작업실, 인쇄기, 임포지션, 쪽 그림 캐시 ───────── */
'use strict';
const PG = side => (side === 'R' ? 0 : -1000);
const WG = new Map();

/* 회전 격자 점 하나하나(큰 점용): cb(x, y, i, j) */
function eachDot(angle, cell, x0, y0, x1, y1, ox, oy, cb) {
  const a = angle * D2R, ca = Math.cos(a), sa = Math.sin(a);
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, R = Math.hypot(x1 - x0, y1 - y0) / 2 + cell;
  const ucx = (cx - ox) * ca + (cy - oy) * sa, ucy = -(cx - ox) * sa + (cy - oy) * ca;
  const i0 = Math.floor((ucx - R) / cell), i1 = Math.ceil((ucx + R) / cell), j0 = Math.floor((ucy - R) / cell), j1 = Math.ceil((ucy + R) / cell);
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const u = (i + 0.5) * cell, w = (j + 0.5) * cell, x = ox + u * ca - w * sa, y = oy + u * sa + w * ca;
    if (x < x0 - cell || x > x1 + cell || y < y0 - cell || y > y1 + cell) continue;
    cb(x, y, i, j);
  }
}
/* 세계 좌표 망점: rect=[x0,y0,x1,y1](세계), rf(wx,wy) → 반경(세계 단위). 너무 고우면 같은 덮임으로 칸을 키움 */
function wht(ctx, v, color, angle, cellW, rect, rf, opt = {}) {
  const sx0 = Math.max(v.X(rect[0]), 0), sx1 = Math.min(v.X(rect[2]), v.W);
  const sy0 = Math.max(v.Y(rect[1]), v.top), sy1 = Math.min(v.Y(rect[3]), v.top + v.H);
  if (sx1 <= sx0 || sy1 <= sy0) return 0;
  let cw = cellW, cell = v.L(cw);
  const minC = opt.minCell || (E.q >= 2 ? 3 : 3.8);
  if (cell < minC) { const m = Math.ceil(minC / cell); cw *= m; cell *= m; }
  const sc = cw / cellW, ox = v.X(0), oy = v.Y(0), k = v.k;
  ctx.save(); ctx.beginPath(); ctx.rect(sx0, sy0, sx1 - sx0, sy1 - sy0); ctx.clip();
  let n = 0;
  if (cell > 46 && !opt.plain) {
    ctx.fillStyle = color;
    eachDot(angle, cell, sx0, sy0, sx1, sy1, ox, oy, (x, y, i, j) => { const r = rf(v.wx(x), v.wy(y)) * sc * k; if (r > 0.4) { inkDot(ctx, x + (opt.jx || 0), y, r, color, (i * 31 + j * 17 + (opt.seed || 0)) % 997 + 1, 0.14); n++; } });
    HT_COUNT.n += n;
  } else n = htDots(ctx, color, angle, cell, sx0, sy0, sx1, sy1, (x, y) => rf(v.wx(x), v.wy(y)) * sc * k, ox + (opt.jx || 0), oy, opt.smear || 0);
  ctx.restore(); return n;
}
/* 세계 경로를 고른 망점으로 */
function whtPath(ctx, v, color, angle, cellW, ink, pathFn) {
  const cell = Math.max(2.6, v.L(cellW));
  htFill(ctx, pathFn, color, angle, cell, ink, [0, v.top, v.W, v.top + v.H], v.X(0), v.Y(0));
}
const wrectPath = (v, x, y, w, h) => c => c.rect(v.X(x), v.Y(y), v.L(w), v.L(h));

/* ── 세계 크기 글자를 망점으로: 한 번 표본을 떠서 세계 단위 점 목록으로 ── */
function wGlyph(text, fam, sizeW, cellW, angle = 15, rot = 0) {
  const key = [text, fam, sizeW, cellW, angle, rot].join('|');
  if (WG.has(key)) return WG.get(key);
  const s = Math.min(4 / cellW, 380 / sizeW), px = Math.max(8, Math.round(sizeW * s));
  const cv = document.createElement('canvas'), g = cv.getContext('2d');
  g.font = `${px}px ${fam}`; const m = g.measureText(text);
  const asc = m.actualBoundingBoxAscent || px * 0.8, des = m.actualBoundingBoxDescent || px * 0.25;
  const pad = Math.ceil(px * 0.12), w = Math.ceil(m.width + pad * 2), h = Math.ceil(asc + des + pad * 2);
  cv.width = w; cv.height = h; g.font = `${px}px ${fam}`; g.fillStyle = '#000'; g.textBaseline = 'alphabetic';
  g.translate(pad, pad + asc); if (rot) g.rotate(rot * D2R); g.fillText(text, 0, 0);
  const d = g.getImageData(0, 0, w, h).data, pts = [], c = cellW * s;
  const a = angle * D2R, ca = Math.cos(a), sa = Math.sin(a), R = Math.hypot(w, h);
  for (let j = -Math.ceil(R / c); j <= Math.ceil(R / c); j++) for (let i = -Math.ceil(R / c); i <= Math.ceil(R / c); i++) {
    const u = (i + 0.5) * c, vv = (j + 0.5) * c, x = w / 2 + u * ca - vv * sa, y = h / 2 + u * sa + vv * ca;
    if (x < 0 || y < 0 || x >= w || y >= h) continue;
    if (d[((y | 0) * w + (x | 0)) * 4 + 3] > 100) pts.push((x - pad) / s, (y - pad - asc) / s);
  }
  const r = { pts: new Float32Array(pts), text, fam, sizeW, cellW, rot, width: m.width / s, asc: asc / s, des: des / s };
  WG.set(key, r); if (WG.size > 160) WG.delete(WG.keys().next().value);
  return r;
}
/* 점 글자 그리기. 너무 작으면 그냥 글자로. rf(px,py)로 점마다 반경 배율 */
function drawWG(ctx, v, g, x, y, rW, color, opt = {}) {
  const k = v.k, cellPx = g.cellW * k;
  const X0 = v.X(x) + (opt.jx || 0), Y0 = v.Y(y);
  if (X0 + g.width * k < -50 || X0 - 50 > v.W || Y0 + g.des * k < v.top - 50 || Y0 - g.asc * k > v.top + v.H + 50) return 0;
  if (cellPx < 1.25 && !opt.rf) {
    ctx.save(); ctx.translate(X0, Y0); if (g.rot) ctx.rotate(g.rot * D2R); ctx.font = `${g.sizeW * k}px ${g.fam}`; ctx.fillStyle = color; ctx.textBaseline = 'alphabetic'; ctx.fillText(g.text, 0, 0); ctx.restore(); return 1;
  }
  const P = g.pts, r0 = rW * k, W = v.W, top = v.top, H = v.H, sm = opt.smear || 0;
  let n = 0;
  if (r0 > 40 && opt.fiber !== false) {
    for (let i = 0; i < P.length && n < 400; i += 2) {
      const f = opt.rf ? opt.rf(P[i], P[i + 1]) : 1, r = r0 * f; if (r < 0.3) continue;
      const sx = X0 + P[i] * k, sy = Y0 + P[i + 1] * k; if (sx < -r || sx > W + r || sy < top - r || sy > top + H + r) continue;
      inkDot(ctx, sx, sy, r, color, (i * 7 + 3) % 991 + 1, 0.15); n++;
    }
    HT_COUNT.n += n; return n;
  }
  ctx.fillStyle = color; ctx.beginPath();
  for (let i = 0; i < P.length; i += 2) {
    const f = opt.rf ? opt.rf(P[i], P[i + 1]) : 1, r = r0 * f; if (r < 0.12) continue;
    const sx = X0 + P[i] * k, sy = Y0 + P[i + 1] * k; if (sx < -r || sx > W + r || sy < top - r || sy > top + H + r) continue;
    if (sm) ctx.ellipse(sx, sy, r, r * (1 + sm), 0, 0, TAU); else { ctx.moveTo(sx + r, sy); ctx.arc(sx, sy, r, 0, TAU); }
    n++;
  }
  ctx.fill(); HT_COUNT.n += n; return n;
}
/* 뒷묻음 잔상: 속도가 빠를 때만, 최대 여섯 겹(멈추면 0) */
function ghosts(ctx, fn) {
  const n = E.fx.ghosts; if (!n) return;
  ctx.save(); ctx.globalCompositeOperation = 'multiply';
  for (let g = 1; g <= n; g++) fn(g * 3 * Math.sign(E.v || 1), g);
  ctx.restore();
}

/* ── 세계 좌표 글 줄바꿈(한국어: 띄어쓰기 단위) ── */
const WRAP = new Map();
function wrapLines(text, maxW, size, fam) {
  const key = text + '|' + maxW + '|' + size + '|' + fam;
  if (WRAP.has(key)) return WRAP.get(key);
  const g = (wrapLines.cv || (wrapLines.cv = document.createElement('canvas').getContext('2d')));
  g.font = `100px ${fam}`;
  const words = text.split(' '), lines = []; let cur = '';
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (g.measureText(t).width / 100 * size > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
  if (cur) lines.push(cur);
  WRAP.set(key, lines); return lines;
}
function wwrap(ctx, v, text, x, y, maxW, size, fam, color, lh = 1.5, align = 'left') {
  const lines = wrapLines(text, maxW, size, fam);
  lines.forEach((l, i) => wtext(ctx, v, l, x, y + i * size * lh, size, fam, color, align));
  return lines.length * size * lh;
}
const textW = (s, size, fam) => { const g = (textW.cv || (textW.cv = document.createElement('canvas').getContext('2d'))); g.font = `100px ${fam}`; return g.measureText(s).width / 100 * size; };

/* ── 쪽 바탕: 종이, 섬유, 머리글, 쪽번호, 제목 ── */
function pageNo(S, side) { const k = pageKey(S); return k === 'p45' ? (side === 'L' ? '4' : '5') : PAGE_NO[k]; }
function pageBase(ctx, v, side, S, opt = {}) {
  const x0 = PG(side); if (!v.sees(x0, -707, x0 + 1000, 707)) return false;
  sheet(ctx, v, x0, -707, 1000, 1414, 0.75);
  if (!opt.noFiber && v.L(1000) > 90) fibers(ctx, v, [x0, -707, x0 + 1000, 707], v.z > 20 ? 1.2 : 0.55);
  const no = pageNo(S, side), out = side === 'R' ? x0 + 950 : x0 + 50;
  wtext(ctx, v, `${S.sc.issueName} · ${no}`, out, 676, 20, F_MONO, BLUE, side === 'R' ? 'right' : 'left');
  if (!opt.noTitle && S.sc.title && !(pageKey(S) === 'p45' && side === 'R')) wtext(ctx, v, S.sc.title, x0 + 60, -620, 34, F_BODY, BLUE, 'left', '700');
  return true;
}
/* 인쇄본에서만: 판 문구와 숫자 라벨을 쪽 아래에 찍음(화면에선 DOM이 맡음) */
function printLines(ctx, v, side, S, lines, yTop) {
  if (!E.printing) return;
  const x0 = PG(side) + 60; let y = yTop != null ? yTop : 560 - (lines.length + (TXT.plate[S.id] || []).length) * 30;
  (TXT.plate[S.id] || []).forEach(([s, k]) => { const pre = k === 'think' ? '‹' : k === 'unk' ? '[' : ''; const suf = k === 'think' ? '›' : k === 'unk' ? ']' : ''; wtext(ctx, v, pre + s + suf, x0, y, 22, F_BODY, BLUE); y += 30; });
  lines.forEach(s => { wtext(ctx, v, s, x0, y, 20, F_MONO, BLUE); y += 30; });
}

/* ── 작업실(중경): 인쇄기, 재단기, 건조대, 화이트보드, 연장 벽 38개 ── */
function drawRoom(ctx, v, opt = {}) {
  const cell = 60;
  /* 책상 테두리 */
  wrect(ctx, v, -6200, -3600, 12400, 7200, BLUE, 1);
  machineSide(ctx, v, opt.mx == null ? -2600 : opt.mx, opt.my == null ? -9800 : opt.my, 5200, opt.mst || { feed: 40, out: 0, drum: 0 });
  /* 재단기 */
  if (v.sees(-13200, -4400, -7800, -1200)) {
    wrect(ctx, v, -13000, -4000, 5000, 2500, BLUE, 1.2);
    whtPath(ctx, v, BLUE, 15, cell, 0.12, wrectPath(v, -13000, -4000, 5000, 2500));
    wline(ctx, v, [-13000, -4000, -8000, -4000, -8600, -6400], 1.4, BLUE);
    wline(ctx, v, [-10500, -1500, -10500, 600, -11800, 600, -9200, 600], 1.2, BLUE);
  }
  /* 건조대(벽에 접힌 채) */
  if (v.sees(7800, -9400, 13400, -600)) {
    wline(ctx, v, [8000, -9000, 8000, -800, 13000, -9000, 13000, -800], 1.4, BLUE);
    for (let k = 0; k < 9; k++) wline(ctx, v, [8000, -8800 + k * 900, 13000, -8800 + k * 900 - (opt.rackOpen ? 0 : 500)], 0.9, BLUE);
  }
  /* 화이트보드: 지운 자국 같은 선들 */
  if (v.sees(-13600, -12800, -6300, -7300)) {
    wrect(ctx, v, -13500, -12500, 7000, 4800, BLUE, 1.4);
    for (let k = 0; k < 9; k++) wline(ctx, v, [-13100, -12000 + k * 460, -13100 + 2600 + (k * 1377) % 3400, -12000 + k * 460], 0.8, BLUE);
  }
  /* 연장 벽: 칸 19의 실제 개수 */
  const n = CELL(19).num, cols = 13;
  if (v.sees(3400, -13400, 13800, -9000)) for (let k = 0; k < n; k++) {
    const c = k % cols, r = (k / cols) | 0, x = 3500 + c * 780, y = -13000 + r * 1350, kind = k % 4;
    wcirc(ctx, v, x + 280, y, 40, BLUE, 1);
    if (kind === 0) wline(ctx, v, [x + 280, y, x + 280, y + 950, x + 150, y + 1100, x + 410, y + 1100], 1, BLUE);
    else if (kind === 1) { wline(ctx, v, [x + 280, y, x + 280, y + 640], 1, BLUE); wrect(ctx, v, x + 120, y + 640, 320, 420, BLUE, 1); }
    else if (kind === 2) wline(ctx, v, [x + 280, y, x + 120, y + 1000, x + 280, y + 1100, x + 440, y + 1000, x + 280, y], 1, BLUE);
    else { wline(ctx, v, [x + 280, y, x + 280, y + 1100], 2, BLUE); wline(ctx, v, [x + 130, y + 1100, x + 430, y + 1100], 1, BLUE); }
  }
}
/* 리소 인쇄기 옆모습(세계 좌표 x,y 왼쪽 위, 폭 w). st: feed(급지대 장수), out(배지 장수), drum(회전), lid(덮개 열림 0-1), jam(구김 함수), sheetsSkew */
function machineSide(ctx, v, x, y, w, st = {}) {
  const h = w * 0.55;
  if (!v.sees(x - w * 0.4, y - h * 0.5, x + w * 1.45, y + h * 1.6)) return;
  const u = w / 100; /* 기계 단위 */
  /* 몸통 */
  wrect(ctx, v, x, y, w, h, BLUE, 1.4);
  whtPath(ctx, v, BLUE, 15, u * 1.6, 0.16, wrectPath(v, x, y, w, h));
  /* 다리 */
  wline(ctx, v, [x + 5 * u, y + h, x + 5 * u, y + h + 30 * u, x + 95 * u, y + h, x + 95 * u, y + h + 30 * u, x + 3 * u, y + h + 30 * u, x + 97 * u, y + h + 30 * u], 1.2, BLUE);
  /* 원고대 유리와 덮개 */
  const lid = st.lid || 0;
  wrect(ctx, v, x + 8 * u, y - 2 * u, 46 * u, 2 * u, BLUE, 1);
  const la = -lid * 62 * D2R, lx = x + 8 * u, ly = y - 2 * u;
  wline(ctx, v, [lx, ly, lx + Math.cos(la) * 46 * u, ly + Math.sin(la) * 46 * u], 2, BLUE);
  /* 드럼 */
  const dx = x + 50 * u, dy = y + 26 * u, R = 13 * u;
  wcirc(ctx, v, dx, dy, R, BLUE, 1.4);
  const a0 = (st.drum || 0) * D2R;
  for (let k = 0; k < 12; k++) { const a = a0 + k * TAU / 12; wline(ctx, v, [dx + Math.cos(a) * R * 0.25, dy + Math.sin(a) * R * 0.25, dx + Math.cos(a) * R, dy + Math.sin(a) * R], 0.8, BLUE); }
  whtPath(ctx, v, st.drumColor || BLUE, 15, u * 0.9, 0.35, c => { c.arc(v.X(dx), v.Y(dy), v.L(R), 0, TAU); });
  /* 급지대(왼쪽) */
  const fy = y + 42 * u, fx0 = x - 30 * u;
  wline(ctx, v, [fx0, fy, x, fy - 6 * u], 1.6, BLUE);
  const feed = st.feed || 0;
  for (let k = 0; k < Math.min(feed, 120); k++) { const yy = fy - 0.25 * u - k * 0.18 * u * (120 / Math.max(120, feed)); wline(ctx, v, [fx0 + 2 * u, yy - 0.0 * u, x - 2 * u, yy - 6 * u + 0.4 * u], 0.5, BLUE); }
  /* 배지 트레이(오른쪽) */
  const oy = y + 60 * u, ox0 = x + w, ox1 = x + w + 34 * u;
  wline(ctx, v, [ox0, oy - 10 * u, ox0 + 4 * u, oy, ox1, oy - 3 * u, ox1 + 2 * u, oy - 9 * u], 1.6, BLUE);
  const out = st.out || 0;
  for (let k = 0; k < out; k++) { const yy = oy - 0.6 * u - k * 0.28 * u, sk = (hash2(k, 3, 5) - 0.5) * 1.6 * u; wline(ctx, v, [ox0 + 5 * u + sk, yy, ox1 - 2 * u + sk, yy - 3 * u], 0.6, BLUE); }
  /* 조작판과 START(핑크 민판 동그라미) */
  wrect(ctx, v, x + 66 * u, y + 6 * u, 26 * u, 12 * u, BLUE, 1);
  wcirc(ctx, v, x + 86 * u, y + 12 * u, 3 * u, PINK);
  for (let k = 0; k < 6; k++) wrect(ctx, v, x + 68 * u + (k % 3) * 4.4 * u, y + 8 * u + ((k / 3) | 0) * 4.4 * u, 3.4 * u, 3.4 * u, BLUE, 0.8);
  if (st.display) wtext(ctx, v, st.display, x + 70 * u, y + 4.6 * u, 3.6 * u, F_MONO, BLUE);
  /* 옆 덮개(걸림 장면) */
  if (st.side) { wrect(ctx, v, x + 22 * u, y + 30 * u, 56 * u, 22 * u, BLUE, 1, [6, 4]); }
  /* 종이 길 */
  if (st.path) wline(ctx, v, [x - 2 * u, fy - 6 * u, dx - R, dy + R * 0.2, dx + R, dy + R * 0.4, ox0 + 4 * u, oy - 1 * u], 0.8, BLUE, [4, 4]);
}
/* 드럼 원통 면: 축이 가로인 원통을 정면에서(메시 칸 수천). rect는 세계 [x0,y0,x1,y1], ang은 회전(도) */
function drumMesh(ctx, v, rect, ang, color, cols = 72, rows = 48) {
  const [x0, y0, x1, y1] = rect, cy = (y0 + y1) / 2, R = (y1 - y0) / 2;
  if (!v.sees(x0, y0, x1, y1)) return;
  ctx.strokeStyle = color; ctx.lineWidth = 0.7; ctx.beginPath();
  for (let i = 0; i <= cols; i++) { const x = v.X(lerp(x0, x1, i / cols)); ctx.moveTo(x, v.Y(y0)); ctx.lineTo(x, v.Y(y1)); }
  const off = ((ang % (360 / rows)) + 360 / rows) % (360 / rows);
  for (let j = 0; j < rows; j++) { const a = (-90 + j * 360 / rows + off) * D2R; if (Math.cos(a) <= 0.02) continue; const y = v.Y(cy + Math.sin(a) * R); ctx.moveTo(v.X(x0), y); ctx.lineTo(v.X(x1), y); }
  ctx.stroke();
  /* 원통 그늘은 망점: 가장자리로 갈수록 굵게 */
  ctx.save(); ctx.globalCompositeOperation = 'multiply';
  wht(ctx, v, color, 15, (y1 - y0) / 40, rect, (wx, wy) => { const s = Math.abs((wy - cy) / R); return (y1 - y0) / 40 * 0.5 * Math.sqrt(clamp(0.08 + s * s * 0.8)); });
  ctx.restore();
}

/* ── 서브 뷰: 쪽 좌표를 다른 자리(판 위 칸)로 옮겨 그릴 때 ── */
function subView(v, k2, ox2, oy2, z2) {
  const W = v.W, H = v.H, top = v.top;
  return {
    k: k2, ox: ox2, oy: oy2, W, H, top, z: z2, base: v.base,
    cam: { x: (W / 2 - ox2) / k2, y: (top + H / 2 - oy2) / k2, z: z2 },
    X: x => ox2 + x * k2, Y: y => oy2 + y * k2, L: l => l * k2,
    wx: sx => (sx - ox2) / k2, wy: sy => (sy - oy2) / k2,
    x0: -ox2 / k2, x1: (W - ox2) / k2, y0: (top - oy2) / k2, y1: (top + H - oy2) / k2,
    sees(a, b, c, d) { return c >= this.x0 && a <= this.x1 && d >= this.y0 && b <= this.y1; }
  };
}
/* 쪽 하나를 세계 사각형(x,y 왼쪽 위, 폭 w)에 그림. rot180이면 거꾸로 */
function drawPageAt(ctx, v, issue, key, x, y, w, p, rot180) {
  const s = w / 1000, side = PAGEOWN[key][1], x0p = PG(side);
  if (!v.sees(x, y, x + w, y + 1414 * s)) return;
  const k2 = v.k * s;
  if (k2 * 1000 < 6) { wrect(ctx, v, x, y, w, 1414 * s, PAPER); wrect(ctx, v, x, y, w, 1414 * s, BLUE, 0.5); return; }
  /* 작게 보이는 p=1 쪽은 쪽 그림 캐시로(임포지션·접지 장면이 스물네 쪽을 한 화면에 그릴 때) */
  if (p === 1 && !E.pimg && !E.printing && k2 * 1000 < 400) {
    const im = pageImage(issue, key, 400), X = v.X(x), Y = v.Y(y), Wd = v.L(w), Hd = v.L(1414 * s);
    if (!rot180) ctx.drawImage(im, X, Y, Wd, Hd);
    else { ctx.save(); ctx.translate(X + Wd / 2, Y + Hd / 2); ctx.rotate(Math.PI); ctx.drawImage(im, -Wd / 2, -Hd / 2, Wd, Hd); ctx.restore(); }
    return;
  }
  let ox2 = v.X(x) - x0p * k2, oy2 = v.Y(y) + 707 * k2;
  if (!rot180) { drawPage(ctx, subView(v, k2, ox2, oy2, v.z * s), issue, key, p); return; }
  const cx = v.X(x + w / 2), cy = v.Y(y + 707 * s), dx = 2 * cx - v.W, dy = 2 * cy - 2 * v.top - v.H;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(Math.PI); ctx.translate(-cx, -cy); ctx.translate(dx, dy);
  drawPage(ctx, subView(v, k2, ox2 - dx, oy2 - dy, v.z * s), issue, key, p);
  ctx.restore();
}
/* A4 한 장의 4×2 배치: 윗줄 5↻ 4↻ 3↻ 2↻, 아랫줄 6 7 뒤표지 앞표지 */
const IMPO = [['p5', 0, 0, 1], ['p4', 1, 0, 1], ['p3', 2, 0, 1], ['p2', 3, 0, 1], ['p6', 0, 1, 0], ['p7', 1, 1, 0], ['back', 2, 1, 0], ['cover', 3, 1, 0]];
/* 판(A4 가로)의 세계 사각형 x,y 왼쪽 위, 폭 w(=4쪽 폭). f(k): 칸 k의 등장 정도 0-1 */
function drawImposed(ctx, v, issue, x, y, w, f) {
  const pw = w / 4, ph = pw * 1.414;
  sheet(ctx, v, x, y, w, ph * 2, 0.9);
  IMPO.forEach(([key, c, r, rot], k) => {
    const a = f ? f(k) : 1; if (a <= 0) return;
    const tx = x + c * pw, ty = y + r * ph;
    if (a >= 1) drawPageAt(ctx, v, issue, key, tx, ty, pw, 1, !!rot);
    else { /* 미끄러져 들어오는 중: 아래쪽에서 올라오며 돌아 앉음 */
      const e = ease(a), sx = lerp(x + w * 0.5 - pw / 2, tx, e), sy = lerp(y + ph * 2.6, ty, e);
      const spin = rot ? e : 0;
      if (spin > 0 && spin < 1) { const cx = v.X(sx + pw / 2), cy = v.Y(sy + ph / 2); ctx.save(); ctx.translate(cx, cy); ctx.rotate(Math.PI * spin); ctx.translate(-cx, -cy); drawPageAt(ctx, v, issue, key, sx, sy, pw, 1, false); ctx.restore(); }
      else drawPageAt(ctx, v, issue, key, sx, sy, pw, 1, !!rot && spin >= 1);
    }
  });
  /* 접힌선 자국(블루 0.5px)과 칼집 점선 */
  ctx.strokeStyle = BLUE; ctx.lineWidth = 0.5;
  ctx.setLineDash([4, 4]); ctx.beginPath();
  for (let c = 1; c < 4; c++) { ctx.moveTo(v.X(x + c * pw), v.Y(y)); ctx.lineTo(v.X(x + c * pw), v.Y(y + ph * 2)); }
  ctx.moveTo(v.X(x), v.Y(y + ph)); ctx.lineTo(v.X(x + w), v.Y(y + ph)); ctx.stroke(); ctx.setLineDash([]);
}

/* ── 쪽 그림 캐시(p=1, 독자 손댄 것 포함). 접지·인쇄에 씀 ── */
const PIMG = new Map();
E.uv = 0; /* 독자 손댈 때마다 올라감 */
function pageImage(issue, key, wpx) {
  const k = issue + '|' + key + '|' + wpx + (E.printing ? '|P' : '');
  const c = PIMG.get(k); if (c && c.uv === E.uv) return c.cv;
  const hpx = Math.round(wpx * 1.414), cv = c ? c.cv : document.createElement('canvas');
  cv.width = wpx; cv.height = hpx; const ctx = cv.getContext('2d');
  const save = { W: E.W, H: E.H, fx: E.fx }; E.W = wpx; E.H = hpx; E.fx = { smear: 0, jitter: 0, ghosts: 0, curl: 0 }; E.pimg = true;
  const side = PAGEOWN[key][1];
  const v = View({ x: PG(side) + 500, y: 0, z: 2 }, wpx, hpx, 0, 'contain');
  ctx.fillStyle = PAPER; ctx.fillRect(0, 0, wpx, hpx);
  try { drawPage(ctx, v, issue, key, 1); } catch (e) { console.error('pageImage', issue, key, e); }
  E.W = save.W; E.H = save.H; E.fx = save.fx; E.pimg = false;
  PIMG.set(k, { cv, uv: E.uv }); return cv;
}
function userTouched(S) { E.uv++; touched(S); }

/* ── 접히는 종이: 종이 한 장(사각형)을 접는 선 기준으로 반 넘김. 뒷면은 빈 재생지 ── */
function foldFlap(ctx, v, rect, axis, t, drawFront) {
  /* rect=[x,y,w,h] 세계. axis 'h': 위 반쪽이 아래로, 'v': 오른쪽 반쪽이 왼쪽으로 */
  const [x, y, w, h] = rect, c = Math.cos(t * Math.PI);
  if (axis === 'h') {
    const fy = y + h / 2, sy = v.Y(fy);
    ctx.save(); ctx.translate(0, sy); ctx.scale(1, Math.max(0.002, Math.abs(c))); ctx.translate(0, -sy);
    if (c > 0) { ctx.beginPath(); ctx.rect(v.X(x), v.Y(y), v.L(w), v.L(h / 2)); ctx.clip(); drawFront(); }
    ctx.restore();
    /* 넘어간 뒤: 뒷면(빈 재생지)이 아래 반 위에. 거울 변환 없이 세계 좌표로(화면 밖 섬유가 빠지지 않게) */
    if (c <= 0) { const hh = (h / 2) * -c; sheet(ctx, v, x, fy, w, hh, 0.6); if (v.L(Math.min(w, hh)) > 30) fibers(ctx, v, [x, fy, x + w, fy + hh], 0.5, 0.9); }
  } else {
    const fx = x + w / 2, sx = v.X(fx);
    ctx.save(); ctx.translate(sx, 0); ctx.scale(Math.max(0.002, Math.abs(c)), 1); ctx.translate(-sx, 0);
    if (c > 0) { ctx.beginPath(); ctx.rect(sx, v.Y(y), v.L(w / 2), v.L(h)); ctx.clip(); drawFront(); }
    ctx.restore();
    if (c <= 0) { const ww = (w / 2) * -c; sheet(ctx, v, fx - ww, y, ww, h, 0.6); if (v.L(Math.min(ww, h)) > 30) fibers(ctx, v, [fx - ww, y, fx, y + h], 0.5, 0.2); }
  }
}
/* 접힌선 가까이: 눌린 선과 결(근경 주걱은 장면이 그림) */
function creaseClose(ctx, v, x0, y0, x1, y1, depth) {
  wline(ctx, v, [x0, y0, x1, y1], Math.max(0.5, v.L(0.6)), BLUE);
  const n = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / n, uy = (y1 - y0) / n;
  ctx.save(); ctx.globalCompositeOperation = 'multiply';
  wht(ctx, v, BLUE, 15, 1.2, [Math.min(x0, x1) - 6, Math.min(y0, y1) - 6, Math.max(x0, x1) + 6, Math.max(y0, y1) + 6], (wx, wy) => { const d = Math.abs((wx - x0) * uy - (wy - y0) * ux); return d < 4 ? 0.55 * depth * (1 - d / 4) : 0; });
  ctx.restore();
}

/* ── 작은 DOM 연장 ── */
function btn(parent, cls, html, label) { const b = mk('button', cls, html, parent); b.type = 'button'; if (label) b.setAttribute('aria-label', label); return b; }
const seedDir = n => { const a = hash2(n, 7, 11) * TAU; return [Math.cos(a), Math.sin(a)]; };
/* 문자열 속 첫 숫자(K, M, 쉼표 포함) */
function firstNum(s) { if (s == null) return null; const m = String(s).replace(/,/g, '').match(/(\d+(?:\.\d+)?)\s*([KkM]?)/); if (!m) return null; let n = parseFloat(m[1]); if (m[2] === 'K' || m[2] === 'k') n *= 1e3; if (m[2] === 'M') n *= 1e6; return n; }
