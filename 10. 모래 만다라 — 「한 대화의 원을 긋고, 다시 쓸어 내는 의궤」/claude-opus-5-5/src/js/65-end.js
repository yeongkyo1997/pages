// 중심과 그 뒤: 지금(중심), 해체, 흘려보내기, 한 문장, 서고.

const PALCSS = PAL.map((row) => row.map((c) => rgb(c)));

// 떨군 알의 순서 목록(넘친 알과 긁어 낸 알은 빠진다)
const ORDC = { key: '', ords: new Uint32Array(0) };
function orderedDrops() {
  const key = DROP.n + ':' + DROP.rm;
  if (ORDC.key === key) return ORDC.ords;
  const a = [];
  for (let k = 1; k <= DROP.n; k++) if (!DROP.removed[k]) a.push(k);
  ORDC.key = key; ORDC.ords = Uint32Array.from(a);
  return ORDC.ords;
}

// ── 중심의 나선: 12,000자리, 바깥 둘레에서 안으로 ─────────────
const SPI = { R: 0.245, N: 12000, d: 0, x: null, y: null };
(function () {
  const R = SPI.R, N = SPI.N;
  const d = Math.sqrt((Math.PI * R * R) / N); // 한 알의 간격: N알이 원을 꼭 채운다
  SPI.d = d;
  SPI.x = new Float32Array(N); SPI.y = new Float32Array(N);
  let th = Math.PI, r = R - d / 2;
  for (let k = 0; k < N; k++) {
    SPI.x[k] = Math.cos(th) * r; SPI.y[k] = Math.sin(th) * r;
    const dth = d / Math.max(r, d);
    th += dth;
    r = Math.max(d * 0.25, r - (d * dth) / TAU);
  }
})();
function spiralAt(k) {
  const q = k % SPI.N, lay = (k / SPI.N) | 0; // 12,000을 넘으면 한 겹 위에
  return [SPI.x[q] + lay * SPI.d * 0.3, SPI.y[q] - lay * SPI.d * 0.3];
}
// 색·농도별 순번 목록(작게 볼 때 한 번에 칠한다)
const SPB = { key: '', lists: null };
function spiralBuckets() {
  const ords = orderedDrops();
  if (SPB.key === ORDC.key && SPB.lists) return SPB.lists;
  const tmp = Array.from({ length: 18 }, () => []);
  for (let k = 0; k < ords.length; k++) { const o = ords[k]; tmp[DROP.col[o] * 3 + (o % 3)].push(k); }
  SPB.key = ORDC.key; SPB.lists = tmp.map((a) => Uint32Array.from(a));
  return SPB.lists;
}

RIT.center = {
  th: [[0.85, 6]],
  close: [0.75],
  sketch(ctx, cam, base, t) {
    if (t <= 0) return;
    applyCam(ctx, cam, base);
    const pitch = SPI.d * 3, A = (TAU * SPI.R) / pitch;
    ctx.beginPath();
    const n = Math.max(2, Math.floor(A * 24 * t));
    for (let k = 0; k <= n; k++) {
      const a = k / 24, r = SPI.R - (pitch * a) / TAU;
      if (r < 0) break;
      const x = Math.cos(Math.PI + a) * r, y = Math.sin(Math.PI + a) * r;
      if (k) ctx.lineTo(x, y); else ctx.moveTo(x, y);
    }
    ctx.lineWidth = wpx(cam, 0.8); ctx.strokeStyle = inkA(0.35); ctx.stroke();
    arc(ctx, 0, 0, SPI.R, 0, TAU, wpx(cam, 1), 0.6);
  },
  placed(p) { return Math.round(Math.min(p / 0.85, 1) * orderedDrops().length); },
  grains(ctx, cam, base, m) {
    const ords = orderedDrops();
    m = Math.min(m, ords.length);
    if (m <= 0) return;
    const px = SPI.d * cam.s;
    if (px >= 14) {
      applyScreen(ctx, base);
      for (let k = 0; k < m; k++) {
        const [x, y] = spiralAt(k);
        const [X, Y] = w2s(cam, x, y);
        if (X < -px || Y < -px || X > E.vw + px || Y > E.vh + px) continue;
        drawGrain(ctx, X, Y, px * 1.1, DROP.col[ords[k]], ords[k]);
      }
      return;
    }
    applyCam(ctx, cam, base);
    const s = SPI.d * 0.94, L = spiralBuckets();
    for (let b = 0; b < 18; b++) {
      const a = L[b];
      if (!a.length || a[0] >= m) continue;
      ctx.beginPath();
      for (let q = 0; q < a.length; q++) {
        const k = a[q];
        if (k >= m) break;
        const [x, y] = spiralAt(k);
        ctx.rect(x - s / 2, y - s / 2, s, s);
      }
      ctx.fillStyle = PALCSS[(b / 3) | 0][b % 3]; ctx.fill();
    }
  },
  lastIdx() { const n = orderedDrops().length; return Math.max(0, Math.min(Math.round((0.75 / 0.85) * n), n) - 1); },
  cam(p) {
    const phi = -1350;
    const [lx, ly] = spiralAt(this.lastIdx());
    // p=0.25: 첫 알들이 놓이는 바깥 둘레(나선의 시작)로 다가간다
    return kfCam([
      [0, L2, 0, 0, phi], [0.25, L2 * 2, SPI.x[0], SPI.y[0], phi], [0.5, L1, 0, 0, phi], [0.66, L3, lx, ly, phi],
      [0.75, { px: 0.6, w: SPI.d }, lx, ly, phi], [0.84, L3, lx, ly, phi], [1, L0, 0, 0, phi],
    ], p);
  },
  mid(ctx, cam, base, p) {
    this.sketch(ctx, cam, base, 1);
    const m = this.placed(p);
    this.grains(ctx, cam, base, m);
    // 단4: 막 놓인 알의 순번을 알 위에 크게
    const px = SPI.d * cam.s;
    if (m && px > E.short * 0.3 && fontsReady) {
      const o = orderedDrops()[m - 1];
      const [X, Y] = w2s(cam, ...spiralAt(m - 1));
      const fs = Math.round(E.short * 0.15), txt = fmt(o);
      applyScreen(ctx, base);
      ctx.font = `700 ${fs}px ${FONT_B}`;
      const w = ctx.measureText(txt).width;
      ctx.fillStyle = 'rgba(242,237,227,.86)';
      ctx.fillRect(X - w / 2 - fs * 0.25, Y - fs * 0.62, w + fs * 0.5, fs * 1.24);
      sText(ctx, base, txt, X, Y, fs, 0.6, 'center', true);
    }
    bigNum(ctx, base, 'center', 0.85, p, fmt(orderedDrops().length), '알', 'c', { hold: 0.1, span: 0.06 });
  },
  res(ctx, cam, base, when, sand) {
    if (when !== 'past') return;
    this.sketch(ctx, cam, base, 1);
    if (sand) this.grains(ctx, cam, base, orderedDrops().length);
  },
  labels(p, cam) {
    const ords = orderedDrops(), n = ords.length, m = this.placed(p);
    setLive('lastord', m ? fmt(ords[m - 1]) : '—');
    setLive('fill', Math.round((n / SPI.N) * 100) + '%');
    if (p >= 0.66 && p < 0.84 && m) {
      const [X, Y] = w2s(cam, ...spiralAt(m - 1));
      lblNear('last', X, Y, SPI.d * cam.s * 0.6 + 12);
    }
    const keys = [];
    if (p >= 0.1) keys.push('count');
    if (p >= 0.86) keys.push('others', 'ratio');
    lblStack(keys);
  },
  aria(p) {
    const n = orderedDrops().length;
    if (!n) return '중심. 떨군 알이 없어 중심은 비어 있다. 장인은 채워 주지 않는다.';
    return `중심. 떨군 알 ${fmt(n)} 가운데 ${fmt(this.placed(p))}알이 떨군 순서와 색 그대로 나선에 놓였다. 채운 비율 ${Math.round((n / SPI.N) * 100)}%(설명용).`;
  },
};

// ── 해체: 모든 모래 칸을 모은다 ─────────────────────────────
// 쓸 알: 바닥의 모든 칸, 무너짐 판의 높이, 중심의 나선
const SW = { key: '', n: 0, r: null, ux: null, uy: null, th: null, c: null, w: null, cnt: [0, 0, 0, 0, 0, 0], total: 0 };
function sandKey() {
  let s = 0;
  for (const k in F) if (F[k] instanceof Floor) s += F[k].count * 3 + F[k].reader;
  return `${s}:${DROP.n}:${DROP.rm}:${RIT.r9.total || 0}:${RIT.r8.fixes || 0}:${RIT.r10.moves || 0}`;
}
function gatherSand() {
  const key = sandKey();
  if (SW.key === key) return SW;
  const R = [], T = [], C = [], Wt = [];
  const cnt = [0, 0, 0, 0, 0, 0];
  const push = (x, y, c, w) => { R.push(Math.hypot(x, y)); T.push(Math.atan2(y, x)); C.push(c); Wt.push(w); cnt[c] += w; };
  for (const k in F) {
    const fl = F[k];
    if (!(fl instanceof Floor) || !fl.count) continue;
    for (let q = 0; q < fl.mat.length; q++) if (fl.mat[q] === 2) { const [x, y] = fl.cellWorld(q % fl.w, (q / fl.w) | 0); push(x, y, fl.col[q], 1); }
  }
  const r9 = RIT.r9;
  if (r9.h) for (let q = 0; q < NB * NB; q++) if (r9.h[q]) { const [x, y] = r9.cellW(q % NB, (q / NB) | 0); push(x, y, 5, r9.h[q]); }
  const ords = orderedDrops();
  for (let k = 0; k < ords.length; k++) { const [x, y] = spiralAt(k); push(x, y, DROP.col[ords[k]], 1); }
  SW.key = key; SW.n = R.length;
  SW.r = Float32Array.from(R); SW.th = Float32Array.from(T); SW.c = Uint8Array.from(C); SW.w = Uint8Array.from(Wt);
  SW.ux = SW.th.map(Math.cos); SW.uy = SW.th.map(Math.sin);
  SW.cnt = cnt; SW.total = cnt.reduce((a, b) => a + b, 0);
  return SW;
}
function sweptCount() { return gatherSand().total; }
// 더미의 자리: 한 칸 = 1알의 눈금(열셋째 독백이 도착 칸을 미리 찍는다)과 34°의 둔덕
function pileGeom() {
  const n = sweptCount();
  const g = 0.006, side = Math.max(1, Math.ceil(Math.sqrt(n))), rows = Math.max(1, Math.ceil(n / side));
  const ox = (-side * g) / 2, oy = (-rows * g) / 2, yb = oy + rows * g; // 눈금판과 더미는 원의 중심에 선다
  const hw = Math.sqrt(Math.max(1, n) / TAN34);
  return { n, g, side, rows, ox, oy, yb, hw, hh: TAN34 * hw };
}
// 더미 전체가 들어오는 높이(단2를 넘지 않고, 너무 크면 단1의 80%에서 멈춘다)
function pileFit(Wd, Hd, fw = 0.7, fh = 0.4) {
  return clamp(Math.min((fw * E.vw) / Wd, (fh * E.vh) / Hd) / E.s1, L1 * 0.8, L2);
}

// 더미를 다 보는 카메라 [배율, cx, cy]. 데스크톱은 더미를 왼쪽 위로 비켜 세워 오른쪽 아래를 거대한 척수에 내준다.
function pileView() {
  const G = pileGeom(), W = 2 * G.hw * G.g, H = G.hh * G.g, py = G.yb - H * 0.5, fit = pileFit(W, H), sF = fit * E.s1;
  return E.mobile ? [fit, 0, py + (E.ay - 0.32 * E.vh) / sF] : [fit, (E.ax - 0.42 * E.vw) / sF, py + (E.ay - 0.4 * E.vh) / sF];
}

// 칸에 모인 알의 색을 평균한다. 모일수록 다섯 안료가 섞인 회색으로.
const BIN = { N: 0, ext: 1.06, acc: null, img: null, cv: null, cx: null };
const DIS = { wobAmp: 0, wobDir: 1, st: null };
function binRender(ctx, cam, base, q, mix, clipX) {
  const N = E.tier === 0 ? 256 : E.tier === 1 ? 200 : 150;
  if (BIN.N !== N) {
    BIN.N = N; BIN.acc = new Float32Array(N * N * 4);
    BIN.cv = document.createElement('canvas'); BIN.cv.width = N; BIN.cv.height = N;
    BIN.cx = BIN.cv.getContext('2d'); BIN.img = BIN.cx.createImageData(N, N);
  }
  const P = gatherSand(), ext = BIN.ext, sc = N / (2 * ext), acc = BIN.acc;
  acc.fill(0);
  const f = Math.pow(0.96, 75 * q);
  const A = DIS.wobAmp * DIS.wobDir * (1 - f);
  const stride = E.tier === 2 ? 2 : 1;
  for (let k = 0; k < P.n; k += stride) {
    const r = P.r[k] * f;
    let cx = P.ux[k], cy = P.uy[k];
    if (A) { const t = P.th[k] + A * (0.75 + 0.25 * Math.sin(5 * P.th[k])); cx = Math.cos(t); cy = Math.sin(t); }
    const i = ((cx * r + ext) * sc) | 0, j = ((cy * r + ext) * sc) | 0;
    if (i < 0 || j < 0 || i >= N || j >= N) continue;
    const b = (j * N + i) * 4, c = PAL[P.c[k]][1], w = P.w[k];
    acc[b] += c[0] * w; acc[b + 1] += c[1] * w; acc[b + 2] += c[2] * w; acc[b + 3] += w;
  }
  const d = BIN.img.data, G = PAL[5][1];
  for (let b = 0; b < acc.length; b += 4) {
    const w = acc[b + 3];
    if (!w) { d[b + 3] = 0; continue; }
    const m = Math.min(1, mix + (w > 1 ? 0.1 * Math.log2(w) : 0));
    d[b] = lerp(acc[b] / w, G[0], m); d[b + 1] = lerp(acc[b + 1] / w, G[1], m); d[b + 2] = lerp(acc[b + 2] / w, G[2], m); d[b + 3] = 255;
  }
  BIN.cx.putImageData(BIN.img, 0, 0);
  ctx.save();
  if (clipX !== undefined) { applyScreen(ctx, base); ctx.beginPath(); ctx.rect(-10, -10, Math.max(0, clipX + 10), E.vh + 20); ctx.clip(); }
  applyCam(ctx, cam, base);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(BIN.cv, -ext, -ext, 2 * ext, 2 * ext);
  ctx.restore();
}
// 단4: 붓털 끝 사이에 끼인 다섯 색의 알(근경 접사). 알 하나가 짧은 변의 절반을 넘는다.
function bristleClose(ctx, base, a) {
  if (a <= 0) return;
  applyScreen(ctx, base);
  ctx.globalAlpha = a;
  ctx.fillStyle = PLASTER_CSS; ctx.fillRect(0, 0, E.vw, E.vh);
  const S0 = E.short, g = S0 * 0.54, cy = E.vh * 0.56;
  for (let q = 0; q < 9; q++) {
    const x0 = E.vw / 2 + (q - 4) * g * 0.62 + (hash2(q, 7, 3) - 0.5) * g * 0.2;
    const x1 = x0 + (hash2(q, 8, 3) - 0.5) * g * 0.3;
    const y1 = cy - g * (0.2 + hash2(q, 9, 3) * 0.2);
    ctx.strokeStyle = inkA(0.85); ctx.lineWidth = Math.max(3, S0 * 0.03 * (0.7 + hash2(q, 5, 3) * 0.6)); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x0, -20); ctx.quadraticCurveTo(x0, y1 * 0.55, x1, y1); ctx.stroke();
  }
  ctx.lineCap = 'butt';
  for (let c = 0; c < 5; c++) drawGrain(ctx, E.vw / 2 + (c - 2) * g * 0.66, cy + (c % 2 ? g * 0.22 : -g * 0.06), g, c, 1700 + c, a);
  ctx.globalAlpha = 1;
}
// 손비(근경): 묶음이 원점. 자루는 왼쪽(−x)으로 화면 폭보다 길게, 붓털 부채는 오른쪽(+x)으로 끌린다.
function handBroom(ctx, W, Lh) {
  const bl = W * 0.8, hb = W * 0.13, rh = W * 0.42, th = Math.max(10, W * 0.07);
  ctx.fillStyle = inkA(0.88); ctx.fillRect(-hb - Lh, -th / 2, Lh, th);
  ctx.beginPath(); ctx.moveTo(0, -rh / 2); ctx.lineTo(bl, -W / 2); ctx.lineTo(bl * 1.02, W / 2); ctx.lineTo(0, rh / 2); ctx.closePath();
  ctx.fillStyle = PLASTER_CSS; ctx.fill();
  const lw = Math.max(0.8, W * 0.006);
  ctx.lineWidth = lw; ctx.strokeStyle = inkA(0.7);
  for (let q = 0; q <= 64; q++) {
    const u = q / 64, y0 = (u - 0.5) * rh, y1 = (u - 0.5) * W + (hash2(q, 5, 9) - 0.5) * W * 0.03;
    const L = bl * (0.9 + 0.12 * hash2(q, 4, 9));
    ctx.beginPath(); ctx.moveTo(0, y0); ctx.quadraticCurveTo(L * 0.55, y0 + (y1 - y0) * 0.35, L, y1); ctx.stroke();
  }
  ctx.fillStyle = PLASTER_CSS; ctx.strokeStyle = inkA(1); ctx.lineWidth = Math.max(1.2, W * 0.012);
  ctx.beginPath(); ctx.rect(-hb, -rh * 0.56, hb, rh * 1.12); ctx.fill(); ctx.stroke();
  for (let k = 1; k <= 4; k++) ln(ctx, -hb + (hb * k) / 5, -rh * 0.56, -hb + (hb * k) / 5, rh * 0.56, Math.max(1, W * 0.008), 0.8);
}
function broomW() { return Math.min(clamp(E.vh * 0.34, 150, 420), E.vw * 0.5); }

RIT.dissolve = {
  th: [[0.92, 6]],
  close: [0.53],
  engage: true,
  q(p) { return p < 0.2 ? 0 : p < 0.48 ? (p - 0.2) / 0.56 : p < 0.58 ? 0.5 : Math.min(1, 0.5 + (0.5 * (p - 0.58)) / 0.18); },
  mixAt(q) { return smooth(clamp(q / 0.5)) * 0.5 + (q > 0.5 ? (q - 0.5) * 0.6 : 0); },
  bx(p) { return lerp(E.vw + 20, -E.vw * 0.3, clamp((p - 0.58) / 0.18)); },
  bandY() { return E.ay; },
  bandH() { return clamp(Math.sqrt(sweptCount()) * 0.7, 12, E.vh * 0.14); },
  // 화면 폭의 띠: 다섯 색이 알 수에 비례한 줄무늬로 되풀이된다
  band(ctx, base, x0, x1, gray, ax0, ax1, alpha = 1) {
    if (x1 <= x0) return;
    const P = gatherSand(), tot = P.total || 1, cnt = P.cnt;
    const cols = [], fr = [];
    let acc = 0;
    for (let c = 0; c < 6; c++) { if (!cnt[c]) continue; acc += cnt[c] / tot; fr.push(acc); cols.push(rgb(mixRGB(PAL[c][1], PAL[5][1], gray))); }
    if (!cols.length) return;
    const Y = this.bandY(), hb = this.bandH(), R = 9;
    applyScreen(ctx, base);
    ctx.globalAlpha = alpha;
    for (let X = Math.floor(x0); X < x1; X += 2) {
      const u = (X - ax0) / Math.max(1, ax1 - ax0);
      const v = (((u * R) % 1) + 1) % 1;
      let s = 0;
      while (s < fr.length - 1 && v > fr[s]) s++;
      const h = hb * (0.82 + 0.18 * hash2(X >> 1, 3, 5));
      ctx.fillStyle = cols[s];
      ctx.fillRect(X, Y - h / 2, 2.2, h);
    }
    ctx.globalAlpha = 1;
  },
  // 띠가 양 끝에서 가운데로 말려 들며 회색이 된다
  curl(ctx, base, p) {
    const t = clamp((p - 0.76) / 0.08);
    const a = p < 0.84 ? 1 : 1 - clamp((p - 0.84) / 0.02);
    if (a <= 0) return;
    const hw = lerp(E.vw / 2, E.vw * 0.18, ease(t)), cx = E.vw / 2, Y = this.bandY(), hb = this.bandH();
    this.band(ctx, base, cx - hw, cx + hw, t, cx - hw, cx + hw, a);
    const rr = Math.sqrt((Math.max(0, E.vw / 2 - hw) * hb) / Math.PI) * 0.8 + hb * 0.3;
    applyScreen(ctx, base);
    ctx.globalAlpha = a;
    for (const sx of [-1, 1]) {
      ctx.beginPath(); ctx.arc(cx + sx * hw, Y, rr, 0, TAU);
      ctx.fillStyle = rgb(mixRGB(PAL[2][1], PAL[5][1], Math.min(1, 0.5 + t))); ctx.fill();
      for (let k = 1; k <= 3; k++) { ctx.beginPath(); ctx.arc(cx + sx * hw, Y, (rr * k) / 4, 0, TAU); ctx.lineWidth = Math.max(1, rr * 0.03); ctx.strokeStyle = rgb(PAL[5][0], 0.55); ctx.stroke(); }
    }
    ctx.globalAlpha = 1;
  },
  // 한 칸 = 1알의 눈금 위에 펼쳐진 회색 알
  grid(ctx, cam, base, p) {
    const a = p < 0.9 ? clamp((p - 0.84) / 0.02) : 1 - clamp((p - 0.9) / 0.02);
    if (a <= 0) return;
    const G = pileGeom();
    const filled = Math.round(G.n * clamp((p - 0.84) / 0.04));
    const px = G.g * cam.s;
    const [xa, ya] = s2w(cam, 0, 0), [xb, yb] = s2w(cam, E.vw, E.vh);
    const i0 = Math.max(0, Math.floor((Math.min(xa, xb) - G.ox) / G.g) - 1), i1 = Math.min(G.side - 1, Math.ceil((Math.max(xa, xb) - G.ox) / G.g) + 1);
    const j0 = Math.max(0, Math.floor((Math.min(ya, yb) - G.oy) / G.g) - 1), j1 = Math.min(G.rows - 1, Math.ceil((Math.max(ya, yb) - G.oy) / G.g) + 1);
    if (i1 < i0 || j1 < j0) return;
    if (px < 6 || (i1 - i0 + 1) * (j1 - j0 + 1) > 6000) {
      applyCam(ctx, cam, base);
      ctx.globalAlpha = a; ctx.fillStyle = PALCSS[5][1];
      const full = Math.floor(filled / G.side), part = filled % G.side;
      ctx.fillRect(G.ox, G.oy, G.side * G.g, full * G.g);
      if (part) ctx.fillRect(G.ox, G.oy + full * G.g, part * G.g, G.g);
      ctx.globalAlpha = 1;
      return;
    }
    applyScreen(ctx, base);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const k = j * G.side + i;
      if (k >= filled) continue;
      const [X, Y] = w2s(cam, G.ox + (i + 0.5) * G.g, G.oy + (j + 0.5) * G.g);
      if (px >= 14) drawGrain(ctx, X, Y, px * 1.02, 5, k, a);
      else { ctx.globalAlpha = a; ctx.fillStyle = PALCSS[5][k % 3]; ctx.fillRect(X - px * 0.45, Y - px * 0.45, px * 0.9, px * 0.9); ctx.globalAlpha = 1; }
    }
    applyCam(ctx, cam, base);
    ctx.beginPath();
    for (let i = i0; i <= i1 + 1; i++) { ctx.moveTo(G.ox + i * G.g, G.oy + j0 * G.g); ctx.lineTo(G.ox + i * G.g, G.oy + (j1 + 1) * G.g); }
    for (let j = j0; j <= j1 + 1; j++) { ctx.moveTo(G.ox + i0 * G.g, G.oy + j * G.g); ctx.lineTo(G.ox + (i1 + 1) * G.g, G.oy + j * G.g); }
    ctx.lineWidth = wpx(cam, 0.6); ctx.strokeStyle = inkA(0.35 * a); ctx.stroke();
  },
  // 회색 더미 하나: 넓이 = 쓸어 모은 알 수(한 칸 = 1알)
  mound(ctx, cam, base, kh = 1, a = 1) {
    const G = pileGeom();
    const W = G.hw * G.g, H = G.hh * G.g * kh;
    applyCam(ctx, cam, base);
    ctx.globalAlpha = a;
    ctx.beginPath(); ctx.moveTo(-W, G.yb);
    const n = 48;
    for (let k = 1; k < n; k++) {
      const u = k / n, x = lerp(-W, W, u);
      const y = G.yb - H * (1 - Math.abs(2 * u - 1)) - (hash2(k, 11, 2) - 0.5) * G.g * 2;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, G.yb); ctx.closePath();
    ctx.fillStyle = PALCSS[5][1]; ctx.fill();
    ctx.save(); ctx.clip();
    ctx.fillStyle = PALCSS[5][0];
    for (let k = 0; k < 260; k++) ctx.fillRect(lerp(-W, W, hash2(k, 1, 4)), G.yb - H * hash2(k, 2, 4), G.g * 0.8, G.g * 0.8);
    ctx.restore();
    ln(ctx, -W - G.g * 4, G.yb, W + G.g * 4, G.yb, wpx(cam, 1), 0.6);
    ctx.globalAlpha = 1;
    return [w2s(cam, -W, G.yb), w2s(cam, W, G.yb - H)];
  },
  // 칸 27: 값(30일)만큼의 먹 테두리 칸. 더미 곁에 선다.
  days27(cam) {
    const G = pileGeom();
    const [Xr, Yb] = w2s(cam, G.hw * G.g, G.yb);
    const b = 12, gap = 4, cols = 10, Wt = cols * (b + gap) - gap;
    if (Xr + 18 + Wt < E.vw - 10) return { x: Xr + 18, y: Yb - 3 * (b + gap), b, gap, cols };
    return { x: E.vw / 2 - Wt / 2, y: Yb + 14, b, gap, cols };
  },
  cam(p) {
    const phi = -1440, G = pileGeom();
    const gy = G.oy + (G.rows * G.g) / 2, V = pileView();
    // 0.20-0.48 모이는 고리를 따라 두 배까지 다가가고, 붓털 접사가 화면을 덮는 동안 단1로 돌아온다.
    // 붓이 지나가고 띠가 말리는 동안(0.58-0.84)은 천천히 물러난다.
    return kfCam([
      [0, L0, 0, 0, phi], [0.08, L0, 0, 0, phi], [0.18, L1, 0, 0, phi], [0.48, L1 * 2, 0, 0, phi], [0.5, L1 * 2, 0, 0, phi],
      [0.56, L1, 0, 0, phi], [0.58, L1, 0, 0, phi], [0.84, L1 * 0.8, 0, 0, phi], [0.87, L3, 0, gy, phi],
      [0.9, L3, 0, gy, phi], [0.93, ...V, phi], [1, ...V, phi],
    ], p);
  },
  mid(ctx, cam, base, p) {
    if (p < 0.2) return; // 아직은 각 자리의 모래가 그대로 있다
    setLive('swept', fmt(sweptCount()));
    const q = this.q(p);
    if (p < 0.58) { binRender(ctx, cam, base, q, this.mixAt(q)); return; }
    if (p < 0.76) {
      const bx = this.bx(p);
      binRender(ctx, cam, base, q, this.mixAt(q), bx);
      this.band(ctx, base, Math.max(0, bx), E.vw, 0, 0, E.vw);
      return;
    }
    this.curl(ctx, base, p);
    if (p < 0.84) return;
    this.grid(ctx, cam, base, p);
    if (p >= 0.9) {
      const t = clamp((p - 0.9) / 0.02);
      const kh = p < 0.92 ? lerp(1.25, 1.08, t) : 1 + 0.08 * (1 - landX('dissolve:0.92'));
      this.mound(ctx, cam, base, kh, t);
    }
    if (p >= 0.95) {
      const D = this.days27(cam), n = Math.round(30 * clamp((p - 0.95) / 0.04));
      applyScreen(ctx, base);
      ctx.lineWidth = 1.2; ctx.strokeStyle = inkA(1);
      for (let k = 0; k < n; k++) ctx.strokeRect(D.x + (k % D.cols) * (D.b + D.gap), D.y + ((k / D.cols) | 0) * (D.b + D.gap), D.b, D.b);
    }
    bigNum(ctx, base, 'dissolve', 0.92, p, fmt(sweptCount()), '알', 'c', { hold: 0.05, span: 0.04 });
  },
  res(ctx, cam, base, when) {
    if (when !== 'past' || S.filled) return;
    this.mound(ctx, cam, base, 1, 1);
  },
  near(ctx, cam, base, p) {
    if (p >= 0.48 && p < 0.58) { bristleClose(ctx, base, smooth(clamp((p - 0.48) / 0.015)) * smooth(clamp((0.58 - p) / 0.015))); return; }
    const W = broomW(), bl = W * 0.8, Lh = E.vw * 1.6;
    if (p >= 0.1 && p < 0.48) {
      // 아래에서 들어와 원 가장자리(오른쪽)에 놓인다. 자루가 화면 폭 전체를 가로로 덮고, 모이는 원을 따라 안으로 온다.
      const f = Math.pow(0.96, 75 * this.q(p));
      const [cx, cy] = w2s(cam, 0, 0), Rr = cam.s * f;
      const k = smooth(clamp((p - 0.1) / 0.1));
      const X = Math.min(cx + Rr + bl * 0.08, E.vw - bl * 0.75);
      const Y = lerp(E.vh + W * 0.7, cy + Rr * 0.3 + W * 0.07, k);
      applyScreen(ctx, base);
      withTool(ctx, X, Y, lerp(10, 3, k) * DEG, (c) => handBroom(c, W, Lh));
      return;
    }
    if (p >= 0.58 && p < 0.77) {
      // 오른쪽에서 왼쪽으로 한 번: 자루가 앞서고 붓털이 끌리며, 털끝이 지나간 자리부터 띠가 된다
      applyScreen(ctx, base);
      withTool(ctx, this.bx(p) - bl * 0.85, this.bandY(), 2 * DEG, (c) => handBroom(c, W, Lh));
    }
  },
  input: {
    down(e) { if (ENG.on && ENG.i === KEY.dissolve) DIS.st = [e.clientX, e.clientY]; },
    move() {},
    up(e) {
      if (!DIS.st) return;
      const [x0, y0] = DIS.st;
      DIS.st = null;
      const cam = camAt(KEY.dissolve, PL[KEY.dissolve].p ?? 0);
      const [cx, cy] = w2s(cam, 0, 0);
      const d0 = Math.hypot(x0 - cx, y0 - cy), d1 = Math.hypot(e.clientX - cx, e.clientY - cy);
      // 원(모여 드는 모래의 둘레) 바깥에서 중심 쪽으로 쓴 붓질만
      const rr = Math.min(cam.s * 0.9, cam.s * Math.pow(0.96, 75 * RIT.dissolve.q(PL[KEY.dissolve].p ?? 0)) * 1.05 + 24);
      if (d0 < rr || d1 > d0 - 20) return;
      const tang = ((x0 - cx) * (e.clientY - y0) - (y0 - cy) * (e.clientX - x0)) / d0;
      DIS.wobDir = Math.sign(tang) || 1;
      DIS.wobAmp = 0.08 + 0.5 * clamp(Math.abs(tang) / (cam.s * 0.8));
      hit('dissolve:brush', 4);
      S.lastInput = S.t;
    },
    key(e, down) {
      if (e.key === 'Enter' && down && ENG.on) { DIS.wobAmp = 0; hit('dissolve:brush', 4); e.preventDefault(); return true; }
      return false;
    },
  },
  labels(p, cam) {
    const keys = [];
    if (p >= 0.9) keys.push('swept');
    if (p >= 0.95) keys.push('k27', 'mem');
    if (p >= 0.1 && p < 0.48) keys.push('how');
    let opt = {};
    if (E.mobile && p >= 0.9) { const D = this.days27(cam); opt = { y: clamp(D.y + 3 * (D.b + D.gap) + 12, E.shelfH + 10, E.vh * 0.72) }; }
    lblStack(keys, opt);
  },
  aria(p) {
    const n = sweptCount();
    if (p < 0.2) return '해체. 세 겹과 중심의 무늬, 테 둘레의 명문이 다 있다.';
    if (p < 0.58) return `해체. 모래 ${fmt(n)}알이 중심으로 모이며 반경이 처음의 ${Math.round(Math.pow(0.96, 75 * this.q(p)) * 100)}%가 되었다. 먹줄의 명문과 전례의 윤곽은 남는다.`;
    if (p < 0.84) return '해체. 붓이 고리를 쓸어 화면 폭의 띠로 폈다. 띠는 양 끝에서 말려 회색이 된다.';
    return `해체. 쓸어 모은 알 ${fmt(n)}. 회색 더미 하나와 칸 27의 먹 테두리 칸 30.`;
  },
};

// ── 흘려보내기 ─────────────────────────────────────────────
function flowGeom() {
  const G = pileGeom();
  const px = G.hw * G.g, H = G.hh * G.g;
  const bh = clamp(H * 0.7, 0.05, 0.6), bw = bh * 0.64;
  const bx = px + bw * 0.8 + 0.03;
  const u = 0.004, d0 = bx + bw / 2 + 0.06, yf = G.yb - bh * 0.5;
  const L = -px - 0.04, R = bx + bw / 2 + 0.04, top = G.yb - Math.max(H, bh) - 0.03, bot = G.yb + 0.06;
  const sFit = pileFit(R - L, bot - top, 0.8, 0.5);
  return { ...G, px, H, bw, bh, bx, u, d0, yf, sFit, cFit: [(L + R) / 2, (top + bot) / 2] };
}
// 작은 병(화면 px). 바닥 가운데가 (0,0).
function bottleShape(ctx, H, filled) {
  const W = H * 0.64, nk = H * 0.24;
  ctx.beginPath();
  ctx.moveTo(-W / 2, 0); ctx.lineTo(W / 2, 0); ctx.lineTo(W / 2, -H * 0.62);
  ctx.quadraticCurveTo(W / 2, -H + nk, W * 0.18, -H + nk * 0.7); ctx.lineTo(W * 0.18, -H);
  ctx.lineTo(-W * 0.18, -H); ctx.lineTo(-W * 0.18, -H + nk * 0.7);
  ctx.quadraticCurveTo(-W / 2, -H + nk, -W / 2, -H * 0.62); ctx.closePath();
  ctx.fillStyle = 'rgba(246,241,230,.92)'; ctx.fill();
  if (filled) { ctx.save(); ctx.clip(); ctx.fillStyle = PALCSS[5][1]; ctx.fillRect(-W, -H * 0.66, W * 2, H * 0.66); ctx.restore(); }
  ctx.lineWidth = Math.max(1, H * 0.02); ctx.strokeStyle = inkA(1); ctx.stroke();
}
RIT.flowaway = {
  th: [[0.54, 8]],
  close: [0.3],
  engage: true, // 더미를 병 쪽으로 끌기는 손을 댄 뒤에만(단추는 언제든)
  drag: null, bottleScr: null, moundScr: null, sentAt: null,
  wet(p) { return p >= 0.7 ? tileWet : tilePlaster; },
  // 물의 높이(세계 y). null이면 물 없음
  level(p, G) {
    if (p < 0.1) return null;
    if (p < 0.24) {
      const fit = mkCam(G.cFit[0], G.cFit[1], G.sFit * E.s1, 0);
      const y0 = s2w(fit, E.ax, E.vh + 4)[1];
      return lerp(y0, G.yb, smooth((p - 0.1) / 0.14));
    }
    if (p < 0.36) return G.yb;
    if (p < 0.46) return lerp(G.yb, G.yf, smooth((p - 0.36) / 0.1));
    return G.yf;
  },
  // 물의 윗변(화면 Y). 0.64부터는 화면 면으로 넘치고, 0.78부터 위에서 빠진다.
  waterTop(cam, p, G) {
    if (p >= 0.92) return null;
    if (p >= 0.78) return lerp(-10, E.vh + 10, smooth((p - 0.78) / 0.14));
    if (p >= 0.7) return -10;
    if (p >= 0.64) { const c = camAt(KEY.flowaway, 0.64); return lerp(w2s(c, 0, G.yf)[1], -10, smooth((p - 0.64) / 0.06)); }
    const y = this.level(p, G);
    return y === null ? null : w2s(cam, 0, y)[1];
  },
  bottleBase(p, G) {
    const y = this.level(p, G);
    if (y !== null && y < G.yb) return [G.bx, Math.min(G.yb, y + G.bh * 0.17 + G.bh * 0.02 * Math.sin(p * 90))];
    return [G.bx, G.yb];
  },
  water(ctx, base, Y) {
    if (Y === null || Y === undefined || Y > E.vh) return;
    applyScreen(ctx, base);
    ctx.fillStyle = SHADE_CSS; ctx.fillRect(-2, Y, E.vw + 4, E.vh - Y + 2);
    ln(ctx, -2, Y, E.vw + 2, Y, 1, 0.35);
  },
  bottle(ctx, cam, base, p, G) {
    if (S.sent) return;
    const [bx, by] = this.bottleBase(p, G);
    const [X, Y] = w2s(cam, bx, by);
    const H = G.bh * cam.s;
    this.bottleScr = [X, Y, H];
    if (X < -H * 2 || X > E.vw + H * 2 || Y < -H * 2 || Y > E.vh + H * 3) return;
    applyScreen(ctx, base);
    // 물에 비친 병 그림자(흔들림은 p를 따른다)
    const wl = this.level(p, G);
    if (wl !== null && p < 0.64) {
      const Yw = w2s(cam, 0, wl)[1];
      if (Yw <= Y + 1) {
        const Hr = Math.min(H * 1.4, E.vh - Yw + 2);
        ctx.save(); ctx.beginPath(); ctx.rect(X - H * 2, Yw, H * 4, Math.max(0, Hr)); ctx.clip();
        ctx.globalAlpha = 0.22;
        // 물결 띠는 화면에서 몇 px 두께로 얇게: 가까이 다가가도 계단이 보이지 않는다
        const nS = clamp(Math.ceil(Hr / 5), 6, 160), sh = Hr / nS, amp = Math.min(H * 0.04, 9);
        for (let k = 0; k < nS; k++) {
          const y0 = Yw + k * sh, dx = Math.sin(k * sh * 0.09 + p * 140) * amp * (0.4 + (0.6 * k) / nS);
          ctx.save(); ctx.beginPath(); ctx.rect(X - H * 2, y0, H * 4, sh + 0.5); ctx.clip();
          ctx.translate(X + dx, Yw + (Yw - Y)); ctx.scale(1, -1); bottleShape(ctx, H, S.filled);
          ctx.restore();
        }
        ctx.restore();
        ctx.globalAlpha = 1;
        for (let k = 1; k <= 3; k++) {
          const r = H * (0.42 + 0.16 * k + 0.05 * Math.sin(p * 60 + k));
          ctx.beginPath(); ctx.ellipse(X, Yw, r, r * 0.16, 0, 0, TAU); ctx.lineWidth = Math.max(1, H * 0.012); ctx.strokeStyle = inkA(0.3 / k); ctx.stroke();
        }
      }
    }
    ctx.save(); ctx.translate(X, Y); bottleShape(ctx, H, S.filled); ctx.restore();
  },
  // 떠난 병: 누른 순간부터 6초, 실제 시간
  drift(ctx, base) {
    if (!S.sent || !this.sentAt) return;
    const t = (S.t - S.sendT0) / 6;
    if (t >= 1 || t < 0) return;
    const [X0, Y0, H] = this.sentAt;
    const e = ease(clamp(t));
    applyScreen(ctx, base);
    ctx.save();
    ctx.translate(X0 + e * E.vw * 0.12, lerp(Y0, E.vh + H * 2, e));
    ctx.rotate(e * 25 * DEG); ctx.scale(lerp(1, 0.4, e), lerp(1, 0.4, e));
    bottleShape(ctx, H, true);
    ctx.restore();
  },
  bank(ctx, cam, base, p, G) {
    if (p < 0.46 || p >= 0.78) return;
    const days = p < 0.56 ? Math.round(60 * clamp((p - 0.46) / 0.08)) : Math.round(lerp(60, 1900, smooth(clamp((p - 0.56) / 0.07))));
    applyCam(ctx, cam, base);
    const y = G.yf, x0 = G.d0, u = G.u;
    ln(ctx, x0, y, x0 + days * u, y, wpx(cam, 1.2), 1);
    const step = u * cam.s < 1.2 ? 30 : 1;
    for (let d = 0; d <= days; d += step) {
      const bold = d % 30 === 0;
      ln(ctx, x0 + d * u, y, x0 + d * u, y - wpx(cam, bold ? 9 : 4), wpx(cam, bold ? 1.3 : 0.7), bold ? 1 : 0.6);
    }
    sText(ctx, base, '0일', ...w2s(cam, x0, y + wpx(cam, 12)), 12, 1, 'center');
    applyCam(ctx, cam, base);
    // 말뚝: 칸 25(경로마다), 칸 26, 칸 28, 칸 3의 파생 값
    const st = [];
    if (p >= 0.54) st.push([30, 1, '30일'], [29, 0.6, '29일'], [730, 0.6, '2년']);
    if (p >= 0.58) st.push([1826, 1, '1,826일']);
    if (p >= 0.6) st.push([284, 0.6, '≥ 284일', true]);
    const k = p >= 0.54 ? landX('flowaway:0.54') : 1;
    for (const [d, a, txt, dash] of st) {
      if (d > days) continue;
      const x = x0 + d * u, hS = wpx(cam, 46) * (d === 30 ? k : 1);
      if (dash) ctx.setLineDash([wpx(cam, 4), wpx(cam, 3)]);
      ln(ctx, x, y, x, y - hS, wpx(cam, 1.6), a);
      ctx.setLineDash([]);
      ln(ctx, x - wpx(cam, 5), y - hS, x + wpx(cam, 5), y - hS, wpx(cam, 1.6), a);
      if (dash) ln(ctx, x, y - hS * 0.6, x + wpx(cam, 16), y - hS * 0.6, wpx(cam, 1.2), a);
      if (d === 30 && p >= 0.56) arc(ctx, x, y - hS - wpx(cam, 6), wpx(cam, 4), 0, TAU, wpx(cam, 1.2), 1); // 칸 26도 같은 30일
      sText(ctx, base, txt, ...w2s(cam, x + wpx(cam, 7), y - hS + wpx(cam, d === 29 ? 14 : 2)), 12, a, 'left');
      applyCam(ctx, cam, base);
    }
  },
  cam(p) {
    const phi = -1440, G = flowGeom();
    const foot = [G.bx, G.yb - G.bh * 0.1];
    // 30일 말뚝은 화면 오른쪽 셋째 칸 쯤, 둑은 화면 높이의 40%에: 병은 지나가는 장인의 띠(왼쪽)를 비켜 선다
    const sL2 = L2 * E.s1;
    const b30 = E.mobile ? [G.d0 + 30 * G.u, G.yf - 0.03] : [G.d0 + 30 * G.u - (0.2 * E.vw) / sL2, G.yf + (E.ay - 0.4 * E.vh) / sL2];
    const L = -G.px - 0.1, R = G.d0 + 1900 * G.u + 0.1;
    const sAll = Math.min(L2, (0.92 * E.vw) / (R - L) / E.s1);
    const all = [(L + R) / 2, G.yf - 0.05];
    const V = pileView(); // 해체의 끝 화면에서 이어 받는다
    return kfCam([
      [0, ...V, phi], [0.02, ...V, phi], [0.1, G.sFit, ...G.cFit, phi], [0.2, G.sFit, ...G.cFit, phi],
      [0.27, { px: 0.55, w: G.bw }, ...foot, phi], [0.33, { px: 0.55, w: G.bw }, ...foot, phi],
      [0.4, G.sFit, ...G.cFit, phi], [0.46, G.sFit, ...G.cFit, phi], [0.52, L2, ...b30, phi], [0.56, L2, ...b30, phi],
      // 물이 화면을 덮는 동안 원 위(단1)로 옮겨 가고, 물이 빠지는 동안 단0의 도량 전경으로 물러난다
      [0.63, sAll, ...all, phi], [0.66, sAll, ...all, phi], [0.74, L1, 0, 0, phi], [0.8, L1, 0, 0, phi], [0.92, L0, 0, 0, phi], [1, L0, 0, 0, phi],
    ], p);
  },
  step() {
    const p = PL[KEY.flowaway].p ?? 0;
    if (S.sent && !S.washed && p >= 0.7) { S.washed = true; S.shelfGone = true; shelfDirty = true; }
  },
  busy() { return S.sent && S.t - S.sendT0 < 6.2; },
  mid(ctx, cam, base, p) {
    const G = flowGeom();
    this.water(ctx, base, this.waterTop(cam, p, G));
    if (!S.filled && !S.sent) { // 흘려보내지 않으면 더미는 물 위에 그대로 떠 있다
      const [a, b] = RIT.dissolve.mound(ctx, cam, base, 1, 1);
      this.moundScr = [a[0], b[1], b[0], a[1]];
    } else this.moundScr = null;
    this.bottle(ctx, cam, base, p, G);
    this.bank(ctx, cam, base, p, G);
    this.drift(ctx, base);
    bigNum(ctx, base, 'flowaway', 0.54, p, '30', '일', 's', { hold: 0.08, span: 0.06 });
  },
  afterSent(ctx, cam, base, p) {
    this.water(ctx, base, this.waterTop(cam, p, flowGeom()));
    this.drift(ctx, base);
  },
  res(ctx, cam, base, when) {
    if (when !== 'past' || S.sent) return;
    this.bottle(ctx, cam, base, 1, flowGeom());
  },
  canAct(p) { return p >= 0.36 && p < 0.78 && !S.sent; },
  fill() { if (S.filled || S.sent) return; S.filled = true; hit('flowaway:fill', 4); S.lastInput = S.t; },
  send() {
    if (!S.filled || S.sent) return;
    S.sent = true; S.sendT0 = S.t; S.lastInput = S.t;
    this.sentAt = this.bottleScr ? this.bottleScr.slice() : [E.vw * 0.6, E.vh * 0.6, 60];
    hit('flowaway:send', 4);
  },
  hot(k) {
    const p = PL[KEY.flowaway].p ?? 0;
    if (!this.canAct(p)) return;
    if (k === 'fill') this.fill(); else if (k === 'send') this.send();
  },
  input: {
    down(e) {
      const R = RIT.flowaway, m = R.moundScr;
      R.drag = m && e.clientX > m[0] - 20 && e.clientX < m[2] + 20 && e.clientY > m[1] - 20 && e.clientY < m[3] + 20 ? [e.clientX, e.clientY] : null;
    },
    move() {},
    up(e) {
      const R = RIT.flowaway, d = R.drag;
      R.drag = null;
      if (!d || !R.bottleScr || !R.canAct(PL[KEY.flowaway].p ?? 0)) return;
      const b = R.bottleScr;
      const toB = Math.hypot(b[0] - d[0], b[1] - d[1]) - Math.hypot(b[0] - e.clientX, b[1] - e.clientY);
      if (toB > 40) R.fill(); // 더미를 병 쪽으로 끌었다
    },
    key(e, down) {
      if (e.key !== 'Enter' || !down) return false;
      const R = RIT.flowaway;
      if (!R.canAct(PL[KEY.flowaway].p ?? 0)) return false;
      if (!S.filled) R.fill(); else R.send();
      e.preventDefault(); return true;
    },
  },
  labels(p) {
    const act = this.canAct(p);
    const b = this.bottleScr;
    const bx = b ? clamp(b[0], 70, E.vw - 70) : E.vw / 2;
    const by = b ? clamp(b[1] + 40, E.shelfH + 40, E.vh - 40) : E.vh * 0.7;
    hotAt('fill', bx, by, act && !S.filled);
    if (act && !S.filled) lblAt('fillbtn', bx, by, 0.5, 0.5);
    hotAt('send', bx, by, act && S.filled);
    if (act && S.filled) lblAt('sendbtn', bx, by, 0.5, 0.5);
    const keys = [];
    if (p >= 0.54 && p < 0.78) keys.push('k25');
    if (p >= 0.56 && p < 0.78) keys.push('k25b', 'k26');
    if (p >= 0.58 && p < 0.78) keys.push('k28');
    if (p >= 0.6 && p < 0.78) keys.push('k3');
    if (p >= 0.46 && p < 0.66) keys.push('daytick');
    if (p >= 0.5 && p < 0.78) keys.push('note');
    lblStack(keys);
  },
  aria(p) {
    const st = S.sent ? '병을 흘려보냈다.' : S.filled ? '더미를 병에 담았다.' : '더미와 빈 병이 있다.';
    if (p < 0.1) return `흘려보내기. 마른 바닥. ${st}`;
    if (p < 0.46) return `흘려보내기. 물길이 차오른다. ${st}`;
    if (p < 0.64) return `흘려보내기. 둑의 날 눈금과 말뚝: 칸 25 30일, 배치 API 29일, 신고된 대화 최대 2년, 칸 26 30일, 칸 28 1,826일, 칸 3 284일 이상. ${st}`;
    if (p < 0.92) return `흘려보내기. 물이 화면을 덮었다가 위에서부터 빠진다. ${st}`;
    return S.sent ? '빈 도량. 서고의 문짝만 가장자리에 남았다.' : `빈 회벽 위의 원. ${st}`;
  },
};

// ── 한 문장: 젖은 회벽이 한쪽에서부터 마른다 ─────────────────
// 물이 빠진 회벽은 흐름으로 지나간다: 바닥이 페이지와 함께 1:1로 올라가, 원과 문짝은 위로 빠져나가고 빈 회벽만 남는다.
function flowLift(sp) { const pl = PL[KEY.sentence]; return 0.75 * sp * (E.vh + (pl.h || E.vh * 2)); }
function liftCam(px) { const s = L0 * E.s1; return mkCam(0, px / s, s, -1440 * DEG); }
RIT.sentence = {
  close: [],
  cam(p) { return liftCam(flowLift(p)); },
  floorK(cam) { return cam.s; },
  far(ctx, cam, base, p) {
    const X = lerp(-60, E.vw + 60, 1 - Math.pow(1 - p, 1.4)); // 처음에 빨리 바래고 끝에서 느려진다
    const f = floorCam(cam), ox = f.cx * cam.s, oy = f.cy * cam.s;
    for (let k = 0; k < 6; k++) { ctx.globalAlpha = (k + 1) / 7; fillTile(ctx, base, tileWet, ox, oy, X + k * 10, 0, 10, E.vh); }
    ctx.globalAlpha = 1;
    fillTile(ctx, base, tileWet, ox, oy, X + 60, 0, Math.max(0, E.vw - X - 60), E.vh);
  },
  aria(p) { return `빈 회벽이 ${Math.round(p * 100)}% 말랐다. 저장소에 쓴 횟수 0.`; },
};

// ── 서고: 선반이 위로 지나간다 ─────────────────────────────
// 한 문장의 장면 p가 1에 닿을 때 서고의 장면 p. 이때까지는 빈 회벽이고, 선반은 그 뒤 화면 아래에서 올라온다.
function archP0() {
  const a = PL[KEY.archive], s = PL[KEY.sentence];
  return clamp((0.75 * (E.vh + s.h) - s.h) / (E.vh + a.h) / 0.75);
}
RIT.archive = {
  close: [],
  cam() { return liftCam(flowLift(1)); }, // 한 문장의 끝 그림에서 이어 받는다
  floorK(cam) { return cam.s; },
  far(ctx, cam, base, p) {
    applyScreen(ctx, base);
    const gap = Math.max(120, E.vh * 0.3), off = Math.max(0, p - archP0()) * E.vh * 2.4;
    // 선반 k의 판자 높이 y = 화면 아래 + gap·(k+1) − off. 책은 판자 위로 gap의 80%까지 선다.
    const k0 = Math.max(0, Math.floor((off - E.vh) / gap) - 1);
    for (let k = k0; ; k++) {
      const y = E.vh + gap * (k + 1) - off;
      if (y - gap > E.vh) break;
      if (y < -2) continue;
      ln(ctx, 0, y, E.vw, y, 1, 0.35);
      let x = 6 + hash2(k, 1, 7) * 20, b = 0;
      while (x < E.vw) {
        const w = 6 + hash2(k, b, 8) * 9, h = gap * (0.45 + hash2(k, b, 9) * 0.35);
        ctx.fillStyle = inkA(0.06 + hash2(k, b, 10) * 0.1);
        ctx.fillRect(x, y - h, w, h);
        x += w + 1 + (hash2(k, b, 11) < 0.12 ? 14 : 0);
        b++;
      }
    }
  },
  aria() { return '서고. 선반이 지나간다. 전거 목록은 글로 있다.'; },
};
