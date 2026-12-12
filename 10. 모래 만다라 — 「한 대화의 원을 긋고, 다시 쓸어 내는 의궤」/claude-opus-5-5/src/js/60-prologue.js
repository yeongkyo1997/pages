// 서막: 서고를 열고, 두루마리에 낙관을 찍고, 먹줄로 지름과 둘레를 긋는다.
const PRO = { el: null, H: 0, rowsY: [], seals: [], bundleY: 0, knots: [] };
function libOpen(p) { return smooth(clamp((p - 0.08) / 0.1)); }
function ordinalProlog(ctx, base, p) {
  const q = p < 0.08 ? 0.06 + (p / 0.08) * 0.14 : 0.2 + ((p - 0.08) / 0.06) * 0.12;
  ordinal(ctx, base, '상고', q);
}
function measureProlog() {
  const pl = PL[KEY.prologue];
  const el = pl.stage.querySelector('.scroll');
  PRO.el = el;
  PRO.H = el.offsetHeight;
  const rows = el.querySelectorAll('.rows > li');
  PRO.rowsY = Array.from(rows).map((li) => li.offsetTop + Math.min(li.offsetHeight, 46) / 2);
  PRO.seals = Array.from(el.querySelectorAll('.row .seal'));
  const b = el.querySelector('.bundle');
  PRO.bundleY = b.offsetTop + b.offsetHeight / 2;
  PRO.knots = [];
  const nI = DATA.items.length, nC = DATA.cells.length;
  for (let k = 0; k < nI; k++) PRO.knots.push(0.18 + ((k + 0.5) / nI) * 0.12);
  for (let k = 0; k < nC; k++) PRO.knots.push(0.3 + ((k + 0.5) / nC) * 0.12);
}
// 단4 접사의 실 굵기: 꼬인 세 올과 먹 방울이 짧은 변의 60%를 채운다
function threadT() { return E.short * 0.33; }
// 먹통과 실(0.50-0.78). 실의 굵기는 카메라 배율을 따른다: 단4 접사에서 꼬인 세 올과 실 끝의 먹 방울이 짧은 변의 60%를 채운다.
// 0.50-0.55 먹통이 오른쪽에서 들어오고, 왼쪽으로 늘어진 짧은 실 끝에 먹 방울이 맺혀 있다.
// 0.55-0.60 카메라가 실 끝의 방울로 파고든다. 먹통은 커지며 오른쪽 밖으로 밀려난다.
// 0.60-0.70 단4 접사. 세 올이 꼬인 채 돌고, 실 끝의 방울이 조금씩 부푼다.
// 0.70-0.78 카메라가 물러나는 동안 실 끝은 화면 왼쪽 끝 너머에 매이고, 먹통은 오른쪽 끝 너머로 당겨져 실이 팽팽해진다.
function inkThread(ctx, base, cam, p) {
  const W = E.vw, T = threadT(), b0 = Math.max(60, E.short * 0.12);
  const z = clamp(cam.s / (L4 * E.s1), 0, 1);
  const Tz = Math.max(2.2, T * z), u = clamp(Math.log(Tz / 2.2) / Math.log(T / 2.2));
  const yC = E.vh * 0.46, xC = W * 0.42; // 접사에서 방울이 놓이는 자리
  const xe0 = W * 0.72 - b0 * 0.5 - E.short * 0.24; // 먹통이 멈춘 뒤의 실 끝
  let y = E.ay + (yC - E.ay) * z, sz, xi, xe, t = 0;
  if (p < 0.55) {
    sz = b0; xi = lerp(W + 80, W * 0.72, ease(clamp((p - 0.5) / 0.05))); xe = xi - (W * 0.72 - xe0);
  } else if (p < 0.7) {
    sz = b0 * (1 + 3 * u); xi = lerp(W * 0.72, W + sz * 0.7, u); xe = lerp(xe0, xC, u);
  } else {
    t = (p - 0.7) / 0.08;
    y -= 10 * (1 - t) * (1 - z);
    sz = b0 * (1 + 3 * u);
    xi = lerp(lerp(W * 0.74, W + sz * 0.7, u), W + 40 + sz * 0.7, smooth(clamp((t - 0.45) / 0.55)));
    xe = lerp(E.ax + (xC - E.ax) * z, -20 - Tz, smooth(clamp((t - 0.15) / 0.55)));
  }
  const xa = xi - sz * 0.5; // 실이 먹통에 드는 자리
  applyScreen(ctx, base);
  if (t > 0) { const g = Math.max(3, Tz * 0.7); ln(ctx, xe, y + g, xa, y + g, Math.max(2, Tz * 0.8), 0.08 * smooth(clamp(t / 0.3))); } // 실 그림자
  if (Tz > 3) threadClose(ctx, xa, y, xe, y, Tz, p * 60, false); else taut(ctx, xe, y, xa, y, 2.2, 0.9);
  const r = Math.max(Tz * 0.55 * (1 + 0.15 * smooth(clamp((p - 0.6) / 0.1))), p < 0.7 ? 3 : 0);
  if (r > 1.2 && xe > -r * 2) {
    ctx.beginPath(); ctx.moveTo(xe, y);
    ctx.bezierCurveTo(xe + r * 0.9, y + r * 0.6, xe + r * 0.8, y + r * 2.2, xe, y + r * 2.4);
    ctx.bezierCurveTo(xe - r * 0.8, y + r * 2.2, xe - r * 0.9, y + r * 0.6, xe, y);
    ctx.fillStyle = inkA(0.92); ctx.fill();
    if (r > 6) { ctx.fillStyle = 'rgba(242,237,227,.4)'; ctx.beginPath(); ctx.ellipse(xe - r * 0.3, y + r * 1.3, r * 0.12, r * 0.3, 0.3, 0, TAU); ctx.fill(); }
  }
  withTool(ctx, xi, y, 0, (c) => toolInkpot(c, sz));
}
// 화면 가운데에 오는 두루마리 위치 σ(px)
function prologSigma(p) {
  const K = PRO.knots, Y = PRO.rowsY;
  if (!K.length) return 0;
  if (p <= K[0]) return lerp(-E.vh / 2, Y[0], clamp((p - 0.08) / (K[0] - 0.08)));
  for (let k = 0; k < K.length - 1; k++) if (p <= K[k + 1]) return lerp(Y[k], Y[k + 1], (p - K[k]) / (K[k + 1] - K[k]));
  return lerp(Y[Y.length - 1], PRO.bundleY, clamp((p - K[K.length - 1]) / (0.42 - K[K.length - 1])));
}

RIT.prologue = {
  th: [],
  close: [0.65],
  init() {
    this.th = PRO.knots.map((k) => [k, 4]).concat([[0.46, 8], [0.78, 6]]);
  },
  cam(p) {
    const phi = 90;
    const A = mkCam(...fl2c(-1.55, -1.45, phi), L0 * E.s1 * 1.15, phi * DEG);
    const B = mkCam(...fl2c(LIB.x + LIB.w / 2, LIB.y + LIB.h / 2, phi), L0 * E.s1 * 2.4, phi * DEG);
    const C = mkCam(...fl2c(-1.0, -0.95, phi), L0 * E.s1, phi * DEG);
    const D = mkCam(0, 0, L4 * E.s1, phi * DEG);
    const Fm = mkCam(0, 0, E.vw * 0.5, phi * DEG);
    const G = mkCam(0, 0, E.s1, phi * DEG);
    if (p < 0.08) return A;
    if (p < 0.18) return camBlend(A, B, (p - 0.08) / 0.1);
    if (p < 0.42) return B;
    if (p < 0.5) return camBlend(B, C, (p - 0.42) / 0.08);
    if (p < 0.55) return C;
    if (p < 0.6) return camBlend(C, D, (p - 0.55) / 0.05);
    if (p < 0.7) return D;
    if (p < 0.78) return camBlend(D, Fm, (p - 0.7) / 0.08);
    if (p < 0.86) return Fm;
    return camBlend(Fm, G, (p - 0.86) / 0.14);
  },
  mid(ctx, cam, base, p) {
    // 둘레의 컴퍼스와 지름은 drawCircleBase가 긋는다. 여기서는 지름이 찍히는 순간의 먹 번짐.
    if (p >= 0.78 && p < 0.84) {
      applyCam(ctx, cam, base);
      const a = 1 - (p - 0.78) / 0.06;
      ln(ctx, 0, -1.02, 0, 1.02, wpx(cam, 5), 0.12 * a);
    }
  },
  near(ctx, cam, base, p) {
    applyScreen(ctx, base);
    const W = E.vw, H = E.vh;
    // 두루마리 종이: 0.08-0.18 아래에서 올라와 덮고, 0.50-0.58 아래에서부터 감겨 올라간다
    if (p >= 0.08 && p < 0.58) {
      const top = p < 0.18 ? lerp(H, 0, ease((p - 0.08) / 0.1)) : 0;
      const bot = p < 0.5 ? H : lerp(H, 0, ease((p - 0.5) / 0.08));
      if (bot > top) {
        fillTile(ctx, base, tilePaper, 0, -prologSigma(p), 0, top, W, bot - top);
        applyScreen(ctx, base);
        ln(ctx, 0, top, W, top, 1, 0.35);
        if (p >= 0.42) this.sealGroups(ctx, base, p, top, bot);
        if (p >= 0.5) {
          // 감기는 심
          const rh = 16;
          ctx.fillStyle = '#ece5d6'; ctx.fillRect(0, bot - rh / 2, W, rh);
          ln(ctx, 0, bot - rh / 2, W, bot - rh / 2, 1, 0.6); ln(ctx, 0, bot + rh / 2, W, bot + rh / 2, 1, 0.6);
          for (let k = 0; k < 3; k++) ln(ctx, 0, bot - rh / 2 + 4 + k * 4, W, bot - rh / 2 + 4 + k * 4, 0.6, 0.18);
        }
      }
    }
    if (p >= 0.42 && p < 0.6) bigNum(ctx, base, 'prologue', 0.46, p, '27', '확인한 칸', 'r', { span: 0.04, hold: 0.06 });
    // 먹통과 실
    if (p >= 0.5 && p < 0.78) inkThread(ctx, base, cam, p);
  },
  sealGroups(ctx, base, p, top, bot) {
    applyScreen(ctx, base);
    ctx.save(); ctx.beginPath(); ctx.rect(0, top, E.vw, bot - top); ctx.clip();
    const t = smooth(clamp((p - 0.42) / 0.04));
    const n = 44, d = Math.max(9, Math.min(E.vw, E.vh) * 0.034);
    const colX = E.vw / 2, y0 = E.vh * 0.14, y1 = E.vh * 0.86;
    const gx = E.mobile ? E.vw * 0.34 : E.vw * 0.36, gy = E.vh * 0.42;
    for (let k = 0; k < n; k++) {
      const empty = k === 43;
      const sx = colX + (k % 2 ? 6 : -6), sy = lerp(y0, y1, k / (n - 1));
      let tx, ty;
      if (empty) { tx = E.mobile ? E.vw * 0.78 : E.vw * 0.66; ty = gy; }
      else { const c = k % 7, r = (k / 7) | 0; tx = gx + (c - 3) * d * 1.5; ty = gy + (r - 3) * d * 1.5; }
      seal(ctx, lerp(sx, tx, t), lerp(sy, ty, t), d, empty ? 'em' : 'sq');
    }
    ctx.restore();
  },
  labels(p, cam) {
    const f = floorCam(cam);
    if (p < 0.08 || p >= 0.6) {
      const [X, Y] = w2s(f, LIB.x + LIB.w + 0.1, LIB.y + LIB.h * 0.3);
      const r = lblAt('door', X, Y, 0, 0);
      if (r && p < 0.08) lblAt('me', r[0], r[1] + r[3] + 8, 0, 0);
    }
    if (p >= 0.44 && p < 0.53) lblAt('big', E.vw / 2, E.mobile ? E.vh * 0.78 : E.vh * 0.74, 0.5, 0);
    if (p >= 0.61 && p < 0.7) lblAt('thread', E.vw * 0.42 - Math.min(60, E.vw * 0.1), E.vh * 0.46 + threadT() * 1.35 + 8, 0, 0);
    if (p >= 0.8) {
      const [X, Y] = w2s(cam, 0, 1);
      lblNear('diam', X, Y + 12);
      if (p >= 0.86) lblStack(['me']);
    }
  },
  dom(p) {
    // 두루마리: 0.08-0.42 동안 보이고, 화면 가운데의 칸에 낙관이 찍힌다
    const el = PRO.el;
    if (!el) return;
    const on = p >= 0.08 && p < 0.42;
    setOn(el, on);
    if (on) setXY(el, 0, E.vh / 2 - prologSigma(p));
    for (let k = 0; k < PRO.seals.length; k++) {
      const s = PRO.seals[k];
      const kn = PRO.knots[k];
      const stamped = p >= kn;
      const sc = stamped ? 1 + 0.6 * (1 - landX('prologue:' + kn)) : 1;
      const key = stamped ? sc.toFixed(3) : 'off';
      if (s._st === key) continue;
      s._st = key;
      s.style.opacity = stamped ? '1' : '0';
      s.style.transform = stamped && sc !== 1 ? `scale(${sc.toFixed(3)})` : '';
    }
  },
  aria(p) {
    if (p < 0.08) return '서막. 빈 회벽 바닥과 닫힌 서고 문짝. 상고 기록 조회 39건.';
    if (p < 0.42) return '서막. 두루마리의 칸에 판정 낙관이 찍힌다. 네모 낙관 43, 빈 낙관 1.';
    if (p < 0.55) return '서막. 확인한 칸 27. 두루마리가 감겨 올라간다.';
    if (p < 0.78) return '서막. 먹을 먹은 실 세 올과 먹 방울. 먹줄 0가닥.';
    return '서막. 지름 먹줄 1가닥과 바깥 둘레. 원 아래쪽이 동문이다.';
  },
};
