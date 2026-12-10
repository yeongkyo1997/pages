// 하단 고정 미니 성도: 열두 밤을 꿰는 띠. 좌표는 시뮬레이션용.
var MINI = { S: { sp: {}, fresh: true }, seen: [], n: -1, day: false, kick: null, thr: [], w: 0, h: 0, lastP: -1,
  st: [[1.4, 18], [3.3, -12], [5.1, 30], [6.9, 4], [8.6, -24], [10.2, 14], [12.1, 36], [13.8, -6], [15.6, 24], [17.5, -28], [19.9, 8], [22.2, 28]] };
function miniLayout() {
  var m = MINI, r, d = E.dpr, i;
  if (!m.cv) { m.el = $('#mini'); m.cv = $('#cm'); m.c = m.cv.getContext('2d'); m.txt = $('#mini-n'); }
  r = m.cv.getBoundingClientRect(); m.w = Math.round(r.width); m.h = Math.round(r.height);
  m.cv.width = Math.max(1, Math.round(m.w * d)); m.cv.height = Math.max(1, Math.round(m.h * d));
  for (i = 0; i < 12; i++) m.thr[i] = BY['n' + (i + 1)] ? BY['n' + (i + 1)].P1 : 2;
  m.lastP = -1;
}
function miniDay(on) { if (on !== MINI.day && MINI.el) { MINI.day = on; MINI.el.classList.toggle('day', on); MINI.lastP = -1; } }
function miniXY(i) { var m = MINI, s = m.st[i]; return [8 + s[0] / 24 * (m.w - 16), m.h * (0.5 - s[1] / 90 * (E.mobile ? 0.62 : 0.78))]; }
function miniFrame(busy) {
  var m = MINI, c = m.c, P = E.P, i, x, q, n = 0, d = E.dpr, t, a, col, pv, anim = false, ky = 0;
  if (!c || (!busy && Math.abs(P - m.lastP) < 0.00002 && !m.kick)) return;
  m.lastP = P; col = m.day ? ia : pa;
  c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, m.w, m.h);
  c.strokeStyle = col(0.16); c.lineWidth = 1; c.beginPath();
  for (i = 0; i <= 24; i++) { x = 8 + i / 24 * (m.w - 16); c.moveTo(x, i % 6 === 0 ? 0 : m.h * 0.82); c.lineTo(x, m.h); }
  if (!E.mobile) for (i = -1; i <= 1; i++) { c.moveTo(8, m.h * (0.5 - i * 0.26)); c.lineTo(m.w - 8, m.h * (0.5 - i * 0.26)); }
  c.stroke();
  if (!E.mobile) { for (i = 0; i <= 24; i += 6) tx(c, i + 'h', 8 + i / 24 * (m.w - 16) + (i === 24 ? -3 : 3), 10, 9, 'm', col(0.45), i === 24 ? 'right' : 'left', 'middle'); tx(c, '적경 · 적위 (시뮬레이션용)', m.w - 10, m.h - 7, 9, 's', col(0.45), 'right', 'middle'); }
  pv = null;
  for (i = 0; i < 12; i++) {
    var on = P >= m.thr[i] - 1e-6, was = m.S.sp['k' + i] ? m.S.sp['k' + i].on : -1; t = ev(m.S, 'k' + i, on, 0); q = miniXY(i);
    if (was !== -1 && was !== (on ? 1 : 0) && !m.S.fresh) m.kick = { t: E.now };
    if (on) { m.seen[i] = true; n++; }
    if (Math.abs(t - (on ? 1 : 0)) > 0.001) anim = true;
    if (m.seen[i]) { c.strokeStyle = col(0.5); c.lineWidth = 1; ring(c, q[0], q[1], 2.2); }
    if (t > 0.01) {
      if (pv) { c.strokeStyle = col(0.6 * Math.min(1, t)); c.lineWidth = 1; ln(c, pv[0], pv[1], pv[0] + (q[0] - pv[0]) * Math.min(1, t), pv[1] + (q[1] - pv[1]) * Math.min(1, t)); }
      c.fillStyle = col(1); disc(c, q[0], q[1], 2.6 * t);
    }
    pv = on ? q : null;
  }
  m.S.fresh = false;
  x = 8 + P * (m.w - 16); c.strokeStyle = col(0.85); c.lineWidth = 1; ln(c, x, 0, x, m.h);
  tx(c, (P * 24).toFixed(1) + 'h', x + (x > m.w - 50 ? -4 : 4), m.h - (E.mobile ? 8 : 20), 9, 'm', col(0.45), x > m.w - 50 ? 'right' : 'left', 'middle');
  if (n !== m.n) { m.n = n; m.txt.textContent = '관측한 별 ' + n + '/12'; }
  if (m.kick) { a = E.now - m.kick.t; if (a > 0.4) { m.kick = null; ky = 0; } else { ky = 4 * Math.exp(-9 * a) * Math.cos(16 * a); anim = true; } t = ky.toFixed(1); if (t !== m.ky) { m.ky = t; m.el.style.transform = 'translate3d(0,' + t + 'px,0)'; } }
  if (anim) poke(0.2);
}
function miniStars() { return MINI.st; }
