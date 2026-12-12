// 셋째 겹 · 안 테: 무너짐(동), 지키는 선(남), 비워 두는 칸(서), 두 번 긋지 않는 원(북).

// 바닥 칸 (i,j) → 화면 px의 아핀 행렬 [a,b,c,d,e,f] (dpr과 도설 칸 배율은 빼고)
function floorMat(cam, fl) {
  const A11 = cam.c * cam.s, A12 = -cam.sn * cam.s, A21 = cam.sn * cam.s, A22 = cam.c * cam.s;
  const e = cam.ax - (cam.c * cam.cx - cam.sn * cam.cy) * cam.s, f = cam.ay - (cam.sn * cam.cx + cam.c * cam.cy) * cam.s;
  const m11 = fl.u[0] * fl.cw, m12 = fl.v[0] * fl.ch, m21 = fl.u[1] * fl.cw, m22 = fl.v[1] * fl.ch;
  return [A11 * m11 + A12 * m21, A21 * m11 + A22 * m21, A11 * m12 + A12 * m22, A21 * m12 + A22 * m22, A11 * fl.ox + A12 * fl.oy + e, A21 * fl.ox + A22 * fl.oy + f];
}

// ── 아홉째 의식: 안 테 동문 「무너짐」 ─────────────────────────
const NB = 31;
// 아벨 모래더미: 넷이 되면 상하좌우로 하나씩. 같은 단계에서 무너진 칸의 묶음(물결)으로 기록한다.
function sandpile(h, start) {
  const waves = [], toppled = new Uint8Array(NB * NB), inq = new Uint8Array(NB * NB);
  let cur = [start], lost = 0, size = 0;
  while (cur.length) {
    const wave = [], next = [];
    for (const k of cur) {
      inq[k] = 0;
      if (h[k] < 4) continue;
      h[k] -= 4;
      wave.push(k);
      if (!toppled[k]) { toppled[k] = 1; size++; }
      const i = k % NB, j = (k / NB) | 0;
      for (let d = 0; d < 4; d++) {
        const a = i + (d === 0 ? 1 : d === 1 ? -1 : 0), b = j + (d === 2 ? 1 : d === 3 ? -1 : 0);
        if (a < 0 || b < 0 || a >= NB || b >= NB) { lost++; continue; }
        const n = b * NB + a;
        h[n]++;
        if (h[n] >= 4 && !inq[n]) { inq[n] = 1; next.push(n); }
      }
      if (h[k] >= 4 && !inq[k]) { inq[k] = 1; next.push(k); }
    }
    if (wave.length) waves.push(wave);
    cur = next;
  }
  return { start, size, lost, waves, toppled };
}
RIT.r9 = {
  th: [[0.44, 8], [0.78, 8]],
  close: [0.4],
  hold: false, cell: 0, acc: 0, best: null, readerOn: 0, readerOrds: [],
  rnd: mulberry32(909),
  init() {
    this.c = 0.24 / NB;
    this.center = doorUV('E', 0, 0.39);
    const r = mulberry32(9090);
    this.h = new Uint8Array(NB * NB);
    for (let k = 0; k < NB * NB; k++) { const v = r(); this.h[k] = v < 0.12 ? 0 : v < 0.3 ? 1 : v < 0.62 ? 2 : 3; }
    this.scar = new Uint8Array(NB * NB);
    this.total = this.h.reduce((s, v) => s + v, 0);
    this.targetCalc();
    this.cell = this.target;
    // 장인의 시연 사태: 시드 바닥의 사본, 가장 크게 이어진 무리의 한 칸에 시연 알 하나(병과 무관)
    const c = this.h.slice(); c[this.target]++;
    this.demo = sandpile(c, this.target);
    setLive('aval', '0'); setLive('opened', '0');
  },
  fill() { return (0.9 * E.short) / (NB * this.c); },
  W(u, v) { const ax = doorAxes('E'); return [this.center[0] + ax.u[0] * u + ax.v[0] * v, this.center[1] + ax.u[1] * u + ax.v[1] * v]; },
  cellW(i, j) { return this.W((i - (NB - 1) / 2) * this.c, (j - (NB - 1) / 2) * this.c); },
  boardCorners() { const h = (NB / 2) * this.c; return [this.W(-h, -h), this.W(h, -h), this.W(h, h), this.W(-h, h)]; },
  // 높이 3인 칸이 가장 크게 이어진 무리의 첫 칸
  targetCalc() {
    const seen = new Uint8Array(NB * NB);
    let best = -1, bestN = 0;
    for (let k = 0; k < NB * NB; k++) {
      if (seen[k] || this.h[k] !== 3) continue;
      let n = 0, first = k;
      const st = [k]; seen[k] = 1;
      while (st.length) {
        const q = st.pop(); n++; if (q < first) first = q;
        const i = q % NB, j = (q / NB) | 0;
        for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) {
          if (a < 0 || b < 0 || a >= NB || b >= NB) continue;
          const m = b * NB + a;
          if (!seen[m] && this.h[m] === 3) { seen[m] = 1; st.push(m); }
        }
      }
      if (n > bestN) { bestN = n; best = first; }
    }
    this.target = best < 0 ? (NB * NB) >> 1 : best;
  },
  cam(p) {
    const phi = -990 * DEG;
    const C1 = mkCam(0, 0, E.s1, phi), C0 = mkCam(0, 0, L0 * E.s1, phi);
    const B = mkCam(this.center[0], this.center[1], this.fill(), phi);
    const t = this.cellW(this.target % NB, (this.target / NB) | 0);
    const G = mkCam(t[0], t[1], (0.62 * E.short) / this.c, phi);
    if (p < 0.1) return C1;
    if (p < 0.2) return camBlend(C1, B, (p - 0.1) / 0.1);
    if (p < 0.36) return B;
    if (p < 0.4) return camBlend(B, G, (p - 0.36) / 0.04);
    if (p < 0.44) return G;
    if (p < 0.52) return camBlend(G, C1, (p - 0.44) / 0.08);
    if (p < 0.6) return camBlend(C1, C0, (p - 0.52) / 0.08);
    if (p < 0.68) return C0;
    if (p < 0.72) return camBlend(C0, B, (p - 0.68) / 0.04);
    if (p < 0.9) return B;
    return camBlend(B, C1, (p - 0.9) / 0.1);
  },
  scan(p) { return clamp(Math.round(((p - 0.2) / 0.16) * NB), 0, NB); },
  rec() { return this.best || this.demo; },
  // 재생 동안 판을 화면보다 크게: 카메라는 물러나고 판은 커진다
  replayK(cam, p) {
    if (p <= 0.44 || p >= 0.65) return 1;
    const real = NB * this.c * cam.s;
    const big = 1.3 * Math.max(E.vw, E.vh);
    if (p < 0.6) return Math.max(1, lerp(0.9 * E.short, big, smooth(clamp((p - 0.44) / 0.1))) / real);
    return Math.exp(Math.log(Math.max(1, big / real)) * (1 - smooth((p - 0.6) / 0.05)));
  },
  board(ctx, cam, base, p, live) {
    const c = this.c, k = live ? this.replayK(cam, p) : 1;
    const ax = doorAxes('E');
    applyCam(ctx, cam, base);
    ctx.save();
    if (k !== 1) { ctx.translate(this.center[0], this.center[1]); ctx.scale(k, k); ctx.translate(-this.center[0], -this.center[1]); }
    const [x0, y0] = this.cellW(0, 0);
    ctx.translate(x0, y0);
    ctx.transform(ax.u[0] * c, ax.u[1] * c, ax.v[0] * c, ax.v[1] * c, 0, 0);
    ctx.translate(-0.5, -0.5);
    const px = c * cam.s * k;
    if (k > 1.001) { ctx.fillStyle = PLASTER_CSS; ctx.fillRect(-1, -1, NB + 2, NB + 2); }
    const shades = [0, 0.16, 0.36, 0.62];
    for (let q = 0; q < NB * NB; q++) {
      const i = q % NB, j = (q / NB) | 0, s = this.scar[q], hv = this.h[q];
      if (s) { ctx.fillStyle = rgb(PAL[2][3 - s]); ctx.fillRect(i, j, 1, 1); }
      if (hv) { ctx.fillStyle = inkA(shades[hv] * (s ? 0.7 : 1)); ctx.fillRect(i + 0.06, j + 0.06, 0.88, 0.88); }
    }
    // 사태의 재생: 물결 k = round((p − 0.44) ÷ 0.16 × K)
    if (live && p > 0.44 && p < 0.65) {
      const R = this.rec(), K = R.waves.length;
      const kw = Math.round(clamp((p - 0.44) / 0.16) * K);
      for (let w = 0; w < kw; w++) {
        ctx.fillStyle = rgb(PAL[2][Math.min(2, Math.floor((w / Math.max(1, K)) * 3))]);
        for (const q of R.waves[w]) ctx.fillRect(q % NB, (q / NB) | 0, 1, 1);
      }
    }
    ctx.lineWidth = 1 / px;
    ctx.strokeStyle = inkA(0.35);
    ctx.strokeRect(0, 0, NB, NB);
    if (px > 10) {
      ctx.beginPath();
      for (let q = 1; q < NB; q++) { ctx.moveTo(q, 0); ctx.lineTo(q, NB); ctx.moveTo(0, q); ctx.lineTo(NB, q); }
      ctx.lineWidth = 0.6 / px; ctx.strokeStyle = inkA(0.12); ctx.stroke();
    }
    if (live) {
      // 먹자가 살핀 줄의 높이 3 칸에 먹 점(지금 바닥에서 다시 센다)
      if (p >= 0.2 && p < 0.44) {
        const rows = this.scan(p);
        ctx.fillStyle = inkA(1);
        for (let j = 0; j < rows; j++) for (let i = 0; i < NB; i++) if (this.h[j * NB + i] === 3) { ctx.beginPath(); ctx.arc(i + 0.5, j + 0.5, 0.16, 0, TAU); ctx.fill(); }
        if (p < 0.36) { ctx.lineWidth = 2.4 / px; ctx.strokeStyle = inkA(1); ctx.beginPath(); ctx.moveTo(-0.6, rows); ctx.lineTo(NB + 0.6, rows); ctx.stroke(); }
      }
      // 961칸 판(순 점수 1.0)을 칸 23의 비율만큼 순번대로 주홍으로
      if (p >= 0.7 && p < 0.92) {
        const n = Math.round(557 * clamp((p - 0.7) / 0.08));
        for (let q = 0; q < n; q++) { ctx.fillStyle = rgb(PAL[2][(q * 7) % 3]); ctx.fillRect(q % NB + 0.04, ((q / NB) | 0) + 0.04, 0.92, 0.92); }
        // 독자의 가장 큰 사태 크기를 같은 판에 먹 60% 테두리로
        if (p >= 0.8 && this.best) {
          ctx.lineWidth = 1.6 / px; ctx.strokeStyle = inkA(0.6);
          for (let q = 0; q < Math.min(NB * NB, this.best.size); q++) ctx.strokeRect(q % NB + 0.14, ((q / NB) | 0) + 0.14, 0.72, 0.72);
        }
      }
    }
    ctx.restore();
    // 접사: 그 칸의 알 셋
    if (live && p >= 0.34 && p < 0.44) {
      const t = this.cellW(this.target % NB, (this.target / NB) | 0);
      const [X, Y] = w2s(cam, t[0], t[1]);
      const s = c * cam.s;
      if (s > 30) { applyScreen(ctx, base); for (let q = 0; q < 3; q++) drawGrain(ctx, X + (q - 1) * s * 0.3, Y + (q === 1 ? -s * 0.12 : s * 0.1), s * 0.34, 5, 900 + q); }
    }
  },
  rulers(ctx, cam, base, t) {
    if (t <= 0) return;
    applyCam(ctx, cam, base);
    const h = (NB / 2) * this.c + 0.012;
    const side = [[[-h, -h], [h, -h], [0, -1]], [[h, -h], [h, h], [1, 0]], [[h, h], [-h, h], [0, 1]], [[-h, h], [-h, -h], [-1, 0]]];
    for (const [a, b, n] of side) {
      const A = this.W(...a), B = this.W(...b);
      ln(ctx, A[0], A[1], lerp(A[0], B[0], t), lerp(A[1], B[1], t), wpx(cam, 1.2), 1);
      for (let q = 0; q <= NB; q++) {
        if (q / NB > t) break;
        const u = lerp(a[0], b[0], q / NB), v = lerp(a[1], b[1], q / NB);
        const L = q % 5 === 0 ? 0.008 : 0.004;
        const P0 = this.W(u, v), P1 = this.W(u + n[0] * L, v + n[1] * L);
        ln(ctx, P0[0], P0[1], P1[0], P1[1], wpx(cam, 0.8), 1);
      }
    }
  },
  mid(ctx, cam, base, p) {
    applyCam(ctx, cam, base);
    wedgeAt(ctx, cam, 2, 'E', clamp(p / 0.1));
    this.board(ctx, cam, base, p, true);
    if (this.replayK(cam, p) <= 1.001) this.rulers(ctx, cam, base, 1);
  },
  over(ctx, cam, base, p) { bigNum(ctx, base, 'r9', 0.78, p, '0.58', '', 's', { hold: 0.1 }); },
  res(ctx, cam, base, when, sand) {
    if (when !== 'past') return;
    applyCam(ctx, cam, base);
    wedgeAt(ctx, cam, 2, 'E', 1);
    if (sand) this.board(ctx, cam, base, 1, false);
  },
  near(ctx, cam, base, p) {
    if (p < 0.3 || p >= 0.44) return;
    const i = this.target % NB, j = (this.target / NB) | 0;
    const [x, y] = this.cellW(i, j - 0.9);
    toolAt(ctx, cam, base, x, y, scrAng(cam, 0) - Math.PI / 2, 0.09, (c, s) => toolFunnel(c, s), 1);
    if (cam.s > E.s1 * 20) {
      const [X, Y] = w2s(cam, x, y);
      applyScreen(ctx, base);
      drawGrain(ctx, X, Y + this.c * cam.s * 0.15, this.c * cam.s * 0.34, 5, 951);
    }
  },
  add(k) {
    const o = takeGrain(S.sel);
    if (!o) return false;
    this.readerOrds.push(o); this.readerOn++;
    this.h[k]++; this.total++;
    if (this.h[k] >= 4) {
      const r = sandpile(this.h, k);
      for (let q = 0; q < NB * NB; q++) if (r.toppled[q]) this.scar[q] = Math.min(3, this.scar[q] + 1);
      // 판 밖으로 나간 알: 독자의 알이 판에서 차지한 비율만큼 넘친 알로 센다
      for (let q = 0; q < r.lost; q++) {
        if (this.readerOn > 0 && this.rnd() < this.readerOn / Math.max(1, this.total)) { removeDrop(this.readerOrds.pop(), 'spill'); this.readerOn--; }
        this.total--;
      }
      if (!this.best || r.size > this.best.size) this.best = r;
      this.targetCalc();
      this.openSegs();
      setLive('aval', fmt(this.best.size));
    }
    return true;
  },
  openSegs() {
    const s = this.best ? this.best.size : 0;
    let n = 0;
    PL[KEY.r9].el.querySelectorAll('details.seg').forEach((d) => { if (s >= Number(d.dataset.at)) { n++; if (!d.open) d.open = true; } });
    setLive('opened', fmt(n));
  },
  step(dt) {
    if (!this.hold) return;
    this.acc += dt * 10;
    while (this.acc >= 1) { this.acc--; if (!this.add(this.cell)) { this.acc = 0; break; } }
  },
  busy() { return this.hold; },
  cellAt(X, Y) {
    const p = PL[KEY.r9].p ?? 0;
    const cam = camAt(KEY.r9, p);
    const k = this.replayK(cam, p);
    const [wx, wy] = s2w(cam, X, Y);
    const ax = doorAxes('E');
    const dx = (wx - this.center[0]) / k, dy = (wy - this.center[1]) / k;
    const u = dx * ax.u[0] + dy * ax.u[1], v = dx * ax.v[0] + dy * ax.v[1];
    const i = Math.floor(u / this.c + NB / 2), j = Math.floor(v / this.c + NB / 2);
    if (i < 0 || j < 0 || i >= NB || j >= NB) return -1;
    return j * NB + i;
  },
  input: {
    down(e) { const R = RIT.r9, k = R.cellAt(e.clientX, e.clientY); if (k >= 0) { R.cell = k; R.hold = true; R.acc = 1; } },
    move(e) { const R = RIT.r9; if (R.hold) { const k = R.cellAt(e.clientX, e.clientY); if (k >= 0) R.cell = k; } },
    up() { RIT.r9.hold = false; },
    key(e, down) {
      const R = RIT.r9;
      const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -NB, ArrowDown: NB }[e.key];
      if (d) {
        if (down) { const k = R.cell + d; if (k >= 0 && k < NB * NB && !(Math.abs(d) === 1 && ((k / NB) | 0) !== ((R.cell / NB) | 0))) R.cell = k; }
        e.preventDefault(); return true;
      }
      if (e.key === ' ') { R.hold = down; if (down) R.acc = Math.max(R.acc, 1); e.preventDefault(); return true; }
      return false;
    },
  },
  labels(p, cam) {
    setLive('scanrows', fmt(this.scan(p)));
    const keys = [];
    if (p >= 0.2 && p < 0.44) keys.push('scan');
    if (p >= 0.7 && p < 0.92) keys.push('board');
    if (p >= 0.76) keys.push('net', 'net2');
    keys.push('mine');
    if (p >= 0.62) keys.push('item13');
    if (p < 0.2 || p >= 0.9) keys.push('how');
    lblStack(keys);
  },
  aria(p) {
    const R = this.rec();
    return `안 테 동문의 31×31 바닥. 살핀 줄 ${this.scan(p)}. 가장 큰 사태 ${this.best ? this.best.size : 0}칸. 재생은 ${this.best ? '독자의' : '장인의 시연'} 사태, 물결 ${R.waves.length}. 961칸 판 가운데 ${p >= 0.78 ? 557 : 0}칸이 메워졌다.`;
  },
};

// ── 열째 의식: 안 테 남문 「지키는 선」 ───────────────────────
RIT.r10 = {
  th: [[0.9, 8]],
  close: [0.5],
  rub: mkRub(),
  rnd: mulberry32(1010),
  at: null, moves: 0,
  init() {
    const fl = F.r10 = doorFloor('S', 0.28, 0.5, 0.3, cellW * 0.75);
    const W = fl.w, H = fl.h, m = Math.round(H / 2), ic = W >> 1;
    const r = mulberry32(1011);
    for (let i = 0; i < W; i++) {
      const clean = Math.abs(i - ic) <= 1; // 접사 자리: 청금 알과 흰 알이 곧게 맞닿는다
      const b = clean ? m : Math.round(m + Math.sin(i * 0.4) * 1.2 + (r() - 0.5) * 2);
      for (let j = 0; j < H; j++) {
        let c = j < b ? 1 : 4;
        const dj = Math.abs(j - b);
        if (!clean && dj <= 3) { if (r() < 0.12) continue; if (r() < 0.3 - dj * 0.06) c = c === 1 ? 4 : 1; }
        fl.put(i, j, c, 0, 2);
      }
    }
    this.row = m; this.ic = ic;
    const phi = -1080;
    const at = (t) => fl.cellWorld(Math.min(W - 1, Math.floor(W * t)), m - 0.5);
    const C = fl.cellWorld(ic, m - 0.5);
    this.kf = [
      [0, L2, 0, 0.39, phi], [0.25, L3, ...at(0.25 / 0.88), phi], [0.5, { px: 0.28, w: fl.cw }, ...C, phi],
      [0.62, L3, ...at(0.62 / 0.88), phi], [0.75, L2, 0, 0.39, phi], [0.9, L2, 0, 0.39, phi], [1, 1, 0, 0, phi],
    ];
    setLive('sharp', this.sharp().toFixed(0) + '%');
  },
  colTrans(i) {
    const fl = F.r10;
    let t = 0, prev = -1;
    for (let j = 0; j < fl.h; j++) { const k = j * fl.w + i; if (!fl.mat[k]) continue; const c = fl.col[k]; if (prev >= 0 && c !== prev) t++; prev = c; }
    return t;
  },
  // 경계 선명도 = 열 수 ÷ 색 교차 횟수
  sharp() { const fl = F.r10; let T = 0; for (let i = 0; i < fl.w; i++) T += Math.max(1, this.colTrans(i)); return (fl.w / T) * 100; },
  // 문지르기: 같은 색끼리만 빈 칸으로 미끄러진다. 다른 색끼리는 자리를 바꾸지 않는다.
  shake(ci, cj, n) {
    const fl = F.r10, W = fl.w, H = fl.h;
    const same = (i, j, c, skip) => {
      let s = 0;
      for (let b = j - 1; b <= j + 1; b++) for (let a = i - 1; a <= i + 1; a++) {
        if ((a === i && b === j) || a < 0 || b < 0 || a >= W || b >= H) continue;
        const k = b * W + a;
        if (k !== skip && fl.mat[k] && fl.col[k] === c) s++;
      }
      return s;
    };
    for (let q = 0; q < n; q++) {
      const i = ci + Math.round((this.rnd() - 0.5) * 10), j = cj + Math.round((this.rnd() - 0.5) * 8);
      if (i < 0 || j < 0 || i >= W || j >= H) continue;
      const k = j * W + i;
      if (!fl.mat[k]) continue;
      const c = fl.col[k];
      const a = i + Math.round((this.rnd() - 0.5) * 2.4), b = j + Math.round((this.rnd() - 0.5) * 2.4);
      if (a < 0 || b < 0 || a >= W || b >= H) continue;
      const m = b * W + a;
      if (fl.mat[m]) continue;
      const there = same(a, b, c, k);
      if (there > 0 && there >= same(i, j, c, -1)) {
        fl.mat[m] = 2; fl.col[m] = c; fl.ord[m] = fl.ord[k]; fl.paint(m);
        fl.mat[k] = 0; fl.ord[k] = 0; fl.paint(k);
        this.dirty = true; this.moves++;
      }
    }
  },
  step(dt) {
    const f = rubFreq(this.rub, S.t);
    if (f > 0.4 && this.at) this.shake(this.at[0], this.at[1], Math.max(1, Math.round(f * 40 * dt * 60)));
    if (this.dirty) { this.dirty = false; setLive('sharp', this.sharp().toFixed(0) + '%'); }
  },
  busy() { return rubFreq(this.rub, S.t) > 0.4; },
  stringDraw(ctx, cam, base, p, live) {
    const fl = F.r10, m = this.row;
    const a = fl.cellWorld(0, m - 0.5), b = fl.cellWorld(fl.w - 1, m - 0.5);
    const v = doorAxes('S').v;
    applyCam(ctx, cam, base);
    if (!live || p >= 0.9) {
      const k = live ? springX(landT('r10:0.9')) : 1;
      ln(ctx, a[0], a[1], b[0], b[1], wpx(cam, 1.6 + (1 - k) * 2), 1);
      // 한 뼘 = 1분: 4,000회 → 눈금 하나 = 10회, 400개
      for (let q = 0; q < 400; q++) { const x = lerp(a[0], b[0], (q + 0.5) / 400), y = lerp(a[1], b[1], (q + 0.5) / 400); ln(ctx, x, y, x - v[0] * 0.006, y - v[1] * 0.006, wpx(cam, 0.6), 0.6); }
      // 둘째 뼘: 분당 입력 토큰 2,000,000 → 눈금 하나 = 1만 토큰, 200개
      const c = fl.cellWorld(0, -2.5), d = fl.cellWorld(fl.w - 1, -2.5);
      ln(ctx, c[0], c[1], d[0], d[1], wpx(cam, 1), 0.6);
      for (let q = 0; q < 200; q++) { const x = lerp(c[0], d[0], (q + 0.5) / 200), y = lerp(c[1], d[1], (q + 0.5) / 200); ln(ctx, x, y, x - v[0] * 0.005, y - v[1] * 0.005, wpx(cam, 0.6), 0.6); }
      return;
    }
    // 당겨 가는 먹줄과 어긋난 열의 눈금(지금 바닥에서 다시 잰다)
    const t = clamp(p / 0.88);
    const e = [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
    taut(ctx, a[0], a[1], e[0], e[1], wpx(cam, 1.3), 0.9);
    dot(ctx, a[0], a[1], wpx(cam, 3), 1);
    const n = Math.floor(fl.w * t);
    for (let i = 0; i < n; i++) if (this.colTrans(i) > 1) { const [x, y] = fl.cellWorld(i, -1); ln(ctx, x, y, x - v[0] * 0.012, y - v[1] * 0.012, wpx(cam, 1.2), 1); }
  },
  mid(ctx, cam, base, p) {
    applyCam(ctx, cam, base);
    wedgeAt(ctx, cam, 2, 'S', clamp(p / 0.1));
    drawFloor(ctx, cam, base, F.r10);
    this.stringDraw(ctx, cam, base, p, true);
    if (cam.s > E.s1 * 40 && p < 0.9) {
      const fl = F.r10;
      const [, Y] = w2s(cam, ...fl.cellWorld(this.ic, this.row - 0.5));
      applyScreen(ctx, base);
      threadClose(ctx, -40, Y, E.vw + 40, Y, Math.max(4, fl.cw * cam.s * 0.1), 3, false);
    }
    bigNum(ctx, base, 'r10', 0.9, p, '4,000', '회 / 분', 's', { hold: 0.08, span: 0.06 });
  },
  res(ctx, cam, base, when, sand) {
    if (when !== 'past') return;
    applyCam(ctx, cam, base);
    wedgeAt(ctx, cam, 2, 'S', 1);
    if (sand) drawFloor(ctx, cam, base, F.r10);
    this.stringDraw(ctx, cam, base, 1, false);
  },
  aim(X, Y) {
    const cam = camAt(KEY.r10, PL[KEY.r10].p ?? 0);
    const [i, j] = F.r10.worldToCell(...s2w(cam, X, Y));
    this.at = [clamp(i, 0, F.r10.w - 1), clamp(j, 0, F.r10.h - 1)];
  },
  input: {
    down(e) { const R = RIT.r10; R.rub.down = true; R.rub.lastX = e.clientX; R.aim(e.clientX, e.clientY); },
    move(e) { const R = RIT.r10; if (R.rub.down) { rubMove(R.rub, e.clientX, S.t); R.aim(e.clientX, e.clientY); } },
    up() { const R = RIT.r10; R.rub.down = false; R.rub.lastX = null; },
    key(e, down) {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return false;
      const R = RIT.r10;
      if (down) {
        rubKey(R.rub, e.key, S.t);
        if (!R.at) R.at = [R.ic, R.row];
        R.at[0] = clamp(R.at[0] + (e.key === 'ArrowLeft' ? -2 : 2), 0, F.r10.w - 1);
      }
      e.preventDefault(); return true;
    },
  },
  labels(p) {
    const keys = [];
    if (p >= 0.86) keys.push('rpm', 'itpm');
    keys.push('sharp');
    if (p >= 0.6) keys.push('item14');
    if (p < 0.98) keys.push('how');
    lblStack(keys);
  },
  aria(p) { return `안 테 남문. 청금과 흰 모래의 경계. 먹줄은 ${p >= 0.9 ? '튕겨져 곧은 선 한 가닥으로 찍혔다' : Math.round(clamp(p / 0.88) * 100) + '%까지 당겨졌다'}. 경계 선명도 ${LIVE.sharp || '—'}.`; },
};

// ── 열한째 의식: 안 테 서문 「비워 두는 칸」 ───────────────────
RIT.r11 = {
  th: [[0.5, 4], [0.9, 6]],
  close: [0.75],
  engage: true,
  drag: false, acc: 0, mask: null, open: -1, kbd: false,
  rnd: mulberry32(1111),
  init() {
    const fl = F.r11 = doorFloor('W', 0.28, 0.5, 0.3, cellW * 0.3);
    this.onSt = new Uint8Array(fl.w * fl.h);
    this.tip = [fl.w >> 1, fl.h >> 1];
    this.kf = this.kfAt(fl.cellWorld(fl.w >> 1, fl.h >> 1));
    this.buildMask();
  },
  fonts() { this.buildMask(); },
  kfAt(ew) {
    const phi = -1170, d = doorUV('W', 0, 0.39);
    return [[0, 1, 0, 0, phi], [0.25, L2, ...d, phi], [0.5, L2, ...d, phi], [0.66, L3, ...ew, phi], [0.75, { px: 0.7, w: F.r11.cw * 3 }, ...ew, phi], [0.84, L3, ...ew, phi], [1, L2, ...d, phi]];
  },
  // 형판: 글자 모양만 남기고 둘레를 오려 낸 종이. 다섯 묶음과 빈 네모 하나.
  buildMask() {
    if (!fontsReady || this.mask) return;
    const fl = F.r11, W = fl.w, H = fl.h;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const x = cv.getContext('2d', { willReadFrequently: true });
    const words = DATA.stencils;
    const rows = [[0, 5], [1, 2], [3], [4]];
    const fs0 = H / (rows.length + 0.7);
    const mask = new Int8Array(W * H).fill(-1);
    const cent = [];
    rows.forEach((row, r) => {
      const y = (r + 0.5) * (H / rows.length);
      x.font = `700 ${fs0}px ${FONT_B}`;
      const parts = row.map((id) => ({ id, w: id === 5 ? fs0 * 0.62 : x.measureText(words[id]).width }));
      const gap = fs0 * 0.5;
      const total = parts.reduce((s, q) => s + q.w, 0) + (parts.length - 1) * gap;
      const sc = Math.min(1, (W * 0.92) / total);
      const fs = fs0 * sc;
      let cx = (W - total * sc) / 2;
      for (const q of parts) {
        x.clearRect(0, 0, W, H);
        x.fillStyle = '#000';
        if (q.id === 5) { const s = Math.round(fs * 0.62); x.fillRect(Math.round(cx), Math.round(y - s / 2), s, s); }
        else { x.font = `700 ${fs}px ${FONT_B}`; x.textBaseline = 'middle'; x.textAlign = 'left'; x.fillText(words[q.id], cx, y); }
        const d = x.getImageData(0, 0, W, H).data;
        let sx = 0, sy = 0, n = 0;
        for (let k = 0; k < W * H; k++) if (d[k * 4 + 3] > 110 && mask[k] < 0) { mask[k] = q.id; sx += k % W; sy += (k / W) | 0; n++; }
        cent[q.id] = n ? [sx / n + 0.5, sy / n + 0.5] : [cx, y];
        cx += q.w * sc + gap * sc;
      }
    });
    this.mask = mask; this.cent = cent;
    this.cells = [[], [], [], [], [], []];
    this.edgesBy = [[], [], [], [], [], []];
    const at = (a, b) => (a < 0 || b < 0 || a >= W || b >= H ? -1 : mask[b * W + a]);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const m = mask[j * W + i];
      if (m < 0) continue;
      this.cells[m].push(j * W + i);
      const E4 = this.edgesBy[m];
      if (at(i - 1, j) !== m) E4.push(i, j, i, j + 1);
      if (at(i + 1, j) !== m) E4.push(i + 1, j, i + 1, j + 1);
      if (at(i, j - 1) !== m) E4.push(i, j, i + 1, j);
      if (at(i, j + 1) !== m) E4.push(i, j + 1, i + 1, j + 1);
    }
    // 접사 자리: 첫 글자의 왼쪽 가장자리
    const k0 = this.cells[0].length ? this.cells[0].reduce((a, b) => ((a % W) <= (b % W) ? a : b)) : (H >> 1) * W + (W >> 1);
    this.kf = this.kfAt(fl.cellWorld(Math.max(0, (k0 % W) - 1) + 0.5, (k0 / W) | 0));
  },
  // 형판 id가 들린 정도(0 바닥, 1 화면 밖)
  lift(id, p) { return clamp((p - (0.5 + id * 0.05)) / 0.2); },
  paper(ctx, id, cellPx) {
    const W = F.r11.w;
    ctx.fillStyle = '#f6f1e6';
    for (const q of this.cells[id]) ctx.fillRect(q % W, (q / W) | 0, 1.04, 1.04);
    for (const q of this.cells[id]) if (this.onSt[q]) { ctx.fillStyle = rgb(PAL[this.onSt[q] - 1][q % 3]); ctx.fillRect(q % W + 0.08, ((q / W) | 0) + 0.08, 0.84, 0.84); }
    this.outlinePath(ctx, id);
    ctx.lineWidth = 1 / cellPx; ctx.strokeStyle = inkA(0.6); ctx.stroke();
  },
  outlinePath(ctx, id) {
    const E4 = this.edgesBy[id];
    ctx.beginPath();
    for (let e = 0; e < E4.length; e += 4) { ctx.moveTo(E4[e], E4[e + 1]); ctx.lineTo(E4[e + 2], E4[e + 3]); }
  },
  // 바닥에 놓인 형판(중경)과, 들린 형판이 남긴 윤곽과 그늘
  flat(ctx, cam, base, p, live) {
    if (!this.mask) return;
    const fl = F.r11, cellPx = fl.cw * cam.s;
    for (let id = 0; id < 6; id++) {
      const L = live ? this.lift(id, p) : 1;
      applyFloor(ctx, cam, base, fl);
      if (L <= 0) { this.paper(ctx, id, cellPx); continue; }
      this.outlinePath(ctx, id);
      ctx.lineWidth = 1 / cellPx; ctx.strokeStyle = inkA(0.35); ctx.stroke();
      if (L < 0.5) { ctx.fillStyle = inkA(0.1 * (1 - 2 * L)); const W = fl.w; for (const q of this.cells[id]) ctx.fillRect(q % W + 9 * L, ((q / W) | 0) + 9 * L, 1, 1); }
    }
  },
  // 들린 형판은 근경으로 떠올라 화면 위쪽을 가리고 밖으로 나간다
  lifted(ctx, cam, base, p) {
    if (!this.mask) return;
    const fl = F.r11;
    const M = floorMat(cam, fl);
    for (let id = 0; id < 6; id++) {
      const L = this.lift(id, p);
      if (L <= 0 || L >= 1) continue;
      const [cx, cy] = this.cent[id];
      const X0 = M[0] * cx + M[2] * cy + M[4], Y0 = M[1] * cx + M[3] * cy + M[5];
      const k = 1 + 1.3 * L * L;
      const dy = -L * L * (Y0 + E.vh * 0.7), dx = (X0 - E.ax) * 0.6 * L;
      applyScreen(ctx, base);
      ctx.translate(X0 + dx, Y0 + dy); ctx.scale(k, k); ctx.translate(-X0, -Y0);
      ctx.transform(M[0], M[1], M[2], M[3], M[4], M[5]);
      this.paper(ctx, id, fl.cw * cam.s * k);
    }
  },
  mid(ctx, cam, base, p) {
    applyCam(ctx, cam, base);
    wedgeAt(ctx, cam, 2, 'W', clamp(p / 0.1));
    drawFloor(ctx, cam, base, F.r11);
    this.flat(ctx, cam, base, p, true);
    bigNum(ctx, base, 'r11', 0.9, p, '1', '빈 칸', 'r', { hold: 0.08, span: 0.06 });
  },
  res(ctx, cam, base, when, sand) {
    if (sand) drawFloor(ctx, cam, base, F.r11);
    if (when !== 'past') return;
    applyCam(ctx, cam, base);
    wedgeAt(ctx, cam, 2, 'W', 1);
    this.flat(ctx, cam, base, 1, false);
  },
  near(ctx, cam, base, p) {
    this.lifted(ctx, cam, base, p);
    if (!(ENG.on && ENG.i === KEY.r11) && !this.kbd) return;
    const [x, y] = F.r11.cellWorld(...this.tip);
    toolAt(ctx, cam, base, x, y, scrAng(cam, 180 * DEG) - Math.PI / 2, 0.06, (c, s) => toolFunnel(c, s), 1);
  },
  // 깔때기 둘레에 넓게 뿌린다. 빈 자리를 먼저 찾고, 찾았을 때만 병에서 한 알을 꺼낸다.
  spray(n) {
    const fl = F.r11, W = fl.w, H = fl.h;
    const p = PL[KEY.r11].p ?? 0;
    for (let q = 0; q < n; q++) {
      let k = -1, st = -1;
      for (let t = 0; t < 4 && k < 0; t++) {
        const g = () => (this.rnd() + this.rnd() + this.rnd() - 1.5) * 9;
        const i = Math.round(this.tip[0] + g()), j = Math.round(this.tip[1] + g());
        if (i < 0 || j < 0 || i >= W || j >= H) continue;
        const kk = j * W + i;
        const s = this.mask ? this.mask[kk] : -1;
        if (s >= 0 && this.lift(s, p) < 0.02) { if (!this.onSt[kk]) { k = kk; st = s; } continue; }
        if (!fl.mat[kk]) k = kk;
      }
      if (k < 0) continue;
      const o = takeGrain(S.sel);
      if (!o) return;
      if (st >= 0) this.onSt[k] = S.sel + 1;
      else fl.put(k % W, (k / W) | 0, S.sel, o, 2);
    }
  },
  step(dt) {
    if (!this.drag) return;
    this.acc += dt * 400;
    const n = Math.floor(this.acc); this.acc -= n;
    if (n) this.spray(n);
  },
  busy() { return this.drag; },
  aim(X, Y) {
    const cam = camAt(KEY.r11, PL[KEY.r11].p ?? 0);
    const [i, j] = F.r11.worldToCell(...s2w(cam, X, Y));
    this.tip = [clamp(i, 0, F.r11.w - 1), clamp(j, 0, F.r11.h - 1)];
  },
  input: {
    down(e) { const R = RIT.r11; if (ENG.on) { R.drag = true; R.aim(e.clientX, e.clientY); } },
    move(e) { const R = RIT.r11; if (ENG.on && R.drag) R.aim(e.clientX, e.clientY); },
    up() { RIT.r11.drag = false; },
    key(e, down) {
      const R = RIT.r11;
      const d = { ArrowLeft: [-4, 0], ArrowRight: [4, 0], ArrowUp: [0, -4], ArrowDown: [0, 4] }[e.key];
      if (d) {
        if (down) { R.kbd = true; R.tip = [clamp(R.tip[0] + d[0], 0, F.r11.w - 1), clamp(R.tip[1] + d[1], 0, F.r11.h - 1)]; }
        e.preventDefault(); return true;
      }
      if (e.key === 'Enter' && down && ENG.on) { R.kbd = true; R.spray(160); e.preventDefault(); return true; }
      return false;
    },
  },
  labels(p, cam) {
    if (this.mask) {
      const show = cam.s > E.s1 * 1.5 && cam.s < E.s1 * 12;
      for (let id = 0; id < 6; id++) {
        const [cx, cy] = this.cent[id];
        const [X, Y] = w2s(cam, ...F.r11.cellWorld(cx - 0.5, cy - 0.5));
        hotAt('st' + id, X, Y, show && this.lift(id, p) >= 1);
        if (this.open === id && show) lblNear('stbox' + id, X, Y, 26);
      }
    }
    const keys = [];
    if (p >= 0.86) keys.push('empty', 'closed', 'today');
    if (p < 0.98) keys.push('how');
    lblStack(keys);
  },
  hot(k) {
    const id = Number(k.slice(2));
    this.open = this.open === id ? -1 : id;
    const hp = PL[KEY.r11].hotEls;
    for (const key in hp) hp[key].setAttribute('aria-expanded', String(key === 'st' + this.open));
  },
  aria(p) {
    const up = [0, 1, 2, 3, 4, 5].filter((i) => this.lift(i, p) >= 1).length;
    return `안 테 서문. 형판 여섯 장 가운데 ${up}장이 들렸다. 바닥에 뿌린 알 ${fmt(F.r11 ? F.r11.reader : 0)}. 빈 글자 다섯과 빈 네모 하나.`;
  },
};

// ── 열두째 의식: 안 테 북문 「두 번 긋지 않는 원」 ──────────────
RIT.r12 = {
  th: [[0.45, 8], [0.5, 6]],
  close: [0.75],
  hold: false, col: 0, acc: 0, qacc: 0, seq: [], press: [], queue: [], sameSeed: false, ov: null,
  init() {
    const cw = cellW * 0.75;
    const W = Math.round(0.15 / cw), H = Math.round(0.22 / cw);
    const ax = doorAxes('N');
    const mk = (u0) => new Floor(W, H, cw, cw, ax.v[0] * 0.28 + ax.u[0] * u0, ax.v[1] * 0.28 + ax.u[1] * u0, ax.u, ax.v);
    F.r12a = mk(-W * cw); F.r12b = mk(0);
    this.rngA = mulberry32(1201); this.rngB = mulberry32(1202);
    this.col = W >> 1;
    this.overlapCalc();
  },
  top() { const fl = F.r12a; for (let j = 0; j < fl.h; j++) for (let i = 0; i < fl.w; i++) if (fl.mat[j * fl.w + i]) return fl.cellWorld(i, j); return fl.cellWorld(fl.w >> 1, fl.h - 1); },
  misCell() {
    const A = F.r12a, B = F.r12b, W = A.w;
    for (let k = 0; k < A.mat.length; k++) { const i = k % W, j = (k / W) | 0; if ((A.mat[k] ? 1 : 0) !== (B.mat[j * W + (W - 1 - i)] ? 1 : 0)) return A.cellWorld(i, j); }
    return null;
  },
  cam(p) {
    const phi = -1260 * DEG;
    const door = doorUV('N', 0, 0.39);
    const D = mkCam(door[0], door[1], L2 * E.s1, phi), C1 = mkCam(0, 0, E.s1, phi);
    const t = this.top();
    const T = mkCam(t[0], t[1], L3 * E.s1, phi);
    const m = this.misCell() || doorUV('N', -0.07, 0.45);
    const M4 = mkCam(m[0], m[1], (0.32 * E.short) / F.r12a.cw, phi);
    if (p < 0.12) return D;
    if (p < 0.25) return camBlend(D, T, (p - 0.12) / 0.13);
    if (p < 0.4) return camBlend(T, D, (p - 0.25) / 0.15);
    if (p < 0.6) return D;
    if (p < 0.7) return camBlend(D, M4, (p - 0.6) / 0.1);
    if (p < 0.8) return M4;
    if (p < 0.88) return camBlend(M4, D, (p - 0.8) / 0.08);
    return camBlend(D, C1, (p - 0.88) / 0.12);
  },
  // 겹침 = 함께 차지한 칸 ÷ 어느 한쪽이라도 차지한 칸(뒤 판은 접어 맞댄 자리)
  overlapCalc() {
    const A = F.r12a, B = F.r12b, W = A.w;
    let inter = 0, uni = 0;
    for (let k = 0; k < A.mat.length; k++) { const i = k % W, j = (k / W) | 0; const a = !!A.mat[k], b = !!B.mat[j * W + (W - 1 - i)]; if (a && b) inter++; if (a || b) uni++; }
    this.ov = uni ? (inter / uni) * 100 : null;
    setLive('overlap', this.ov === null ? '—' : this.ov.toFixed(0) + '%');
  },
  dropFront() {
    const o = takeGrain(S.sel);
    if (!o) return false;
    const rec = [];
    const rnd = () => { const v = this.rngA(); rec.push(v); return v; };
    const k = settleDrop(F.r12a, this.col, rnd, false);
    if (k < 0) { removeDrop(o, 'spill'); return true; }
    F.r12a.put(k % F.r12a.w, (k / F.r12a.w) | 0, S.sel, o, 2);
    this.seq.push({ col: this.col, c: S.sel, rec });
    this.press.push(this.seq.length - 1);
    return true;
  },
  // 뒤 판: 같은 자리(접으면 겹치는 열), 같은 수, 같은 차례. 씨앗만 다르다.
  dropBack(e) {
    const W = F.r12b.w;
    let q = 0;
    const rnd = this.sameSeed ? () => (q < e.rec.length ? e.rec[q++] : 0.5) : this.rngB;
    const k = settleDrop(F.r12b, W - 1 - e.col, rnd, this.sameSeed);
    if (k >= 0) F.r12b.put(k % W, (k / W) | 0, e.c, 0, 2);
  },
  same() {
    this.sameSeed = true;
    F.r12b.wipe();
    for (const e of this.seq) this.dropBack(e);
    this.queue.length = 0;
    this.overlapCalc();
    hit('r12:same', 5);
  },
  step(dt) {
    if (this.hold) { this.acc += dt * 20; while (this.acc >= 1) { this.acc--; if (!this.dropFront()) { this.acc = 0; break; } } this.overlapCalc(); }
    if (this.queue.length) { this.qacc += dt * 20; while (this.qacc >= 1 && this.queue.length) { this.qacc--; this.dropBack(this.seq[this.queue.shift()]); } this.overlapCalc(); }
  },
  busy() { return this.hold || this.queue.length > 0; },
  release() { if (!this.hold) return; this.hold = false; this.queue.push(...this.press); this.press = []; },
  foldF(p) {
    if (p >= 0.4 && p < 0.5) return smooth((p - 0.4) / 0.1);
    if (p >= 0.5 && p < 0.85) return 1;
    if (p >= 0.85 && p < 0.97) return 1 - smooth((p - 0.85) / 0.12);
    return 0;
  },
  // 오른쪽 반 화면이 한 장의 종이처럼 가운데 먹선을 축으로 넘어온다
  fold(ctx, cam, base, p) {
    const A = F.r12a, B = F.r12b, f = this.foldF(p);
    if (f <= 0) { drawFloor(ctx, cam, base, B); return 0; }
    const Xc = w2s(cam, ...doorUV('N', 0, 0.39))[0];
    const cs = Math.cos(Math.PI * f);
    const cellPx = B.cw * cam.s;
    applyScreen(ctx, base);
    ctx.save();
    ctx.translate(Xc, 0); ctx.scale(Math.abs(cs) < 1e-3 ? 1e-3 : cs, 1); ctx.translate(-Xc, 0);
    ctx.fillStyle = f < 0.5 ? 'rgba(242,237,227,0.94)' : 'rgba(242,237,227,0.5)';
    ctx.fillRect(Xc, -2, E.vw - Xc + 4, E.vh + 4);
    if (f < 1) { ctx.fillStyle = inkA(0.06 + 0.1 * Math.sin(Math.PI * f)); ctx.fillRect(Xc, -2, 3, E.vh + 4); }
    if (f < 1 || cellPx < 14) {
      const M = floorMat(cam, B);
      ctx.transform(M[0], M[1], M[2], M[3], M[4], M[5]);
      B.flush();
      ctx.imageSmoothingEnabled = cellPx < 2.2;
      ctx.drawImage(B.cv, 0, 0);
    }
    ctx.restore();
    if (f >= 1 && cellPx >= 14) {
      // 접힌 뒤 단4: 뒤 판의 알을 맞댄 자리에 다각형으로
      applyScreen(ctx, base);
      const W = B.w;
      for (let k = 0; k < B.mat.length; k++) {
        if (B.mat[k] !== 2) continue;
        const i = k % W, j = (k / W) | 0;
        const [X, Y] = w2s(cam, ...A.cellWorld(W - 1 - i, j));
        if (X < -cellPx || Y < -cellPx || X > E.vw + cellPx || Y > E.vh + cellPx) continue;
        drawGrain(ctx, X, Y, cellPx * 1.08, B.col[k], (hash2(i, j, B.seed) * 4096) | 0, 0.9);
      }
    }
    return f;
  },
  // 접힌 뒤 어긋난 칸에만 먹 점
  marks(ctx, cam, base) {
    const A = F.r12a, B = F.r12b, W = A.w;
    applyCam(ctx, cam, base);
    for (let k = 0; k < A.mat.length; k++) {
      const i = k % W, j = (k / W) | 0;
      if (!!A.mat[k] !== !!B.mat[j * W + (W - 1 - i)]) { const [x, y] = A.cellWorld(i, j); dot(ctx, x, y, Math.max(wpx(cam, 1.2), A.cw * 0.14), 1); }
    }
  },
  centerLine(ctx, cam, base) {
    applyCam(ctx, cam, base);
    const a = doorUV('N', 0, 0.28), b = doorUV('N', 0, 0.5);
    ln(ctx, a[0], a[1], b[0], b[1], wpx(cam, 1.3), 1);
  },
  mid(ctx, cam, base, p) {
    applyCam(ctx, cam, base);
    wedgeAt(ctx, cam, 2, 'N', clamp(p / 0.1));
    drawFloor(ctx, cam, base, F.r12a);
    const f = this.fold(ctx, cam, base, p);
    this.centerLine(ctx, cam, base);
    if (f >= 1) this.marks(ctx, cam, base);
    if (cam.s * F.r12a.cw > 0.2 * E.short && f >= 1) {
      const m = this.misCell();
      if (m) { const [X, Y] = w2s(cam, ...m); const s = F.r12a.cw * cam.s; applyScreen(ctx, base); drawGrain(ctx, X - s * 0.27, Y, s * 0.5, S.sel, 1301); drawGrain(ctx, X + s * 0.27, Y, s * 0.5, (S.sel + 2) % 5, 1302); }
    }
    this.clock(ctx, base, p);
    bigNum(ctx, base, 'r12', 0.45, p, '107', '토큰 / 초', 's', { hold: 0.12, span: 0.06 });
  },
  clockGeom() { return E.mobile ? { y: E.vh * 0.66, x0: E.vw * 0.06, x1: E.vw * 0.62 } : { y: E.vh - 64, x0: E.vw * 0.08, x1: E.vw * 0.6 }; },
  // 시간 자: 0초부터. 칸 15 지연 동안 한 알도 없고, 이어 1초 동안 칸 14만큼의 알
  clock(ctx, base, p) {
    if (p < 0.22 || p > 0.5) return;
    const { y, x0, x1 } = this.clockGeom();
    const ts = clamp((p - 0.25) / 0.2) * 13.97;
    applyScreen(ctx, base);
    ctx.fillStyle = PLASTER_CSS; ctx.fillRect(x0 - 8, y - 20, x1 - x0 + (E.mobile ? 110 : 140), 40);
    ln(ctx, x0, y, x1, y, 1.2, 1);
    for (let s = 0; s <= 14; s++) { const x = lerp(x0, x1, s / 14); ln(ctx, x, y - (s % 5 ? 4 : 8), x, y + (s % 5 ? 4 : 8), 1, s % 5 ? 0.6 : 1); }
    const xl = lerp(x0, x1, 12.97 / 14);
    ln(ctx, xl, y - 12, xl, y + 12, 1.6, 1);
    const xm = lerp(x0, x1, ts / 14);
    ctx.beginPath(); ctx.moveTo(xm, y - 4); ctx.lineTo(xm - 5, y - 12); ctx.lineTo(xm + 5, y - 12); ctx.closePath(); ctx.fillStyle = inkA(1); ctx.fill();
    const n = Math.round(107 * clamp(ts - 12.97));
    const pw = E.mobile ? 34 : 44, px = x1 + 14 + pw, py = y + 4;
    ctx.beginPath(); ctx.ellipse(px, py, pw, 10, 0, 0, TAU); ctx.lineWidth = 1; ctx.strokeStyle = inkA(1); ctx.stroke();
    for (let k = 0; k < n; k++) { const a = hash2(k, 1, 12) * TAU, r = Math.sqrt(hash2(k, 2, 12)); drawGrain(ctx, px + Math.cos(a) * r * (pw - 6), py - 2 + Math.sin(a) * r * 6 - (k / 107) * 6, 4, 5, k); }
  },
  res(ctx, cam, base, when, sand) {
    if (sand) drawFloor(ctx, cam, base, F.r12a);
    if (when !== 'past') return;
    applyCam(ctx, cam, base);
    wedgeAt(ctx, cam, 2, 'N', 1);
    this.centerLine(ctx, cam, base);
    if (sand) drawFloor(ctx, cam, base, F.r12b);
  },
  near(ctx, cam, base) {
    if (!this.queue.length) return;
    const e = this.seq[this.queue[0]];
    const [x, y] = F.r12b.cellWorld(F.r12b.w - 1 - e.col, -1);
    toolAt(ctx, cam, base, x, y, scrAng(cam, 270 * DEG) - Math.PI / 2, 0.06, (c, s) => toolFunnel(c, s), 1);
  },
  colAt(X, Y) {
    const cam = camAt(KEY.r12, PL[KEY.r12].p ?? 0);
    const [i, j] = F.r12a.worldToCell(...s2w(cam, X, Y));
    if (i < 0 || i >= F.r12a.w || j < -6 || j > F.r12a.h + 4) return -1;
    return i;
  },
  input: {
    down(e) { const R = RIT.r12, c = R.colAt(e.clientX, e.clientY); if (c >= 0) { R.col = c; R.hold = true; R.acc = 1; R.press = []; } },
    move(e) { const R = RIT.r12; if (R.hold) { const c = R.colAt(e.clientX, e.clientY); if (c >= 0) R.col = c; } },
    up() { RIT.r12.release(); },
    key(e, down) {
      const R = RIT.r12;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { if (down) R.col = clamp(R.col + (e.key === 'ArrowLeft' ? -1 : 1), 0, F.r12a.w - 1); e.preventDefault(); return true; }
      if (e.key === ' ') { if (down && !R.hold) { R.hold = true; R.acc = 1; R.press = []; } else if (!down) R.release(); e.preventDefault(); return true; }
      return false;
    },
  },
  labels(p, cam) {
    const show = cam.s > E.s1 * 1.5 && cam.s < E.s1 * 12;
    if (show) {
      const a = w2s(cam, ...doorUV('N', -0.075, 0.27)), b = w2s(cam, ...doorUV('N', 0.075, 0.27));
      lblAt('front', a[0], a[1], 0.5, 1); lblAt('back', b[0], b[1], 0.5, 1);
    }
    const btn = w2s(cam, ...doorUV('N', 0.24, 0.39));
    const bx = clamp(btn[0], 60, E.vw - 60);
    hotAt('same', bx, btn[1], show);
    if (show) lblAt('samebtn', bx, btn[1], 0.5, 0.5);
    if (p >= 0.22 && p <= 0.5) { const { y, x0 } = this.clockGeom(); lblAt('clock', x0, y + 16, 0, 0); }
    const keys = [];
    if (p >= 0.4) keys.push('speed', 'ttft');
    keys.push('overlap');
    if (p < 0.98) keys.push('how');
    lblStack(keys);
  },
  hot(k) { if (k === 'same') this.same(); },
  aria(p) { return `안 테 북문의 두 판. 앞 판 ${fmt(F.r12a ? F.r12a.count : 0)}알, 뒤 판 ${fmt(F.r12b ? F.r12b.count : 0)}알. 겹침 ${this.ov == null ? '—' : this.ov.toFixed(0) + '%'}. ${this.foldF(p) >= 1 ? '뒤 판을 접어 앞 판에 맞댔다.' : ''}`; },
};
