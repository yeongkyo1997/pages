// 테이프 표면 렌더러와 무대 조립. 배율이 바뀌면 그 배율로 다시 그린다(비트맵을 늘리지 않음).
const _cps = new Map();
function codepoints(text) { let a = _cps.get(text); if (!a) { a = Array.from(text, ch => ch.codePointAt(0)); _cps.set(text, a); } return a; }

// 띠 하나: x0..x1(세계), 중심 y.
// o.text 실린 글, o.shift 테이프가 움직인 거리(u), o.stretch 속도 늘어짐(0-0.12),
// o.tokens 토큰 틈을 왼쪽부터 그은 비율(0-1), o.erased(s) 지운 자리, o.blank 녹음 안 된 테이프,
// o.leaderFrom 이 테이프 좌표부터 투명 리더, o.spliceW 이음매 폭, o.y0/o.h 띠 안의 일부 높이(트랙)
function drawBand(c, cam, x0, x1, y, o = {}) {
  const v = viewRect(cam, 2), H = o.h || G.bandH, top = y - H / 2;
  const a = Math.max(x0, v[0]), b = Math.min(x1, v[2]);
  if (a >= b || top > v[3] || top + H < v[1]) return;
  const ya = Math.max(top, v[1]), yb = Math.min(top + H, v[3]);
  const z = cam.z, st = 1 + clamp(o.stretch || 0, -0.2, 0.2), xc = cam.x, sh = o.shift || 0, sg = o.rev ? -1 : 1;
  const CW = o.cw || G.cw, TOK = o.tok || G.tok, REC = o.recTo != null ? o.recTo : Infinity;
  // 테이프 좌표 s ↔ 세계 x. rev면 글이 오른쪽(하류)에서 먼저 녹음된 순서로 놓인다(A면).
  const W = o.warp || null, toS = x => sg * ((x - xc) / st + xc - sh), toX = W ? s => (sg * (s + W(s)) + sh - xc) * st + xc : s => (sg * s + sh - xc) * st + xc;
  const LDR = o.leaderFrom != null ? o.leaderFrom : Infinity;
  const xL = LDR === Infinity ? (o.rev ? a : b) : clamp(toX(LDR), a, b);
  const magA = o.rev ? xL : a, magB = o.rev ? b : xL;      // 자성층이 있는 x 구간
  const ldA = o.rev ? a : xL, ldB = o.rev ? xL : b;        // 투명 리더 x 구간
  if (!o.noBase) {
    if (magB > magA) { c.fillStyle = col('ch'); c.fillRect(magA, top, magB - magA, H); }
    if (ldB > ldA && LDR !== Infinity) {
      c.fillStyle = col('cr', 0.13); c.fillRect(ldA, top, ldB - ldA, H);
      lw(c, cam, 1); c.strokeStyle = col('cr', 0.45); c.beginPath(); c.moveTo(ldA, top); c.lineTo(ldB, top); c.moveTo(ldA, top + H); c.lineTo(ldB, top + H); c.stroke();
    }
    lw(c, cam, 1); c.strokeStyle = col('cr', 0.18); c.beginPath(); c.moveTo(magA, top); c.lineTo(magB, top); c.moveTo(magA, top + H); c.lineTo(magB, top + H); c.stroke();
  }
  const cps = o.blank ? null : codepoints(o.text || TXT_ALL), N = cps ? cps.length : 0;
  const cwz = CW * z * st;
  const sA = toS(magA), sB = toS(magB), s0 = Math.min(sA, sB), s1 = Math.max(sA, sB);
  const recorded = s => cps && s >= 0 && s < N * CW && s < LDR && s < REC && !(o.erased && o.erased(s)) && !(o.only && !o.only(s));
  if (cps && s1 > s0) {
    if (cwz < 1.2 || (s1 - s0) / CW > 2600) {
      // 멀리서: 녹음된 구간만 결이 약간 밝다
      const e0 = clamp(Math.max(0, s0), s0, s1), e1 = clamp(Math.min(N * CW, LDR, REC), s0, s1);
      if (e1 > e0) { const ra = Math.min(toX(e0), toX(e1)), rb = Math.max(toX(e0), toX(e1)); c.fillStyle = col('cr', o.veil != null ? o.veil : 0.11); c.fillRect(ra, top, rb - ra, H); }
    } else {
      const pad = W ? 3 : 0, k0 = Math.max(0, Math.floor(s0 / CW) - pad), k1 = Math.min(N - 1, Math.ceil(s1 / CW) + pad);
      const strong = new Path2D(), weak = new Path2D(), thin = o.lowpass || 0;
      for (let k = k0; k <= k1; k++) {
        const sk = k * CW;
        if (!recorded(sk + CW * 0.5)) continue;
        for (const [f0, f1, pol] of stripesOf(cps[k])) {
          if (thin && (f1 - f0) < thin) continue;
          let xa = toX(sk + f0 * CW), xb = toX(sk + f1 * CW); if (xa > xb) { const t = xa; xa = xb; xb = t; }
          if (xb < a || xa > b) continue;
          (pol ? weak : strong).rect(xa, top, Math.max(xb - xa, 0.6 / z), H);
        }
      }
      c.fillStyle = col('cr', 0.62); c.fill(strong);
      c.fillStyle = col('cr', 0.3); c.fill(weak);
    }
  }
  // 지운 자리: 바이어스 톱니(o.bias 0-1)
  if (o.biasAt && cwz > 2) {
    const n = Math.min(900, Math.ceil((s1 - s0) / (CW * 0.25)));
    c.beginPath();
    for (let i = 0; i <= n; i++) {
      const s = s0 + (s1 - s0) * i / n, bA = o.biasAt(s); if (!bA) continue;
      const x = toX(s), ph = (s / (CW * 0.25)) % 1;
      c.moveTo(x, y + H * 0.32 * bA * (ph - 0.5)); c.lineTo(x + CW * 0.25 * st, y - H * 0.32 * bA * (ph - 0.5));
    }
    lw(c, cam, 1); c.strokeStyle = col('cr', 0.4); c.stroke();
  }
  // 토큰 마디의 무자화 틈(2.5글자마다). 왼쪽부터 o.tokens 비율만큼 그어져 있다
  if (o.tokens > 0 && TOK * z * st >= 3) {
    const m0 = Math.ceil(s0 / TOK), m1 = Math.floor(s1 / TOK), gw = Math.max(1.2 / z, TOK * 0.024);
    const p = new Path2D();
    for (let m = m0; m <= m1; m++) {
      const x = toX(m * TOK);
      if ((x - a) / (b - a) > o.tokens) continue;
      if (!recorded(m * TOK)) continue;
      p.rect(x - gw / 2, top, gw, H);
    }
    c.fillStyle = col('ch'); c.fill(p);
    if (z * gw > 4) { c.strokeStyle = col('cr', 0.28); lw(c, cam, 1); c.stroke(p); }
  }
  // 자성 알갱이: 녹음된 곳은 줄지어, 녹음 안 된 곳·지운 곳은 제멋대로
  if (!o.noGrain) drawGrains(c, cam, magA, magB, ya, yb, toS, toX, cps, recorded, o, CW);
  // 이음매(자기 테이프와 투명 리더 사이)
  if (LDR !== Infinity && xL > a && xL < b && !o.noBase) {
    const w = o.spliceW || 0.6;
    c.fillStyle = col('cr', 0.92); c.fillRect(xL - w / 2, top - 0.15, w, H + 0.3);
    lw(c, cam, 1); c.strokeStyle = col('ch', 0.5); c.strokeRect(xL - w / 2, top - 0.15, w, H + 0.3);
  }
}
function inStripe(cp, f) { for (const [f0, f1, pol] of stripesOf(cp)) if (f >= f0 && f <= f1) return pol ? 2 : 1; return 0; }
function drawGrains(c, cam, a, b, ya, yb, toS, toX, cps, recorded, o, CW = G.cw) {
  if (b <= a || yb <= ya) return;
  let gs = 0.0068 * T().grain;
  if (gs * cam.z < 2.4) return;
  const sa = toS(a), sb = toS(b), s0 = Math.min(sa, sb), s1 = Math.max(sa, sb);
  let nx = Math.ceil((s1 - s0) / gs), ny = Math.ceil((yb - ya) / gs);
  while (nx * ny > 9000) { gs *= 1.25; nx = Math.ceil((s1 - s0) / gs); ny = Math.ceil((yb - ya) / gs); }
  const i0 = Math.floor(s0 / gs), j0 = Math.floor(ya / gs), len = gs * 0.32;
  const al = new Path2D(), dim = new Path2D(), wild = new Path2D();
  const cw = CW, rand = o.randomDir;
  for (let i = i0; i <= i0 + nx; i++) {
    for (let j = j0; j <= j0 + ny; j++) {
      const s = (i + 0.15 + 0.7 * h2(i, j)) * gs, yy = (j + 0.15 + 0.7 * h2(j, i + 7)) * gs;
      if (yy < ya || yy > yb) continue;
      const x = toX(s);
      let ang, path;
      if (!rand && recorded(s)) {
        const k = Math.floor(s / cw), f = s / cw - k, w = inStripe(cps[k], f);
        ang = (h2(i, j + 3) - 0.5) * 0.35; path = w === 1 ? al : dim;
      } else { ang = h2(i * 3, j) * Math.PI; path = wild; }
      const dx = Math.cos(ang) * len * (1 + (o.stretch || 0)), dy = Math.sin(ang) * len;
      path.moveTo(x - dx, yy - dy); path.lineTo(x + dx, yy + dy);
    }
  }
  lw(c, cam, Math.max(1, gs * cam.z * 0.16));
  c.strokeStyle = col('cr', 0.85); c.stroke(al);
  c.strokeStyle = col('cr', 0.38); c.stroke(dim);
  c.strokeStyle = col('cr', o.wildAlpha != null ? o.wildAlpha : 0.42); c.stroke(wild);
}

// 파형: fn(x) → -1..1, 0에서 시작하는 기준선 yc
function waveLine(c, cam, x0, x1, yc, amp, fn, color, px = 1.4, n) {
  const v = viewRect(cam, 4), a = Math.max(x0, v[0]), b = Math.min(x1, v[2]);
  if (a >= b) return;
  n = n || T().wave;
  c.beginPath();
  for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n, yy = yc - amp * fn(x); i ? c.lineTo(x, yy) : c.moveTo(x, yy); }
  lw(c, cam, px); c.strokeStyle = color; c.stroke();
}
// 글자 유니코드 값으로 만든 결정적 파형
function textWave(text, scale = 1) {
  const cps = codepoints(text), N = cps.length;
  return u => { const k = Math.floor(u / scale), f = u / scale - k; if (k < 0 || k >= N) return 0; const cp = cps[k]; if (cp <= 32) return 0; return Math.sin(f * TAU * (2 + (cp % 5))) * (0.35 + 0.65 * ((cp >> 3) % 7) / 6); };
}

// ---------- 근경: 연필, 빈 케이스 모서리, 헤드 나사, 핀치 롤러 축 ----------
function drawPencil(c, cam, x, y, ang, len = 170, w = 7) {
  c.save(); c.translate(x, y); c.rotate(ang);
  c.fillStyle = col('am'); c.fillRect(0, -w / 2, len, w);
  c.fillStyle = col('ch', 0.35); c.fillRect(0, -w / 2 + w * 0.62, len, w * 0.12);
  c.fillStyle = col('cr'); c.beginPath(); c.moveTo(0, -w / 2); c.lineTo(-w * 2.2, 0); c.lineTo(0, w / 2); c.closePath(); c.fill();
  c.fillStyle = col('ch'); c.beginPath(); c.moveTo(-w * 1.5, -w * 0.16); c.lineTo(-w * 2.2, 0); c.lineTo(-w * 1.5, w * 0.16); c.closePath(); c.fill();
  c.fillStyle = col('ol'); c.fillRect(len, -w / 2, w * 1.4, w);
  c.restore();
}
function drawCaseCorner(c, cam, x, y, s = 1) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.beginPath(); rr(c, 0, 0, 120, 78, 3); c.fillStyle = col('cr', 0.05); c.fill();
  lw(c, cam, 1.4 / s); c.strokeStyle = col('cr', 0.4); c.stroke();
  c.beginPath(); c.moveTo(6, 8); c.lineTo(114, 8); c.moveTo(6, 70); c.lineTo(114, 70); c.strokeStyle = col('cr', 0.18); c.stroke();
  c.restore();
}
function drawScrew(c, cam, x, y, r, ang = 0.6) {
  c.beginPath(); circ(c, x, y, r); c.fillStyle = col('cr', 0.75); c.fill();
  c.save(); c.translate(x, y); c.rotate(ang); c.fillStyle = col('ch'); c.fillRect(-r * 0.8, -r * 0.14, r * 1.6, r * 0.28); c.restore();
}
function drawAxle(c, cam, x, y, r) { c.beginPath(); circ(c, x, y, r); circ(c, x, y, r * 0.45); c.fillStyle = col('cr', 0.7); c.fill('evenodd'); }

// ---------- 무대 조립: 책상·데크·카세트·테이프 경로를 한 상태 객체로 ----------
function worldState() {
  return {
    desk: true, deck: true, side: 'A', dir: 1, Ll: G.Lfull, Lr: 0, lam: LAM_A,
    title: '내 기억은 테이프 한 개 길이만큼', cText: null, corner: '', lampB: 0, leaderWin: 0,
    lampEnd: 0, lampRec: 0, recOn: 0, press: [0, 1, 0, 0, 0, 0], vu: [0.35, 0.35], addon: 0, memIdx: -1, addonPress: 0, sideLamp: '',
    cas: { x: 0, y: 0, rot: 0, s: 1, flip: 0 }, inDeck: true,
    path: true, pinch: 1, pinchB: 0, pad: 1, eraseOn: 0, headRot: 0, padX: G.rp,
    band: { text: TXT_ALL, shift: 0 }, bandX0: G.guideL[0], bandX1: G.guideR[0],
  };
}
function drawWorld(c, cam, w) {
  if (w.desk) drawDesk(c, cam);
  if (w.deck) drawDeck(c, cam, w);
  const rl = reelR(w.Ll), rr2 = reelR(w.Lr);
  const tilt = clamp(S.v * 1.5, -6, 6) * Math.PI / 180;
  if (w.cas) drawCassette(c, cam, { ...w.cas, rot: (w.cas.rot || 0) + tilt, Ll: w.Ll, Lr: w.Lr, aL: spokeAng(rl, -1), aR: spokeAng(rr2, 1), side: w.side, title: w.title, cText: w.cText, corner: w.corner, lampB: w.lampB, lam: w.lam, leader: w.leaderWin, ringL: w.ringL, ringR: w.ringR, dashL: w.dashL, dashR: w.dashR });
  if (!w.path) return;
  const bx = -14, by = G.bandY;
  c.save(); if (w.headDY) c.translate(0, w.headDY);
  if (w.headRot) { c.translate(bx, by); c.rotate(w.headRot); c.translate(-bx, -by); }
  drawHead(c, cam, G.erase, 'erase'); drawHead(c, cam, G.rp, 'rp');
  c.restore();
  drawGuides(c, cam);
  drawBand(c, cam, w.bandX0, w.bandX1, G.bandY, { ...w.band, stretch: (w.band.stretch || 0) + Math.min(0.12, Math.abs(S.v) * 0.06) });
  if (w.after) w.after(c, cam);   // 띠 바로 위에 얹는 곡별 덧그림(헤드 갭 표시보다 아래)
  c.save(); if (w.headDY) c.translate(0, w.headDY);
  if (w.headRot) { c.translate(bx, by); c.rotate(w.headRot); c.translate(-bx, -by); }
  if (w.gapA != null) c.globalAlpha = clamp(w.gapA);
  headGapOverlay(c, cam, G.erase, 'erase', { on: w.eraseOn, label: w.headLabels ? '소거 헤드' : '' });
  headGapOverlay(c, cam, G.rp, 'rp', { on: 1, label: w.headLabels ? '녹음·재생 헤드 갭' : '' });
  c.restore();
  drawPad(c, cam, w.padX, w.pad);
  drawCapstan(c, cam, w.pinch, { x: G.pinchX, side: 1 });
  if (w.pinchB != null && w.side === 'B' || w.showB) drawCapstan(c, cam, w.pinchB || 0, { x: -36, side: 1 });
}
// 근경 소품 한 벌(곡마다 위치만 다르다)
function drawNearSet(c, cam, items) {
  for (const it of items) {
    if (!vis(cam, it.x - 200, it.y - 200, it.x + 200, it.y + 200)) continue;
    if (it.k === 'pencil') drawPencil(c, cam, it.x, it.y, it.a || 0, it.len, it.w);
    else if (it.k === 'case') drawCaseCorner(c, cam, it.x, it.y, it.s || 1);
    else if (it.k === 'screw') drawScrew(c, cam, it.x, it.y, it.r || 1.6, it.a);
    else if (it.k === 'axle') drawAxle(c, cam, it.x, it.y, it.r || 2);
  }
}
