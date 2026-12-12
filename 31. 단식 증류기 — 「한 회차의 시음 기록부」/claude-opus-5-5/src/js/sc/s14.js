// ── S-14 천사의 몫: 날아간 것 ───────────────────────────────────────────────
// 숙성고 깊은 곳의 통 하나를 3차원(미터, Y 위)으로 세우고, 단면(z = 0)의 앞쪽 반을 걷어 속을 보인다. 마구리 둘은 온전히 둔다.
// 왼쪽 마구리 바깥면: S-13에서 찍힌 품명과 채움 날짜(검정일), 그 아래 분필로 검정일 기준 한 줄.
// p는 증발로 내려간 액면의 깊이. 끝 깊이 U는 '달 눈금 한 칸 = 1개월'로 잰 조사일 − 2번, 액면 곡선은 u = U(1 − (1 − a)ⁿ) ÷ (1 − (1 − a)ᴺ).
// 카메라: 통 단면(거리2) → 아래 널 단면(거리3) → 물관과 틸로스(접사) → 벽 구멍으로 물러나 숙성고 바깥(거리1) → 다시 통(거리2).
// 세 층은 한 카메라(중경의 p)로 그리고, 엔진 카메라는 거리 표시만 맡는다.
(function () {
  // ── 통(미터): 가운데 높이, 배·끝 바깥 반지름, 반 길이, 널 두께, 마구리 바깥·안 면 ──
  const YC = 0.44, RB = 0.33, RE = 0.285, HL = 0.45, TK = 0.027, HX = 0.42, XI = 0.39;
  const Ro = (x) => RB - (RB - RE) * (x / HL) * (x / HL), Rn = (x) => Ro(x) - TK, RH = Rn(HX) + 0.008;   // 바깥·안 반지름, 마구리 반지름
  const HOOPS = [-0.425, -0.33, -0.12, 0.12, 0.33, 0.425], HPW = 0.04, HPT = 0.005;                      // 쇠테 자리, 너비, 두께
  const CHX = [-0.24, 0.24], CHW = 0.045, CHZ = 0.26;                                                      // 고임목(단면 뒤쪽 반)
  const XM = 0.075, VMAC = 0.009;                                                                          // 접사 자리: 아래 널, 안쪽 면에서 9mm
  const KX = 0.34, XS = -0.3, XT = 0.19, ZT = -0.13, DT = 0.035;                                          // 두드리는 자리, 달 눈금, 고임목 옆 분필 눈금(한 칸 30일)
  const SEAMS = [-0.2, -0.1, 0, 0.1, 0.2];                                                                 // 마구리 널 이음
  // ── 숙성고(미터): 바깥벽 겉·속면, 반폭, 처마 높이, 뒷벽, 용마루 높이 ──
  const ZO = -3.2, ZI = -2.6, BW = 5.5, BH = 6.1, ZB = 3.4, RDG = 2.4;
  const FF = 0.85, FFC = 2.1, FFM = 1.4, FFO = 1.3, FFE = 1.7, NZ = 0.0008, LAMP = [-0.5, 1.55, -0.8];  // 초점(짧은 변의 배수: 기본, 통, 널·접사, 바깥, 끝), 앞 자름 면, 등불

  // ── 자료 ──
  const MON = DER.months(), NM = MON || 6;                                                                 // 조사일 − 2번(개월), 2번이 비면 null
  const TICK = MON ? Math.min(0.045, 0.3 / MON) : 0.045, U = MON ? MON * TICK : 0;                         // 달 눈금 한 칸, 끝 깊이
  const YFULL = YC + Rn(0) - 0.012, AE = 0.12;                                                             // 가득 찬 액면, 곡선의 a(설명용)
  const it1 = ITEM(1), NEWNM = it1 && it1.verdict === '검정 도수' ? String(it1.value).split(' · ')[0] : null;
  const FILLD = SURVEY || '조사일 미상', UNTIL = DER.untilEnd(), AFTER3 = !!(isFilled(3) && CELL(3).v.notBefore);
  const SEAL = isFilled(24) ? CELL(24).v.count : 0, HEAD4 = D.copy.EXTRA.headspace;
  const nmLines = (nm) => { const w = String(nm).toUpperCase().split(' '); return w[0] === 'CLAUDE' && w.length > 1 ? ['CLAUDE', w.slice(1).join(' ')] : [w.join(' ')]; };

  // 액면(설명용 곡선, 끝 깊이만 검정 값). 문턱의 스프링이 넘친 만큼 잠깐 더 내려갔다 돌아온다
  const uOf = (p) => (U ? (U * (1 - Math.pow(1 - AE, NM * clamp(p / 0.9)))) / (1 - Math.pow(1 - AE, NM)) : 0);
  const lvl = (sc, p) => YFULL - uOf(p) - Math.max(0, (sc.thv.level || 0) - 1) * U * 0.6;
  // 널 속 농도 c(x) = c0 erfc(x ÷ 2√(Dt)) (설명용). 젖은 나무는 되감아도 마르지 않는다
  const DIF = 1.37e-4, tOf = (sc, p) => 0.15 + Math.max(p, sc.pMax || 0);
  const cOf = (x, t) => 1 - erf(x / (2 * Math.sqrt(DIF * t))), d50 = (t) => 0.9539 * Math.sqrt(DIF * t);
  // 접사 틀: 아래 널 안쪽 면의 한 점, 결(통 길이) 방향, 바깥쪽
  const SL = (2 * (RB - RE) * XM) / (HL * HL), NN = Math.hypot(1, SL);
  const MO = [XM, YC - Rn(XM), 0], MU = [1 / NN, SL / NN, 0], MV = [SL / NN, -1 / NN, 0];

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
  function polyW(c, V, pts) { let on = false; for (const P of pts) { const q = P3(V, P); if (q[2] <= NZ) { on = false; continue; } const s = S2(V, q); on ? c.lineTo(s[0], s[1]) : c.moveTo(s[0], s[1]); on = true; } }
  const facing = (V, P, n) => (V.x - P[0]) * n[0] + (V.y - P[1]) * n[1] + (V.z - P[2]) * n[2] > 0;
  // 평면 위 한 점 둘레를 화면으로 펴는 1차 근사(정면이면 정확하다): eu, ev는 평면의 단위 벡터
  function affAt(V, O, eu, ev) {
    const o = P3(V, O); if (o[2] < NZ) return null;
    const e = Math.min(0.02, o[2] * 0.2), pu = P3(V, [O[0] + eu[0] * e, O[1] + eu[1] * e, O[2] + eu[2] * e]), pv = P3(V, [O[0] + ev[0] * e, O[1] + ev[1] * e, O[2] + ev[2] * e]);
    if (pu[2] <= NZ || pv[2] <= NZ) return null;
    const So = S2(V, o), A = S2(V, pu), B = S2(V, pv);
    return { O: So, U: [(A[0] - So[0]) / e, (A[1] - So[1]) / e], W: [(B[0] - So[0]) / e, (B[1] - So[1]) / e] };
  }
  // 국소 단위(1/k 미터, 글자 방향: 아래로 +)를 캔버스 변환으로
  function setAff(g, A, k = 100) { const d = g.d, bx = g.still ? 0 : g.R.x, by = g.still ? 0 : g.R.y + g.sh; g.c.setTransform((d * A.U[0]) / k, (d * A.U[1]) / k, (-d * A.W[0]) / k, (-d * A.W[1]) / k, d * (bx + A.O[0]), d * (by + A.O[1])); }

  // ── 벽 구멍(절개): 바깥벽 면 위 들쭉날쭉한 다각형(시계 방향), 바닥까지 판다 ──
  const HOLE = (() => {
    const R = rng(1404), P = [];
    for (let y = 0; y < 2.45; y += 0.22) P.push([-2.1 + (R() - 0.5) * 0.24, y]);
    for (let x = -2.05; x < 2.05; x += 0.25) P.push([x, 2.6 + (R() - 0.5) * 0.22]);
    for (let y = 2.45; y > 0.05; y -= 0.22) P.push([2.1 + (R() - 0.5) * 0.24, y]);
    P.push([2.1 + (R() - 0.5) * 0.1, 0]);
    return P;
  })();
  const inPoly = (P, x, y) => { let o = false; for (let i = 0, k = P.length - 1; i < P.length; k = i++) { const a = P[i], b = P[k]; if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) o = !o; } return o; };
  const holeW = HOLE.map(([x, y]) => [x, y, ZO]);
  function facadePath(c, V) { c.beginPath(); const ok = addW(c, V, [[-BW, 0, ZO], [BW, 0, ZO], [BW, BH, ZO], [-BW, BH, ZO]]); if (ok) addW(c, V, holeW); return ok; }

  // ── 카메라: 겨냥점 T, 거리 D, 요 a, 숙임 b(>0이면 내려다본다) ──
  const look = (T, D, a, b, ff = FF) => ({ x: T[0] - D * Math.sin(a) * Math.cos(b), y: T[1] + D * Math.sin(b), z: T[2] - D * Math.cos(a) * Math.cos(b), a, b, D, T, ff });
  const mkV = (cm, L) => ({ ...cm, ca: Math.cos(cm.a), sa: Math.sin(cm.a), cb: Math.cos(cm.b), sb: Math.sin(cm.b), f: cm.ff * L.S, cx: L.VW / 2, cy: L.VHu / 2, L });
  // 점들의 화면 상자를 목표 상자(rc)에 맞춘다: 거리로 크기를, 겨냥점을 카메라 오른쪽·위로 밀어 자리를
  function fitCam(pts, a, b, rc, L, ff = FF) {
    let T = [0, 0, 0], D = 3;
    for (const P of pts) for (let i = 0; i < 3; i++) T[i] += P[i] / pts.length;
    const box = (V) => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const P of pts) { const q = P3(V, P); if (q[2] <= NZ) continue; const s = S2(V, q); x0 = Math.min(x0, s[0]); x1 = Math.max(x1, s[0]); y0 = Math.min(y0, s[1]); y1 = Math.max(y1, s[1]); } return [x0, y0, x1, y1]; };
    for (let it = 0; it < 7; it++) {
      let V = mkV(look(T, D, a, b, ff), L), B = box(V);
      D *= Math.max((B[2] - B[0]) / (rc[2] - rc[0]), (B[3] - B[1]) / (rc[3] - rc[1]));
      V = mkV(look(T, D, a, b, ff), L); B = box(V);
      const dx = ((B[0] + B[2] - rc[0] - rc[2]) / 2) * (D / V.f), dy = ((B[1] + B[3] - rc[1] - rc[3]) / 2) * (D / V.f);
      T = [T[0] + dx * V.ca - dy * V.sa * V.sb, T[1] - dy * V.cb, T[2] - dx * V.sa - dy * V.ca * V.sb];
    }
    return look(T, D, a, b, ff);
  }
  const ringPts = (x, r, n, z0 = -1) => { const P = []; for (let i = 0; i < n; i++) { const t = (i / n) * TAU; P.push([x, YC + r * Math.cos(t), Math.max(z0 * r, r * Math.sin(t))]); } return P; };
  function caskPts() {
    const P = ringPts(-HX, RH, 16).concat(ringPts(HX, RH, 16));
    for (const x of [-HL, -0.3, 0, 0.3, HL]) P.push([x, YC + Ro(x), 0], [x, YC - Ro(x), 0], [x, YC, Ro(x)]);
    for (const xc of CHX) P.push([xc - CHW, 0, 0], [xc + CHW, 0, CHZ]);
    return P;
  }
  function endPts(crop) {
    const xa = crop ? 0.37 : HL, P = [];
    for (const x of [-xa, -xa / 2, 0, xa / 2, xa]) P.push([x, YC + Ro(x), 0], [x, 0, 0]);
    P.push([XT + 0.02, 0, ZT - 0.03], [XT - 10.5 * DT, 0, ZT - 0.03]);
    return crop ? P : P.concat(ringPts(-HX, RH, 12), ringPts(HX, RH, 12));
  }
  const bldgPts = () => [[-BW, 0, ZO], [BW, 0, ZO], [-BW - 0.3, BH + 0.3, ZO - 0.5], [BW + 0.3, BH + 0.3, ZO - 0.5], [-BW, BH + RDG, (ZO + ZB) / 2], [BW, BH + RDG, (ZO + ZB) / 2], [-BW, 0, ZO - 1.2], [BW, 0, ZO - 1.2]];
  // 끝 화면의 통 자리: 왼쪽 위 라벨 아래, 큰 수치의 왼쪽이나 아래 가운데 넓은 쪽
  function labBot(sc) { const L = lay(sc); let y = L.port ? 10 : 24; for (const l of sc.st.g4 || []) y += (l.h || 46) + 6; return y; }
  function endRect(sc, L) {
    const W = L.VW, H = L.VHu, m = L.port ? 8 : 24;
    if (!L.live) { const r = [m, 0.06 * H, W - m, H - 6]; r.crop = (r[2] - r[0]) / (r[3] - r[1]) < 1; return r; }
    const gv = sc.gnBox ? sc.gnBox.find((b) => b.el.classList.contains('gv')) : null, lb = labBot(sc) + 12;
    const A = [m, lb, gv ? Math.min(W - m, gv.x - 12) : W - m, H - 8], B = [m, Math.max(lb, gv ? gv.y + gv.h + 12 : 0), W - m, H - 8];
    // 미터당 화면 크기가 큰 쪽: 통 전체를 맞추거나, 마구리를 잘라 단면만 맞춘다(crop: 큰 수치 옆이면 넘친 마구리가 수치와 겹치므로 덜 고른다)
    let best = null, bs = -1;
    for (const r of [A, B]) for (const crop of [false, true]) {
      const w = r[2] - r[0], h = r[3] - r[1], s = crop ? Math.min(w / 0.78, h / 0.85) * (gv && r === A ? 0.8 : 1) : Math.min(w / 0.95, h / 0.85);
      if (s > bs) { bs = s; best = Object.assign(r.slice(), { crop }); }
    }
    return best;
  }
  let KC = { key: '' };
  function keysOf(sc) {
    const L = lay(sc), er = endRect(sc, L), key = L.key + '|' + er.map(Math.round).join(',') + (er.crop ? 'c' : ''); if (KC.key === key) return KC.K;
    const W = L.VW, H = L.VHu;
    const C0 = fitCam(caskPts(), 0.66, 0.2, L.port ? [10, 0.3 * H, W - 10, H - 8] : [0.04 * W, 0.28 * H, 0.62 * W, H - 10], L, FFC);
    const C1 = look(C0.T, C0.D * 0.94, 0.64, 0.19, FFC);
    const ys = YC - (Rn(XM) + Ro(XM)) / 2, C2 = look([XM, ys + 0.002, 0], (FFM * TK) / 0.3, 0, 0.02, FFM), C3 = look([XM + 0.004, ys + 0.001, 0], C2.D * 0.86, 0, 0.01, FFM);
    const MT = [MO[0] + VMAC * MV[0], MO[1] + VMAC * MV[1], 0], C4 = look(MT, FFM * 0.008, 0, 0, FFM), C5 = look([MT[0] + 0.0005 * MU[0], MT[1] + 0.0005 * MU[1], 0], FFM * 0.0077, 0, 0, FFM);
    const C6 = fitCam(bldgPts(), 0.12, -0.035, L.port ? [-0.03 * W, 0.24 * H, 1.03 * W, H - 8] : [0.05 * W, 0.08 * H, 0.95 * W, H - 8], L, FFO), C7 = look(C6.T, C6.D * 0.95, 0.15, -0.03, FFO);
    const C8 = fitCam(endPts(er.crop), 0.2, 0.11, er, L, FFE), C9 = look(C8.T, C8.D * 0.985, 0.21, 0.11, FFE);
    const K = [[0, C0], [0.12, C1], [0.22, C2], [0.34, C3], [0.44, C4], [0.56, C5], [0.66, C6], [0.76, C7], [0.86, C8], [1, C9]];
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
  const outside = (V) => V.z < ZO - 0.02;

  // ── 빛과 색 ──
  function lum(P, n, I0) { const vx = LAMP[0] - P[0], vy = LAMP[1] - P[1], vz = LAMP[2] - P[2], d2 = vx * vx + vy * vy + vz * vz, cs = (vx * n[0] + vy * n[1] + vz * n[2]) / Math.sqrt(d2); return (I0 * Math.max(0, cs)) / Math.max(0.12, d2); }
  const bAt = (P, n) => 0.06 + lum(P, n, 1.5);
  const C3x = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const css = (c, al = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${al})`;
  const OAK = C3x(RGB.cu, RGB.paper, 0.2), OAKD = C3x(RGB.ink, RGB.cu, 0.3), CUT = C3x(RGB.cu, RGB.paper, 0.48), WET = C3x(RGB.ink, RGB.amber, 0.5);
  const STONE = C3x(RGB.ink, RGB.paper, 0.16), EARTH = C3x(RGB.ink, RGB.cu, 0.18), IRON = C3x(RGB.soot, RGB.ink, 0.5), ROOF = C3x(RGB.soot, RGB.ink, 0.6);
  const shade = (base, b, al = 1) => css(C3x(RGB.soot, base, clamp(b)), al);
  const DRY = C3x(CUT, RGB.paper, 0.12), WETS = C3x(RGB.amber, RGB.ink, 0.3);
  const stripCol = (cv, b) => css(C3x(RGB.soot, C3x(DRY, WETS, clamp(cv)), clamp(0.6 + 0.6 * b)));

  // ── 먼 층: 숙성고 안의 어둠(바닥, 벽, 뒷벽 받침의 마구리), 바깥이면 하늘과 땅 ──
  function drawFar(g, V) {
    const c = g.c, L = V.L; g.screen();
    c.fillStyle = PAL.soot; c.fillRect(0, 0, L.VW, L.VH);
    if (outside(V)) {
      const hy = clamp(V.cy - V.f * Math.tan(V.b), 0, L.VH), sk = c.createLinearGradient(0, hy - L.VH, 0, hy);
      sk.addColorStop(0, css(C3x(RGB.ink, RGB.paper, 0.5))); sk.addColorStop(1, css(C3x(RGB.ink, RGB.paper, 0.76)));
      c.fillStyle = sk; c.fillRect(0, 0, L.VW, hy);
      const gd = c.createLinearGradient(0, hy, 0, L.VH); gd.addColorStop(0, css(C3x(RGB.soot, RGB.ink, 0.95))); gd.addColorStop(1, css(C3x(RGB.soot, RGB.ink, 0.45)));
      c.fillStyle = gd; c.fillRect(0, hy, L.VW, L.VH - hy);
    }
    const XW = BW - 0.6, YW = BH - 0.4, fillQ = (pts, base, b) => { if (pathW(c, V, pts)) { c.fillStyle = shade(base, b); c.fill(); } };
    fillQ([[-XW, YW, ZI], [XW, YW, ZI], [XW, YW, ZB], [-XW, YW, ZB]], STONE, 0.1);
    for (const s of [-1, 1]) fillQ([[s * XW, 0, ZI], [s * XW, YW, ZI], [s * XW, YW, ZB], [s * XW, 0, ZB]], STONE, 0.16);
    fillQ([[-XW, 0, ZB], [XW, 0, ZB], [XW, YW, ZB], [-XW, YW, ZB]], STONE, 0.2);
    if (pathW(c, V, [[-XW, 0, ZI], [XW, 0, ZI], [XW, 0, ZB], [-XW, 0, ZB]])) {
      const q = P3(V, [LAMP[0], 0, LAMP[2]]); let fill = shade(EARTH, 0.3);
      if (q[2] > NZ) { const s = S2(V, q), r = (V.f * 2.8) / q[2], gr = c.createRadialGradient(s[0], s[1], 0, s[0], s[1], r); gr.addColorStop(0, shade(EARTH, 1)); gr.addColorStop(1, shade(EARTH, 0.28)); fill = gr; }
      c.fillStyle = fill; c.fill();
    }
    // 뒷벽 받침에 누운 통들의 마구리(등불이 멀어 어둡다)
    for (let t = 0; t < 4; t++) {
      const y = 0.42 + t * 0.66, z = ZB - 0.5;
      fillQ([[-XW, y - 0.35, z + 0.05], [XW, y - 0.35, z + 0.05], [XW, y - 0.31, z + 0.05], [-XW, y - 0.31, z + 0.05]], OAKD, 0.12);
      for (let i = 0; i < 14; i++) { const x = -4.29 + i * 0.66, b = 0.05 + 0.45 * bAt([x, y, z], [0, 0, -1]), P = []; for (let k = 0; k < 16; k++) P.push([x + 0.3 * Math.cos((k / 16) * TAU), y + 0.3 * Math.sin((k / 16) * TAU), z]); fillQ(P, OAKD, b * (0.75 + 0.5 * hash2(i, t + 3))); }
    }
  }

  // ── 가운데 층: 통 단면, 액면, (바깥이면) 벽과 곰팡이 ──
  function drawMid(g, V, sc) {
    const c = g.c, p = sc.pL.mid, out = outside(V); g.screen();
    if (out) { c.save(); c.beginPath(); if (addW(c, V, holeW)) c.clip(); }
    drawShadow(g, V); drawCask(g, V, sc, p); drawTally(g, V, p);
    if (out) { c.restore(); drawFacade(g, V, p); }
    drawMacro(g, V, sc, p);
    g.screen();
  }
  function drawShadow(g, V) { const c = g.c, P = []; for (let i = 0; i < 28; i++) { const t = (i / 28) * TAU; P.push([0.52 * Math.cos(t), 0.002, 0.1 + 0.3 * Math.sin(t)]); } if (pathW(c, V, P)) { c.fillStyle = rgba('soot', 0.5); c.fill(); } }
  function drawCask(g, V, sc, p) {
    const yl = lvl(sc, p), sl = Math.tan((-(g.vel || 0) * 6 * Math.PI) / 180), side = (s) => ((V.x - s * HX) * s > 0 ? 'out' : 'in');
    drawExterior(g, V); drawChockSides(g, V);
    for (const s of [-1, 1]) if (side(s) === 'in') drawHead(g, V, s, 'in', 'back');
    drawInterior(g, V, sc, yl); drawLiquid(g, V, yl, sl); drawStrips(g, V, sc, p, -HL, HL, true);
    for (const s of [-1, 1]) {
      if (side(s) === 'in') drawHead(g, V, s, 'in', 'front');
      else { drawHead(g, V, s, 'out', 'all'); drawStrips(g, V, sc, p, s < 0 ? -HL : HX, s < 0 ? -HX : HL, false); }
    }
    drawScale(g, V, yl);
  }
  // 뒤쪽 반의 바깥 위(높은 카메라에서 단면 너머로 보인다)와 쇠테
  function drawExterior(g, V) {
    const c = g.c, NX = 14, NT = 6, Q = (x, t, r) => [x, YC + r * Math.cos(t), r * Math.sin(t)];
    for (let j = 0; j < NT; j++) {
      const t0 = (j / NT) * (Math.PI / 2), t1 = ((j + 1) / NT) * (Math.PI / 2), tm = (t0 + t1) / 2, n = [0, Math.cos(tm), Math.sin(tm)];
      for (let i = 0; i < NX; i++) {
        const x0 = -HL + (2 * HL * i) / NX, x1 = x0 + (2 * HL) / NX + 0.0006, xm = (x0 + x1) / 2, P = Q(xm, tm, Ro(xm));
        if (!facing(V, P, n)) continue;
        if (pathW(c, V, [Q(x0, t0, Ro(x0)), Q(x1, t0, Ro(x1)), Q(x1, t1, Ro(x1)), Q(x0, t1, Ro(x0))])) { c.fillStyle = shade(OAK, 0.12 + 0.85 * bAt(P, n)); c.fill(); }
      }
      for (const xh of HOOPS) {
        const r = Ro(xh) + HPT, P = Q(xh, tm, r); if (!facing(V, P, n)) continue;
        if (pathW(c, V, [Q(xh - HPW / 2, t0, r), Q(xh + HPW / 2, t0, r), Q(xh + HPW / 2, t1, r), Q(xh - HPW / 2, t1, r)])) { c.fillStyle = shade(IRON, 0.35 + 0.9 * bAt(P, n)); c.fill(); }
      }
    }
  }
  function drawChockSides(g, V) {
    const c = g.c;
    for (const xc of CHX) for (const sd of [-1, 1]) {
      const x = xc + sd * CHW; if ((V.x - x) * sd <= 0) continue;
      const P = [[x, 0, 0], [x, 0, CHZ]], r = Ro(x); for (let i = 8; i >= 0; i--) { const z = (CHZ * i) / 8; P.push([x, YC - Math.sqrt(Math.max(0, r * r - z * z)) - 0.001, z]); }
      if (pathW(c, V, P)) { c.fillStyle = shade(OAKD, 0.2 + 0.8 * bAt([x, 0.1, CHZ / 2], [sd, 0, 0])); c.fill(); }
    }
  }
  // 마구리: face 'out'(바깥면) | 'in'(안쪽 면), half 'back'(z ≥ 0) | 'front'(z ≤ 0) | 'all'
  function drawHead(g, V, s, face, half) {
    const c = g.c, x0 = face === 'out' ? s * HX : s * XI, nx = face === 'out' ? s : -s;
    const [a0, a1] = half === 'back' ? [0, Math.PI] : half === 'front' ? [Math.PI, TAU] : [0, TAU];
    const arc = (x, r, b0, b1, n) => { const P = []; for (let i = 0; i <= n; i++) { const t = b0 + ((b1 - b0) * i) / n; P.push([x, YC + r * Math.cos(t), r * Math.sin(t)]); } return P; };
    if (half !== 'back') for (let i = 0; i < 16; i++) {   // 앞쪽 반의 둘레(널이 걷혀 드러났다)
      const t0 = Math.PI + (Math.PI * i) / 16, t1 = t0 + Math.PI / 16, tm = (t0 + t1) / 2, n = [0, Math.cos(tm), Math.sin(tm)], P = [(s * (HX + XI)) / 2, YC + RH * Math.cos(tm), RH * Math.sin(tm)];
      if (!facing(V, P, n)) continue;
      const Q = (x, t) => [x, YC + RH * Math.cos(t), RH * Math.sin(t)];
      if (pathW(c, V, [Q(s * XI, t0), Q(s * HX, t0), Q(s * HX, t1), Q(s * XI, t1)])) { c.fillStyle = shade(CUT, 0.2 + 0.8 * bAt(P, n)); c.fill(); }
    }
    const b = bAt([x0, YC, 0], [nx, 0, 0]);
    if (pathW(c, V, arc(x0, RH, a0, a1, 44))) { c.fillStyle = shade(OAK, 0.18 + 0.95 * b); c.fill(); }
    c.strokeStyle = css(RGB.soot, 0.5); c.lineWidth = 1; c.beginPath();
    for (const z of SEAMS) { if ((half === 'back' && z < 0) || (half === 'front' && z > 0)) continue; const h = Math.sqrt(RH * RH - z * z); segW(c, V, [x0, YC - h, z], [x0, YC + h, z]); }
    c.stroke();
    if (face !== 'out') return;
    if (s < 0) drawStamp(g, V, x0, b);
    // 마구리 밖으로 나온 널 끝(뒤쪽 반 고리)
    const xe = s * HL, P = arc(xe, Ro(HL), 0, Math.PI, 24).concat(arc(xe, Rn(HL), Math.PI, 0, 24));
    if (pathW(c, V, P)) { c.fillStyle = shade(CUT, 0.2 + 0.8 * bAt([xe, YC, 0], [s, 0, 0])); c.fill(); }
  }
  // 왼쪽 마구리 스텐실: 품명, 채움 날짜(검정일), 분필로 검정일 기준 한 줄
  const fontOK = () => !document.fonts || document.fonts.check('700 40px "Stardos Stencil"');
  const MC = document.createElement('canvas').getContext('2d');
  const wOf = (t, fam, wt) => { MC.font = `${wt} 100px ${fam}`; return MC.measureText(t).width / 100; };
  const chordW = (r, v, h) => { const y = Math.abs(v) + h / 2; return y >= r ? 0 : 2 * Math.sqrt(r * r - y * y); };
  let LY = null;
  function stampLay() {
    const ok = fontOK(); if (LY && LY.ok === ok) return LY;
    const R = RH * 100 * 0.92, lines = [];
    const add = (t, v, cap, o = {}) => { if (!t) return; const fam = o.chalk ? F.chalk : F.sten, wt = o.chalk ? 400 : 700, s0 = o.chalk ? cap : cap / 0.7; lines.push({ t, v, size: Math.min(s0, (chordW(R, v, cap) * 0.88) / Math.max(0.01, wOf(t, fam, wt))), fam, wt, ...o }); };
    if (NEWNM) { const N2 = nmLines(NEWNM); add(N2[0], 14.5, 3.4); if (N2[1]) add(N2[1], 7, 5.6); }
    add(FILLD, -1.5, 3.3);
    const sd = D.copy.EXTRA.standard, k = sd.indexOf('.') + 1;
    add(sd.slice(0, k).trim(), -9.5, 2.4, { chalk: true }); add(sd.slice(k).trim(), -14.5, 2.4, { chalk: true });
    LY = { ok, lines }; return LY;
  }
  function drawStamp(g, V, x0, b) {
    const A = affAt(V, [x0 - 0.001, YC, 0], [0, 0, -1], [0, 1, 0]); if (!A) return;
    const c = g.c, lit = smr(0.1, 0.5, b), ly = stampLay();
    setAff(g, A); c.save(); c.beginPath(); c.arc(0, 0, RH * 100 * 0.97, 0, TAU); c.clip(); c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const ln of ly.lines) { c.font = `${ln.wt} ${ln.size}px ${ln.fam}`; c.fillStyle = ln.chalk ? rgba('paper', 0.8 * (0.35 + 0.65 * lit)) : css(C3x(RGB.soot, RGB.amber, clamp(0.3 + b * 0.9))); c.fillText(ln.t, 0, -ln.v); }
    c.restore(); g.screen();
  }
  // 뒤쪽 반의 안쪽(오목한 널), 물때(가장 낮았던 액면: 되감아도 남는다)
  function drawInterior(g, V, sc, yl) {
    const c = g.c, NT = 12, NX = 10, Q = (x, t) => [x, YC + Rn(x) * Math.cos(t), Rn(x) * Math.sin(t)];
    for (let j = 0; j < NT; j++) {
      const t0 = (j / NT) * Math.PI, t1 = ((j + 1) / NT) * Math.PI, tm = (t0 + t1) / 2, n = [0, -Math.cos(tm), -Math.sin(tm)];
      for (let i = 0; i < NX; i++) {
        const x0 = -XI + (2 * XI * i) / NX, x1 = x0 + (2 * XI) / NX + 0.0006, P = Q((x0 + x1) / 2, tm);
        if (pathW(c, V, [Q(x0, t0), Q(x1, t0), Q(x1, t1), Q(x0, t1)])) { c.fillStyle = shade(P[1] < yl ? C3x(OAKD, WET, 0.5) : OAK, 0.05 + 0.85 * bAt(P, n)); c.fill(); }
      }
    }
    c.strokeStyle = css(RGB.soot, 0.55); c.lineWidth = 1; c.beginPath();
    for (let j = 1; j < NT; j++) { const t = (j / NT) * Math.PI; for (let i = 0; i < NX; i++) { const x0 = -XI + (2 * XI * i) / NX; segW(c, V, Q(x0, t), Q(x0 + (2 * XI) / NX, t)); } }
    c.stroke();
    const pm = sc.pMax || 0, ty = YFULL - uOf(pm);
    if (U && pm > 0.03) {
      const P = []; for (let i = 0; i <= 30; i++) { const x = -XI + (2 * XI * i) / 30, r = Rn(x), dy = ty - YC; if (Math.abs(dy) < r) P.push([x, ty, Math.sqrt(r * r - dy * dy)]); }
      c.strokeStyle = css(C3x(RGB.soot, RGB.amber, 0.35), 0.95); c.lineWidth = 3; c.beginPath(); polyW(c, V, P); c.stroke();
    }
  }
  // 술: 자유 표면(위에서 볼 때)과 단면. 맑은 술이라 뒤의 널과 물때가 비친다
  function drawLiquid(g, V, yl, sl) {
    const c = g.c, N = 26, yx = (x) => yl + sl * x;
    if (V.y > yl + 0.003) {
      const fr = [], bk = [];
      for (let i = 0; i <= N; i++) { const x = -XI + (2 * XI * i) / N, y = Math.min(yx(x), YC + Rn(x)), dy = y - YC, r = Rn(x), zm = Math.abs(dy) < r ? Math.sqrt(r * r - dy * dy) : 0; fr.push([x, y, 0]); bk.push([x, y, zm]); }
      if (pathW(c, V, fr.concat(bk.slice().reverse()))) { c.fillStyle = css(C3x(RGB.amber, RGB.paper, 0.3), 0.8); c.fill(); }
      c.strokeStyle = css(C3x(RGB.amber, RGB.ink, 0.35), 0.9); c.lineWidth = 1.5; c.beginPath(); polyW(c, V, bk); c.stroke();
    }
    const top = [], bot = [];
    for (let i = 0; i <= N; i++) { const x = -XI + (2 * XI * i) / N; top.push([x, Math.min(yx(x), YC + Rn(x)), -0.0004]); bot.push([x, YC - Rn(x), -0.0004]); }
    if (pathW(c, V, top.concat(bot.slice().reverse()))) {
      const qa = P3(V, [0, yl, 0]), qb = P3(V, [0, YC - Rn(0), 0]);
      if (qa[2] > NZ && qb[2] > NZ) {
        const a = S2(V, qa), b = S2(V, qb), gr = c.createLinearGradient(a[0], a[1], b[0], b[1]);
        gr.addColorStop(0, css(C3x(RGB.amber, RGB.paper, 0.1), 0.6)); gr.addColorStop(1, css(C3x(RGB.amber, RGB.ink, 0.5), 0.88)); c.fillStyle = gr;
      } else c.fillStyle = css(RGB.amber, 0.75);
      c.fill();
      c.strokeStyle = css(C3x(RGB.amber, RGB.paper, 0.5), 0.95); c.lineWidth = 1.5; c.beginPath(); polyW(c, V, top); c.stroke();
    }
  }
  // 널 단면(위·아래): 안쪽에서 바깥으로 스민 농도 띠. 위 널은 김에만 닿아 c0이 절반
  function drawStrips(g, V, sc, p, xa, xb, extra) {
    const c = g.c, t = tOf(sc, p), N = Math.max(2, Math.round((32 * (xb - xa)) / (2 * HL)));
    for (const sg of [-1, 1]) {
      const c0 = sg > 0 ? 0.5 : 1;
      for (let i = 0; i < N; i++) {
        const x0 = xa + ((xb - xa) * i) / N, x1 = xa + ((xb - xa) * (i + 1)) / N + 0.0004, xm = (x0 + x1) / 2;
        const qi = [xm, YC + sg * Rn(xm), 0], A = P3(V, qi), B = P3(V, [xm, YC + sg * Ro(xm), 0]); if (A[2] <= NZ || B[2] <= NZ) continue;
        if (!pathW(c, V, [[x0, YC + sg * Rn(x0), 0], [x1, YC + sg * Rn(x1), 0], [x1, YC + sg * Ro(x1), 0], [x0, YC + sg * Ro(x0), 0]])) continue;
        const sa = S2(V, A), sb = S2(V, B), gr = c.createLinearGradient(sa[0], sa[1], sb[0], sb[1]), bb = bAt(qi, [0, 0, -1]);
        for (let k = 0; k <= 6; k++) gr.addColorStop(k / 6, stripCol(c0 * cOf((k / 6) * TK, t), bb));
        c.fillStyle = gr; c.fill();
      }
    }
    if (!extra) return;
    const gA = smr(0.6, 0.25, Math.abs(V.z));
    if (gA > 0.01) {
      const R = rng(1408); c.strokeStyle = css(RGB.ink, 0.2 * gA); c.lineWidth = 1; c.beginPath();
      for (let i = 0; i < 9; i++) { const f = (i + 0.3 + 0.5 * R()) / 9.2, ph = 6 * R(); for (const sg of [-1, 1]) { const P = []; for (let k = 0; k <= 48; k++) { const x = -XI + (2 * XI * k) / 48; P.push([x, YC + sg * (Rn(x) + f * TK + 0.0007 * Math.sin(x * 23 + ph)), -0.0002]); } polyW(c, V, P); } }
      c.stroke();
    }
    c.fillStyle = shade(IRON, 0.6);
    for (const xh of HOOPS) for (const sg of [-1, 1]) { const y0 = YC + sg * Ro(xh), y1 = y0 + sg * HPT; if (pathW(c, V, [[xh - HPW / 2, y0, 0], [xh + HPW / 2, y0, 0], [xh + HPW / 2, y1, 0], [xh - HPW / 2, y1, 0]])) c.fill(); }
    for (const xc of CHX) { const x0 = xc - CHW, x1 = xc + CHW; if (pathW(c, V, [[x0, 0, 0], [x1, 0, 0], [x1, YC - Ro(x1), 0], [x0, YC - Ro(x0), 0]])) { c.fillStyle = shade(C3x(OAKD, CUT, 0.35), 0.25 + 0.8 * bAt([xc, 0.08, 0], [0, 0, -1])); c.fill(); } }
    // 아래 널의 반 농도 선(설명용, 널 단면을 볼 때만)
    const pm = sc.pL.mid; if (pm < 0.15 || pm > 0.45) return;
    const dd = d50(tOf(sc, pm)); c.save(); c.setLineDash([4, 4]); c.strokeStyle = rgba('paper', 0.85 * smr(0.15, 0.2, pm) * smr(0.45, 0.4, pm)); c.lineWidth = 1.3; c.beginPath();
    const P = []; for (let i = 0; i <= 30; i++) { const x = -XI + (2 * XI * i) / 30; P.push([x, YC - Rn(x) - dd, -0.0003]); } polyW(c, V, P); c.stroke(); c.restore();
  }
  // 달 눈금(분필, 단면 위): 가득 찬 액면이 0, 한 칸 1개월. 술에 잠긴 눈금은 흐리다
  function drawScale(g, V, yl) {
    const c = g.c, z = -0.0015, n = MON != null ? MON : 6, blank = MON == null;
    c.lineCap = 'round'; c.strokeStyle = rgba('paper', 0.8); c.lineWidth = 1.6; c.beginPath(); segW(c, V, [XS, YFULL, z], [XS, YFULL - n * TICK, z]); c.stroke();
    for (let k = 0; k <= n; k++) {
      const y = YFULL - k * TICK, sub = y < yl - 0.003;
      c.strokeStyle = rgba('paper', sub ? 0.32 : 0.9); c.lineWidth = 1.6; c.beginPath(); segW(c, V, [XS, y, z], [XS + (k === n ? 0.03 : 0.018), y, z]); c.stroke();
      if (blank) continue;
      const A = affAt(V, [XS - 0.008, y, z], [1, 0, 0], [0, 1, 0]); if (!A) continue;
      setAff(g, A); c.font = `400 ${TICK * 100 * 0.62}px ${F.chalk}`; c.textAlign = 'right'; c.textBaseline = 'middle'; c.fillStyle = rgba('paper', sub ? 0.38 : 0.92);
      c.fillText(k === n ? `${k}개월` : String(k), 0, 0); g.screen();
    }
  }
  // 고임목 옆 분필 눈금: 3번 − 조사일을 한 칸 30일로(이후면 점선 화살)
  function drawTally(g, V, p) {
    if (UNTIL == null) return;
    const a = smr(0.84, 0.88, p); if (a <= 0) return;
    const c = g.c, n = UNTIL / 30, y = 0.002;
    c.save(); c.globalAlpha = a; c.strokeStyle = CHALK; c.lineWidth = 1.8; c.lineCap = 'round'; c.beginPath();
    segW(c, V, [XT, y, ZT], [XT - n * DT, y, ZT]);
    for (let k = 0; k <= Math.floor(n); k++) { const x = XT - k * DT; segW(c, V, [x, y, ZT - 0.022], [x, y, ZT + 0.022]); }
    if (n % 1) { const x = XT - n * DT; segW(c, V, [x, y, ZT - 0.011], [x, y, ZT + 0.011]); }
    c.stroke();
    if (AFTER3) {
      const x0 = XT - n * DT, x1 = x0 - 0.07; c.setLineDash([3, 3]); c.beginPath(); segW(c, V, [x0, y, ZT], [x1, y, ZT]); c.stroke(); c.setLineDash([]);
      c.beginPath(); segW(c, V, [x1 + 0.016, y, ZT - 0.013], [x1, y, ZT]); segW(c, V, [x1, y, ZT], [x1 + 0.016, y, ZT + 0.013]); c.stroke();
    }
    c.restore();
  }

  // ── 바깥벽: 밝은 회벽, 큰 문과 창, 구멍의 돌 단면, 처마와 지붕, 처마 밑부터 내려오는 검은 곰팡이 ──
  function drawFacade(g, V, p) {
    const c = g.c;
    if (facadePath(c, V)) {
      const a = S2(V, P3(V, [0, BH, ZO])), b = S2(V, P3(V, [0, 0, ZO])), gr = c.createLinearGradient(a[0], a[1], b[0], b[1]);
      gr.addColorStop(0, css(C3x(RGB.ink, RGB.paper, 0.72))); gr.addColorStop(0.1, css(C3x(RGB.ink, RGB.paper, 0.93))); gr.addColorStop(1, css(C3x(RGB.ink, RGB.paper, 0.86)));
      c.fillStyle = gr; c.fill('evenodd');
    }
    const z = ZO - 0.002, fillC = (pts, col) => { if (pathW(c, V, pts)) { c.fillStyle = col; c.fill(); } };
    fillC([[2.9, 0, z], [4.5, 0, z], [4.5, 3.1, z], [2.9, 3.1, z]], shade(OAKD, 0.55));
    c.strokeStyle = css(RGB.soot, 0.6); c.lineWidth = 1; c.beginPath(); for (let x = 3.1; x < 4.5; x += 0.2) segW(c, V, [x, 0, z - 0.001], [x, 3.1, z - 0.001]); c.stroke();
    for (const x of [-4.4, -1.2, 1.2, 4.0]) {
      fillC([[x - 0.25, 3.9, z], [x + 0.25, 3.9, z], [x + 0.25, 4.7, z], [x - 0.25, 4.7, z]], css(RGB.soot));
      c.strokeStyle = css(C3x(RGB.ink, RGB.paper, 0.4)); c.lineWidth = 1; c.beginPath(); for (const dx of [-0.12, 0, 0.12]) segW(c, V, [x + dx, 3.9, z - 0.001], [x + dx, 4.7, z - 0.001]); c.stroke();
    }
    // 구멍 옆면: 벽 두께의 돌 단면(카메라를 향한 것만)
    for (let i = 0; i < HOLE.length; i++) {
      const A = HOLE[i], B = HOLE[(i + 1) % HOLE.length], dx = B[0] - A[0], dy = B[1] - A[1], nl = Math.hypot(dx, dy), n = [dy / nl, -dx / nl, 0];
      if (!facing(V, [A[0], A[1], ZO], n)) continue;
      fillC([[A[0], A[1], ZO], [B[0], B[1], ZO], [B[0], B[1], ZI], [A[0], A[1], ZI]], shade(STONE, 0.5 + 0.45 * Math.max(0, -0.45 * n[0] + 0.85 * n[1])));
    }
    c.strokeStyle = css(RGB.soot, 0.7); c.lineWidth = 1.5; c.beginPath(); polyW(c, V, holeW.concat([holeW[0]])); c.stroke();
    drawMold(g, V, p);
    // 처마 밑면, 처마널, 지붕(카메라가 지붕면 위에 있을 때)
    const E0 = ZO - 0.5, x0 = -BW - 0.3, x1 = BW + 0.3, rz = (ZO + ZB) / 2;
    if (V.y < BH) fillC([[x0, BH, E0], [x1, BH, E0], [x1, BH, ZO], [x0, BH, ZO]], shade(OAKD, 0.22));
    const rn = [0, rz - E0, -(RDG - 0.3)], rl = Math.hypot(rn[1], rn[2]);
    if (facing(V, [0, BH + 0.3, E0], [0, rn[1] / rl, rn[2] / rl])) {
      fillC([[x0, BH + 0.3, E0], [x1, BH + 0.3, E0], [x1, BH + RDG, rz], [x0, BH + RDG, rz]], css(ROOF));
      c.strokeStyle = css(RGB.ink, 0.6); c.lineWidth = 1; c.beginPath();
      for (let k = 1; k < 8; k++) { const t = k / 8; segW(c, V, [x0, BH + 0.3 + (RDG - 0.3) * t, E0 + (rz - E0) * t], [x1, BH + 0.3 + (RDG - 0.3) * t, E0 + (rz - E0) * t]); }
      c.stroke();
    }
    fillC([[x0, BH, E0], [x1, BH, E0], [x1, BH + 0.3, E0], [x0, BH + 0.3, E0]], shade(OAKD, 0.42));
    g.screen();
  }
  // 곰팡이: 320×180 격자의 이든 성장(고정 시드). 처마 밑 두 줄의 씨에서 시작해 위쪽에 무게를 두고 자란다.
  // 칸마다 자란 차례가 곧 켜지는 p다. 되감으면 차례의 거꾸로 꺼진다
  const MG = { W: 320, H: 180 }, moldP = (r) => 0.58 + 0.3 * r;
  let MOLD = null;
  function moldOf() {
    if (MOLD) return MOLD;
    const GW = MG.W, GH = MG.H, cs = (2 * BW) / GW, y1 = BH - 0.02, R = rng(1414), on = new Float32Array(GW * GH).fill(9), den = new Float32Array(GW * GH), st = new Uint8Array(GW * GH), FR = [];
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) { const k = j * GW + i, x = -BW + (i + 0.5) * cs, y = y1 - (j + 0.5) * cs; den[k] = 0.62 + 0.38 * R(); if (y < 0.03 || inPoly(HOLE, x, y)) st[k] = 3; }
    const streak = new Float32Array(GW); { let a = 0; for (let i = 0; i < GW; i++) { a = a * 0.86 + (R() - 0.5) * 0.7; streak[i] = clamp(0.5 + a); } }
    const push = (k) => { if (st[k] === 0) { st[k] = 1; FR.push(k); } };
    for (let s = 0; s < 60; s++) push(Math.floor(R() * GW) + GW * Math.floor(R() * 2));
    const K = 24000; let n = 0, guard = 0;
    while (n < K && FR.length && guard++ < 3e6) {
      const ix = Math.floor(R() * FR.length), k = FR[ix], i = k % GW, j = (k / GW) | 0;
      if (R() > 0.04 + 0.96 * Math.exp(-j / (28 + 60 * streak[i]))) continue;
      FR[ix] = FR[FR.length - 1]; FR.pop(); st[k] = 2; on[k] = n / K; n++;
      if (i > 0) push(k - 1); if (i < GW - 1) push(k + 1); if (j > 0) push(k - GW); if (j < GH - 1) push(k + GW);
    }
    const cv = document.createElement('canvas'); cv.width = GW; cv.height = GH;
    MOLD = { GW, GH, cs, y1, y0: y1 - GH * cs, on, den, cv, ctx: cv.getContext('2d'), img: null, p: -1, n };
    return MOLD;
  }
  function moldImg(p) {
    const M = moldOf(); if (Math.abs(M.p - p) < 0.0004) return M; M.p = p;
    if (!M.img) M.img = M.ctx.createImageData(M.GW, M.GH);
    const d = M.img.data, s = RGB.soot;
    for (let k = 0; k < M.GW * M.GH; k++) { const r = M.on[k], a = r <= 1 ? clamp((p - moldP(r)) / 0.012) : 0, o = k * 4; d[o] = s[0]; d[o + 1] = s[1]; d[o + 2] = s[2]; d[o + 3] = (a * M.den[k] * 255) | 0; }
    M.ctx.putImageData(M.img, 0, 0); return M;
  }
  function drawMold(g, V, p) {
    if (p < moldP(0)) return;
    const M = moldImg(p), c = g.c, n = 8, sw = M.GW / n, d = g.d, bx = g.still ? 0 : g.R.x, by = g.still ? 0 : g.R.y + g.sh, z = ZO - 0.003;
    c.save(); if (!facadePath(c, V)) { c.restore(); return; } c.clip('evenodd'); c.imageSmoothingEnabled = true;
    for (let s = 0; s < n; s++) {
      const xa = -BW + s * sw * M.cs, xb = xa + sw * M.cs, A = P3(V, [xa, M.y1, z]), B = P3(V, [xb, M.y1, z]), C = P3(V, [xa, M.y0, z]);
      if (A[2] <= NZ || B[2] <= NZ || C[2] <= NZ) continue;
      const a = S2(V, A), b = S2(V, B), cc = S2(V, C);
      c.setTransform((d * (b[0] - a[0])) / sw, (d * (b[1] - a[1])) / sw, (d * (cc[0] - a[0])) / M.GH, (d * (cc[1] - a[1])) / M.GH, d * (bx + a[0]), d * (by + a[1]));
      c.drawImage(M.cv, s * sw, 0, Math.min(sw + 0.6, M.GW - s * sw), M.GH, 0, 0, Math.min(sw + 0.6, M.GW - s * sw), M.GH);
    }
    c.restore(); g.screen();
  }

  // ── 접사: 아래 널의 결(국소 mm: u 결 방향, v 안쪽 면에서 바깥으로). 열린 물관은 선단이 닿으면 술로 차고,
  // 틸로스로 막힌 물관은 마른 거품 사슬로 남는다 ──
  let WOOD = null;
  function woodOf() {
    if (WOOD) return WOOD;
    const R = rng(1406), ves = [], rays = [], big = [], fib = [];
    for (let vb = 0.9; vb < 26.5; vb += 1.9 + 0.7 * R()) {
      const rows = 2 + (R() < 0.5 ? 1 : 0);
      for (let r = 0; r < rows; r++) {
        const v = vb + r * 0.42 + (R() - 0.5) * 0.15;
        for (let u = -17 + R() * 2; u < 17;) {
          const len = 2 + 5 * R(), dd = 0.2 + 0.16 * R(), plug = R() < 0.7, bub = [];
          if (plug) for (let s = u + dd * 0.5; s < u + len - dd * 0.4; s += dd * (0.55 + 0.4 * R())) bub.push([s, (R() - 0.5) * dd * 0.22, dd * (0.34 + 0.14 * R())]);
          ves.push({ u0: u, u1: u + len, v, d: dd, plug, bub });
          u += len + 0.3 + 1.6 * R();
        }
      }
    }
    for (let i = 0; i < 3800; i++) rays.push([-17 + 34 * R(), 27 * R(), 0.15 + 0.4 * R(), 0.012 + 0.02 * R()]);
    for (let i = 0; i < 11; i++) big.push([-17 + 34 * R(), 1 + 25 * R(), 3 + 6 * R(), 0.25 + 0.2 * R()]);
    for (let v = 0; v < 27; v += 0.06 + 0.06 * R()) fib.push([v, (R() - 0.5) * 0.004]);
    WOOD = { ves, rays, big, fib }; return WOOD;
  }
  function lensP(c, x, y, w, h) { c.moveTo(x - w / 2, y); c.quadraticCurveTo(x, y - h, x + w / 2, y); c.quadraticCurveTo(x, y + h, x - w / 2, y); }
  function capsule(c, a, b, v, r) { c.beginPath(); c.moveTo(a + r, v - r); c.lineTo(b - r, v - r); c.arc(b - r, v, r, -Math.PI / 2, Math.PI / 2); c.lineTo(a + r, v + r); c.arc(a + r, v, r, Math.PI / 2, (3 * Math.PI) / 2); c.closePath(); }
  function drawMacro(g, V, sc, p) {
    const mA = smr(0.05, 0.018, Math.abs(V.z)) * (Math.abs(V.a) < 0.3 && V.z < 0 ? 1 : 0); if (mA <= 0.003) return;
    const A = affAt(V, MO, MU, MV); if (!A) return;
    const c = g.c, W = woodOf(), L = V.L, d = g.d, bx = g.still ? 0 : g.R.x, by = g.still ? 0 : g.R.y + g.sh, k = 1000;
    const det = A.U[0] * A.W[1] - A.U[1] * A.W[0]; if (Math.abs(det) < 1e-9) return;
    const toL = (sx, sy) => { const x = sx - A.O[0], y = sy - A.O[1]; return [((x * A.W[1] - y * A.W[0]) / det) * k, ((A.U[0] * y - A.U[1] * x) / det) * k]; };
    let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
    for (const [sx, sy] of [[0, 0], [L.VW, 0], [0, L.VH], [L.VW, L.VH]]) { const q = toL(sx, sy); u0 = Math.min(u0, q[0]); u1 = Math.max(u1, q[0]); v0 = Math.min(v0, q[1]); v1 = Math.max(v1, q[1]); }
    u0 = Math.max(u0, -16.5); u1 = Math.min(u1, 16.5); const va = Math.max(v0, 0), vb = Math.min(v1, TK * k);
    if (u1 <= u0 || vb <= va) return;
    const F50 = d50(tOf(sc, p)) * k, vf = (u) => F50 * (1 + 0.028 * Math.sin(0.9 * u + 1.3) + 0.016 * Math.sin(2.3 * u + 0.4) + 0.008 * Math.sin(5.1 * u));
    const hb = clamp(bAt(MO, [0, 0, -1]) * 1.1), inU = (a, b) => b > u0 - 0.5 && a < u1 + 0.5;
    c.setTransform((d * A.U[0]) / k, (d * A.U[1]) / k, (d * A.W[0]) / k, (d * A.W[1]) / k, d * (bx + A.O[0]), d * (by + A.O[1]));
    c.save(); c.beginPath(); c.rect(u0, va, u1 - u0, vb - va); c.clip(); c.globalAlpha = mA;
    c.fillStyle = shade(DRY, 0.62 + 0.5 * hb); c.fillRect(u0, va, u1 - u0, vb - va);
    c.strokeStyle = css(RGB.ink, 0.12); c.lineWidth = 0.012; c.beginPath();
    for (const [v, sk] of W.fib) if (v > va - 0.2 && v < vb + 0.2) { c.moveTo(u0, v + sk * u0); c.lineTo(u1, v + sk * u1); }
    c.stroke();
    const wetPath = () => { c.beginPath(); c.moveTo(u0 - 1, va - 1); for (let i = 0; i <= 160; i++) { const u = u0 - 1 + ((u1 - u0 + 2) * i) / 160; c.lineTo(u, vf(u)); } c.lineTo(u1 + 1, va - 1); c.closePath(); };
    const wg = c.createLinearGradient(0, 0, 0, F50 * 1.1); wg.addColorStop(0, css(WETS, 0.72)); wg.addColorStop(1, css(C3x(RGB.amber, RGB.ink, 0.2), 0.5));
    wetPath(); c.fillStyle = wg; c.fill();
    const rayPath = () => { c.beginPath(); for (const [u, v, l, w] of W.rays) if (inU(u, u) && v > va - 0.1 && v < vb + 0.1) lensP(c, u, v, l, w); for (const [u, v, l, w] of W.big) if (inU(u - l / 2, u + l / 2) && v > va - 0.5 && v < vb + 0.5) lensP(c, u, v, l, w); };
    rayPath(); c.fillStyle = css(RGB.ink, 0.17); c.fill(); c.strokeStyle = css(RGB.ink, 0.32); c.lineWidth = 0.01; c.stroke();
    for (const q of W.ves) {
      if (!inU(q.u0, q.u1) || q.v < va - 0.5 || q.v > vb + 0.5) continue;
      const r = q.d / 2, wet = q.v - r < Math.max(vf(q.u0), vf(q.u1), vf((q.u0 + q.u1) / 2));
      capsule(c, q.u0, q.u1, q.v, r);
      if (q.plug) {
        c.fillStyle = css(C3x(DRY, RGB.ink, 0.4)); c.fill();
        c.fillStyle = css(C3x(DRY, RGB.ink, 0.14)); c.strokeStyle = css(RGB.ink, 0.5); c.lineWidth = 0.008; c.beginPath();
        for (const [s, dv, br] of q.bub) { c.moveTo(s + br, q.v + dv); c.ellipse(s, q.v + dv, br, br * 0.8, 0, 0, TAU); }
        c.fill(); c.stroke();
      } else if (wet) {
        c.fillStyle = css(C3x(RGB.amber, RGB.ink, 0.22), 0.95); c.fill();
        c.strokeStyle = css(C3x(RGB.amber, RGB.paper, 0.55), 0.85); c.lineWidth = 0.02; c.beginPath(); c.moveTo(q.u0 + r, q.v - r * 0.45); c.lineTo(q.u1 - r, q.v - r * 0.45); c.stroke();
      } else { c.fillStyle = css(RGB.ink, 0.5); c.fill(); }
    }
    c.strokeStyle = css(C3x(RGB.amber, RGB.ink, 0.45), 0.95); c.lineWidth = 0.03; c.beginPath();
    for (let i = 0; i <= 200; i++) { const u = u0 + ((u1 - u0) * i) / 200; i ? c.lineTo(u, vf(u)) : c.moveTo(u, vf(u)); }
    c.stroke();
    c.restore(); g.screen();
  }

  // ── 가까운 층: 두드림 파형, 높이 표시, (정지 그림이면) 분필 네 줄 ──
  // 감쇠 진동 y = A e^(−ζωt) sin(ω_d t): 빈 윗공간 ζ 0.03은 오래 울리고, 찬 곳 ζ 0.25는 곧 잦아든다(설명용)
  function drawKnock(g, V, sc) {
    const k = sc.st.kn; if (!k) return;
    const age = g.still ? 1.2 : E.t - k.t0; if (age > 3.5) return;
    const al = g.still ? 1 : 1 - smr(2.5, 3.5, age), tm = Math.min(1, age), zeta = k.wet ? 0.25 : 0.03, w = TAU * 12, wd = w * Math.sqrt(1 - zeta * zeta), z = -0.004;
    const zs = (x, y) => Math.sqrt(Math.max(0, Rn(x) * Rn(x) - (y - YC) * (y - YC))) - 0.003;
    const c = g.c, P = []; for (let i = 0; i <= 240; i++) { const tau = (i / 240) * tm, x = KX - 0.66 * tau, y = k.y + 0.022 * Math.exp(-zeta * w * tau) * Math.sin(wd * tau); P.push([x, y, zs(x, y)]); }
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = rgba('paper', 0.92 * al); c.lineWidth = 2.2; c.beginPath(); polyW(c, V, P); c.stroke();
    c.lineWidth = 3; c.beginPath(); segW(c, V, [KX + 0.012, k.y - 0.03, z], [KX + 0.012, k.y + 0.03, z]); c.stroke(); c.restore();
  }
  function drawMarker(g, V, sc) {
    const st = sc.st; if (!st.grab || g.still) return;
    const y = lerp(YC - Rn(KX) + 0.015, YC + Rn(KX) - 0.015, st.kh), c = g.c, z = -0.006;
    c.save(); c.strokeStyle = CHALK; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); segW(c, V, [KX + 0.07, y, z], [KX - 0.03, y, z]); segW(c, V, [KX - 0.03, y, z], [KX - 0.012, y + 0.012, z]); segW(c, V, [KX - 0.03, y, z], [KX - 0.012, y - 0.012, z]); c.stroke(); c.restore();
  }
  // 빈 윗공간 상자(최종 액면 기준, 화면 px): 달 눈금 오른쪽에서 두드리는 자리 앞까지
  function headRect(V) {
    const yl = YFULL - (U || 0.27), xa = XS + 0.055, xb = KX - 0.07, ya = YC + Rn(0.3) - 0.008, yb = yl + 0.008;
    const S = [[xa, ya], [xb, ya], [xa, yb], [xb, yb]].map(([x, y]) => { const q = P3(V, [x, y, 0]); return q[2] > NZ ? S2(V, q) : null; });
    if (S.some((s) => !s)) return null;
    let x0 = Math.max(S[0][0], S[2][0]), x1 = Math.min(S[1][0], S[3][0]), y0 = Math.max(S[0][1], S[1][1]), y1 = Math.min(S[2][1], S[3][1]);
    // 내려다보면 술의 자유 표면 뒤 가장자리가 단면의 액면보다 위에 보인다: 그 위까지만 쓴다
    for (const x of [xa, xb]) { const r = Rn(x), z = Math.sqrt(Math.max(0, r * r - (yl - YC) * (yl - YC))), q = P3(V, [x, yl + 0.006, z]); if (q[2] > NZ) y1 = Math.min(y1, S2(V, q)[1]); }
    return x1 - x0 > 20 && y1 - y0 > 20 ? [x0, y0, x1 - x0, y1 - y0] : null;
  }
  function drawChalk(g, V, p) {
    const r = p >= 0.86 ? headRect(V) : null; if (!r) return;
    const c = g.c, LH = 1.15, n = HEAD4.length * LH + SEAL * 0.8, f0 = Math.min(30, r[3] / (n + 0.3));
    c.font = `400 ${f0}px ${F.chalk}`; let mw = 1; for (const t of HEAD4) mw = Math.max(mw, c.measureText(t).width);
    const fs = f0 * Math.min(1, (r[2] - 10) / mw), y0 = r[1] + (r[3] - n * fs) / 2;
    c.font = `400 ${fs}px ${F.chalk}`; c.fillStyle = CHALK; c.textBaseline = 'top'; c.textAlign = 'left';
    HEAD4.forEach((t, i) => c.fillText(t, r[0] + 5, y0 + i * fs * LH));
    c.strokeStyle = CHALK; c.lineWidth = Math.max(1, fs * 0.08);
    for (let j = 0; j < SEAL; j++) { const y = y0 + HEAD4.length * fs * LH + j * fs * 0.8 + fs * 0.65; c.beginPath(); c.moveTo(r[0] + 5, y); c.lineTo(r[0] + 5 + fs * 9, y); c.stroke(); }
  }
  function vignette(g, V) {
    const c = g.c, L = V.L; g.screen();
    const gr = c.createRadialGradient(L.VW / 2, L.VHu / 2, L.S * 0.35, L.VW / 2, L.VHu / 2, Math.hypot(L.VW, L.VHu) * 0.62);
    gr.addColorStop(0, rgba('soot', 0)); gr.addColorStop(1, rgba('soot', 0.5)); c.fillStyle = gr; c.fillRect(0, 0, L.VW, L.VH);
  }

  // ── 손: 통 옆면 두드리기 ──
  const KLAB = '통 옆면 두드리기';
  const khY = (kh) => lerp(YC - Rn(KX) + 0.015, YC + Rn(KX) - 0.015, clamp(kh));
  function hotGeo(sc) {
    const V = Vof(sc), a = P3(V, [KX, YC - Rn(KX) + 0.01, -0.01]), b = P3(V, [KX, YC + Rn(KX) - 0.01, -0.01]);
    if (a[2] <= 0.05 || b[2] <= 0.05) return null;
    const sa = S2(V, a), sb = S2(V, b); return { x: (sa[0] + sb[0]) / 2, y0: Math.min(sa[1], sb[1]), y1: Math.max(sa[1], sb[1]) };
  }
  function hotOn(sc, p) { const G = sc.st.hg, L = lay(sc); return (p < 0.16 || p > 0.84) && !!G && G.y1 - G.y0 > 70 && G.x > 0 && G.x < L.VW; }   // 화면 가장자리에 걸리면 엔진이 안으로 민다
  // 누른 화면 높이 → 통 높이(단면의 세로줄을 반으로 갈라 찾는다)
  function khAt(sc, cy) {
    const V = Vof(sc), y = cy - sc.stage.getBoundingClientRect().top, sy = (w) => S2(V, P3(V, [KX, w, -0.01]))[1];
    let lo = khY(0), hi = khY(1); for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (sy(m) > y) lo = m; else hi = m; }
    return clamp(((lo + hi) / 2 - khY(0)) / (khY(1) - khY(0)));
  }
  function knock(sc, kh) {
    const st = sc.st, y = khY(kh), wet = y < lvl(sc, sc.pL.mid);
    st.kn = { t0: E.t, y, wet }; st.dirty = true;
    st.say.textContent = wet ? '찬 곳을 두드림: 곧 잦아드는 파형' : '빈 윗공간을 두드림: 오래 울리는 파형';
  }

  // ── 라벨 쌓기(넘치면 위로 민다) ──
  function stackOf(sc, labs, y0) {
    const ys = []; let y = y0;
    for (const l of labs) { if (l.vis && !l.vis(sc.pL.mid, sc)) { ys.push(null); continue; } ys.push(y); y += (l.h || 30) + 6; }
    const L = lay(sc), over = y - (L.VHu - 6); if (over > 0) for (let i = 0; i < ys.length; i++) if (ys[i] != null) ys[i] -= over;
    return ys;
  }
  function group(sc, labs, pos) { labs.forEach((l, i) => { l.sx = () => pos(sc).x; l.sy = () => { const y = stackOf(sc, labs, pos(sc).y)[i]; return y == null ? -1e4 : y; }; }); }

  SC['S-14'] = {
    init(sc) {
      const st = sc.st, lit = (a, b) => (p) => p > a && p < b, corner = () => ({ x: lay(sc).port ? 10 : 24, y: lay(sc).port ? 10 : 24 });
      st.kh = 0.8; st.kn = null; st.grab = false; sc.noCtl = true;   // 손잡이 상자가 없어 폰에서도 잔 줄 위까지 쓴다
      // 가득 찬 통: 채움 날짜, 검정일 기준 한 줄, 액면 곡선
      const g0 = [
        addLab(sc, llab(`채움 날짜 ${FILLD}`, 'S-13에서 마구리에 찍힌 검정일'), { cls: 's14v', vis: lit(-1, 0.2) }),
        addLab(sc, `<span class="lab r s14std" data-t="body">${esc(D.copy.EXTRA.standard)}</span>`, { cls: 'wide', vis: lit(-1, 0.2) }),
        addLab(sc, ilab('액면 u = U × (1 − (1 − a)ⁿ) ÷ (1 − (1 − a)ᴺ), n = p × N'), { cls: 'wide s14r', vis: lit(-1, 0.2) })];
      group(sc, g0, corner);
      // 널 단면
      const g1 = [
        addLab(sc, rlab('아래 널 단면 · 위는 술, 아래는 숙성고 공기'), { cls: 'wide s14r', vis: lit(0.2, 0.42) }),
        addLab(sc, ilab('널 속 농도 c(x) = c0 × erfc(x ÷ (2√(D × t))) · 점선 = c0의 절반'), { cls: 'wide s14r', vis: lit(0.2, 0.42) })];
      group(sc, g1, corner);
      // 접사, 바깥벽(왼쪽 아래)
      st.lmac = addLab(sc, '<span class="lab plate">물관과 틸로스<small>열린 물관, 틸로스로 막힌 물관, 스며드는 선단</small></span>', { cls: 'wide', vis: lit(0.42, 0.6) });
      st.lout = addLab(sc, '<span class="lab plate">숙성고 바깥벽<small>처마 밑부터 내려온 검은 곰팡이</small></span>' + ilab('곰팡이 = 320×180 격자의 이든 성장 · 칸마다 켜지는 p는 고정 시드'), { cls: 'wide s14r', vis: lit(0.6, 0.84) });
      for (const l of [st.lmac, st.lout]) { l.sx = () => corner().x; l.sy = () => lay(sc).VHu - (l.h || 80) - 12; }
      // 두드림(오른쪽 아래, 울리는 동안)
      st.lk = addLab(sc, ilab('두드림 y = A × e^(−ζωt) × sin(ω_d t) · 감쇠비 ζ: 빈 윗공간 0.03, 찬 곳 0.25'), { cls: 'wide s14r', vis: (p, s) => !!s.st.kn && E.t - s.st.kn.t0 < 3.5 && (p < 0.16 || p > 0.84) });
      st.lk.sx = () => lay(sc).VW - (st.lk.w || 300) - corner().x; st.lk.sy = () => lay(sc).VHu - (st.lk.h || 40) - 12;
      // 낮아진 액면: 2번, 3번 − 조사일, 24번, 검정일
      const g4 = [
        addLab(sc, isFilled(2) ? vlab(2, `증류 마감일 ${CELL(2).show}`, { sub: '달 눈금 0 · 한 칸 = 1개월' }) : ulab('증류 마감일', '2번 빈 병 · 달 눈금이 비었다'), { cls: 's14v', vis: lit(0.84, 1.01) }),
        addLab(sc, UNTIL != null ? dlab(`${UNTIL}일${AFTER3 ? ' 이상' : ''}`, '3번 − 조사일', { sub: '고임목 옆 분필 눈금 · 한 칸 = 30일' }) : ulab('출고 종료까지', '3번 빈 병'), { cls: 's14v', vis: lit(0.84, 1.01) }),
        addLab(sc, SEAL ? vlab(24, `봉한 통 ${SEAL}개`, { sub: `넷째 줄 아래 빈 분필 줄 · ${CELL(24).v.list.join(', ')}` }) : ulab('봉한 통 수', '24번 빈 병'), { cls: 's14v', vis: lit(0.86, 1.01) }),
        addLab(sc, llab(`검정일 ${SURVEY}`, '이 통의 최신 · 읽는 날까지의 날수는 세지 않음'), { cls: 's14v', vis: lit(0.86, 1.01) })];
      group(sc, g4, corner); st.g4 = g4;
      // 빈 윗공간의 분필 네 줄과 봉한 통 수만큼의 빈 줄
      st.ch = addLab(sc, `<div class="s14ch" data-t="body">${HEAD4.map((t) => `<p>${esc(t)}</p>`).join('')}${'<p class="e" aria-hidden="true"></p>'.repeat(SEAL)}</div>`, { cls: 's14c', vis: (p, s) => p > 0.86 && !!s.st.cr });
      st.ch.sx = () => (st.cr ? st.cr[0] + 4 : -1e4); st.ch.sy = () => (st.cr ? st.cr[1] + Math.max(0, (st.cr[3] - (st.ch.h || 0)) / 2) : -1e4);
      st.g = [g0, g1, g4, [st.lmac, st.lout, st.lk]];
      // 손잡이: 누르면 그 높이를, 키보드는 포커스로 '조작 중'에 들어 ↑/↓로 높이를 고르고 Enter
      const h = addHot(sc, KLAB, { a: [0, 0], cls: 's14k', html: '<span aria-hidden="true">두드리기</span>', vis: (p, s) => hotOn(s, p) });
      st.hot = h; h.sx = () => (st.hg ? st.hg.x : -1e4); h.sy = () => (st.hg ? (st.hg.y0 + st.hg.y1) / 2 : -1e4);
      const b = h.el, grab = (on) => { st.grab = on; b.classList.toggle('grab', on); b.setAttribute('aria-label', on ? KLAB + ' — 조작 중, ↑↓로 높이를 고르고 Enter, 놓으려면 Esc' : KLAB); st.dirty = true; };
      b.addEventListener('click', (ev) => { E.hands++; if (!E.rm && ev.detail) st.kh = khAt(sc, ev.clientY); knock(sc, st.kh); if (!ev.detail && !st.grab) grab(true); });
      b.addEventListener('focus', () => { if (E.rm || b.matches(':focus-visible')) grab(true); });
      b.addEventListener('blur', () => grab(false));
      b.addEventListener('keydown', (e) => {
        if (!st.grab) return;
        if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
          st.kh = clamp(Math.round((st.kh + (e.key === 'ArrowUp' ? 0.1 : -0.1)) * 10) / 10); e.preventDefault(); st.dirty = true;
          st.say.textContent = khY(st.kh) < lvl(sc, sc.pL.mid) ? '높이: 찬 곳' : '높이: 빈 윗공간';
        } else if (e.key === 'Escape') grab(false);
      });
      st.say = el('p', 'sr'); st.say.setAttribute('aria-live', 'polite'); sc.el.appendChild(st.say);
    },
    update(sc, p) {
      const st = sc.st, L = lay(sc);
      const mw = L.port && L.live && !E.rm ? Math.floor(0.58 * L.VW) : 0;
      if (st.mw !== mw) { st.mw = mw; for (const gr of st.g) for (const l of gr) { l.el.style.maxWidth = mw ? mw + 'px' : ''; if (l.el.isConnected) { l.w = l.el.offsetWidth; l.h = l.el.offsetHeight; } } }
      if (st.lp !== sc.pL.mid) { st.lp = sc.pL.mid; sc.dirty.far = sc.dirty.near = true; }   // 세 층이 한 카메라라 함께 다시 그린다
      if (st.kn && E.t - st.kn.t0 < 3.6) sc.dirty.near = true;
      if (!L.live || E.rm) { st.hg = null; st.cr = null; if (E.rm && st.crk) { st.crk = null; st.ch.el.firstElementChild.style.cssText = ''; } return; }
      // 두드리는 손잡이는 통 높이만큼 길다
      st.hg = p < 0.16 || p > 0.84 ? hotGeo(sc) : null;
      if (st.hg) { const hh = Math.round(clamp(st.hg.y1 - st.hg.y0, 44, L.VHu - 24)); if (st.hh !== hh) { st.hh = hh; st.hot.el.style.height = hh + 'px'; st.hot.h = hh; st.hot.w = st.hot.el.offsetWidth || 56; } }
      // 분필 네 줄: 빈 윗공간 상자에 맞춘 글자 크기, 한 줄씩 드러난다
      st.cr = p > 0.8 ? headRect(Vof(sc)) : null;
      if (st.cr) {
        const key = Math.round(st.cr[2] / 4) + 'x' + Math.round(st.cr[3] / 4) + (E.fontsOK ? 'f' : 'n');
        if (st.crk !== key) {
          st.crk = key; const box = st.ch.el.firstElementChild; box.style.whiteSpace = 'nowrap'; box.style.width = ''; box.style.fontSize = '20px';
          const sw = box.scrollWidth || 1, sh = box.scrollHeight || 1; let fs = Math.floor(20 * Math.min((st.cr[2] - 12) / sw, (st.cr[3] - 6) / sh) * 4) / 4;
          if (fs < 12.5) {   // 좁으면 긴 줄을 접고, 높이에 맞춰 조금 더 줄인다(11px까지)
            box.style.whiteSpace = 'normal'; box.style.width = Math.floor(st.cr[2] - 10) + 'px'; box.style.fontSize = '12.5px';
            fs = Math.max(11, Math.min(12.5, Math.floor(12.5 * (st.cr[3] - 4) / (box.scrollHeight || 1) * 4) / 4));
          }
          box.style.fontSize = Math.min(24, fs) + 'px'; st.ch.w = st.ch.el.offsetWidth; st.ch.h = st.ch.el.offsetHeight;
        }
      }
      const dim = st.kn && E.t - st.kn.t0 < 3.5 ? 0.25 + 0.75 * smr(2.5, 3.5, E.t - st.kn.t0) : 1;
      st.ch.el.querySelectorAll('.s14ch p').forEach((q, i) => { const o = Math.round(dim * clamp((p - (0.865 + 0.016 * i)) / 0.012) * 100) / 100; if (q._o !== o) { q._o = o; q.style.opacity = String(o); } });
    },
    layout(sc) { sc.st.crk = null; sc.st.hh = null; },
    far(g, p, sc) { drawFar(g, Vof(sc)); },
    mid(g, p, sc) { drawMid(g, Vof(sc), sc); },
    near(g, p, sc) { const V = Vof(sc); g.screen(); drawKnock(g, V, sc); drawMarker(g, V, sc); if (g.still) drawChalk(g, V, p); vignette(g, V); g.world(); },
    // 거대한 숫자 14는 널 단면과 접사 동안 엷어진다
    gnXf(sc, b) { return b.el.classList.contains('gn') ? { m: 1, a: 1 - 0.75 * (smr(0.17, 0.23, sc.pL.near) - smr(0.6, 0.66, sc.pL.near)), cx: 0, cy: 0 } : null; },
    cuts: [0, 0.25, 0.5, 0.75, 1],
    cutCap: (i) => ['가득 찬 통 단면과 마구리', '널 단면의 농도 띠', '물관과 틸로스 사이의 선단', '숙성고 바깥벽의 검은 곰팡이', '낮아진 액면과 분필 네 줄'][i]
  };
})();
