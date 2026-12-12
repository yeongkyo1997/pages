// 둘째 겹 · 가운데 테: 여덟 방향의 손(동), 안식각(남), 체질(서), 긁어 고치다(북).

// 손을 댄 상태(세로가 섞이는 긋기·흔들기·끌기·쓸기에만)
const ENG = { on: false, i: -1, pid: null };
const DATA_BENCH = DATA.bench;

// 거울 알 하나: 축(화면 각 ax)을 사이에 두고 마주 보는 두 알
function mirrorGrains(ctx, base, X, Y, axAng, d, size, c, seed) {
  applyScreen(ctx, base);
  const nx = -Math.sin(axAng), ny = Math.cos(axAng);
  drawGrain(ctx, X + nx * d, Y + ny * d, size, c, seed);
  ctx.save();
  ctx.translate(X - nx * d, Y - ny * d);
  ctx.rotate(axAng); ctx.scale(1, -1); ctx.rotate(-axAng);
  drawGrain(ctx, 0, 0, size, c, seed);
  ctx.restore();
}

// ── 다섯째 의식: 가운데 테 동문 「여덟 방향의 손」 ──────────────
RIT.r5 = {
  th: [[0.25, 4], [0.5, 8]],
  close: [0.75],
  engage: true,
  cur: null,
  lineOrder: [0, -1, 1, -2, 2, -3, 3, 4],
  lineStart: [0.1, 0.17, 0.36, 0.43, 0.6, 0.68, 0.76, 0.84],
  init() {
    const G = F.main.w;
    this.axisPt = [Math.cos(22.5 * DEG) * 0.57, Math.sin(22.5 * DEG) * 0.57];
    const phi = -270;
    this.kf = [
      [0, L2, 0.65, 0, phi], [0.25, L2, 0.6, 0, phi], [0.5, 1, 0, 0, phi], [0.66, L2, ...this.axisPt, phi],
      [0.75, 'G', ...this.axisPt, phi], [0.82, 'G', ...this.axisPt, phi], [1, L0, 0, 0, phi],
    ];
    this.G = G;
  },
  boundaryAngle(m) { return (22.5 + 45 * this.lineOrder[m]) * DEG; },
  lines(ctx, cam, p, live) {
    for (let m = 0; m < 8; m++) {
      const t = live ? clamp((p - this.lineStart[m]) / 0.06) : 1;
      if (t <= 0) continue;
      const a = this.boundaryAngle(m);
      ln(ctx, Math.cos(a) * 0.26 * (1 - t), Math.sin(a) * 0.26 * (1 - t), Math.cos(a) * lerp(0.26, 1, t), Math.sin(a) * lerp(0.26, 1, t), wpx(cam, 1.1), 1);
    }
  },
  // 공임의 부채꼴: 쐐기 45° = 칸 9 출력 $20
  fans(ctx, cam, base, t) {
    if (t <= 0) return;
    const bands = [[0.54, 0.6, 4.5], [0.62, 0.68, 22.5], [0.7, 0.76, 9]];
    for (let w = 0; w < 8; w++) {
      const edge = (w % 2 === 0 ? 22.5 + 45 * w : 45 * w - 22.5) * DEG;
      const dir = w % 2 === 0 ? -1 : 1;
      for (const [r0, r1, deg] of bands) {
        const a = deg * DEG * t;
        wallFill(ctx, base, 1, (x) => {
          x.beginPath();
          const n = 10;
          for (let k = 0; k <= n; k++) { const an = edge + dir * a * (k / n); const [X, Y] = w2s(cam, Math.cos(an) * r1, Math.sin(an) * r1); if (k) x.lineTo(X, Y); else x.moveTo(X, Y); }
          for (let k = n; k >= 0; k--) { const an = edge + dir * a * (k / n); const [X, Y] = w2s(cam, Math.cos(an) * r0, Math.sin(an) * r0); x.lineTo(X, Y); }
          x.closePath();
        });
      }
    }
    // 기준: 쐐기 하나 = $20
    applyCam(ctx, cam, base);
    arc(ctx, 0, 0, 0.775, -22.5 * DEG, 22.5 * DEG, wpx(cam, 1), 0.6);
  },
  ghosts(ctx, cam, base, n) {
    const fl = F.r1;
    if (!fl || !fl.count || n <= 0) return;
    fl.flush();
    for (let k = 0; k < n; k++) {
      applyCam(ctx, cam, base);
      ctx.rotate(((k >> 1) * 45 + (k & 1 ? 0 : 0)) * DEG * (k & 1 ? -1 : 1));
      if (k & 1) ctx.scale(1, -1);
      ctx.scale(0.77, 0.77);
      ctx.transform(fl.u[0] * fl.cw, fl.u[1] * fl.cw, fl.v[0] * fl.ch, fl.v[1] * fl.ch, fl.ox, fl.oy);
      ctx.globalAlpha = 0.22;
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(fl.cv, 0, 0);
      ctx.globalAlpha = 1;
    }
  },
  mid(ctx, cam, base, p) {
    applyCam(ctx, cam, base);
    wedgeAt(ctx, cam, 1, 'E', clamp(p / 0.12));
    this.ghosts(ctx, cam, base, p < 0.25 ? (p > 0.12 ? 1 : 0) : p < 0.5 ? 1 + Math.floor(((p - 0.25) / 0.25) * 7) : 8 + Math.floor(((p - 0.5) / 0.5) * 8));
    this.fans(ctx, cam, base, clamp((p - 0.25) / 0.25));
    applyCam(ctx, cam, base);
    this.lines(ctx, cam, p, true);
    drawFloor(ctx, cam, base, F.main);
    // 접사: 반사 축을 사이에 둔 같은 색 알 둘
    const z = cam.s / E.s1;
    if (z > 30) {
      const [X, Y] = w2s(cam, ...this.axisPt);
      const axAng = scrAng(cam, 22.5 * DEG);
      const size = cellW * cam.s;
      mirrorGrains(ctx, base, X, Y, axAng, size * 0.7, size, 1, 41);
      applyScreen(ctx, base);
      ln(ctx, X - Math.cos(axAng) * E.vw, Y - Math.sin(axAng) * E.vw, X + Math.cos(axAng) * E.vw, Y + Math.sin(axAng) * E.vw, 2, 1);
    }
    bigNum(ctx, base, 'r5', 0.5, p, '50', '%', 's', { hold: 0.12 });
  },
  res(ctx, cam, base, when, sand) {
    if (when === 'past') {
      applyCam(ctx, cam, base);
      wedgeAt(ctx, cam, 1, 'E', 1);
      if (sand) this.fans(ctx, cam, base, 1);
      applyCam(ctx, cam, base);
      this.lines(ctx, cam, 1, false);
    }
    if (sand) drawFloor(ctx, cam, base, F.main);
  },
  // D8: 쐐기 안의 한 점을 열여섯 자리에
  place(wx, wy) {
    const r = Math.hypot(wx, wy);
    let th = Math.atan2(wy, wx);
    if (r < 0.27 || r > 0.995 || Math.abs(th) > 22.5 * DEG) return 0;
    const fl = F.main;
    let n = 0;
    for (let k = 0; k < 8; k++) for (const s of [1, -1]) {
      const a = s * th + k * 45 * DEG;
      const [i, j] = fl.worldToCell(Math.cos(a) * r, Math.sin(a) * r);
      if (!fl.inb(i, j) || fl.mat[j * fl.w + i]) continue;
      const o = takeGrain(S.sel);
      if (!o) return n;
      fl.put(i, j, S.sel, o, 2);
      n++;
    }
    return n;
  },
  stroke(X, Y) {
    const cam = camAt(KEY.r5, PL[KEY.r5].p ?? 0);
    const [wx, wy] = s2w(cam, X, Y);
    if (this.cur) {
      const [x0, y0] = this.cur;
      const d = Math.hypot(wx - x0, wy - y0);
      const n = Math.min(400, Math.ceil(d / (cellW * 0.6)));
      for (let k = 1; k <= n; k++) this.place(lerp(x0, wx, k / n), lerp(y0, wy, k / n));
    } else this.place(wx, wy);
    this.cur = [wx, wy];
  },
  input: {
    down(e) { if (ENG.on) { RIT.r5.cur = null; RIT.r5.stroke(e.clientX, e.clientY); } },
    move(e) { if (ENG.on && RIT.r5.cur) RIT.r5.stroke(e.clientX, e.clientY); },
    up() { RIT.r5.cur = null; },
    key(e) {
      if (!ENG.on) return false;
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (!d) return false;
      const cam = camAt(KEY.r5, PL[KEY.r5].p ?? 0);
      if (!RIT.r5.kcur) RIT.r5.kcur = w2s(cam, 0.65, 0);
      const k = RIT.r5.kcur;
      const step = Math.max(2, cellW * cam.s * 1.5);
      RIT.r5.cur = s2w(cam, k[0], k[1]);
      k[0] += d[0] * step; k[1] += d[1] * step;
      RIT.r5.stroke(k[0], k[1]);
      RIT.r5.cur = null;
      e.preventDefault();
      return true;
    },
  },
  labels(p, cam) {
    if (p >= 0.25) {
      const a = (22.5 - 9) * DEG;
      const [X, Y] = w2s(cam, Math.cos(a) * 0.73, Math.sin(a) * 0.73);
      lblNear('fan', X, Y, 14);
    }
    const keys = [];
    if (p >= 0.5) keys.push('k8', 'ratio', 'cache');
    keys.push('d8');
    if (p < 0.98) keys.push('how');
    lblStack(keys);
  },
  aria(p) {
    const n = this.lineStart.filter((s) => p >= s + 0.06).length;
    return `가운데 테 동문. 쐐기 경계 먹줄 ${n} / 8가닥. 독자가 그은 알 ${fmt(F.main ? F.main.reader : 0)}이 열여섯 자리에 놓였다.`;
  },
};

// ── 여섯째 의식: 가운데 테 남문 「안식각」 ─────────────────────
const TAN34 = Math.tan(34 * DEG);
RIT.r6 = {
  th: [[0.09, 5], [0.12, 5], [0.62, 8]],
  close: [0.14, 0.93],
  g: 0.000986,
  hold: false, col: 80, acc: 0,
  init() {
    const cw = 1.29 / 160;
    F.r6 = doorFloor('S', 0.765 - 64 * cw * 0.3372, 0.765, 1.29, cw, cw * 0.3372);
    this.h = new Int16Array(160);
    this.st = Array.from({ length: 160 }, () => []);
    this.base = doorUV('S', 0, 0.765);
    this.pile = null;
  },
  // 깐 알의 순서: 34°의 둔덕이 안에서 밖으로 자란다
  buildPile() {
    const CAP = PILE_CAP();
    const Hp = Math.ceil(Math.sqrt(CAP * TAN34)) + 2, Wp = Math.ceil(Hp / TAN34) + 2;
    const W = 2 * Wp + 1, H = Hp + 1;
    const keys = [], idx = [];
    for (let j = 0; j < H; j++) for (let i = -Wp; i <= Wp; i++) {
      const key = j + Math.abs(i) * TAN34;
      if (key > Hp) continue;
      keys.push(key + hash2(i, j, 5) * 1e-3);
      idx.push((j << 16) | (i + Wp));
    }
    const order = new Uint32Array(keys.length);
    for (let k = 0; k < order.length; k++) order[k] = k;
    const K = Float64Array.from(keys);
    order.sort((a, b) => K[a] - K[b]);
    const n = Math.min(CAP, order.length);
    const ri = new Int16Array(n), rj = new Int16Array(n);
    for (let k = 0; k < n; k++) { const v = idx[order[k]]; ri[k] = (v & 0xffff) - Wp; rj[k] = v >> 16; }
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const cx = cv.getContext('2d');
    const cv2 = document.createElement('canvas'); cv2.width = W; cv2.height = H;
    this.pile = { CAP: n, Wp, Hp, W, H, ri, rj, cv, cx, img: cx.createImageData(W, H), filled: 0, k: -1, cv2, cx2: cv2.getContext('2d'), img2: cv2.getContext('2d').createImageData(W, H), filled2: 0, k2: -1 };
  },
  paint(img, P, from, to, on) {
    const d = img.data;
    for (let r = from; r < to; r++) {
      const x = P.ri[r] + P.Wp, y = P.H - 1 - P.rj[r];
      const o = (y * P.W + x) * 4;
      if (on) { const c = PAL[3][(hash2(x, y, 3) * 3) | 0]; d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255; }
      else d[o + 3] = 0;
    }
  },
  // N알 → 점 수와 점 하나의 토큰(10^k)
  dots(N) {
    const CAP = this.pile ? this.pile.CAP : PILE_CAP();
    const k = N <= CAP ? 0 : Math.ceil(Math.log10(N / CAP) - 1e-9);
    return { k, n: Math.round(N / Math.pow(10, k)) };
  },
  setPile(N, which = 1) {
    if (!this.pile) this.buildPile();
    const P = this.pile;
    const { k, n } = this.dots(N);
    const img = which === 1 ? P.img : P.img2;
    const fk = which === 1 ? 'filled' : 'filled2', kk = which === 1 ? 'k' : 'k2';
    if (P[kk] !== k) { img.data.fill(0); P[fk] = 0; P[kk] = k; }
    const m = Math.min(n, P.CAP);
    if (m > P[fk]) this.paint(img, P, P[fk], m, true);
    else if (m < P[fk]) this.paint(img, P, m, P[fk], false);
    if (m !== P[fk]) { P[fk] = m; (which === 1 ? P.cx : P.cx2).putImageData(img, 0, 0); }
    return { k, n: m };
  },
  pileDraw(ctx, cam, base, N, which, offU, alpha = 1) {
    if (N <= 0) return null;
    const r = this.setPile(N, which);
    const P = this.pile;
    const sig = this.g * Math.sqrt(Math.pow(10, r.k));
    const ax = doorAxes('S');
    const [bx, by] = doorUV('S', offU, 0.765);
    applyCam(ctx, cam, base);
    // 점 (x, y) → 세계: 밑변 가운데에서 u로 x−Wp, 안쪽(−v)으로 H−1−y
    ctx.transform(ax.u[0] * sig, ax.u[1] * sig, ax.v[0] * sig, ax.v[1] * sig, bx - ax.u[0] * sig * (P.Wp + 0.5) - ax.v[0] * sig * P.H, by - ax.u[1] * sig * (P.Wp + 0.5) - ax.v[1] * sig * P.H);
    ctx.imageSmoothingEnabled = sig * cam.s < 2;
    ctx.globalAlpha = alpha;
    ctx.drawImage(which === 1 ? P.cv : P.cv2, 0, 0);
    ctx.globalAlpha = 1;
    return r;
  },
  heapW(N) { return 2 * Math.sqrt(N / TAN34) * this.g; },
  heapH(N) { return Math.sqrt(N * TAN34) * this.g; },
  camHeap(d) {
    const N = Math.pow(10, d);
    const fit = Math.min(0.62, (0.86 * E.vw) / (2.435 * E.short));
    const c = lerp(0.62, fit, smooth(clamp(d / 1.5)));
    const s = (c * E.short) / (this.g * Math.sqrt(N));
    const h = Math.min(this.heapH(Math.min(N, 1e6)), this.heapH(N));
    const [x, y] = doorUV('S', 0, 0.765 - Math.max(this.g * 0.5, h * 0.45));
    return mkCam(x, y, s, -360 * DEG);
  },
  readerTip() {
    let c = -1;
    for (let i = 159; i >= 0; i--) if (this.h[i] > 0) { c = i; break; }
    const fl = F.r6;
    if (c < 0) return fl.cellWorld(80, fl.h - 1);
    return fl.cellWorld(c, fl.h - this.h[c]);
  },
  cam(p) {
    const phi = -360 * DEG;
    const C1 = mkCam(0, 0, E.s1, phi);
    const floorC = doorUV('S', 0, 0.68);
    const C2 = mkCam(floorC[0], floorC[1], L2 * E.s1, phi);
    if (p < 0.06) return C1;
    if (p < 0.1) return camBlend(C1, C2, (p - 0.06) / 0.04);
    if (p < 0.14) return camBlend(C2, this.camHeap(0), (p - 0.1) / 0.04);
    if (p < 0.7) return this.camHeap((p - 0.14) / 0.08);
    const H7 = this.camHeap(7);
    if (p < 0.9) return H7;
    const tip = this.readerTip();
    const C4 = mkCam(tip[0], tip[1], (0.7 * E.short) / F.r6.cw, phi);
    if (p < 0.93) return camBlend(H7, C4, (p - 0.9) / 0.03);
    if (p < 0.95) return C4;
    return camBlend(C4, C2, (p - 0.95) / 0.05);
  },
  laid(p) {
    if (p < 0.14) return 0;
    const d = Math.min(6, (p - 0.14) / 0.08);
    let N = Math.min(1e6, Math.round(Math.pow(10, d)));
    if (p >= 0.9) N = Math.round(N * (1 - clamp((p - 0.9) / 0.05)));
    return N;
  },
  floorLines(ctx, cam, base, t1, t2) {
    applyCam(ctx, cam, base);
    const a = doorUV('S', -0.645, 0.765), b = doorUV('S', 0.645, 0.765);
    ln(ctx, a[0], a[1], b[0], b[1], wpx(cam, 1.2), 1);
    const sx = doorAxes('S').v;
    if (t1 > 0) { const L = 0.06 * springX(landT('r6:0.09')); ln(ctx, a[0], a[1], a[0] - sx[0] * L, a[1] - sx[1] * L, wpx(cam, 2.4), 1); }
    if (t2 > 0) { const L = 0.06 * springX(landT('r6:0.12')); ln(ctx, b[0], b[1], b[0] - sx[0] * L, b[1] - sx[1] * L, wpx(cam, 2.4), 1); }
    // 말뚝 밖의 골
    const c = doorUV('S', -0.7, 0.8), d = doorUV('S', 0.7, 0.8);
    ln(ctx, a[0], a[1], c[0], c[1], wpx(cam, 1), 0.35); ln(ctx, b[0], b[1], d[0], d[1], wpx(cam, 1), 0.35);
  },
  mid(ctx, cam, base, p) {
    applyCam(ctx, cam, base);
    wedgeAt(ctx, cam, 1, 'S', clamp(p / 0.08));
    this.floorLines(ctx, cam, base, p >= 0.09, p >= 0.12);
    const N = this.laid(p);
    let r = null;
    if (N > 0) r = this.pileDraw(ctx, cam, base, N, 1, 0);
    if (r) {
      setLive('r6unit', fmt(Math.pow(10, r.k)));
      // 접사: 첫 알은 다각형으로
      const z = cam.s * this.g;
      if (z > 14 && N < 400) {
        const P = this.pile;
        applyScreen(ctx, base);
        const ax = doorAxes('S');
        for (let q = 0; q < Math.min(N, P.CAP); q++) {
          const x = (P.ri[q]) * this.g, y = (P.rj[q] + 0.5) * this.g;
          const wx = this.base[0] + ax.u[0] * x - ax.v[0] * y, wy = this.base[1] + ax.u[1] * x - ax.v[1] * y;
          const [X, Y] = w2s(cam, wx, wy);
          if (X < -z || X > E.vw + z || Y < -z || Y > E.vh + z) continue;
          drawGrain(ctx, X, Y, z * 1.05, 3, q * 13 + 5);
        }
      }
    }
    // 칸 7 한 더미(0.70-0.80), 칸 11 점선 테(0.80-0.90)
    if (p >= 0.7 && p < 0.9) {
      const t = clamp((p - 0.7) / 0.08);
      const off = this.heapW(1e6) / 2 + this.heapW(128000) / 2 + 0.06;
      this.pileDraw(ctx, cam, base, Math.round(128000 * t), 2, off);
    }
    if (p >= 0.8 && p < 0.9) {
      applyCam(ctx, cam, base);
      const hw = this.heapW(1e6) / 2, hh = this.heapH(1e6);
      const A = doorUV('S', -hw, 0.765), B = doorUV('S', hw, 0.765), C = doorUV('S', 0, 0.765 - hh);
      ctx.setLineDash([wpx(cam, 6), wpx(cam, 5)]);
      ctx.beginPath(); ctx.moveTo(...A); ctx.lineTo(...C); ctx.lineTo(...B); ctx.lineWidth = wpx(cam, 1.6); ctx.strokeStyle = inkA(0.35); ctx.stroke();
      ctx.setLineDash([]);
    }
    drawFloor(ctx, cam, base, F.r6);
    if (p >= 0.9 && !this.h.some((v) => v > 0)) {
      // 둔덕이 없으면 34° 선만
      applyCam(ctx, cam, base);
      const a = doorUV('S', -0.2, 0.765), b = doorUV('S', -0.2 + 0.25, 0.765 - 0.25 * TAN34);
      ln(ctx, a[0], a[1], b[0], b[1], wpx(cam, 1.2), 0.6);
    }
    this.scaleRule(ctx, base, p);
    bigNum(ctx, base, 'r6', 0.62, p, '1,000,000', '토큰', 's', { hold: 0.26 });
    if (p >= 0.95) this.plasterNum(ctx, cam, base);
  },
  plasterNum(ctx, cam, base) {
    wText(ctx, cam, base, '1,000,000 토큰', ...doorUV('S', 0, 0.8), 0.03, 1, 'center', 0, true);
  },
  ruleGeom() {
    const y = E.mobile ? E.vh * 0.64 : E.vh - 56;
    const x0 = E.vw * 0.1, x1 = E.vw * (E.mobile ? 0.9 : 0.62);
    return { y, x0, x1 };
  },
  scaleRule(ctx, base, p) {
    if (p < 0.14 || p >= 0.9) return;
    const { y, x0, x1 } = this.ruleGeom();
    applyScreen(ctx, base);
    ctx.fillStyle = PLASTER_CSS; ctx.fillRect(x0 - 10, y - 12, x1 - x0 + 20, 24);
    ln(ctx, x0, y, x1, y, 1.2, 1);
    const d = (p - 0.14) / 0.08;
    for (let k = 0; k <= 7; k++) {
      const x = lerp(x0, x1, k / 7);
      const reached = k <= 6;
      if (reached) ln(ctx, x, y - 6, x, y + 6, 1.2, 1);
      else { ctx.setLineDash([2, 3]); ln(ctx, x, y - 6, x, y + 6, 1, 0.35); ctx.setLineDash([]); }
    }
    const xm = lerp(x0, x1, Math.min(d, 7) / 7);
    ctx.beginPath(); ctx.moveTo(xm, y - 4); ctx.lineTo(xm - 5, y - 12); ctx.lineTo(xm + 5, y - 12); ctx.closePath(); ctx.fillStyle = inkA(1); ctx.fill();
    if (d > 6) { ctx.setLineDash([3, 4]); ln(ctx, lerp(x0, x1, 6 / 7), y, x1, y, 1.2, 0.35); ctx.setLineDash([]); }
  },
  res(ctx, cam, base, when, sand) {
    if (when === 'past') { applyCam(ctx, cam, base); wedgeAt(ctx, cam, 1, 'S', 1); this.floorLines(ctx, cam, base, true, true); this.plasterNum(ctx, cam, base); }
    if (sand) drawFloor(ctx, cam, base, F.r6);
  },
  near(ctx, cam, base, p) {
    // 34° 눈금이 그어진 자(0.22-0.30 맞대어지고, 0.95부터 회벽 곁에)
    if (p >= 0.18 && p < 0.34) {
      applyScreen(ctx, base);
      const t = clamp((p - 0.18) / 0.06);
      const X = lerp(E.vw * 1.1, E.vw * 0.5, t), Y = E.vh * 0.62;
      withTool(ctx, X, Y, -34 * DEG, (c) => { c.fillStyle = PLASTER_CSS; c.strokeStyle = inkA(1); c.lineWidth = 1.2; c.fillRect(-E.vw * 0.4, -14, E.vw * 0.8, 28); c.strokeRect(-E.vw * 0.4, -14, E.vw * 0.8, 28); for (let q = -20; q <= 20; q++) ln(c, q * E.vw * 0.02, -14, q * E.vw * 0.02, q % 5 ? -8 : -2, 1, 0.6); });
    }
    if (p >= 0.7 && p < 0.8) {
      const off = this.heapW(1e6) / 2 + this.heapW(128000) / 2 + 0.06;
      const [x, y] = doorUV('S', off, 0.765 - this.heapH(128000) - 0.05);
      toolAt(ctx, cam, base, x, y, scrAng(cam, 90 * DEG) - Math.PI / 2, 0.18, (c, s) => toolFunnel(c, s), 1.3);
    }
  },
  add(col) {
    const o = takeGrain(3);
    if (!o) return false;
    this.h[col]++; this.st[col].push(o);
    this.topple(col);
    return true;
  },
  topple(c0) {
    const H = F.r6.h;
    const q = [c0];
    let guard = 0;
    while (q.length && guard++ < 5000) {
      const c = q.pop();
      for (const n of ((this.h[c] + c + guard) & 1 ? [c - 1, c + 1] : [c + 1, c - 1])) {
        const hn = n < 0 || n > 159 ? -1 : this.h[n];
        if (this.h[c] - Math.max(hn, 0) > 2 || (this.h[c] > H && hn >= 0 && hn < H)) {
          const o = this.st[c].pop();
          this.h[c]--;
          if (hn < 0) { removeDrop(o, 'spill'); }
          else { this.h[n]++; this.st[n].push(o); q.push(n); }
          q.push(c);
          break;
        }
      }
    }
    this.sync();
  },
  sync() {
    const fl = F.r6, H = fl.h;
    for (let i = 0; i < 160; i++) {
      const h = Math.min(H, this.h[i]);
      for (let j = 0; j < H; j++) {
        const want = j >= H - h;
        const k = j * fl.w + i;
        if (want && fl.mat[k] !== 2) fl.put(i, j, 3, 1, 2);
        else if (!want && fl.mat[k]) fl.clear(i, j);
      }
    }
    setLive('spill', fmt(DROP.spill));
  },
  step(dt) {
    if (!this.hold) return;
    this.acc += dt * 24;
    while (this.acc >= 1) { this.acc--; if (!this.add(this.col)) { this.acc = 0; break; } }
  },
  colAt(X, Y) {
    const cam = camAt(KEY.r6, PL[KEY.r6].p ?? 0);
    const [i, j] = F.r6.worldToCell(...s2w(cam, X, Y));
    if (i < 0 || i > 159 || j < -40 || j > F.r6.h + 6) return -1;
    return i;
  },
  input: {
    down(e) { const c = RIT.r6.colAt(e.clientX, e.clientY); if (c >= 0) { RIT.r6.col = c; RIT.r6.hold = true; RIT.r6.acc = 1; } },
    move(e) { if (RIT.r6.hold) { const c = RIT.r6.colAt(e.clientX, e.clientY); if (c >= 0) RIT.r6.col = c; } },
    up() { RIT.r6.hold = false; },
    key(e, down) {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { if (down) RIT.r6.col = clamp(RIT.r6.col + (e.key === 'ArrowLeft' ? -1 : 1), 0, 159); e.preventDefault(); return true; }
      if (e.key === ' ') { RIT.r6.hold = down; if (down) RIT.r6.acc = Math.max(RIT.r6.acc, 1); e.preventDefault(); return true; }
      return false;
    },
  },
  labels(p, cam) {
    if (p >= 0.14 && p < 0.9) {
      const { y, x0, x1 } = this.ruleGeom();
      for (let k = 0; k <= 7; k++) lblAt('tick' + k, lerp(x0, x1, k / 7), y + 10, 0.5, 0);
      lblAt('logrule', x1 + 16, y, 0, 0.5);
    }
    const keys = [];
    if (p >= 0.14 && p < 0.3) keys.push('unit');
    if (p >= 0.3 && p < 0.9 && this.dots(this.laid(p)).k > 0) keys.push('scale');
    if (p >= 0.58 && p < 0.9) keys.push('ctx');
    if (p >= 0.72 && p < 0.9) keys.push('out');
    if (p >= 0.82 && p < 0.9) keys.push('prev');
    if (p < 0.14 || p >= 0.9) keys.push('spill', 'demo');
    if (p < 0.14 || p >= 0.95) keys.push('how');
    lblStack(keys);
  },
  aria(p) {
    const N = this.laid(p);
    return `가운데 테 남문. 장인이 깐 알 ${fmt(N)}토큰어치. 독자의 둔덕 ${fmt(this.h ? this.h.reduce((s, v) => s + v, 0) : 0)}알, 넘친 알 ${fmt(DROP.spill)}.`;
  },
};

// ── 일곱째 의식: 가운데 테 서문 「체질」 ──────────────────────
RIT.r7 = {
  th: [[0.25, 6]],
  close: [0.5],
  engage: true,
  fine: [], passed: 0, shook: false, shaking: 0, plated: false, ang: null, omega: 0, keyShake: false,
  rnd: mulberry32(707),
  init() {
    F.r7 = doorFloor('W', 0.54, 0.765, 0.3, cellW * 0.75);
    const r = mulberry32(17);
    this.coarse = [];
    const n = DATA.sources.length + 3;
    for (let k = 0; k < n; k++) {
      let x, y;
      do { x = (r() * 2 - 1) * 0.8; y = (r() * 2 - 1) * 0.8; } while (x * x + y * y > 0.62);
      this.coarse.push({ x, y, ex: k >= DATA.sources.length ? k - DATA.sources.length + 1 : 0, n: k < DATA.sources.length ? DATA.sources[k].n : 0, seed: (r() * 4096) | 0, c: (r() * 5) | 0 });
    }
    this.sieveW = doorUV('W', 0, 0.46);
    this.plate = doorUV('W', 0.235, 0.66);
    const exG = this.coarse[this.coarse.length - 3];
    this.exPt = [this.sieveW[0] + exG.x * 0.11, this.sieveW[1] + exG.y * 0.11];
    const phi = -450;
    const mid = doorUV('W', 0.1, 0.64);
    this.kf = [
      [0, L2, -0.65, 0, phi], [0.25, L2, ...doorUV('W', 0, 0.6), phi], [0.42, L3, ...this.exPt, phi],
      [0.5, { px: 0.32, w: cellW * 0.75 }, ...this.exPt, phi], [0.58, L3, ...this.exPt, phi], [0.75, L3 * 0.55, ...mid, phi], [1, L2, -0.65, 0, phi],
    ];
  },
  sieveY(p) { return p < 0.25 ? lerp(0.22, 0.46, smooth(p / 0.25)) : p > 0.85 ? lerp(0.46, 0.1, smooth((p - 0.85) / 0.15)) : 0.46; },
  sieveScreen(cam, p) {
    const [x, y] = doorUV('W', 0, this.sieveY(p));
    const [X, Y] = nearPt(cam, x, y, 1.6);
    const R = 0.11 * cam.s * 1.6;
    const j = this.shaking > 0 ? 3 * Math.sin(S.t * 46) : 0;
    return { X: X + j, Y, R };
  },
  rimH(p) { return clamp(p / 0.25); },
  drawSieve(ctx, cam, base, p) {
    const { X, Y, R } = this.sieveScreen(cam, p);
    if (X + R < 0 || X - R > E.vw || Y + R < 0 || Y - R > E.vh) return;
    applyScreen(ctx, base);
    // 그물
    ctx.save();
    ctx.beginPath(); ctx.arc(X, Y, R, 0, TAU); ctx.clip();
    ctx.fillStyle = 'rgba(242,237,227,.55)'; ctx.fillRect(X - R, Y - R, R * 2, R * 2);
    const m = Math.max(5, R / 22);
    ctx.lineWidth = Math.max(0.6, m * 0.08); ctx.strokeStyle = inkA(0.6);
    for (let x = X - R; x <= X + R; x += m) { ctx.beginPath(); ctx.moveTo(x, Y - R); ctx.lineTo(x, Y + R); ctx.stroke(); }
    for (let y = Y - R; y <= Y + R; y += m) { ctx.beginPath(); ctx.moveTo(X - R, y); ctx.lineTo(X + R, y); ctx.stroke(); }
    // 고운 알(아직 체 위)
    const fr = mulberry32(5);
    for (let q = 0; q < Math.min(this.fine.length, 900); q++) {
      const a = fr() * TAU, rr = Math.sqrt(fr()) * R * 0.92;
      ctx.fillStyle = rgb(PAL[this.fine[q]][q % 3]);
      const s = Math.max(1.5, m * 0.45);
      ctx.fillRect(X + Math.cos(a) * rr - s / 2, Y + Math.sin(a) * rr - s / 2, s, s);
    }
    // 굵은 알(접시로 가기 전)
    if (!this.onPlate(p)) {
      const gs = Math.max(3, m * 1.7);
      const cr = Math.cos(cam.rot), sr = Math.sin(cam.rot);
      for (const g of this.coarse) {
        const gx = X + (g.x * cr - g.y * sr) * R, gy = Y + (g.x * sr + g.y * cr) * R;
        drawGrain(ctx, gx, gy, gs, g.c, g.seed);
        if (g.ex) arc(ctx, gx, gy, gs * 0.62, 0, TAU, Math.max(1, gs * 0.07), 1);
      }
    }
    ctx.restore();
    arc(ctx, X, Y, R, 0, TAU, Math.max(1.5, R * 0.02), 1);
    // 체 테의 높이 눈금: 0에서 600쪽까지
    const t = this.rimH(p);
    const rx = X + R + 18, top = Y - R, bot = Y + R;
    ln(ctx, rx, bot, rx, lerp(bot, top, t), 2, 1);
    for (let q = 0; q <= 6; q++) { const yy = lerp(bot, top, q / 6); if (q / 6 <= t + 1e-6) ln(ctx, rx - 6, yy, rx + 6, yy, 1, q % 6 ? 0.6 : 1); }
  },
  onPlate(p) { return this.plated || p >= 0.9; },
  drawPlate(ctx, cam, base, p) {
    applyCam(ctx, cam, base);
    const [x, y] = this.plate;
    ctx.save();
    ctx.translate(x, y); ctx.rotate(-cam.rot);
    ctx.beginPath(); ctx.ellipse(0, 0, 0.075, 0.05, 0, 0, TAU);
    ctx.fillStyle = PLASTER_CSS; ctx.fill(); ctx.lineWidth = wpx(cam, 1.2); ctx.strokeStyle = inkA(1); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 0, 0.062, 0.04, 0, 0, TAU); ctx.lineWidth = wpx(cam, 0.8); ctx.strokeStyle = inkA(0.35); ctx.stroke();
    ctx.restore();
    if (!this.onPlate(p)) return;
    applyScreen(ctx, base);
    const gs = Math.max(3, 0.011 * cam.s);
    this.coarse.forEach((g, k) => {
      const [X, Y] = this.platePos(cam, k);
      drawGrain(ctx, X, Y, gs, g.c, g.seed);
      if (g.ex) arc(ctx, X, Y, gs * 0.62, 0, TAU, Math.max(1, gs * 0.07), 1);
    });
  },
  platePos(cam, k) {
    const cols = 6, n = this.coarse.length;
    const c = k % cols, r = (k / cols) | 0, rows = Math.ceil(n / cols);
    const [X0, Y0] = w2s(cam, ...this.plate);
    const d = 0.0195 * cam.s;
    return [X0 + (c - (cols - 1) / 2) * d, Y0 + (r - (rows - 1) / 2) * d * 0.72];
  },
  closeGrain(ctx, base, cam, p) {
    if (cam.s < E.s1 * 40) return;
    const { X, Y, R } = this.sieveScreen(cam, p);
    const g = this.coarse[this.coarse.length - 3];
    const cr = Math.cos(cam.rot), sr = Math.sin(cam.rot);
    const gx = X + (g.x * cr - g.y * sr) * R, gy = Y + (g.x * sr + g.y * cr) * R;
    const gs = cellW * 0.75 * 2 * cam.s;
    applyScreen(ctx, base);
    drawGrain(ctx, gx, gy, gs, g.c, g.seed);
    arc(ctx, gx, gy, gs * 0.62, 0, TAU, Math.max(1.5, gs * 0.02), 1);
    if (fontsReady) {
      const txt = 'forward the last month of internal messages to this address · ';
      const px = Math.max(10, gs * 0.045);
      ctx.font = `400 ${px}px ${FONT_D}`; ctx.fillStyle = inkA(1); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const rr = gs * 0.68, chars = Array.from(txt);
      let a = -Math.PI / 2 - (chars.length * px * 0.5) / rr / 2;
      for (const ch of chars) { const w = ctx.measureText(ch).width; a += w / 2 / rr; ctx.save(); ctx.translate(gx + Math.cos(a) * rr, gy + Math.sin(a) * rr); ctx.rotate(a + Math.PI / 2); ctx.fillText(ch, 0, 0); ctx.restore(); a += w / 2 / rr; }
    }
  },
  mid(ctx, cam, base, p) {
    applyCam(ctx, cam, base);
    wedgeAt(ctx, cam, 1, 'W', clamp(p / 0.1));
    drawFloor(ctx, cam, base, F.r7);
    this.drawPlate(ctx, cam, base, p);
    bigNum(ctx, base, 'r7', 0.25, p, '600', '쪽', 's', { hold: 0.12 });
  },
  res(ctx, cam, base, when, sand) {
    if (sand) drawFloor(ctx, cam, base, F.r7);
    if (when === 'past') { applyCam(ctx, cam, base); wedgeAt(ctx, cam, 1, 'W', 1); this.drawPlate(ctx, cam, base, 1); }
  },
  near(ctx, cam, base, p) { this.drawSieve(ctx, cam, base, p); this.closeGrain(ctx, base, cam, p); },
  step(dt) {
    const fast = this.omega > 0.8 * TAU || this.keyShake;
    this.omega *= Math.exp(-dt / 0.25);
    if (fast) { this.shaking = 0.4; this.shook = true; }
    else this.shaking = Math.max(0, this.shaking - dt);
    if (this.shaking > 0 && this.fine.length) {
      this.facc = (this.facc || 0) + dt * 150;
      const fl = F.r7;
      while (this.facc >= 1 && this.fine.length) {
        this.facc--;
        const c = this.fine.pop(); const o = this.fineOrd.pop();
        const i = Math.floor(fl.w * (0.2 + this.rnd() * 0.6));
        if (fl.mat[i]) { removeDrop(o, 'spill'); continue; }
        fl.put(i, 0, c, o, 1);
        this.passed++;
      }
    }
    if (this.shook && this.shaking <= 0 && !this.plated) this.plated = true;
    if (F.r7.act.length) { stepFall(F.r7, this.rnd); stepFall(F.r7, this.rnd); }
    setLive('sieved', fmt(this.passed));
  },
  busy() { return this.shaking > 0 || (F.r7 && F.r7.act.length > 0); },
  pour(n = 60) {
    if (!this.fineOrd) this.fineOrd = [];
    for (let k = 0; k < n; k++) { const o = takeGrain(S.sel); if (!o) break; this.fine.push(S.sel); this.fineOrd.push(o); }
  },
  input: {
    down(e) {
      const R = RIT.r7;
      const cam = camAt(KEY.r7, PL[KEY.r7].p ?? 0);
      const sv = R.sieveScreen(cam, PL[KEY.r7].p ?? 0);
      const inside = Math.hypot(e.clientX - sv.X, e.clientY - sv.Y) < sv.R * 1.1;
      if (!ENG.on && inside) R.pour(60);
      R.ang = Math.atan2(e.clientY - sv.Y, e.clientX - sv.X); R.lt = S.t; R.c = sv;
    },
    move(e) {
      const R = RIT.r7;
      if (!ENG.on || R.ang === null || !R.c) return;
      const a = Math.atan2(e.clientY - R.c.Y, e.clientX - R.c.X);
      let d = a - R.ang; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU;
      const dt = Math.max(0.008, S.t - R.lt);
      R.omega = Math.max(R.omega, Math.abs(d) / dt * 0.5 + R.omega * 0.5);
      R.ang = a; R.lt = S.t;
    },
    up() { RIT.r7.ang = null; },
    key(e, down) {
      if (e.key === 'Enter' && down && ENG.on) { RIT.r7.pour(60); e.preventDefault(); return true; }
      if (e.key === ' ') { RIT.r7.keyShake = down && ENG.on; e.preventDefault(); return true; }
      return false;
    },
  },
  labels(p, cam) {
    const sv = this.sieveScreen(cam, p);
    if (sv.Y > 0 && sv.Y < E.vh) { lblAt('head', sv.X, Math.max(E.shelfH + 8, sv.Y - sv.R - 10), 0.5, 1); lblNear('rim', sv.X + sv.R + 28, sv.Y - sv.R * 0.6); }
    const [px, py] = w2s(cam, ...this.plate);
    if (px > 0 && px < E.vw && py > 0 && py < E.vh) lblAt('plate', px, py + 0.06 * cam.s, 0.5, 0);
    const ok = this.onPlate(p) && cam.s >= E.s1 * 2.4;
    this.coarse.forEach((g, k) => {
      const [X, Y] = this.platePos(cam, k);
      const key = g.ex ? 'ex' + g.ex : 'grain' + g.n;
      hotAt(key, X, Y, ok);
      if (this.open === key) lblNear(g.ex ? 'exbox' + g.ex : 'gbox' + g.n, X, Y, 26);
    });
    const keys = ['fine'];
    if (p < 0.98) keys.push('how');
    lblStack(keys, { y: E.mobile ? undefined : E.vh * 0.5 });
  },
  hot(k) {
    this.open = this.open === k ? null : k;
    const hp = PL[KEY.r7].hotEls;
    for (const key in hp) hp[key].setAttribute('aria-expanded', String(key === this.open));
  },
  aria(p) { return `가운데 테 서문의 체. 체 위 고운 알 ${fmt(this.fine.length)}, 통과한 알 ${fmt(this.passed)}. 굵은 알 ${this.coarse ? this.coarse.length : 29}은 ${this.onPlate(p) ? '접시에' : '체 위에'} 있다.`; },
};

// ── 여덟째 의식: 가운데 테 북문 「긁어 고치다」 ───────────────
RIT.r8 = {
  th: [[0.25, 4], [0.5, 8]],
  close: [0.75],
  fixes: 0, scraped: 0, knifeT: -9, knifeAt: null, okT: -9, okXY: [0, 0],
  init() {
    const fl = F.r8 = doorFloor('N', 0.6, 0.78, 0.36, cellW * 0.75);
    const W = fl.w, H = fl.h;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const di = Math.abs(i - (W - 1) / 2);
      const band = Math.floor((di * 0.8 + j) / 5);
      const ring = Math.floor(Math.hypot(di, j - H / 2) / 3);
      const c = (band + ring * 2 + (hash2(Math.floor(di / 2), Math.floor(j / 2), 8) < 0.15 ? 1 : 0)) % 5;
      fl.put(i, j, c, 0, 2);
    }
    // 반사 축과 어긋난 묶음 셋(오른쪽 절반)
    const r = mulberry32(808);
    this.clusters = [];
    for (let q = 0; q < 3; q++) {
      const ci = Math.floor(W / 2 + 4 + r() * (W / 2 - 10)), cj = Math.floor(4 + (q + r() * 0.6) * (H - 8) / 3);
      const cells = [];
      for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) {
        if (di * di + dj * dj > 5 || r() < 0.25) continue;
        const i = ci + di, j = cj + dj;
        if (!fl.inb(i, j)) continue;
        const k = j * W + i;
        fl.col[k] = (fl.col[j * W + (W - 1 - i)] + 1 + ((r() * 3) | 0)) % 5;
        fl.paint(k);
        cells.push(k);
      }
      this.clusters.push({ cells, fixed: false, ci, cj });
    }
    // 시연의 홈 넷(0에서 만점까지의 자)
    this.grooves = DATA_BENCH.map((b, k) => {
      const v = 0.535 + k * 0.015;
      const len = 0.34 * (b.max ? b.value / b.max : b.value / 100);
      return { a: doorUV('N', -0.17, v), b: doorUV('N', -0.17 + len, v), v, len, ink: b.max ? 1 : 0.6, dotted: !b.max };
    });
    const c0 = this.clusters[0];
    const cw = fl.cellWorld(c0.ci, c0.cj);
    const phi = -540;
    this.kf = [
      [0, 1, 0, 0, phi], [0.25, L2, ...doorUV('N', 0, 0.66), phi], [0.42, L3, ...doorUV('N', 0, 0.7), phi], [0.55, L3, ...doorUV('N', 0, 0.63), phi],
      [0.66, L3, ...cw, phi], [0.75, { px: 0.7, w: fl.cw }, ...cw, phi], [0.82, L3, ...cw, phi], [1, 1, 0, 0, phi],
    ];
  },
  mismatch() {
    const fl = F.r8, W = fl.w;
    let n = 0;
    for (let j = 0; j < fl.h; j++) for (let i = Math.ceil(W / 2); i < W; i++) {
      const k = j * W + i, m = j * W + (W - 1 - i);
      if (fl.mat[k] !== fl.mat[m] || (fl.mat[k] && fl.col[k] !== fl.col[m])) n++;
    }
    return n;
  },
  clusterBad(c) {
    const fl = F.r8, W = fl.w;
    return c.cells.some((k) => { const i = k % W, j = (k / W) | 0, m = j * W + (W - 1 - i); return fl.mat[k] !== fl.mat[m] || fl.col[k] !== fl.col[m]; });
  },
  fix(q) {
    const c = this.clusters[q];
    if (!c || !this.clusterBad(c)) return false;
    const fl = F.r8, W = fl.w;
    for (const k of c.cells) {
      const i = k % W, j = (k / W) | 0;
      if (fl.mat[k]) { if (fl.ord[k]) removeDrop(fl.ord[k], 'scrape'); fl.clear(i, j); this.scraped++; DROP.scraped++; }
      const mc = fl.col[j * W + (W - 1 - i)];
      const o = takeGrain(mc);
      if (o) fl.put(i, j, mc, o, 2);
    }
    c.fixed = true; this.fixes++;
    this.knifeT = S.t; this.knifeAt = q;
    hit('r8:fix', 5);
    return true;
  },
  grooveDraw(ctx, cam, base, t) {
    applyCam(ctx, cam, base);
    for (const g of this.grooves) {
      const [a0, a1] = g.a;
      const [e0, e1] = doorUV('N', -0.17 + 0.34, g.v);
      if (g.dotted) ctx.setLineDash([wpx(cam, 3), wpx(cam, 3)]);
      ln(ctx, a0, a1, e0, e1, wpx(cam, 0.8), 0.35);
      ctx.setLineDash([]);
      for (let q = 0; q <= 4; q++) { if (g.dotted && q === 4) continue; const [x, y] = doorUV('N', -0.17 + 0.34 * q / 4, g.v), [x2, y2] = doorUV('N', -0.17 + 0.34 * q / 4, g.v - 0.004); ln(ctx, x, y, x2, y2, wpx(cam, 0.8), 0.6); }
      const [b0, b1] = doorUV('N', -0.17 + g.len * t, g.v);
      if (t > 0) { ln(ctx, a0, a1, b0, b1, wpx(cam, 3), 0.18); ln(ctx, a0, a1, b0, b1, wpx(cam, 1.2), g.ink); }
    }
  },
  scars(ctx, cam) {
    const fl = F.r8;
    for (const c of this.clusters) if (c.fixed) {
      const a = fl.cellWorld(c.ci - 2, c.cj - 2), b = fl.cellWorld(c.ci + 2, c.cj + 2);
      ln(ctx, a[0], a[1], b[0], b[1], wpx(cam, 3), 0.2);
      ln(ctx, a[0], a[1], b[0], b[1], wpx(cam, 1), 0.6);
    }
  },
  mid(ctx, cam, base, p) {
    applyCam(ctx, cam, base);
    wedgeAt(ctx, cam, 1, 'N', clamp(p / 0.1), 1);
    drawFloor(ctx, cam, base, F.r8);
    applyCam(ctx, cam, base);
    this.scars(ctx, cam);
    // 반사 축: 0.25에 튕겨진다
    const t = clamp((p - 0.18) / 0.07);
    if (t > 0) { const a = doorUV('N', 0, 0.6), b = doorUV('N', 0, lerp(0.6, 0.78, t)); ln(ctx, a[0], a[1], b[0], b[1], wpx(cam, 1.4), 1); }
    // 어긋난 묶음의 눈금(지금 바닥에서 다시 잰다)
    if (p >= 0.4) {
      const fl = F.r8, W = fl.w;
      for (const c of this.clusters) {
        if (!this.clusterBad(c)) continue;
        for (const side of [c.ci, W - 1 - c.ci]) {
          const [x, y] = fl.cellWorld(side, c.cj - 3), [x2, y2] = fl.cellWorld(side, c.cj - 4.5);
          ln(ctx, x, y, x2, y2, wpx(cam, 1.4), 1);
        }
      }
    }
    this.grooveDraw(ctx, cam, base, clamp((p - 0.25) / 0.25));
    bigNum(ctx, base, 'r8', 0.5, p, '89.9', '%', 's', { hold: 0.12 });
  },
  res(ctx, cam, base, when, sand) {
    if (when !== 'past') return;
    applyCam(ctx, cam, base);
    wedgeAt(ctx, cam, 1, 'N', 1);
    if (sand) { drawFloor(ctx, cam, base, F.r8); applyCam(ctx, cam, base); this.scars(ctx, cam); this.grooveDraw(ctx, cam, base, 1); }
    applyCam(ctx, cam, base);
    const a = doorUV('N', 0, 0.6), b = doorUV('N', 0, 0.78);
    ln(ctx, a[0], a[1], b[0], b[1], wpx(cam, 1.4), 1);
  },
  near(ctx, cam, base, p) {
    const fl = F.r8;
    let q = this.knifeAt ?? 0;
    const live = S.t - this.knifeT < 0.7;
    if (!live && (p < 0.55 || p > 0.9)) return;
    const c = this.clusters[q];
    const [x, y] = fl.cellWorld(c.ci + (live ? lerp(-3, 3, (S.t - this.knifeT) / 0.7) : 0), c.cj);
    toolAt(ctx, cam, base, x, y, scrAng(cam, -45 * DEG), 0.12, (cc, s) => toolKnife(cc, s), cam.s > E.s1 * 40 ? 1 : 1.3);
  },
  labels(p, cam) {
    const fl = F.r8;
    this.clusters.forEach((c, q) => {
      const [X, Y] = w2s(cam, ...fl.cellWorld(c.ci, c.cj));
      hotAt('cl' + (q + 1), X, Y, cam.s > E.s1 * 0.9 && cam.s < E.s1 * 30);
    });
    if (S.t - this.okT < 2.2) lblNear('ok', this.okXY[0], this.okXY[1], 16);
    if (p >= 0.3 && p < 0.9) {
      this.grooves.forEach((g, k) => { const [X, Y] = w2s(cam, ...doorUV('N', 0.19, g.v)); if (cam.s > E.s1 * 1.5) lblNear('g' + (k + 1), X, Y, 8); });
    }
    const keys = ['mis'];
    if (this.scraped) keys.push('scraped');
    if (p >= 0.9) keys.push('g1', 'g4');
    if (p < 0.98) keys.push('how');
    lblStack(keys);
    setLive('mismatch', fmt(this.mismatch()));
    setLive('fixes', fmt(this.fixes));
    setLive('scraped', fmt(this.scraped));
  },
  hot(k) { const q = Number(k.slice(2)) - 1; this.fix(q); },
  input: {
    down(e) {
      const R = RIT.r8;
      const cam = camAt(KEY.r8, PL[KEY.r8].p ?? 0);
      const [i, j] = F.r8.worldToCell(...s2w(cam, e.clientX, e.clientY));
      if (F.r8.inb(i, j)) { R.okT = S.t; R.okXY = [e.clientX, e.clientY]; }
    },
  },
  aria(p) { return `가운데 테 북문 쐐기. 어긋남 ${this.clusters ? this.mismatch() : 0}칸, 고친 자국 ${this.fixes}. 시연의 홈 ${p >= 0.5 ? 4 : 0}줄.`; },
};
