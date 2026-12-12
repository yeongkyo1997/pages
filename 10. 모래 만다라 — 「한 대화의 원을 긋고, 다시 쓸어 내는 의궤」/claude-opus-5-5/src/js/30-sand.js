// 모래 격자: 칸마다 재질(Uint8)·색(Uint8)·떨군 순번(Uint32). 이미지는 바뀐 바닥만 putImageData.
// mat: 0 빈 칸, 1 떨어지는 중(굳지 않음), 2 굳음
class Floor {
  constructor(w, h, cw, ch, ox, oy, u, v) {
    this.w = w; this.h = h; this.cw = cw; this.ch = ch; this.ox = ox; this.oy = oy; this.u = u; this.v = v;
    this.mat = new Uint8Array(w * h); this.col = new Uint8Array(w * h); this.ord = new Uint32Array(w * h);
    this.cv = document.createElement('canvas'); this.cv.width = w; this.cv.height = h;
    this.cx = this.cv.getContext('2d');
    this.img = this.cx.createImageData(w, h);
    this.dirty = false; this.count = 0; this.reader = 0; this.act = []; this.seed = (w * 31 + h) | 0;
  }
  inb(i, j) { return i >= 0 && j >= 0 && i < this.w && j < this.h; }
  put(i, j, c, ord, m = 2) {
    const k = j * this.w + i;
    if (!this.mat[k]) { this.count++; if (ord) this.reader++; }
    this.mat[k] = m; this.col[k] = c; this.ord[k] = ord;
    if (m === 1) this.act.push(k);
    this.paint(k);
  }
  clear(i, j) {
    const k = j * this.w + i;
    if (!this.mat[k]) return;
    this.count--; if (this.ord[k]) this.reader--;
    this.mat[k] = 0; this.ord[k] = 0; this.paint(k);
  }
  paint(k) {
    const d = this.img.data, o = k * 4;
    if (this.mat[k] !== 2) { d[o + 3] = 0; }
    else {
      const i = k % this.w, j = (k / this.w) | 0;
      const pc = PAL[this.col[k]][(hash2(i, j, this.seed) * 3) | 0];
      d[o] = pc[0]; d[o + 1] = pc[1]; d[o + 2] = pc[2]; d[o + 3] = 255;
    }
    this.dirty = true;
  }
  repaintAll() { for (let k = 0; k < this.mat.length; k++) this.paint(k); }
  flush() { if (this.dirty) { this.cx.putImageData(this.img, 0, 0); this.dirty = false; } }
  cellWorld(i, j) {
    const a = (i + 0.5) * this.cw, b = (j + 0.5) * this.ch;
    return [this.ox + a * this.u[0] + b * this.v[0], this.oy + a * this.u[1] + b * this.v[1]];
  }
  worldToCell(x, y) {
    const dx = x - this.ox, dy = y - this.oy;
    return [Math.floor((dx * this.u[0] + dy * this.u[1]) / this.cw), Math.floor((dx * this.v[0] + dy * this.v[1]) / this.ch)];
  }
  wipe() {
    this.mat.fill(0); this.ord.fill(0); this.col.fill(0); this.count = 0; this.reader = 0; this.act.length = 0;
    this.img.data.fill(0); this.dirty = true;
  }
}

// 문 앞 바닥: 반지름 [v0, v1], 접선 너비 wWorld. 국소 v가 바깥(화면 아래)이다.
function doorFloor(dir, v0, v1, wWorld, cw, ch = cw) {
  const ax = doorAxes(dir);
  const w = Math.max(4, Math.round(wWorld / cw)), h = Math.max(4, Math.round((v1 - v0) / ch));
  const ox = ax.v[0] * v0 - ax.u[0] * (w * cw) / 2;
  const oy = ax.v[1] * v0 - ax.u[1] * (w * cw) / 2;
  return new Floor(w, h, cw, ch, ox, oy, ax.u, ax.v);
}

// 바닥 변환: 칸 (a,b) → 화면
function applyFloor(ctx, cam, base, fl) {
  const d = E.dpr * base.k;
  const A11 = cam.c * cam.s, A12 = -cam.sn * cam.s, A21 = cam.sn * cam.s, A22 = cam.c * cam.s;
  const e = cam.ax - (cam.c * cam.cx - cam.sn * cam.cy) * cam.s, f = cam.ay - (cam.sn * cam.cx + cam.c * cam.cy) * cam.s;
  const m11 = fl.u[0] * fl.cw, m12 = fl.v[0] * fl.ch, m21 = fl.u[1] * fl.cw, m22 = fl.v[1] * fl.ch;
  const a = A11 * m11 + A12 * m21, c = A11 * m12 + A12 * m22, b = A21 * m11 + A22 * m21, dd = A21 * m12 + A22 * m22;
  const X0 = A11 * fl.ox + A12 * fl.oy + e, Y0 = A21 * fl.ox + A22 * fl.oy + f;
  ctx.setTransform(a * d, b * d, c * d, dd * d, (base.x + base.k * X0) * E.dpr, (base.y + base.k * Y0) * E.dpr);
}

// 단3부터는 칸 좌표로 시드를 정한 6-9모서리 다각형 알갱이로, 결정면 세 농도(100·82·64%)
const GRAIN_SHAPES = [];
(function () {
  for (let s = 0; s < 256; s++) {
    const r = mulberry32(s * 977 + 13);
    const n = 6 + Math.floor(r() * 4);
    const pts = [];
    const a0 = r() * TAU;
    for (let k = 0; k < n; k++) {
      const a = a0 + (k / n) * TAU + (r() - 0.5) * (TAU / n) * 0.5;
      const rr = 0.38 + r() * 0.14;
      pts.push(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    const ap = [(r() - 0.5) * 0.16, (r() - 0.5) * 0.16];
    GRAIN_SHAPES.push({ n, pts, ap });
  }
})();
function drawGrain(ctx, x, y, size, c, seed, alpha = 1) {
  const g = GRAIN_SHAPES[(seed >>> 0) & 255];
  const pal = PAL[c];
  const n = g.n, P = g.pts;
  const ax = x + g.ap[0] * size, ay = y + g.ap[1] * size;
  const third = Math.ceil(n / 3);
  ctx.globalAlpha = alpha;
  for (let f = 0; f < 3; f++) {
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    const k0 = f * third, k1 = Math.min(n, (f + 1) * third);
    for (let k = k0; k <= k1; k++) {
      const kk = k % n;
      ctx.lineTo(x + P[kk * 2] * size, y + P[kk * 2 + 1] * size);
    }
    ctx.closePath();
    ctx.fillStyle = rgb(pal[(f + seed) % 3]);
    ctx.fill();
  }
  if (size > 24) {
    ctx.beginPath();
    for (let k = 0; k < n; k++) {
      const X = x + P[k * 2] * size, Y = y + P[k * 2 + 1] * size;
      if (k) ctx.lineTo(X, Y); else ctx.moveTo(X, Y);
    }
    ctx.closePath();
    ctx.strokeStyle = inkA(c === 4 ? 0.5 : 0.28);
    ctx.lineWidth = Math.max(1, size * 0.012);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

// 바닥 그리기: 칸이 14px보다 작으면 이미지, 크면 다각형 알
function drawFloor(ctx, cam, base, fl, alpha = 1) {
  if (!fl || !fl.count) return;
  const cellPx = Math.min(fl.cw, fl.ch) * cam.s * base.k;
  if (cellPx < 14) {
    fl.flush();
    applyFloor(ctx, cam, base, fl);
    ctx.imageSmoothingEnabled = cellPx < 2.2;
    ctx.globalAlpha = alpha;
    ctx.drawImage(fl.cv, 0, 0);
    ctx.globalAlpha = 1;
    drawActive(ctx, cam, base, fl, cellPx);
    return;
  }
  // 보이는 칸만
  const corners = [[0, 0], [E.vw, 0], [0, E.vh], [E.vw, E.vh]].map(([X, Y]) => fl.worldToCell(...s2w(cam, X, Y)));
  let i0 = Infinity, i1 = -Infinity, j0 = Infinity, j1 = -Infinity;
  for (const [i, j] of corners) { i0 = Math.min(i0, i); i1 = Math.max(i1, i); j0 = Math.min(j0, j); j1 = Math.max(j1, j); }
  i0 = Math.max(0, i0 - 1); j0 = Math.max(0, j0 - 1); i1 = Math.min(fl.w - 1, i1 + 1); j1 = Math.min(fl.h - 1, j1 + 1);
  if ((i1 - i0 + 1) * (j1 - j0 + 1) > (E.tier === 0 ? 9000 : E.tier === 1 ? 5000 : 2500)) { // 너무 많으면 이미지로
    fl.flush(); applyFloor(ctx, cam, base, fl); ctx.imageSmoothingEnabled = false; ctx.drawImage(fl.cv, 0, 0); return;
  }
  applyScreen(ctx, base);
  const size = cellPx / base.k;
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const k = j * fl.w + i;
    if (fl.mat[k] !== 2) continue;
    const [wx, wy] = fl.cellWorld(i, j);
    const [X, Y] = w2s(cam, wx, wy);
    drawGrain(ctx, X, Y, size * 1.08, fl.col[k], (hash2(i, j, fl.seed) * 4096) | 0, alpha);
  }
  drawActive(ctx, cam, base, fl, cellPx);
}
// 굳지 않은 알: 빠르기에 따라 최대 6px 들썩인다
function drawActive(ctx, cam, base, fl, cellPx) {
  if (!fl.act.length) return;
  applyScreen(ctx, base);
  const jit = 6 * S.kv;
  const size = cellPx / base.k;
  for (const k of fl.act) {
    if (fl.mat[k] !== 1) continue;
    const i = k % fl.w, j = (k / fl.w) | 0;
    const [wx, wy] = fl.cellWorld(i, j);
    let [X, Y] = w2s(cam, wx, wy);
    if (jit > 0.05) { X += (hash2(k, S.frame, 3) - 0.5) * 2 * jit; Y += (hash2(k, S.frame, 5) - 0.5) * 2 * jit; }
    if (size >= 14) drawGrain(ctx, X, Y, size * 1.08, fl.col[k], k * 7);
    else { ctx.fillStyle = rgb(PAL[fl.col[k]][0]); ctx.fillRect(X - size / 2, Y - size / 2, Math.max(1, size), Math.max(1, size)); }
  }
}

// 낙사 칸 규칙: 아래(+j)가 비면 아래로, 막히면 왼쪽 아래나 오른쪽 아래로 무작위. 바닥 밖은 벽.
function stepFall(fl, rnd, mask) {
  if (!fl.act.length) return false;
  const W = fl.w, H = fl.h;
  fl.act.sort((a, b) => b - a); // 아래쪽 먼저
  const next = [];
  for (const k of fl.act) {
    if (fl.mat[k] !== 1) continue;
    const i = k % W, j = (k / W) | 0;
    let ni = -1, nj = -1;
    const free = (a, b) => a >= 0 && a < W && b < H && !fl.mat[b * W + a] && (!mask || mask[b * W + a]);
    if (free(i, j + 1)) { ni = i; nj = j + 1; }
    else {
      const l = free(i - 1, j + 1), r = free(i + 1, j + 1);
      if (l && r) { ni = rnd() < 0.5 ? i - 1 : i + 1; nj = j + 1; }
      else if (l) { ni = i - 1; nj = j + 1; }
      else if (r) { ni = i + 1; nj = j + 1; }
    }
    if (ni < 0) { fl.mat[k] = 2; fl.paint(k); continue; }
    const nk = nj * W + ni;
    fl.mat[nk] = 1; fl.col[nk] = fl.col[k]; fl.ord[nk] = fl.ord[k];
    fl.mat[k] = 0; fl.ord[k] = 0; fl.paint(k);
    next.push(nk);
  }
  fl.act = next;
  return next.length > 0;
}
// 한 알을 곧바로 쉴 자리까지 내려놓는다(결정적, 씨앗 rnd). mirror면 좌우가 뒤집힌 판.
function settleDrop(fl, i, rnd, mirror) {
  const W = fl.w, H = fl.h;
  if (fl.mat[i]) return -1;
  let j = 0;
  for (;;) {
    const f = (a, b) => a >= 0 && a < W && b < H && !fl.mat[b * W + a];
    if (f(i, j + 1)) { j++; continue; }
    const l = f(i - 1, j + 1), r = f(i + 1, j + 1);
    if (l && r) { const goLeft = rnd() < 0.5; i += (goLeft !== !!mirror) ? -1 : 1; j++; continue; }
    if (l) { i--; j++; continue; }
    if (r) { i++; j++; continue; }
    break;
  }
  return j * W + i;
}
