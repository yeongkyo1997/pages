// 부트: 요소 등록, 관찰자, 손, 페이지가 세는 값, 현상 완료 건판
var MEMO = {}, PQ = [], PQS = {};
function memo(k, v) { if (E.plate || MEMO[k] === v) return; MEMO[k] = v; var e = $('#m-' + k); if (e) e.textContent = v; }
function regSections() {
  var idx = {};
  D.SCENES.forEach(function (s) { idx[s.id] = s; });
  $$('main > section').forEach(function (el, i) {
    var k = el.dataset.k, s = { el: el, i: i, id: el.id, kind: k, sc: el.dataset.sc || null, on: false, fresh: true, enter: false, top: 0, hh: 0, pt: 0, pn: 0, pm: 0, pf: 0, P0: 0, P1: 0, vb: null, stripH: 0, pl: [], pr: [] }, d, S;
    if (k === 'pin') {
      d = idx[s.sc]; S = st(s.sc);
      s.st = $('.stage', el); s.bl = $('.bl', el); s.br = $('.br', el); s.mgEl = $('.mg', el); s.strip = $('.strip', el);
      s.openS = d.kind === 'night'; s.closeE = !d.open && d.kind !== 'final'; if (i === 1) s.open0 = 0.12;
      S.roEl = $('.ro', el);
      $$('.lb', el).forEach(function (e) { var te = $('.lt', e), L = D.LB[s.sc][e.dataset.k]; S.lbs[e.dataset.k] = { el: e, te: te, t: te.textContent, vd: L[1], src: L[2], kind: L[3], w: 0, h: 0, on: false }; });
      BY[s.sc] = s; bindStage(s);
    } else if (k === 'head') { s.pen = $('.pen', el); if (i === 0) { s.open0 = 0.12; s.pl = $$('.hp.l,.hx.l', el); s.pr = $$('.hp.r,.hx.r', el); } }
    el._s = s; SEC.push(s);
  });
}
// 뒷면의 흐름: 연필이 내려가며 대조 표시를 긋고, 돔 단면의 슬릿이 닫힘 (transform만)
var BK = null;
function backFlow(s) {
  var p = s.pn, n, t, i;
  if (!BK) BK = { rows: $$('#srct .srow'), ck: $$('#srct .ckm'), pen: $('#pencil'), wrap: $('#srcw'), dome: $('#dome-s'), n: -1, y: [] };
  if (s.id === 'sources') {
    if (!BK.y.length || BK.w !== E.W) { BK.w = E.W; t = BK.wrap.getBoundingClientRect().top; BK.y = BK.rows.map(function (r) { var q = r.getBoundingClientRect(); return q.top - t + q.height / 2; }); }
    n = Math.round(BK.rows.length * seg(p, 0.08, 0.92));
    if (n !== BK.n) { BK.n = n; for (i = 0; i < BK.ck.length; i++) BK.ck[i].classList.toggle('on', i < n); }
    t = seg(p, 0.08, 0.92) * (BK.rows.length - 1); i = Math.min(BK.rows.length - 2, Math.floor(t));
    t = ((BK.y[i] + (BK.y[i + 1] - BK.y[i]) * (t - i)) - 60).toFixed(1);
    if (t !== BK.py) { BK.py = t; BK.pen.style.transform = 'translate3d(0,' + t + 'px,0)'; }
  } else if (s.id === 'memo') {
    t = (-32 * (1 - sseg(p, 0.12, 0.8))).toFixed(1);
    if (t !== BK.dr) { BK.dr = t; BK.dome.style.transform = 'rotate(' + t + 'deg)'; }
  }
}
// 페이지가 세는 값
function count() {
  var rec = 0, deco = 0, n = { r: 0, d: 0, c: 0, m: 0, g: 0 }, de = document.documentElement, H = E.H || window.innerHeight, pinned = 0, k;
  $$('[data-rec]').forEach(function (e) { rec += Array.from(e.textContent.trim()).length; });
  $$('.lbs [data-w]').forEach(function (e) { rec += Array.from(e.textContent.trim()).length; });
  $$('[data-deco]').forEach(function (e) { deco += Array.from(e.textContent.trim()).length; });
  $$('[data-num]').forEach(function (e) { var t = e.dataset.num; if (n[t] != null) n[t] += +(e.dataset.nn || 1); });
  SEC.forEach(function (s) { if (s.kind === 'pin') pinned += Math.max(0, s.el.offsetHeight - H); });
  E.cnt = { nights: $$('.pin[data-kind="night"]').length, scenes: SEC.length, rec: rec, deco: deco, len: de.scrollHeight / H, pin: pinned / de.scrollHeight, n: n };
  memo('nights', String(E.cnt.nights)); memo('scenes', String(E.cnt.scenes));
  memo('rec', rec + '자'); memo('deco', deco + '자');
  memo('len', E.still ? '핀을 푼 배치' : E.cnt.len.toFixed(1) + '배'); memo('pin', E.still ? '핀을 푼 배치' : (E.cnt.pin * 100).toFixed(1) + '%');
  for (k in n) memo('n' + k, n[k] + '개');
}
// 현상 완료 건판: 같은 엔진으로 한 장씩 찍어 그림으로 넘김 (한 프레임에 한 장)
function queuePlates(s) {
  if (s.kind !== 'pin' || PQS[s.sc]) return;
  PQS[s.sc] = true; $$('.pl', s.el).forEach(function (f) { PQ.push(f); });
}
function stillFrame() {
  var f, id, p, big, img, w, h, sc, S, bd;
  if (!E.fonts) return;
  if (!MINI.done) { MINI.done = true; miniLayout(); E.P = 1; MINI.S.fresh = true; miniFrame(true); $('#cm').setAttribute('aria-label', '미니 성도. 열두 별이 모두 이어짐. 관측한 별 12/12. 이름 칸은 비어 있음'); }
  if (!PQ.length) return;
  f = PQ.shift(); id = f.dataset.id; p = +f.dataset.p; big = f.classList.contains('big'); img = $('img', f); sc = SC[id]; S = st(id);
  w = big ? Math.round(cl(f.clientWidth || 320, 320, 1180)) : 360;
  bd = big && w <= 700 && sc.big && sc.big.stay !== false && !sc.big.noBand ? 150 : 0; // 좁은 건판: 최종 값(거대한 숫자)은 장면 아래 여백에 따로 찍어 표찰과 겹치지 않게 함
  h = big ? Math.round(w <= 700 ? Math.min(w * 1.42, 800) + bd : w < 900 ? w * 1.05 : w * 0.6) : 300; // 건판의 비율은 그 너비의 살아 있는 화면과 비슷하게
  try { img.src = plate(id, p, w, h, big ? Math.min(2, E.dpr) : 1, big, bd); img.width = w; img.height = h; img.alt = (sc.alt ? sc.alt(p, S) : '') + ' 현상 완료 건판.'; } catch (err) { img.alt = '건판을 현상하지 못함'; }
}
function setStill(on) {
  E.still = on; document.documentElement.classList.toggle('still', on);
  if (on) {
    E.rot2 = -0.25; E.W = window.innerWidth; E.H = window.innerHeight; E.S = Math.min(E.W, E.H); E.dpr = Math.min(2, window.devicePixelRatio || 1); E.mobile = E.W <= 720; E.miniH = E.mobile ? 48 : 72;
    SEC.forEach(function (s) { s.vb = vbOf(s); if (s.on) queuePlates(s); });
    $$('.ckm').forEach(function (e) { e.classList.add('on'); }); MINI.done = false;
  } else { PQ = []; PQS = {}; layout(); }
  count();
}
(function () {
  var hc = navigator.hardwareConcurrency || 4, w = window.innerWidth, h = window.innerHeight, dp = Math.min(2, window.devicePixelRatio || 1), mob = w <= 720,
    mqr = window.matchMedia('(prefers-reduced-motion: reduce)'), fl = document.fonts, mb = $('#mini-b'), mm = $('#mini-m'), lw = 0, nl = $('#n1-list');
  CF = $('#cf'); CN = $('#cn'); cF = CF.getContext('2d', { alpha: false }); cN = CN.getContext('2d');
  // 3단계: 코어 수, 화면 넓이, 화소 비율
  E.tier = mob ? (hc >= 8 ? 1 : 0) : (hc >= 8 && w * h * dp * dp <= 9e6 ? 2 : hc >= 4 ? 1 : 0);
  buildSky();
  $$('[data-dv]').forEach(function (e) { var v = DV[e.dataset.dv]; if (v != null) e.textContent = v; });
  regSections();
  if (nl) nl.innerHTML = N1.list().map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
  function wantStill() { return mqr.matches || (window.innerHeight < 500 && window.innerWidth > window.innerHeight); }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { var s = e.target._s, on = e.isIntersecting; if (on && !s.on) s.fresh = true; s.on = on; if (on && E.still) queuePlates(s); });
    E.dirty = true;
  }, { rootMargin: '25% 0px 25% 0px' });
  SEC.forEach(function (s) { io.observe(s.el); });
  var ro = new ResizeObserver(function () {
    if (wantStill() !== E.still) { setStill(!E.still); return; }
    if (E.still) return;
    layout(); if (E.W !== lw) { lw = E.W; count(); }
  });
  ro.observe(CF); ro.observe($('#log')); ro.observe(document.documentElement);
  if (mqr.addEventListener) mqr.addEventListener('change', function () { if (wantStill() !== E.still) setStill(!E.still); });
  window.addEventListener('scroll', function () { var y = window.scrollY; if (Math.abs(y - E.sy) > E.H * 1.5) E.jump = true; E.sy = y; E.dirty = true; }, { passive: true });
  // 밤 목록: 독자가 누른 이동만
  function menu(on) { mm.hidden = !on; mb.setAttribute('aria-expanded', on ? 'true' : 'false'); }
  function drop(keep) { SEC.forEach(function (s) { if (s.kind === 'pin' && s !== keep && st(s.sc).grab) setGrab(st(s.sc), s, false); }); }
  mb.addEventListener('click', function () { menu(mm.hidden); });
  mm.addEventListener('click', function (e) { if (e.target.closest('a')) menu(false); });
  document.addEventListener('keydown', function (e) {
    var a = document.activeElement;
    if (e.key === 'Escape') { menu(false); drop(null); if (a && a.dataset && a.dataset.wheel) a.blur(); }
  });
  document.addEventListener('pointerdown', function (e) {
    var t = e.target, stg = t.closest ? t.closest('.stage') : null;
    if (!(t.closest && t.closest('#mini'))) menu(false);
    drop(stg && !t.closest('.tag,.ro') ? stg.parentNode._s : null);
  });
  function fontsReady() { if (E.fonts) GM = {}; E.fonts = true; if (!E.still) layout(); count(); poke(1); }
  if (fl && fl.load) Promise.all([fl.load('700 64px "Space Mono"', '0'), fl.load('400 16px "Space Mono"', '0'), fl.load('400 24px "Nanum Pen Script"', '가'), fl.load('400 16px "Noto Serif KR"', '가')]).then(function () { return fl.ready; }).then(fontsReady, fontsReady);
  setTimeout(function () { if (!E.fonts) fontsReady(); }, 4000);
  if (wantStill()) setStill(true); else { layout(); lw = E.W; count(); }
  window.__obs = { E: E, BY: BY, SC: SC, ST: ST, SEC: SEC, plate: plate, count: count };
  E.live = true; frame(0);
})();
