// 독백 열셋과 겹 전환 셋. 독백은 원이 90° 돌아 다음 문이 아래로 오고, 전환은 모래 벽이 덮었다 열린다.

// 모래 벽의 결: 색 하나(또는 다섯 안료)로 지은 타일
const wallTiles = {};
function wallTile(c) {
  if (wallTiles[c]) return wallTiles[c];
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 128;
  const x = cv.getContext('2d');
  const r = mulberry32(900 + (c === 'mix' ? 9 : c));
  const base = c === 'mix' ? PAL[5][1] : PAL[c][1];
  x.fillStyle = rgb(base); x.fillRect(0, 0, 128, 128);
  for (let k = 0; k < 2200; k++) {
    const cc = c === 'mix' ? (r() * 5) | 0 : c;
    const pc = PAL[cc][(r() * 3) | 0];
    x.fillStyle = rgb(pc);
    const s = 1 + ((r() * 3) | 0);
    x.fillRect(r() * 128, r() * 128, s, s);
  }
  for (let k = 0; k < 60; k++) { x.fillStyle = inkA(0.08); x.fillRect(r() * 128, r() * 128, 1, 1); }
  wallTiles[c] = cv;
  return cv;
}
function wallFill(ctx, base, c, path, ox = 0, oy = 0, rot = 0) {
  applyScreen(ctx, base);
  ctx.save();
  path(ctx);
  ctx.clip();
  const pat = ctx.createPattern(wallTile(c), 'repeat');
  if (pat.setTransform) {
    const m = new DOMMatrix().translateSelf(E.vw / 2, E.vh / 2).rotateSelf(rot / DEG).translateSelf(-E.vw / 2 + ox, -E.vh / 2 + oy);
    pat.setTransform(m);
  }
  ctx.fillStyle = pat;
  ctx.fillRect(-E.vw, -E.vh, E.vw * 3, E.vh * 3);
  ctx.restore();
}
// 덮인 면의 가장자리 먹 35%
function edgeLine(ctx, path) { ctx.save(); path(ctx); ctx.lineWidth = 1; ctx.strokeStyle = inkA(0.35); ctx.stroke(); ctx.restore(); }

// 거대한 글자(전환의 이름): 원경에 윤곽과 메움
function gateGlyph(ctx, base, txt, p) {
  const t = clamp((p - 0.58) / 0.18);
  if (t <= 0 || p > 0.97 || !fontsReady) return;
  applyScreen(ctx, base);
  const size = clamp(E.vw * 0.2, 64, 300);
  ctx.font = `700 ${size}px ${FONT_B}`;
  const w = ctx.measureText(txt).width;
  const x = (E.vw - w) / 2, y = E.vh * 0.5 + size * 0.35;
  ctx.setLineDash([size * 6, size * 6]); ctx.lineDashOffset = size * 6 * (1 - clamp(t * 2));
  ctx.lineWidth = Math.max(1, size * 0.01); ctx.strokeStyle = inkA(0.6); ctx.textBaseline = 'alphabetic';
  ctx.strokeText(txt, x, y); ctx.setLineDash([]);
  const fill = clamp(t * 2 - 1);
  if (fill > 0) { ctx.save(); ctx.beginPath(); ctx.rect(x - 4, y - size * 0.85, (w + 8) * fill, size); ctx.clip(); ctx.fillStyle = inkA(0.6); ctx.fillText(txt, x, y); ctx.restore(); }
}

// ── 독백 ────────────────────────────────────────
for (let n = 1; n <= 13; n++) {
  RIT['m' + n] = {
    near(ctx, cam, base, p) {
      // 첫째 의식의 깔때기는 동문 곁에 놓인 채 원과 함께 물러나고, 다음 자리의 도설 칸이 펼쳐질 때 덮인다
      if (n === 1 && !S.sent) RIT.r1.near(ctx, cam, base, 1);
      // 근경의 먹통은 원 앞(가운데 조금 아래)을 가로지르며 잠깐 원을 가리고, p=0.5에 화면 가운데를 지난다
      const t = clamp((p - 0.1) / 0.8);
      if (t <= 0 || t >= 1) return;
      const sz = Math.max(56, E.short * (E.mobile ? 0.18 : 0.11));
      const x = lerp(-sz * 1.2, E.vw + sz * 1.2, t), y = cam.ay + E.D1 * (E.mobile ? 0.1 : 0.073);
      applyScreen(ctx, base);
      withTool(ctx, x, y, 0, (c) => toolInkpot(c, sz));
      applyScreen(ctx, base);
      threadClose(ctx, x - sz * 0.5, y, -40, y + 10, Math.max(3, sz * 0.045), p * 30, false);
    },
    aria(p) { return `독백 ${n}. 원이 ${Math.round(90 * p)}° 돌았다.`; },
  };
}
// 열셋째 독백: 나선의 알이 더미 안의 도착 칸을 받는다(옅은 점선 칸)
RIT.m13.mid = function (ctx, cam, base, p) {
  if (S.sent) return;
  const t = clamp((p - 0.15) / 0.7);
  if (t <= 0) return;
  const G = pileGeom(); // 해체의 눈금과 같은 칸(한 칸 = 1알)
  applyCam(ctx, cam, base);
  const m = Math.round(Math.min(G.n, 4000) * t);
  ctx.fillStyle = inkA(0.35);
  for (let k = 0; k < m; k++) { const i = k % G.side, j = (k / G.side) | 0; ctx.fillRect(G.ox + i * G.g, G.oy + j * G.g, G.g * 0.3, G.g * 0.3); }
};

// ── 겹 전환 ─────────────────────────────────────
function mkGate(key, opt) {
  return {
    th: [[0.5, 4], [0.96, 6]],
    close: [],
    phiAt(p) { return opt.phi(p); },
    cam(p) {
      const ks = opt.kf;
      let k = 0;
      while (k < ks.length - 2 && p > ks[k + 1][0]) k++;
      const a = ks[k], b = ks[k + 1];
      const A = mkCam(a[2], a[3], scaleOf(a[1]), opt.phi(a[0]) * DEG), B = mkCam(b[2], b[3], scaleOf(b[1]), opt.phi(b[0]) * DEG);
      const c = camBlend(A, B, inv(a[0], b[0], p));
      return mkCam(c.cx, c.cy, c.s, opt.phi(p) * DEG);
    },
    far(ctx, cam, base, p) { gateGlyph(ctx, base, opt.glyph, p); },
    over(ctx, cam, base, p) { opt.walls(ctx, cam, base, p); if (opt.path) opt.path(ctx, cam, base, p); },
    mid(ctx, cam, base, p) { if (opt.mid) opt.mid(ctx, cam, base, p); },
    res(ctx, cam, base, when, sand, i, p) { if (when === 'past' && opt.res) opt.res(ctx, cam, base, i, p); },
    labels(p) { if (p > 0.62 && p < 0.97) lblAt('gate', E.vw / 2, E.vh * 0.5 + clamp(E.vw * 0.2, 64, 300) * 0.55, 0.5, 0); },
    aria(p) { return opt.aria(p); },
  };
}
// 문의 벽이 쐐기 양옆에 서 있는 모습(세계 좌표)
function passageWalls(ctx, cam, base, ring, dir, c, a = 1) {
  const [r0, r1] = RING_R[ring];
  const h = [7, 9, 12][ring] * DEG, d = DIR_ANG[dir] * DEG;
  for (const sgn of [-1, 1]) {
    wallFill(ctx, base, c, (x) => {
      const pts = [[r0, d + sgn * h], [r1, d + sgn * h], [r1, d + sgn * (h + 4 * DEG)], [r0, d + sgn * (h + 5 * DEG)]].map(([r, an]) => w2s(cam, Math.cos(an) * r, Math.sin(an) * r));
      x.beginPath(); pts.forEach(([X, Y], k) => (k ? x.lineTo(X, Y) : x.moveTo(X, Y))); x.closePath();
    });
  }
}
// 사다리 가닥 서른둘이 가운데 테의 서른두 자리로
const SPOOL = [];
for (let w = 0; w < 8; w++) {
  const b = (22.5 + 45 * w) * DEG;
  SPOOL.push([0.785, b]);
  for (let f = 0; f < 3; f++) SPOOL.push([0.6 + f * 0.07, b + (w % 2 ? -1 : 1) * 4 * DEG]);
}
function spoolDraw(ctx, cam, base, n0 = 0) {
  applyCam(ctx, cam, base);
  for (let k = n0; k < 32; k++) {
    const [r, a] = SPOOL[k];
    const x = Math.cos(a) * r, y = Math.sin(a) * r;
    arc(ctx, x, y, 0.009, 0, TAU, wpx(cam, 1.4), 1);
    arc(ctx, x, y, 0.004, 0, TAU, wpx(cam, 1), 0.6);
  }
}
RIT.t1 = mkGate('t1', {
  glyph: '둘째 겹',
  phi: () => -270,
  kf: [[0, 1, 0, 0], [0.25, L2, 0.89, 0], [0.5, L3, 0.8, 0], [0.75, L3, 0.7, 0], [1, L2, 0.65, 0]],
  walls(ctx, cam, base, p) {
    if (p < 0.12 || p > 0.8) return;
    if (p < 0.45) { passageWalls(ctx, cam, base, 0, 'E', 0); return; }
    const W = E.vw, H = E.vh;
    if (p < 0.5) {
      const c = ease((p - 0.45) / 0.05) * W / 2;
      const path = (x) => { x.beginPath(); x.rect(0, 0, c, H); x.rect(W - c, 0, c, H); };
      wallFill(ctx, base, 0, path); edgeLine(ctx, path);
    } else {
      const g = ease((p - 0.5) / 0.25) * H / 2;
      const path = (x) => { x.beginPath(); x.rect(0, 0, W, H / 2 - g); x.rect(0, H / 2 + g, W, H / 2 - g); };
      wallFill(ctx, base, 0, path, 0, -g); edgeLine(ctx, path);
    }
  },
  path(ctx, cam, base, p) {
    // 덮인 동안 사다리의 가닥이 서른두 자리로 옮겨 간다
    const t = clamp((p - 0.45) / 0.3);
    if (t <= 0 || t >= 1) return;
    const R4 = RIT.r4;
    applyCam(ctx, cam, base);
    for (let k = 0; k < 32; k++) {
      const q = R4.pairs[k >> 1];
      const u = q.u + (k & 1 ? q.g : 0);
      const [ax, ay] = doorUV('N', u, R4.V0), [bx, by] = doorUV('N', u, R4.V1);
      const [r, a] = SPOOL[k];
      const tt = smooth(clamp(t * 1.6 - (k / 32) * 0.6));
      const cx = Math.cos(a) * r, cy = Math.sin(a) * r;
      const x0 = lerp(ax, cx - 0.01, tt), y0 = lerp(ay, cy, tt), x1 = lerp(bx, cx + 0.01, tt), y1 = lerp(by, cy, tt);
      ln(ctx, x0, y0, x1, y1, wpx(cam, 1.4), k & 1 ? 0.35 : 1);
    }
  },
  res(ctx, cam, base, i, p) {
    const r5 = KEY.r5;
    if (i > r5) return;
    const used = i < r5 ? 0 : Math.round(32 * clamp(p / 0.5));
    spoolDraw(ctx, cam, base, used);
  },
  mid(ctx, cam, base, p) { if (p >= 0.75) spoolDraw(ctx, cam, base); },
  aria: (p) => (p < 0.45 ? '첫째 문의 통로. 사프란 모래 벽.' : p < 0.75 ? '사프란 벽이 화면을 덮었다. 사다리의 가닥 서른둘이 가운데 테로 옮겨 간다.' : '가운데 테가 드러났다. 컴퍼스 실이 둘레를 돈다.'),
});
RIT.t2 = mkGate('t2', {
  glyph: '셋째 겹',
  phi: (p) => lerp(-630, -990, smooth(clamp((p - 0.2) / 0.8))),
  kf: [[0, L2, 0.65, 0], [0.25, L2 * 1.6, 0.6, 0], [0.5, L3, 0.53, 0], [0.75, L3, 0.47, 0], [1, L2, 0.39, 0]],
  walls(ctx, cam, base, p) {
    if (p < 0.12 || p > 0.8) return;
    const W = E.vw, H = E.vh, R = Math.hypot(W, H) / 2;
    const rot = 180 * p * DEG;
    let rad, spiral;
    if (p < 0.5) { rad = R * (1 - ease(clamp((p - 0.12) / 0.38))); spiral = 0.55; }
    else { rad = R * ease((p - 0.5) / 0.25); spiral = 0.55 * (1 - (p - 0.5) / 0.25); }
    const path = (x) => {
      x.beginPath(); x.rect(-W, -H, W * 3, H * 3);
      for (let k = 0; k <= 96; k++) {
        const a = (k / 96) * TAU;
        const r = rad * (1 - spiral + spiral * (k / 96));
        const X = W / 2 + Math.cos(a + rot) * r, Y = H / 2 + Math.sin(a + rot) * r;
        if (k) x.lineTo(X, Y); else x.moveTo(X, Y);
      }
      x.closePath();
    };
    applyScreen(ctx, base);
    ctx.save(); path(ctx); ctx.clip('evenodd');
    wallFill(ctx, base, 3, (x) => { x.beginPath(); x.rect(0, 0, W, H); }, 0, 0, rot);
    ctx.restore();
    applyScreen(ctx, base);
    ctx.save();
    ctx.beginPath();
    for (let k = 0; k <= 96; k++) { const a = (k / 96) * TAU; const r = rad * (1 - spiral + spiral * (k / 96)); const X = W / 2 + Math.cos(a + rot) * r, Y = H / 2 + Math.sin(a + rot) * r; if (k) ctx.lineTo(X, Y); else ctx.moveTo(X, Y); }
    ctx.lineWidth = 1; ctx.strokeStyle = inkA(0.35); ctx.stroke(); ctx.restore();
  },
  path(ctx, cam, base, p) {
    // 시연의 홈 네 줄이 31×31 판의 네 변 먹 자가 된다
    const t = clamp((p - 0.5) / 0.4);
    if (t <= 0 || t >= 1 || !RIT.r8.grooves) return;
    applyCam(ctx, cam, base);
    const B = RIT.r9.boardCorners();
    RIT.r8.grooves.forEach((g, k) => {
      const tt = smooth(clamp(t * 1.5 - k * 0.15));
      const [a0, a1] = g.a, [b0, b1] = g.b;
      const s0 = B[k], s1 = B[(k + 1) % 4];
      ln(ctx, lerp(a0, s0[0], tt), lerp(a1, s0[1], tt), lerp(b0, s1[0], tt), lerp(b1, s1[1], tt), wpx(cam, 1.6), 1);
    });
  },
  res(ctx, cam, base, i) { if (i < KEY.r9 || i > KEY.r9) RIT.r9.rulers(ctx, cam, base, 1); },
  mid(ctx, cam, base, p) { if (p >= 0.9) RIT.r9.rulers(ctx, cam, base, clamp((p - 0.9) / 0.08)); },
  aria: (p) => (p < 0.5 ? '둘째 문의 통로. 원이 돌고 녹송 벽이 나선으로 감겨 든다.' : p < 0.75 ? '나선 한가운데가 열린다. 시연의 홈 네 줄이 먹 자가 된다.' : '안 테가 드러났다.'),
});
RIT.t3 = mkGate('t3', {
  glyph: '중심',
  phi: (p) => -1350 + 45 * Math.sin(Math.PI * clamp(p / 0.75)),
  kf: [[0, 1, 0, 0], [0.25, 1.9, 0, 0], [0.5, L2 * 0.9, 0, 0], [0.75, L2 * 0.95, 0, 0], [1, L2, 0, 0]],
  walls(ctx, cam, base, p) {
    if (p < 0.2 || p > 0.8) return;
    const W = E.vw, H = E.vh, R = Math.hypot(W, H) / 2;
    if (p < 0.5) {
      const c = ease(clamp((p - 0.2) / 0.3));
      const reach = c * R * 1.05;
      const path = (x) => {
        x.beginPath();
        for (const [cx, cy] of [[0, 0], [W, 0], [W, H], [0, H]]) { x.moveTo(cx + reach, cy); x.arc(cx, cy, reach, 0, TAU); }
      };
      wallFill(ctx, base, 'mix', path); edgeLine(ctx, path);
    } else {
      const g = ease((p - 0.5) / 0.25) * R;
      const path = (x) => { x.beginPath(); x.rect(0, 0, W, H); x.moveTo(W / 2 + g, H / 2); x.arc(W / 2, H / 2, g, 0, TAU, true); };
      wallFill(ctx, base, 'mix', path); applyScreen(ctx, base);
      ctx.beginPath(); ctx.arc(W / 2, H / 2, Math.max(1, g), 0, TAU); ctx.lineWidth = 1; ctx.strokeStyle = inkA(0.35); ctx.stroke();
    }
  },
  mid(ctx, cam, base, p) { if (p >= 0.7) RIT.center.sketch(ctx, cam, base, clamp((p - 0.7) / 0.2)); },
  aria: (p) => (p < 0.5 ? '셋째 문. 네 문의 벽이 네 귀퉁이에서 밀려든다.' : '가운데가 둥글게 열리고 중심의 나선 밑그림이 드러난다.'),
});
