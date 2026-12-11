// ── S-06 구리 접촉: 빼는 일의 값 ─────────────────────────────────────
// 월드: 백조목을 아래에서 올려다본 관(가운데 T0, 바깥 고리 반지름 RT). 목을 따라 s(0-4)가 멀어질수록 고리가 원근으로 줄고,
// s 1.8부터 굽어 라인 암 쪽으로 돈다. 벽은 고리 띠마다 깊이 그라데이션(방사)에 빛(원뿔)을 겹쳐 칠하고, 얼룩은 띠마다 묶은
// 타원 점으로 앉힌다(먼 띠부터 그려 가까운 벽이 덮는다). 끝(p 0.76-1)은 거리1: 왼쪽 아래에 밖에서 본 증류기, 목을 확대한
// 둥근 창(이 관), 그 아래 벽 단면(홈 둘, 덧칠 띠, 두께 눈금).
(function () {
  const T0 = { x: 0, y: -0.15 }, RT = 0.24, S1 = 4;
  const M = { x: 0.13, y: -0.25, w: 0.0095 };                         // 접사 자리(256×256 구리 결 격자)
  const v8 = isFilled(8) ? CELL(8).v.usd : null, c10 = isFilled(10) ? CELL(10).v : null, c26 = isFilled(26) ? CELL(26).v : null;
  const SN = ['되풀이된 말', '첫 문단의 주장', '고유 명사와 숫자', '단서와 예외', '글쓴이의 어조'];
  const SCOL = [() => BRASS, () => PAL.paper, () => mix('cu', 'paper', 0.5), () => mix('paper', 'cu', 0.2), () => PAL.cu];
  const pick = () => E.share.strand >= 0 ? E.share.strand : 4;
  // 관의 모양: 반지름 R(s), 원근 z(s), 굽음
  const Rr = (s) => 1 - 0.1 * s, zz = (s) => 1 + s, bend = (s) => Math.max(0, s - 1.8) ** 2;
  const ring = (s) => { const z = zz(s), b = bend(s); return { x: T0.x + RT * 0.55 * b / z, y: T0.y - RT * 0.25 * b / z, r: RT * Rr(s) / z }; };
  const at = (s, ph, f = 1) => { const q = ring(s); return [q.x + Math.cos(ph) * q.r * f, q.y + Math.sin(ph) * q.r * f]; };
  // 덮임률 θ(s) = 1 − exp(−k(s) × c(s) × D), D = p × Dmax. c(s)는 목을 따라 지수로 줄고, k(s)는 굽은 자리에서 크다(설명용)
  const cS = (s) => Math.exp(-s / 3), kS = (s) => 1 + 5 * Math.exp(-(((s - 3) / 0.6) ** 2));
  const theta = (s, p) => 1 - Math.exp(-kS(s) * cS(s) * 1.6 * p);
  // 먹빛 실(황) 다섯: 나선으로 목을 오른다. 실이 지나는 줄이 얼룩의 씨앗
  const TH = [0, 1.3, 2.5, 3.8, 5.0];
  const angD = (a, b) => { const d = Math.abs(((a - b) % TAU + TAU) % TAU); return Math.min(d, TAU - d); };
  const CU = RGB.cu, STL = RGB.soot.map((v, i) => Math.round(v + (RGB.paper[i] - v) * 0.62)), SUL = RGB.ink.map((v, i) => Math.round(v + (RGB.soot[i] - v) * 0.5));

  // 빛: 원뿔 그라데이션 48칸(위 왼쪽 큰 반사, 오른쪽 아래 둘째 반사, 반대편 그늘)
  const NL = 48, LIGHT = [];
  for (let k = 0; k <= NL; k++) { const ph = k / NL * TAU; LIGHT.push(Math.exp(-((angD(ph, 4.0) / 0.26) ** 2)) + 0.5 * Math.exp(-((angD(ph, 0.9) / 0.2) ** 2)) + 0.25 * Math.exp(-((angD(ph, 5.25) / 0.1) ** 2)) - 0.6 * Math.exp(-((angD(ph, 2.45) / 0.85) ** 2))); }
  function lightFill(c, cx, cy, aH, aS, warm) {
    if (!c.createConicGradient) return null;
    const cg = c.createConicGradient(0, cx, cy);
    for (let k = 0; k <= NL; k++) { const v = LIGHT[k]; cg.addColorStop(k / NL, v >= 0 ? rgba('paper', +(v * aH * (warm ? 1 : 0.85)).toFixed(3)) : rgba('soot', +(-v * aS).toFixed(3))); }
    return cg;
  }

  let GRID = null;
  function grid() {
    const NI = Math.round(26 + 18 * E.q);
    if (GRID && GRID.NI === NI) return GRID;
    const s = []; for (let i = 0; i <= NI; i++) s.push(S1 * Math.pow(i / NI, 1.35));
    // 얼룩 점: 55%는 실이 지나는 줄 위(문턱 낮음), 나머지는 고르게(문턱 높음)
    const R = rng(66), NS = Math.round(500 + 900 * E.q), spots = Array.from({ length: NI }, () => []);
    for (let k = 0; k < NS; k++) {
      let sv, ph, thr;
      if (k < NS * 0.55) { sv = Math.pow(R(), 1.2) * 3.7; ph = TH[k % TH.length] + 1.6 * sv + 0.2 + (R() - 0.5) * 0.35; thr = 0.02 + R() * 0.4; }
      else { sv = R() * 3.8; ph = R() * TAU; thr = 0.25 + R() * 0.7; }
      let i = 0; while (i < NI - 1 && s[i + 1] < sv) i++;
      const sub = []; for (let j = 0; j < 3; j++) sub.push([(R() - 0.5) * 1.8, (R() - 0.5) * 1.8, 0.45 + R() * 0.55]);
      spots[i].push({ s: sv, ph, w: 0.012 + R() * 0.036, h: 0.02 + R() * 0.06, thr, sub });
    }
    const gl = []; for (let k = 0; k < 26; k++) gl.push({ s: 0.04 + Math.pow(R(), 1.6) * 1.7, ph: (R() < 0.65 ? 4.0 : 0.9) + (R() - 0.5) * 0.42, z: 0.5 + R() });
    return (GRID = { NI, s, spots, gl });
  }
  // 띠 하나의 얼룩: 점마다 타원 셋의 무리. 변색 테(보랏빛 갈색) → 청흑 결정 → 푸른 속
  const TMP = [];
  function spots(g, list, p) {
    const c = g.c; let n = 0;
    for (const o of list) {
      const cov = theta(o.s, p); if (cov <= o.thr) continue;
      const gr = smr(o.thr, o.thr + 0.22, cov), k = 0.35 + 0.65 * gr + 1.1 * Math.max(0, cov - 0.55);
      const q = ring(o.s), x = q.x + Math.cos(o.ph) * q.r, y = q.y + Math.sin(o.ph) * q.r;
      const rT = q.r * o.w * k, rR = RT * 1.1 / ((1 + o.s) ** 2) * o.h * k, m = Math.max(rT, rR) * 1.5;
      if (x + m < g.x0 || x - m > g.x1 || y + m < g.y0 || y - m > g.y1) continue;
      TMP[n++] = [x, y, rR, rT, o.ph, o.sub];
    }
    if (!n) return;
    const pass = (f, col, one) => {
      c.beginPath();
      for (let k = 0; k < n; k++) {
        const [x, y, rR, rT, ph, sub] = TMP[k], co = Math.cos(ph), si = Math.sin(ph);
        for (let j = 0; j < (one ? 1 : 3); j++) {
          const [du, dv, z] = sub[j], a = rR * z * f, b = rT * z * f, cx = x + co * du * rR - si * dv * rT, cy = y + si * du * rR + co * dv * rT;
          c.moveTo(cx + co * a, cy + si * a); c.ellipse(cx, cy, a, b, ph, 0, TAU);
        }
      }
      c.fillStyle = col; c.fill();
    };
    pass(1.45, mix('cu', 'ink', 0.6, 0.22)); pass(1, `rgb(${SUL})`); pass(0.55, rgba('paper', 0.16), true);
  }
  // 관 안쪽 벽: 먼 띠부터. 얼룩은 세 띠 늦게 얹어 가까운 벽이 덮되 띠 경계에서 잘리지 않게 한다
  function tunnel(g, p, steel) {
    const c = g.c, G = grid(), { NI, s } = G, base = steel ? STL : CU;
    const qe = ring(S1); circ(g, qe.x, qe.y, qe.r * 1.05, PAL.soot);
    const col = [], dkA = [];
    for (let i = 0; i <= NI; i++) {
      const L = 0.26 + 0.74 * Math.exp(-s[i] / 2.2), dk = steel ? 0 : 0.78 * Math.pow(theta(s[i], p), 1.4);
      dkA.push(dk); col.push(`rgb(${(base[0] * L * (1 - dk) + SUL[0] * dk) | 0},${(base[1] * L * (1 - dk) + SUL[1] * dk) | 0},${(base[2] * L * (1 - dk) + SUL[2] * dk) | 0})`);
    }
    const vis = new Uint8Array(NI), cxv = (g.x0 + g.x1) / 2, cyv = (g.y0 + g.y1) / 2, hv = Math.hypot(g.x1 - g.x0, g.y1 - g.y0) / 2;
    for (let i = NI - 1; i >= 0; i--) {
      const a = ring(s[i]), b = ring(s[i + 1]);
      if (Math.hypot(cxv - b.x, cyv - b.y) + hv >= b.r && inView(g, a.x - a.r, a.y - a.r, a.x + a.r, a.y + a.r)) {
        vis[i] = 1;
        c.beginPath(); c.arc(a.x, a.y, a.r, 0, TAU); c.moveTo(b.x + b.r, b.y); c.arc(b.x, b.y, b.r, 0, TAU, true);
        const rg = c.createRadialGradient(b.x, b.y, b.r, a.x, a.y, a.r); rg.addColorStop(0, col[i + 1]); rg.addColorStop(1, col[i]);
        c.fillStyle = rg; c.fill();
        const lit = Math.exp(-(s[i] + s[i + 1]) / 5.2), dk = (dkA[i] + dkA[i + 1]) / 2;
        const lf = lightFill(c, (a.x + b.x) / 2, (a.y + b.y) / 2, (steel ? 0.4 : 0.55) * (0.3 + 0.7 * lit) * (1 - 0.55 * dk), 0.55 * (0.5 + 0.5 * lit), !steel);
        if (lf) { c.fillStyle = lf; c.fill(); }
      }
      if (!steel && i + 3 < NI && vis[i + 3]) spots(g, G.spots[i + 3], p);
    }
    if (!steel) for (let i = Math.min(2, NI - 1); i >= 0; i--) if (vis[i]) spots(g, G.spots[i], p);
    // 반짝임: 얼룩이 앉을수록 꺼진다
    c.save(); c.lineCap = 'round';
    for (const o of G.gl) {
      const a = steel ? 0.7 : clamp(1 - 1.7 * theta(o.s, p)); if (a <= 0.02) continue;
      const [x, y] = at(o.s, o.ph, 0.99), r = RT / zz(o.s) * 0.022 * o.z;
      if (x + r < g.x0 || x - r > g.x1 || y + r < g.y0 || y - r > g.y1) continue;
      c.globalAlpha = a * 0.8; c.strokeStyle = rgba('paper', 0.85); c.lineWidth = r * 0.1;
      c.beginPath(); c.moveTo(x - r, y); c.lineTo(x + r, y); c.moveTo(x, y - r * 0.7); c.lineTo(x, y + r * 0.7); c.stroke();
      circ(g, x, y, r * 0.12, rgba('paper', 0.9));
    }
    c.restore();
    // 구리 두께 눈금(벽 한쪽의 놋쇠 띠)
    c.fillStyle = mix('brass', 'soot', 0.25);
    c.beginPath(); for (let k = 0; k <= 24; k++) { const [x, y] = at(0.04 + 2.1 * k / 24, 0.3); k ? c.lineTo(x, y) : c.moveTo(x, y); } for (let k = 24; k >= 0; k--) { const [x, y] = at(0.04 + 2.1 * k / 24, 0.42); c.lineTo(x, y); } c.closePath(); c.fill();
    c.strokeStyle = PAL.ink; c.lineWidth = g.px * 1.2; c.beginPath(); for (let k = 0; k <= 21; k++) { const ss = 0.04 + 0.1 * k, [xa, ya] = at(ss, 0.3), [xb, yb] = at(ss, k % 5 ? 0.34 : 0.4); c.moveTo(xa, ya); c.lineTo(xb, yb); } c.stroke();
  }
  // 먹빛 실: 구리에 붙잡혀 p와 함께 엷어진다(스테인리스면 그대로 넘어간다)
  function threads(g, p, steel) {
    const c = g.c, a = steel ? 0.85 : Math.exp(-4.2 * p);
    c.save(); c.lineCap = 'round';
    if (a > 0.02) for (let k = 0; k < TH.length; k++) {
      for (const [wm, al] of [[3.2, 0.18], [1, 1]]) {
        c.strokeStyle = mix('ink', 'soot', 0.3, a * al);
        let prev = at(0.05, TH[k] + 1.6 * 0.05 + 0.9 * p, 0.86);
        for (let j = 1; j <= 90; j++) { const s = 0.05 + (S1 - 0.35) * j / 90, q = at(s, TH[k] + 1.6 * s + 0.9 * p, 0.86 + 0.05 * Math.sin(s * 5 + k)); c.lineWidth = RT / zz(s) * 0.0045 * wm; c.beginPath(); c.moveTo(prev[0], prev[1]); c.lineTo(q[0], q[1]); c.stroke(); prev = q; }
      }
    }
    // 구리면 S-05에서 고른 가닥(없으면 글쓴이의 어조)도 조금 함께 붙잡힌다
    if (!steel) {
      const i = pick(), ca = 0.85 * (1 - 0.45 * smr(0.15, 0.75, p)), ph0 = 2.0;
      c.strokeStyle = SCOL[i](); c.globalAlpha = ca;
      let prev = at(0.05, ph0, 0.84);
      for (let j = 1; j <= 90; j++) { const s = 0.05 + (S1 - 0.35) * j / 90, q = at(s, ph0 + 1.4 * s + 0.7 * p, 0.84); c.lineWidth = RT / zz(s) * 0.0035; c.beginPath(); c.moveTo(prev[0], prev[1]); c.lineTo(q[0], q[1]); c.stroke(); prev = q; }
      c.globalAlpha = 1;
      const sp = smr(0.15, 0.6, p);
      if (sp > 0) for (let j = 2; j < 40; j += 3) { const s = 0.05 + 2.6 * j / 40, [x, y] = at(s, ph0 + 1.4 * s + 0.2, 0.995); circ(g, x, y, RT / zz(s) * 0.012 * sp, mix(i === 0 ? 'brass' : 'cu', 'paper', 0.25, 0.5)); }
    }
    c.restore();
  }

  // 접사: 256×256 구리 결 격자 위 황화구리 결정의 문턱 성장(씨앗 여섯, 결 경계에서 빠름, 8방향)
  let XG = null;
  function xgrid() {
    const N = 256, R = rng(606), seeds = [];
    for (let i = 0; i < 72; i++) seeds.push([R() * N, R() * N, 0.8 + R() * 0.4]);
    const bright = new Float32Array(N * N), bnd = new Uint8Array(N * N), tw = new Uint8Array(N * N);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      let b = 1e9, b2 = 1e9, bi = 0;
      for (let k = 0; k < seeds.length; k++) { const dx = x - seeds[k][0], dy = y - seeds[k][1], d = dx * dx + dy * dy; if (d < b) { b2 = b; b = d; bi = k; } else if (d < b2) b2 = d; }
      const i = y * N + x; bright[i] = seeds[bi][2] * (0.96 + 0.04 * Math.sin((x * Math.cos(bi * 1.7) + y * Math.sin(bi * 1.7)) * 0.21));
      bnd[i] = Math.sqrt(b2) - Math.sqrt(b) < 1.3 ? 1 : 0;
      tw[i] = Math.sin((x * Math.cos(bi) + y * Math.sin(bi)) * 0.9) > 0.92 ? 1 : 0;   // 풀림 쌍정 줄
    }
    const T = new Float64Array(N * N).fill(Infinity), W = new Float32Array(N * N);
    for (let i = 0; i < N * N; i++) W[i] = (0.5 + R()) * (bnd[i] ? 0.4 : 1);
    const H = [], push = (v, i) => { H.push([v, i]); let k = H.length - 1; while (k > 0) { const pa = (k - 1) >> 1; if (H[pa][0] <= H[k][0]) break; [H[pa], H[k]] = [H[k], H[pa]]; k = pa; } };
    const pop = () => { const top = H[0], last = H.pop(); if (H.length) { H[0] = last; let k = 0; for (;;) { const l = 2 * k + 1, r = l + 1; let m = k; if (l < H.length && H[l][0] < H[m][0]) m = l; if (r < H.length && H[r][0] < H[m][0]) m = r; if (m === k) break; [H[m], H[k]] = [H[k], H[m]]; k = m; } } return top; };
    for (const [sx, sy, t0] of [[120, 118, 0], [60, 70, 6], [190, 60, 14], [205, 190, 9], [70, 200, 18], [150, 230, 24]]) { const i = (sy | 0) * N + (sx | 0); T[i] = t0; push(t0, i); }
    const NB = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];
    while (H.length) { const [v, i] = pop(); if (v > T[i]) continue; const x = i % N, y = (i / N) | 0; for (const [dx, dy, dd] of NB) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= N || ny >= N) continue; const j = ny * N + nx, nv = v + W[j] * dd; if (nv < T[j]) { T[j] = nv; push(nv, j); } } }
    let mx = 0; for (let i = 0; i < N * N; i++) if (T[i] > mx) mx = T[i];
    for (let i = 0; i < N * N; i++) T[i] /= mx;
    // 결정의 돋을새김(자란 시각의 기울기)
    const EM = new Float32Array(N * N).fill(0.5);
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) EM[y * N + x] = clamp(0.5 + 9 * (T[(y + 1) * N + x + 1] - T[(y - 1) * N + x - 1]));
    const cv = document.createElement('canvas'); cv.width = cv.height = N; const ctx = cv.getContext('2d');
    return { N, bright, bnd, tw, T, EM, cv, ctx, img: ctx.createImageData(N, N), lastT: -1, steel: null };
  }
  function macro(g, p, steel) {
    const vis = smr(28, 70, g.s); if (vis <= 0.01) return;
    if (!inView(g, M.x - M.w / 2, M.y - M.w / 2, M.x + M.w / 2, M.y + M.w / 2)) return;
    const X = XG || (XG = xgrid()), N = X.N, T = smr(0.36, 0.62, p) * 0.98, d = X.img.data;
    if (Math.abs(X.lastT - T) > 1e-4 || X.steel !== steel) {
      const B = steel ? STL : CU;
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const i = y * N + x, br = X.bright[i] * (X.bnd[i] ? 0.78 : 1) * (X.tw[i] ? 1.08 : 1);
        let r = B[0] * br, gg = B[1] * br, b = B[2] * br;
        const t = X.T[i];
        if (!steel && t <= T) {
          const age = T - t, band = 0.5 + 0.5 * Math.cos(t * 150), e = X.EM[i] - 0.5;
          if (age < 0.008) { r = RGB.brass[0]; gg = RGB.brass[1]; b = RGB.brass[2]; }
          else { const q = 6 + 46 * e + 8 * band + (e > 0.22 ? 18 : 0); r = SUL[0] + q; gg = SUL[1] + q * 0.96; b = SUL[2] + q * 0.88; }
        } else if (!steel && t <= T + 0.03) { const m = 0.5 * (1 - (t - T) / 0.03); r += (RGB.ink[0] - r) * m; gg += (RGB.ink[1] - gg) * m; b += (RGB.ink[2] - b) * m; }   // 결정 둘레의 먹빛 변색
        const e4 = Math.min(x, y, N - 1 - x, N - 1 - y) / 26, k4 = i * 4;
        d[k4] = r; d[k4 + 1] = gg; d[k4 + 2] = b; d[k4 + 3] = 255 * Math.min(1, e4);
      }
      X.ctx.putImageData(X.img, 0, 0); X.lastT = T; X.steel = steel;
    }
    const c = g.c; c.save(); c.globalAlpha = vis; c.imageSmoothingEnabled = true; c.drawImage(X.cv, M.x - M.w / 2, M.y - M.w / 2, M.w, M.w); c.restore();
  }

  // 끝 배치: 가로 화면과 세로 화면. 둥근 창(관)은 p 0.76-0.86에 0.625배로 줄며 자리를 옮긴다
  // 세로 화면은 거대한 숫자 아래(화면 높이의 17%)에서 둥근 창이 시작하고, 그 아래로 단면과 수치가 쌓인다
  const lay = () => {
    if (E.H > E.W) {
      const my = -E.H / (2 * E.W) + (0.17 * E.H + 0.15 * E.W) / E.W, y0 = my + 0.28;
      return { P: 1, st: { cx: -0.47, by: y0 + SH, w: 0.2, neck: 0.11 }, med: { x: -0.08, y: my }, x0: -0.24, y0, U: 0.06 };
    }
    return { P: 0, st: { cx: -0.6, by: 0.42, w: 0.26, neck: 0.13 }, med: { x: -0.12, y: -0.3 }, x0: -0.36, y0: 0.06, U: 0.045 };
  };
  const SH = 0.18;                                                    // 단면 높이
  const GA = { d: 0.12, h: 0.034 }, GB = { d: 0.158, h: 0.024 };      // 홈 A(8번, 처음 닿은 증기), 홈 B(10번, 다시 맡은 증기)
  const PB = [{ d: 0.095, h: 0.015, n: 'w5', m: 'w5min' }, { d: 0.078, h: 0.015, n: 'w60', m: 'w60min' }]; // 첫 홈 위 덧칠 띠(26번)
  function medT(g, p) {
    const L = lay(), e = smr(0.76, 0.86, p), m = 1 - 0.375 * e, C = { x: lerp(T0.x, L.med.x, e), y: lerp(T0.y, L.med.y, e) };
    if (e <= 0) return { e, m, C, g };
    const gg = Object.create(g);
    gg.x0 = (g.x0 - C.x) / m + T0.x; gg.x1 = (g.x1 - C.x) / m + T0.x; gg.y0 = (g.y0 - C.y) / m + T0.y; gg.y1 = (g.y1 - C.y) / m + T0.y;
    gg.px = g.px / m; gg.k = g.k * m; gg.s = g.s * m;
    return { e, m, C, g: gg };
  }
  const into = (c, t) => { if (t.e > 0) { c.translate(t.C.x, t.C.y); c.scale(t.m, t.m); c.translate(-T0.x, -T0.y); } };

  // 벽 단면: 처음 닿은 증기의 홈(8번), 다시 맡은 증기의 홈(10번), 첫 홈 위 덧칠 띠(26번)
  function slab(g, p) {
    const on = smr(0.78, 0.86, p); if (on <= 0) return;
    const c = g.c, L = lay(), U = L.U, x0 = L.x0, x1 = x0 + 10 * U, y0 = L.y0, y1 = y0 + SH, fs = Math.max(0.014, 11 * g.px);
    c.save(); c.globalAlpha = on;
    if (E.share.steel) { const sg = c.createLinearGradient(x0, 0, x1, 0); sg.addColorStop(0, mix('soot', 'paper', 0.42)); sg.addColorStop(0.45, mix('soot', 'paper', 0.78)); sg.addColorStop(1, mix('soot', 'paper', 0.34)); c.fillStyle = sg; } else c.fillStyle = cuGrad(g, x0, x1, 0.1);
    c.fillRect(x0, y0, x1 - x0, y1 - y0);
    c.save(); c.beginPath(); c.rect(x0, y0, x1 - x0, y1 - y0); c.clip(); c.strokeStyle = rgba('soot', 0.25); lw(g, 1); c.beginPath(); for (let k = -10; k < 70; k++) { c.moveTo(x0 + k * 0.012, y0); c.lineTo(x0 + k * 0.012 - (y1 - y0), y1); } c.stroke(); c.restore();
    rect(g, x0, y0, 0.007, y1 - y0, mix('ink', 'soot', 0.4));                        // 안쪽 면(증기가 닿는 쪽)에 앉은 얼룩
    srect(g, x0, y0, x1 - x0, y1 - y0, mix('cu', 'paper', 0.35), 1.2);
    // 두께 눈금(0에서 시작, 한 칸 = 1 USD / 100만 토큰)
    line(g, x0, y0 - 0.002, x1, y0 - 0.002, PAL.paper, 1.2);
    c.strokeStyle = PAL.paper; lw(g, 1.2); c.beginPath(); for (let i = 0; i <= 10; i++) { const x = x0 + i * U; c.moveTo(x, y0 - 0.002); c.lineTo(x, y0 - (i % 5 ? 0.012 : 0.022)); } c.stroke();
    for (const i of [0, 5, 10]) wtext(g, String(i), x0 + i * U, y0 - 0.03, fs * 1.2, F.mono, PAL.paper, 'center');
    const cut = smr(0.8, 0.9, p) + Math.max(0, g.th('groove') - 1);
    const tag = (t, x, y) => wtext(g, t, x, y + fs * 0.36, fs, F.mono, PAL.paper, 'left');
    const groove = (yc, h, dep, t) => {
      if (dep <= 0) return;
      const e = x0 + Math.max(0, dep - h / 2);
      c.fillStyle = mix('soot', 'ink', 0.3); c.beginPath(); c.moveTo(x0, yc - h / 2); c.lineTo(e, yc - h / 2); c.arc(e, yc, h / 2, -Math.PI / 2, Math.PI / 2); c.lineTo(x0, yc + h / 2); c.closePath(); c.fill();
      line(g, x0, yc - h / 2, e, yc - h / 2, mix('cu', 'paper', 0.5), 1.2);
      tag(t, x0 + dep + 0.008, yc);
    };
    if (v8 != null) groove(y0 + GA.d, GA.h, v8 * U * cut, '8번');
    else { c.setLineDash([pw(g, 5), pw(g, 4)]); srect(g, x0, y0 + GA.d - GA.h / 2, 4 * U, GA.h, PAL.paper, 1.2); c.setLineDash([]); wtext(g, '—', x0 + 2 * U, y0 + GA.d + 0.009, 0.026, F.mono, PAL.paper, 'center'); }
    if (c10) groove(y0 + GB.d, GB.h, Math.max(c10.cacheRead * U * cut, cut > 0 ? 2 * g.px : 0), '10번');
    // 덧칠 띠: 길이 = 보관료(USD), 띠 위 눈금 수 = 유지 시간(분)
    const pb = smr(0.86, 0.93, p);
    if (c26 && pb > 0) {
      for (const b of PB) {
        const len = c26[b.n] * U * pb, n = c26[b.m], y = y0 + b.d;
        rect(g, x0, y - b.h / 2, len, b.h, mix('brass', 'paper', b.n === 'w5' ? 0.1 : 0.4, 0.94));
        c.strokeStyle = PAL.ink; lw(g, 0.8); c.beginPath(); for (let k = 1; k <= n; k++) { const x = x0 + c26[b.n] * U * k / n; if (x > x0 + len) break; c.moveTo(x, y - b.h / 2); c.lineTo(x, y + (k % 5 ? 0 : b.h / 2)); } c.stroke();
      }
      if (pb > 0.95) tag('26번', x0 + c26.w60 * U + 0.008, y0 + (PB[0].d + PB[1].d) / 2);
    }
    c.restore();
  }
  // 밖에서 본 증류기와 확대 줄(목 → 둥근 창)
  function outside(g, p, t) {
    const on = smr(0.74, 0.84, p); if (on <= 0) return;
    const c = g.c, S = lay().st; c.save(); c.globalAlpha = on;
    const top = S.by - S.w * 0.86 - S.neck;
    const ag = c.createLinearGradient(S.cx, 0, S.cx + S.w * 0.75, 0); ag.addColorStop(0, mix('cu', 'soot', 0.2)); ag.addColorStop(1, mix('cu', 'soot', 0.2, 0));
    c.strokeStyle = ag; c.lineWidth = S.w * 0.05; c.lineCap = 'round'; c.beginPath(); c.moveTo(S.cx + 0.004, top + 0.01); c.quadraticCurveTo(S.cx + S.w * 0.35, top - S.w * 0.14, S.cx + S.w * 0.75, top + S.w * 0.08); c.stroke(); c.lineCap = 'butt';
    const s = still(g, S.cx, S.by, S.w, { neck: S.neck, dark: 0.08 });
    const nx = S.cx + 0.002, ny = s.neckTop + S.neck * 0.55, nr = S.w * 0.1, r2 = (RT + 0.014) * t.m;
    scirc(g, nx, ny, nr, PAL.paper, 1.4);
    const dx = t.C.x - nx, dy = t.C.y - ny, dd = Math.hypot(dx, dy), al = Math.atan2(dy, dx), be = Math.asin(clamp((r2 - nr) / dd, -1, 1));
    for (const sg of [1, -1]) { const a = al + sg * (Math.PI / 2 + be); line(g, nx + Math.cos(a) * nr, ny + Math.sin(a) * nr, t.C.x + Math.cos(a) * r2, t.C.y + Math.sin(a) * r2, rgba('paper', 0.5), 1); }
    c.restore();
  }

  SC['S-06'] = {
    init(sc) {
      const st = sc.st;
      setTimeout(() => { if (!XG) XG = xgrid(); }, 2600);
      addLab(sc, ilab('θ = 1 − exp(−k × c(s) × D) · D = p × Dmax'), { a: [0.06, -0.25], vis: (p) => p > 0.18 && p < 0.36 });
      addLab(sc, ilab('황화구리 결정 · 256×256 구리 결 위의 문턱 성장'), { a: [M.x - M.w * 0.42, M.y - M.w * 0.44], vis: (p) => p > 0.45 && p < 0.56 });
      addLab(sc, `<span class="lab r">함께 붙잡힌 가닥 · <b class="pk"></b></span>`, { a: [0.075, -0.17], vis: (p) => !E.share.steel && ((p > 0.2 && p < 0.36) || (p > 0.64 && p < 0.76)) });
      addLab(sc, rlab('스테인리스: 먹빛 실이 그대로 넘어감 · S-07 본류에 황 냄새'), { a: [0.06, -0.25], dy: 30, vis: (p) => E.share.steel && p > 0.15 && p < 0.78 });
      // 벽 단면의 수치(끝): 가로 화면은 단면 오른쪽, 세로 화면은 단면 아래에 한 묶음으로 쌓는다
      const l26 = c26 ? vlab(26, `${c26.w5min}분 ${nf(c26.w5)} USD · ${c26.w60min}분 ${nf(c26.w60)} USD`, { sub: '덧칠 띠, 눈금 수 = 분' }) : ulab('USD', '26번 못 찾음');
      const l8 = v8 != null ? vlab(8, `${nf(v8)} USD / 100만 토큰`, { sub: '처음 닿은 증기의 홈' }) : ulab('USD', '8번 못 찾음');
      const l10 = c10 ? vlab(10, `캐시 읽기 ${nf(c10.cacheRead, 2)} USD · ${Math.round((1 - c10.cacheMult) * 100)}% 할인`, { sub: '다시 맡은 증기의 홈' }) : ulab('USD', '10번 못 찾음');
      addLab(sc, `<div class="lstack">${l8}${l10}${l26}</div>`, { cls: 'wide', f: (s, k) => { const L = lay(); return L.P ? [-0.57 * k, (L.y0 + SH) * k + 40] : [(L.x0 + 10 * L.U) * k + 16, L.y0 * k - 4]; }, vis: (p) => p > 0.88 });
      addLab(sc, rlab('눈금 한 칸 = 1 USD / 100만 토큰 · 0에서 시작'), { cls: 'wide', f: (s, k) => { const L = lay(); return [(L.P ? -0.57 : L.x0) * k, (L.y0 + SH) * k + 10]; }, vis: (p) => p > 0.84 });
      // 손: 목 재질(구리 ↔ 스테인리스)
      st.tg = ctlToggle(sc, '목 재질 스테인리스', false, (on) => { E.share.steel = on; st.dirty = true; });
    },
    update(sc) {
      const st = sc.st, i = pick();
      if (st.pk !== i) { st.pk = i; for (const b of $$('.pk', sc.el)) b.textContent = SN[i]; }
      if (st.tg && st.tg.get() !== E.share.steel) st.tg.set(E.share.steel);
    },
    far(g) {
      const c = g.c, fy = lay().st.by + 0.004;
      rect(g, -2, -1.4, 4, 2.8, mix('ink', 'soot', 0.55));
      c.strokeStyle = rgba('ink', 0.9); lw(g, 1); c.beginPath(); for (let y = -1.3; y < fy; y += 0.045) { c.moveTo(-2, y); c.lineTo(2, y); } c.stroke();
      rect(g, -2, fy, 4, 1.6, mix('ink', 'soot', 0.25));
    },
    mid(g, p) {
      const c = g.c, steel = E.share.steel, t = medT(g, p);
      outside(g, p, t);
      c.save(); into(c, t);
      c.save(); c.beginPath(); c.arc(T0.x, T0.y, RT, 0, TAU); c.clip();
      tunnel(t.g, p, steel);
      threads(t.g, p, steel);
      macro(t.g, p, steel);
      c.restore();
      // 둥근 창 테(목 벽의 단면 고리)
      const fr = smr(0.7, 0.8, p);
      if (fr > 0) { c.globalAlpha = fr; c.strokeStyle = cuGrad(g, T0.x - RT, T0.x + RT, 0.05); c.lineWidth = 0.016; c.beginPath(); c.arc(T0.x, T0.y, RT + 0.008, 0, TAU); c.stroke(); for (let k = 0; k < 16; k++) { const a = k / 16 * TAU; circ(g, T0.x + Math.cos(a) * (RT + 0.008), T0.y + Math.sin(a) * (RT + 0.008), 0.0028, mix('cu', 'paper', 0.3)); } }
      c.restore();
      slab(g, p);
    },
    near(g, p) {
      // 깎여 나온 구리 띠 둘이 홈에서 떠올라 전환 ㄴ p=0의 자리에 선다(이 잔의 p=1 = 전환 ㄴ의 p=0)
      if (p > 0.9 && SC['T-2'] && SC['T-2'].chips) SC['T-2'].chips(g, smr(0.9, 0.97, p));
      // 증기 결: 벽을 따라 도는 엷은 띠
      const c = g.c, a = 0.07 * (1 - smr(0.7, 0.8, p));
      if (a <= 0.005) return;
      const t = medT(g, p);
      c.save(); into(c, t); c.beginPath(); c.arc(T0.x, T0.y, RT, 0, TAU); c.clip(); c.lineCap = 'round';
      for (let k = 0; k < 7; k++) {
        c.strokeStyle = rgba('paper', a);
        let prev = at(0.02, k * 0.9 + 2.2 * p, 0.95);
        for (let j = 1; j <= 50; j++) { const s = 0.02 + 3.2 * j / 50, q = at(s, k * 0.9 + 1.2 * s + 2.2 * p, 0.95); c.lineWidth = RT / zz(s) * 0.03; c.beginPath(); c.moveTo(prev[0], prev[1]); c.lineTo(q[0], q[1]); c.stroke(); prev = q; }
      }
      c.restore();
    },
    // 전환 ㄴ이 빌려 쓰는 끝 배치와 홈 치수
    geo: () => ({ L: lay(), SH, GA, GB, v8, c10 }),
    cuts: [0, 0.25, 0.5, 0.75, 1],
    cutCap: (i) => ['반짝이는 목 안쪽', '먹빛 실이 닿은 자리', '황화구리 결정', '목 안쪽 전체의 얼룩', '깎인 홈 둘'][i]
  };
})();
