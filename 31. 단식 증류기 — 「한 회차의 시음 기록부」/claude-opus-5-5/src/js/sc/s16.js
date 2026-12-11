// ── S-16 밸린치: 결말 세트피스 ─────────────────────────────────────────────
// 월드(거리1: 짧은 변 1 = 4 m): 숙성고 통로. 레일 위에 S-13 끝에서 채운 이 회차의 통이 가로로 누워 있고 마개는 위에 있다.
// 오른쪽 시음 테이블에 빈 노징 잔과 카드 한 장. p는 밸린치가 통 속으로 내려갔다가 올라온 길이다.
// 술 기둥은 손님의 엄지가 정한다. 막은 동안 관 위 공기가 대기압보다 ρgh 낮아 술이 버티고, 떼면 토리첼리 유출로 빠진다(설명용).
// 압축비 = 페이지가 센 본문 글자 수 ÷ 카드 문장 글자 수(센 값). 카메라가 카드 문장의 넓이에서 본문 전체의 넓이로 물러나 p 0.74에 확정한다.
// 세 층은 중경의 카메라와 p로 그리고(원경만 배율을 줄여 멀리 둔다), 들어 올린 잔과 열여섯 잔은 화면 좌표다.
(function () {
  // ── 자리(월드) ──
  const HL = 0.1025, RB = 0.09, RH = 0.0725, ST = 0.007, EL = 0.32, CE = Math.cos(EL), SE = Math.sin(EL);   // 통: 반 길이, 배·마구리 반지름, 널 두께, 내려다본 각
  const rAt = (x) => { const u = Math.min(1, Math.abs(x) / HL); return RH + (RB - RH) * (1 - u * u); };
  const topAt = (x) => -rAt(x) * CE;                                           // 위 면의 가운데 줄(마개 줄)
  const BY = topAt(0), BRX = 0.0065, BRY = BRX * SE, YL = -0.0475;             // 마개 구멍, 통 속 액면(천사의 몫만큼 내려앉아 위로 그을음 벽이 드러난다)
  const RXL = 0.07, RAILT = rAt(RXL), RAILH = 0.025, FL = RAILT + RAILH;       // 레일 단면, 바닥
  const TY = FL - 0.225, TX0 = 0.15, TX1 = 0.37, GX = 0.19, GH = 0.03, GRIM = TY - GH, CRDX = 0.258, HOLD = 0.004;   // 테이블 윗면(바닥에서 0.9 m), 잔, 카드
  const VLEN = 0.09, VR = 0.0035, VRI = 0.00225, VTP = 0.008, VTR = 0.001, DEEP = 0.03;    // 밸린치: 길이 36 cm, 바깥·안 반지름, 끝의 좁은 길이와 구멍, 가장 깊이 12 cm
  // 설명용 물리: 기둥 높이(m), 관 ÷ 끝 구멍 넓이, 토리첼리 계수(기둥 높이의 몫으로), 가득 찬 기둥의 부피(mL)
  const HM = DEEP * 4, AR = (0.9 / 0.4) ** 2, KD = Math.sqrt(2 * 9.81 / HM) / AR, VFULL = Math.PI * 0.81 * HM * 100;
  const CW = 0.00075, LH = CW * 1.32, MG = CW * 0.9;                           // 글자 칸 3 mm, 줄 간격, 카드 여백
  const VPX = 0.05, VPY = -0.2, IX = 0.05, IY = -0.16;                         // 통로의 소실점, 거리1 카메라
  const OAK = mix('cu', 'ink', 0.42), OAKL = mix('cu', 'paper', 0.06), OAKD = mix('cu', 'soot', 0.7), CUT = mix('cu', 'paper', 0.18);

  // ── 값 ──
  const CARD = D.copy.CARD, CA = Array.from(CARD), CL = CA.length;
  const V6 = isFilled(6) ? CELL(6).v.tokens : null, V7 = isFilled(7) ? CELL(7).v.tokens : null, RATIO = DER.ctxOut();
  const it1 = ITEM(1), NEWNM = it1 && it1.verdict === '검정 도수' ? String(it1.value).split(' · ')[0] : null;
  // 본문: 손님 화면의 [data-t="body"]를 문서 순서대로(카드 문장은 카드 칸에 따로)
  const BODY = { n: 0, rest: [], ratio: 1 };
  function readBody() {
    let n = 0; const rest = [];
    for (const e of $$('[data-t="body"]')) { const a = Array.from(visibleText(e)); n += a.length; if (!e.closest('.s16card')) for (const ch of a) rest.push(ch); }
    BODY.n = n; BODY.rest = rest; BODY.ratio = n / CL;
  }
  const fmtR = (r) => nf(r, 1);

  // ── 밸린치의 길(p) ──
  const V0 = { x: 0.046, y: topAt(0.046) - 0.004, a: 0.22 };                  // 손님이 마개 오른쪽에 세워 쥐고 기다린다
  function valAt(p) {
    if (p < 0.18) return V0;
    if (p < 0.24) { const t = ease(inv(0.18, 0.24, p)); return { x: lerp(V0.x, 0, t), y: lerp(V0.y, BY - 0.012, t), a: lerp(V0.a, 0, t) }; }
    if (p < 0.33) return { x: 0, y: lerp(BY - 0.012, YL, sm(inv(0.24, 0.33, p))), a: 0 };
    if (p < 0.44) return { x: 0, y: YL + DEEP * sm(inv(0.33, 0.42, p)), a: 0 };
    if (p < 0.5) return { x: 0, y: lerp(YL + DEEP, BY - 0.016, sm(inv(0.44, 0.5, p))), a: 0 };
    if (p < 0.56) { const t = sm(inv(0.5, 0.56, p)); return { x: GX * t, y: lerp(BY - 0.016, GRIM - 0.008, t) - 0.03 * Math.sin(Math.PI * t), a: 0.1 * Math.sin(Math.PI * t) }; }
    if (p < 0.64) return { x: GX, y: GRIM - 0.008 + 0.0035 * sm(inv(0.57, 0.61, p)), a: 0 };
    const t = sm(inv(0.64, 0.69, p)); return { x: GX - 0.03 * t, y: GRIM - 0.0045 - 0.14 * t, a: -0.12 * t };
  }
  const subOf = (v) => (Math.abs(v.x) < 0.01 ? clamp((v.y - YL) / DEEP) : 0);   // 잠긴 몫(술 기둥 높이의 몫과 같은 단위)
  const topOf = (v) => [v.x + VLEN * Math.sin(v.a), v.y - VLEN * Math.cos(v.a)];
  const overGlass = (v, p) => p >= 0.55 && Math.abs(v.x - GX) < 0.012;

  // ── 엄지와 술 기둥: 정지 그림과 처음 들어온 손님은 증류사의 길(p 0.42에 막고 0.62에 뗀다) ──
  function defState(p) {
    const v = valAt(p), sub = subOf(v), S = { v, sub, amt: 0, gl: 0, thumb: false, who: null, spill: 0, pour: 0, hRel: 1 };
    if (p >= 0.33 && p < 0.42) S.amt = sub;
    else if (p >= 0.42 && p < 0.62) { S.amt = 1; S.thumb = true; S.who = 'd'; }
    else if (p >= 0.62) { const f = smr(0.62, 0.64, p); S.amt = 1 - f; S.gl = f; S.pour = f > 0 && f < 1 ? 1 : 0; S.who = 'dr'; }
    return S;
  }
  function stOf(sc, p, still) {
    const st = sc && sc.st;
    if (still || !st || !st.live || E.rm) return defState(p);
    const v = valAt(p);
    return { v, sub: subOf(v), amt: st.amt, gl: st.gl, thumb: st.thumb, who: st.who, spill: st.spill, pour: st.pouring, hRel: st.hRel };
  }
  // 매 장면 틀: 문턱을 건널 때의 손(증류사), 되감기, 토리첼리 유출
  function physics(sc, p) {
    const st = sc.st;
    if (!st.live) { const d = defState(p); Object.assign(st, { live: true, amt: d.amt, gl: d.gl, thumb: d.thumb, who: d.who, spill: 0, lp: p, lt: E.t, pouring: 0, hRel: d.gl > 0 ? d.gl : 1 }); syncHand(sc); return; }
    const dt = clamp(E.t - st.lt, 0, 0.1), lp = st.lp; st.lt = E.t; st.lp = p;
    let ch = false;
    if (p < 0.33 && (st.thumb || st.who)) { st.thumb = false; st.who = null; ch = true; }                       // 관이 술 밖: 손을 거둔다
    if (lp < 0.42 && p >= 0.42 && p < 0.62 && !st.thumb) { st.thumb = true; st.who = 'd'; ch = true; }         // 손님이 막지 않았으면 증류사가 막는다
    if (lp >= 0.42 && p < 0.42 && st.who === 'd') { st.thumb = false; st.who = null; ch = true; }
    if (lp < 0.62 && p >= 0.62 && st.thumb) { st.thumb = false; st.who = 'dr'; st.hRel = st.amt; ch = true; }  // 잔 위에서 증류사가 뗀다
    if (lp >= 0.62 && p < 0.62 && st.gl > 0) { st.amt = Math.min(1, st.amt + st.gl); st.gl = 0; st.thumb = true; st.who = 'd'; ch = true; }   // 되감기: 잔의 술이 관으로
    const v = valAt(p), sub = subOf(v), was = st.pouring; st.pouring = 0;
    if (!st.thumb && dt > 0) {
      const d = st.amt - sub;
      if (d > 1e-4) {
        const dv = Math.min(d, KD * Math.sqrt(d) * dt); st.amt -= dv;
        if (sub <= 0) {
          if (overGlass(v, p)) { if (!was) st.hRel = st.amt + dv; st.gl = Math.min(1, st.gl + dv); st.pouring = 1; }
          else { st.spill += Math.abs(v.x) < 0.012 ? dv * 0.25 : dv; st.pouring = 2; }
        }
        st.dirty = true;
      } else if (d < -1e-4) { st.amt += Math.min(-d, KD * Math.sqrt(-d) * dt); st.dirty = true; }
    }
    if (was === 1 && !st.pouring) { st.hRel = st.gl; ch = true; }
    if (ch) syncHand(sc);
  }
  function syncHand(sc) {
    const st = sc.st; if (!st.hot) return;
    st.hot.el.setAttribute('aria-pressed', String(!!st.thumb));
    const sp = st.hot.el.firstChild; if (sp) sp.textContent = st.thumb ? '막음' : '엄지';
    st.dirtyLab = true;
  }

  // ── 화면 틀 ──
  let LC = {};
  function lay(sc) {
    const live = !E.stillWH, VW = live ? E.W : E.stillWH[0], VH = live ? (sc && sc.hs) || E.H : E.stillWH[1], res = live ? botRes(sc) : 0;
    const key = VW + 'x' + VH + 'x' + res; if (LC.key === key) return LC;
    LC = { key, live, VW, VH, S: Math.min(VW, VH), res, port: VW < VH * 0.9, VHu: VH - res };
    return LC;
  }
  function fitBox(L, b, sMax, m) {
    const aw = Math.max(40, L.VW - m.l - m.r), ah = Math.max(40, L.VHu - m.t - m.b), bw = b[2] - b[0], bh = b[3] - b[1];
    const s = Math.max(0.6, Math.min(sMax, aw / (bw * L.S), ah / (bh * L.S))), k = s * L.S;
    return { s, x: (b[0] + b[2]) / 2 + (L.VW / 2 - (m.l + aw / 2)) / k, y: (b[1] + b[3]) / 2 + (L.VH / 2 - (m.t + ah / 2)) / k };
  }
  const gnBot = (sc, L) => { const b = L.live && sc && sc.gnBox ? sc.gnBox.find((x) => x.el.classList.contains('gn')) : null; return b ? b.y + b.h : 0.02 * L.VH + Math.min(400, Math.max(72, 0.24 * L.VW)) * 0.8; };
  // 카메라 키(배율을 그대로 쓴다: 접사가 거리5의 150배를 넘을 수 있다)
  function camK(keys, p) {
    const n = keys.length;
    if (p <= keys[0][0]) return keys[0][1];
    if (p >= keys[n - 1][0]) return keys[n - 1][1];
    let i = 0; while (i < n - 2 && p > keys[i + 1][0]) i++;
    const a = keys[i][1], b = keys[i + 1][1], e = ease(inv(keys[i][0], keys[i + 1][0], p)), s = a.s * Math.pow(b.s / a.s, e);
    let w; if (Math.abs(b.s - a.s) < 1e-9) w = e; else if (b.s > a.s) w = (1 - a.s / s) / (1 - a.s / b.s); else w = 1 - (1 - b.s / s) / (1 - b.s / a.s);
    return { s, x: a.x + (b.x - a.x) * w, y: a.y + (b.y - a.y) * w };
  }

  // ── 글자 칸: 카드 문장은 가운데 C × R 칸, 본문의 나머지는 둘레 면(같은 글자 크기), 그리고 카드 더미 ──
  let TX = null;
  function txOf(L) {
    const key = L.VW + 'x' + L.VH + ':' + BODY.n;
    if (TX && TX.key === key) return TX;
    const asp = L.VW / Math.max(1, L.VH), c0 = Math.sqrt(CL * asp * LH / CW);
    let best = null;
    for (let C = Math.max(4, Math.floor(c0) - 2); C <= Math.ceil(c0) + 2; C++) { const R = Math.ceil(CL / C), sc = Math.abs(Math.log((C * CW) / (R * LH) / asp)) + 0.025 * (C * R - CL); if (!best || sc < best.sc) best = { C, R, sc }; }
    const { C, R } = best, NR = BODY.rest.length;
    let CB = C + 2, RB2 = R + 2;   // 카드 둘레 한 칸은 비운다(카드가 면 속의 한 장으로 보이게)
    while (CB * RB2 - (C + 2) * (R + 2) < NR) { if ((CB * CW) / (RB2 * LH) < asp) CB += 2; else RB2 += 2; }
    const cardW = C * CW + 2 * MG, cardH = R * LH + 2 * MG, U = cardH;
    const bx0 = CRDX - (C * CW) / 2, by1 = TY - HOLD - MG, by0 = by1 - R * LH;
    const oc = (CB - C) / 2, orr = (RB2 - R) / 2, sx0 = bx0 - oc * CW, sy0 = by0 - orr * LH;
    const SX = new Float32Array(NR), SY = new Float32Array(NR), KX = new Float32Array(NR), KY = new Float32Array(NR), KC = new Uint16Array(NR);
    let i = 0;
    for (let r = 0; r < RB2 && i < NR; r++) for (let q = 0; q < CB && i < NR; q++) { if (q >= oc - 1 && q < oc + C + 1 && r >= orr - 1 && r < orr + R + 1) continue; SX[i] = sx0 + q * CW; SY[i] = sy0 + r * LH; i++; }
    for (let j = 0; j < NR; j++) { const k = 1 + Math.floor(j / CL), m = j % CL; KC[j] = k; KX[j] = bx0 + (m % C) * CW; KY[j] = by0 - k * U + Math.floor(m / C) * LH; }
    const K = Math.ceil(NR / CL), base = TY - HOLD, RMAX = 5 * Math.ceil(Math.max(BODY.ratio, RATIO || 0) / 5), bx1 = sx0 + CB * CW, bTop = Math.min(sy0, by0 - K * U - MG);
    const rulX = CRDX + cardW / 2 + 0.0045, recW = cardW * 0.7, recX = rulX + 0.0045 + recW / 2;
    const stH = (RATIO || 6) * U, stW = stH / 2.11, stX = recX + recW / 2 + 0.004 + stW * 0.55;
    const box8 = [GX - 0.022, base - RMAX * U - 0.01, stX + stW * 0.75, TY + 0.008];
    TX = { key, C, R, CB, RB2, cardW, cardH, U, bx0, by0, by1, SX, SY, KX, KY, KC, K, NR, base, RMAX, rulX, recW, recX, stH, stW, stX, box8, cx: CRDX, cy: (by0 + by1) / 2,
      all: [Math.min(sx0, bx0 - MG), bTop, Math.max(bx1, bx0 + cardW), Math.max(sy0 + RB2 * LH, TY)], PX: new Float32Array(NR), PY: new Float32Array(NR), PS: new Float32Array(NR) };
    return TX;
  }

  // ── 카메라: 통(거리2) → 구멍 가장자리(접사) → 통 안(거리4) → 잠긴 밸린치(거리3) → 빠져나옴(거리2) → 잔과 카드(거리3)
  //    → 카드 문장(접사) → 본문 면(넓이 n배, p 0.74) → 두 비(거리2) → 통로(거리1) ──
  let CC = {};
  function cams(sc) {
    const L = lay(sc), T = txOf(L), gb = gnBot(sc, L), key = L.key + ':' + T.key + ':' + Math.round(gb) + ':' + Math.round(stackH(sc, ['l9', 'l10', 'l13', 'l11', 'l12']));
    if (CC.key === key) return CC;
    const port = L.port, VW = L.VW;
    const mS = port ? { l: 10, r: 10, t: gb + 10, b: 16 } : { l: 28, r: Math.max(28, 0.3 * VW), t: 28, b: 22 };
    const A = fitBox(L, [-HL - 0.035, BY - 0.12, HL + 0.03, FL + 0.01], 10, mS);
    const A1 = fitBox(L, [-0.06, BY - 0.06, 0.06, BY + 0.035], 30, mS);
    const B = { s: 150, x: 0.0004, y: BY + BRY - 0.0004 }, B1 = { s: 158, x: 0.0007, y: BY + BRY - 0.0006 };
    const C0 = fitBox(L, [-0.024, -RB - 0.003, 0.024, YL + 0.012], 80, { l: 6, r: 6, t: 6, b: 6 });
    const C1 = { s: C0.s * 0.97, x: C0.x, y: C0.y + 0.002 };
    const mD = port ? { l: 10, r: 10, t: Math.max(gb, 150) + 10, b: 16 } : { l: Math.min(420, 0.34 * VW), r: 0.14 * VW, t: 24, b: 22 };
    const D0 = fitBox(L, [-0.022, YL + DEEP - VLEN - 0.022, 0.022, YL + DEEP + 0.006], 30, mD);
    const D1 = { s: D0.s * 0.98, x: D0.x, y: D0.y };
    const E0 = fitBox(L, [-0.05, GRIM - 0.112, GX + 0.035, BY + 0.03], 14, port ? mD : { l: Math.min(380, 0.3 * VW), r: 0.12 * VW, t: 24, b: 22 });
    const E1 = { s: E0.s * 1.02, x: E0.x, y: E0.y };
    const F0 = fitBox(L, [GX - 0.03, GRIM - 0.1, CRDX + T.cardW / 2 + 0.012, TY + 0.007], 16, port ? mD : { l: Math.min(420, 0.32 * VW), r: 0.12 * VW, t: 24, b: 22 });
    const F1 = { s: F0.s * 1.04, x: F0.x + 0.002, y: F0.y + 0.001 };
    const sG = Math.sqrt((L.VW * L.VH) / (CL * CW * LH)) / L.S;                 // 화면 넓이 = 카드 문장 글자 칸 CL개
    const G = { s: sG, x: T.cx, y: T.cy }, G2 = { s: sG / Math.sqrt(BODY.ratio), x: T.cx, y: T.cy };
    const H = fitBox(L, T.box8, 40, port ? { l: 8, r: 8, t: Math.max(gb, stackH(sc, ['l9', 'l10', 'l13', 'l11', 'l12'])) + 8, b: 12 } : { l: Math.min(420, 0.28 * VW), r: Math.min(420, 0.28 * VW), t: 20, b: 16 });
    const H1 = { s: H.s * 0.97, x: H.x, y: H.y };
    const I = { s: 1, x: IX, y: IY };
    CC = { key, L, T, G, G2, keys: [[0, A], [0.1, A1], [0.13, B], [0.21, B1], [0.245, C0], [0.32, C1], [0.355, D0], [0.43, D1], [0.47, E0], [0.55, E1], [0.585, F0], [0.66, F1], [0.695, G], [0.7, G], [0.74, G2], [0.785, H], [0.885, H1], [0.925, I], [1, I]] };
    return CC;
  }
  // 왼쪽 위 차례로 쌓이는 라벨들의 높이(세로 화면)
  function stackH(sc, ids) { const st = sc && sc.st; if (!st || !st.l9) return 0; let h = 10; for (const k of ids) if (st[k]) h += (st[k].h || 40) + 6; return h; }
  function cam16(sc, p) {
    const K = cams(sc); let c = camK(K.keys, p);
    // p 0.74 문턱: 넓이가 12% 넘쳤다가 n배로 가라앉는다(되감으면 풀린다)
    if (p >= 0.74 && p < 0.8) { const o = Math.max(0, (sc.thv.ratio || 0) - 1); if (o > 0) c = { s: c.s / Math.sqrt(1 + o), x: c.x, y: c.y }; }
    return c;
  }

  // ── 원경: 통로(배율의 0.35제곱만큼만 커진다) ──
  function aisleDraw(c, kf, ox, oy, d) {
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = mix('ink', 'soot', 0.7); c.fillRect(0, 0, c.canvas.width, c.canvas.height);
    c.setTransform(d * kf, 0, 0, d * kf, d * ox, d * oy);
    const P = (X, Y, Z) => { const f = 1 / (1 + Z); return [VPX + (X - VPX) * f, VPY + (Y - VPY) * f, f]; };
    const XL = -0.62, XR = 0.72, YC = FL - 1.05, ZE = 6;
    const quad = (a, b, e, f, col) => { c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(e[0], e[1]); c.lineTo(f[0], f[1]); c.closePath(); c.fillStyle = col; c.fill(); };
    quad(P(XL, YC, 0), P(XR, YC, 0), P(XR, YC, ZE), P(XL, YC, ZE), mix('ink', 'soot', 0.86));
    quad(P(XL, FL, 0), P(XR, FL, 0), P(XR, FL, ZE), P(XL, FL, ZE), mix('ink', 'soot', 0.42));
    quad(P(-0.12, FL, 0), P(0.22, FL, 0), P(0.22, FL, ZE), P(-0.12, FL, ZE), mix('ink', 'paper', 0.06, 0.35));   // 닳은 길
    quad(P(XL, YC, ZE), P(XR, YC, ZE), P(XR, FL, ZE), P(XL, FL, ZE), mix('ink', 'soot', 0.6));
    // 끝벽의 문(바깥 빛)
    const d0 = P(-0.02, FL - 0.52, ZE), d1 = P(0.15, FL, ZE);
    const gw = c.createRadialGradient((d0[0] + d1[0]) / 2, (d0[1] + d1[1]) / 2, 0.002, (d0[0] + d1[0]) / 2, (d0[1] + d1[1]) / 2, 0.16);
    gw.addColorStop(0, rgba('paper', 0.3)); gw.addColorStop(1, rgba('paper', 0)); c.fillStyle = gw; c.fillRect(d0[0] - 0.2, d0[1] - 0.2, 0.45, 0.45);
    c.fillStyle = mix('paper', 'amber', 0.25, 0.8); c.fillRect(d0[0], d0[1], d1[0] - d0[0], d1[1] - d0[1]);
    // 천장 등
    for (const z of [4.5, 2.6, 1.2]) { const q = P(0.05, YC + 0.06, z), r = 0.16 * q[2]; const lg = c.createRadialGradient(q[0], q[1], 0, q[0], q[1], r); lg.addColorStop(0, rgba('paper', 0.22)); lg.addColorStop(1, rgba('paper', 0)); c.fillStyle = lg; c.fillRect(q[0] - r, q[1] - r, 2 * r, 2 * r); circ({ c, px: 1 / kf }, q[0], q[1], 0.006 * q[2], mix('paper', 'amber', 0.3, 0.9)); }
    // 양쪽 선반: 단 넷, 마구리가 통로를 본다(멀수록 그을음 쪽으로)
    for (let j = 17; j >= 0; j--) {
      const Z = 0.25 + j * 0.34, fog = Math.min(1, Z / 6.2);
      for (const X of [XL + 0.07, XR - 0.07]) for (let t = 0; t < 4; t++) {
        const Y = FL - 0.098 - t * 0.19, q = P(X, Y, Z), r = 0.0725 * q[2];
        c.fillStyle = mix('cu', 'soot', 0.6 + 0.36 * fog); c.beginPath(); c.ellipse(q[0], q[1], r * 0.42, r, 0, 0, TAU); c.fill();
        c.strokeStyle = mix('ink', 'soot', 0.5, 0.9); c.lineWidth = r * 0.12; c.stroke();
      }
    }
    c.strokeStyle = mix('cu', 'soot', 0.75, 0.9);
    for (const X of [XL + 0.07, XR - 0.07]) for (let t = 0; t < 4; t++) { const Y = FL - 0.004 - t * 0.19, a = P(X, Y, 0.1), b = P(X, Y, ZE); c.lineWidth = 0.008 * a[2]; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
    c.restore();
  }
  function far(g, p, sc) {
    const kf = g.k / Math.pow(g.s, 0.65), cx = g.ox + g.fx * g.k, cy = g.oy + g.fy * g.k;
    aisleDraw(g.c, kf, cx - g.fx * kf, cy - g.fy * kf, g.d);
    g.world();
  }
  // 들어 올린 잔 속에 맺히는 통로(거리1 그림을 반 크기로 한 번)
  let FIMG = null;
  function farImg(L) {
    const W = Math.max(2, Math.round(L.VW / 2)), H = Math.max(2, Math.round(L.VH / 2)), key = W + 'x' + H;
    if (FIMG && FIMG.key === key) return FIMG.cv;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const kf = Math.min(W, H); aisleDraw(cv.getContext('2d'), kf, W / 2 - IX * kf, H / 2 - IY * kf, 1);
    FIMG = { key, cv }; return cv;
  }

  // ── 중경: 바닥, 레일, 통, 마개, 망치, 밸린치, 테이블, 잔 ──
  function floor(g) {
    if (g.y1 < FL) return;
    const c = g.c, gr = c.createLinearGradient(0, FL, 0, FL + 0.3); gr.addColorStop(0, mix('ink', 'soot', 0.32)); gr.addColorStop(1, mix('ink', 'soot', 0.75));
    c.fillStyle = gr; c.fillRect(g.x0, FL, g.x1 - g.x0, Math.max(0, g.y1 - FL) + 0.01);
    line(g, g.x0, FL, g.x1, FL, rgba('paper', 0.1), 1);
  }
  function rails(g) {
    const c = g.c;
    c.fillStyle = rgba('soot', 0.55); c.beginPath(); c.ellipse(0, FL - 0.002, HL * 1.08, 0.007, 0, 0, TAU); c.fill();
    for (const s of [-1, 1]) {
      const x = s * RXL; if (!inView(g, x - 0.03, RAILT - 0.02, x + 0.03, FL)) continue;
      rect(g, x - 0.0125, RAILT, 0.025, RAILH, OAKD); srect(g, x - 0.0125, RAILT, 0.025, RAILH, rgba('soot', 0.8), 1);
      if (g.k * 0.025 > 30) { c.strokeStyle = rgba('soot', 0.35); lw(g, 1); for (let i = 1; i < 4; i++) { c.beginPath(); c.arc(x, RAILT + RAILH / 2, 0.0035 * i, 0, TAU); c.stroke(); } }
      poly(g, [x - s * 0.0125, RAILT, x - s * 0.0125 - s * 0.012, RAILT, x - s * 0.0125, RAILT - 0.008], OAK);   // 쐐기
    }
  }
  const N_ = 44;
  function bodyPath(c, bot) { c.beginPath(); for (let i = 0; i <= N_; i++) { const x = -HL + (2 * HL * i) / N_; c.lineTo(x, -rAt(x)); } for (let i = N_; i >= 0; i--) { const x = -HL + (2 * HL * i) / N_; c.lineTo(x, bot ? rAt(x) * bot : rAt(x)); } c.closePath(); }
  const MARKS = (() => { const r = rng(4242), out = []; for (let i = 0; i < 26; i++) { const a = r() * TAU, d = 0.0105 + r() * (i < 4 ? 0.008 : 0.026), x = Math.cos(a) * d; out.push({ x, y: topAt(x) + Math.sin(a) * d * SE * 0.55 + 0.0012, r: 0.0007 + r() * (i < 4 ? 0.0009 : 0.0016) }); } return out; })();
  function caskOut(g, S, p, sc, pMax) {
    const c = g.c;
    if (!inView(g, -HL - 0.005, -RB - 0.01, HL + 0.005, RB + 0.005)) return;
    bodyPath(c);
    const gr = c.createLinearGradient(0, -RB, 0, RB);
    gr.addColorStop(0, OAKD); gr.addColorStop(0.1, OAKL); gr.addColorStop(0.42, OAK); gr.addColorStop(1, mix('cu', 'soot', 0.86));
    c.fillStyle = gr; c.fill();
    c.save(); bodyPath(c); c.clip();
    // 널 이음매(마개 널이 위 가운데)
    c.strokeStyle = rgba('soot', 0.5); lw(g, 1);
    for (let k = -8; k <= 8; k++) {
      const ps = -Math.PI / 2 + EL + (k + 0.5) * 0.224; if (ps <= -Math.PI / 2 + 0.02 || ps >= Math.PI / 2 - 0.02) continue;
      c.beginPath(); for (let i = 0; i <= N_; i++) { const x = -HL + (2 * HL * i) / N_; c.lineTo(x, rAt(x) * Math.sin(ps)); } c.stroke();
    }
    // 나뭇결: 가까이에서만(마개 둘레)
    if (g.k * 0.00025 > 2.2) {
      const r = rng(77), x0 = Math.max(g.x0, -HL), x1 = Math.min(g.x1, HL), y0 = Math.max(g.y0, -RB), y1 = Math.min(g.y1, BY + 0.03);
      c.strokeStyle = rgba('soot', 0.28); lw(g, 1);
      for (let yy = Math.floor(y0 / 0.00028) * 0.00028; yy < y1; yy += 0.00028) {
        const ph = r() * 6.3, am = 0.00005 + 0.00008 * r(); c.beginPath();
        for (let i = 0; i <= 40; i++) { const x = x0 + (x1 - x0) * i / 40; const y = yy + am * Math.sin(x * 2600 + ph) + 0.00006 * Math.sin(x * 9100 + ph * 2); i ? c.lineTo(x, y) : c.moveTo(x, y); }
        c.stroke();
      }
    }
    // 테 여섯(무쇠)
    for (const hx of [-0.094, -0.079, -0.038, 0.038, 0.079, 0.094]) {
      const r = rAt(hx) + 0.0012; c.fillStyle = mix('ink', 'soot', 0.35); c.fillRect(hx - 0.0034, -r, 0.0068, 2 * r);
      line(g, hx - 0.0034, -r, hx - 0.0034, r, rgba('paper', 0.14), 1);
    }
    // 원액이 밴 마개 둘레
    c.save(); c.translate(0, BY); c.scale(1, SE * 1.7); const wr = c.createRadialGradient(0, 0, BRX * 0.9, 0, 0, BRX * 3.4);
    wr.addColorStop(0, mix('amber', 'soot', 0.64, 0.9)); wr.addColorStop(1, mix('amber', 'soot', 0.6, 0)); c.fillStyle = wr; c.beginPath(); c.arc(0, 0, BRX * 3.4, 0, TAU); c.fill(); c.restore();
    // 흘린 자국(되감아도 남는다): 마개가 튈 때 넷, 밸린치 끝 방울 하나, 손님이 흘린 만큼
    const nG = Math.min(MARKS.length - 4, Math.round(S.spill * 18));
    c.fillStyle = mix('amber', 'soot', 0.7, 0.88);
    for (let i = 0; i < MARKS.length; i++) {
      const on = i < 4 ? pMax >= 0.1 : i - 4 < nG; if (!on) continue;
      const m = MARKS[i]; c.beginPath(); c.ellipse(m.x, m.y, m.r * 1.3, m.r * 0.5, 0, 0, TAU); c.fill();
    }
    if (pMax >= 0.525) { const x = valAt(0.515).x; c.beginPath(); c.ellipse(x, topAt(x) + 0.0006, 0.0013, 0.0005, 0, 0, TAU); c.fill(); }
    // 스텐실(이 회차의 통)
    if (NEWNM && g.k * 0.006 > 5) {
      const w = String(NEWNM).toUpperCase().split(' '), col = rgba('paper', 0.6);
      wtext(g, w[0], -0.0585, -0.006, 0.0062, F.sten, col, 'center', 'alphabetic', '700');
      if (w.length > 1) wtext(g, w.slice(1).join(' '), -0.0585, 0.0055, 0.0072, F.sten, col, 'center', 'alphabetic', '700');
      wtext(g, SURVEY, -0.0585, 0.016, 0.0038, F.sten, rgba('paper', 0.45), 'center');
    }
    c.restore();
    bodyPath(c); c.strokeStyle = rgba('soot', 0.8); lw(g, 1.2); c.stroke();
  }
  // 마개 구멍: 젖은 테 안으로 먼 쪽 벽(마구리 결)이 보인다
  function holeTop(g, p) {
    const c = g.c; if (macroOn(g, p) || !inView(g, -BRX - 0.003, BY - BRY - 0.003, BRX + 0.003, BY + BRY + 0.003)) return;
    const cut = irisOf(p) > BRX * 1.05;
    c.save(); if (cut) { c.beginPath(); c.rect(-BRX * 1.2, BY - BRY * 1.2, BRX * 2.4, BRY * 1.2); c.clip(); }
    c.save(); c.beginPath(); c.ellipse(0, BY, BRX, BRY, 0, 0, TAU); c.clip();
    const gr = c.createLinearGradient(0, BY - BRY, 0, BY + BRY); gr.addColorStop(0, mix('cu', 'soot', 0.48)); gr.addColorStop(0.72, mix('cu', 'soot', 0.84)); gr.addColorStop(1, PAL.soot);
    c.fillStyle = gr; c.fillRect(-BRX, BY - BRY, 2 * BRX, 2 * BRY);
    if (g.k * BRX > 40) { c.strokeStyle = rgba('soot', 0.45); lw(g, 1); for (let i = -14; i <= 14; i++) { const x = (i * BRX) / 14.5; c.beginPath(); c.moveTo(x, BY - BRY); c.lineTo(x * 0.96, BY - BRY * 0.1); c.stroke(); } }
    c.restore();
    c.strokeStyle = mix('amber', 'soot', 0.7); lw(g, 1.6); c.beginPath(); c.ellipse(0, BY, BRX, BRY, 0, 0, TAU); c.stroke();
    c.restore();
  }
  // 접사: 마개 구멍의 앞 가장자리. 원액에 젖어 짙어진 앞 널 윗면의 결, 구멍 속 먼 벽(널 두께를 가로지르는 나이테),
  // 그 위로 오르는 김이 결을 휘게 하는 굴절 무늬(구멍 위에서 앞 가장자리 조금 아래까지, 화면 높이의 절반 이상)
  const macroOn = (g, p) => g.k * BRX >= 150 && p > 0.1 && p < 0.24;
  function macroRim(g, p) {
    if (!macroOn(g, p)) return;
    const c = g.c, a = smr(0.1, 0.13, p) * (1 - smr(0.21, 0.25, p)), ph = p * 55 + (g.still ? 0 : g.t * 0.7);
    const x0 = Math.max(g.x0, -BRX * 1.8), x1 = Math.min(g.x1, BRX * 1.8), y0 = g.y0, y1 = g.y1; if (x1 <= x0) return;
    const rimY = (x) => { const u = Math.min(1, Math.abs(x) / BRX); return BY + BRY * Math.sqrt(1 - u * u); };
    const farY = (x) => { const u = Math.min(1, Math.abs(x) / BRX); return BY - BRY * Math.sqrt(1 - u * u); };
    const disp = (x, y) => { const e = clamp((rimY(x) + 0.0011 - y) / 0.0017); return a * e * (0.00004 + 0.00008 * e) * Math.sin(y * 3100 - ph * 1.3 + 1.7 * Math.sin(x * 1300 + ph * 0.5)); };
    const N = 56, dx = (x1 - x0) / N;
    // 앞 널 윗면(먼 쪽 윗면도 같은 결): 가장자리에 가까울수록 젖어 짙다
    const wg = c.createLinearGradient(0, BY + BRY, 0, BY + BRY + 0.0042);
    wg.addColorStop(0, mix('amber', 'soot', 0.72)); wg.addColorStop(0.45, mix('cu', 'soot', 0.6)); wg.addColorStop(1, mix('cu', 'ink', 0.4));
    c.fillStyle = wg; c.fillRect(x0, y0, x1 - x0, y1 - y0);
    // 결(통의 길이 방향): 늦재의 짙은 띠와 이른재의 밝은 실
    const r = rng(9090); let yy = BY - 0.0045;
    while (yy < y1 + 0.0003) {
      const gap = 0.00005 + r() * 0.0001, wv = r() * 6.3, dk = 0.2 + r() * 0.32, lite = r() < 0.32, wpx = lite ? 1 : 1.5 + r() * 2.5;
      if (yy > y0 - 0.0003) {
        c.beginPath();
        for (let i = 0; i <= N; i++) { const x = x0 + i * dx, y = yy + 0.000018 * Math.sin(x * 2100 + wv) + 0.000008 * Math.sin(x * 7300 + wv * 3), d = disp(x, y); i ? c.lineTo(x + d * 0.3, y + d) : c.moveTo(x + d * 0.3, y + d); }
        c.strokeStyle = lite ? rgba('paper', 0.12) : rgba('soot', dk); lw(g, wpx); c.stroke();
      }
      yy += gap;
    }
    // 은결(오크의 방사 조직): 결을 따라 짧고 밝은 얼룩
    for (let i = 0; i < 46; i++) { const x = x0 + r() * (x1 - x0), y = BY - 0.004 + r() * 0.0095, L2 = 0.0002 + r() * 0.0007, ww = 0.000012 + r() * 0.00002, al = 0.05 + r() * 0.07; if (y < y0 || y > y1) continue; const d = disp(x, y); c.fillStyle = rgba('paper', al); c.beginPath(); c.ellipse(x + L2 / 2 + d * 0.3, y + d, L2 / 2, ww, 0, 0, TAU); c.fill(); }
    // 구멍 속 먼 벽: 위는 등불을 받아 밝고 아래로 젖어 어두워진다
    c.save(); c.beginPath(); c.ellipse(0, BY, BRX, BRY, 0, 0, TAU); c.clip();
    const bg = c.createLinearGradient(0, BY - BRY, 0, BY + BRY);
    bg.addColorStop(0, mix('cu', 'paper', 0.1)); bg.addColorStop(0.55, mix('cu', 'soot', 0.42)); bg.addColorStop(1, mix('amber', 'soot', 0.88));
    c.fillStyle = bg; c.fillRect(-BRX, BY - BRY, 2 * BRX, 2 * BRY);
    for (let xr = -BRX; xr <= BRX; xr += 0.00011) {
      const t0 = farY(xr), t1 = rimY(xr); c.beginPath();
      for (let i = 0; i <= 18; i++) { const y = t0 + ((t1 - t0) * i) / 18, d = disp(xr, y); i ? c.lineTo(xr + d, y) : c.moveTo(xr + d, y); }
      c.strokeStyle = rgba('soot', 0.3 + 0.12 * hash2(Math.round(xr * 1e5), 7)); lw(g, 1.3); c.stroke();
    }
    const sg = c.createLinearGradient(0, BY, 0, BY + BRY); sg.addColorStop(0, rgba('amber', 0)); sg.addColorStop(1, rgba('amber', 0.28)); c.fillStyle = sg; c.fillRect(-BRX, BY, 2 * BRX, BRY);
    c.restore();
    // 앞 가장자리: 젖어 빛나는 모서리와 그 안쪽 그늘
    const edge = (off, col, px) => { c.beginPath(); for (let i = 0; i <= N; i++) { const x = clamp(x0 + i * dx, -BRX, BRX), y = rimY(x) + off, d = disp(x, y - 0.0002); i ? c.lineTo(x + d, y) : c.moveTo(x + d, y); } c.strokeStyle = col; lw(g, px); c.stroke(); };
    edge(-0.00006, rgba('soot', 0.6), 5); edge(0, rgba('paper', 0.55), 2);
    // 김의 빛: 밝은 띠와 어두운 띠가 짝을 지어 천천히 오른다(깜박이지 않음)
    c.save(); c.lineCap = 'round';
    for (let j = 0; j < 8; j++) {
      const f = (j / 8 + ph * 0.012) % 1, yb = rimY(0) + 0.0009 - f * 0.0058, al = a * Math.sin(Math.PI * f);
      for (const [o, col] of [[0, rgba('paper', 0.13 * al)], [0.00012, rgba('soot', 0.16 * al)]]) {
        c.beginPath(); for (let i = 0; i <= N; i++) { const x = x0 + i * dx, y = yb + o + 0.00022 * Math.sin(x * 900 + ph * 0.8 + j * 2.1); i ? c.lineTo(x, y) : c.moveTo(x, y); }
        c.strokeStyle = col; lw(g, 9); c.stroke();
      }
    }
    c.restore();
  }
  // 마개: 박힘(0) → 튀어 올라 옆에 눕는다(1). 망치 세 번에 조금씩 들린다
  function bung(g, p) {
    const c = g.c, v = g.th('bung'), knocks = p < 0.005 ? 0 : Math.min(3, Math.floor((p - 0.005) / 0.025 + 0.02));
    const t = clamp(v, 0, 1.2), ar = clamp(v, 0, 1), xr = 0.03;
    const x = xr * t, y = lerp(BY - 0.0035 - 0.0005 * knocks, topAt(xr) - 0.0068, t) - 0.03 * Math.sin(Math.PI * ar), rot = 1.5 * t;
    if (!inView(g, x - 0.015, y - 0.015, x + 0.015, y + 0.02)) return;
    c.save(); c.translate(x, y); c.rotate(rot);
    if (t < 0.02) { c.beginPath(); c.rect(-0.01, -0.01, 0.02, 0.0135 + BRY * 0.3); c.clip(); }
    const gr = c.createLinearGradient(-0.0072, 0, 0.0072, 0); gr.addColorStop(0, OAKD); gr.addColorStop(0.35, OAKL); gr.addColorStop(1, OAKD);
    c.fillStyle = gr; c.beginPath(); c.moveTo(-0.0072, 0); c.lineTo(0.0072, 0); c.lineTo(0.006, 0.0125); c.lineTo(-0.006, 0.0125); c.closePath(); c.fill();
    if (t > 0.05) { c.fillStyle = mix('amber', 'soot', 0.5, 0.6); c.fillRect(-0.0063, 0.0062, 0.0126, 0.0063); }
    c.fillStyle = OAK; c.beginPath(); c.ellipse(0, 0, 0.0072, 0.0072 * SE, 0, 0, TAU); c.fill(); c.strokeStyle = rgba('soot', 0.6); lw(g, 1); c.stroke();
    c.restore();
  }
  function spurt(g, p) {
    if (p < 0.09 || p > 0.104) return; const t = inv(0.09, 0.104, p);
    for (let i = 0; i < 4; i++) { const m = MARKS[i], x = lerp(0, m.x, t), y = lerp(BY - 0.004, m.y, t) - 0.014 * Math.sin(Math.PI * t); circ(g, x, y, 0.0007, rgba('amber', 0.85)); }
  }
  // 나무망치: 자루는 왼쪽으로, 머리는 서서 마개 옆 널을 친다(p 0.03, 0.055, 0.08)
  const MS = [-0.03, topAt(-0.03)];
  function malletAng(p) {
    if (p < 0.005) return -0.4;
    if (p < 0.08) { const u = ((p - 0.005) / 0.025) % 1; return -0.8 * Math.pow(Math.sin(Math.PI * u), 0.75); }
    return -0.55 * smr(0.08, 0.1, p);
  }
  function mallet(g, p) {
    if (p > 0.13) return;
    const c = g.c, HR = 0.0085, HH = 0.015, LEN = 0.075, hc = [MS[0], MS[1] - HH], pv = [hc[0] - LEN, hc[1]], a = malletAng(p), away = smr(0.1, 0.13, p) * 0.16;
    c.save(); c.translate(-away * 0.7, -away); c.translate(pv[0], pv[1]); c.rotate(a); c.translate(-pv[0], -pv[1]);
    c.strokeStyle = OAK; c.lineWidth = 0.0052; c.lineCap = 'round'; c.beginPath(); c.moveTo(hc[0], hc[1]); c.lineTo(pv[0] - 0.006, pv[1]); c.stroke(); c.lineCap = 'butt';
    const gr = c.createLinearGradient(hc[0] - HR, 0, hc[0] + HR, 0); gr.addColorStop(0, OAKD); gr.addColorStop(0.35, OAKL); gr.addColorStop(1, OAKD);
    c.fillStyle = gr; c.fillRect(hc[0] - HR, hc[1] - HH, 2 * HR, 2 * HH);
    c.fillStyle = OAK; c.beginPath(); c.ellipse(hc[0], hc[1] - HH, HR, HR * SE, 0, 0, TAU); c.fill();
    c.strokeStyle = rgba('soot', 0.7); lw(g, 1); c.strokeRect(hc[0] - HR, hc[1] - HH, 2 * HR, 2 * HH);
    c.fillStyle = mix('ink', 'soot', 0.3); c.beginPath(); c.ellipse(pv[0] + 0.004, pv[1], 0.009, 0.007, 0, 0, TAU); c.fill(); c.strokeStyle = rgba('paper', 0.3); lw(g, 1); c.stroke();
    c.restore();
    // 칠 때마다 널이 울린다(둥근 결)
    if (p > 0.02 && p < 0.09) { const u = ((p - 0.005) / 0.025) % 1, f = u < 0.25 ? u / 0.25 : -1; if (f >= 0) { c.strokeStyle = rgba('paper', 0.35 * (1 - f)); lw(g, 1.2); for (let i = 1; i <= 2; i++) { c.beginPath(); c.ellipse(MS[0], MS[1], 0.006 * i * (0.5 + f), 0.006 * i * (0.5 + f) * SE, 0, Math.PI, TAU); c.stroke(); } } }
  }
  // 거북등 그을음(한 번 굽는 무늬): 둘레가 이어지는 보로노이 덩어리와 갈라진 틈
  let CHAR = null;
  function charTex() {
    if (CHAR) return CHAR;
    const N = 256, G = 6, cs = N / G, cv = document.createElement('canvas'); cv.width = N; cv.height = N;
    const x = cv.getContext('2d'), im = x.createImageData(N, N), o = im.data, r = rng(1616), P = [];
    for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) P.push([(i + 0.12 + 0.76 * r()) * cs, (j + 0.12 + 0.76 * r()) * cs]);
    const s0 = RGB.soot, s1 = RGB.ink, hi = RGB.paper;
    for (let yy = 0; yy < N; yy++) for (let xx = 0; xx < N; xx++) {
      const gi = Math.floor(xx / cs), gj = Math.floor(yy / cs);
      let d1 = 1e9, d2 = 1e9, bx = 0, by = 0;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        const ci = gi + di, cj = gj + dj, ii = ((ci % G) + G) % G, jj = ((cj % G) + G) % G, q = P[jj * G + ii];
        const dx = xx - (q[0] + (ci - ii) * cs), dy = (yy - (q[1] + (cj - jj) * cs)) * 1.15, dd = dx * dx + dy * dy;
        if (dd < d1) { d2 = d1; d1 = dd; bx = dx; by = dy; } else if (dd < d2) d2 = dd;
      }
      const e = Math.sqrt(d2) - Math.sqrt(d1), k = (yy * N + xx) * 4, nn = hash2(xx, yy) * 0.1;
      let R, Gc, B;
      if (e < 2.4) { const t = e / 2.4; R = 6 + 14 * t; Gc = 4 + 10 * t; B = 3 + 8 * t; }
      else {
        const sh = Math.pow(clamp(1 - Math.sqrt(d1) / (cs * 0.72)), 2) * clamp(0.55 - (bx + by) / (cs * 1.3)), m = 0.3 + nn;
        R = lerp(s0[0], s1[0], m) + (hi[0] - s1[0]) * sh * 0.24; Gc = lerp(s0[1], s1[1], m) + (hi[1] - s1[1]) * sh * 0.22; B = lerp(s0[2], s1[2], m) + (hi[2] - s1[2]) * sh * 0.2;
      }
      o[k] = R; o[k + 1] = Gc; o[k + 2] = B; o[k + 3] = 255;
    }
    x.putImageData(im, 0, 0); CHAR = cv; return cv;
  }
  const irisOf = (p) => { if (p < 0.2 || p > 0.5) return 0; const o = smr(0.2, 0.27, p), cl = smr(0.455, 0.495, p); return BRX * Math.pow(0.17 / BRX, o) * (1 - cl); };
  const XI = HL - 0.011;
  function cavPath(c) { c.beginPath(); for (let i = 0; i <= N_; i++) { const x = -XI + (2 * XI * i) / N_; c.lineTo(x, -(rAt(x) - ST) * CE); } for (let i = N_; i >= 0; i--) { const x = -XI + (2 * XI * i) / N_; c.lineTo(x, (rAt(x) - ST) * CE); } c.closePath(); }
  // 통 안(잘라 낸 단면): 널의 자른 면, 그을음 벽, 윗공간의 빛, 내려다보이는 액면과 술
  function interior(g, S, p) {
    const ri = irisOf(p); if (ri <= 0) return;
    const c = g.c, icx = 0, icy = BY + 0.012;
    if (!inView(g, icx - ri, icy - ri, icx + ri, icy + ri)) return;
    c.save();
    c.beginPath(); c.arc(icx, icy, ri, 0, TAU); c.clip();
    c.beginPath(); for (let i = 0; i <= N_; i++) { const x = -HL + (2 * HL * i) / N_; c.lineTo(x, topAt(x)); } for (let i = N_; i >= 0; i--) { const x = -HL + (2 * HL * i) / N_; c.lineTo(x, rAt(x) * CE); } c.closePath(); c.clip();
    c.fillStyle = CUT; c.fillRect(-HL, -RB, 2 * HL, 2 * RB);
    c.save(); cavPath(c); c.clip();
    const tex = charTex(), TW = 0.022, x0 = Math.max(g.x0, -XI), x1 = Math.min(g.x1, XI), y0 = Math.max(g.y0, -RB), y1 = Math.min(g.y1, YL + 0.002), ov = 1.2 / g.k;
    for (let ty = Math.floor(y0 / TW) * TW; ty < y1; ty += TW) for (let tx = Math.floor(x0 / TW) * TW; tx < x1; tx += TW) c.drawImage(tex, tx, ty, TW + ov, TW + ov);
    // 젖은 그을음(액면 가까이)과 구멍에서 내려오는 빛
    const wg = c.createLinearGradient(0, YL - 0.03, 0, YL); wg.addColorStop(0, rgba('amber', 0)); wg.addColorStop(1, rgba('amber', 0.2)); c.fillStyle = wg; c.fillRect(-XI, YL - 0.03, 2 * XI, 0.03);
    const lg = c.createLinearGradient(0, BY, 0, YL); lg.addColorStop(0, rgba('paper', 0.2)); lg.addColorStop(1, rgba('paper', 0.03));
    c.fillStyle = lg; c.beginPath(); c.moveTo(-BRX, BY + ST * CE); c.lineTo(BRX, BY + ST * CE); c.lineTo(0.032, YL); c.lineTo(-0.032, YL); c.closePath(); c.fill();
    // 액면: 먼 쪽 반이 띠로 내려다보인다
    const yw = YL / CE;
    c.beginPath(); for (let i = 0; i <= N_; i++) { const x = -XI + (2 * XI * i) / N_, r = rAt(x) - ST, w = Math.sqrt(Math.max(0, r * r - yw * yw)); c.lineTo(x, YL - w * SE); } c.lineTo(XI, YL); c.lineTo(-XI, YL); c.closePath();
    const sg = c.createLinearGradient(0, YL - 0.017, 0, YL); sg.addColorStop(0, mix('amber', 'paper', 0.12)); sg.addColorStop(0.3, mix('amber', 'soot', 0.22)); sg.addColorStop(1, mix('amber', 'soot', 0.5));
    c.fillStyle = sg; c.fill();
    c.fillStyle = rgba('paper', 0.3); c.beginPath(); c.ellipse(0.0025, YL - 0.0095, 0.0065, 0.0016, 0, 0, TAU); c.fill();
    // 잔물결(밸린치가 든 자리)
    if (S.sub > 0) { const ph = (p * 40) % 1; for (let i = 0; i < 3; i++) { const q = (ph + i / 3) % 1; c.strokeStyle = rgba('paper', 0.4 * (1 - q)); lw(g, 1); c.beginPath(); c.ellipse(0, YL - 0.0004, VR + 0.012 * q, (VR + 0.012 * q) * SE * 0.9, 0, Math.PI, TAU); c.stroke(); } }
    const lb = c.createLinearGradient(0, YL, 0, RB); lb.addColorStop(0, mix('amber', 'soot', 0.42)); lb.addColorStop(1, mix('amber', 'soot', 0.86));
    c.fillStyle = lb; c.fillRect(-XI, YL, 2 * XI, RB - YL);
    line(g, -XI, YL, XI, YL, rgba('paper', 0.5), 1.2);
    c.restore();
    cavPath(c); c.strokeStyle = PAL.soot; lw(g, 3); c.stroke();
    const hg = c.createLinearGradient(0, BY, 0, BY + ST * CE); hg.addColorStop(0, mix('paper', 'soot', 0.5)); hg.addColorStop(1, mix('ink', 'soot', 0.5));
    c.fillStyle = hg; c.fillRect(-BRX, BY - 0.0005, 2 * BRX, ST * CE + 0.001);
    c.restore();
  }
  // 밸린치(자른 면): 구리 관, 끝은 좁고 위는 엄지 구멍. 관 속 술 기둥과 막은 동안의 빈 윗부분
  function vShape(c) { c.beginPath(); c.moveTo(-VTR, 0); c.lineTo(-VR, -VTP); c.lineTo(-VR, -VLEN + 0.002); c.lineTo(-VR - 0.0009, -VLEN); c.lineTo(VR + 0.0009, -VLEN); c.lineTo(VR, -VLEN + 0.002); c.lineTo(VR, -VTP); c.lineTo(VTR, 0); c.closePath(); }
  function bShape(c) { const w = VTR * 0.55; c.beginPath(); c.moveTo(-w, 0.0002); c.lineTo(-VRI, -VTP + 0.001); c.lineTo(-VRI, -VLEN - 0.001); c.lineTo(VRI, -VLEN - 0.001); c.lineTo(VRI, -VTP + 0.001); c.lineTo(w, 0.0002); c.closePath(); }
  function valinch(g, S, p) {
    const v = S.v, c = g.c, tp = topOf(v);
    if (!inView(g, Math.min(v.x, tp[0]) - 0.02, tp[1] - 0.025, Math.max(v.x, tp[0]) + 0.02, v.y + 0.01)) return;
    c.save(); c.translate(v.x, v.y); c.rotate(v.a);
    vShape(c); c.fillStyle = cuGrad(g, -VR, VR, 0.05); c.fill();
    bShape(c); c.fillStyle = mix('ink', 'soot', 0.45); c.fill();
    const h = S.amt * DEEP;
    if (h > 0.0003) {
      c.save(); bShape(c); c.clip();
      const gr = c.createLinearGradient(0, -h, 0, 0); gr.addColorStop(0, mix('amber', 'paper', 0.15)); gr.addColorStop(0.12, PAL.amber); gr.addColorStop(1, mix('amber', 'soot', 0.4));
      c.fillStyle = gr; c.fillRect(-VR, -h, 2 * VR, h + 0.001);
      line(g, -VRI, -h, VRI, -h, rgba('paper', 0.75), 1.3);
      c.restore();
    }
    c.strokeStyle = rgba('paper', 0.32); lw(g, 1.2); c.beginPath(); c.moveTo(-VR * 0.72, -VTP); c.lineTo(-VR * 0.72, -VLEN + 0.003); c.stroke();
    if (S.sub > 0) { const sd = v.y - YL; c.save(); vShape(c); c.clip(); c.fillStyle = rgba('amber', 0.3); c.fillRect(-VR - 0.001, -sd, 2 * VR + 0.002, sd + 0.001); c.restore(); }
    c.restore();
  }
  // 손: 관 위쪽을 쥔 주먹과 엄지(손님의 엄지는 라벨지 테, 증류사의 엄지는 구리 테)
  function hand(g, S, p) {
    if (p > 0.69) return;
    const v = S.v, c = g.c, tp = topOf(v);
    if (!inView(g, tp[0] - 0.03, tp[1] - 0.03, tp[0] + 0.03, tp[1] + 0.03)) return;
    c.save(); c.translate(tp[0], tp[1]); c.rotate(v.a);
    c.fillStyle = mix('ink', 'soot', 0.22); c.strokeStyle = rgba('paper', 0.28); lw(g, 1);
    c.beginPath(); c.moveTo(-VR - 0.0022, 0.0035); c.lineTo(VR + 0.0105, 0.0025); c.quadraticCurveTo(VR + 0.014, 0.011, VR + 0.0095, 0.0195); c.lineTo(-VR - 0.0022, 0.0185); c.closePath(); c.fill(); c.stroke();
    for (let i = 1; i < 4; i++) line(g, -VR - 0.0022, 0.0035 + i * 0.0038, -VR + 0.0015, 0.0035 + i * 0.0038, rgba('paper', 0.18), 1);
    if (S.thumb) {
      c.fillStyle = mix('ink', 'soot', 0.1); c.beginPath(); c.ellipse(0.0006, -0.0017, VR + 0.0016, 0.0024, 0, 0, TAU); c.fill();
      c.strokeStyle = S.who === 'g' ? rgba('paper', 0.9) : PAL.cu; lw(g, 2); c.stroke();
      c.beginPath(); c.moveTo(VR + 0.001, -0.0012); c.quadraticCurveTo(VR + 0.009, 0.0, VR + 0.0105, 0.0035); c.stroke();
    } else {
      c.fillStyle = PAL.soot; c.beginPath(); c.ellipse(0, 0, VRI, VRI * 0.4, 0, 0, TAU); c.fill();
      c.fillStyle = mix('ink', 'soot', 0.1); c.beginPath(); c.ellipse(VR + 0.0062, -0.0055, 0.0042, 0.0022, -0.7, 0, TAU); c.fill();
      c.strokeStyle = rgba('paper', 0.35); lw(g, 1.2); c.stroke();
    }
    c.restore();
  }
  function tipDrop(g, p) {
    if (p < 0.47 || p > 0.525) return;
    const col = mix('amber', 'paper', 0.1, 0.75);
    if (p < 0.515) { const v = valAt(p), r = 0.0011 * smr(0.47, 0.505, p); if (r > 0.0001) drop(g, v.x, v.y + r * 1.3, r, 0.45, col); }
    else { const t = inv(0.515, 0.525, p), v0 = valAt(0.515), yE = topAt(v0.x) - 0.0004; drop(g, v0.x, lerp(v0.y + 0.0014, yE, t * t), 0.0011 * (1 - 0.3 * t), 0.15, col); }
  }
  function table(g) {
    if (!inView(g, TX0 - 0.01, TY - 0.02, TX1 + 0.01, FL)) return;
    const c = g.c;
    for (const x of [TX0 + 0.014, TX1 - 0.014]) rect(g, x - 0.004, TY, 0.008, FL - TY, OAKD);
    rect(g, TX0 + 0.014, TY + 0.034, TX1 - TX0 - 0.028, 0.006, OAKD);
    c.fillStyle = mix('cu', 'ink', 0.55); c.fillRect(TX0 + 0.003, TY - 0.011, TX1 - TX0 - 0.006, 0.011);
    const gr = c.createLinearGradient(0, TY, 0, TY + 0.009); gr.addColorStop(0, OAKL); gr.addColorStop(1, OAKD);
    c.fillStyle = gr; c.fillRect(TX0, TY, TX1 - TX0, 0.009);
    rect(g, CRDX - 0.009, TY - HOLD, 0.018, HOLD, OAKD); line(g, CRDX - 0.009, TY - HOLD, CRDX + 0.009, TY - HOLD, rgba('paper', 0.2), 1);
  }
  // 노징 잔: 잔에 든 술(밸린치 가득 = 볼의 62%)과 문턱의 출렁임
  function glassOn(g, S, p, sc) {
    if (p > 0.89 && p < 0.968) return;   // 들어 올린 동안
    const slosh = Math.max(0, g.th('pour') - 1) * 0.5, f = clamp(S.gl * 0.62 * (1 + slosh));
    tulip(g, GX, TY, GH, f, { col: rgba('amber', 0.72) });
    // 붓는 줄기
    const pour = S.pour === 1 || (g.still && p >= 0.62 && p < 0.64);
    if (pour && S.amt > 0.002) { const v = S.v, ly = TY - GH * (0.42 + 0.3 * f); stream(g, v.x, v.y, GX, ly, pw(g, 3), rgba('amber', 0.85)); }
    if (S.pour === 2 && S.amt > 0.002 && !g.still) { const v = S.v; stream(g, v.x, v.y, v.x + 0.002, v.y + 0.05, pw(g, 2.5), rgba('amber', 0.7)); }
  }

  // ── 근경: 카드와 본문 면, 카드 더미, 배율 눈금, 두 비, 향의 굴절, 들어 올린 잔, 열여섯 잔 ──
  // 구멍 위로 오르는 향의 굴절: 밝은 선과 어두운 선이 짝을 지어 흔들리며 위로 퍼진다(위상은 p와 시간)
  function shimmer(g, p) {
    const a = smr(0.1, 0.13, p) * (1 - smr(0.21, 0.25, p)); if (a <= 0.01 || g.k * BRX >= 150) return;
    const c = g.c, ph = p * 70 + (g.still ? 0 : g.t * 0.55), n = 36;
    c.save(); c.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const f = i / n, y0 = BY - BRY * 0.5 - f * 0.0118, amp = 0.00016 + 0.00075 * f, wl = 0.0011 + 0.0014 * f, spread = BRX * (0.85 + 1.5 * f);
      c.strokeStyle = i & 1 ? rgba('paper', 0.2 * a * (1 - f * 0.5)) : rgba('soot', 0.3 * a * (1 - f * 0.5)); lw(g, 1.8);
      c.beginPath();
      for (let k = 0; k <= 32; k++) { const x = -spread + (2 * spread * k) / 32, env = Math.cos((x / spread) * Math.PI / 2), y = y0 + env * amp * Math.sin(x / wl + ph + i * 0.9) + env * amp * 0.4 * Math.sin(x / (wl * 0.37) - ph * 1.3); k ? c.lineTo(x, y) : c.moveTo(x, y); }
      c.stroke();
    }
    c.restore();
  }
  function cardText(g, p, T, S) {
    const c = g.c, k = g.k, x0 = T.bx0 - MG, y0 = T.by0 - MG;
    if (!inView(g, T.all[0], T.all[1], T.all[2], T.all[3])) return;
    const flow = smr(0.745, 0.79, p), d = g.d;
    // 카드(구리 테)
    rect(g, x0, y0, T.cardW, T.cardH, PAL.paper); srect(g, x0 + MG * 0.3, y0 + MG * 0.3, T.cardW - MG * 0.6, T.cardH - MG * 0.6, PAL.cu, 1.5);
    const tw = CW * k, th = LH * k, fpx = CW * 0.84 * k;
    const yTop = Math.max(g.R.y, 0) - th, yBot = Math.min(g.R.y + g.H, g.still ? g.H : E.CH) + th, xR = g.R.x + g.W + tw;
    // 카드 문장(p 0.62–0.665에 한 글자씩 적힌다)
    const nW = g.still && p >= 0.665 ? CL : Math.floor(CL * smr(0.62, 0.665, p) + 1e-6);
    c.save(); c.setTransform(d, 0, 0, d, 0, 0);
    if (nW > 0 && fpx >= 1.2) {
      if (fpx >= 4) { c.font = `400 ${fpx.toFixed(2)}px ${F.serif}`; c.textAlign = 'center'; c.textBaseline = 'middle'; }
      c.fillStyle = PAL.ink;
      for (let j = 0; j < nW; j++) {
        const X = g.ox + (T.bx0 + (j % T.C) * CW) * k, Y = g.oy + (T.by0 + Math.floor(j / T.C) * LH) * k;
        if (X > xR || X + tw < 0 || Y > yBot || Y + th < yTop || CA[j] === ' ') continue;
        if (fpx >= 4) c.fillText(CA[j], X + tw / 2, Y + th / 2); else c.fillRect(X + tw * 0.2, Y + th * 0.35, tw * 0.6, th * 0.3);
      }
    }
    // 본문 면(0.70–0.74: 카메라가 물러나는 가장자리 바로 안까지 깔린다) → 카드 더미(0.745–0.79)
    if (p >= 0.7 && T.NR) {
      let fw = 1e9, fh = 1e9; if (p < 0.74) { fw = (g.x1 - g.x0) * 0.47; fh = (g.y1 - g.y0) * 0.47; }
      const N = T.NR, rest = BODY.rest, PX = T.PX, PY = T.PY, PS = T.PS; let m = 0;
      const K1 = Math.max(1, T.K - 1);
      for (let i = 0; i < N; i++) {
        let x = T.SX[i], y = T.SY[i], s2 = 1;
        if (flow > 0) { const a = (0.55 * (T.KC[i] - 1)) / K1, f = ease(clamp((flow - a) / 0.45)); x = lerp(x, T.KX[i], f); y = lerp(y, T.KY[i], f); }
        else if (p < 0.74) { const q = Math.max(Math.abs(x + CW / 2 - T.cx) / fw, Math.abs(y + LH / 2 - T.cy) / fh); if (q >= 1) { PS[i] = 0; continue; } s2 = clamp((1 - q) * 24); }
        const X = g.ox + x * k, Y = g.oy + y * k;
        if (X > xR || X + tw < 0 || Y > yBot || Y + th < yTop) { PS[i] = 0; continue; }
        PX[i] = X; PY[i] = Y; PS[i] = s2; m++;
      }
      if (m) {
        c.fillStyle = mix('paper', 'ink', 0.12);
        for (let i = 0; i < N; i++) { const s2 = PS[i]; if (!s2) continue; const w = tw * 0.92 * s2, h = th * 0.86 * s2; c.fillRect(PX[i] + (tw - w) / 2, PY[i] + (th - h) / 2, w, h); }
        if (fpx >= 1.2) {
          c.fillStyle = PAL.ink;
          if (fpx >= 4) { c.font = `400 ${fpx.toFixed(2)}px ${F.serif}`; c.textAlign = 'center'; c.textBaseline = 'middle'; }
          for (let i = 0; i < N; i++) { if (PS[i] < 0.6 || rest[i] === ' ') continue; if (fpx >= 4) c.fillText(rest[i], PX[i] + tw / 2, PY[i] + th / 2); else c.fillRect(PX[i] + tw * 0.2, PY[i] + th * 0.35, tw * 0.6, th * 0.3); }
        }
      }
    }
    c.restore();
    // 쌓인 카드의 구리 테(글자가 다 오면 그어진다)
    if (flow > 0) {
      const K1 = Math.max(1, T.K - 1); c.strokeStyle = PAL.cu; lw(g, 1.2);
      for (let kk = 1; kk <= T.K; kk++) {
        const a = (0.55 * (kk - 1)) / K1, f = clamp((flow - a) / 0.45 * 1.2 - 0.2); if (f <= 0) continue;
        const yy = y0 - kk * T.U, last = kk === T.K, hh = last ? (Math.ceil((T.NR - (T.K - 1) * CL) / T.C) * LH + 2 * MG) : T.U;
        c.save(); c.setLineDash([2 * (T.cardW + hh) * f, 1]); c.strokeRect(x0, yy + T.U - hh, T.cardW, hh); c.restore();
      }
    }
  }
  // 배율 눈금(0에서): 0.69–0.745는 화면 왼쪽, 0.745–0.785에 카드 더미 옆 월드 눈금으로 옮겨 간다
  function ruler(g, p, T, L, sc) {
    const c = g.c, grow = smr(0.69, 0.71, p); if (grow <= 0) return;
    const m = ease(smr(0.745, 0.785, p)), H = g.H, VHu = L.live ? L.VHu : g.H;
    const hx = L.port ? 22 : 34, hy0 = VHu - 22, hy1 = L.port ? H * 0.36 : H * 0.3;
    const w0 = g.toS(T.rulX, T.base), w1 = g.toS(T.rulX, T.base - T.RMAX * T.U);
    const X = lerp(hx, w0[0], m), Y0 = lerp(hy0, w0[1], m), Y1 = lerp(hy1, w1[1], m), RM = T.RMAX;
    const yOf = (v) => lerp(Y0, Y1, v / RM);
    c.save(); c.setTransform(g.d, 0, 0, g.d, g.d * g.R.x, g.d * g.R.y);
    const top = lerp(Y0, Y1, grow);
    c.strokeStyle = rgba('paper', 0.85); c.lineWidth = 1.5; c.beginPath(); c.moveTo(X, Y0); c.lineTo(X, top); c.stroke();
    c.font = `400 11px ${F.mono}`; c.textAlign = 'right'; c.textBaseline = 'middle'; c.fillStyle = rgba('paper', 0.85);
    const step = Math.abs(Y0 - Y1) / RM < 3 ? 5 : 1;
    for (let v = 0; v <= RM; v += step) {
      if (v / RM > grow + 1e-6) break;
      const y = yOf(v), major = v % 5 === 0; c.beginPath(); c.moveTo(X, y); c.lineTo(X + (major ? 9 : 4), y); c.stroke();
      if (major) c.fillText(String(v), X - 4, y);
    }
    if (grow >= 1) { c.textAlign = 'left'; c.fillText('배', X + 3, Y1 - 10); }
    // 페이지 바늘: 0.70–0.74에 카메라 넓이를 따라 1 → n(문턱에서 넘쳤다 가라앉는다)
    const e = ease(inv(0.7, 0.74, p)), ov = p >= 0.74 && p < 0.8 ? Math.max(0, (sc.thv.ratio || 0) - 1) : 0;
    const vp = p < 0.7 ? 1 : Math.pow(BODY.ratio, e) * (1 + ov);
    if (p >= 0.695) { const y = yOf(Math.min(vp, RM * 1.05)); c.fillStyle = PAL.amber; c.beginPath(); c.moveTo(X - 2, y); c.lineTo(X - 13, y - 6); c.lineTo(X - 13, y + 6); c.closePath(); c.fill(); c.strokeStyle = PAL.amber; c.lineWidth = 2; c.beginPath(); c.moveTo(X - 2, y); c.lineTo(X + 12, y); c.stroke(); }
    // 증류기 바늘(6번 ÷ 7번)
    if (RATIO && p >= 0.8) { const y = yOf(RATIO), a = smr(0.8, 0.83, p); c.fillStyle = mix('cu', 'paper', 0.25); c.beginPath(); c.moveTo(X + 2, y); c.lineTo(X + 2 + 11 * a, y - 6 * a); c.lineTo(X + 2 + 11 * a, y + 6 * a); c.closePath(); c.fill(); }
    c.restore(); g.world();
  }
  // 수기 더미(한 칸 = 카드 한 장 높이)와 워시 스틸 실루엣: 테이블 아래에서 올라온다
  function receiver(g, cx, by, w, U, f) {
    const c = g.c, h = U * 0.9;
    c.save(); c.beginPath(); c.rect(cx - w, by - U * f, 2 * w, U * f + 1e-4); c.clip();
    c.fillStyle = mix('cu', 'soot', 0.5); c.strokeStyle = mix('cu', 'paper', 0.15); lw(g, 1);
    c.beginPath(); c.moveTo(cx - w * 0.42, by - U * 0.04); c.lineTo(cx + w * 0.42, by - U * 0.04); c.lineTo(cx + w * 0.46, by - h * 0.7); c.quadraticCurveTo(cx + w * 0.46, by - h * 0.92, cx + w * 0.12, by - h * 0.94); c.lineTo(cx + w * 0.12, by - h); c.lineTo(cx - w * 0.12, by - h); c.lineTo(cx - w * 0.12, by - h * 0.94); c.quadraticCurveTo(cx - w * 0.46, by - h * 0.92, cx - w * 0.46, by - h * 0.7); c.closePath(); c.fill(); c.stroke();
    c.restore();
    if (f < 1) { c.save(); c.setLineDash([pw(g, 3), pw(g, 3)]); srect(g, cx - w * 0.46, by - U, w * 0.92, U * (1 - f), mix('cu', 'paper', 0.2, 0.6), 1); c.restore(); }
  }
  function stillPair(g, p, T) {
    const c = g.c, rise = ease(smr(0.79, 0.835, p)); if (rise <= 0) return;
    if (!inView(g, T.recX - 0.02, T.base - T.stH - 0.03, T.stX + T.stW + 0.02, TY)) return;
    c.save(); c.beginPath(); c.rect(g.x0, g.y0, g.x1 - g.x0, T.base - g.y0); c.clip();
    const dy = (1 - rise) * (T.stH + 0.02);
    if (RATIO) { const full = Math.floor(RATIO); for (let i = 0; i < Math.ceil(RATIO); i++) { const r2 = ease(smr(0.8 + i * 0.0035, 0.815 + i * 0.0035, p)); if (r2 <= 0) break; receiver(g, T.recX, T.base - i * T.U + (1 - r2) * T.U * 1.5 + dy * 0, T.recW, T.U, i < full ? 1 : RATIO - full); } }
    c.translate(0, dy);
    if (RATIO) { still(g, T.stX, T.base, T.stW, { neck: T.stW * 1.25, dark: 0.55 }); c.fillStyle = rgba('soot', 0.38); c.beginPath(); potPath(c, T.stX, T.base, T.stW, T.stW * 0.86); c.fill(); }
    else { c.save(); c.setLineDash([pw(g, 5), pw(g, 4)]); c.strokeStyle = rgba('paper', 0.6); lw(g, 1.4); c.beginPath(); potPath(c, T.stX, T.base, T.stW, T.stW * 0.86); c.stroke(); c.restore(); }
    c.restore();
  }
  // 들어 올린 잔: 볼이 화면을 덮고, 술이 든 아래쪽에는 통로가 거꾸로(구면 굴절, 가운데일수록 크게) 호박빛으로 맺힌다
  function lifted(g, p, S, L) {
    const t = ease(smr(0.89, 0.925, p)), u = ease(smr(0.94, 0.968, p)); if (t <= 0 || u >= 1) return;
    const c = g.c, W = g.W, H = g.H, d = g.d, img = farImg(L);
    const b0 = g.toS(GX, TY - GH * 0.6), r0 = Math.max(4, GH * 0.33 * g.k), rF = Math.hypot(W, H) * 0.56;
    let cx = lerp(b0[0], W / 2, t), cy = lerp(b0[1], H / 2, t), r = r0 * Math.pow(rF / r0, t);
    cy += u * (H / 2 + r * 1.05); r *= 1 - 0.3 * u;
    const f = clamp(S.gl), cv = f > 0.01 ? 0.12 + 0.88 * f : 0, yl = cy + r * (1 - 2 * cv), tilt = -g.vel * 0.105;
    const si = (2 * r) / Math.hypot(W, H);
    c.save(); c.setTransform(d, 0, 0, d, d * g.R.x, d * (g.R.y + g.sh));
    c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.clip();
    // 빈 쪽: 유리 너머 바로 선 통로
    c.save(); c.translate(cx, cy); c.scale(si * 1.04, si * 1.04); c.drawImage(img, -W / 2, -H / 2, W, H); c.restore();
    if (cv > 0) {
      c.save(); c.beginPath(); c.moveTo(cx - r * 1.2, yl - tilt * r); c.lineTo(cx + r * 1.2, yl + tilt * r); c.lineTo(cx + r * 1.2, cy + r * 1.2); c.lineTo(cx - r * 1.2, cy + r * 1.2); c.closePath(); c.clip();
      for (const [rr, mm] of [[1, 1.15], [0.8, 1.42], [0.52, 1.8]]) { c.save(); c.beginPath(); c.arc(cx, cy, r * rr, 0, TAU); c.clip(); c.translate(cx, cy); c.rotate(Math.PI); c.scale(si * mm, si * mm); c.drawImage(img, -W / 2, -H / 2, W, H); c.restore(); }
      c.globalCompositeOperation = 'multiply'; c.fillStyle = mix('amber', 'paper', 0.05, 0.95); c.fillRect(cx - r, cy - r, 2 * r, 2 * r);
      c.globalCompositeOperation = 'source-over';
      const rg = c.createRadialGradient(cx, cy, r * 0.3, cx, cy, r); rg.addColorStop(0, rgba('amber', 0.06)); rg.addColorStop(1, rgba('soot', 0.55)); c.fillStyle = rg; c.fillRect(cx - r, cy - r, 2 * r, 2 * r);
      c.restore();
      c.strokeStyle = rgba('paper', 0.7); c.lineWidth = Math.max(1.5, r * 0.006); c.beginPath(); c.moveTo(cx - r, yl - tilt * r); c.lineTo(cx + r, yl + tilt * r); c.stroke();
    }
    c.restore();
    c.save(); c.setTransform(d, 0, 0, d, d * g.R.x, d * (g.R.y + g.sh));
    c.strokeStyle = rgba('paper', 0.4); c.lineWidth = Math.max(2, r * 0.018); c.beginPath(); c.arc(cx, cy, r * 0.985, 0, TAU); c.stroke();
    c.strokeStyle = rgba('paper', 0.22); c.lineWidth = Math.max(2, r * 0.03); c.beginPath(); c.arc(cx, cy, r * 0.86, Math.PI * 1.12, Math.PI * 1.42); c.stroke();
    c.restore(); g.world();
  }
  // 잔 줄의 열여섯 잔: 잔 줄 자리에서 테이블(화면 앞쪽 판)로 올라온다. 마른 테 자국은 가장 높이 찼던 자리
  const RGP = 'M5 39h10v-1h-4v-9c5-1 7-7 6-16l-2-9H5L3 13c-1 9 1 15 6 16v9H5z';
  let RGPATH = null;
  function rgDraw(c, x, by, s, liq, hi, col, ringW) {
    if (!RGPATH) RGPATH = new Path2D(RGP);
    c.save(); c.translate(x - 10 * s, by - 40 * s); c.scale(s, s);
    if (liq > 0.002) { c.save(); c.clip(RGPATH); c.globalAlpha = 0.8; c.fillStyle = col; c.fillRect(0, 30 - 17 * liq, 20, 17 * liq); c.restore(); }
    if (ringW > 0 && hi > 0.01) { c.strokeStyle = rgba('paper', 0.55 + 0.3 * Math.min(1, ringW - 0.8)); c.lineWidth = ringW; c.beginPath(); c.moveTo(3, 30 - 17 * hi); c.lineTo(17, 30 - 17 * hi); c.stroke(); }
    c.strokeStyle = rgba('paper', 0.7); c.lineWidth = 1; c.stroke(RGPATH);
    c.restore();
  }
  // 테이블 판: 아주 넓은 화면은 한 줄 열여섯, 넓은 화면은 여덟씩 두 줄, 폰은 넷씩 네 줄.
  // 줄 높이는 그 줄 주 수치 칩의 높이로 정하고, 판 묶음은 마지막 한마디 띠(p = 1에서 화면 높이의 63-64%) 위에 둔다
  function rowLay(L, sc) {
    const VW = L.VW, VH = L.VH, mob = L.port && VW <= 720;
    const cols = mob ? 4 : VW >= 1800 ? 16 : 8, rows = 16 / cols, m = mob ? 10 : 28, pitch = (VW - 2 * m) / cols;
    const gh = mob ? (VH < 800 ? 24 : 30) : clamp(VH * 0.07, 40, 62), ys = [], ch = [];
    const chips = sc && sc.st.chips;
    for (let r = 0; r < rows; r++) { let h = 0; for (let i = r * cols; i < (r + 1) * cols; i++) h = Math.max(h, (chips && chips[i] && chips[i].h) || 46); ch.push(h); }
    let tot = 0; for (let r = 0; r < rows; r++) tot += ch[r] + 6 + gh + 14;
    const l14 = sc && sc.st.l14, topY = 10 + ((l14 && l14.h) || 52) + 10;
    let y = mob ? topY : Math.max(topY, 0.63 * VH - 14 - tot);
    for (let r = 0; r < rows; r++) { y += ch[r] + 6 + gh; ys.push(y); y += 14; }
    return { cols, rows, m, pitch, gh, ys, mob };
  }
  // 잔 줄: 테이블로 올라간 잔의 자리를 비운다(되감으면 그 자리로 곧장, 장면이 지나가면 아래에서 밀려 올라온다)
  function railSet(sc, n, slide) {
    if (sc.st.rn === n) return; sc.st.rn = n;
    ROW.gl.forEach((q, i) => { const o = i < n; if (q.el.classList.contains('s16o') !== o) { q.el.classList.toggle('s16n', !slide); q.el.classList.toggle('s16o', o); } });
  }
  function railBg(v) { const r = $('#row'); if (!r) return; const s = v > 0.001 ? `100% ${(100 * (1 - v)).toFixed(1)}%` : ''; if (r.style.backgroundSize !== s) r.style.backgroundSize = s; }
  const gPos = (RL, i) => ({ x: RL.m + ((i % RL.cols) + 0.5) * RL.pitch, y: RL.ys[Math.floor(i / RL.cols)], s: RL.gh / 40 });
  const riseOf = (p, i) => ease(smr(0.962 + 0.0011 * i, 0.98 + 0.0011 * i, p));
  function railRects(sc) {
    const st = sc.st, key = E.W + 'x' + E.H;
    if (st.rrK === key && st.rr) return st.rr;
    st.rrK = key; st.rr = ROW.gl.map((q) => { const r = q.el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.bottom, s: Math.min(r.width / 20, r.height / 40) }; });
    return st.rr;
  }
  const liqOf = (q) => { const m = /scaleY\(([\d.]+)\)/.exec(q.tr || ''); return m ? +m[1] : 0; };
  function rowGlasses(g, p, S, L, sc) {
    const RL = rowLay(L, sc), live = !g.still, plank = live ? ease(smr(0.955, 0.972, p)) : 1, c = g.c, d = g.d;
    if (plank <= 0) return;
    c.save(); c.setTransform(d, 0, 0, d, d * g.R.x, d * (g.R.y + g.sh));
    for (let r = 0; r < RL.rows; r++) {
      const y = lerp(g.H + 40 + r * 24, RL.ys[r], plank), x0 = RL.m - 12, w = g.W - 2 * RL.m + 24;
      c.fillStyle = mix('cu', 'ink', 0.5); c.fillRect(x0, y - 7, w, 7); c.fillStyle = mix('cu', 'soot', 0.72); c.fillRect(x0, y, w, 9);
      c.fillStyle = rgba('paper', 0.18); c.fillRect(x0, y - 7, w, 1);
    }
    const rr = live ? railRects(sc) : null;
    for (let i = 0; i < 16; i++) {
      const q = ROW.gl[i], tg = gPos(RL, i), t = live ? riseOf(p, i) : 1;
      if (t <= 0) continue;   // 아직 잔 줄에 있다
      const s0 = rr && rr[i] ? { x: rr[i].x, y: rr[i].y - g.R.y, s: rr[i].s } : { x: tg.x, y: g.H + 60, s: tg.s };
      const x = lerp(s0.x, tg.x, t), y = lerp(s0.y, tg.y, t) - Math.sin(Math.PI * t) * 36, s = lerp(s0.s, tg.s, t);
      const L0 = live && q ? liqOf(q) : 1, hi = live && q ? q.hi : 1, last = i === 15;
      const liq = last ? lerp(L0, clamp(S.gl), t) : L0 * (1 - t);
      rgDraw(c, x, y, s, liq, hi, i >= 11 ? PAL.amber : PAL.cu, last ? 0 : lerp(0.8, 1.5, t));
    }
    c.restore(); g.world();
  }
  function vignette(g) {
    const c = g.c; c.save(); g.screen();
    const rg = c.createRadialGradient(g.W / 2, g.H / 2, Math.min(g.W, g.H) * 0.35, g.W / 2, g.H / 2, Math.hypot(g.W, g.H) * 0.62);
    rg.addColorStop(0, rgba('soot', 0)); rg.addColorStop(1, rgba('soot', 0.42)); c.fillStyle = rg; c.fillRect(0, 0, g.W, g.H);
    c.restore(); g.world();
  }

  // ── 라벨 ──
  const PLT = (t, s) => `<span class="lab plate">${t}<small>${s}</small></span>`;
  // 캡션은 그림의 이름만(40자 이하)
  function whoHtml(S) {
    let a;
    if (S.thumb) a = (S.who === 'g' ? '손님의 엄지가 막은 위 구멍' : '증류기가 대신 막은 위 구멍') + (S.amt < 0.03 ? ' · 빈 관' : '');
    else if (S.gl > 0.01 || S.pour === 1) a = '잔 위에서 뗀 엄지';
    else a = S.sub > 0 ? '열린 위 구멍 · 통의 액면까지 오른 술' : '열린 위 구멍';
    return PLT('밸린치 위 구멍', a);
  }
  function amtHtml(hr) {
    if (hr < 0.01) return ilab('잔이 비었다: 잔 위에서 뗄 술 기둥이 없었다<br>잔에 든 양 = π r² h, h = 0');
    return ilab(`잔에 든 양 = π r² h ≈ π × 0.9² × ${nf(HM * 100 * hr, 0)} ≈ ${Math.round(VFULL * hr)} mL<br>r = 밸린치 안 반지름(cm), h = 엄지로 막은 술 기둥(cm)`);
  }
  // 열여섯 잔의 주 수치: 그 잔의 거대한 숫자 글자(단위 포함)와 판정 표시(검정은 근거 번호와 열람일, 파생은 식)
  // 폰(nar)에서는 잔의 차례가 곧 장면 번호라 장면 번호를 빼고 판정 표시만 남긴다
  function chipHtml(i, nar) {
    const q = ROW.gl[i], id = q ? q.el.dataset.g : '', s = q && q.sc, gv = s && $('.gv', s.stage), pre = nar ? '' : id + ' · ';
    const kind = gv ? gv.dataset.num || 'none' : 'none', sr = gv && $('.sr', gv), what = sr ? sr.textContent.trim() : '';
    let val = '';
    if (gv) for (const n of gv.childNodes) { if (n.nodeType === 1 && n.classList.contains('sr')) continue; const t = (n.textContent || '').trim(); if (!t) continue; val += (val && !/^(%|일|초|배|자|개월)$/.test(t) ? ' ' : '') + t; }
    if (kind === 'verified') { const m = /(\d+)번/.exec(what), n = m ? +m[1] : null, c = n && CELL(n); return `<span class="lab v s16k" data-num="verified"><b>${esc(val)}</b>${c ? sup(c.src) : ''}<small>${pre}${n ? `${n}번 · ` : ''}${c ? `${c.read} 열람` : ''}</small></span>`; }
    if (kind === 'derived') return `<span class="lab d s16k" data-num="derived"><b>${esc(val)}</b><small>${pre}${esc(what)}</small></span>`;
    if (kind === 'counted') return `<span class="lab c s16k" data-num="counted"><b>${esc(val)}</b><small>${pre}페이지가 센 값</small></span>`;
    if (kind === 'log') return `<span class="lab l s16k" data-num="log"><b>${esc(val)}</b><small>${pre}회차 기록</small></span>`;
    return `<span class="lab u s16k" data-num="none"><b>—</b><small>${pre}「미검정」</small></span>`;
  }
  const remeasure = (l) => { if (l && l.el.isConnected) { l.w = l.el.offsetWidth; l.h = l.el.offsetHeight; } };
  const lit = (a, b) => (p) => p > a && p < b;
  function corner(sc) {
    const st = sc.st, p = sc.pL.mid; let y = 10;
    for (const l of st.cs) { if (l.vis && !l.vis(p, sc)) continue; l.cy = y; y += (l.h || 40) + 6; }
  }

  SC['S-16'] = {
    init(sc) {
      const st = sc.st; sc.noCtl = true; st.live = false; st.amt = 0; st.gl = 0; st.thumb = false; st.who = null; st.spill = 0; st.pouring = 0; st.hRel = 1;
      const cs = [];
      const C = (html, vis, cls) => { const l = addLab(sc, html, { cls: cls || '', vis }); l.sx = () => 10; l.sy = () => (l.cy == null ? 10 : l.cy); cs.push(l); return l; };
      st.l1 = C(PLT('이 회차의 통', 'S-13 끝에서 채운 통 · 나무망치와 밸린치'), lit(-1, 0.11), 's16s');
      st.l2 = C(PLT('마개 구멍 가장자리', '원액에 젖은 오크 결과 향의 굴절'), lit(0.115, 0.22), 's16s');
      st.l3 = C(PLT('통 안', '거북등처럼 갈라진 그을음 면과 호박색 액면'), lit(0.225, 0.33), 's16s');
      st.l5 = C(whoHtml(defState(0.4)), lit(0.335, 0.62), 's16s');
      st.l4 = C(ilab('막은 동안 관 위 공기 = 대기압 − ρgh<br>h = 술 기둥 높이: 그만큼 술이 관에 버틴다'), lit(0.36, 0.56), 's16i');
      st.l6 = C(ilab('떼면 토리첼리 유출 v = √(2gh)<br>끝 구멍이 관보다 좁아 1초 안쪽에 다 빠진다'), lit(0.47, 0.62), 's16i');
      st.l7 = C(amtHtml(1), lit(0.62, 0.69), 's16i');
      st.l8 = C(`<div class="s16card"><p class="s16ck" aria-hidden="true">시음 카드</p><p class="line self" data-t="body"><span class="mk-self">${TULIP}<span class="sr">「자가 품평」 </span></span>${esc(CARD)}</p></div>`, lit(0.655, 0.69), 's16cp');
      st.l9 = C(rlab('배율 눈금 · 카메라가 물러난 넓이 · 0에서'), lit(0.69, 0.89), 's16r');
      st.l10 = C('<div class="lstack"></div>', lit(0.74, 0.89));
      st.l13 = C(`<div class="lstack">${V6 ? vlab(6, `${V6 / 10000}만 토큰`, { sub: '6번 충전량' }) : ulab('충전량', '6번 빈 병')}${V7 ? vlab(7, `${V7 / 10000}만 토큰`, { sub: '7번 수기' }) : ulab('수기', '7번 빈 병')}</div>`, lit(0.8, 0.89), 's16v');
      st.l14 = C(`<span class="lab l"><b>찬 병 <i data-num="log">${D.log.cellsFilled}</i> · 빈 병 <i data-num="log">${D.log.cellsEmpty}</i></b><small>계량 장부 28칸 · 회차 기록</small></span>`, (p) => p > 0.975, 's16v');
      st.cs = cs;
      st.l11 = addLab(sc, clab('—배', '본문 ÷ 카드 문장'), { vis: lit(0.8, 0.89) });
      st.l12 = addLab(sc, RATIO ? dlab(`${nf(RATIO, 4)}배`, '6번 ÷ 7번', { sub: '충전량 ÷ 수기' }) : ulab('배', '6·7번 빈 병 · 빈 실루엣'), { vis: lit(0.8, 0.89) });
      // 열여섯 잔의 주 수치(정적 글자)
      st.chips = [];
      for (let i = 0; i < 16; i++) {
        const l = addLab(sc, `<div class="s16g"></div>`, { cls: 's16gp', vis: (p) => p > 0.981 + 0.0011 * i });
        l.i = i; l.sx = () => { const RL = rowLay(lay(sc), sc), t = gPos(RL, i); return t.x - (l.w || 60) / 2; }; l.sy = () => { const RL = rowLay(lay(sc), sc), t = gPos(RL, i); return t.y - RL.gh - 6 - (l.h || 40); };
        st.chips.push(l);
      }
      // 엄지 손잡이: 밸린치 위 구멍(탭·Enter로 막고 떼기, 누르고 있는 동안 막기). Space는 스크롤 몫이라 쓰지 않는다
      const b = el('span', 'hot s16t', '<span aria-hidden="true">엄지</span>');
      b.setAttribute('role', 'button'); b.tabIndex = 0; b.setAttribute('aria-pressed', 'false');
      b.setAttribute('aria-label', '밸린치 위 구멍을 엄지로 막기: Enter나 탭으로 막고 떼며, 누르고 있는 동안 막는다');
      b.style.opacity = '0'; b.style.visibility = 'hidden'; (sc.lay || sc.el).appendChild(b);
      const h = { el: b, ax: 0, ay: 0, dx: 0, dy: 0, c: true, w: 0, h: 0, vis: (p) => p > 0.33 && p < 0.645 };
      sc.hots.push(h); st.hot = h;
      const setT = (on) => { if (!st.live) return; st.thumb = on; st.who = on ? 'g' : st.who === 'dr' ? 'dr' : null; syncHand(sc); st.dirty = true; };
      let t0 = 0, pid = null, was = false;
      b.addEventListener('pointerdown', (e) => { if (e.button > 0) return; pid = e.pointerId; t0 = performance.now(); was = st.thumb; E.hands++; if (!st.thumb) setT(true); });
      b.addEventListener('pointerup', (e) => { if (pid !== e.pointerId) return; pid = null; const held = performance.now() - t0 > 350; if (held || was) setT(false); });
      b.addEventListener('pointercancel', () => { pid = null; });
      b.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); E.hands++; setT(!st.thumb); } });
      // 잔 줄: 장면을 건너뛰어 벗어나면(순서표로 이동 등) 비운 자리를 채운다
      window.addEventListener('scroll', () => { if (!st.rn) return; requestAnimationFrame(() => { if (st.rn && !E.vis.has(sc)) { railSet(sc, 0, true); railBg(0); } }); }, { passive: true });
    },
    layout(sc) {
      const st = sc.st; readBody();
      const r = $('[data-ratio]', sc.stage); if (r) r.textContent = fmtR(BODY.ratio);
      st.l10.el.firstChild.innerHTML = `${clab(`본문 ${nf(BODY.n)}자`, '본문 글자 수')}${clab(`카드 문장 ${CL}자`, '카드 문장 글자 수')}`;
      st.l11.el.innerHTML = clab(`${fmtR(BODY.ratio)}배`, '본문 ÷ 카드 문장');
      const nar = lay(sc).port && lay(sc).VW <= 720; st.nar = nar;
      for (const l of st.chips) l.el.firstChild.innerHTML = chipHtml(l.i, nar);
      const RL = rowLay(lay(sc), sc), L = lay(sc), mw = Math.floor(RL.pitch - 6);
      for (const l of st.chips) { l.el.style.maxWidth = mw + 'px'; l.el.firstChild.style.width = mw + 'px'; remeasure(l); }
      const cw = L.port ? Math.max(170, Math.floor(L.VW - (gnW(sc) || 0.3 * L.VW) - 26)) : 0;
      for (const l of st.cs) { l.el.style.maxWidth = cw ? cw + 'px' : ''; remeasure(l); }
      remeasure(st.l10); remeasure(st.l11); st.rrK = null; CC = {};
    },
    update(sc, p) {
      const st = sc.st;
      if (!E.rm) { physics(sc, p); if (p > 0.105 && p < 0.225) st.dirty = true; }   // 접사 동안 김이 오른다
      const S = stOf(sc, p, false), L = lay(sc), T = txOf(L);
      const tp = topOf(S.v); st.hot.ax = tp[0]; st.hot.ay = tp[1] - 0.002;
      const wk = `${S.thumb}|${S.who}|${S.amt < 0.03}|${S.gl > 0.01 || S.pour === 1}|${S.sub > 0}`;
      if (wk !== st.wk) { st.wk = wk; st.l5.el.innerHTML = whoHtml(S, p); remeasure(st.l5); }
      // 잔에 든 양: 붓는 동안은 뗀 순간의 기둥 높이로 미리 정해 두고(세어 올리지 않음), 그 밖에는 잔에 든 만큼
      const hr = E.rm || !st.live ? defState(p).gl || 1 : st.pouring === 1 ? st.hRel : st.gl, ak = Math.round(VFULL * hr * 10);
      if (ak !== st.ak) { st.ak = ak; st.l7.el.innerHTML = amtHtml(hr); remeasure(st.l7); }
      // 두 비의 라벨: 넓은 화면은 더미 곁, 세로 화면은 왼쪽 위 차례
      if (L.port) { st.l11.sx = () => 10; st.l11.sy = () => (st.l13.cy || 10) + (st.l13.h || 80) + 6; st.l12.sx = () => 10; st.l12.sy = () => (st.l13.cy || 10) + (st.l13.h || 80) + (st.l11.h || 40) + 12; }
      else {
        st.l11.sx = st.l11.sy = null; st.l11.ax = CRDX - T.cardW / 2; st.l11.ay = T.base - BODY.ratio * T.U; st.l11.f = () => [-(st.l11.w || 120) - 18, -(st.l11.h || 40) / 2];
        st.l12.sx = st.l12.sy = null; st.l12.ax = T.stX + T.stW * 0.7; st.l12.ay = T.base - (RATIO || 6) * T.U; st.l12.f = () => [16, -(st.l12.h || 40) / 2];
      }
      corner(sc);
      if (!E.rm) {
        // 잔 줄: 판이 올라오는 동안 잔 줄의 바탕이 아래로 걷히고, 잔마다 올라가기 시작하면 그 자리가 빈다
        const RL = rowLay(L, sc), lowY = RL.ys[RL.rows - 1] + 10, away = clamp(-Math.min(0, sc.sTop) / lowY);
        let n = 0; if (away < 1) for (let i = 0; i < 16; i++) if (riseOf(p, i) > 0) n = i + 1;
        if (n && !st.rr) railRects(sc);
        railSet(sc, n, away >= 1); railBg(smr(0.955, 0.962, p) * (1 - away));
        if (p > 0.95 && !st.fresh) { st.fresh = true; for (const l of st.chips) { l.el.firstChild.innerHTML = chipHtml(l.i, st.nar); remeasure(l); } }
        if (p < 0.9) st.fresh = false;
      }
    },
    cam(sc, p) { return cam16(sc, p); },
    far(g, p, sc) { far(g, p, sc); },
    mid(g, p, sc) {
      const pm = g.still ? p : sc.pL.mid, S = stOf(sc, pm, g.still), pMax = g.still ? p : Math.max(sc.pMax, pm);
      floor(g); rails(g); caskOut(g, S, pm, sc, pMax); macroRim(g, pm); interior(g, S, pm);
      // 밸린치: 통 안 부분은 자른 면 안에서만, 바깥 부분은 구멍 위로
      const ri = irisOf(pm), inside = S.v.y > BY && Math.abs(S.v.x) < 0.012;
      if (inside) {
        if (ri > 0) { const c = g.c; c.save(); c.beginPath(); c.arc(0, BY + 0.012, ri, 0, TAU); c.clip(); valinch(g, S, pm); c.restore(); }
        holeTop(g, pm);
        const c = g.c; c.save(); c.beginPath(); c.rect(g.x0, g.y0, g.x1 - g.x0, BY + BRY * 0.2 - g.y0); c.clip(); valinch(g, S, pm); c.restore();
        c.strokeStyle = mix('amber', 'soot', 0.7); lw(g, 1.6); c.beginPath(); c.ellipse(0, BY, BRX, BRY, 0, 0.15, Math.PI - 0.15); c.stroke();
      } else { holeTop(g, pm); valinch(g, S, pm); }
      bung(g, pm); spurt(g, pm); hand(g, S, pm); tipDrop(g, pm); mallet(g, pm);
      table(g); glassOn(g, S, pm, sc);
    },
    near(g, p, sc) {
      const gm = g.still ? g : mkG(sc, 'mid', g.c), pm = g.still ? p : sc.pL.mid, S = stOf(sc, pm, g.still), L = lay(sc), T = txOf(L);
      shimmer(gm, pm);
      if (pm > 0.5) cardText(gm, pm, T, S);
      if (pm > 0.785) stillPair(gm, pm, T);
      if (pm > 0.69) ruler(gm, pm, T, L, sc);
      gm.world();
      vignette(gm);
      if (pm > 0.885) lifted(gm, pm, S, L);
      if (pm > 0.955) rowGlasses(gm, pm, S, L, sc);
    },
    // 거대한 숫자 16은 접사부터 엷게 남고, n배는 두 비가 서는 동안 엷어지며 잔을 들 때 더 엷어진다
    gnXf(sc, b) {
      const p = sc.pL.near;
      if (b.el.classList.contains('gn')) return { m: 1, a: 1 - 0.8 * smr(0.1, 0.13, p), cx: 0, cy: 0 };
      return { m: 1, a: 1 - 0.78 * smr(0.755, 0.785, p) - 0.12 * smr(0.89, 0.93, p), cx: 0, cy: 0 };
    },
    cuts: [0.09, 0.4, 0.63, 0.74, 0.84],
    cutCap: (i) => ['망치에 마개가 튀어 오른다', '잠긴 밸린치 관에 술이 찬다', '엄지를 떼자 술이 잔에 든다', '카드 둘레에 깔린 본문 전체(넓이 n배)', '카드 더미와 수기 더미, 두 개의 비'][i]
  };
  function gnW(sc) { const b = sc.gnBox && sc.gnBox.find((x) => x.el.classList.contains('gn')); return b ? b.w + 12 : 0; }
})();
