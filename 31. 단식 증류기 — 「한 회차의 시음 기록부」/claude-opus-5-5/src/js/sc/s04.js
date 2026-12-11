// ── S-04 워시 차저: 한 번에 받는 양(수치 절정) ─────────────────────────
// 월드: 워시 스틸 단면, 솥 안쪽 바닥 y 0.3. 방울(반지름 RD)은 면심입방 격자(이웃 거리 2RD)를 반지름 순으로 채워 쌓인다.
// 자릿수가 하나 오를 때 담기는 양이 정확히 10배, 화면 배율은 150 ÷ N^(1/3)(장면 표의 카메라).
(function () {
  const RD = 0.00183, FLOOR = 0.3, A = Math.SQRT2 * RD, VOL1 = 4 / 3 * Math.PI * RD * RD * RD;
  const LOGN = D.table.find((r) => r.id === 'S-04').zoom;
  const V6 = isFilled(6) ? CELL(6).v.tokens : null, V7 = isFilled(7) ? CELL(7).v.tokens : null;
  const EMAX = V6 ? Math.floor(Math.log10(V6)) : 0, RATIO = DER.ctxOut();
  const inputs = isFilled(17) ? CELL(17).v.inputs : [], c18 = isFilled(18) ? CELL(18).v : null;

  // 솥 안쪽 벽 반지름 r(y): 바닥 0.27 → 배 0.32 → 어깨 → 목 0.08 → 목 꼭대기 0.055
  const SH = -0.1, NECK = -0.2, TOP = -0.34, WALL = 0.012;
  function rIn(y) {
    if (y >= SH) return 0.27 + 0.05 * Math.sin(Math.PI * 0.8 * (FLOOR - y) / (FLOOR - SH));
    if (y >= NECK) return 0.08 + 0.219 * Math.cos(Math.PI / 2 * (SH - y) / (SH - NECK));
    return 0.08 - 0.025 * (NECK - y) / (NECK - TOP);
  }
  // 액면 아래 부피(회전체)와 그 역: 녹은 방울의 부피 = 토큰 × 방울 하나의 부피
  const VT = (() => { const n = 640, t = new Float64Array(n + 1); let v = 0; for (let i = 1; i <= n; i++) { const y0 = FLOOR - (FLOOR - TOP) * (i - 1) / n, y1 = FLOOR - (FLOOR - TOP) * i / n, r = rIn((y0 + y1) / 2); v += Math.PI * r * r * (y0 - y1); t[i] = v; } return t; })();
  function levelOf(vol) { const n = VT.length - 1; if (vol <= 0) return FLOOR; let i = 1; while (i < n && VT[i] < vol) i++; return FLOOR - (FLOOR - TOP) * (i - 1 + inv(VT[i - 1], VT[i], vol)) / n; }
  const CHARGE = V6 ? levelOf(V6 * VOL1) : FLOOR;

  const MAN = { x0: -0.385, x1: -0.165, y0: -0.185, y1: -0.165 };      // 원료 매니폴드(어깨 위)
  const CH = [['글', '글'], ['이미지', '이미지'], ['음성', null], ['영상', null], ['파일', '파일(PDF)']]
    .map(([nm, key], i) => ({ nm, key, i, x: -0.36 + 0.045 * i, open: !!key && inputs.includes(key) }));
  const NOPEN = CH.filter((c) => c.open).length;
  const TAP = 0.02;                                                      // 차저 꼭지 끝(다 쌓인 더미보다 위)
  const SG = { x: -0.35, yb: 0.27, yt: -0.14, w: 0.014 };                 // 사이트 글라스
  const COL = { xa: 0.42, xb: 0.45, w: 0.016, base: 0.29, H: 0.05, HG: 0.06 };   // 같은 단면의 두 기둥(솥, 수기)
  const EG = { x: 0.345, y: -0.3, r: 0.016 };                            // 라인 암 끝 유리

  // 자릿수 e(p)와 방울 수
  function eAt(p) {
    if (p < LOGN[0][0]) return 0;
    for (let i = 1; i < LOGN.length; i++) if (p <= LOGN[i][0]) return lerp(LOGN[i - 1][1], LOGN[i][1], inv(LOGN[i - 1][0], LOGN[i][0], p));
    return LOGN[LOGN.length - 1][1];
  }
  function nAt(p) {
    if (!V6) return 1;
    const e = eAt(p);
    return Math.max(1, Math.round(e < EMAX ? Math.pow(10, e) : lerp(Math.pow(10, EMAX), V6, smr(0.56, 0.61, p))));
  }
  const CAP = () => (E.mob ? 80000 : 200000) * (E.tier === 2 ? 0.5 : 1);
  const tpdOf = (n) => n > CAP() ? Math.ceil(n / CAP()) : 1;              // 방울 하나가 싣는 토큰
  const heapR = (n) => { const t = tpdOf(n), m = Math.ceil(n / t); return (A * Math.cbrt(3 * m / Math.PI) + RD) * Math.cbrt(t); };

  // 면심입방 격자(i+j+k 짝수, 간격 A)를 반지름 순으로(계수 정렬). 반지름에 흔들림을 조금 더해 겉면이 고르지 않다.
  let LAT = null;
  function lattice() {
    const cap = CAP();
    if (LAT && LAT.cap === cap) return LAT;
    const L = Math.ceil(Math.cbrt(3 * cap / Math.PI) * 1.06) + 2, B = 8;
    const max = Math.ceil(Math.PI / 3 * Math.pow(L + 1, 3) * 1.2) + 4000;
    const X = new Int16Array(max), Y = new Int16Array(max), Z = new Int16Array(max), K = new Uint16Array(max), RR = new Float32Array(max);
    let m = 0;
    for (let j = 0; j <= L; j++) for (let i = -L; i <= L; i++) for (let k = -L; k <= L; k++) {
      if ((i + j + k) & 1) continue;
      const d2 = i * i + j * j + k * k; if (d2 > L * L || m >= max) continue;
      const d = Math.sqrt(d2) + hash2(i * 131 + k * 17, j * 71 + k) * 0.9;
      X[m] = i; Y[m] = j; Z[m] = k; RR[m] = d; K[m] = Math.floor(d * B); m++;
    }
    const NB = (L + 2) * B, cnt = new Uint32Array(NB + 2);
    for (let q = 0; q < m; q++) cnt[K[q] + 1]++;
    for (let b = 0; b <= NB; b++) cnt[b + 1] += cnt[b];
    const ord = new Uint32Array(m);
    for (let q = 0; q < m; q++) ord[cnt[K[q]]++] = q;
    const n = Math.min(cap, m), P = new Float32Array(n * 3), DD = new Float32Array(n);
    for (let t = 0; t < n; t++) {
      const q = ord[t];
      P[t * 3] = X[q] + (hash2(q, 3) - 0.5) * 0.22; P[t * 3 + 1] = Y[q] + (Y[q] ? hash2(q, 5) * 0.12 : 0); P[t * 3 + 2] = Z[q] + (hash2(q, 9) - 0.5) * 0.22; DD[t] = RR[q];
    }
    LAT = { cap, n, P, DD }; return LAT;
  }

  // 더미: N토큰. 상한을 넘으면 방울 하나가 tpd토큰을 싣고(부피도 tpd배) 방울 수는 ceil(N ÷ tpd)
  let buf = null;
  function heap(g, N, alpha) {
    if (alpha <= 0.002 || N < 1) return;
    const tpd = tpdOf(N), lat = lattice(), n = Math.min(Math.ceil(N / tpd), lat.n);
    const cs = Math.cbrt(tpd), a = A * cs, rd = RD * cs, P = lat.P, DD = lat.DD, c = g.c, rpx = rd * g.k;
    const dOut = DD[n - 1], cull = n < 300 ? -1 : dOut - 3.2, zMax = Math.max(1, dOut);   // 겉 세 겹만(속은 가려 보이지 않음)
    if (n <= 1500) {
      const idx = []; for (let t = 0; t < n; t++) if (DD[t] >= cull) idx.push(t);
      idx.sort((u, v) => P[u * 3 + 2] - P[v * 3 + 2]);
      c.save(); c.globalAlpha = alpha;
      for (const t of idx) {
        const x = P[t * 3] * a, y = FLOOR - rd - P[t * 3 + 1] * a;
        if (x + rd < g.x0 || x - rd > g.x1 || y + rd < g.y0 || y - rd > g.y1) continue;
        const z = P[t * 3 + 2] / zMax;
        circ(g, x, y, rd, mix('brass', 'soot', 0.42 - 0.3 * (z + 1) / 2));
        if (rpx > 2.5) { const gr = c.createRadialGradient(x - rd * 0.35, y - rd * 0.4, rd * 0.05, x, y, rd); gr.addColorStop(0, rgba('paper', 0.55)); gr.addColorStop(0.35, rgba('brass', 0.25)); gr.addColorStop(1, rgba('soot', 0.35)); c.fillStyle = gr; c.beginPath(); c.arc(x, y, rd, 0, TAU); c.fill(); }
        if (rpx > 5) circ(g, x - rd * 0.34, y - rd * 0.4, rd * 0.16, rgba('paper', 0.9));
      }
      c.restore(); return;
    }
    // 래스터: 화면 해상도의 1/S 버퍼에 구를 찍는다(깊이 버퍼, 왼쪽 위 앞에서 오는 빛)
    const S = rpx >= 7 ? 1 : rpx >= 3.5 ? 2 : 3;
    const W = Math.ceil(g.W / S), H = Math.ceil(g.H / S);
    if (!buf || buf.w !== W || buf.h !== H) { const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d'); buf = { w: W, h: H, cv, x, im: x.createImageData(W, H), z: new Float32Array(W * H) }; }
    const kk = g.k / S, ox = (g.ox - g.R.x) / S, oy = (g.oy - g.R.y - (g.sh || 0)) / S;
    const Rw = dOut * a + rd;
    const bx0 = clamp(Math.floor(-Rw * kk + ox) - 2, 0, W), bx1 = clamp(Math.ceil(Rw * kk + ox) + 2, 0, W);
    const by0 = clamp(Math.floor((FLOOR - Rw) * kk + oy) - 2, 0, H), by1 = clamp(Math.ceil(FLOOR * kk + oy) + 2, 0, H);
    if (bx1 <= bx0 || by1 <= by0) return;
    const o = buf.im.data, zb = buf.z;
    for (let y = by0; y < by1; y++) { const r0 = y * W; zb.fill(-1e9, r0 + bx0, r0 + bx1); o.fill(0, (r0 + bx0) * 4, (r0 + bx1) * 4); }
    const rr = Math.max(0.75, rpx / S), r2 = rr * rr, ir = Math.ceil(rr), AM = RGB.brass, rz = rd / a;
    for (let t = 0; t < n; t++) {
      if (DD[t] < cull) continue;
      const z = P[t * 3 + 2]; if (z < -2.5) continue;
      const sx = P[t * 3] * a * kk + ox, sy = (FLOOR - rd - P[t * 3 + 1] * a) * kk + oy;
      if (sx < bx0 - ir || sy < by0 - ir || sx > bx1 + ir || sy > by1 + ir) continue;
      const cx = Math.round(sx), cy = Math.round(sy);
      for (let dy = -ir; dy <= ir; dy++) {
        const Y = cy + dy; if (Y < by0 || Y >= by1) continue;
        for (let dx = -ir; dx <= ir; dx++) {
          const q2 = dx * dx + dy * dy; if (q2 > r2) continue;
          const X = cx + dx; if (X < bx0 || X >= bx1) continue;
          const j = Y * W + X, nz = Math.sqrt(1 - q2 / r2), zz = z + rz * nz;
          if (zz <= zb[j]) continue; zb[j] = zz;
          const nx = dx / rr, ny = dy / rr;
          const dif = Math.max(0, -0.42 * nx - 0.5 * ny + 0.76 * nz), sp = Math.pow(Math.max(0, -0.22 * nx - 0.3 * ny + 0.93 * nz), 24);
          const sh = 0.22 + 0.78 * dif, q = j * 4;
          o[q] = Math.min(255, AM[0] * sh + 238 * sp); o[q + 1] = Math.min(255, AM[1] * sh + 230 * sp); o[q + 2] = Math.min(255, AM[2] * sh + 211 * sp); o[q + 3] = 255;
        }
      }
    }
    buf.x.putImageData(buf.im, 0, 0, bx0, by0, bx1 - bx0, by1 - by0);
    c.save(); g.screen(); c.globalAlpha = alpha; c.imageSmoothingEnabled = true;
    c.drawImage(buf.cv, bx0, by0, bx1 - bx0, by1 - by0, bx0 * S, by0 * S, (bx1 - bx0) * S, (by1 - by0) * S);
    c.restore(); g.world();
  }

  // 자릿수마다 바뀌는 그릇(분필 윤곽, 기준물): 국자, 양동이, 통, 발효조
  const VESSEL = [[2, '국자 하나', 'ladle'], [3, '양동이 하나', 'bucket'], [4, '통 하나', 'barrel'], [5, '발효조 하나', 'washback']];
  function vessel(g, kind, R, a) {
    const c = g.c; c.save(); c.globalAlpha = a; c.strokeStyle = CHALK; lw(g, 1.6); c.setLineDash([pw(g, 7), pw(g, 4)]); c.beginPath();
    const y = FLOOR + RD * 0.2;
    if (kind === 'ladle') { c.moveTo(-R * 1.25, y - R * 1.05); c.quadraticCurveTo(-R * 1.25, y + R * 0.12, 0, y + R * 0.12); c.quadraticCurveTo(R * 1.25, y + R * 0.12, R * 1.25, y - R * 1.05); c.moveTo(R * 1.2, y - R * 1.0); c.lineTo(R * 3.4, y - R * 2.6); }
    else if (kind === 'bucket') { c.moveTo(-R * 1.35, y - R * 1.5); c.lineTo(-R * 1.1, y); c.lineTo(R * 1.1, y); c.lineTo(R * 1.35, y - R * 1.5); c.moveTo(-R * 1.35, y - R * 1.5); c.quadraticCurveTo(0, y - R * 2.7, R * 1.35, y - R * 1.5); }
    else if (kind === 'barrel') { c.moveTo(-R * 1.1, y); c.quadraticCurveTo(-R * 1.45, y - R * 0.75, -R * 1.1, y - R * 1.5); c.lineTo(R * 1.1, y - R * 1.5); c.quadraticCurveTo(R * 1.45, y - R * 0.75, R * 1.1, y); c.closePath(); c.moveTo(-R * 1.3, y - R * 0.45); c.lineTo(R * 1.3, y - R * 0.45); c.moveTo(-R * 1.3, y - R * 1.05); c.lineTo(R * 1.3, y - R * 1.05); }
    else { c.rect(-R * 1.25, y - R * 1.45, R * 2.5, R * 1.45); for (let i = 1; i < 4; i++) { c.moveTo(-R * 1.25, y - R * 1.45 * i / 4); c.lineTo(R * 1.25, y - R * 1.45 * i / 4); } }
    c.stroke(); c.restore();
  }

  // 솥 안쪽 경로(off만큼 바깥으로)
  function potIn(c, off = 0) {
    const n = 56; c.moveTo(-(rIn(FLOOR) + off), FLOOR + off * 0.4);
    for (let i = 0; i <= n; i++) { const y = FLOOR - (FLOOR - TOP) * i / n; c.lineTo(-(rIn(y) + off), y); }
    for (let i = n; i >= 0; i--) { const y = FLOOR - (FLOOR - TOP) * i / n; c.lineTo(rIn(y) + off, y); }
    c.lineTo(rIn(FLOOR) + off, FLOOR + off * 0.4);
    if (off > 0) c.quadraticCurveTo(0, FLOOR + off + 0.05, -(rIn(FLOOR) + off), FLOOR + off * 0.4);
    c.closePath();
  }
  function liquid(g, yL, col) {
    const c = g.c, tilt = -g.vel * 0.105;
    c.save(); c.beginPath(); potIn(c, 0); c.clip();
    c.fillStyle = col; c.beginPath(); c.moveTo(-0.4, yL - tilt * 0.3); c.lineTo(0.4, yL + tilt * 0.3); c.lineTo(0.4, FLOOR + 0.01); c.lineTo(-0.4, FLOOR + 0.01); c.fill();
    c.strokeStyle = rgba('paper', 0.45); lw(g, 1.2); c.beginPath(); c.moveTo(-0.4, yL - tilt * 0.3); c.lineTo(0.4, yL + tilt * 0.3); c.stroke();
    afterLines(g, -rIn(yL), rIn(yL), yL, 0.2);
    c.restore();
  }
  // 라인 암 위의 점(0 목 꼭대기 → 1 끝 유리)
  const armAt = (t) => { const x0 = 0.01, y0 = TOP - 0.006, cx = 0.13, cy = TOP - 0.045; const u = 1 - t; return [u * u * x0 + 2 * u * t * cx + t * t * EG.x, u * u * y0 + 2 * u * t * cy + t * t * EG.y]; };

  // 거품: 로그정규 크기의 원 4,000개. 맞닿는 테두리가 겹쳐 플래토 경계처럼 보인다.
  let FOAM = null;
  function foam(g, yL, Hf, Hmax) {
    if (Hf <= 0) return;
    if (!FOAM) { const R = rng(77); FOAM = new Float32Array(4000 * 3); for (let i = 0; i < 4000; i++) { const u1 = R() || 1e-6, u2 = R(); FOAM[i * 3] = R() * 2 - 1; FOAM[i * 3 + 1] = Math.pow(R(), 0.8); FOAM[i * 3 + 2] = Math.exp(-5.65 + 0.42 * Math.sqrt(-2 * Math.log(u1)) * Math.cos(TAU * u2)); } }
    const c = g.c, n = Math.round(4000 * clamp(g.q, 0.5, 1)), inPot = yL - TOP;
    c.fillStyle = rgba('paper', 0.06); c.strokeStyle = rgba('paper', 0.34); lw(g, 0.8);
    for (let i = 0; i < n; i++) {
      const h = Hf * FOAM[i * 3 + 1], rb = FOAM[i * 3 + 2];
      let x, y;
      if (h <= inPot) { y = yL - h; x = FOAM[i * 3] * Math.max(0, rIn(y) - rb); }
      else { const t = clamp((h - inPot) / Math.max(1e-3, Hmax - inPot)), q = armAt(t); x = q[0] + FOAM[i * 3] * 0.008; y = q[1] + FOAM[i * 3] * 0.006; }
      c.beginPath(); c.arc(x, y, rb, 0, TAU); c.fill(); c.stroke();
    }
  }

  SC['S-04'] = {
    SG,
    init(sc) {
      const st = sc.st; st.more = false; st.mv = 0; st.mt = 0;
      // 거대한 기준 '1'(방울 하나 = 1토큰): 접사 동안만 응결로 맺힌다
      const gx = el('h3', 'gx', '<b>1</b><span class="sr"> 방울 하나 = 1토큰</span>');
      gx.dataset.mat = 'dew'; gx.dataset.fill = '0.14,0.2'; gx.dataset.until = '0.23'; $('.gwrap', sc.stage).appendChild(gx);
      addLab(sc, rlab('방울 하나 = 1토큰'), { a: [0, FLOOR - RD * 2], c: true, dy: -60, vis: (p) => p > 0.16 && p < 0.23 });
      addLab(sc, ilab('v = √(2gh)'), { a: [0, FLOOR - RD * 3], dx: 40, dy: -40, vis: (p) => p > 0.11 && p < 0.16 });
      // 자릿수의 그릇(기준물)
      addLab(sc, rlab('방울 10개'), { a: [0, FLOOR - heapR(10) * 1.3], c: true, dy: -24, vis: (p) => Math.abs(eAt(p) - 1) < 0.35 && p > 0.22 && p < 0.6 });
      for (const [e, name] of VESSEL) addLab(sc, rlab(`${name} = 방울 ${nf(Math.pow(10, e))}개`), { a: [0, FLOOR - heapR(Math.pow(10, e)) * (e === 3 ? 2.1 : 1.6)], c: true, dy: -18, vis: (p) => Math.abs(eAt(p) - e) < 0.4 && p > 0.22 && p < 0.6 });
      st.labStill = addLab(sc, rlab(''), { a: [0, FLOOR - heapR(V6 || 1) - 0.03], c: true, dy: -14, vis: (p) => !!V6 && eAt(p) > EMAX - 0.25 && p < 0.62 });
      // 사이트 글라스: '로그 눈금'(놋쇠 글자, 장식 줄) → '선형 눈금', 20만을 넘는 자리부터 '방울 하나 = n토큰'
      addLab(sc, `<span class="lab b plate" data-t="deco">${esc(D.copy.DECO2['S-04'])}</span>`, { a: [SG.x, SG.yt], dx: 16, dy: -6, vis: (p) => p < 0.685 });
      addLab(sc, '<span class="lab r plate">선형 눈금</span>', { a: [SG.x, SG.yt], dx: 16, dy: -6, vis: (p) => p >= 0.685 && p < 0.72 });
      st.labTpd = addLab(sc, rlab(''), { a: [SG.x, SG.yt + 0.03], dx: 16, vis: (p) => !!V6 && nAt(p) > CAP() && p < 0.66 });
      // 충전선: 6번이 「검정 도수」일 때만 숫자
      addLab(sc, V6 ? vlab(6, `충전량 ${nf(V6)} 토큰`, { sub: '6번' }) : ulab('눈금 미검정', '6번 못 찾음'), { a: [-0.2, CHARGE], dx: -10, dy: -64, vis: (p, s) => p > 0.62 && p < 0.7 || (s.st.mt > 0.5 && p > 0.89) });
      // 같은 단면의 두 기둥
      addLab(sc, V6 ? vlab(6, `${nf(V6)} 토큰`, { sub: '솥 · 6번' }) : ulab('토큰', '6번 못 찾음'), { a: [COL.xa, COL.base - COL.H], f: (s, k) => [-COL.w * k / 2 - 250, -24], vis: (p, s) => p > 0.7 && p < 0.79 || (p > 0.89 && s.st.mt < 0.5) });
      addLab(sc, V7 ? vlab(7, `${nf(V7)} 토큰`, { sub: '수기 · 7번' }) : ulab('수기 용량', '7번 못 찾음'), { a: [COL.xb, COL.base - COL.H / (RATIO || 1)], f: (s, k) => [COL.w * k / 2 + 10, -40], vis: (p, s) => p > 0.72 && p < 0.79 || (p > 0.84 && s.st.mt < 0.5) });
      addLab(sc, '<span class="lab r">선형 눈금 · 0에서 시작</span>', { a: [COL.xa, COL.base], f: (s, k) => [-COL.w * k / 2 - 230, -COL.H * k * 0.5], vis: (p) => p > 0.72 && p < 0.79 });
      addLab(sc, RATIO ? dlab(`${nf(RATIO, 4)}배`, '6번 ÷ 7번', { sub: '같은 단면의 높이 비' }) : ulab('배', '7번 못 찾음'), { a: [(COL.xa + COL.xb) / 2, COL.base - COL.HG], c: true, dy: -34, vis: (p, s) => p > 0.84 && s.st.mt < 0.5 });
      addLab(sc, ilab('H = H0 × (1 + 4 × max(0, V ÷ Vc − 1))'), { a: [0.1, NECK], dx: 30, dy: -20, vis: (p, s) => p > 0.89 && s.st.mt > 0.5 });
      // 원료 슈트: 17번이 확인한 것만 열리고 입구 판에 18번 한도
      addLab(sc, isFilled(17) ? vlab(17, `열린 슈트 ${NOPEN} · 막힌 슈트 ${CH.length - NOPEN}`, { sub: '17번' }) : ulab('슈트', '17번 못 찾음'), { a: [MAN.x1, MAN.y1], dx: 24, dy: 6, vis: (p, s) => p < 0.105 || (s.st.mt > 0.5 && p > 0.89) });
      for (const ch of CH) {
        const lim = ch.key === '이미지' && c18 ? `이미지 ${c18.images}장 · ${c18.px}px · ${c18.mb}MB` : ch.key === '파일(PDF)' && c18 ? `PDF ${c18.pdfPages}쪽 · 요청 ${c18.reqMb}MB` : '';
        if (lim) addLab(sc, vlab(18, esc(lim), { sub: `18번 · ${ch.nm} 슈트 입구 판` }), { a: [MAN.x1, MAN.y1], dx: 24, dy: ch.key === '이미지' ? 62 : 118, vis: (p) => p < 0.105 });
        addHot(sc, `원료 슈트 ${ch.nm}: ${ch.open ? '열림' : '막힘'}`, {
          a: [ch.x, -0.212], html: `<span>${ch.nm}</span>`, vis: (p, s) => (p < 0.11 || (s.st.mt > 0.5 && p > 0.89)),
          on: (ev, h) => note(sc, `<h4>원료 슈트 · ${ch.nm}</h4><p>${ch.open ? '열림' : '막힘(철판)'} — 17번 받는 원료: ${inputs.map(esc).join(', ') || '—'}${isFilled(17) ? sup(CELL(17).src) : ''} <span class="mk-v">「검정 도수」</span> · ${isFilled(17) ? CELL(17).read : '—'} 열람</p>${lim ? `<p>입구 판(18번): ${esc(lim)}${sup(CELL(18).src)}</p>` : ''}${ch.open ? '' : `<p>문서의 받는 원료에 ${esc(ch.nm)}이(가) 없어 열리지 않는다.</p>`}`, h.el)
        });
      }
      // '더 붓기': 충전선 위로 15%
      ctlToggle(sc, '더 붓기', false, (on) => { st.more = on; });
    },
    update(sc, p) {
      const st = sc.st, dt = Math.min(0.1, Math.max(0, E.t - (st.tu || E.t))); st.tu = E.t;
      const k = 1 - Math.exp(-dt / 0.3), tv = st.more ? 1 : 0, tc = st.more && p > 0.885 ? 1 : 0;
      let mv = st.mv + (tv - st.mv) * k, mt = st.mt + (tc - st.mt) * k;
      if (Math.abs(tv - mv) < 0.002) mv = tv; if (Math.abs(tc - mt) < 0.002) mt = tc;
      if (mv !== st.mv || mt !== st.mt) { st.mv = mv; st.mt = mt; st.dirty = true; }
      // 20만을 넘으면 '방울 하나 = n토큰'(n = ceil(값 ÷ 상한))
      const t = tpdOf(nAt(p));
      if (st.tpd !== t) { st.tpd = t; st.labTpd.el.innerHTML = rlab(`방울 하나 = ${t}토큰`); }
      if (!st.stillTxt) { st.stillTxt = 1; st.labStill.el.innerHTML = rlab(`증류동 한 솥 = 방울 ${nf(Math.ceil((V6 || 1) / tpdOf(V6 || 1)))}개`); }
    },
    cam(sc, p, c) {
      let o = c;
      if (!V6 && p > 0.13 && p < 0.7) o = camAt(sc.keys, 0.2);
      if (E.mob) o = { s: o.s, x: o.x - 0.065 * (1 - smr(0.1, 0.13, p)) + 0.145 * smr(0.5, 0.56, p) * (1 - smr(0.7, 0.735, p)), y: o.y };
      const mt = sc.st.mt || 0;
      if (mt > 0) o = { s: Math.exp(lerp(Math.log(o.s), Math.log(1.15), mt)), x: lerp(o.x, 0.07, mt), y: lerp(o.y, -0.06, mt) };
      return o;
    },
    far(g, p) {
      const c = g.c;
      rect(g, -2, -1.2, 4, 2.4, mix('ink', 'soot', 0.55));
      c.strokeStyle = rgba('ink', 0.9); lw(g, 1);
      for (let y = -1.1; y < 0.34; y += 0.045) { c.beginPath(); c.moveTo(-2, y); c.lineTo(2, y); c.stroke(); }
      // 발효조 줄(원경): 나무 통과 쇠테
      for (let i = 0; i < 5; i++) {
        const x = -1.35 + i * 0.62 + (i > 1 ? 0.5 : 0); if (Math.abs(x) < 0.5) continue;
        rect(g, x, -0.42, 0.34, 0.76, mix('brass', 'soot', 0.84));
        for (let h = 0; h < 4; h++) rect(g, x - 0.005, -0.36 + h * 0.2, 0.35, 0.012, mix('ink', 'soot', 0.3));
      }
      rect(g, -2, 0.335, 4, 1, mix('ink', 'soot', 0.2));
    },
    mid(g, p, sc) {
      const c = g.c, st = sc.st, mv = st.mv || 0;
      // ① 바깥 구리 껍데기와 안쪽(단면)
      c.beginPath(); potIn(c, WALL); c.fillStyle = cuGrad(g, -0.34, 0.34, 0.1); c.fill();
      const gi = c.createLinearGradient(0, TOP, 0, FLOOR); gi.addColorStop(0, mix('cu', 'soot', 0.9)); gi.addColorStop(0.55, mix('cu', 'soot', 0.74)); gi.addColorStop(1, mix('cu', 'soot', 0.84));
      c.beginPath(); potIn(c, 0); c.fillStyle = gi; c.fill();
      c.strokeStyle = rgba('cu', 0.85); lw(g, 1.5); c.stroke();
      // 이음매(뒷벽의 리벳 줄)
      c.save(); c.beginPath(); potIn(c, 0); c.clip();
      for (let y = 0.25; y > TOP; y -= 0.07) { const r = rIn(y); line(g, -r, y, r, y, rgba('cu', 0.16), 1); for (let x = -r + 0.02; x < r; x += 0.03) circ(g, x, y, 0.0016, rgba('cu', 0.3)); }
      c.restore();
      // 목 꼭대기 테, 라인 암, 끝 유리, 냉각관 → 수기
      rect(g, -0.075, TOP - 0.01, 0.15, 0.01, mix('cu', 'paper', 0.1));
      c.strokeStyle = cuGrad(g, 0, EG.x, 0.15); c.lineWidth = 0.024; c.lineCap = 'round'; c.beginPath();
      { const q0 = armAt(0); c.moveTo(q0[0], q0[1]); for (let i = 1; i <= 24; i++) { const q = armAt(i / 24 * 0.94); c.lineTo(q[0], q[1]); } } c.stroke(); c.lineCap = 'butt';
      const pipe = mix('cu', 'soot', 0.35), py = COL.base - COL.HG - 0.006;
      line(g, EG.x + EG.r, EG.y, COL.xb, EG.y, pipe, 5); line(g, COL.xb, EG.y, COL.xb, py, pipe, 4);
      circ(g, EG.x, EG.y, EG.r, mix('cu', 'soot', 0.5)); circ(g, EG.x, EG.y, EG.r * 0.72, rgba('paper', 0.12)); scirc(g, EG.x, EG.y, EG.r * 0.72, rgba('paper', 0.6), 1.5);
      // ② 원료 매니폴드와 슈트 다섯(열릴 것은 0.02-0.1에 철판을 밀어 올린다), 차저 관과 꼭지
      rect(g, MAN.x0, MAN.y0, MAN.x1 - MAN.x0, MAN.y1 - MAN.y0, mix('cu', 'soot', 0.45)); srect(g, MAN.x0, MAN.y0, MAN.x1 - MAN.x0, MAN.y1 - MAN.y0, rgba('cu', 0.8), 1);
      line(g, MAN.x1, -0.175, -0.004, -0.175, pipe, 6); line(g, -0.004, -0.175, -0.004, TAP - 0.004, pipe, 6);
      rect(g, -0.009, TAP - 0.006, 0.01, 0.006, PAL.cu);
      for (const ch of CH) {
        const up = ch.open ? smr(0.02 + 0.015 * ch.i, 0.07 + 0.015 * ch.i, p) : 0, x = ch.x;
        poly(g, [x - 0.017, -0.2, x + 0.017, -0.2, x + 0.006, MAN.y0, x - 0.006, MAN.y0], mix('cu', 'soot', 0.2));
        c.save(); c.translate(x - 0.019, -0.2); c.rotate(-0.7 * up); rect(g, 0, -0.004, 0.038, 0.004, ch.open ? mix('ink', 'paper', 0.4) : mix('ink', 'paper', 0.22)); c.restore();
        if (!ch.open) { line(g, x - 0.014, -0.2035, x + 0.014, -0.2005, rgba('soot', 0.9), 1.5); wtext(g, '막힘', x, MAN.y1 - 0.006, 0.0062, F.mono, rgba('paper', 0.85), 'center'); }
      }
      // ③ 사이트 글라스(전환 ㄱ의 6번 비중계 줄기): 0-0.665 로그 눈금, 0.665-0.705 선형으로 펴짐
      const lin = smr(0.665, 0.705, p);
      line(g, SG.x, SG.yb, -rIn(SG.yb) - WALL, SG.yb, pipe, 4); line(g, SG.x, SG.yt - 0.008, -rIn(SG.yt - 0.008) - WALL, SG.yt - 0.008, pipe, 4);
      rect(g, SG.x - SG.w / 2, SG.yt - 0.014, SG.w, SG.yb - SG.yt + 0.028, rgba('paper', 0.08)); srect(g, SG.x - SG.w / 2, SG.yt - 0.014, SG.w, SG.yb - SG.yt + 0.028, rgba('paper', 0.6), 1.5);
      // 종이 눈금: 전환 ㄱ에서는 위에서 아래로 펴지는 중이다(g.un), 이 잔에서는 다 펴져 있다
      const un = g.un == null ? 1 : g.un, yU = SG.yt - 0.008 + (SG.yb - SG.yt + 0.016) * un;
      if (un > 0) rect(g, SG.x - 0.004, SG.yt - 0.008, 0.008, (SG.yb - SG.yt + 0.016) * un, mix('paper', 'brass', 0.12));
      const yOf = (v) => lerp(SG.yb - (SG.yb - SG.yt) * (v <= 1 ? 0 : Math.log10(v) / Math.max(1, EMAX)), SG.yb - (SG.yb - SG.yt) * v / (V6 || 1), lin);
      if (V6) {
        for (let e = 0; e <= EMAX; e++) { const y = yOf(Math.pow(10, e)); if (y > yU + 0.001) continue; line(g, SG.x - 0.004, y, SG.x + 0.002, y, PAL.ink, 1.5); if (1 - lin > 0.05) wpow(g, e, SG.x - SG.w / 2 - 0.003, y + 0.002, 0.0062, F.mono, rgba('paper', 0.9 * (1 - lin)), 'right'); }
        if (lin > 0) for (let i = 0; i <= 10; i++) { const y = SG.yb - (SG.yb - SG.yt) * i / 10; line(g, SG.x - 0.004, y, SG.x - 0.0005, y, rgba('ink', lin), 1); if (i % 5 === 0) wtext(g, i ? `${nf(V6 * i / 10 / 10000)}만` : '0', SG.x - SG.w / 2 - 0.003, y + 0.002, 0.0062, F.mono, rgba('paper', 0.9 * lin), 'right'); }
      } else if (un >= 1) { wtext(g, '—', SG.x - SG.w / 2 - 0.003, (SG.yt + SG.yb) / 2, 0.012, F.mono, PAL.paper, 'right'); }
      // ④ 워시: 0.61-0.64에 더미가 녹아 충전선까지(문턱에서 12% 넘쳤다 가라앉음), 끓으면 7번만큼 수기로
      const N = nAt(p), melt = V6 ? smr(0.61, 0.64, p) : 0;
      const boil = smr(0.79, 0.84, p) + Math.max(0, g.th('receiver') - 1), out = V7 && V6 ? Math.min(V7, V6) * boil : 0;
      const tokIn = V6 ? V6 * (melt + Math.max(0, g.th('charge') - 1) + 0.15 * mv * melt) : 0, yL = levelOf((tokIn - out) * VOL1);
      if (melt > 0) liquid(g, yL, boil > 0 ? mix('brass', 'ink', 0.2 + 0.35 * boil, 0.92) : mix('brass', 'paper', 0.18, 0.9));
      line(g, -rIn(CHARGE), CHARGE, rIn(CHARGE), CHARGE, rgba('brass', 0.9), 2);
      // 지금 든 양(눈금 위의 구리 선)
      if (V6 && un >= 1) { const y = yOf(Math.max(1, melt > 0 ? tokIn - out : N)); line(g, SG.x - SG.w / 2, y, SG.x + SG.w / 2, y, PAL.cu, 3); }
      // ⑤ 더미(0.165-0.64): 꼭지에서 방울이 떨어져 쌓인다
      if (p >= 0.165 && melt < 1) {
        const hr = heapR(N);
        heap(g, N, 1 - melt);
        if (p > 0.22 && p < 0.6) {      // 꼭지에서 더미 꼭대기까지 떨어지는 방울 줄
          const rd = RD * Math.cbrt(tpdOf(N)), top = FLOOR - hr, len = top - TAP;
          for (let i = 0; i < 9; i++) { const f = (i / 9 + p * 40) % 1, y = TAP + len * f * f; if (y > g.y0 - rd && y < g.y1 + rd) circ(g, 0, y, rd, mix('brass', 'paper', 0.3, 0.85)); }
        }
        const e = eAt(p); for (const [ev, , kind] of VESSEL) { const d = Math.abs(e - ev); if (d < 0.5 && p > 0.22 && p < 0.6) vessel(g, kind, heapR(Math.pow(10, ev)), 1 - smr(0.3, 0.5, d)); }
      }
      // ⑥ 접사: 첫 방울(0.11-0.165 낙하, 이후 더미의 첫 방울)
      if (p > 0.1 && p < 0.165) { const f = smr(0.11, 0.165, p), y = lerp(FLOOR - 0.012, FLOOR - RD, f * f); drop(g, 0, y, RD, 0.7 * (1 - f), rgba('brass', 0.55)); }
      if (p > 0.16 && p < 0.23) { const f = (p - 0.16) / 0.07; scirc(g, 0, FLOOR, RD * (1.2 + f * 2.5), rgba('paper', 0.4 * (1 - f)), 1.2, Math.PI, TAU); }
      // ⑦ 끓임: 기포, 증기, 거품(H = H0 × (1 + 4 × max(0, V ÷ Vc − 1)), 목 높이를 넘을 때만 라인 암으로)
      if (p > 0.77 && melt >= 1) {
        const b = smr(0.77, 0.8, p), R = rng(9);
        c.save(); c.beginPath(); potIn(c, 0); c.clip();
        for (let i = 0; i < 160; i++) { const x = (R() - 0.5) * 0.5, f = (R() + p * 9 * (0.5 + R())) % 1, y = lerp(FLOOR - 0.004, yL + 0.004, f); if (y > yL) scirc(g, x, y, 0.0018 + R() * 0.003, rgba('paper', 0.35 * b), 1); }
        c.strokeStyle = rgba('paper', 0.09 * b); lw(g, 2);
        for (let i = 0; i < 7; i++) { c.beginPath(); for (let j = 0; j <= 20; j++) { const y = lerp(yL, TOP, j / 20), x = (i - 3) * rIn(y) / 4 + Math.sin(j * 0.9 + p * 80 + i) * 0.006; j ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
        c.restore();
        const H0 = 0.65 * (CHARGE - TOP), Vr = 1 + 0.15 * mv, Hf = H0 * (1 + 4 * Math.max(0, Vr - 1)) * b, Hmax = H0 * 1.6 + 0.12;
        foam(g, yL, Hf > yL - TOP ? Hf + (Hmax - (yL - TOP)) * clamp((Hf - (yL - TOP)) / 0.05) * 0.5 : Hf, Hmax);
      }
      // 끝 유리의 흐린 방울(넘쳤을 때만)
      const over = mv * smr(0.8, 0.86, p);
      if (over > 0.05) for (let i = 0; i < 9; i++) circ(g, EG.x + (hash2(i, 2) - 0.5) * EG.r, EG.y + (hash2(2, i) - 0.5) * EG.r, EG.r * 0.12, rgba('paper', 0.4 * over));
      // ⑧ 같은 단면의 두 기둥(0.655부터): 높이 비 = 6번 ÷ 7번
      const show = smr(0.655, 0.69, p), f7 = V7 && RATIO ? smr(0.79, 0.84, p) + Math.max(0, g.th('receiver') - 1) : 0;
      rect(g, COL.xa - 0.022, COL.base, COL.xb - COL.xa + 0.044, 0.006, mix('ink', 'paper', 0.25));
      if (V7 && RATIO) glassCyl(g, COL.xb - COL.w / 2, COL.base - COL.HG, COL.w, COL.HG, { level: COL.H / RATIO * f7 / COL.HG, col: rgba('brass', 0.85), a: 0.65 });
      else { c.setLineDash([pw(g, 4), pw(g, 4)]); srect(g, COL.xb - COL.w / 2, COL.base - COL.HG, COL.w, COL.HG, CHALK, 1); c.setLineDash([]); }
      if (show > 0 && V6) {
        c.save(); c.globalAlpha = show;
        const lv = COL.H * (1 + 0.15 * mv) - (RATIO ? COL.H / RATIO * f7 : 0);
        glassCyl(g, COL.xa - COL.w / 2, COL.base - COL.HG, COL.w, COL.HG, { level: lv / COL.HG, col: f7 > 0 ? mix('brass', 'ink', 0.2 + 0.35 * f7, 0.9) : mix('brass', 'paper', 0.18, 0.9), a: 0.65 });
        line(g, COL.xa - COL.w / 2 - 0.003, COL.base - COL.H, COL.xa + COL.w / 2 + 0.003, COL.base - COL.H, rgba('brass', 0.95), 2);
        for (let i = 0; i <= 10; i++) { const y = COL.base - COL.H * i / 10; line(g, COL.xa - COL.w / 2 - (i % 5 ? 0.002 : 0.004), y, COL.xa - COL.w / 2, y, rgba('paper', 0.75), 1); }
        c.restore();
      }
      // 끓는 동안 냉각관 끝에서 수기로
      if (V7 && RATIO && p > 0.79 && f7 < 1) stream(g, COL.xb, py, COL.xb, COL.base - COL.H / RATIO * f7, pw(g, 2.5), rgba('brass', 0.8));
    },
    near(g, p) {
      // 접사 동안 앞 유리의 김
      if (p > 0.11 && p < 0.23) { const c = g.c, r = rng(5), a = 1 - smr(0.2, 0.23, p); c.save(); g.screen(); c.fillStyle = rgba('paper', 0.05 * a); for (let i = 0; i < 70; i++) { c.beginPath(); c.arc(r() * g.W, r() * g.H, 2 + r() * 6, 0, TAU); c.fill(); } c.restore(); g.world(); }
    },
    cuts: [0, 0.33, 0.5, 0.75, 1],
    cutCap: (i, p) => ['빈 솥과 로그 눈금', '국자 하나 = 방울 100개', '발효조 하나 = 방울 100,000개', '같은 단면의 솥과 수기', '찬 수기'][i] || `p = ${p}`,
    altAt: (sc, p) => p < 0.1 ? sc.row.alt[0] : p < 0.62 ? `방울 ${nf(nAt(p))}개가 솥 바닥에 쌓인 더미` : p < 0.78 ? sc.row.alt[6] : sc.row.alt[8]
  };
  // 첫 화면 뒤 한가할 때 격자를 미리 만든다(첫 줌에서 멈칫하지 않게)
  setTimeout(() => { try { lattice(); } catch (e) { /* 다음 그리기에서 다시 */ } }, 1800);
})();
