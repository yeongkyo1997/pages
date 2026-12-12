// 카메라: 위치(화면 기준점에 놓일 세계 좌표), 배율(px/세계 단위), 회전.
// 다섯 단: 단0 원 = 짧은 변의 22%, 단1 90%, 단2 ×3.5, 단3 ×16, 단4 ×150(알 하나가 짧은 변의 절반 이상).
const L0 = 0.22 / 0.9, L1 = 1, L2 = 3.5, L3 = 16, L4 = 150;
let cellW = 2.04 / 256; // 주 격자 한 칸의 세계 크기(격자를 지을 때 정한다)

function scaleOf(spec) {
  if (typeof spec === 'number') return spec * E.s1;
  if (spec === 'G') return (0.7 * E.short) / cellW; // 알 하나가 짧은 변의 70%
  if (spec && spec.px) return (spec.px * E.short) / spec.w;
  return E.s1;
}
function mkCam(cx, cy, s, rot) {
  return { cx, cy, s, rot, c: Math.cos(rot), sn: Math.sin(rot), ax: E.ax, ay: E.ay };
}
function w2s(cam, x, y) {
  const dx = x - cam.cx, dy = y - cam.cy;
  return [cam.ax + (dx * cam.c - dy * cam.sn) * cam.s, cam.ay + (dx * cam.sn + dy * cam.c) * cam.s];
}
function s2w(cam, X, Y) {
  const dx = (X - cam.ax) / cam.s, dy = (Y - cam.ay) / cam.s;
  return [cam.cx + dx * cam.c + dy * cam.sn, cam.cy - dx * cam.sn + dy * cam.c];
}
// 키프레임 [p, 배율, x, y, 회전°]. 확대는 목표점이 화면에서 곧게 다가오게, 축소는 출발점이 곧게 멀어지게.
function kfCam(kfs, p) {
  if (p <= kfs[0][0]) return camFrom(kfs[0]);
  const n = kfs.length;
  if (p >= kfs[n - 1][0]) return camFrom(kfs[n - 1]);
  let k = 0;
  while (k < n - 2 && p > kfs[k + 1][0]) k++;
  const a = kfs[k], b = kfs[k + 1];
  const t = smooth(inv(a[0], b[0], p));
  const s0 = scaleOf(a[1]), s1 = scaleOf(b[1]);
  const s = Math.exp(lerp(Math.log(s0), Math.log(s1), t));
  let cx, cy;
  if (Math.abs(s1 - s0) / Math.max(s0, s1) < 1e-3) { cx = lerp(a[2], b[2], t); cy = lerp(a[3], b[3], t); }
  else if (s1 > s0) { const f = (1 - t) * s0 / s; cx = b[2] - (b[2] - a[2]) * f; cy = b[3] - (b[3] - a[3]) * f; }
  else { const f = t * s1 / s; cx = a[2] - (a[2] - b[2]) * f; cy = a[3] - (a[3] - b[3]) * f; }
  return mkCam(cx, cy, s, lerp(a[4], b[4], t) * DEG);
}
function camFrom(k) { return mkCam(k[2], k[3], scaleOf(k[1]), k[4] * DEG); }

// 캔버스에 세계 변환을 건다. base = {x,y,k}: 도설 칸이나 정지 그림처럼 작은 직사각형에 그릴 때.
function applyCam(ctx, cam, base) {
  const d = E.dpr * base.k;
  const a = cam.c * cam.s, b = cam.sn * cam.s;
  const e = cam.ax - (cam.c * cam.cx - cam.sn * cam.cy) * cam.s;
  const f = cam.ay - (cam.sn * cam.cx + cam.c * cam.cy) * cam.s;
  ctx.setTransform(a * d, b * d, -b * d, a * d, (base.x + base.k * e) * E.dpr, (base.y + base.k * f) * E.dpr);
}
function applyScreen(ctx, base) {
  ctx.setTransform(E.dpr * base.k, 0, 0, E.dpr * base.k, base.x * E.dpr, base.y * E.dpr);
}
// 근경의 시차: 화면 기준점에서 1.6배 멀리
function nearPt(cam, x, y, f = 1.6) {
  const [X, Y] = w2s(cam, x, y);
  return [cam.ax + (X - cam.ax) * f, cam.ay + (Y - cam.ay) * f];
}

// 문의 방위: E 0°, S 90°, W 180°, N 270°(화면 좌표, y 아래). 문이 화면 아래로 오는 회전 φ = 90° − 방위
const DIR_ANG = { E: 0, S: 90, W: 180, N: 270 };
const RING_R = [[0.78, 1], [0.52, 0.78], [0.26, 0.52]];
// 문 앞 바닥의 국소 축: u = 화면 오른쪽, v = 화면 아래(바깥 방향)
function doorAxes(dir) {
  const a = DIR_ANG[dir] * DEG;
  return { u: [Math.sin(a), -Math.cos(a)], v: [Math.cos(a), Math.sin(a)] };
}
