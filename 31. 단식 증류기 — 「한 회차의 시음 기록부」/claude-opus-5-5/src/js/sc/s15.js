// ── S-15 바팅: 섞이면 지워지는 이름 ───────────────────────────────────────────
// 근거 문서 하나가 통 하나(마구리에 근거 번호). 마개를 딴 통들이 쇠살 위로 쏟고, 줄기마다 빗살 칸을 따라 부채꼴로 모여 측정 도랑을 지난 뒤 긴 도랑에서 섞인다.
// 분석 성적(12번, 13번)의 통은 성적 하나가 줄기 하나다. 측정 도랑을 지날 때 띠 폭 = 점수 ÷ 만점 × 도랑 폭.
// 13번의 첫 성적(주 수치)과 같은 시험의 12번은 가운데 칸막이를 등지고 나란히 흐르고, 평균 내지 않는다(제3자 측정은 왼쪽, 제조장 발표는 오른쪽).
// 칸막이가 끝나는 XD부터 테일러 분산 c(z, s) = ½[erf((z − a) ÷ w) − erf((z − b) ÷ w)], w = 2√(D × s ÷ U). 도랑 벽은 거울(섞여도 양이 줄지 않는다).
// p는 띠가 도랑을 따라 흘러간 거리. 카메라는 줄곧 상류를 본다: 통과 쇠살(거리2) → 측정 눈금선(거리3) → 두 띠의 경계(접사) → 하류(거리2) → 합칠 통(거리1).
// 세 층은 한 카메라(중경의 p)로 그리고, 엔진 카메라는 거리 표시만 맡는다.
(function () {
  // ── 도랑(미터, Y 위, x = 흐르는 쪽) ──
  const YF = 1.0, YL = 1.18, YW = 1.3, TW = 0.06;                          // 바닥, 액면, 벽 윗면, 벽 두께
  const X0 = 0.32, XF = 3.4, XG = 3.95, XD = 4.6, XL = 14;                  // 머리 칸 끝, 부채꼴 끝, 측정 눈금선, 칸막이 끝, 도랑 끝
  const GX0 = 0.03, GY = YL + 0.1;                                          // 쇠살
  const WLN = 0.2, WSL = 0.05, DVH = 0.045;                                 // 측정 도랑 폭, 좁은 칸 폭, 칸막이가 액면 위로 솟은 높이
  const CR1 = 0.14, CLEN = 0.5, CXF = -0.04, CBY = 1.62, CGAP = 0.04, SPX = 0.13;   // 통 반지름(꼭지 하나), 길이, 앞 마구리 x, 받침 윗면, 통 사이, 꼭지 끝 x
  const VAT = { x: XL + 1.05, r: 0.95, h: 0.95 };                           // 합칠 통(도랑 끝 아래)
  const DU = 0.002, PE = 0.74;                                                // D ÷ U(미터, 설명용), 선단이 도랑 끝에 닿는 p
  const LX = [1.2, 5.4, 9.6, 13.6], LY = 3.6, NZ = 0.0008;                 // 도랑 위 등불, 앞 자름 면

  // ── 줄기: 왼쪽(−z)부터. 13번(제3자 측정)은 가운데 칸막이 왼쪽, 12번(제조장 발표)은 오른쪽, 주 수치와 같은 시험이 칸막이에 붙는다 ──
  const t12 = isFilled(12) ? CELL(12).v.tests : [], t13 = isFilled(13) ? CELL(13).v.tests : [];
  const n12 = t12.map((t) => t.test), main13 = t13[0] || null;
  const L13 = t13.length ? [main13].concat(t13.slice(1).filter((t) => n12.includes(t.test)), t13.slice(1).filter((t) => !n12.includes(t.test))) : [];
  const pairOf = (t) => t12.find((u) => u.test === t.test);
  const R12 = []; for (const t of L13) { const u = pairOf(t); if (u) R12.push(u); } for (const u of t12) if (!R12.includes(u)) R12.push(u);
  const DOCN = D.docs.map((d) => d.n).sort((a, b) => a - b), SCS = new Set(t12.concat(t13).map((t) => t.src));
  const PLAIN = DOCN.filter((n) => !SCS.has(n)), HALF = Math.ceil(PLAIN.length / 2);
  const shd = (n) => (n == null ? 0.6 : 0.36 + 0.6 * ((n * 0.6180339887) % 1));   // 통마다 다른 빛깔: 값이 아니라 통을 가르는 표시
  const third = (n) => !!(n != null && DOC(n) && DOC(n).grade >= 3);
  const mkS = (kind, cask, o = {}) => Object.assign({ kind, cask, k: shd(cask), f: 0 }, o);
  const SL = [];
  if (!DOCN.length) SL.push(mkS('none', null));
  for (const n of PLAIN.slice(0, HALF)) SL.push(mkS('doc', n));
  if (L13.length) for (const t of L13.slice().reverse()) SL.push(mkS(t.max ? 'score' : 'aa', t.src, { t, side: -1, cell: 13, f: t.max ? t.score / t.max : 0 }));
  else SL.push(mkS('empty', null, { side: -1, cell: 13 }));
  const CEN = SL.length;
  for (const t of R12) SL.push(mkS(t.max ? 'score' : 'aa', t.src, { t, side: 1, cell: 12, f: t.max ? t.score / t.max : 0 }));
  for (const n of PLAIN.slice(HALF)) SL.push(mkS('doc', n));
  const NS = SL.length, MAIN = SL[CEN - 1].kind === 'score' ? CEN - 1 : -1, PAIR = MAIN >= 0 && SL[CEN] && SL[CEN].t && SL[CEN].t.test === SL[MAIN].t.test ? CEN : -1;
  // 주 띠와 짝 띠의 통은 빛깔을 멀리 둔다(경계가 보이도록): 13번 쪽 엷게, 12번 쪽 짙게
  if (MAIN >= 0) for (const s of SL) { if (s.cask === SL[MAIN].cask) s.k = 0.4; else if (PAIR >= 0 && s.cask === SL[PAIR].cask) s.k = 0.96; }
  const NSTREAM = SL.filter((s) => s.kind !== 'empty').length;

  // 통: 같은 근거의 이웃 줄기를 하나로 묶는다(꼭지 수만큼 크다)
  const CASKS = [];
  SL.forEach((s, j) => {
    if (s.kind === 'empty') { s.ci = -1; return; }
    const K = CASKS[CASKS.length - 1];
    if (K && s.cask != null && K.n === s.cask && K.js[K.js.length - 1] === j - 1) { K.js.push(j); s.ci = CASKS.length - 1; return; }
    CASKS.push({ n: s.cask, js: [j], third: s.cell === 13 || third(s.cask) }); s.ci = CASKS.length - 1;
  });
  for (const K of CASKS) { K.r = CR1 + 0.115 * (K.js.length - 1); K.yc = CBY + K.r; }
  // 칸 경계: 부채꼴 끝(BF, 측정 도랑과 좁은 칸)과 머리(BH, 통 폭을 꼭지 수로 나눈 몫). 가운데 칸막이가 z = 0
  const wF = (s) => (s.kind === 'score' || s.kind === 'empty' ? WLN : WSL);
  const wH = (j) => { const s = SL[j]; if (s.ci < 0) return WLN; const K = CASKS[s.ci]; return (2 * K.r + CGAP) / K.js.length; };
  const BF = new Array(NS + 1), BH = new Array(NS + 1); BF[CEN] = BH[CEN] = 0;
  for (let j = CEN - 1; j >= 0; j--) { BF[j] = BF[j + 1] - wF(SL[j]); BH[j] = BH[j + 1] - wH(j); }
  for (let j = CEN; j < NS; j++) { BF[j + 1] = BF[j] + wF(SL[j]); BH[j + 1] = BH[j] + wH(j); }
  const ZL = BF[0], ZR = BF[NS], ZC = (ZL + ZR) / 2;
  for (const K of CASKS) { K.z0 = BH[K.js[0]]; K.z1 = BH[K.js[K.js.length - 1] + 1]; K.zc = (K.z0 + K.z1) / 2; }
  SL.forEach((s, j) => { s.zs = (BH[j] + BH[j + 1]) / 2; if (s.ci >= 0) s.ys = CASKS[s.ci].yc - 0.62 * CASKS[s.ci].r; });

  // 마개 따는 차례: 주 띠부터, 가운데에서 먼 칸일수록 늦게. 모든 선단이 칸막이 끝(XD)에 함께 닿는 p(PD)는 주 띠가 눈금선을 p 0.3에 지나도록 잡는다
  SL.map((s, j) => j).sort((a, b) => Math.abs(a - (CEN - 0.5)) - Math.abs(b - (CEN - 0.5)) || a - b)
    .forEach((j, r) => { SL[j].p0 = r === 0 ? -0.03 : 0.16 * Math.pow(r / Math.max(1, NS - 1), 0.85); SL[j].q = SL[j].p0 + 0.012; });
  for (const K of CASKS) K.p0 = Math.min(...K.js.map((j) => SL[j].p0));
  const QM = MAIN >= 0 ? SL[MAIN].q : 0.012, PD = QM + ((XD - SPX) * (0.3 - QM)) / (XG - SPX);
  const frontOf = (s, p) => (s.kind === 'empty' || p < s.q ? -1 : p >= PD ? XD + 2 : SPX + ((XD - SPX) * (p - s.q)) / (PD - s.q));
  const frontD = (p) => (p <= PD ? XD : XD + (XL - XD) * clamp((p - PD) / (PE - PD)));
  const pAtG = (s) => s.q + ((PD - s.q) * (XG - SPX)) / (XD - SPX);   // 그 줄기의 선단이 측정 눈금선을 지나는 p

  // ── 칸막이 끝의 처음 농도(띠마다 [a, b, 빛깔, 칸])와 두 벽의 거울상 ──
  const SEG0 = [];
  SL.forEach((s, j) => {
    const a = BF[j], b = BF[j + 1];
    if (s.kind === 'empty') return;
    if (s.kind === 'score') { const wb = s.f * (b - a); SEG0.push(s.side < 0 ? [b - wb, b, s.k, j] : [a, a + wb, s.k, j]); }
    else SEG0.push([a, b, s.k, j]);
  });
  const SEG = SEG0.concat(SEG0.map((g) => [2 * ZL - g[1], 2 * ZL - g[0], g[2], g[3]]), SEG0.map((g) => [2 * ZR - g[1], 2 * ZR - g[0], g[2], g[3]]));
  const EN = 4096, EM = 3.6, ET = new Float32Array(EN + 1);
  for (let i = 0; i <= EN; i++) ET[i] = erf(-EM + (2 * EM * i) / EN);
  const erfL = (x) => { if (x <= -EM) return -1; if (x >= EM) return 1; const u = ((x + EM) / (2 * EM)) * EN, i = u | 0; return ET[i] + (ET[i + 1] - ET[i]) * (u - i); };
  // 칸막이 끝부터 도랑 끝까지 가로 1,200줄: 줄마다 띠 23개(와 거울상)의 c를 더한다
  const NR = 1200; let TEX = null;
  function texOf() {
    if (TEX) return TEX;
    const NC = E.mob ? 300 : 400, A = new Float32Array(NR * NC), dz = (ZR - ZL) / (NC - 1);
    for (let r = 0; r < NR; r++) {
      const s = (r / (NR - 1)) * (XL - XD), w = 2 * Math.sqrt(DU * s), m = EM * w, o = r * NC;
      for (const g of SEG) {
        const c0 = Math.max(0, Math.ceil((g[0] - m - ZL) / dz)), c1 = Math.min(NC - 1, Math.floor((g[1] + m - ZL) / dz));
        for (let c = c0; c <= c1; c++) { const z = ZL + c * dz; A[o + c] += w > 1e-6 ? 0.5 * g[2] * (erfL((z - g[0]) / w) - erfL((z - g[1]) / w)) : z >= g[0] && z < g[1] ? g[2] : 0; }
      }
    }
    let avg = 0; for (let c = 0; c < NC; c++) avg += A[(NR - 1) * NC + c];
    TEX = { A, NC, avg: avg / NC }; return TEX;
  }
  function fieldA(z, s, sg = SEG) {
    const w = 2 * Math.sqrt(DU * Math.max(0, s)), m = EM * w; let F = 0;
    for (const g of sg) { if (z < g[0] - m || z > g[1] + m) continue; F += w > 1e-6 ? 0.5 * g[2] * (erfL((z - g[0]) / w) - erfL((z - g[1]) / w)) : z >= g[0] && z < g[1] ? g[2] : 0; }
    return F;
  }

  // ── 자리와 원근 투영 ──
  let LC = { key: '' };
  function lay(sc) {
    const live = !E.stillWH, VW = live ? E.W : E.stillWH[0], VH = live ? (sc && sc.hs) || E.H : E.stillWH[1], res = live ? botRes(sc) : 0;
    const key = VW + 'x' + VH + 'x' + res; if (LC.key === key) return LC;
    LC = { key, live, VW, VH, VHu: VH - res, S: Math.min(VW, VH - res), port: VW < VH * 0.9 };
    return LC;
  }
  function P3(V, P) { const dx = P[0] - V.x, dy = P[1] - V.y, dz = P[2] - V.z, x1 = dx * V.ca - dz * V.sa, z1 = dx * V.sa + dz * V.ca; return [x1, dy * V.cb + z1 * V.sb, -dy * V.sb + z1 * V.cb]; }
  const S2 = (V, q) => [V.cx + (V.f * q[0]) / q[2], V.cy - (V.f * q[1]) / q[2]];
  const cut = (a, b) => { const t = (NZ - a[2]) / (b[2] - a[2]); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, NZ]; };
  function clipQ(q) { const o = []; for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length]; if (a[2] > NZ) o.push(a); if (a[2] > NZ !== b[2] > NZ) o.push(cut(a, b)); } return o; }
  function addW(c, V, pts) { const q = clipQ(pts.map((P) => P3(V, P))); if (q.length < 3) return false; for (let i = 0; i < q.length; i++) { const s = S2(V, q[i]); i ? c.lineTo(s[0], s[1]) : c.moveTo(s[0], s[1]); } c.closePath(); return true; }
  function pathW(c, V, pts) { c.beginPath(); return addW(c, V, pts); }
  function segW(c, V, A, B) { let a = P3(V, A), b = P3(V, B); if (a[2] <= NZ && b[2] <= NZ) return; if (a[2] <= NZ) a = cut(a, b); else if (b[2] <= NZ) b = cut(b, a); const s0 = S2(V, a), s1 = S2(V, b); c.moveTo(s0[0], s0[1]); c.lineTo(s1[0], s1[1]); }
  const facing = (V, P, n) => (V.x - P[0]) * n[0] + (V.y - P[1]) * n[1] + (V.z - P[2]) * n[2] > 0;
  const pxAt = (V, P, m) => { const q = P3(V, P); return q[2] > NZ ? (V.f * m) / q[2] : 0; };   // 그 자리에서 m미터의 화면 길이
  function affAt(V, O, eu, ev) {
    const o = P3(V, O); if (o[2] < NZ) return null;
    const e = Math.min(0.02, o[2] * 0.2), pu = P3(V, [O[0] + eu[0] * e, O[1] + eu[1] * e, O[2] + eu[2] * e]), pv = P3(V, [O[0] + ev[0] * e, O[1] + ev[1] * e, O[2] + ev[2] * e]);
    if (pu[2] <= NZ || pv[2] <= NZ) return null;
    const So = S2(V, o), A = S2(V, pu), B = S2(V, pv);
    return { O: So, U: [(A[0] - So[0]) / e, (A[1] - So[1]) / e], W: [(B[0] - So[0]) / e, (B[1] - So[1]) / e] };
  }
  function setAff(g, A, k = 100) { const d = g.d, bx = g.still ? 0 : g.R.x, by = g.still ? 0 : g.R.y + g.sh; g.c.setTransform((d * A.U[0]) / k, (d * A.U[1]) / k, (d * A.W[0]) / k, (d * A.W[1]) / k, d * (bx + A.O[0]), d * (by + A.O[1])); }

  // ── 카메라: 겨냥점 T, 거리 D, 요 a, 숙임 b(>0이면 내려다본다), 초점 ff(짧은 변의 배수) ──
  const UP = -Math.PI / 2;   // 상류(−x)를 본다
  const END_A = 0.55, END_B = 0.5;
  const look = (T, D, a, b, ff) => ({ x: T[0] - D * Math.sin(a) * Math.cos(b), y: T[1] + D * Math.sin(b), z: T[2] - D * Math.cos(a) * Math.cos(b), a, b, D, T, ff });
  const mkV = (cm, L) => ({ ...cm, ca: Math.cos(cm.a), sa: Math.sin(cm.a), cb: Math.cos(cm.b), sb: Math.sin(cm.b), f: cm.ff * L.S, cx: L.VW / 2, cy: L.VHu / 2, L });
  function fitCam(pts, a, b, rc, L, ff) {
    let T = [0, 0, 0];
    for (const P of pts) for (let i = 0; i < 3; i++) T[i] += P[i] / pts.length;
    const R0 = Math.max(...pts.map((P) => Math.hypot(P[0] - T[0], P[1] - T[1], P[2] - T[2])));
    let D = Math.max(0.3, (2.4 * R0 * ff * L.S) / Math.min(rc[2] - rc[0], rc[3] - rc[1]));
    const box = (V) => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const P of pts) { const q = P3(V, P); if (q[2] <= NZ) continue; const s = S2(V, q); x0 = Math.min(x0, s[0]); x1 = Math.max(x1, s[0]); y0 = Math.min(y0, s[1]); y1 = Math.max(y1, s[1]); } return [x0, y0, x1, y1]; };
    for (let it = 0; it < 10; it++) {
      let V = mkV(look(T, D, a, b, ff), L), B = box(V);
      D *= Math.max((B[2] - B[0]) / (rc[2] - rc[0]), (B[3] - B[1]) / (rc[3] - rc[1]));
      V = mkV(look(T, D, a, b, ff), L); B = box(V);
      const dx = ((B[0] + B[2] - rc[0] - rc[2]) / 2) * (D / V.f), dy = ((B[1] + B[3] - rc[1] - rc[3]) / 2) * (D / V.f);
      T = [T[0] + dx * V.ca - dy * V.sa * V.sb, T[1] - dy * V.cb, T[2] - dx * V.sa - dy * V.ca * V.sb];
    }
    return look(T, D, a, b, ff);
  }
  const ringX = (x, yc, zc, r, n) => { const P = []; for (let i = 0; i < n; i++) { const t = (i / n) * TAU; P.push([x, yc + r * Math.cos(t), zc + r * Math.sin(t)]); } return P; };
  const flat = (x0, x1, z0, z1, y = YL) => [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]];
  const LANES = SL.map((s, j) => j).filter((j) => SL[j].kind === 'score' || SL[j].kind === 'empty');
  const ZG0 = LANES.length ? BF[LANES[0]] : -0.4, ZG1 = LANES.length ? BF[LANES[LANES.length - 1] + 1] : 0.4;
  // 거대한 수치(오른쪽)와 왼쪽 위 라벨을 비켜 둘 화면 상자
  const gBox = (sc, k) => (sc.gnBox ? sc.gnBox.find((b) => b.el.classList.contains(k)) : null), gvBox = (sc) => gBox(sc, 'gv');
  function rectOf(sc, L, kind) {
    const W = L.VW, H = L.VHu, gv = gvBox(sc), gb = gv ? gv.y + gv.h : 0.4 * H;   // 거대한 수치의 아래 끝
    if (!L.live) return kind === 'mac' ? [0.04 * W, 0.04 * H, 0.96 * W, H - 4] : [0.03 * W, 0.05 * H, 0.97 * W, H - 4];
    if (L.port) return { head: [10, 0.34 * H, W - 10, H - 8], gauge: [6, Math.max(0.36 * H, gb + 10), W - 6, H - 6], mac: [0, 0.3 * H, W, H], down: [6, 0.3 * H, W - 6, H - 6], end: [8, (gBox(sc, 'gn') ? gBox(sc, 'gn').y + gBox(sc, 'gn').h : 0.15 * H) + 10, W - 8, H - (sc.st.bh || 270) - 24] }[kind];
    const gx = gv ? Math.max(0.36 * W, gv.x - 16) : 0.6 * W, ex = gv ? gv.x - 20 : 0.5 * W, ey = (sc.st.bh || 250) + 40;
    return { head: [0.04 * W, 0.2 * H, 0.8 * W, H - 10], gauge: [0.03 * W, 0.24 * H, gx, H - 10], mac: [0, 0.1 * H, W, H], down: [0.05 * W, 0.18 * H, 0.95 * W, H - 10], end: ex - 24 >= 0.36 * W ? [24, ey, ex, H - 10] : [24, Math.max(ey, gb + 12), W - 24, H - 10] }[kind];
  }
  let KC = { key: '' };
  function keysOf(sc) {
    const L = lay(sc), gv = gvBox(sc), gn = gBox(sc, 'gn'), key = L.key + '|' + (gv ? Math.round(gv.x) + ',' + Math.round(gv.y + gv.h) : 0) + '|' + (gn ? Math.round(gn.y + gn.h) : 0) + '|' + (sc.st.bw || 0) + 'x' + (sc.st.bh || 0); if (KC.key === key) return KC.K;
    const KM = MAIN >= 0 ? CASKS[SL[MAIN].ci] : CASKS[0], KP = PAIR >= 0 ? CASKS[SL[PAIR].ci] : KM, ff = 1.5;
    const P0 = ringX(CXF, KM.yc, KM.zc, KM.r, 12).concat(ringX(CXF, KP.yc, KP.zc, KP.r, 12), KM.js.map((j) => [SPX, YL, SL[j].zs]), [[GX0, GY, KM.z0], [GX0, GY, KP.z1], [X0 + 0.3, YL, KM.z0], [X0 + 0.3, YL, KP.z1]]);
    const C0 = fitCam(P0, UP + 0.1, 0.24, rectOf(sc, L, 'head'), L, ff);
    const C1 = look([C0.T[0] + 0.25, C0.T[1] - 0.1, C0.T[2] + 0.15], C0.D * 1.75, UP + 0.1, 0.46, ff);
    const PG = flat(XG - 0.55, XG + 0.28, ZG0 - 0.02, ZG1 + 0.02).concat([[XG, YL + 0.09, ZG0], [XG, YL + 0.09, ZG1]]);
    const C2 = fitCam(PG, UP, 0.98, rectOf(sc, L, 'gauge'), L, ff);
    const C3 = look([C2.T[0] + 0.14, C2.T[1], C2.T[2]], C2.D * 0.94, UP, 1.06, ff), C3b = look([C3.T[0] + 0.03, C3.T[1], C3.T[2]], C3.D * 0.97, UP, 1.08, ff);
    const R4 = rectOf(sc, L, 'mac'), sh4 = Math.min(R4[2] - R4[0], R4[3] - R4[1]) / L.S;
    const C4 = look([XD + 0.045, YL, 0], (1.4 * 0.13) / sh4, UP, 1.5, 1.4), C5 = look([XD + 0.24, YL, 0], (1.4 * 0.2) / sh4, UP, 1.47, 1.4);
    const PD6 = flat(8.4, 12.4, ZL - TW, ZR + TW, YW), C6 = fitCam(PD6, UP, 0.74, rectOf(sc, L, 'down'), L, ff);
    const C7 = fitCam(flat(10, 13.9, ZL - TW, ZR + TW, YW), UP, 0.7, rectOf(sc, L, 'down'), L, ff);
    // 끝: 합칠 통 뒤 높은 곳에서 상류를 비스듬히 본 바팅 전경(통 줄이 왼쪽 위, 합칠 통이 오른쪽 아래)
    const PE8 = flat(0, XL, ZL - TW, ZR + TW, YW).concat(flat(CXF - CLEN, CXF, BH[0], BH[NS], CBY + 0.75), flat(CXF - CLEN, CXF, BH[0], BH[NS], 0), [0, VAT.h].flatMap((y) => Array.from({ length: 12 }, (_, i) => [VAT.x + VAT.r * Math.cos((i / 12) * TAU), y, ZC + VAT.r * Math.sin((i / 12) * TAU)])));
    const C8 = fitCam(PE8, UP + END_A, END_B, rectOf(sc, L, 'end'), L, ff), C9 = look(C8.T, C8.D * 0.97, C8.a + 0.01, C8.b + 0.01, ff);
    const K = [[0, C0], [0.08, C1], [0.18, C2], [0.3, C3], [0.4, C3b], [0.47, C4], [0.56, C5], [0.66, C6], [0.8, C7], [0.9, C8], [1, C9]];
    KC = { key, K }; return K;
  }
  // 두 열쇠 사이: 거리는 로그로, 겨냥점은 화면 배율에 맞춰(가까워질수록 겨냥점으로 모인다)
  function camP(sc, p) {
    const K = keysOf(sc); if (p <= K[0][0]) return K[0][1];
    for (let i = 0; i < K.length - 1; i++) {
      const [p0, A] = K[i], [p1, B] = K[i + 1]; if (p > p1) continue;
      const e = ease(inv(p0, p1, p)), nA = A.D / A.ff, nB = B.D / B.ff, r = nB / nA, ff = A.ff * Math.pow(B.ff / A.ff, e); let n, w;
      if (Math.abs(Math.log(r)) > 0.05) { n = nA * Math.pow(r, e); w = (1 - n / nA) / (1 - r); } else { n = lerp(nA, nB, e); w = e; }
      return look([lerp(A.T[0], B.T[0], w), lerp(A.T[1], B.T[1], w), lerp(A.T[2], B.T[2], w)], n * ff, lerp(A.a, B.a, e), lerp(A.b, B.b, e), ff);
    }
    return K[K.length - 1][1];
  }
  const view = (sc, p) => mkV(camP(sc, p), lay(sc));
  const Vof = (sc) => view(sc, sc.pL.mid);

  // ── 빛과 색 ──
  function lum(P, n) { let s = 0; for (const lx of LX) { const vx = lx - P[0], vy = LY - P[1], vz = ZC - P[2], d2 = vx * vx + vy * vy + vz * vz, cs = (vx * n[0] + vy * n[1] + vz * n[2]) / Math.sqrt(d2); s += Math.max(0, cs) / Math.max(0.6, d2); } return s; }
  const bAt = (P, n) => 0.06 + 3.2 * lum(P, n);
  const C3x = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const css = (c, al = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${al})`;
  const shade = (base, b, al = 1) => css(C3x(RGB.soot, base, clamp(b)), al);
  const OAK = C3x(RGB.cu, RGB.paper, 0.2), OAKD = C3x(RGB.ink, RGB.cu, 0.3), CUT = C3x(RGB.cu, RGB.paper, 0.48), LIME = C3x(RGB.paper, RGB.ink, 0.18);
  const STONE = C3x(RGB.ink, RGB.paper, 0.16), IRON = C3x(RGB.soot, RGB.ink, 0.5), BRASS = C3x(RGB.amber, RGB.cu, 0.4), COP = RGB.cu, WOOD = C3x(RGB.ink, RGB.cu, 0.4);
  const LQ = C3x(RGB.ink, RGB.paper, 0.38), AM = RGB.amber, DP = C3x(RGB.amber, RGB.ink, 0.66), FA = 0.42;
  const colF = (F) => (F < FA ? C3x(LQ, AM, clamp(F) / FA) : C3x(AM, DP, Math.min(1, (F - FA) / (1 - FA))));
  // 등불 웅덩이(흐름 쪽 x, 가로 z로 나눈 표)
  const BXN = 720, BX = new Float32Array(BXN + 1), BZN = 200, BZ = new Float32Array(BZN + 1);
  for (let i = 0; i <= BXN; i++) { const x = -2 + (24 * i) / BXN; let b = 0; for (const lx of LX) b += Math.exp(-((x - lx) * (x - lx)) / 3.4); BX[i] = Math.min(1.15, b); }
  for (let i = 0; i <= BZN; i++) { const z = -5 + (10 * i) / BZN; BZ[i] = Math.exp(-((z - ZC) * (z - ZC)) / 5); }

  // ── 먼 층: 숙성고 벽과 바닥, 뒷벽 받침의 통 ──
  function drawFar(g, V) {
    const c = g.c, L = V.L, XB = -2.6, ZW = 7.5, YT = 6.4, X9 = 30; g.screen();
    c.fillStyle = PAL.soot; c.fillRect(0, 0, L.VW, L.VH);
    const fillQ = (pts, base, b) => { if (pathW(c, V, pts)) { c.fillStyle = shade(base, b); c.fill(); } };
    fillQ([[XB, 0, -ZW], [XB, 0, ZW], [XB, YT, ZW], [XB, YT, -ZW]], STONE, 0.12);
    for (const s of [-1, 1]) fillQ([[XB, 0, s * ZW], [X9, 0, s * ZW], [X9, YT, s * ZW], [XB, YT, s * ZW]], STONE, 0.08);
    if (pathW(c, V, [[XB, 0, -ZW], [X9, 0, -ZW], [X9, 0, ZW], [XB, 0, ZW]])) {
      c.fillStyle = shade(STONE, 0.13); c.fill(); c.save(); c.clip();
      for (const lx of LX) { const A = affAt(V, [lx, 0, ZC], [1, 0, 0], [0, 0, 1]); if (!A) continue; c.save(); setAff(g, A, 1); const gr = c.createRadialGradient(0, 0, 0, 0, 0, 3.4); gr.addColorStop(0, shade(STONE, 0.42, 0.85)); gr.addColorStop(1, shade(STONE, 0.13, 0)); c.fillStyle = gr; c.fillRect(-3.4, -3.4, 6.8, 6.8); c.restore(); }
      c.restore(); g.screen();
    }
    // 뒷벽 받침에 누운 통들의 마구리(등불이 멀어 어둡다)
    for (let t = 0; t < 3; t++) {
      const y = 2.95 + t * 0.66, x = XB + 0.5;
      fillQ([[x, y - 0.35, -ZW + 0.4], [x, y - 0.35, ZW - 0.4], [x, y - 0.31, ZW - 0.4], [x, y - 0.31, -ZW + 0.4]], OAKD, 0.1);
      for (let i = 0; i < 21; i++) { const z = -6.6 + i * 0.66; fillQ(ringX(x, y, z, 0.3, 14), OAKD, (0.05 + 0.35 * bAt([x, y, z], [1, 0, 0])) * (0.7 + 0.5 * hash2(i, t + 5))); }
    }
    if (V.z < ZW - 1) for (let t = 0; t < 4; t++) {   // 맞은편 벽 받침(옆에서 볼 때)
      const y = 0.4 + t * 0.66, z = ZW - 0.5, P = (x, yy, r, k) => Array.from({ length: k }, (_, i) => [x + r * Math.cos((i / k) * TAU), yy + r * Math.sin((i / k) * TAU), z]);
      for (let i = 0; i < 40; i++) { const x = -2 + i * 0.66; fillQ(P(x, y, 0.3, 14), OAKD, (0.04 + 0.3 * bAt([x, y, z], [0, 0, -1])) * (0.7 + 0.5 * hash2(i, t + 11))); }
    }
  }

  // ── 가운데 층: 받침과 통, 다리, 액면, 칸막이, 벽, 쇠살, 꼭지와 줄기, 합칠 통, 등불 ──
  function drawMid(g, V, sc) {
    const p = sc.pL.mid; g.screen();
    drawRack(g, V); drawCasks(g, V, sc, p); drawTrestles(g, V);
    liquid(g, V, sc, p);
    if (V.D < 1.2) drawParticles(g, V, p);
    drawDividers(g, V); drawWalls(g, V, p); drawGrate(g, V); drawSpouts(g, V); drawStreams(g, V, sc, p);
    drawVat(g, V, p); drawLamps(g, V);
    g.screen();
  }
  function drawRack(g, V) {
    const c = g.c, z0 = BH[0] - 0.15, z1 = BH[NS] + 0.15;
    for (const xb of [CXF - CLEN + 0.09, CXF - 0.09]) {
      for (const [pts, n] of [[[[xb - 0.05, CBY, z0], [xb + 0.05, CBY, z0], [xb + 0.05, CBY, z1], [xb - 0.05, CBY, z1]], [0, 1, 0]], [[[xb + 0.05, CBY - 0.12, z0], [xb + 0.05, CBY - 0.12, z1], [xb + 0.05, CBY, z1], [xb + 0.05, CBY, z0]], [1, 0, 0]]]) {
        if (!facing(V, pts[0], n)) continue;
        if (pathW(c, V, pts)) { c.fillStyle = shade(WOOD, 0.12 + 0.8 * bAt([xb, CBY, ZC], n)); c.fill(); }
      }
      for (let z = z0; z <= z1 + 1e-6; z += (z1 - z0) / Math.max(1, Math.round((z1 - z0) / 1.4))) {
        if (pathW(c, V, [[xb + 0.05, 0, z - 0.04], [xb + 0.05, 0, z + 0.04], [xb + 0.05, CBY - 0.12, z + 0.04], [xb + 0.05, CBY - 0.12, z - 0.04]])) { c.fillStyle = shade(WOOD, 0.1 + 0.5 * bAt([xb, 0.8, z], [1, 0, 0])); c.fill(); }
      }
    }
  }
  function drawCasks(g, V, sc, p) {
    const d2 = (K) => (V.x - (CXF - CLEN / 2)) ** 2 + (V.y - K.yc) ** 2 + (V.z - K.zc) ** 2;
    for (const K of CASKS.slice().sort((a, b) => d2(b) - d2(a))) drawCask(g, V, sc, p, K);
  }
  const fontOK = () => !document.fonts || document.fonts.check('700 40px "Stardos Stencil"');
  function drawCask(g, V, sc, p, K) {
    const c = g.c, r = K.r, yc = K.yc, zc = K.zc, xb = CXF - CLEN, xm = CXF - CLEN / 2, NQ = 16;
    const rr = (x) => r * (1 + 0.08 * (1 - Math.pow((x - xm) / (CLEN / 2), 2)));
    const Q = (x, t, R) => [x, yc + (R || rr(x)) * Math.cos(t), zc + (R || rr(x)) * Math.sin(t)];
    const XS = [xb, xb + CLEN * 0.25, xm, CXF - CLEN * 0.25, CXF];
    for (let h = 0; h < 4; h++) for (let i = 0; i < NQ; i++) {
      const t0 = (i / NQ) * TAU, t1 = ((i + 1) / NQ) * TAU, tm = (t0 + t1) / 2, x = (XS[h] + XS[h + 1]) / 2, n = [0, Math.cos(tm), Math.sin(tm)], P = Q(x, tm);
      if (!facing(V, P, n)) continue;
      if (pathW(c, V, [Q(XS[h], t0), Q(XS[h + 1] + 0.001, t0), Q(XS[h + 1] + 0.001, t1), Q(XS[h], t1)])) { c.fillStyle = shade(OAK, 0.1 + 0.9 * bAt(P, n) * (0.85 + 0.3 * hash2(i, h + (K.n || 0)))); c.fill(); }
    }
    // 쇠테: 제조장 발표는 이어진 테, 제3자 측정은 한 칸씩 걸러 칠한 점선 테
    for (const xh of [xb + 0.05, xm - 0.09, xm + 0.09, CXF - 0.05]) for (let i = 0; i < NQ * 2; i++) {
      if (K.third && i % 2) continue;
      const t0 = (i / (NQ * 2)) * TAU, t1 = ((i + 1) / (NQ * 2)) * TAU, tm = (t0 + t1) / 2, n = [0, Math.cos(tm), Math.sin(tm)], R = rr(xh) + 0.004;
      if (!facing(V, Q(xh, tm, R), n)) continue;
      if (pathW(c, V, [Q(xh - 0.016, t0, R), Q(xh + 0.016, t0, R), Q(xh + 0.016, t1, R), Q(xh - 0.016, t1, R)])) { c.fillStyle = shade(IRON, 0.3 + 0.9 * bAt(Q(xh, tm, R), n)); c.fill(); }
    }
    // 마개: 따기 전에는 박혀 있고, 딴 뒤에는 구멍 옆에 눕는다
    const top = [xm, yc + rr(xm), zc], open = p >= K.p0, hole = [];
    for (let i = 0; i < 14; i++) { const t = (i / 14) * TAU; hole.push([xm + 0.028 * Math.cos(t), top[1] + 0.002, zc + 0.028 * Math.sin(t)]); }
    if (pathW(c, V, hole)) { c.fillStyle = open ? css(RGB.soot, 0.95) : shade(OAKD, 0.5); c.fill(); }
    if (open) { const pl = []; for (let i = 0; i < 14; i++) { const t = (i / 14) * TAU; pl.push([xm + 0.075 + 0.026 * Math.cos(t), top[1] - 0.004, zc + r * 0.35 + 0.026 * Math.sin(t)]); } if (pathW(c, V, pl)) { c.fillStyle = shade(WOOD, 0.6); c.fill(); } }
    // 앞 마구리(+x를 본다)와 근거 번호
    if (V.x <= CXF) return;
    const R0 = rr(CXF) * 0.97, hp = ringX(CXF + 0.002, yc, zc, R0, 44), b = bAt([CXF, yc, zc], [1, 0, 0]), rp = pxAt(V, [CXF, yc, zc], R0);
    if (!pathW(c, V, hp)) return;
    c.fillStyle = shade(CUT, 0.14 + 0.8 * b); c.fill();
    c.save(); c.clip(); c.strokeStyle = css(RGB.soot, 0.45); c.lineWidth = 1; c.beginPath();
    for (const dz of [-0.6, -0.2, 0.2, 0.6]) { const h = Math.sqrt(1 - dz * dz) * R0; segW(c, V, [CXF + 0.002, yc - h, zc + dz * R0], [CXF + 0.002, yc + h, zc + dz * R0]); }
    c.stroke(); c.restore();
    pathW(c, V, hp); c.strokeStyle = shade(IRON, 0.75); c.lineWidth = Math.max(1, rp * 0.09);
    if (K.third) c.setLineDash([Math.max(3, rp * 0.3), Math.max(3, rp * 0.22)]);
    c.stroke(); c.setLineDash([]);
    if (K.n == null || rp < 7) return;
    const A = affAt(V, [CXF + 0.003, yc + 0.02 * r, zc], [0, 0, 1], [0, -1, 0]); if (!A) return;
    c.save(); setAff(g, A, 1000);
    if (sc.st.cov) {   // 덮개: 번호 자리에 천 조각을 댄다
      c.fillStyle = css(C3x(RGB.ink, RGB.soot, 0.3), 0.95); c.fillRect(-r * 620, -r * 420, r * 1240, r * 840);
      c.strokeStyle = css(RGB.paper, 0.18); c.lineWidth = r * 30; for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(-r * 600, k * r * 160); c.lineTo(r * 600, k * r * 160 + r * 60); c.stroke(); }
    } else {
      c.font = `700 ${Math.round(r * 860)}px ${fontOK() ? F.sten : F.mono}`; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillStyle = css(RGB.soot, 0.85); c.fillText(String(K.n), 0, r * 40);
    }
    c.restore(); g.screen();
  }
  function drawTrestles(g, V) {
    const c = g.c;
    for (const x of [1.0, 3.0, 5.6, 8.2, 10.8, 13.4]) {
      const zl = (x <= X0 ? BH[0] : x >= XF ? ZL : BH[0] + (ZL - BH[0]) * ((x - X0) / (XF - X0))) - TW - 0.04;
      const zr = (x <= X0 ? BH[NS] : x >= XF ? ZR : BH[NS] + (ZR - BH[NS]) * ((x - X0) / (XF - X0))) + TW + 0.04, n = [1, 0, 0];
      const q = (pts) => { if (pathW(c, V, pts)) { c.fillStyle = shade(WOOD, 0.08 + 0.6 * bAt([x, 0.6, ZC], n)); c.fill(); } };
      q([[x, YF - 0.16, zl], [x, YF - 0.16, zr], [x, YF - 0.1, zr], [x, YF - 0.1, zl]]);
      for (const z of [zl, zr - 0.07]) q([[x, 0, z], [x, 0, z + 0.07], [x, YF - 0.16, z + 0.07], [x, YF - 0.16, z]]);
      q([[x, 0.32, zl], [x, 0.32, zr], [x, 0.38, zr], [x, 0.38, zl]]);
    }
  }

  // ── 액면: 화면 칸마다 광선을 액면과 만나게 해 그 자리의 농도를 읽는다(칸막이 앞은 칸, 뒤는 1,200줄 표, 접사는 식 그대로) ──
  const BUF = { cv: null, x: null, w: 0, h: 0, key: '' };
  function liquid(g, V, sc, p) {
    const L = V.L, near = V.D < 0.9, q = g.still ? 2 : near ? (E.mob ? 2 : 2.2) : E.mob ? 2.5 : 2.7;
    const bw = Math.ceil(L.VW / q), bh = Math.ceil(L.VH / q), vq = Math.round(Math.abs(g.vel || 0) * 20) / 20;
    if (!BUF.cv) { BUF.cv = document.createElement('canvas'); BUF.x = BUF.cv.getContext('2d'); }
    if (BUF.w !== bw || BUF.h !== bh) { BUF.cv.width = BUF.w = bw; BUF.cv.height = BUF.h = bh; BUF.img = BUF.x.createImageData(bw, bh); BUF.key = ''; }
    const key = [bw, bh, q, V.x, V.y, V.z, V.a, V.b, V.f, V.cy, p, vq].join(',');
    if (BUF.key !== key) { BUF.key = key; paintLiquid(V, p, q, bw, bh, near, vq); BUF.x.putImageData(BUF.img, 0, 0); }
    const c = g.c; g.screen(); c.imageSmoothingEnabled = true; c.drawImage(BUF.cv, 0, 0, bw * q, bh * q);
  }
  function paintLiquid(V, p, q, bw, bh, near, vq) {
    const T = texOf(), A = T.A, NC = T.NC, dat = BUF.img.data, fr = SL.map((s) => frontOf(s, p)), fd = frontD(p), sa = (near ? 0.012 : 0.045) + 0.06 * vq;
    const sgN = near ? SEG.filter((g) => g[1] > V.T[2] - 0.7 && g[0] < V.T[2] + 0.7) : SEG;   // 접사에서는 화면 둘레의 띠만
    for (let j = 0; j < bh; j++) {
      const Y = -((j + 0.5) * q - V.cy) / V.f, dy = V.cb * Y - V.sb, z1 = V.sb * Y + V.cb;
      for (let i = 0; i < bw; i++) {
        const o = (j * bw + i) * 4; dat[o + 3] = 0;
        if (dy > -1e-7) continue;
        const X = ((i + 0.5) * q - V.cx) / V.f, dx = V.ca * X + V.sa * z1, dz = -V.sa * X + V.ca * z1, t = (YL - V.y) / dy;
        if (t <= 0) continue;
        const hx = V.x + t * dx; if (hx < 0 || hx > XL) continue;
        const hz = V.z + t * dz; let zl, zr, u = 0;
        if (hx <= X0) { zl = BH[0]; zr = BH[NS]; } else if (hx >= XF) { zl = ZL; zr = ZR; u = 1; } else { u = (hx - X0) / (XF - X0); zl = BH[0] + (ZL - BH[0]) * u; zr = BH[NS] + (ZR - BH[NS]) * u; }
        if (hz < zl || hz > zr) continue;
        let F = 0;
        if (hx < XD) {
          let s = 0; while (s < NS - 1 && hz >= BH[s + 1] + (BF[s + 1] - BH[s + 1]) * u) s++;
          const S = SL[s], f = fr[s];
          if (S.kind !== 'empty' && hx < f) {
            F = S.k * Math.min(1, (f - hx) / 0.06);
            if (S.kind === 'score') { const a = BH[s] + (BF[s] - BH[s]) * u, b = BH[s + 1] + (BF[s + 1] - BH[s + 1]) * u; if (Math.abs(hz - (S.side < 0 ? b : a)) > S.f * (b - a)) F = 0; }
          }
        } else if (hx < fd) {
          if (near) F = fieldA(hz, hx - XD, sgN);
          else {
            const uu = ((hx - XD) / (XL - XD)) * (NR - 1), vv = clamp((hz - ZL) / (ZR - ZL)) * (NC - 1), r = Math.min(NR - 2, uu | 0), cc = Math.min(NC - 2, vv | 0), fu = uu - r, fv = vv - cc, k = r * NC + cc;
            F = (A[k] * (1 - fv) + A[k + 1] * fv) * (1 - fu) + (A[k + NC] * (1 - fv) + A[k + NC + 1] * fv) * fu;
          }
          F *= Math.min(1, (fd - hx) / 0.1);
        }
        let cr, cg, cb;
        if (F < FA) { const w = F / FA; cr = LQ[0] + (AM[0] - LQ[0]) * w; cg = LQ[1] + (AM[1] - LQ[1]) * w; cb = LQ[2] + (AM[2] - LQ[2]) * w; }
        else { const w = Math.min(1, (F - FA) / (1 - FA)); cr = AM[0] + (DP[0] - AM[0]) * w; cg = AM[1] + (DP[1] - AM[1]) * w; cb = AM[2] + (DP[2] - AM[2]) * w; }
        const e = Math.min(1, (hz - zl) / 0.035, (zr - hz) / 0.035), bx = BX[Math.max(0, Math.min(BXN, Math.round(((hx + 2) / 24) * BXN)))], bz = BZ[Math.max(0, Math.min(BZN, Math.round(((hz + 5) / 10) * BZN)))];
        const br = (0.3 + 0.95 * bx * bz) * (0.7 + 0.3 * e) * (1 + sa * Math.sin(hz * 170 + 2.4 * Math.sin(hx * 1.3))) * Math.max(0.5, 1 - t * 0.018);
        dat[o] = cr * br; dat[o + 1] = cg * br; dat[o + 2] = cb * br; dat[o + 3] = 255;
      }
    }
  }
  // 접사: 주 띠와 짝 띠에서 떨어져 나간 술 알갱이(표준편차 √(2 × D × s ÷ U)로 흩어진다)
  let PT = null;
  function partsOf() {
    if (PT) return PT;
    const R = rng(1501), N = E.mob ? 450 : 900, nrm = () => Math.sqrt(-2 * Math.log(Math.max(1e-6, R()))) * Math.cos(TAU * R()); PT = [];
    for (const g of SEG0) {
      if (g[3] !== MAIN && g[3] !== PAIR) continue;
      const m = g[3] === MAIN, e = m ? g[1] : g[0], dir = m ? -1 : 1, col = css(m ? C3x(colF(g[2]), RGB.paper, 0.4) : C3x(colF(g[2]), RGB.soot, 0.4), 0.95);
      for (let i = 0; i < N; i++) PT.push({ z0: e + dir * Math.min(g[1] - g[0], Math.abs(nrm()) * 0.012), x0: R(), xi: nrm(), col, r: 0.00035 + 0.0003 * R() });
    }
    return PT;
  }
  function drawParticles(g, V, p) {
    const c = g.c, fd = frontD(p), L = V.L; g.screen();
    for (const P of partsOf()) {
      const sd = ((P.x0 + 1.2 * p) % 1) * 0.45, x = XD + sd; if (x > fd) continue;
      const z = P.z0 + P.xi * Math.sqrt(2 * DU * sd), q = P3(V, [x, YL + 0.0004, z]); if (q[2] <= NZ) continue;
      const s = S2(V, q), rp = (V.f * P.r) / q[2]; if (s[0] < -4 || s[0] > L.VW + 4 || s[1] < -4 || s[1] > L.VH + 4 || rp < 0.4) continue;
      c.fillStyle = P.col; c.beginPath(); c.arc(s[0], s[1], rp, 0, TAU); c.fill();
    }
  }
  function drawDividers(g, V) {
    const c = g.c;
    for (let j = 1; j < NS; j++) {
      const P = [[0, BH[j]], [X0, BH[j]], [XF, BF[j]], [XD, BF[j]]], cen = j === CEN;
      for (let i = 0; i < 3; i++) {
        const A = P[i], B = P[i + 1], dx = B[0] - A[0], dz = B[1] - A[1], l = Math.hypot(dx, dz), m = [(A[0] + B[0]) / 2, YL + 0.02, (A[1] + B[1]) / 2];
        let n = [-dz / l, 0, dx / l]; if (!facing(V, m, n)) n = [-n[0], 0, -n[2]];
        const h = 0.002, a1 = [A[0] + n[0] * h, A[1] + n[2] * h], b1 = [B[0] + n[0] * h, B[1] + n[2] * h], a0 = [A[0] - n[0] * h, A[1] - n[2] * h], b0 = [B[0] - n[0] * h, B[1] - n[2] * h];
        if (pathW(c, V, [[a1[0], YL - 0.002, a1[1]], [b1[0], YL - 0.002, b1[1]], [b1[0], YL + DVH, b1[1]], [a1[0], YL + DVH, a1[1]]])) { c.fillStyle = shade(COP, 0.18 + 0.7 * bAt(m, n)); c.fill(); }
        if (pathW(c, V, [[a0[0], YL + DVH, a0[1]], [b0[0], YL + DVH, b0[1]], [b1[0], YL + DVH, b1[1]], [a1[0], YL + DVH, a1[1]]])) { c.fillStyle = shade(C3x(COP, RGB.paper, 0.35), cen ? 1 : 0.8); c.fill(); c.strokeStyle = c.fillStyle; c.lineWidth = cen ? 1.4 : 0.8; c.stroke(); }
      }
      const e = [[XD, YL - 0.002, BF[j] - 0.002], [XD, YL - 0.002, BF[j] + 0.002], [XD, YL + DVH, BF[j] + 0.002], [XD, YL + DVH, BF[j] - 0.002]];
      if (V.x > XD && pathW(c, V, e)) { c.fillStyle = shade(COP, 0.3 + 0.7 * bAt([XD, YL, BF[j]], [1, 0, 0])); c.fill(); }
    }
  }
  // 도랑 벽: 안쪽 면(액면 위), 윗면, 바깥 면. 머리 칸의 뒷벽과 도랑 끝의 낮은 벽, 끝의 주둥이
  let WQ = null;
  function wallQuads() {
    if (WQ) return WQ;
    const Q = [], seg = (A, B, side) => {
      const dx = B[0] - A[0], dz = B[1] - A[1], l = Math.hypot(dx, dz), ux = dx / l, uz = dz / l, ni = side < 0 ? [-uz, ux] : [uz, -ux], no = [-ni[0], -ni[1]];
      const A2 = [A[0] + no[0] * TW, A[1] + no[1] * TW], B2 = [B[0] + no[0] * TW, B[1] + no[1] * TW];
      Q.push({ P: [[A[0], YL, A[1]], [B[0], YL, B[1]], [B[0], YW, B[1]], [A[0], YW, A[1]]], n: [ni[0], 0, ni[1]], base: LIME });
      Q.push({ P: [[A[0], YW, A[1]], [B[0], YW, B[1]], [B2[0], YW, B2[1]], [A2[0], YW, A2[1]]], n: [0, 1, 0], base: CUT });
      Q.push({ P: [[A2[0], YF - 0.1, A2[1]], [B2[0], YF - 0.1, B2[1]], [B2[0], YW, B2[1]], [A2[0], YW, A2[1]]], n: [no[0], 0, no[1]], base: OAK });
    };
    const LW = [[0, BH[0]], [X0, BH[0]], [XF, ZL], [XL, ZL]], RW = [[0, BH[NS]], [X0, BH[NS]], [XF, ZR], [XL, ZR]];
    for (let i = 0; i < 3; i++) { seg(LW[i], LW[i + 1], -1); seg(RW[i], RW[i + 1], 1); }
    Q.push({ P: [[0, YL, BH[0]], [0, YL, BH[NS]], [0, YW, BH[NS]], [0, YW, BH[0]]], n: [1, 0, 0], base: LIME });
    Q.push({ P: [[0, YW, BH[0]], [0, YW, BH[NS]], [-TW, YW, BH[NS]], [-TW, YW, BH[0]]], n: [0, 1, 0], base: CUT });
    const zn0 = ZC - 0.1, zn1 = ZC + 0.1;
    for (const [z0, z1, y1] of [[ZL - TW, zn0, YW], [zn0, zn1, YL - 0.02], [zn1, ZR + TW, YW]]) {
      Q.push({ P: [[XL + TW, YF - 0.1, z0], [XL + TW, YF - 0.1, z1], [XL + TW, y1, z1], [XL + TW, y1, z0]], n: [1, 0, 0], base: OAK });
      Q.push({ P: [[XL, y1, z0], [XL + TW, y1, z0], [XL + TW, y1, z1], [XL, y1, z1]], n: [0, 1, 0], base: CUT });
    }
    Q.push({ P: [[XL + TW, YL - 0.022, zn0], [XL + 0.34, YL - 0.05, ZC - 0.07], [XL + 0.34, YL - 0.05, ZC + 0.07], [XL + TW, YL - 0.022, zn1]], n: [0, 1, 0], base: COP });
    for (const q of Q) q.m = q.P.reduce((a, P) => [a[0] + P[0] / 4, a[1] + P[1] / 4, a[2] + P[2] / 4], [0, 0, 0]);
    return (WQ = Q);
  }
  function drawWalls(g, V, p) {
    const c = g.c, Q = wallQuads(), d2 = (q) => (V.x - q.m[0]) ** 2 + (V.y - q.m[1]) ** 2 + (V.z - q.m[2]) ** 2;
    for (const q of Q.slice().sort((a, b) => d2(b) - d2(a))) {
      if (!facing(V, q.m, q.n)) continue;
      if (pathW(c, V, q.P)) { c.fillStyle = shade(q.base, 0.1 + 0.85 * bAt(q.m, q.n)); c.fill(); }
    }
    // 끝 주둥이의 술(선단이 닿은 뒤)
    if (frontD(p) >= XL - 0.05 && pathW(c, V, [[XL + TW, YL - 0.018, ZC - 0.08], [XL + 0.33, YL - 0.046, ZC - 0.06], [XL + 0.33, YL - 0.046, ZC + 0.06], [XL + TW, YL - 0.018, ZC + 0.08]])) { c.fillStyle = css(colF(texOf().avg), 0.9); c.fill(); }
  }
  function drawGrate(g, V) {
    const c = g.c, z0 = BH[0], z1 = BH[NS];
    for (let i = 0; i < 9; i++) {
      const x = GX0 + i * 0.03;
      if (pathW(c, V, [[x - 0.006, GY, z0], [x + 0.006, GY, z0], [x + 0.006, GY, z1], [x - 0.006, GY, z1]])) { c.fillStyle = shade(IRON, 0.35 + 0.8 * bAt([x, GY, ZC], [0, 1, 0])); c.fill(); }
      if (V.x > x && pathW(c, V, [[x + 0.006, GY - 0.012, z0], [x + 0.006, GY - 0.012, z1], [x + 0.006, GY, z1], [x + 0.006, GY, z0]])) { c.fillStyle = shade(IRON, 0.2 + 0.6 * bAt([x, GY, ZC], [1, 0, 0])); c.fill(); }
    }
  }
  function drawSpouts(g, V) {
    const c = g.c;
    for (const s of SL) {
      if (s.ci < 0) continue;
      const w = 0.011, y = s.ys, z = s.zs;
      if (pathW(c, V, [[CXF, y, z - w], [SPX + 0.01, y, z - w], [SPX + 0.01, y, z + w], [CXF, y, z + w]])) { c.fillStyle = shade(BRASS, 0.3 + 0.9 * bAt([SPX, y, z], [0, 1, 0])); c.fill(); }
      if (pathW(c, V, [[CXF + 0.05, y, z - 0.006], [CXF + 0.05, y + 0.05, z - 0.006], [CXF + 0.062, y + 0.05, z - 0.006], [CXF + 0.062, y, z - 0.006]])) { c.fillStyle = shade(BRASS, 0.5); c.fill(); }
    }
  }
  // 떨어지는 줄기: 꼭지 끝에서 액면까지. 스크롤 속도에 따라 아래 끝이 흐름 쪽으로 늘어진다(최대 12%)
  function drawStreams(g, V, sc, p) {
    const c = g.c, vb = clamp(g.vel || 0, -1, 1) * 0.12; g.screen();
    for (const s of SL) {
      if (s.ci < 0 || p < s.p0) continue;
      const y0 = s.ys - 0.008, y1 = lerp(y0, YL, clamp((p - s.p0) / 0.012)), x1 = SPX + vb * (y0 - y1), a = P3(V, [SPX, y0, s.zs]), b = P3(V, [x1, y1, s.zs]);
      if (a[2] <= NZ || b[2] <= NZ) continue;
      const A = S2(V, a), B = S2(V, b), wa = (V.f * (s.kind === 'doc' ? 0.012 : 0.017)) / a[2] / 2, wb = (V.f * (s.kind === 'doc' ? 0.009 : 0.013)) / b[2] / 2;
      let nx = B[1] - A[1], ny = A[0] - B[0]; const nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl;
      c.beginPath(); c.moveTo(A[0] + nx * wa, A[1] + ny * wa); c.lineTo(B[0] + nx * wb, B[1] + ny * wb); c.lineTo(B[0] - nx * wb, B[1] - ny * wb); c.lineTo(A[0] - nx * wa, A[1] - ny * wa); c.closePath();
      c.fillStyle = css(colF(s.k), 0.92); c.fill();
      c.strokeStyle = css(C3x(colF(s.k), RGB.paper, 0.45), 0.55); c.lineWidth = Math.max(0.6, wa * 0.35); c.beginPath(); c.moveTo(A[0] - nx * wa * 0.35, A[1] - ny * wa * 0.35); c.lineTo(B[0] - nx * wb * 0.35, B[1] - ny * wb * 0.35); c.stroke();
      if (y1 <= YL + 0.001) for (let k = 1; k <= 2; k++) { if (pathW(c, V, Array.from({ length: 16 }, (_, i) => [x1 + 0.03 * k * Math.cos((i / 16) * TAU), YL + 0.001, s.zs + 0.03 * k * Math.sin((i / 16) * TAU)]))) { c.strokeStyle = css(RGB.paper, 0.32 / k); c.lineWidth = 1; c.stroke(); } }
    }
  }
  function drawVat(g, V, p) {
    const c = g.c, N = 30, R = VAT.r, X = VAT.x, Z = ZC, H = VAT.h, Pt = (t, y, r = R) => [X + r * Math.cos(t), y, Z + r * Math.sin(t)];
    if (P3(V, [X, H, Z])[2] <= NZ) return;
    for (let i = 0; i < N; i++) {
      const t0 = (i / N) * TAU, t1 = ((i + 1) / N) * TAU, tm = (t0 + t1) / 2, n = [Math.cos(tm), 0, Math.sin(tm)], P = Pt(tm, H / 2);
      if (!facing(V, P, n)) continue;
      if (pathW(c, V, [Pt(t0, 0), Pt(t1 + 0.002, 0), Pt(t1 + 0.002, H), Pt(t0, H)])) { c.fillStyle = shade(i % 2 ? OAK : C3x(OAK, RGB.ink, 0.15), 0.1 + 0.85 * bAt(P, n)); c.fill(); }
      for (const yh of [0.1, 0.48, 0.86]) if (pathW(c, V, [Pt(t0, yh, R + 0.006), Pt(t1 + 0.002, yh, R + 0.006), Pt(t1 + 0.002, yh + 0.035, R + 0.006), Pt(t0, yh + 0.035, R + 0.006)])) { c.fillStyle = shade(IRON, 0.3 + 0.8 * bAt(P, n)); c.fill(); }
    }
    const rim = Array.from({ length: 56 }, (_, i) => Pt((i / 56) * TAU, H, R - 0.035));
    if (pathW(c, V, rim)) {
      c.fillStyle = shade(OAKD, 0.2); c.fill(); c.save(); c.clip();
      const fl = smr(PE, 1, p);
      if (fl > 0) {
        const yv = 0.06 + (H - 0.18) * fl, sl = Math.tan((-(g.vel || 0) * 6 * Math.PI) / 180), lq = Array.from({ length: 56 }, (_, i) => { const t = (i / 56) * TAU, x = X + (R - 0.035) * Math.cos(t); return [x, yv + sl * (x - X), Z + (R - 0.035) * Math.sin(t)]; });
        if (pathW(c, V, lq)) { c.fillStyle = css(C3x(RGB.soot, colF(texOf().avg), 0.75)); c.fill(); }
        // 주둥이에서 떨어지는 줄기
        const a = P3(V, [XL + 0.33, YL - 0.05, ZC]), b = P3(V, [XL + 0.38, yv, ZC]);
        if (a[2] > NZ && b[2] > NZ) { const A = S2(V, a), B = S2(V, b); c.strokeStyle = css(colF(texOf().avg), 0.9); c.lineWidth = Math.max(1.5, (V.f * 0.05) / a[2]); c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(B[0], B[1]); c.stroke(); }
      }
      c.restore();
      pathW(c, V, rim); c.strokeStyle = shade(CUT, 0.7); c.lineWidth = Math.max(1, pxAt(V, [X, H, Z], 0.035)); c.stroke();
    }
  }
  function drawLamps(g, V) {
    const c = g.c; g.screen();
    for (const lx of LX) {
      const q = P3(V, [lx, LY, ZC]); if (q[2] <= 3) continue;   // 카메라 곁의 등불은 그리지 않는다
      const s = S2(V, q), rg = (V.f * 0.8) / q[2], rb = Math.max(1.5, (V.f * 0.045) / q[2]);
      c.beginPath(); segW(c, V, [lx, LY + 0.1, ZC], [lx, 7, ZC]); c.strokeStyle = css(RGB.ink, 0.9); c.lineWidth = 1; c.stroke();
      const gr = c.createRadialGradient(s[0], s[1], 0, s[0], s[1], rg); gr.addColorStop(0, css(RGB.paper, 0.22)); gr.addColorStop(1, css(RGB.paper, 0)); c.fillStyle = gr; c.fillRect(s[0] - rg, s[1] - rg, 2 * rg, 2 * rg);
      const sh = Array.from({ length: 14 }, (_, i) => { const t = (i / 14) * TAU; return [lx + 0.16 * Math.cos(t), LY + 0.03, ZC + 0.16 * Math.sin(t)]; });
      if (pathW(c, V, sh)) { c.fillStyle = shade(COP, 0.35); c.fill(); }
      c.fillStyle = css(RGB.paper, 0.95); c.beginPath(); c.arc(s[0], s[1] + rb * 0.6, rb, 0, TAU); c.fill();
    }
  }

  // ── 가까운 층: 측정 눈금선(놋쇠 막대와 0·50·100 눈금, 띠 폭 집게, 칸 이름) ──
  const tagOf = (t) => (/Terminal/.test(t.test) ? 'TB 4.0' : /Humanity/.test(t.test) ? 'HLE' : /FrontierCode/.test(t.test) ? 'FC' : /ProgramBench/.test(t.test) ? 'PB' : /Intelligence Index/.test(t.test) ? 'AA 지수' : t.test.slice(0, 6));
  function drawGauge(g, V, sc, p) {
    const c = g.c; if (!LANES.length) return; g.screen();
    const y0 = YL + 0.06, y1 = YL + 0.085, z0 = ZG0 - 0.03, z1 = ZG1 + 0.03, xa = XG - 0.012, xb = XG + 0.012;
    if (P3(V, [XG, y1, (z0 + z1) / 2])[2] <= NZ) return;
    const bq = (pts, n, base, k) => { if (facing(V, pts[0], n) && pathW(c, V, pts)) { c.fillStyle = shade(base, k); c.fill(); } };
    for (const z of [z0, z1]) bq([[XG + 0.012, YL - 0.01, z - 0.008], [XG + 0.012, YL - 0.01, z + 0.008], [XG + 0.012, y1, z + 0.008], [XG + 0.012, y1, z - 0.008]], [1, 0, 0], BRASS, 0.5);
    bq([[xb, y0, z0], [xb, y0, z1], [xb, y1, z1], [xb, y1, z0]], [1, 0, 0], BRASS, 0.55 + 0.6 * bAt([XG, y1, ZC], [1, 0, 0]));
    bq([[xa, y1, z0], [xb, y1, z0], [xb, y1, z1], [xa, y1, z1]], [0, 1, 0], BRASS, 0.75 + 0.6 * bAt([XG, y1, ZC], [0, 1, 0]));
    const cov = sc.st.cov, fs = (z, m) => Math.round(pxAt(V, [xb, y0, z], m));
    c.textAlign = 'center'; c.textBaseline = 'top';
    for (const j of LANES) {
      const S = SL[j], a = BF[j], b = BF[j + 1], an = S.side < 0 ? b : a, dir = S.side < 0 ? -1 : 1, lw = fs(a, b - a);
      // 눈금: 띠가 붙는 벽에서 0, 맞은편 벽에서 100(만점)
      c.strokeStyle = css(C3x(BRASS, RGB.paper, 0.3), 0.95);
      for (let k = 0; k <= 10; k++) { const z = an + (dir * (b - a) * k) / 10, L = k % 5 ? 0.012 : 0.03; c.lineWidth = k % 5 ? 1 : 1.5; c.beginPath(); segW(c, V, [xb, y0, z], [xb, y0 - L, z]); c.stroke(); }
      if (lw > 64) {
        const f = clamp(fs(an, 0.022), 9, 13), qa = P3(V, [xb, y1, an]), qb = P3(V, [xb, y1, an + dir * 0.02]);
        const inR = qa[2] > NZ && qb[2] > NZ && S2(V, qb)[0] > S2(V, qa)[0];   // 칸 안쪽이 화면 오른쪽인가
        c.font = `400 ${f}px ${F.mono}`; c.fillStyle = css(RGB.ink, 0.95);
        for (const k of [0, 5, 10]) {
          const q = P3(V, [xb + 0.001, y1, an + (dir * (b - a) * k) / 10]); if (q[2] <= NZ) continue;
          const s = S2(V, q), out = k === 0 ? inR : k === 10 ? !inR : null;
          c.textAlign = out == null ? 'center' : out ? 'left' : 'right'; c.fillText(String(k * 10), s[0] + (out == null ? 0 : out ? 3 : -3), s[1] + 1);
        }
        c.textAlign = 'center';
      }
      // 칸 이름(액면 위, 칸의 상류 쪽)
      if (!cov && lw > 34 && S.t) {
        const q = P3(V, [XG - 0.1, YL + 0.002, (a + b) / 2]);
        if (q[2] > NZ) {
          const s = S2(V, q), f = clamp(Math.round(lw * 0.13), 10, 13), t1 = tagOf(S.t), t2 = S.cell + '번';
          c.font = `700 ${f}px ${F.mono}`; const w1 = c.measureText(t1).width; c.font = `400 ${f - 1}px ${F.mono}`; const wB = Math.max(w1, c.measureText(t2).width) + 10, hB = 2 * f + 9;
          c.fillStyle = css(RGB.soot, 0.84); c.fillRect(s[0] - wB / 2, s[1] - hB / 2, wB, hB);
          c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = css(RGB.paper, 0.95);
          c.font = `700 ${f}px ${F.mono}`; c.fillText(t1, s[0], s[1] - f / 2 + 1); c.font = `400 ${f - 1}px ${F.mono}`; c.fillText(t2, s[0], s[1] + f / 2 + 2);
          c.textBaseline = 'top';
        }
      }
      // 띠 폭 집게: 선단이 눈금선을 지나면 띠 끝에 물린다(주 띠는 문턱의 스프링으로)
      if (S.kind === 'empty') { c.setLineDash([5, 4]); c.strokeStyle = css(RGB.paper, 0.7); c.lineWidth = 1.2; if (pathW(c, V, flat(XG + 0.03, XG + 0.4, a + 0.01, b - 0.01, YL + 0.002))) c.stroke(); c.setLineDash([]); continue; }
      const pg = pAtG(S); if (p < pg - 0.03) continue;
      const th = j === MAIN ? sc.thv.gauge || 0 : clamp((p - pg) / 0.02), fe = 1 - (1 - S.f) * th, ze = an + dir * fe * (b - a), yb = YL + 0.012, xc = XG + 0.035;
      c.strokeStyle = css(S.cell === 12 ? C3x(BRASS, RGB.paper, 0.2) : RGB.paper, 0.95); c.lineWidth = Math.max(1.4, fs(an, 0.006));
      if (S.cell === 13) c.setLineDash([Math.max(4, lw * 0.05), Math.max(3, lw * 0.035)]);
      c.beginPath(); segW(c, V, [xc, yb, an], [xc, yb, ze]); segW(c, V, [xc - 0.02, yb, an], [xc + 0.02, yb, an]); segW(c, V, [xc - 0.02, yb, ze], [xc + 0.02, yb, ze]); c.stroke(); c.setLineDash([]);
    }
  }
  function drawSeam(g, V, p) {
    if (V.D > 1.2 || MAIN < 0) return;
    const c = g.c, fd = frontD(p), z0 = BF[CEN]; g.screen();
    c.save(); c.setLineDash([7, 5]); c.strokeStyle = css(RGB.paper, 0.8); c.lineWidth = 1.4;
    for (const sg of [-1, 1]) {
      c.beginPath(); let on = false;
      for (let i = 0; i <= 90; i++) { const sd = Math.pow(i / 90, 2) * 0.6, x = XD + sd; if (x > fd) break; const q = P3(V, [x, YL + 0.0006, z0 + sg * 0.906 * 2 * Math.sqrt(DU * sd)]); if (q[2] <= NZ) { on = false; continue; } const S = S2(V, q); on ? c.lineTo(S[0], S[1]) : c.moveTo(S[0], S[1]); on = true; }
      c.stroke();
    }
    c.restore();
  }
  // 띠 끝에 매단 라벨: 라벨 오른쪽 가장자리에서 옆으로 나가 라벨 무리 아래로 내려온 뒤 그 띠의 끝(눈금선 집게 끝)까지 잇는다(제3자 측정은 점선)
  function drawLeads(g, V, sc, p) {
    if (g.still) return;
    const c = g.c, on = [], sh = shakeOf(sc);
    for (const [l, j] of sc.st.sl || []) {
      if (l.on !== true || !l.tr) continue;
      const m = /translate3d\(([-\d.]+)px,\s*([-\d.]+)px/.exec(l.tr); if (m) on.push({ l, j, x: +m[1], y: +m[2] - sh });
    }
    if (!on.length) return;
    const XR = Math.max(...on.map((o) => o.x + o.l.w)), YE = Math.max(...on.map((o) => o.y + o.l.h)) + 12, n = on.length; g.screen();
    on.forEach((o, i) => {
      const S = SL[o.j], a = BF[o.j], b = BF[o.j + 1]; let P;
      if (S.kind === 'score') { if (p < pAtG(S) - 0.03) return; const an = S.side < 0 ? b : a, dir = S.side < 0 ? -1 : 1, th = o.j === MAIN ? sc.thv.gauge || 0 : clamp((p - pAtG(S)) / 0.02); P = [XG + 0.035, YL + 0.012, an + dir * (1 - (1 - S.f) * th) * (b - a)]; }
      else P = [XG + 0.035, YL + 0.006, (a + b) / 2];
      const q = P3(V, P); if (q[2] <= NZ) return;
      const T = S2(V, q); if (T[0] < 4 || T[0] > V.L.VW - 4 || T[1] < YE + 6 || T[1] > V.L.VHu - 4) return;
      const xv = XR + 12 + 7 * (n - 1 - i), ym = o.y + o.l.h / 2;
      c.save(); c.strokeStyle = css(RGB.paper, 0.82); c.lineWidth = 1.2; if (S.cell === 13) c.setLineDash([5, 4]);
      c.beginPath(); c.moveTo(o.x + o.l.w, ym); c.lineTo(xv, ym); c.lineTo(xv, YE); c.lineTo(T[0], T[1]); c.stroke(); c.setLineDash([]);
      c.fillStyle = css(RGB.paper, 0.95); c.beginPath(); c.arc(T[0], T[1], 3.2, 0, TAU); c.fill(); c.restore();
    });
  }
  function vignette(g, V) {
    const c = g.c, L = V.L; g.screen();
    const gr = c.createRadialGradient(L.VW / 2, L.VHu / 2, L.S * 0.35, L.VW / 2, L.VHu / 2, Math.hypot(L.VW, L.VHu) * 0.62);
    gr.addColorStop(0, rgba('soot', 0)); gr.addColorStop(1, rgba('soot', 0.5)); c.fillStyle = gr; c.fillRect(0, 0, L.VW, L.VH);
  }

  // ── 손: 띠나 통을 누르면 그 근거 번호를 단 문장 목록. 줄을 누르면 그 문장으로 간다 ──
  function citeMap() {
    const m = new Map();
    for (const a of document.querySelectorAll('a[data-src]')) { if (a.closest('.note')) continue; const n = +a.dataset.src; if (!m.has(n)) m.set(n, []); m.get(n).push(a); }
    return m;
  }
  const ctxOf = (a) => a.closest('.lab, .line, .pl-n, li, dd, p') || a.parentElement;
  function lineOf(a) { const t = visibleText(ctxOf(a)) || '(번호만 있는 칸)', s = Array.from(t); return s.length > 54 ? s.slice(0, 53).join('') + '…' : t; }
  function openList(sc, n, opener, what) {
    const toNote = () => { const n = $('.note', sc.stage), f = n && ($('.s15go', n) || $('.x', n)); if (f) f.focus({ preventScroll: true }); };
    if (sc.st.cov) { note(sc, '<h4>기록판이 덮여 있음</h4><p>빛깔은 그대로지만 이 줄기가 어느 통에서 왔는지 알 길이 없습니다. 덮개를 걷으면 다시 보입니다.</p>', opener); toNote(); return; }
    const list = citeMap().get(n) || [], d = DOC(n);
    const items = list.map((a, i) => { const sec = a.closest('section'); return `<li><button type="button" class="s15go" data-i="${i}"><small>${esc(sec && sec.id ? sec.id : '')}</small>${esc(lineOf(a))}</button></li>`; }).join('');
    note(sc, `<h4>${n}번 통${d ? ' · ' + esc(d.pub) : ''}</h4><p>${what ? esc(what) + ' · ' : ''}이 근거 번호를 단 문장 ${list.length}개(페이지가 센 값). 줄을 누르면 그 문장으로 갑니다.</p><ol class="s15l">${items}</ol>`, opener);
    $$('.s15go', $('.note', sc.stage)).forEach((b) => b.addEventListener('click', () => { E.hands++; goCite(sc, list[+b.dataset.i]); }));
    toNote();
  }
  // 손님이 누른 이동: 핀 장면이면 그 라벨이 보이는 p로, 아니면 그 자리로
  function goCite(sc0, a) {
    if (!a) return;
    const sec = a.closest('section'), sc = sec && E.byId ? E.byId[sec.id] : null, box = a.closest('.pl') || ctxOf(a);
    note(sc0, null);
    if (sc && sc.pin && !E.rm) {
      const l = sc.labs.find((q) => q.el.contains(a)); let p = 0.5;
      if (l && l.vis) { let a0 = -1, a1 = -1; for (let i = 0; i <= 200; i++) { const q = i / 200; if (l.vis(q, sc)) { if (a0 < 0) a0 = q; a1 = q; } else if (a0 >= 0) break; } if (a0 >= 0) p = Math.min((a0 + a1) / 2, a0 + 0.04); }
      window.scrollTo(0, sc.top + p * (sc.h - E.H));
    } else box.scrollIntoView({ block: 'center' });
    box.classList.add('s15hl'); setTimeout(() => box.classList.remove('s15hl'), 2600);
    setTimeout(() => { box.setAttribute('tabindex', '-1'); box.focus({ preventScroll: true }); }, 700);
  }

  // ── 라벨 쌓기 ──
  function stackOf(sc, labs, y0) {
    const ys = []; let y = y0;
    for (const l of labs) { if (l.vis && !l.vis(sc.pL.mid, sc)) { ys.push(null); continue; } ys.push(y); y += (l.h || 30) + 6; }
    const L = lay(sc), over = y - (L.VHu - 6); if (over > 0) for (let i = 0; i < ys.length; i++) if (ys[i] != null) ys[i] -= over;
    return ys;
  }
  function group(sc, labs, pos) { labs.forEach((l, i) => { l.sx = () => pos(sc).x; l.sy = () => { const y = stackOf(sc, labs, pos(sc).y)[i]; return y == null ? -1e4 : y; }; }); }
  function groupB(sc, labs, x) { labs.forEach((l, i) => { l.sx = () => x(); l.sy = () => { const on = labs.filter((q) => !q.vis || q.vis(sc.pL.mid, sc)), tot = on.reduce((a, q) => a + (q.h || 30) + 6, 0), k = on.indexOf(l); if (k < 0) return -1e4; return lay(sc).VHu - 12 - tot + on.slice(0, k).reduce((a, q) => a + (q.h || 30) + 6, 0); }; }); }
  const dateOf = (t) => (/^\d{4}-\d{2}-\d{2}$/.test(t.date) ? '발표일 ' + t.date : '발표일 표기 없음');
  function scoreLab(S, extra) {
    const t = S.t, unit = t.unit === '%' ? '%' : t.unit;
    return vlab(S.cell, `${t.score}${unit}`, { sub: `${esc(t.test)} · ${esc(t.cond)} · ${dateOf(t)}${t.max ? '' : ' · 만점 없음, 폭으로 재지 않음'}${extra ? ' · ' + extra : ''}`, src: [t.src] });
  }

  SC['S-15'] = {
    init(sc) {
      const st = sc.st, lit = (a, b) => (p) => p > a && p < b, L0 = () => lay(sc), corner = () => ({ x: L0().port ? 10 : 24, y: L0().port ? 10 : 24 });
      st.cov = false;
      // 통과 쇠살: 전표 수, 테의 뜻, 빛깔의 뜻
      const gA = [
        addLab(sc, llab(`못에 꿴 전표 ${D.log.adopted}장`, '통 하나 = 근거 문서 하나 · 마구리에 근거 번호'), { vis: lit(-1, 0.17) }),
        addLab(sc, rlab('실선 테 = 제조장 발표 · 점선 테 = 제3자 측정'), { cls: 'wide s15r', vis: lit(-1, 0.17) }),
        addLab(sc, ilab('줄기 빛깔은 통을 가르는 표시일 뿐 값이 아님'), { cls: 'wide s15r', vis: lit(-1, 0.17) })];
      group(sc, gA, corner);
      // 측정 눈금선: 확정 전에는 식과 눈금, p 0.3에 주 띠(13번)와 짝 띠(12번), 그 뒤 나머지
      const gB = [
        addLab(sc, ilab('띠 폭 = 점수 ÷ 만점 × 측정 도랑 폭(20cm)'), { cls: 'wide s15r', vis: lit(0.17, 0.3) }),
        addLab(sc, rlab('눈금: 띠가 붙은 벽 0 · 맞은편 벽 100(만점)'), { cls: 'wide s15r', vis: lit(0.17, 0.3) })];
      const EJ = SL.findIndex((s) => s.kind === 'empty');
      const gC = [MAIN >= 0 ? addLab(sc, scoreLab(SL[MAIN], '주 수치'), { cls: 's15v', vis: lit(0.3, 0.36) }) : addLab(sc, ulab('제3자 분석 성적', '13번 빈 병 · 점선 빈 띠'), { cls: 's15v', vis: lit(0.17, 0.42) })];
      if (PAIR >= 0) gC.push(addLab(sc, scoreLab(SL[PAIR], '같은 시험, 평균 내지 않음'), { cls: 's15v', vis: lit(0.3, 0.36) }));
      const rest = SL.map((s, j) => j).filter((j) => SL[j].t && j !== MAIN && j !== PAIR);
      const gD = rest.map((j) => addLab(sc, scoreLab(SL[j]), { cls: 's15v', vis: lit(0.36, 0.42) }));
      const byX = (a, b) => b[1] - a[1];
      const sC = (MAIN >= 0 ? [[gC[0], MAIN]] : EJ >= 0 ? [[gC[0], EJ]] : []).concat(PAIR >= 0 ? [[gC[1], PAIR]] : []).sort(byX), sD = gD.map((l, i) => [l, rest[i]]).sort(byX);
      st.sl = sC.concat(sD);
      group(sc, gB.concat(sC.length ? sC.map((x) => x[0]) : gC, sD.map((x) => x[0])), corner);
      // 접사와 하류(가로 화면은 한 줄 띠 오른쪽 아래, 세로 화면의 접사는 왼쪽 위)
      const mt = MAIN >= 0 ? SL[MAIN].t.test : '두 띠';
      const gE = [
        addLab(sc, `<span class="lab plate">두 띠의 경계<small>${esc(mt)} · 13번 점선 테와 12번 실선 테</small></span>`, { cls: 'wide', vis: lit(0.45, 0.6) }),
        addLab(sc, ilab('cᵢ(z, s) = ½ × [erf((z − aᵢ) ÷ w) − erf((z − bᵢ) ÷ w)], w = 2√(D × s ÷ U) · 점선 = 10%와 90%로 섞인 선 · 점 = 흩어진 알갱이 표본'), { cls: 'wide s15r', vis: lit(0.45, 0.6) })];
      const gF = [
        addLab(sc, clab(`줄기 ${NSTREAM}개`, '마개를 딴 통의 꼭지 수'), { vis: lit(0.6, 0.86) }),
        addLab(sc, ilab(`칸막이 끝에서 ${(XL - XD).toFixed(1)}m 아래, w ≈ ${Math.round(200 * Math.sqrt(DU * (XL - XD)))}cm: 띠 사이가 거의 지워짐`), { cls: 'wide s15r', vis: lit(0.6, 0.86) })];
      const bandX = () => { if (L0().port) return corner().x; const b = $('.band', sc.el); return b ? b.offsetLeft + b.offsetWidth + 16 : corner().x; };
      group(sc, gE, corner); const tE = gE.map((l) => [l.sx, l.sy]); groupB(sc, gE, bandX);
      gE.forEach((l, i) => { const bx = l.sx, by = l.sy; l.sx = () => (L0().port ? tE[i][0]() : bx()); l.sy = () => (L0().port ? tE[i][1]() : by()); });
      groupB(sc, gF, bandX);
      // 합칠 통과 배합 기록판(근거 번호마다 이 페이지의 인용 문장 수)
      const cells = DOCN.map((n) => `<button type="button" class="s15c${third(n) ? ' d' : ''}" data-n="${n}" data-num="counted" aria-label="${n}번 통"><i>${n}</i><b>·</b></button>`).join('');
      st.board = addLab(sc, `<div class="s15b">${blab(esc(D.copy.DECO2['S-15']))}<div class="s15g">${cells || ulab('근거 0건', '못에 꿴 전표 0장')}</div><p class="s15f">칸마다 근거 번호와, 이 페이지에서 그 번호를 단 문장 수</p>${clab('인용 문장 ·개', '근거 번호 요소를 모두 센 값')}</div>`, { cls: 'wide s15bp', vis: lit(0.86, 1.01) });
      st.board.sx = () => corner().x; st.board.sy = () => (L0().port ? lay(sc).VHu - (st.board.h || 270) - 12 : corner().y);
      $$('.s15c', st.board.el).forEach((b) => b.addEventListener('click', () => { E.hands++; openList(sc, +b.dataset.n, b, '기록판'); }));
      st.g = [gA, gB, gC, gD, gE, gF];
      // 손: 통 마구리(앞쪽 화면), 측정 도랑의 띠(눈금선 화면)
      st.hk = []; st.hb = [];
      st.hotK = CASKS.map((K, i) => {
        if (K.n == null) return null;
        const h = addHot(sc, `${K.n}번 통: 이 근거 번호를 단 문장 목록`, { a: [0, 0], cls: 's15h', vis: (p, s) => !!s.st.hk[i], on: (ev, hh) => openList(sc, K.n, hh.el, '통') });
        h.sx = () => (st.hk[i] ? st.hk[i][0] : -1e4); h.sy = () => (st.hk[i] ? st.hk[i][1] : -1e4); return h;
      });
      st.hotB = SL.map((S, j) => {
        if (S.kind !== 'score') return null;
        const h = addHot(sc, `${S.t.test} ${S.cell}번 띠: 이 근거 번호를 단 문장 목록`, { a: [0, 0], cls: 's15h', vis: (p, s) => !!s.st.hb[j], on: (ev, hh) => openList(sc, S.t.src, hh.el, `${S.t.test} 띠`) });
        h.sx = () => (st.hb[j] ? st.hb[j][0] : -1e4); h.sy = () => (st.hb[j] ? st.hb[j][1] : -1e4); return h;
      });
      st.tg = ctlToggle(sc, '기록판 덮기', false, (on) => { st.cov = on; st.board.el.firstElementChild.classList.toggle('cov', on); sc.dirty.mid = sc.dirty.near = true; });
      setTimeout(texOf, 1200);   // 1,200줄 표는 첫 장면에 닿기 전에 미리 센다
    },
    update(sc, p) {
      const st = sc.st, L = lay(sc);
      const mw = L.port && L.live && !E.rm ? Math.floor(0.62 * L.VW) : 0;
      if (st.mw !== mw) { st.mw = mw; for (const gr of st.g) for (const l of gr) { l.el.style.maxWidth = mw ? mw + 'px' : ''; if (l.el.isConnected) { l.w = l.el.offsetWidth; l.h = l.el.offsetHeight; } } }
      if (st.lp !== sc.pL.mid) { st.lp = sc.pL.mid; sc.dirty.far = sc.dirty.near = true; }
      const lk = (st.sl || []).map(([l]) => (l.on ? l.tr : '')).join('|'); if (lk !== st.lk) { st.lk = lk; sc.dirty.near = true; }
      // 기록판의 수: 페이지의 근거 번호 요소를 센다(쪽지 칸은 빼고)
      if (!st.cm) {
        st.cm = citeMap(); let tot = 0;
        $$('.s15c', st.board.el).forEach((b) => { const n = +b.dataset.n, k = (st.cm.get(n) || []).length; tot += k; $('b', b).textContent = String(k); b.setAttribute('aria-label', `${n}번 통: 이 근거 번호를 단 문장 ${k}개, 목록 펼치기`); });
        $('.lab.c b', st.board.el).textContent = `인용 문장 ${tot}개`;
        const bb = st.board.el; st.board.w = bb.offsetWidth; st.board.h = bb.offsetHeight; st.bw = st.board.w; st.bh = st.board.h; KC.key = '';
      }
      if (!L.live || E.rm) { st.hk = []; st.hb = []; return; }
      const V = Vof(sc), ok = (s, m = 26) => s[0] > m && s[0] < L.VW - m && s[1] > m && s[1] < L.VHu - m, kept = [];
      const far = (s) => kept.every((k) => Math.hypot(k[0] - s[0], k[1] - s[1]) > 50);
      st.hk = CASKS.map((K) => {
        if (p >= 0.17 || K.n == null) return null;
        const q = P3(V, [CXF + 0.01, K.yc, K.zc]); if (q[2] <= 0.05) return null;
        const s = S2(V, q); if ((K.r * V.f) / q[2] < 18 || !ok(s) || !far(s)) return null;
        kept.push(s); return s;
      });
      st.hb = SL.map((S, j) => {
        if (S.kind !== 'score' || p <= 0.2 || p >= 0.42 || p < pAtG(S)) return null;
        const a = BF[j], b = BF[j + 1], an = S.side < 0 ? b : a, zc = an + ((S.side < 0 ? -1 : 1) * S.f * (b - a)) / 2, q = P3(V, [XG + 0.12, YL, zc]); if (q[2] <= 0.05) return null;
        const s = S2(V, q); if ((V.f * (b - a)) / q[2] < 46 || !ok(s) || !far(s)) return null;
        kept.push(s); return s;
      });
    },
    layout(sc) { KC.key = ''; const st = sc.st; if (st.board) { st.bw = st.board.el.offsetWidth; st.bh = st.board.el.offsetHeight; } },
    far(g, p, sc) { drawFar(g, Vof(sc)); },
    mid(g, p, sc) { drawMid(g, Vof(sc), sc); },
    near(g, p, sc) { const V = Vof(sc); drawSeam(g, V, p); drawGauge(g, V, sc, p); vignette(g, V); drawLeads(g, V, sc, p); g.world(); },
    // 거대한 숫자 15는 눈금선과 접사 동안, 59.6%는 접사와 하류 동안 엷어졌다가 끝에서 다시 선다(세로 화면은 끝 장면에 자리를 내주고 엷은 채로 남는다)
    gnXf(sc, b) {
      const p = sc.pL.near;
      if (b.el.classList.contains('gn')) return { m: 1, a: 1 - 0.75 * (smr(0.15, 0.2, p) - smr(0.6, 0.66, p)), cx: 0, cy: 0 };
      if (b.el.classList.contains('gv')) return { m: 1, a: 1 - 0.72 * (smr(0.42, 0.47, p) - (lay(sc).port && lay(sc).live ? 0 : smr(0.82, 0.88, p))), cx: 0, cy: 0 };
      return null;
    },
    cuts: [0, 0.25, 0.5, 0.75, 1],
    cutCap: (i) => ['마개를 딴 통과 쇠살로 떨어지는 첫 줄기', '측정 도랑을 나란히 흐르는 띠들', '칸막이 끝, 두 띠의 경계가 넓어짐', '하류에서 거의 하나가 된 호박색', '합칠 통과 배합 기록판'][i]
  };
})();
