// ── S-13 통 마구리: 같은 증류소의 통 ───────────────────────────────────────
// 숙성고를 3차원(미터, Y 위)으로 세운다. 통로는 문(Z=0)에서 +Z로 뻗고, 양쪽 받침 레일 세 단에 단마다 COLS통, 모두 240통이
// 마구리를 통로 쪽으로 둔다. 같은 증류소 칸은 가운데 단 BAY열부터: 이름 있는 통(4번 항목에서 검정된 앞 통과 형제, 최대 여덟,
// 첫 출고일 순으로 깊어진다)과 빈 통(5번 통 수 − 이름 있는 통 − 새 통). 받침 보의 분필 눈금 하나가 같은 증류소의 통 하나다.
// 이름 있는 통의 마구리 넓이 = 충전량(입구 기준 원 = 10만 토큰), 안쪽 쇠테 원 넓이 = 수기 한 통. 이름 없는 통은 표준 통일 뿐 넓이를 주장하지 않는다.
// 통로 끝 채움 레일에 이 회차의 새 통. 레일은 앞 통 출고일(4번)의 말뚝에서 한 마디 30일씩 새 통 출고일(1번)까지 뻗는다.
// p는 통로를 걸어 들어간 깊이. 카메라는 p에 묶인 자리·요·숙임으로 원근 투영하고, 엔진 카메라는 거리 표시만 맡는다.
(function () {
  const AW = 1.3, COLS = 40, Z0 = 2.2, DZ = 0.66, TY = [0.4, 1.06, 1.72], CLN = 0.95, BAY = 20, TIER = 1;   // 통로 반폭, 열 수, 첫 열, 열 간격, 단 높이, 통 길이
  const FF = 0.85, NZ = 0.01;                                                                               // 초점(짧은 변의 배수), 앞 자름 면
  const RREF = 0.095, rOf = (tok) => RREF * Math.sqrt(tok / 1e5), RS = rOf(1e6);                            // 기준 원 = 10만 토큰, 넓이 ∝ 토큰
  const ZE = Z0 + DZ * (COLS - 1) + 4.4, ZN = ZE - 1.6, YN = 0.62, NODE = 0.6, XN = 0.35;                   // 끝 벽, 새 통 마구리 면과 높이, 레일 한 마디(30일)
  const DOOR = { x0: -0.8, x1: 0.8, h: 2.3, open: 0.95 }, REF = [1.35, 1.42];                               // 문틀, 문짝이 안으로 열린 각, 입구 벽 기준 원
  const SEAMS = [-0.225, -0.12, -0.02, 0.085, 0.19];                                                        // 마구리 널 이음(국소 u)

  // ── 자료 ──
  const ok4 = !!ITEM(4) && ITEM(4).verdict === '검정 도수';
  const NAMED = [];
  if (ok4 && isFilled(4)) NAMED.push({ nm: CELL(4).v.model, date: CELL(4).v.date, src: CELL(4).src, cell: 4, ctx: isFilled(11) ? CELL(11).v.ctx : null, out: isFilled(11) ? CELL(11).v.out : null, prev: true });
  if (ok4 && isFilled(27)) for (const s of CELL(27).v.sibs) NAMED.push({ nm: s.model, date: s.date, src: [s.src], cell: 27, ctx: s.ctx || null, out: s.out || null });
  NAMED.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0)); if (NAMED.length > 8) NAMED.length = 8;
  const N5 = isFilled(5) ? CELL(5).v.count : null, NE = N5 != null ? Math.max(0, N5 - NAMED.length - 1) : 0;
  const NB = Math.min(2 * (COLS - BAY), NAMED.length + NE), PREV = NAMED.find((n) => n.prev) || null;
  const V6 = isFilled(6) ? CELL(6).v.tokens : null, V7 = isFilled(7) ? CELL(7).v.tokens : null;
  const RATIO = DER.ctxRatio(), GAP = DER.gapPrev();                                                        // 6번 ÷ 11번, 1번 − 4번(일)
  const it1 = ITEM(1), NEWNM = it1 && it1.verdict === '검정 도수' ? String(it1.value).split(' · ')[0] : null;
  const it16 = ITEM(16), EOL = it16 && it16.verdict === '검정 도수' ? it16 : null;
  const XP = XN - (GAP != null ? GAP / 30 : 2) * NODE;                                                      // 말뚝(앞 통 출고일)
  const nmLines = (nm) => { const w = String(nm).toUpperCase().split(' '); return w[0] === 'CLAUDE' && w.length > 1 ? ['CLAUDE', w.slice(1).join(' ')] : [w.join(' ')]; };

  // 통 240개
  const CASKS = [];
  for (const s of [-1, 1]) for (let t = 0; t < 3; t++) for (let c = 0; c < COLS; c++)
    CASKS.push({ s, t, c, x: s * AW, y: TY[t], z: Z0 + c * DZ, r: RS, ri: 0, kind: 'stock', tone: 0.78 + 0.4 * hash2(c * 7 + t * 31, s + 5) });
  const BAYC = [];
  for (let i = 0; i < NB; i++) { const k = CASKS.find((q) => q.s === (i % 2 ? 1 : -1) && q.t === TIER && q.c === BAY + (i >> 1)); k.kind = 'empty'; BAYC.push(k); }
  NAMED.forEach((n, j) => { const k = BAYC[NB - NAMED.length + j]; Object.assign(k, { kind: 'named', n, r: n.ctx ? rOf(n.ctx) : RS, ri: n.out ? rOf(n.out) : 0, dot: !n.ctx }); });
  const NEW = { kind: 'new', x: XN, y: YN, z: ZN, r: V6 ? rOf(V6) : RS, ri: V7 ? rOf(V7) : 0, dot: !V6, tone: 1 };
  const TC = BAYC.find((k) => k.n && k.n.prev) || BAYC.find((k) => k.kind === 'named') || BAYC[0] || CASKS.find((k) => k.s === -1 && k.t === TIER && k.c === BAY);

  // ── 마구리 틀: 가운데 H, 통로 쪽 법선 n, 마주 선 눈의 오른쪽 u(v는 늘 위), 통 안쪽 b ──
  function frameOf(k) { return k === NEW ? { H: [k.x, k.y, k.z], n: [0, 0, -1], u: [1, 0, 0], b: [0, 0, 1] } : { H: [k.x, k.y, k.z], n: [-k.s, 0, 0], u: [0, 0, -k.s], b: [k.s, 0, 0] }; }
  const at = (F, u, v, w = 0) => [F.H[0] + F.u[0] * u + F.b[0] * w, F.H[1] + v, F.H[2] + F.u[2] * u + F.b[2] * w];

  // ── 자리와 원근 투영 ──
  let LC = { key: '' };
  function lay(sc) {
    const live = !E.stillWH, VW = live ? E.W : E.stillWH[0], VH = live ? ((sc && sc.hs) || E.H) : E.stillWH[1], res = live ? botRes(sc) : 0;
    const key = VW + 'x' + VH + 'x' + res; if (LC.key === key) return LC;
    LC = { key, live, VW, VH, VHu: VH - res, S: Math.min(VW, VH - res), port: VW < VH * 0.9 };
    return LC;
  }
  function P3(V, P) { const dx = P[0] - V.x, dy = P[1] - V.y, dz = P[2] - V.z, x1 = dx * V.ca - dz * V.sa, z1 = dx * V.sa + dz * V.ca; return [x1, dy * V.cb + z1 * V.sb, -dy * V.sb + z1 * V.cb]; }
  const S2 = (V, q) => [V.cx + V.f * q[0] / q[2], V.cy - V.f * q[1] / q[2]];
  const cut = (a, b) => { const t = (NZ - a[2]) / (b[2] - a[2]); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, NZ]; };
  function clipQ(q) { const o = []; for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length]; if (a[2] > NZ) o.push(a); if ((a[2] > NZ) !== (b[2] > NZ)) o.push(cut(a, b)); } return o; }
  function addW(c, V, pts) { const q = clipQ(pts.map((P) => P3(V, P))); if (q.length < 3) return false; for (let i = 0; i < q.length; i++) { const s = S2(V, q[i]); i ? c.lineTo(s[0], s[1]) : c.moveTo(s[0], s[1]); } c.closePath(); return true; }
  function pathW(c, V, pts) { c.beginPath(); return addW(c, V, pts); }
  function segW(c, V, A, B) { let a = P3(V, A), b = P3(V, B); if (a[2] <= NZ && b[2] <= NZ) return; if (a[2] <= NZ) a = cut(a, b); else if (b[2] <= NZ) b = cut(b, a); const s0 = S2(V, a), s1 = S2(V, b); c.moveTo(s0[0], s0[1]); c.lineTo(s1[0], s1[1]); }
  function circW(F, r, n, w = 0, u0 = 0, v0 = 0) { const pts = []; for (let i = 0; i < n; i++) { const t = (i / n) * TAU; pts.push(at(F, u0 + r * Math.cos(t), v0 + r * Math.sin(t), w)); } return pts; }
  // 마구리 면의 국소 (u0, v0) 둘레를 화면으로 펴는 1차 근사(정면이면 정확하다)
  function affOf(V, F, u0 = 0, v0 = 0, w = 0) {
    const o = P3(V, at(F, u0, v0, w)); if (o[2] < NZ) return null;
    const e = Math.min(0.02, o[2] * 0.2), pu = P3(V, at(F, u0 + e, v0, w)), pv = P3(V, at(F, u0, v0 + e, w)); if (pu[2] <= NZ || pv[2] <= NZ) return null;
    const O = S2(V, o), A = S2(V, pu), B = S2(V, pv);
    return { O, U: [(A[0] - O[0]) / e, (A[1] - O[1]) / e], W: [(B[0] - O[0]) / e, (B[1] - O[1]) / e] };
  }
  // 국소 cm(글자 방향: 아래로 +)를 캔버스 변환으로
  function setAff(g, A) { const d = g.d, bx = g.still ? 0 : g.R.x, by = g.still ? 0 : g.R.y + g.sh; g.c.setTransform(d * A.U[0] / 100, d * A.U[1] / 100, -d * A.W[0] / 100, -d * A.W[1] / 100, d * (bx + A.O[0]), d * (by + A.O[1])); }

  // ── 글자판(마구리 스텐실의 줄): 국소 cm, 가운데 높이 v, 글자 크기는 현의 너비에 맞춘다 ──
  const fontOK = () => !document.fonts || document.fonts.check('700 40px "Stardos Stencil"');
  const MC = document.createElement('canvas').getContext('2d');
  const wOf = (t, fam, wt) => { MC.font = `${wt} 100px ${fam}`; return MC.measureText(t).width / 100; };
  const chordW = (r, v, h) => { const y = Math.abs(v) + h / 2; return y >= r ? 0 : 2 * Math.sqrt(r * r - y * y); };
  const LYC = new Map();
  function layoutOf(k) {
    const ok = fontOK(), hit = LYC.get(k); if (hit && hit.ok === ok) return hit;
    const R = k.r * 100, lines = [];
    const add = (t, v, cap, o = {}) => {
      if (!t) return; const fam = o.chalk ? F.chalk : F.sten, wt = o.chalk ? 400 : 700, s0 = o.chalk ? cap : cap / 0.7;
      lines.push({ t, v, size: Math.min(s0, chordW(R * 0.94, v, cap) * 0.86 / Math.max(0.01, wOf(t, fam, wt))), fam, wt, ...o });
    };
    if (k.kind === 'named') { const L = nmLines(k.n.nm); add(L[0], 22, 3.6); if (L[1]) add(L[1], 14.5, 6, { big: true }); add(`[${k.n.src.join('·')}]`, 0, 4.2); add(k.n.date, -16.5, 3.4); }
    if (k === NEW) {
      if (NEWNM) { const L = nmLines(NEWNM); add(L[0], 22, 3.6, { stamp: true }); if (L[1]) add(L[1], 14.5, 6, { stamp: true, big: true }); }
      add(SURVEY, -15.2, 3.2, { stamp: true });
      if (EOL) add(`출고 종료 ${String(EOL.value).replace(/\(.*\)/, '').trim()} · ${EOL.src.join('·')}`, -22.8, 2.9, { chalk: true });
    }
    const o = { ok, lines }; LYC.set(k, o); return o;
  }
  // 접사의 과녁: 앞 통 이름 둘째 줄의 첫 획 가운데(글꼴이 오면 다시 잰다)
  let TP = null;
  function tgt() {
    const ok = fontOK(); if (TP && TP.ok === ok) return TP;
    TP = { u: -0.17, v: 0.145, ok };
    const l2 = layoutOf(TC).lines.find((l) => l.big); if (!l2) return TP;
    const W = 1000, H = 40, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
    c.setTransform(20, 0, 0, 20, W / 2, H / 2); c.font = `700 ${l2.size}px ${l2.fam}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#000'; c.fillText(l2.t, 0, 0);
    const d = c.getImageData(0, H / 2, W, 1).data; let a = -1, b = -1;
    for (let x = 0; x < W; x++) { const on = d[x * 4 + 3] > 128; if (on && a < 0) a = x; else if (!on && a >= 0) { b = x; break; } }
    if (a >= 0 && b > a) TP.u = ((a + b) / 2 - W / 2) / 20 / 100;
    TP.v = l2.v / 100; return TP;
  }

  // ── 카메라 길(설명용): 걷기 → 마구리 정면(거리3) → 칠 가장자리 접사(거리5) → 통로 끝 새 통(거리2) ──
  const gvBot = (sc, L) => { const b = L.live && sc && sc.gnBox ? sc.gnBox.find((x) => x.el.classList.contains('gv')) : null; return b ? b.y + b.h : 0.5 * L.VH; };
  // 세로 화면의 통로 끝: 새 통 마구리 위 끝은 큰 수치 아래(top), 바닥에 누울 판의 앞 끝은 아래 여백 위에 오고,
  // 말뚝에서 출발하는 앞 통 테의 왼쪽 끝과 판의 오른쪽 끝이 양옆에 같은 여백(14px 이상)을 두도록 거리·숙임·가로 자리를 고른다
  function endCam(L, top) {
    const f = FF * L.S, yc = 1.35, hT = YN + NEW.r, tT = Math.atan((top - L.VHu / 2) / f), tB = Math.atan((L.VHu / 2 - 14) / f);
    const xl = XP - (PREV && PREV.ctx ? rOf(PREV.ctx) : RS) - 0.04, xr = XN + 0.33;
    const lo = (D) => Math.atan2(yc, D - 0.05 - 0.672) - tB, hi = (D) => Math.atan2(yc - hT, D) - tT;
    const Xof = (D) => { const dN = D - 0.05 - 0.672; return (xl / D + xr / dN) / (1 / D + 1 / dN); };
    const fits = (D) => { const X = Xof(D); return lo(D) <= hi(D) && L.VW / 2 + f * (xl - X) / D >= 14; };
    let D = 2; while (D < 5 && !fits(D)) D += 0.05;
    return { x: Xof(D), y: yc, z: ZN - D, a: 0, b: (lo(D) + hi(D)) / 2 };
  }
  let KC = { key: '' };
  function keysOf(sc) {
    const L = lay(sc), T = tgt(), top = L.port ? Math.round(L.live ? gvBot(sc, L) + 12 : 0.3 * L.VHu) : 0, key = L.key + (T.ok ? 'f' : 'n') + top; if (KC.key === key) return KC.K;
    const s = TC.s, D3 = 2 * TC.r * FF / 0.92, Dm = FF * 0.032, yT = s * Math.PI / 2;
    const C3 = { x: TC.x - s * D3, y: TC.y, z: TC.z, a: yT, b: 0, d: D3 };
    const Cm = { x: TC.x - s * Dm, y: TC.y + T.v, z: TC.z - s * T.u, a: yT, b: 0, d: Dm };
    const Co = { x: TC.x - s * 0.9, y: TC.y + 0.12, z: TC.z + 0.5, a: s * 0.9, b: 0.04, d: 0.9 };
    const CE = L.port ? endCam(L, top) : { x: XN + 0.12, y: 1.02, z: ZN - 2.05, a: 0, b: 0.13 };
    const zb = Z0 + DZ * BAY;
    const K = [[0, { x: 0.12, y: 1.5, z: -3.6, a: 0, b: 0.03 }], [0.08, { x: 0.12, y: 1.5, z: -3.3, a: 0, b: 0.03 }],
      [0.25, { x: 0.04, y: 1.45, z: zb - 0.8, a: -0.05 * s, b: 0.04 }], [0.34, { x: 0.1 * s, y: 1.3, z: TC.z - 1.4, a: s * 0.5, b: 0.02 }],
      [0.44, C3], [0.56, { ...C3, z: C3.z - s * 0.004 }, 'zoom'], [0.66, Cm], [0.76, { ...Cm, z: Cm.z - s * 0.0012, y: Cm.y + 0.0006 }, 'zoom'],
      [0.8, Co], [0.84, CE], [1, { ...CE, z: CE.z + 0.05 }]];
    KC = { key, K }; return K;
  }
  function camP(sc, p) {
    const K = keysOf(sc); if (p <= K[0][0]) return K[0][1];
    for (let i = 0; i < K.length - 1; i++) {
      const [p0, a, m] = K[i], [p1, b] = K[i + 1]; if (p > p1) continue;
      let e = ease(inv(p0, p1, p));
      if (m === 'zoom') { const d = a.d * Math.pow(b.d / a.d, e); e = (a.d - d) / (a.d - b.d); }   // 마구리까지 거리를 로그로
      return { x: lerp(a.x, b.x, e), y: lerp(a.y, b.y, e), z: lerp(a.z, b.z, e), a: lerp(a.a, b.a, e), b: lerp(a.b, b.b, e) };
    }
    return K[K.length - 1][1];
  }
  function view(sc, p) { const L = lay(sc), c = camP(sc, p); return { ...c, ca: Math.cos(c.a), sa: Math.sin(c.a), cb: Math.cos(c.b), sb: Math.sin(c.b), f: FF * L.S, cx: L.VW / 2, cy: L.VHu / 2, L }; }
  const Vof = (sc) => view(sc, sc.pL.mid);
  // 접사 거리(과녁 마구리 면까지, 정면일 때만)
  const macroD = (V) => (Math.abs(V.a - TC.s * Math.PI / 2) < 0.35 ? Math.abs(V.x - TC.x) : 9);

  // ── 빛(설명용): 등불 I = I0 × cosθ / d², 채움 레일 위 등, 아주 옅은 바탕 ──
  function lampW(V, sc) {
    const lx = (sc.st && sc.st.lx != null) ? sc.st.lx : -0.2, q = Math.min(1, macroD(V) / 0.6), k = 0.85 * lx * q, fw = Math.min(0.42, 0.5 * macroD(V)), dn = 0.42 * q;
    return [V.x + V.ca * k + V.sa * fw, V.y - dn, V.z - V.sa * k + V.ca * fw];
  }
  const ENDL = [XN - 0.2, 1.95, ZN - 1.1], DOORL = [-1.25, 2.25, -0.3];
  function lum(L, P, n, I0) { const vx = L[0] - P[0], vy = L[1] - P[1], vz = L[2] - P[2], d2 = vx * vx + vy * vy + vz * vz, cs = (vx * n[0] + vy * n[1] + vz * n[2]) / Math.sqrt(d2); return I0 * Math.max(0, cs) / Math.max(0.12, d2); }
  const bAt = (LP, P, n) => 0.05 + lum(LP, P, n, 1.3) + lum(ENDL, P, n, 5) + (P[2] < 4 ? lum(DOORL, P, n, 0.9) : 0);

  // ── 색: 팔레트 둘 사이의 농도 ──
  const C3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const css = (c, al = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${al})`;
  const OAK = C3(RGB.cu, RGB.paper, 0.2), OAKD = C3(RGB.ink, RGB.cu, 0.3), STONE = C3(RGB.ink, RGB.paper, 0.16);
  const shade = (base, b, al = 1) => css(C3(RGB.soot, base, clamp(b)), al);

  // ── 먼 층: 바닥, 천장, 벽, 받침 보와 기둥, 채움 레일과 말뚝 ──
  function stripFill(c, V, pts, base, b, al) { if (pathW(c, V, pts)) { c.fillStyle = shade(base, b, al); c.fill(); } }
  function drawFar(g, V, sc) {
    const c = g.c, L = V.L, LP = lampW(V, sc); g.screen();
    c.fillStyle = PAL.soot; c.fillRect(0, 0, L.VW, L.VH);
    const XW = AW + CLN + 0.25;
    for (let z = -6; z < ZE; z += 1.2) {
      const z1 = Math.min(ZE, z + 1.2), zm = (z + z1) / 2;
      stripFill(c, V, [[-XW, 0, z], [XW, 0, z], [XW, 0, z1], [-XW, 0, z1]], STONE, 0.6 * bAt(LP, [0, 0, zm], [0, 1, 0]));
      stripFill(c, V, [[-XW, 3.05, z], [XW, 3.05, z], [XW, 3.05, z1], [-XW, 3.05, z1]], STONE, 0.3 * bAt(LP, [0, 3.05, zm], [0, -1, 0]));
      for (const s of [-1, 1]) stripFill(c, V, [[s * XW, 0, z], [s * XW, 3.05, z], [s * XW, 3.05, z1], [s * XW, 0, z1]], STONE, 0.35 * bAt(LP, [s * XW, 1.5, zm], [-s, 0, 0]));
    }
    // 천장 들보
    c.lineWidth = 1;
    for (let z = 0.6; z < ZE; z += 2.2) { const b = bAt(LP, [0, 2.95, z], [0, -1, 0]); if (pathW(c, V, [[-XW, 2.92, z - 0.09], [XW, 2.92, z - 0.09], [XW, 2.92, z + 0.09], [-XW, 2.92, z + 0.09]])) { c.fillStyle = shade(OAKD, 0.5 * b); c.fill(); } }
    // 끝 벽과 채움 레일 위 등
    stripFill(c, V, [[-XW, 0, ZE], [XW, 0, ZE], [XW, 3.05, ZE], [-XW, 3.05, ZE]], STONE, 0.5 * bAt(LP, [XN, 1.2, ZE], [0, 0, -1]));
    const ql = P3(V, ENDL);
    if (ql[2] > NZ) { const s = S2(V, ql), r = V.f * 1.2 / ql[2], gr = c.createRadialGradient(s[0], s[1], 0, s[0], s[1], r); gr.addColorStop(0, rgba('paper', 0.16)); gr.addColorStop(1, rgba('paper', 0)); c.fillStyle = gr; c.beginPath(); c.arc(s[0], s[1], r, 0, TAU); c.fill(); }
    // 받침 보(단마다, 네 열씩 잘라 빛을 따로)
    for (const s of [-1, 1]) for (let t = 0; t < 3; t++) {
      const y1 = TY[t] - RS - 0.015, y0 = y1 - 0.09, x = s * (AW + 0.05);
      for (let c0 = 0; c0 < COLS; c0 += 4) {
        const za = Z0 + (c0 - 0.5) * DZ, zb = Z0 + (Math.min(COLS, c0 + 4) - 0.5) * DZ, b = bAt(LP, [x, y1, (za + zb) / 2], [-s, 0, 0]);
        stripFill(c, V, [[x, y0, za], [x, y1, za], [x, y1, zb], [x, y0, zb]], OAKD, 0.85 * b);
      }
    }
    for (const s of [-1, 1]) for (let c0 = 0; c0 <= COLS; c0 += 5) {
      const z = Z0 + (c0 - 0.5) * DZ, x = s * (AW + 0.03), b = bAt(LP, [x, 1.2, z], [-s, 0, 0]);
      stripFill(c, V, [[x, 0, z - 0.045], [x, TY[2] + RS + 0.12, z - 0.045], [x, TY[2] + RS + 0.12, z + 0.045], [x, 0, z + 0.045]], OAKD, 0.7 * b);
    }
    // 같은 증류소 칸의 분필 눈금(통 하나에 하나, 새 통의 수레에도 하나)
    c.strokeStyle = CHALK; c.beginPath();
    for (const k of BAYC) { const x = k.s * (AW + 0.035), y = TY[TIER] - RS - 0.03; segW(c, V, [x, y, k.z], [x, y - 0.06, k.z]); }
    c.lineWidth = 1.5; c.stroke();
    drawRail(g, V, LP);
  }
  // 채움 레일: 말뚝(4번)에서 새 통(1번)까지 마디(30일)
  function drawRail(g, V, LP) {
    const c = g.c, b = bAt(LP, [XN, 0.05, ZN], [0, 1, 0]), zr = [ZN + 0.22, ZN + 0.72];
    for (const z of zr) { c.strokeStyle = shade(STONE, 0.9 * b + 0.15); c.lineWidth = Math.max(1, V.f * 0.03 / Math.max(0.5, P3(V, [XN, 0, z])[2])); c.beginPath(); segW(c, V, [XP - 0.25, 0.03, z], [XN + 1.1, 0.03, z]); c.stroke(); }
    if (GAP != null) {
      c.strokeStyle = CHALK; c.lineWidth = 1.5; c.beginPath();
      for (let i = 0; i * 30 <= GAP + 0.01; i++) { const x = XP + i * NODE; segW(c, V, [x, 0.035, zr[0] - 0.1], [x, 0.035, zr[1] + 0.1]); }
      c.stroke();
    }
    // 말뚝
    const pb = 0.9 * bAt(LP, [XP, 0.3, ZN], [0, 0, -1]);
    stripFill(c, V, [[XP - 0.07, 0, zr[0] - 0.12], [XP + 0.07, 0, zr[0] - 0.12], [XP + 0.07, 0.48, zr[0] - 0.12], [XP - 0.07, 0.48, zr[0] - 0.12]], OAKD, pb);
    stripFill(c, V, [[XP - 0.07, 0.48, zr[0] - 0.12], [XP + 0.07, 0.48, zr[0] - 0.12], [XP + 0.07, 0.48, zr[0] + 0.02], [XP - 0.07, 0.48, zr[0] + 0.02]], OAK, pb * 0.8);
    // 수레(새 통 아래)
    const tb = 0.9 * bAt(LP, [XN, 0.2, ZN], [0, 0, -1]);
    stripFill(c, V, [[XN - 0.34, 0.06, ZN + 0.08], [XN + 0.34, 0.06, ZN + 0.08], [XN + 0.34, 0.3, ZN + 0.08], [XN - 0.34, 0.3, ZN + 0.08]], OAKD, tb);
    stripFill(c, V, [[XN - 0.34, 0.3, ZN + 0.08], [XN + 0.34, 0.3, ZN + 0.08], [XN + 0.34, 0.3, ZN + 0.85], [XN - 0.34, 0.3, ZN + 0.85]], OAK, tb * 0.7);
    c.strokeStyle = CHALK; c.lineWidth = 1.5; c.beginPath(); segW(c, V, [XN, 0.26, ZN + 0.07], [XN, 0.18, ZN + 0.07]); c.stroke();
  }

  // ── 가운데 층: 통(먼 것부터) ──
  function drawCasks(g, V, sc) {
    const c = g.c, LP = lampW(V, sc), L = V.L, list = [];
    for (const k of CASKS.concat([NEW])) { const q = P3(V, [k.x, k.y, k.z]); if (q[2] > -1.2) list.push([Math.hypot(q[0], q[1], q[2]), k]); }
    list.sort((a, b) => b[0] - a[0]);
    g.screen();
    for (const [, k] of list) drawCask(g, V, k, LP, sc, L);
    g.screen();
  }
  function drawCask(g, V, k, LP, sc, L) {
    const c = g.c, F = frameOf(k), q = P3(V, F.H); if (q[2] < -1) return;
    const zc = Math.max(NZ * 4, q[2]), rp = V.f * k.r / zc;
    if (q[2] > NZ) { const s = S2(V, q), m = rp * 2.6 + 40; if (s[0] < -m || s[0] > L.VW + m || s[1] < -m || s[1] > L.VH + m) return; }
    if (rp < 0.8) return;
    const b = bAt(LP, F.H, F.n) * (k.tone || 1), n = Math.max(14, Math.min(80, Math.round(rp / 2)));
    c.fillStyle = shade(OAKD, b * 0.55); if (pathW(c, V, circW(F, k.r * 1.1, n, CLN * 0.5))) c.fill();
    c.fillStyle = shade(RGB.ink, 0.35 + b * 0.5); if (pathW(c, V, circW(F, k.r * 1.045, n, 0.03))) c.fill();
    if (!pathW(c, V, circW(F, k.r, n, 0))) return;
    c.fillStyle = shade(OAK, b * (k.dot ? 0.5 : 1)); c.fill();
    if (k.dot) { c.save(); c.setLineDash([3, 4]); c.strokeStyle = CHALK; c.lineWidth = 1.2; c.stroke(); c.restore(); }
    if (rp < 5) return;
    // 널 이음
    c.strokeStyle = css(RGB.soot, 0.6 * clamp(b * 2 + 0.2)); c.lineWidth = Math.max(0.5, rp * 0.007); c.beginPath();
    for (const u0 of SEAMS) { const u = u0 * k.r / RS, h = Math.sqrt(Math.max(0, k.r * k.r - u * u)); segW(c, V, at(F, u, -h), at(F, u, h)); }
    c.stroke();
    // 안쪽 쇠테 원(수기 한 통)
    if (k.ri) { c.strokeStyle = shade(RGB.ink, 0.45 + 0.3 * b); c.lineWidth = Math.max(0.8, rp * 0.022); if (pathW(c, V, circW(F, k.ri, n, -0.002))) c.stroke(); }
    if (k.kind !== 'named' && k !== NEW) return;
    const A = affOf(V, F); if (!A || rp < 9) return;
    const lit = smr(0.14, 0.5, b), ly = layoutOf(k);
    setAff(g, A); c.textAlign = 'center'; c.textBaseline = 'middle';
    const paint = css(C3(RGB.soot, RGB.amber, clamp(0.3 + b * 0.9)));
    if (k === NEW) {
      const sw = stampOf(sc), uf = lerp(-34, 34, sw);
      if (sw > 0) {
        c.save(); c.beginPath(); c.rect(-40, -40, 40 + uf - 3, 80); c.clip(); c.fillStyle = paint; c.globalAlpha = 0.25 + 0.75 * lit;
        for (const ln of ly.lines) if (ln.stamp) { c.font = `${ln.wt} ${ln.size}px ${ln.fam}`; c.fillText(ln.t, 0, -ln.v); }
        c.restore();
        c.save(); c.beginPath(); c.rect(uf - 3, -40, 3, 80); c.clip(); c.fillStyle = paint; c.globalAlpha = 0.4 * (0.25 + 0.75 * lit);
        for (const ln of ly.lines) if (ln.stamp) { c.font = `${ln.wt} ${ln.size}px ${ln.fam}`; c.fillText(ln.t, 0, -ln.v); }
        c.restore();
      }
      c.fillStyle = rgba('paper', 0.8 * (0.3 + 0.7 * lit));
      for (const ln of ly.lines) if (ln.chalk) { c.font = `${ln.wt} ${ln.size}px ${ln.fam}`; c.fillText(ln.t, 0, -ln.v); }
    } else {
      c.fillStyle = paint; c.globalAlpha = lit;
      for (const ln of ly.lines) { c.font = `${ln.wt} ${ln.size}px ${ln.fam}`; c.fillText(ln.t, 0, -ln.v); }
      c.globalAlpha = 1;
    }
    g.screen();
  }
  // 새 통의 칠: 분사 띠가 지나간 몫(되감아도 칠은 남는다)
  const stampOf = (sc) => inv(0.855, 0.915, Math.max(sc.pL.mid, sc.pMax || 0));

  // ── 가까운 층: 입구, 앞 통 마구리 테, 스텐실 판, 접사, 등불 ──
  function drawEntrance(g, V, sc) {
    if (V.z > 0.5) return;
    const c = g.c, LP = lampW(V, sc), w = DOOR.x1 - DOOR.x0, ex = DOOR.x0 + w * Math.cos(DOOR.open), ez = w * Math.sin(DOOR.open);
    const lb = bAt(LP, [(DOOR.x0 + ex) / 2, 1.2, ez / 2], [Math.sin(DOOR.open), 0, -Math.cos(DOOR.open)]);
    if (pathW(c, V, [[DOOR.x0, 0, 0.01], [ex, 0, ez], [ex, DOOR.h, ez], [DOOR.x0, DOOR.h, 0.01]])) { c.fillStyle = shade(OAKD, 0.25 + lb * 1.4); c.fill(); }
    c.strokeStyle = css(RGB.soot, 0.6); c.lineWidth = 1; c.beginPath();
    for (let i = 1; i < 5; i++) { const t = i / 5, x = lerp(DOOR.x0, ex, t), z = lerp(0.01, ez, t); segW(c, V, [x, 0, z], [x, DOOR.h, z]); }
    c.stroke();
    const wb = bAt(LP, [0.6, 1.3, 0], [0, 0, -1]);
    c.beginPath();
    const okW = addW(c, V, [[-5, 0, 0], [5, 0, 0], [5, 3.4, 0], [-5, 3.4, 0]]);
    if (okW) {
      addW(c, V, [[DOOR.x0, 0, 0], [DOOR.x0, DOOR.h, 0], [DOOR.x1, DOOR.h, 0], [DOOR.x1, 0, 0]]); c.fillStyle = shade(STONE, 0.12 + 0.7 * wb); c.fill('evenodd');
      const qd = P3(V, [DOORL[0], DOORL[1] - 0.2, 0]);
      if (qd[2] > NZ) { const sd = S2(V, qd), r = V.f * 2.2 / qd[2], gr = c.createRadialGradient(sd[0], sd[1], 0, sd[0], sd[1], r); gr.addColorStop(0, shade(STONE, 0.75, 0.7)); gr.addColorStop(1, shade(STONE, 0.75, 0)); c.fillStyle = gr; c.fill('evenodd'); }
    }
    // 문설주와 상인방
    for (const P of [[[DOOR.x0 - 0.14, 0, -0.01], [DOOR.x0, 0, -0.01], [DOOR.x0, DOOR.h + 0.14, -0.01], [DOOR.x0 - 0.14, DOOR.h + 0.14, -0.01]],
      [[DOOR.x1, 0, -0.01], [DOOR.x1 + 0.14, 0, -0.01], [DOOR.x1 + 0.14, DOOR.h + 0.14, -0.01], [DOOR.x1, DOOR.h + 0.14, -0.01]],
      [[DOOR.x0 - 0.14, DOOR.h, -0.011], [DOOR.x1 + 0.14, DOOR.h, -0.011], [DOOR.x1 + 0.14, DOOR.h + 0.16, -0.011], [DOOR.x0 - 0.14, DOOR.h + 0.16, -0.011]]]) {
      if (pathW(c, V, P)) { c.fillStyle = shade(STONE, 0.2 + 0.9 * wb); c.fill(); }
    }
    // 기준 원: 이 넓이 = 10만 토큰
    const RF = { H: [REF[0], REF[1], -0.012], n: [0, 0, -1], u: [1, 0, 0], b: [0, 0, 1] };
    if (pathW(c, V, circW(RF, RREF, 40))) { c.fillStyle = rgba('amber', 0.55 * clamp(0.3 + wb)); c.fill(); c.strokeStyle = rgba('amber', 0.9); c.lineWidth = 1.5; c.stroke(); }
    // 세로 화면: 원에서 바닥 쪽 라벨까지 분필 지시선
    const qc = P3(V, RF.H), qf = P3(V, [REF[0], 0, 0]);
    if (V.L.port && !g.still && sc.pL.mid < 0.09 && qc[2] > NZ && qf[2] > NZ) {
      const s0 = S2(V, qc), y1 = S2(V, qf)[1] + 11, r = V.f * RREF / qc[2];
      c.save(); c.setLineDash([2, 3]); c.strokeStyle = CHALK; c.lineWidth = 1; c.beginPath(); c.moveTo(s0[0], s0[1] + r + 3); c.lineTo(s0[0], y1); c.stroke(); c.restore();
    }
  }
  function drawRing(g, V, sc) {
    const pm = Math.max(sc.pL.mid, 0); if (pm < 0.82) return;
    const c = g.c, F = frameOf(NEW), r = PREV && PREV.ctx ? rOf(PREV.ctx) : RS, t = ease(inv(0.84, 0.9, Math.max(pm, sc.pMax >= 0.9 ? 1 : 0)));
    const u = lerp(XP - XN, 0, t);
    c.save(); c.setLineDash(PREV && PREV.ctx ? [9, 6] : [2, 5]); c.strokeStyle = rgba('cu', 0.95); c.lineWidth = 2.2;
    if (pathW(c, V, circW(F, r, 64, -0.015, u, 0))) c.stroke();
    c.restore();
  }
  // 스텐실 판(새 통 마구리를 덮는 크기). 확인된 칸만 오려 내고, 없는 칸은 오리지 않아 빈칸이다
  let PLATE = null;
  function plateCv() {
    const ok = fontOK(); if (PLATE && PLATE.ok === ok) return PLATE;
    const N = 660, cv = document.createElement('canvas'); cv.width = cv.height = N; const c = cv.getContext('2d');
    const gr = c.createLinearGradient(0, 0, N, N); gr.addColorStop(0, mix('ink', 'paper', 0.34)); gr.addColorStop(0.5, mix('ink', 'paper', 0.2)); gr.addColorStop(1, mix('ink', 'paper', 0.3));
    c.fillStyle = gr; c.fillRect(0, 0, N, N);
    c.strokeStyle = rgba('soot', 0.6); c.lineWidth = 6; c.strokeRect(8, 8, N - 16, N - 16);
    const R = rng(1313); c.fillStyle = rgba('amber', 0.5);
    for (let i = 0; i < 260; i++) { c.beginPath(); c.arc(R() * N, R() * N, 0.6 + R() * 2.2, 0, TAU); c.fill(); }
    c.globalCompositeOperation = 'destination-out';
    for (const [x, y] of [[40, 40], [N - 40, 40], [40, N - 40], [N - 40, N - 40]]) { c.beginPath(); c.arc(x, y, 12, 0, TAU); c.fill(); }
    c.setTransform(10, 0, 0, 10, N / 2, N / 2); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#000';
    for (const ln of layoutOf(NEW).lines) if (ln.stamp) { c.font = `${ln.wt} ${ln.size}px ${ln.fam}`; c.fillText(ln.t, 0, -ln.v); }
    PLATE = { ok, cv, N }; return PLATE;
  }
  function drawPlate(g, V, sc) {
    const pm = sc.pL.mid, kept = (sc.pMax || 0) >= 0.92 && pm < 0.92; if (pm < 0.83 && !kept) return;
    const c = g.c, th = kept ? 1 : clamp(g.th('plate')), on = kept ? 1 : smr(0.83, 0.855, pm), hp = 0.33;
    if (on <= 0) return;
    const slide = (1 - on) * 0.9, drop = th * (YN - 0.012), tilt = th * Math.PI / 2;
    const cx = XN + slide, cy = YN - drop, cz = ZN - 0.012 - Math.sin(tilt) * hp;
    const vy = Math.cos(tilt), vz = -Math.sin(tilt);
    const pt = (u, v) => [cx + u, cy + v * vy, cz + v * vz];
    const a = P3(V, pt(-hp, hp)), b = P3(V, pt(hp, hp)), d = P3(V, pt(-hp, -hp)); if (a[2] <= NZ || b[2] <= NZ || d[2] <= NZ) return;
    const A = S2(V, a), B = S2(V, b), D = S2(V, d), P = plateCv(), k = 1 / P.N, dd = g.d, bx = g.still ? 0 : g.R.x, by = g.still ? 0 : g.R.y + g.sh;
    const lb = clamp(0.35 + bAt(lampW(V, sc), [cx, cy, cz], [0, -vz, -vy]));
    c.globalAlpha = 0.6 + 0.4 * lb;
    c.setTransform(dd * (B[0] - A[0]) * k, dd * (B[1] - A[1]) * k, dd * (D[0] - A[0]) * k, dd * (D[1] - A[1]) * k, dd * (bx + A[0]), dd * (by + A[1]));
    c.drawImage(P.cv, 0, 0); c.globalAlpha = 1; g.screen();
    // 분사 띠(판이 대어진 동안): 가우시안 기둥과 구리 노즐
    if (th < 0.05 && pm > 0.85 && pm < 0.925) {
      const uf = lerp(-0.34, 0.34, stampOf(sc)), F = frameOf(NEW), Af = affOf(V, F, uf, 0, -0.02); if (!Af) return;
      setAff(g, Af);
      const gr = c.createLinearGradient(-7, 0, 7, 0); gr.addColorStop(0, rgba('amber', 0)); gr.addColorStop(0.5, rgba('amber', 0.36)); gr.addColorStop(1, rgba('amber', 0));
      c.fillStyle = gr; c.fillRect(-7, -34, 14, 68);
      c.fillStyle = mix('cu', 'paper', 0.2); c.beginPath(); c.moveTo(-1.6, -44); c.lineTo(1.6, -44); c.lineTo(1, -37); c.lineTo(-1, -37); c.closePath(); c.fill();
      c.fillStyle = rgba('amber', 0.18); c.beginPath(); c.moveTo(-1, -37); c.lineTo(1, -37); c.lineTo(6, -20); c.lineTo(-6, -20); c.closePath(); c.fill();
      g.screen();
    }
  }
  // 접사: 칠 마스크(9cm 창, 512px)와 가까움(1.5mm 상자 흐림 두 번)
  let MASK = null;
  function maskOf() {
    const T = tgt(); if (MASK && MASK.ok === T.ok) return MASK;
    const N = 512, s = N / 0.09, cv = document.createElement('canvas'); cv.width = cv.height = N; const c = cv.getContext('2d');
    c.setTransform(s / 100, 0, 0, s / 100, N / 2 - T.u * s, N / 2 + T.v * s); c.fillStyle = PAL.amber; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const ln of layoutOf(TC).lines) { c.font = `${ln.wt} ${ln.size}px ${ln.fam}`; c.fillText(ln.t, 0, -ln.v); }
    const d = c.getImageData(0, 0, N, N).data, A = new Float32Array(N * N); for (let i = 0; i < N * N; i++) A[i] = d[i * 4 + 3] / 255;
    let B = A; const rb = Math.round(0.0022 * s);
    for (let pass = 0; pass < 2; pass++) {
      const T1 = new Float32Array(N * N), T2 = new Float32Array(N * N);
      for (let y = 0; y < N; y++) { let acc = 0; for (let x = -rb; x <= rb; x++) acc += B[y * N + clamp(x, 0, N - 1)]; for (let x = 0; x < N; x++) { T1[y * N + x] = acc / (2 * rb + 1); acc += B[y * N + Math.min(N - 1, x + rb + 1)] - B[y * N + Math.max(0, x - rb)]; } }
      for (let x = 0; x < N; x++) { let acc = 0; for (let y = -rb; y <= rb; y++) acc += T1[clamp(y, 0, N - 1) * N + x]; for (let y = 0; y < N; y++) { T2[y * N + x] = acc / (2 * rb + 1); acc += T1[Math.min(N - 1, y + rb + 1) * N + x] - T1[Math.max(0, y - rb) * N + x]; } }
      B = T2;
    }
    MASK = { ok: T.ok, cv, N, s, A, B, u0: T.u, v0: T.v }; return MASK;
  }
  const mAt = (M, arr, u, v) => { const x = Math.round(M.N / 2 + (u - M.u0) * M.s), y = Math.round(M.N / 2 + (M.v0 - v) * M.s); return x < 0 || y < 0 || x >= M.N || y >= M.N ? 0 : arr[y * M.N + x]; };
  // 오크의 결(설명용, 국소 m): 세로 나이테(이른 재의 물관 띠, 늦은 재), 가로로 나이테를 건너는 방사 조직.
  // 물관은 맨 나무 / 칠 안 / 번짐(칠에서 1.5mm 안)으로, 방사 조직은 칠 경계를 건너는 자리마다 바깥으로 번지는 심지로 미리 가른다
  let WOOD = null;
  function woodOf(M) {
    if (WOOD && WOOD.M === M) return WOOD;
    const R = rng(4242), rings = [], rays = [], pores = [], wick = [], dots = [];
    for (let u = M.u0 - 0.046; u < M.u0 + 0.046;) {
      const w = 0.0016 + 0.0016 * R(); rings.push([u, w, R() * 6]);
      for (let v = M.v0 - 0.046 + R() * 0.001; v < M.v0 + 0.046; v += 0.0009 + 0.0012 * R()) {
        const pu = u + w * (0.06 + 0.26 * R()), a = mAt(M, M.A, pu, v), b = mAt(M, M.B, pu, v);
        pores.push([pu + (R() - 0.5) * w * 0.12, v, 0.00006 + 0.00005 * R(), 0.0003 + 0.0006 * R(), a > 0.5 ? 1 : b >= 0.08 ? 2 : 0, clamp(b * 1.6)]);
      }
      u += w;
    }
    for (let i = 0; i < 420; i++) {
      const u = M.u0 - 0.046 + 0.092 * R(), v = M.v0 - 0.046 + 0.092 * R(), len = 0.002 + 0.01 * R(), th = 0.00008 + 0.0002 * R(), lb = 0.0015 + 0.0045 * R();
      rays.push([u, v, len, th, mAt(M, M.A, u, v) > 0.5]);
      const n = Math.max(4, Math.round(len / 0.00025)), u0 = u - len / 2; let prev = mAt(M, M.A, u0, v) > 0.5;
      for (let j = 1; j <= n; j++) { const uu = u0 + (len * j) / n, on = mAt(M, M.A, uu, v) > 0.5; if (on !== prev) wick.push([uu, v, on ? -lb : lb, th]); prev = on; }
    }
    const RD = rng(77);
    for (let i = 0; i < 900; i++) { const u = M.u0 + (RD() - 0.5) * 0.09, v = M.v0 + (RD() - 0.5) * 0.09, b = mAt(M, M.B, u, v), q = RD(), rr = 0.00004 + 0.0001 * RD(); if (q < b * 0.9 && mAt(M, M.A, u, v) <= 0.5) dots.push([u, v, rr]); }
    WOOD = { M, rings, rays, pores, wick, dots }; return WOOD;
  }
  function drawMacro(g, V, sc) {
    const D = macroD(V), mA = smr(0.14, 0.05, D); if (mA <= 0.003) return;
    const c = g.c, M = maskOf(), W = woodOf(M), F = frameOf(TC), A = affOf(V, F, M.u0, M.v0, -0.0005); if (!A) return;
    const L = V.L, cm = 100, RW = 0.044, half = Math.min(RW, Math.max(L.VW, L.VH) / Math.hypot(A.U[0], A.U[1]) * 0.6), hb = clamp(bAt(lampW(V, sc), F.H, F.n));
    const R0 = (u) => (u - M.u0) * cm, V0 = (v) => -(v - M.v0) * cm, inW = (u, v, m = 0) => Math.abs(u - M.u0) < half + m && Math.abs(v - M.v0) < half + m;
    const ell = (P, k = 1) => { const x = R0(P[0]), y = V0(P[1]), rw = P[2] * cm * k, rh = P[3] * cm * k; c.moveTo(x + rw, y); c.ellipse(x, y, rw, rh, 0, 0, TAU); };
    setAff(g, A); c.save(); c.beginPath(); c.arc(0, 0, RW * cm, 0, TAU); c.clip(); c.globalAlpha = mA;
    c.fillStyle = shade(OAK, hb); c.fillRect(-half * cm, -half * cm, 2 * half * cm, 2 * half * cm);
    // 늦은 재(어두운 띠, 조금 물결진다)
    c.fillStyle = css(C3(RGB.ink, RGB.cu, 0.45), 0.28);
    for (const [u, w, ph] of W.rings) {
      if (Math.abs(u - M.u0) > half + 0.004) continue;
      c.beginPath();
      for (let i = 0; i <= 12; i++) { const v = M.v0 - half + (2 * half * i) / 12; c.lineTo(R0(u + w * 0.42 + 0.0002 * Math.sin(v * 160 + ph)), V0(v)); }
      for (let i = 12; i >= 0; i--) { const v = M.v0 - half + (2 * half * i) / 12; c.lineTo(R0(u + w + 0.0002 * Math.sin(v * 160 + ph)), V0(v)); }
      c.fill();
    }
    // 방사 조직(은빛 결)과 맨 나무의 물관
    c.fillStyle = rgba('paper', 0.24); c.beginPath(); for (const [u, v, len, th] of W.rays) if (inW(u, v, 0.01)) lensP(c, R0(u), V0(v), len * cm, th * cm); c.fill();
    c.fillStyle = css(RGB.ink, 0.5); c.beginPath(); for (const P of W.pores) if (P[4] !== 1 && inW(P[0], P[1])) ell(P); c.fill();
    // 칠(마스크), 칠에 고인 물관, 칠 속의 방사 조직
    c.save(); c.translate(R0(M.u0 - 0.045), V0(M.v0 + 0.045)); c.scale(cm / M.s, cm / M.s); c.globalAlpha = mA * 0.9; c.drawImage(M.cv, 0, 0); c.restore();
    c.globalAlpha = mA * 0.45; c.fillStyle = css(C3(RGB.ink, RGB.cu, 0.45), 0.28);
    for (const [u, w, ph] of W.rings) {
      if (Math.abs(u - M.u0) > half + 0.004) continue;
      c.beginPath();
      for (let i = 0; i <= 12; i++) { const v = M.v0 - half + (2 * half * i) / 12; c.lineTo(R0(u + w * 0.42 + 0.0002 * Math.sin(v * 160 + ph)), V0(v)); }
      for (let i = 12; i >= 0; i--) { const v = M.v0 - half + (2 * half * i) / 12; c.lineTo(R0(u + w + 0.0002 * Math.sin(v * 160 + ph)), V0(v)); }
      c.fill();
    }
    c.globalAlpha = mA;
    c.fillStyle = css(C3(RGB.amber, RGB.ink, 0.5), 0.85); c.beginPath(); for (const P of W.pores) if (P[4] === 1 && inW(P[0], P[1])) ell(P); c.fill();
    c.fillStyle = css(C3(RGB.amber, RGB.paper, 0.35), 0.4); c.beginPath(); for (const [u, v, len, th, on] of W.rays) if (on && inW(u, v, 0.01)) lensP(c, R0(u), V0(v), len * cm, th * cm); c.fill();
    // 방사 조직을 따라 바깥으로 번진 칠(심지)
    for (const [u, v, d, th] of W.wick) {
      if (!inW(u, v, 0.005)) continue;
      const x0 = R0(u), x1 = R0(u + d), gr = c.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, rgba('amber', 0.85)); gr.addColorStop(1, rgba('amber', 0));
      c.fillStyle = gr; c.beginPath(); lensP(c, (x0 + x1) / 2, V0(v), Math.abs(x1 - x0), th * cm * 2); c.fill();
    }
    // 가장자리 물관으로 먹어 든 칠(가까울수록 짙다)과 분사 알갱이
    for (const [lo, hi, al] of [[0, 0.34, 0.3], [0.34, 0.67, 0.55], [0.67, 1.01, 0.85]]) {
      c.fillStyle = rgba('amber', al); c.beginPath(); for (const P of W.pores) if (P[4] === 2 && P[5] >= lo && P[5] < hi && inW(P[0], P[1])) ell(P, 1.15); c.fill();
    }
    c.fillStyle = rgba('amber', 0.7); c.beginPath(); for (const [u, v, rr] of W.dots) if (inW(u, v)) { const x = R0(u), y = V0(v); c.moveTo(x + rr * cm, y); c.arc(x, y, rr * cm, 0, TAU); } c.fill();
    c.restore(); c.globalAlpha = 1; g.screen();
  }
  function lensP(c, x, y, w, h) { c.moveTo(x - w / 2, y); c.quadraticCurveTo(x, y - h, x + w / 2, y); c.quadraticCurveTo(x, y + h, x - w / 2, y); }
  // 등불: 손에 든 높이(화면 아래 가장자리), 가로로 끌면 따라간다
  function drawLamp(g, V, sc) {
    const c = g.c, L = V.L, D = macroD(V), a = smr(0.12, 0.4, D); if (a <= 0) return;
    const lx = sc.st && sc.st.lx != null ? sc.st.lx : -0.2, s = 0.05 * L.S, y = L.VHu - 0.035 * L.S;
    const xr = Math.min(0.84 * L.VW, L.live && !E.mob && sc.st.ctlX ? sc.st.ctlX - 1.4 * s : 1e9), x = lerp(0.16 * L.VW, xr, (lx + 1) / 2);
    g.screen(); c.globalAlpha = a;
    const gr = c.createRadialGradient(x, y, 0, x, y, L.S * 0.7); gr.addColorStop(0, rgba('amber', 0.16)); gr.addColorStop(1, rgba('amber', 0));
    c.fillStyle = gr; c.fillRect(0, 0, L.VW, L.VH);
    c.fillStyle = mix('ink', 'cu', 0.6); c.fillRect(x - s * 0.55, y - s * 0.5, s * 1.1, s * 0.16);
    c.strokeStyle = mix('ink', 'cu', 0.7); c.lineWidth = Math.max(1.5, s * 0.06); c.beginPath(); c.arc(x, y - s * 0.62, s * 0.32, Math.PI, TAU); c.stroke();
    c.fillStyle = rgba('paper', 0.25); c.fillRect(x - s * 0.42, y - s * 0.34, s * 0.84, s * 0.6);
    const fl = c.createRadialGradient(x, y - s * 0.05, 0, x, y - s * 0.05, s * 0.36); fl.addColorStop(0, rgba('paper', 0.95)); fl.addColorStop(0.4, rgba('amber', 0.9)); fl.addColorStop(1, rgba('amber', 0));
    c.fillStyle = fl; c.beginPath(); c.arc(x, y - s * 0.05, s * 0.36, 0, TAU); c.fill();
    c.globalAlpha = 1;
  }
  function vignette(g, V) {
    const c = g.c, L = V.L; g.screen();
    const gr = c.createRadialGradient(L.VW / 2, L.VHu / 2, L.S * 0.35, L.VW / 2, L.VHu / 2, Math.hypot(L.VW, L.VHu) * 0.62);
    gr.addColorStop(0, rgba('soot', 0)); gr.addColorStop(1, rgba('soot', 0.55)); c.fillStyle = gr; c.fillRect(0, 0, L.VW, L.VH);
  }

  // ── 라벨: 화면 자리(투영) ──
  function headScr(sc, k) { const V = Vof(sc), F = frameOf(k), q = P3(V, F.H); if (q[2] < 0.12) return null; const s = S2(V, q); return { x: s[0], y: s[1], r: V.f * k.r / q[2], b: bAt(lampW(V, sc), F.H, F.n) }; }
  function hotOn(sc, k, p) {
    if (p > 0.58 && p < 0.82) return false;
    const h = headScr(sc, k), L = lay(sc); return !!h && h.r > 20 && h.b > 0.2 && h.x > 30 && h.x < L.VW - 30 && h.y > 30 && h.y < L.VHu - 30;
  }
  // 이 장면의 한 줄 띠(스크롤과 함께 지나간다)가 화면 상자 (x, y, w, h)와 겹치는가
  function bandHit(sc, x, y, w, h) {
    if (!lay(sc).live) return false;
    const s0 = sc.stage.getBoundingClientRect();
    for (const b of sc.el.querySelectorAll('.band')) { const r = b.getBoundingClientRect(); if (x < r.right - s0.left && x + w > r.left - s0.left && y < r.bottom - s0.top && y + h > r.top - s0.top) return true; }
    return false;
  }
  // 보이는 라벨을 위에서부터 쌓는다(넘치면 위로 민다)
  function stackOf(sc, labs, y0, x0) {
    const ys = []; let y = y0;
    for (const l of labs) { if (l.vis && !l.vis(sc.pL.mid, sc)) { ys.push(null); continue; } ys.push(y); y += (l.h || 30) + 6; }
    const L = lay(sc), over = y - (L.VHu - 6); if (over > 0) for (let i = 0; i < ys.length; i++) if (ys[i] != null) ys[i] -= over;
    return ys;
  }
  function group(sc, labs, pos) { labs.forEach((l, i) => { l.sx = () => pos(sc).x; l.sy = () => { const y = stackOf(sc, labs, pos(sc).y)[i]; return y == null ? -1e4 : y; }; }); }

  SC['S-13'] = {
    init(sc) {
      const st = sc.st; st.lx = -0.2; st.open = -1;
      const lit = (a, b) => (p) => p > a && p < b;
      // 입구
      st.lref = addLab(sc, rlab(`이 넓이 = 10만 토큰 · 이름 있는 통의 마구리 넓이를 재는 기준 원`), { cls: 'wide', vis: lit(-1, 0.09) });
      const refAt = (P) => { const V = Vof(sc), q = P3(V, P); return q[2] > NZ ? S2(V, q) : null; };
      st.lref.sx = () => { const L = lay(sc), s = refAt([REF[0] + RREF * 1.3, REF[1], 0]); return !s ? -1e4 : L.port ? L.VW - (st.lref.w || 200) - 8 : s[0]; };
      st.lref.sy = () => { const L = lay(sc), s = L.port ? refAt([REF[0], 0, 0]) : refAt([REF[0] + RREF * 1.3, REF[1], 0]); return !s ? -1e4 : L.port ? s[1] + 14 : s[1] - (st.lref.h || 30) / 2; };
      if (!NAMED.length) st.lnone = addLab(sc, '<span class="lab plate">확인된 이웃 통 없음</span>', { vis: lit(-1, 0.09), sx: () => 24, sy: () => 24 });
      // 통로
      const g1 = [
        addLab(sc, N5 != null ? vlab(5, `같은 증류소 통 ${N5}개`, { sub: `이름 있는 통 ${NAMED.length} · 빈 통 ${NE} · 새 통 1 · 받침 보의 분필 눈금 하나가 한 통` }) : ulab('같은 증류소 통 수', '5번 빈 병'), { cls: 'wide', vis: lit(0.15, 0.42) }),
        addLab(sc, rlab('마구리 넓이 = 충전량, 안쪽 쇠테 원 넓이 = 수기 한 통(이름 있는 통만). 이름 있는 통은 첫 출고일 순으로 깊어진다'), { cls: 'wide s13r', vis: lit(0.15, 0.42) }),
        addLab(sc, ilab('등불 I = I0 × cosθ / d² · 통 240개를 원근 투영해 거리마다 다시 그린다'), { cls: 'wide s13r', vis: lit(0.15, 0.42) })];
      group(sc, g1, () => ({ x: lay(sc).port ? 10 : 24, y: lay(sc).port ? 10 : 24 }));
      // 앞 통 정면
      const g2 = [];
      if (PREV) {
        g2.push(addLab(sc, vlab(4, `앞 통 출고일 ${PREV.date}`, { sub: `${PREV.nm} · 마구리 스텐실` }), { cls: 's13v', vis: lit(0.42, 0.6) }));
        g2.push(addLab(sc, PREV.ctx ? vlab(11, `앞 통 충전량 ${nf(PREV.ctx)} 토큰`, { sub: `마구리 넓이 · 수기 ${nf(PREV.out)} 토큰 = 안쪽 쇠테 원` }) : ulab('앞 통 충전량', '11번 빈 병 · 마구리는 빈 원'), { cls: 's13v', vis: lit(0.42, 0.6) }));
      }
      group(sc, g2, () => { const L = lay(sc); return L.port ? { x: 10, y: L.VHu / 2 + 0.47 * L.S } : { x: 24, y: 24 }; });
      // 접사
      st.lmac = addLab(sc, '<span class="lab plate">스텐실 가장자리<small>칠이 방사 조직을 따라 번지고 가장자리 물관에 먹어 들었다</small></span>' + ilab('칠 = 글자 마스크 × 분사 띠 exp(−(u − u₀(p))² ÷ 2σ²)'), { cls: 'wide s13r', vis: lit(0.6, 0.8) });
      st.lmac.sx = () => 12; st.lmac.sy = () => lay(sc).VHu - (st.lmac.h || 80) - 12;
      // 통로 끝
      const g4 = [
        addLab(sc, GAP != null ? dlab(`${GAP}일`, '1번 − 4번', { sub: `채움 레일 ${nf(GAP / 30, GAP % 30 ? 1 : 0)}마디 · 한 마디 30일 · 앞 통 말뚝에서 새 통까지` }) : ulab('일', '1번이나 4번 빈 병'), { cls: 's13v', vis: lit(0.84, 1.01) }),
        addLab(sc, isFilled(1) ? vlab(1, `새 통 첫 출고일 ${CELL(1).v.date}`, { sub: NEWNM || '' }) : ulab('첫 출고일', '1번 빈 병'), { cls: 's13v', vis: lit(0.84, 1.01) }),
        addLab(sc, V6 ? vlab(6, `새 통 충전량 ${nf(V6)} 토큰`, { sub: '마구리 넓이 · 점선 테가 앞 통 마구리' }) : ulab('충전량', '6번 빈 병'), { cls: 's13v', vis: lit(0.86, 1.01) }),
        addLab(sc, EOL ? ilabV(16, `출고 종료 ${String(EOL.value).replace(/\(.*\)/, '').trim()}`, { sub: '분필' }) : rlab('출고 종료 일정은 확인되지 않아 분필이 없다'), { cls: 's13v', vis: lit(0.86, 1.01) }),
        addLab(sc, llab(`검정일 ${SURVEY}`, '판이 떨어지며 찍힌 날 · 이 회차의 조사일'), { cls: 's13v', vis: (p) => p > 0.92 })];
      group(sc, g4, () => { const L = lay(sc); return { x: L.port ? 10 : 24, y: L.port ? 10 : 24 }; });
      st.g = [g1, g2, g4];
      // 마구리를 누르면 한 줄이 펼쳐진다(이름 · 첫 출고일 · 근거 번호)
      const short = (nm) => String(nm).replace(/^Claude /, '');
      const tap = BAYC.filter((k) => k.kind === 'named').map((k) => ({ k, html: vlab(k.n.cell, `${short(k.n.nm)} · ${k.n.date}`, { src: k.n.src, sub: `${k.n.nm} · 첫 출고일` }), nm: k.n.nm }));
      if (isFilled(1) && NEWNM) tap.push({ k: NEW, html: vlab(1, `${short(NEWNM)} · ${CELL(1).v.date}`, { sub: `${NEWNM} · 첫 출고일 · 이 회차` }), nm: NEWNM });
      st.hots = tap.map((o, i) => {
        const h = addHot(sc, `${o.nm} 마구리 읽기`, { a: [0, 0], cls: 's13h', html: '<span>＋</span>', pressed: false, vis: (p, s) => hotOn(s, o.k, p),
          on: (ev, hh) => { st.open = st.open === i ? -1 : i; st.hots.forEach((x, j) => x.el.setAttribute('aria-pressed', String(st.open === j))); } });
        h.sx = () => { const s = headScr(sc, o.k); return s ? s.x : -1e4; }; h.sy = () => { const s = headScr(sc, o.k); return s ? s.y : -1e4; };
        const l = addLab(sc, o.html, { cls: 's13v s13s', vis: (p, s) => s.st.open === i && hotOn(s, o.k, p) });
        l.sx = () => { const s = headScr(sc, o.k), L = lay(sc); return s ? Math.min(L.VW - (l.w || 200) - 8, s.x + 30) : -1e4; };
        // 쪽지는 '＋' 아래에 펼치되, 지나가는 한 줄 띠와 겹치면 위로 올린다
        l.sy = () => { const s = headScr(sc, o.k); if (!s) return -1e4; const h = l.h || 60, x = l.sx(), dn = s.y + 26, up = s.y - 26 - h; return bandHit(sc, x, dn, l.w || 200, h) && !bandHit(sc, x, up, l.w || 200, h) ? up : dn; };
        return h;
      });
      ctlSlider(sc, { label: '등불', min: -1, max: 1, step: 0.1, val: -0.2, fmt: (v) => (v < -0.34 ? '왼쪽 통 줄' : v > 0.34 ? '오른쪽 통 줄' : '통로 가운데'), on: (v) => { st.lx = v; } });
    },
    update(sc, p) {
      const st = sc.st, L = lay(sc), mw = L.port && L.live ? Math.floor(0.62 * L.VW) : 0;
      if (st.mw !== mw) { st.mw = mw; for (const g of st.g) for (const l of g) { l.el.style.maxWidth = mw ? mw + 'px' : ''; if (l.el.isConnected) { l.w = l.el.offsetWidth; l.h = l.el.offsetHeight; } } }
      const ck = L.key + (E.fontsOK ? 'f' : 'n');
      if (L.live && st.ctlK !== ck) { const cb = $('.ctl', sc.stage); if (cb && cb.offsetWidth) { st.ctlK = ck; st.ctlX = cb.getBoundingClientRect().left - sc.stage.getBoundingClientRect().left; } }
    },
    far(g, p, sc) { drawFar(g, Vof(sc), sc); },
    mid(g, p, sc) { drawCasks(g, Vof(sc), sc); },
    near(g, p, sc) { const V = Vof(sc); g.screen(); drawEntrance(g, V, sc); drawRing(g, V, sc); drawPlate(g, V, sc); drawMacro(g, V, sc); drawLamp(g, V, sc); vignette(g, V); g.world(); },
    // 거대한 숫자 13은 정면과 접사 동안 엷어진다
    gnXf(sc, b) { return b.el.classList.contains('gn') ? { m: 1, a: 1 - 0.75 * (smr(0.4, 0.46, sc.pL.near) - smr(0.78, 0.84, sc.pL.near)), cx: 0, cy: 0 } : null; }
  };
})();
