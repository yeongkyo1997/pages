// 먹으로 긋는 것들: 먹줄, 호, 낙관, 거대한 척수, 차례 숫자, 실의 올, 연장. 색은 쓰지 않는다.
const FONT_B = '"Gowun Batang","Nanum Myeongjo",serif';
const FONT_D = '"Gowun Dodum","Apple SD Gothic Neo",sans-serif';
let fontsReady = false;

function ln(ctx, x0, y0, x1, y1, w = 1, a = 1, t = 1) {
  if (t <= 0) return;
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t);
  ctx.lineWidth = w; ctx.strokeStyle = inkA(a); ctx.stroke();
}
function arc(ctx, cx, cy, r, a0, a1, w = 1, a = 1, dash) {
  ctx.beginPath(); ctx.arc(cx, cy, Math.max(0.0001, r), a0, a1, a1 < a0);
  ctx.lineWidth = w; ctx.strokeStyle = inkA(a);
  if (dash) ctx.setLineDash(dash);
  ctx.stroke();
  if (dash) ctx.setLineDash([]);
}
function dot(ctx, x, y, r, a = 1) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = inkA(a); ctx.fill(); }
// 세계 좌표에서 화면 px 굵기
const wpx = (cam, px) => px / cam.s;

// 낙관: 'sq' 전거 있음(먹 100% 네모), 'rd' 구전(먹 35% 둥근), 'em' 전거 없음(테두리만)
// 지금 변환에서 화면 1px의 길이(세계 좌표로 그릴 때도 선이 1px 아래로 가늘어지지 않게)
function px1(ctx) { const m = ctx.getTransform(); return E.dpr / Math.max(1e-9, Math.hypot(m.a, m.b)); }
function seal(ctx, x, y, size, kind, k = 1) {
  const s = size * k;
  if (kind === 'sq') { ctx.fillStyle = inkA(1); ctx.fillRect(x - s / 2, y - s / 2, s, s); ctx.fillStyle = PLASTER_CSS; ctx.fillRect(x - s * 0.28, y - s * 0.06, s * 0.56, s * 0.12); }
  else if (kind === 'rd') { arc(ctx, x, y, s / 2, 0, TAU, Math.max(px1(ctx), s * 0.08), 0.35); }
  else { ctx.lineWidth = Math.max(px1(ctx), s * 0.07); ctx.strokeStyle = inkA(1); ctx.strokeRect(x - s / 2, y - s / 2, s, s); }
}

// 회벽의 결(원경). 한 번 지어 두고 시차로 민다.
let tilePlaster = null, tilePaper = null, tileWet = null;
function makeTiles() {
  const mk = (seed, fn) => { const c = document.createElement('canvas'); c.width = 256; c.height = 256; const x = c.getContext('2d'); fn(x, mulberry32(seed)); return c; };
  tilePlaster = mk(11, (x, r) => {
    x.fillStyle = PLASTER_CSS; x.fillRect(0, 0, 256, 256);
    for (let k = 0; k < 2600; k++) { x.fillStyle = r() < 0.7 ? 'rgba(228,221,208,.9)' : 'rgba(39,35,31,.05)'; const s = r() < 0.9 ? 1 : 2; x.fillRect(r() * 256, r() * 256, s, s); }
    for (let k = 0; k < 40; k++) { x.strokeStyle = 'rgba(39,35,31,.035)'; x.lineWidth = 1; x.beginPath(); const X = r() * 256, Y = r() * 256; x.moveTo(X, Y); x.quadraticCurveTo(X + r() * 30 - 15, Y + r() * 30 - 15, X + r() * 50 - 25, Y + r() * 50 - 25); x.stroke(); }
  });
  tilePaper = mk(23, (x, r) => {
    x.fillStyle = PAPER_CSS; x.fillRect(0, 0, 256, 256);
    for (let k = 0; k < 260; k++) { x.strokeStyle = `rgba(39,35,31,${0.03 + r() * 0.03})`; x.lineWidth = 0.6; x.beginPath(); const X = r() * 256, Y = r() * 256, a = r() * TAU, L = 6 + r() * 26; x.moveTo(X, Y); x.lineTo(X + Math.cos(a) * L, Y + Math.sin(a) * L); x.stroke(); }
  });
  tileWet = mk(31, (x, r) => {
    x.fillStyle = WET_CSS; x.fillRect(0, 0, 256, 256);
    for (let k = 0; k < 1800; k++) { x.fillStyle = r() < 0.6 ? 'rgba(39,35,31,.05)' : 'rgba(242,237,227,.5)'; x.fillRect(r() * 256, r() * 256, 1 + (r() < 0.2), 1); }
  });
}
function fillTile(ctx, base, tile, ox, oy, x = 0, y = 0, w = E.vw, h = E.vh) {
  applyScreen(ctx, base);
  const pat = ctx.createPattern(tile, 'repeat');
  if (pat.setTransform) pat.setTransform(new DOMMatrix([1, 0, 0, 1, -(((ox % 256) + 256) % 256), -(((oy % 256) + 256) % 256)]));
  ctx.fillStyle = pat; ctx.fillRect(x, y, w, h);
}

// 병 그림자: 각 = −60° + 120° × P(문서 진행도)
let bottleXs = [];
function drawBottleShadows(ctx, base, P) {
  if (S.sent && S.shelfGone) return;
  applyScreen(ctx, base);
  const ang = (-60 + 120 * P) * DEG;
  // 병은 선반 턱 위에 서고, 그림자는 턱 아래 회벽으로 떨어진다(선반은 불투명하다)
  const y0 = E.shelfH;
  ctx.fillStyle = inkA(0.07);
  for (let k = 0; k < bottleXs.length; k++) {
    const x = bottleXs[k];
    const L = 40, w = 12;
    const dx = Math.sin(ang) * L, dy = Math.cos(ang) * L * 0.55;
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y0); ctx.lineTo(x + w / 2, y0);
    ctx.lineTo(x + w / 2 + dx, y0 + Math.abs(dy) + 8); ctx.lineTo(x - w / 2 + dx, y0 + Math.abs(dy) + 8);
    ctx.closePath(); ctx.fill();
  }
}

// 거대한 척수: clamp(96px, 28vw, 520px). 먹줄이 윤곽을 튕기고 먹 가루로 메운다(스크럽).
// kind: s 상고 값, d 파생 값 → 먹 100% / c 센 값, r 상고 기록 → 먹 60%
function bigSize() { return clamp(E.vw * 0.28, 96, 520); }
function bigNumber(ctx, base, txt, unit, kind, outline, fill, spring = 0, pos) {
  if (!fontsReady || outline <= 0) return;
  applyScreen(ctx, base);
  let size = bigSize();
  const a = kind === 'c' || kind === 'r' ? 0.6 : 1;
  ctx.font = `700 ${size}px ${FONT_B}`;
  let w = ctx.measureText(txt).width;
  const us = Math.max(18, size * 0.22);
  ctx.font = `400 ${us}px ${FONT_D}`;
  const uw = unit ? ctx.measureText(unit).width + us * 0.3 : 0;
  const maxW = E.vw * (E.mobile ? 0.9 : 0.62);
  if (w + uw > maxW) { size = Math.max(60, size * maxW / (w + uw)); ctx.font = `700 ${size}px ${FONT_B}`; w = ctx.measureText(txt).width; }
  const k = 1 + spring;
  const P = pos || bigPos(size, w + uw);
  ctx.save();
  ctx.translate(P.x + (w + uw) / 2, P.y - size * 0.35);
  ctx.scale(k, k);
  ctx.translate(-(P.x + (w + uw) / 2), -(P.y - size * 0.35));
  ctx.font = `700 ${size}px ${FONT_B}`;
  ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
  // 윤곽
  ctx.setLineDash([size * 6, size * 6]);
  ctx.lineDashOffset = size * 6 * (1 - clamp(outline));
  ctx.lineWidth = Math.max(1.2, size * 0.012);
  ctx.strokeStyle = inkA(a);
  ctx.strokeText(txt, P.x, P.y);
  ctx.setLineDash([]);
  // 먹 가루로 한 줄씩 메우기
  if (fill > 0) {
    const top = P.y - size * 0.82, hgt = size * 0.92;
    ctx.save();
    ctx.beginPath(); ctx.rect(P.x - 4, top, w + 8, hgt * clamp(fill)); ctx.clip();
    ctx.fillStyle = inkA(a); ctx.fillText(txt, P.x, P.y);
    ctx.restore();
    if (fill < 1) {
      const fy = top + hgt * fill;
      ctx.fillStyle = inkA(a * 0.5);
      for (let q = 0; q < 60; q++) ctx.fillRect(P.x + hash2(q, 1, 9) * w, fy + hash2(q, 2, 9) * 6 - 3, 1.5, 1.5);
    }
  }
  if (unit) {
    ctx.font = `400 ${us}px ${FONT_D}`;
    ctx.fillStyle = inkA(a * clamp(outline * 1.5));
    ctx.fillText(unit, P.x + w + us * 0.3, P.y);
  }
  ctx.restore();
}
function bigPos(size, w) {
  if (E.mobile) return { x: (E.vw - w) / 2, y: Math.min(E.vh * 0.74, E.ay + E.D1 / 2 + size * 0.95) };
  return { x: E.vw - w - Math.max(E.vw * 0.04, 24), y: E.vh - Math.max(E.vh * 0.07, 36) };
}
// 빈 값: 같은 크기의 '—'와 빈 낙관
function bigEmpty(ctx, base, outline) {
  bigNumber(ctx, base, '—', '', 's', outline, 0);
  const size = bigSize();
  const P = bigPos(size, size * 1.2);
  applyScreen(ctx, base);
  seal(ctx, P.x + size * 1.3, P.y - size * 0.4, size * 0.3, 'em');
}

// 거대한 차례 숫자: p 0.06-0.2, clamp(72px, 24vw, 400px), 채운 비율 (p − 0.06) ÷ 0.14
function ordinal(ctx, base, glyph, p) {
  if (!fontsReady || !glyph || p < 0.06 || p > 0.33) return;
  applyScreen(ctx, base);
  const size = clamp(E.vw * 0.24, 72, 400);
  ctx.font = `700 ${size}px ${FONT_B}`;
  const w = ctx.measureText(glyph).width;
  const x = E.mobile ? (E.vw - w) / 2 : Math.max(E.vw * 0.05, 20);
  const lift = p > 0.2 ? smooth(inv(0.2, 0.32, p)) * (size + E.shelfH + 40) : 0;
  const y = E.shelfH + size * 0.92 + 12 - lift;
  const t = inv(0.06, 0.2, p);
  ctx.textBaseline = 'alphabetic';
  ctx.setLineDash([size * 5, size * 5]);
  ctx.lineDashOffset = size * 5 * (1 - clamp(t * 2.2));
  ctx.lineWidth = Math.max(1, size * 0.01);
  ctx.strokeStyle = inkA(0.6);
  ctx.strokeText(glyph, x, y);
  ctx.setLineDash([]);
  const fill = clamp((p - 0.06) / 0.14);
  if (fill > 0) {
    const top = y - size * 0.8, hgt = size * 0.9;
    // 깔때기가 윤곽 안을 한 줄씩: 가로 먹 가루 줄
    ctx.save();
    ctx.beginPath();
    const rows = 26;
    const done = fill * rows;
    for (let r = 0; r < rows; r++) {
      const f = clamp(done - r);
      if (f <= 0) break;
      ctx.rect(x - 4, top + (r / rows) * hgt, (w + 8) * f, hgt / rows + 0.5);
    }
    ctx.clip();
    ctx.fillStyle = inkA(0.6);
    ctx.fillText(glyph, x, y);
    ctx.restore();
  }
}

// 먹을 먹은 무명실: 꼬인 올 세 가닥과 끝의 먹 방울(단4 접사)
function threadClose(ctx, x0, y0, x1, y1, T, phase = 0, drop = true) {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
  const nx = -dy / L, ny = dx / L;
  const lam = T * 2.6;
  for (let k = 0; k < 3; k++) {
    const ph = phase + (k * TAU) / 3;
    ctx.beginPath();
    const steps = Math.max(24, Math.ceil(L / (T * 0.12)));
    for (let q = 0; q <= steps; q++) {
      const s = (q / steps) * L;
      const off = Math.sin((s / lam) * TAU + ph) * T * 0.3;
      const X = x0 + (dx / L) * s + nx * off, Y = y0 + (dy / L) * s + ny * off;
      if (q) ctx.lineTo(X, Y); else ctx.moveTo(X, Y);
    }
    ctx.lineCap = 'round';
    ctx.lineWidth = T * 0.42;
    ctx.strokeStyle = inkA(0.86 - k * 0.12);
    ctx.stroke();
    // 올의 결
    ctx.lineWidth = Math.max(1, T * 0.025);
    ctx.strokeStyle = 'rgba(242,237,227,.35)';
    for (let q = 0; q < L / (T * 0.22); q++) {
      const s = q * T * 0.22;
      const off = Math.sin((s / lam) * TAU + ph) * T * 0.3;
      const X = x0 + (dx / L) * s + nx * off, Y = y0 + (dy / L) * s + ny * off;
      ctx.beginPath(); ctx.moveTo(X - nx * T * 0.16 + (dx / L) * T * 0.05, Y - ny * T * 0.16 + (dy / L) * T * 0.05); ctx.lineTo(X + nx * T * 0.16 - (dx / L) * T * 0.05, Y + ny * T * 0.16 - (dy / L) * T * 0.05); ctx.stroke();
    }
    ctx.lineCap = 'butt';
  }
  if (drop) {
    const r = T * 0.55;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.bezierCurveTo(x1 + r * 0.9, y1 + r * 0.6, x1 + r * 0.8, y1 + r * 2.2, x1, y1 + r * 2.4);
    ctx.bezierCurveTo(x1 - r * 0.8, y1 + r * 2.2, x1 - r * 0.9, y1 + r * 0.6, x1, y1);
    ctx.fillStyle = inkA(0.92); ctx.fill();
    ctx.fillStyle = 'rgba(242,237,227,.4)'; ctx.beginPath(); ctx.ellipse(x1 - r * 0.3, y1 + r * 1.3, r * 0.12, r * 0.3, 0.3, 0, TAU); ctx.fill();
  }
}

// 팽팽한 실: 빠르기에 따라 최대 12% 늘어진다
function taut(ctx, x0, y0, x1, y1, w = 1, a = 0.6) {
  const L = Math.hypot(x1 - x0, y1 - y0);
  const sag = 0.12 * S.kv * L;
  ctx.beginPath(); ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + sag, x1, y1);
  ctx.lineWidth = w; ctx.strokeStyle = inkA(a); ctx.stroke();
}

// 연장들(근경): 먹 선과 회벽색 바탕. 기울기 최대 6°, 잔상 최대 여섯 겹.
function withTool(ctx, x, y, ang, fn) {
  const tilt = ang + 6 * DEG * S.kv * Math.sign(S.velSigned || 1);
  const ghosts = Math.min(6, Math.round(S.kv * 6));
  for (let g = ghosts; g >= 0; g--) {
    ctx.save();
    ctx.globalAlpha = g ? 0.1 : 1;
    ctx.translate(x, y + g * (S.velSigned > 0 ? -1 : 1) * 7);
    ctx.rotate(tilt);
    fn(ctx);
    ctx.restore();
  }
}
function toolFunnel(ctx, size, grooves = 5) {
  const w = size, h = size * 1.1;
  ctx.beginPath();
  ctx.moveTo(-w / 2, -h); ctx.lineTo(w / 2, -h); ctx.lineTo(w * 0.07, -h * 0.18); ctx.lineTo(w * 0.05, 0); ctx.lineTo(-w * 0.05, 0); ctx.lineTo(-w * 0.07, -h * 0.18); ctx.closePath();
  // 먹선 굵기는 몇 px에서 멈춘다: 단4로 파고들어도 선은 가늘게 남는다
  ctx.fillStyle = PLASTER_CSS; ctx.fill(); ctx.lineWidth = clamp(size * 0.012, 1, 3); ctx.strokeStyle = inkA(1); ctx.stroke();
  for (let g = 1; g < grooves; g++) {
    const f = g / grooves, gw = clamp(size * 0.006, 0.8, 2);
    ln(ctx, -w / 2 + w * f, -h, -w * 0.07 + w * 0.14 * f, -h * 0.18, gw, 0.6);
    ln(ctx, -w * 0.07 + w * 0.14 * f, -h * 0.18, -w * 0.05 + w * 0.1 * f, 0, gw, 0.6); // 홈은 부리 끝까지 이어진다
  }
  ln(ctx, -w * 0.07, -h * 0.18, w * 0.07, -h * 0.18, clamp(size * 0.01, 1, 2.5), 0.8);
}
function toolInkpot(ctx, size) {
  ctx.fillStyle = PLASTER_CSS; ctx.strokeStyle = inkA(1); ctx.lineWidth = clamp(size * 0.02, 1, 4);
  ctx.beginPath(); ctx.rect(-size * 0.5, -size * 0.3, size * 0.7, size * 0.6); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(size * 0.38, 0, size * 0.24, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(size * 0.38, 0, size * 0.06, 0, TAU); ctx.fillStyle = inkA(1); ctx.fill();
  ctx.fillStyle = inkA(0.85); ctx.fillRect(-size * 0.42, -size * 0.2, size * 0.42, size * 0.4);
}
function toolKnife(ctx, size) {
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(size * 0.55, -size * 0.06); ctx.lineTo(size * 0.55, size * 0.05); ctx.closePath();
  ctx.fillStyle = PLASTER_CSS; ctx.fill(); ctx.lineWidth = clamp(size * 0.012, 1, 3); ctx.strokeStyle = inkA(1); ctx.stroke();
  ctx.fillStyle = inkA(0.9); ctx.fillRect(size * 0.55, -size * 0.07, size * 0.45, size * 0.14);
}

// 문의 쐐기(세계 좌표): 링 ring, 방위 dir, 반각 half(°), 진행 t
function doorWedge(ctx, cam, ring, dir, t = 1, a = 1, half) {
  if (t <= 0) return;
  const [r0, r1] = RING_R[ring];
  const h = (half ?? [7, 9, 12][ring]) * DEG;
  const c = DIR_ANG[dir] * DEG;
  const w = wpx(cam, 1.4);
  const k1 = clamp(t * 3), k2 = clamp(t * 3 - 1), k3 = clamp(t * 3 - 2);
  ln(ctx, Math.cos(c - h) * r0, Math.sin(c - h) * r0, Math.cos(c - h) * r1, Math.sin(c - h) * r1, w, a, k1);
  ln(ctx, Math.cos(c + h) * r0, Math.sin(c + h) * r0, Math.cos(c + h) * r1, Math.sin(c + h) * r1, w, a, k2);
  if (k3 > 0) { arc(ctx, 0, 0, r0 + 0.006, c - h, c - h + 2 * h * k3, w * 0.8, a * 0.6); }
}
