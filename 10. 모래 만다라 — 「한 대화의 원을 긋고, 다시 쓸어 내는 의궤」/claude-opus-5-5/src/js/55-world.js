// 원과 바닥의 공통 그림: 회전하지 않는 회벽 좌표(서고 문짝, 전례의 줄)와 도는 원의 좌표.
const RIT = {};
const F = {}; // 바닥들(격자를 지을 때 채운다)
const BASE0 = { x: 0, y: 0, k: 1 };
// 회벽 좌표 → 원 좌표(키프레임용): P_c = R(−φ) P_f
function fl2c(x, y, phiDeg) {
  const a = -phiDeg * DEG, c = Math.cos(a), s = Math.sin(a);
  return [x * c - y * s, x * s + y * c];
}
function floorCam(cam) {
  const cx = cam.cx * cam.c - cam.cy * cam.sn, cy = cam.cx * cam.sn + cam.cy * cam.c;
  const f = mkCam(cx, cy, cam.s, 0);
  f.ax = cam.ax; f.ay = cam.ay;
  return f;
}
// 두 카메라 사이: 확대는 목표가 곧게 다가오고, 축소는 출발점이 곧게 멀어진다.
function camBlend(A, B, t) {
  t = smooth(clamp(t));
  const s = Math.exp(lerp(Math.log(A.s), Math.log(B.s), t));
  let cx, cy;
  if (Math.abs(B.s - A.s) / Math.max(A.s, B.s) < 1e-3) { cx = lerp(A.cx, B.cx, t); cy = lerp(A.cy, B.cy, t); }
  else if (B.s > A.s) { const f = (1 - t) * A.s / s; cx = B.cx - (B.cx - A.cx) * f; cy = B.cy - (B.cy - A.cy) * f; }
  else { const f = t * B.s / s; cx = A.cx - (A.cx - B.cx) * f; cy = A.cy - (A.cy - B.cy) * f; }
  return mkCam(cx, cy, s, lerp(A.rot, B.rot, t));
}

// 자리 i, p에서의 카메라
function camAt(i, p) {
  const pl = PL[i];
  if (pl.kind === 'mono') return monoCam(i, p);
  const R = RIT[pl.key];
  if (!R) return mkCam(0, 0, E.s1, 0);
  if (R.cam) return R.cam(p);
  return kfCam(R.kf, p);
}
// 독백: p=0 끝난 의식의 문 앞(단2) → p=0.5 단1로 물러나 45° 돈 원 → p=1 다음 문 앞(단2).
// 앞 자리의 끝 그림과 뒤 자리의 첫 그림에서 시작하고 끝나도록 처음과 끝의 짧은 구간으로 잇는다.
// 앞뒤 그림이 단0처럼 원 전체보다 넓으면 그 쪽의 문 앞은 들르지 않는다.
const DOOR_R = [0.89, 0.65, 0.39];
function doorOf(pl) {
  if (!pl) return null;
  if (pl.dir) return { ring: pl.ring, dir: pl.dir };
  if (pl.key === 't1') return { ring: 0, dir: 'E' };
  if (pl.key === 't2') return { ring: 1, dir: 'E' };
  if (pl.key === 't3' || pl.key === 'center') return { ring: -1, dir: '' };
  return null;
}
function doorCam(pl, near) {
  const d = doorOf(pl);
  if (!d || near.s < 0.6 * E.s1) return null;
  if (!d.dir) return mkCam(0, 0, L2 * E.s1, near.rot);
  const a = DIR_ANG[d.dir] * DEG, r = DOOR_R[d.ring];
  const want = Math.PI / 2 - a, k = Math.round((near.rot - want) / TAU); // 그 문이 화면 아래로 오는 회전 가운데 가장 가까운 것
  return mkCam(Math.cos(a) * r, Math.sin(a) * r, L2 * E.s1, want + k * TAU);
}
function monoCam(i, p) {
  const c = monoPath(i, p);
  // 휴대 기기: 독백의 무대는 핀이 아니다. 원이 물러나 도는 동안 화면 가운데로 내려오고,
  // 다음 자리의 첫 그림(원은 화면 위쪽)에 닿기 전에 다시 올라간다.
  if (E.mobile) c.ay = lerp(E.ay, monoAy(), smooth(clamp(p / 0.28)) * (1 - smooth(clamp((p - 0.78) / 0.2))));
  return c;
}
function monoAy() { return Math.max(E.ay, (E.shelfH + E.vh) / 2 + E.D1 * 0.04); }
function monoPath(i, p) {
  const A = camAt(i - 1, 1), B = camAt(i + 1, 0);
  const D1 = doorCam(PL[i - 1], A), D2 = doorCam(PL[i + 1], B);
  const M = mkCam(0, 0, E.s1, ((D1 || A).rot + (D2 || B).rot) / 2);
  if (p < 0.5) {
    if (!D1) return camBlend(A, M, p / 0.5);
    return p < 0.18 ? camBlend(A, D1, p / 0.18) : camBlend(D1, M, (p - 0.18) / 0.32);
  }
  if (!D2) return camBlend(M, B, (p - 0.5) / 0.5);
  return p < 0.82 ? camBlend(M, D2, (p - 0.5) / 0.32) : camBlend(D2, B, (p - 0.82) / 0.18);
}

// ── 서고 문짝(회벽 좌표) ─────────────────────────
const LIB = { x: -2.95, y: -2.75, w: 1.0, h: 1.1 };
function drawLibrary(ctx, cam, base, open = 0, seals = 0) {
  const f = floorCam(cam);
  applyCam(ctx, f, base);
  const w = wpx(f, 1.3);
  const { x, y, w: W, h: H } = LIB;
  // 문틀과 문턱
  ctx.lineWidth = w * 1.4; ctx.strokeStyle = inkA(1);
  ctx.beginPath(); ctx.moveTo(x - 0.06, y + H); ctx.lineTo(x - 0.06, y - 0.06); ctx.lineTo(x + W + 0.06, y - 0.06); ctx.lineTo(x + W + 0.06, y + H); ctx.stroke();
  ln(ctx, x - 0.18, y + H + 0.02, x + W + 0.18, y + H + 0.02, w, 0.6);
  if (open > 0) {
    // 문틈 안의 서고 선반
    ctx.fillStyle = SHADE_CSS; ctx.fillRect(x, y, W, H);
    for (let k = 1; k < 6; k++) ln(ctx, x, y + (H * k) / 6, x + W, y + (H * k) / 6, w * 0.8, 0.35);
    for (let k = 0; k < 24; k++) { const bx = x + 0.04 + (k % 12) * (W - 0.08) / 12, by = y + (H * (1 + ((k / 12) | 0) * 2)) / 6; ctx.fillStyle = inkA(0.12 + hash2(k, 3) * 0.2); ctx.fillRect(bx, by - 0.12, 0.05, 0.12); }
  }
  const half = W / 2;
  const pw = half * (1 - 0.72 * open);
  // 왼쪽 문짝(경첩 왼쪽), 오른쪽 문짝(경첩 오른쪽)
  for (const side of [0, 1]) {
    const x0 = side ? x + W - pw : x;
    ctx.fillStyle = PLASTER_CSS; ctx.fillRect(x0, y, pw, H);
    ctx.lineWidth = w; ctx.strokeStyle = inkA(1); ctx.strokeRect(x0, y, pw, H);
    // 나뭇결 몇 줄
    for (let k = 1; k < 5; k++) { const yy = y + (H * k) / 5 + (hash2(k, side) - 0.5) * 0.03; ln(ctx, x0 + pw * 0.08, yy, x0 + pw * 0.92, yy + 0.01, w * 0.5, 0.3); }
    const hx = side ? x0 + pw * 0.12 : x0 + pw * 0.88;
    dot(ctx, hx, y + H * 0.52, 0.018, 1);
  }
  // 문짝에 찍힌 낙관 마흔넷(네모 43, 빈 1)
  if (seals > 0) {
    const n = Math.round(44 * seals);
    const sx = x + W + 0.12, sy = y + 0.02, d = 0.085;
    for (let k = 0; k < n; k++) {
      const cx = sx + (k % 4) * d + d / 2, cy = sy + ((k / 4) | 0) * d + d / 2;
      seal(ctx, cx, cy, d * 0.7, k === 43 ? 'em' : 'sq');
    }
  }
}

// ── 원의 둘레와 테 ───────────────────────────────
// 각 진행: 0-1. 원 좌표, 카메라 cam.
function ringLine(ctx, cam, r, t, a = 1, w = 1.4, start = 0) {
  if (t <= 0) return;
  arc(ctx, 0, 0, r, start, start + TAU * clamp(t), wpx(cam, w), a);
}
function compassArm(ctx, cam, r, ang, a = 0.6) {
  ln(ctx, 0, 0, Math.cos(ang) * r, Math.sin(ang) * r, wpx(cam, 1), a);
  dot(ctx, 0, 0, wpx(cam, 3), 1);
  dot(ctx, Math.cos(ang) * r, Math.sin(ang) * r, wpx(cam, 2.5), 1);
}
function drawCircleBase(ctx, cam, base, i, p) {
  applyCam(ctx, cam, base);
  const idx = (k) => KEY[k];
  const at = (k) => (i > idx(k) ? 1 : i < idx(k) ? 0 : p);
  const pro = at('prologue');
  // 바깥 둘레(서막 0.78-0.86 컴퍼스)와 지름(0.78 튕김)
  if (pro >= 0.78) {
    const t = clamp((pro - 0.78) / 0.08);
    ringLine(ctx, cam, 1, t, 1, 1.8, -Math.PI / 2);
    if (t < 1 && i === idx('prologue')) compassArm(ctx, cam, 1, -Math.PI / 2 + TAU * t);
    ln(ctx, 0, -1, 0, 1, wpx(cam, 1.2), 0.6);
  }
  // 바깥 테 안쪽 둘레 0.78 (첫째 의식)
  const r1 = at('r1');
  if (r1 > 0) ringLine(ctx, cam, 0.78, clamp(r1 / 0.5), 1, 1.2, 0);
  // 가운데 테 0.52 (첫째 문), 안 테 0.26 (둘째 문), 중심 (셋째 문)
  const gates = [['t1', 0.52], ['t2', 0.26], ['t3', 0.245]];
  for (const [k, r] of gates) {
    const q = at(k);
    const t = clamp((q - 0.82) / 0.13);
    if (t <= 0) continue;
    ringLine(ctx, cam, r, t, 1, 1.2, Math.PI / 2);
    if (t < 1 && i === idx(k)) compassArm(ctx, cam, r, Math.PI / 2 + TAU * t);
  }
}
// 문의 쐐기 하나(원 좌표)
function wedgeAt(ctx, cam, ring, dir, t = 1, a = 1) {
  if (t <= 0) return;
  doorWedge(ctx, cam, ring, dir, t, a);
}

// ── 장면 그리기 ─────────────────────────────────
const ORDER = PL.filter((p) => p.kind === 'pin').map((p) => p.i);
function sandGone(i, p) {
  const d = KEY.dissolve;
  return i > d || (i === d && p >= 0.2);
}
function drawFar(ctx, cam, base, i, p, full) {
  const R = RIT[PL[i].key];
  // 회벽의 결: 카메라 이동의 0.5배(배율이 아니라 단1 기준 이동만 따른다). 흐름으로 지나가는 회벽은 페이지와 함께 1:1.
  const f = floorCam(cam), fk = R && R.floorK ? R.floorK(cam) : E.s1 * 0.5;
  const ox = f.cx * fk, oy = f.cy * fk;
  fillTile(ctx, base, R && R.wet ? R.wet(p) : tilePlaster, ox, oy);
  if (R && R.far) R.far(ctx, cam, base, p);
  if (full) drawBottleShadows(ctx, base, S.P);
  const pl = PL[i];
  if (pl.kind === 'pin' && pl.ord) {
    if (pl.key === 'prologue') ordinalProlog(ctx, base, p);
    else ordinal(ctx, base, pl.ord, p);
  }
}
function drawMid(ctx, cam, base, i, p) {
  const key = PL[i].key;
  const fa = KEY.flowaway;
  const keepTrace = !S.sent || (i === fa && p < 0.7 && !S.washed);
  if (!keepTrace) {
    drawLibrary(ctx, cam, base, 0, 0);
    const R = RIT[key];
    if (R && R.afterSent) R.afterSent(ctx, cam, base, p);
    return;
  }
  drawCircleBase(ctx, cam, base, i, p);
  const pro = KEY.prologue;
  drawLibrary(ctx, cam, base, i === pro ? libOpen(p) : 0, i > pro ? 1 : i === pro ? clamp((p - 0.42) / 0.08) : 0);
  const sand = !sandGone(i, p);
  for (const k of ORDER) {
    const R = RIT[PL[k].key];
    if (!R) continue;
    if (k === i) { if (R.mid) R.mid(ctx, cam, base, p); }
    else if (R.res) R.res(ctx, cam, base, k < i ? 'past' : 'future', sand, i, p);
  }
  const R = RIT[key];
  if (PL[i].kind !== 'pin' && R && R.mid) R.mid(ctx, cam, base, p);
  if (R && R.over) R.over(ctx, cam, base, p);
}
function drawNear(ctx, cam, base, i, p) {
  // 흘려보낸 뒤에는 각 자리에 빈 바닥과 글과 서고의 문짝만 남는다(연장도 거둔다)
  if (S.sent && i !== KEY.flowaway && PL[i].key !== 'prologue') return;
  const R = RIT[PL[i].key];
  if (R && R.near) R.near(ctx, cam, base, p);
}
function drawScene(ctx, li, i, p, base, full) {
  const cam = camAt(i, p);
  if (li === 0) drawFar(ctx, cam, base, i, p, full);
  else if (li === 1) drawMid(ctx, cam, base, i, p);
  else drawNear(ctx, cam, base, i, p);
  return cam;
}
// 도설 칸의 바탕은 그늘진 회벽이다. 칸이 펼쳐지는 동안 그늘은 두루마리처럼 아래 변부터 위로 걷혀
// 도량의 회벽(결 그대로)이 드러나고, 다 펼치면 그 자리의 p=0.06 바닥과 같다(한꺼번에 바래지 않고 면이 밀려난다).
function boxGround(ctx, base, box) {
  const R = RIT[PL[box.i].key], cam = camAt(box.i, box.p);
  const f = floorCam(cam), fk = R && R.floorK ? R.floorK(cam) : E.s1 * 0.5;
  fillTile(ctx, base, R && R.wet ? R.wet(box.p) : tilePlaster, f.cx * fk, f.cy * fk);
  if (box.grow >= 1) return;
  applyScreen(ctx, base);
  const h = E.vh * (1 - smooth(box.grow));
  ctx.fillStyle = SHADE_CSS; ctx.fillRect(0, 0, E.vw, h);
  if (box.grow > 0) ln(ctx, 0, h, E.vw, h, 1 / base.k, 0.35);
}
// 도설 칸: 밑그림을 먹 테두리 칸 안에, 커지는 동안 네 변이 먹줄처럼 밀려난다.
function drawBox(ctx, li, box) {
  const r = box.rect;
  if (r.y > E.vh || r.y + r.h < 0) return;
  const base = { x: r.x, y: r.y, k: r.w / E.vw };
  ctx.save();
  ctx.setTransform(E.dpr, 0, 0, E.dpr, 0, 0);
  ctx.beginPath(); ctx.rect(r.x, r.y, r.w, r.h); ctx.clip();
  if (li === 1) boxGround(ctx, base, box);
  if (li === 2) ctx.clearRect(r.x, r.y, r.w, r.h);
  if (li !== 0) drawScene(ctx, li, box.i, box.p, base, false);
  ctx.restore();
  if (li === 2) {
    ctx.setTransform(E.dpr, 0, 0, E.dpr, 0, 0);
    const ext = (1 - box.grow) * 14;
    const a = 1 - box.grow * 0.6;
    ln(ctx, r.x - ext, r.y, r.x + r.w + ext, r.y, 1.2, a);
    ln(ctx, r.x - ext, r.y + r.h, r.x + r.w + ext, r.y + r.h, 1.2, a);
    ln(ctx, r.x, r.y - ext, r.x, r.y + r.h + ext, 1.2, a);
    ln(ctx, r.x + r.w, r.y - ext, r.x + r.w, r.y + r.h + ext, 1.2, a);
  }
}
