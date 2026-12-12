// 의식들이 함께 쓰는 그리기: 세계 좌표의 글자, 호를 따르는 글자, 거대한 척수의 시간표.
const charW = new Map();
function measureChar(ctx, ch, font) {
  const k = font + '|' + ch;
  let w = charW.get(k);
  if (w === undefined) { ctx.font = font; w = ctx.measureText(ch).width; charW.set(k, w); }
  return w;
}
// 세계 점 (x,y)에 세계 크기 size의 글자. 원과 함께 돈다(rot 더하기).
function wText(ctx, cam, base, txt, x, y, size, a = 1, align = 'center', extraRot = 0, bold = false) {
  if (!fontsReady) return;
  const px = size * cam.s;
  if (px < 4) return;
  const [X, Y] = w2s(cam, x, y);
  const d = E.dpr * base.k;
  const r = cam.rot + extraRot, c = Math.cos(r), s = Math.sin(r);
  ctx.setTransform(c * d, s * d, -s * d, c * d, (base.x + base.k * X) * E.dpr, (base.y + base.k * Y) * E.dpr);
  ctx.font = `${bold ? 700 : 400} ${Math.min(px, 4000)}px ${bold ? FONT_B : FONT_D}`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillStyle = inkA(a);
  ctx.fillText(txt, 0, 0);
}
// 화면 점에 화면 글자
function sText(ctx, base, txt, X, Y, px, a = 1, align = 'left', bold = false) {
  if (!fontsReady) return;
  applyScreen(ctx, base);
  ctx.font = `${bold ? 700 : 400} ${px}px ${bold ? FONT_B : FONT_D}`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillStyle = inkA(a);
  ctx.fillText(txt, X, Y);
}
// 반지름 r의 호를 따라 각 th(원 좌표, 라디안)를 가운데로. 글자 머리가 중심을 향한다.
function arcText(ctx, cam, base, txt, r, th, size, a = 1, twice = false, bold = false) {
  if (!fontsReady) return 0;
  const px = size * cam.s;
  if (px < 3.5) return 0;
  const font = `${bold ? 700 : 400} ${Math.min(px, 4000)}px ${bold ? FONT_B : FONT_D}`;
  const chars = Array.from(txt);
  const ws = chars.map((ch) => measureChar(ctx, ch, font) / cam.s);
  const total = ws.reduce((s, w) => s + w, 0);
  let ang = th + total / 2 / r; // 각이 줄어드는 쪽으로 읽는다
  ctx.font = font; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const d = E.dpr * base.k;
  for (let k = 0; k < chars.length; k++) {
    const mid = ang - ws[k] / 2 / r;
    const x = Math.cos(mid) * r, y = Math.sin(mid) * r;
    const [X, Y] = w2s(cam, x, y);
    const rr = mid - Math.PI / 2 + cam.rot, c = Math.cos(rr), s = Math.sin(rr);
    ctx.setTransform(c * d, s * d, -s * d, c * d, (base.x + base.k * X) * E.dpr, (base.y + base.k * Y) * E.dpr);
    ctx.fillStyle = inkA(a);
    ctx.fillText(chars[k], 0, 0);
    if (twice) ctx.fillText(chars[k], Math.max(0.5, px * 0.025), 0);
    ang -= ws[k] / r;
  }
  return total / r;
}
// 거대한 척수: 윤곽(th−span … th−span/2), 메움(… th), 박힘(스프링), 머무름(hold) 뒤 아래로 물러남.
// 자리마다 거대한 척수가 화면에 있는 p 구간(휴대 기기에서 라벨 줄기가 그 아래로 비켜 선다)
const BIGW = {};
function bigBusy(key, p) { const w = BIGW[key]; return !!w && w.some((r) => p >= r[0] && p <= r[1]); }
function bigNum(ctx, base, key, th, p, txt, unit, kind, opt = {}) {
  // 자리의 p=1 그림은 다음 자리의 p=0 그림과 같아야 하므로, 큰 수는 p=1에 닿기 전에 내려가 사라진다.
  // 움직임을 줄인 정지 그림에서는 문턱을 지난 컷마다 박힌 채로 선다.
  const span = opt.span ?? 0.08, hold = Math.max(0, Math.min(opt.hold ?? 0.16, 0.95 - th));
  if (E.static) {
    if (p < th) return;
    if (txt === '—') bigEmpty(ctx, base, 1); else bigNumber(ctx, base, txt, unit, kind, 1, 1, 0, null);
    return;
  }
  const bw = BIGW[key] || (BIGW[key] = []);
  if (!bw.some((r) => r[0] === th - span)) bw.push([th - span, th + hold + 0.05]);
  const o = clamp((p - (th - span)) / (span * 0.5));
  if (o <= 0) return;
  if (p > th + hold + 0.05) return;
  const f = clamp((p - (th - span * 0.5)) / (span * 0.5));
  const lx = p >= th ? landX(key + ':' + th) : 0;
  const spring = p >= th ? (1 - lx) * 0.12 : 0;
  const size = bigSize();
  let pos = null;
  if (p > th + hold) {
    const q = smooth((p - th - hold) / 0.05);
    ctx.save();
    applyScreen(ctx, base);
    ctx.font = `700 ${size}px ${FONT_B}`;
    const w = ctx.measureText(txt).width;
    ctx.restore();
    const P0 = bigPos(size, w + size * 0.6);
    pos = { x: P0.x, y: P0.y + q * (E.vh - P0.y + size) };
  }
  if (txt === '—') { bigEmpty(ctx, base, o); return; }
  bigNumber(ctx, base, txt, unit, kind, o, f, spring, pos);
}
// 문의 쐐기 안의 국소 좌표(u 화면 오른쪽, v 바깥) → 원 좌표
function doorUV(dir, u, v) {
  const ax = doorAxes(dir);
  return [u * ax.u[0] + v * ax.v[0], u * ax.u[1] + v * ax.v[1]];
}
// 근경의 연장 그리기: 세계 점 기준, 1.6배 시차
function toolAt(ctx, cam, base, wx, wy, angScreen, sizeW, fn, f = 1.6) {
  const [X, Y] = nearPt(cam, wx, wy, f);
  const size = sizeW * cam.s * (f > 1 ? 1.15 : 1);
  if (X < -size * 2 || X > E.vw + size * 2 || Y < -size * 2 || Y > E.vh + size * 2) return;
  applyScreen(ctx, base);
  withTool(ctx, X, Y, angScreen, (c) => fn(c, size));
}
// 원 좌표의 방향각을 화면 각으로
const scrAng = (cam, a) => a + cam.rot;
// 접사에서 회벽의 결을 크게(먹 번짐의 바탕)
function plasterClose(ctx, base, seed, a = 0.08) {
  applyScreen(ctx, base);
  const r = mulberry32(seed);
  for (let k = 0; k < 90; k++) {
    ctx.strokeStyle = inkA(a * (0.4 + r()));
    ctx.lineWidth = 1 + r() * 2;
    ctx.beginPath();
    const x = r() * E.vw, y = r() * E.vh, L = 30 + r() * 160, an = r() * TAU;
    ctx.moveTo(x, y); ctx.quadraticCurveTo(x + Math.cos(an + 0.4) * L * 0.5, y + Math.sin(an + 0.4) * L * 0.5, x + Math.cos(an) * L, y + Math.sin(an) * L);
    ctx.stroke();
  }
}
