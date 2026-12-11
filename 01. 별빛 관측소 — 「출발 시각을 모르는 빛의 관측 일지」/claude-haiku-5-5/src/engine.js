/* 관측 엔진: 하늘 캔버스 한 벌, 진행도(p) 계산, 슬릿 클립, 문턱 충격, 미니 성도, 동작 줄이기. */
(function () {
  'use strict';
  var RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var SMALL = !!(window.matchMedia && matchMedia('(max-width: 720px)').matches);
  var root = document.documentElement;
  if (RM) root.classList.add('rm');
  var DPR = Math.min(window.devicePixelRatio || 1, 2);
  var cv = document.getElementById('sky');
  var g = cv.getContext('2d');
  var mini = document.getElementById('mini');
  var mg = mini.getContext('2d');
  var MINI_H = SMALL ? 48 : 72;
  var W = 0, H = 0, lastW = -1, P = 0, SHK = 0, dirty = true;
  var SS = {}, SECS = [], MT = [], OUTS = {}, FLAGS = {}, focus = null;
  var SCN = {};
  var RES = window.RESEARCH || { cells: [], derived: {}, counts: {} };
  var DOME = document.querySelector('.dome .slit');

  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function seg(p, a, b) { return clamp((p - a) / (b - a), 0, 1); }
  function mulberry(a) {
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function out(k, v) {
    var el = OUTS[k] || (OUTS[k] = document.querySelector('[data-out="' + k + '"]'));
    if (el && el.__v !== v) { el.textContent = v; el.__v = v; }
  }
  function flag(k, on) {
    var el = FLAGS[k] || (FLAGS[k] = document.querySelector('[data-flag="' + k + '"]'));
    if (el && el.__f !== on) { el.classList.toggle('on', !!on); el.__f = on; }
  }
  function cellNum(n) { var c = RES.cells[n - 1]; return c ? c.num : null; }
  function st(id) {
    return SS[id] || (SS[id] = { hand: 0.5, sel: 1, held: false, T: 0, blink: 0, count: 0, step: 0, day: 0, hour: 0 });
  }
  function shake() { return SHK * 6 * Math.sin(performance.now() * 0.06); }

  /* 배경 별: 세 겹(원경 0.6배, 중경 1배, 근경 1.8배). 한 번 만들고 계속 씀. */
  var rand = mulberry(20261211), STARS = [];
  for (var i = 0; i < 2600; i++) {
    var q = rand();
    STARS.push({ x: rand(), y: rand(), s: rand() < 0.1 ? 2 : 1, b: 0.3 + rand() * 0.7, l: q < 0.6 ? 0 : q < 0.95 ? 1 : 2 });
  }
  var STRIDE = SMALL ? 2 : 1;

  function sky(gg, w, h, rot, dx, dy) {
    gg.globalAlpha = 1;
    gg.fillStyle = '#05070d';
    gg.fillRect(0, 0, w, h);
    gg.fillStyle = '#d8d2c0';
    var cx = w * 0.5, cy = h * 1.6;
    for (var j = 0; j < STARS.length; j += STRIDE) {
      var s = STARS[j], f = s.l === 0 ? 0.6 : s.l === 1 ? 1 : 1.8;
      var a = rot * f, ca = Math.cos(a), sa = Math.sin(a);
      var ox = s.x * w - cx, oy = s.y * h - cy;
      var x = cx + ox * ca - oy * sa + dx * f, y = cy + ox * sa + oy * ca + dy * f;
      if (x < -2 || x > w + 2 || y < -2 || y > h + 2) continue;
      gg.globalAlpha = s.b * (s.l === 0 ? 0.6 : 1);
      gg.fillRect(x, y, s.s, s.s);
    }
    gg.globalAlpha = 1;
  }

  function ridge(gg, w, h) {
    gg.beginPath();
    gg.moveTo(0, h);
    for (var x = 0; x <= w + 8; x += 8) {
      gg.lineTo(x, h * (0.86 + 0.03 * Math.sin(x * 0.011) + 0.02 * Math.sin(x * 0.037 + 1.3)));
    }
    gg.lineTo(w, h);
    gg.closePath();
    gg.fillStyle = '#05070d';
    gg.fill();
    gg.strokeStyle = 'rgba(216,210,192,.28)';
    gg.lineWidth = 1;
    gg.stroke();
  }

  /* 글자 모양 안의 점들(감광 알갱이가 찍히는 자리). 글꼴이 준비된 뒤에만 캐시에 든다. */
  var GC = {}, gcv = document.createElement('canvas');
  var gx = gcv.getContext('2d', { willReadFrequently: true });
  function glyph(text, w, h, size) {
    var key = text + '|' + w + '|' + h + '|' + Math.round(size);
    if (GC[key]) return GC[key];
    gcv.width = w; gcv.height = h;
    gx.clearRect(0, 0, w, h);
    gx.fillStyle = '#fff';
    gx.font = Math.round(size) + 'px "Space Mono", monospace';
    gx.textAlign = 'center';
    gx.textBaseline = 'middle';
    gx.fillText(text, w / 2, h / 2);
    var d = gx.getImageData(0, 0, w, h).data, step = Math.max(3, Math.round(size / 40)), pts = [];
    for (var y = 0; y < h; y += step) {
      for (var x = 0; x < w; x += step) {
        if (d[(y * w + x) * 4 + 3] > 127) pts.push([x, y]);
      }
    }
    GC[key] = pts;
    return pts;
  }

  function size() {
    W = window.innerWidth;
    H = window.innerHeight;
    lastW = W;
    cv.width = Math.round(W * DPR);
    cv.height = Math.round(H * DPR);
    g.setTransform(DPR, 0, 0, DPR, 0, 0);
    mini.width = Math.round(W * DPR);
    mini.height = Math.round(MINI_H * DPR);
    mg.setTransform(DPR, 0, 0, DPR, 0, 0);
    GC = {};
    dirty = true;
  }

  function collect() {
    SECS = [];
    var io = window.IntersectionObserver ? new IntersectionObserver(function (es) {
      es.forEach(function (e) { e.target.__sec.on = e.isIntersecting; });
    }, { rootMargin: '25% 0px 25% 0px' }) : null;
    document.querySelectorAll('[data-sec]').forEach(function (el) {
      var s = {
        el: el,
        kind: el.getAttribute('data-sec'),
        scene: el.getAttribute('data-scene') || '',
        night: +(el.getAttribute('data-night') || 0),
        anchor: el.querySelector('.anchor'),
        ats: [].slice.call(el.querySelectorAll('[data-at]')),
        on: true, p: 0, o: 0, ar: null, last: -1
      };
      el.__sec = s;
      SECS.push(s);
      if (io) io.observe(el);
    });
  }

  /* 읽기는 이 함수에서만 한다. */
  function measure() {
    for (var i = 0; i < SECS.length; i++) {
      var s = SECS[i];
      if (!s.on) continue;
      var r = s.el.getBoundingClientRect();
      if (s.kind === 'flow') s.p = clamp((H - r.top) / (H + r.height), 0, 1);
      else s.p = clamp(-r.top / Math.max(1, r.height - H), 0, 1);
      if (s.anchor) s.ar = s.anchor.getBoundingClientRect();
      s.o = s.kind === 'pin' ? ease(s.p / 0.06) * (1 - ease((s.p - 0.94) / 0.06)) : 0;
    }
  }

  /* 쓰기: 문턱 표시, 창 투명도, 문턱 충격. */
  function marks(s, sc) {
    if (!sc || !sc.marks || RM) return;
    for (var m = 0; m < sc.marks.length; m++) {
      var mk = sc.marks[m];
      if (s.last >= 0 && s.last < mk && s.p >= mk) {
        SHK = 1;
        s.el.classList.add('shock');
        setTimeout((function (el) { return function () { el.classList.remove('shock'); }; })(s.el), 520);
      }
    }
    s.last = s.p;
  }
  function writeDom() {
    for (var i = 0; i < SECS.length; i++) {
      var s = SECS[i];
      if (!s.on) continue;
      for (var j = 0; j < s.ats.length; j++) {
        var e = s.ats[j], on = RM || s.p >= +e.getAttribute('data-at');
        if (e.__on !== on) { e.classList.toggle('on', on); e.__on = on; }
      }
      if (s.anchor) {
        var op = s.kind === 'pin' ? (1 - s.o).toFixed(3) : '1';
        if (s.anchor.__op !== op) { s.anchor.style.opacity = op; s.anchor.__op = op; }
      }
      if (s.kind === 'pin') marks(s, SCN[s.scene]);
    }
    if (DOME) DOME.style.transform = 'rotate(' + ((P * 60 - 30).toFixed(2)) + 'deg)';
  }

  /* 창 클립: 열린 창의 사각형을 합친 경로. 틈이 없으면 캔버스를 숨긴다. */
  var lastClip = '';
  function setClip() {
    var d = '';
    for (var i = 0; i < SECS.length; i++) {
      var s = SECS[i];
      if (!s.on || !s.ar || s.kind === 'trans') continue;
      var a = s.ar, o = s.o, x, y, w, h;
      if (o > 0.0001) {
        x = a.left * (1 - o); y = a.top * (1 - o);
        w = a.width + (W - a.width) * o; h = a.height + (H - a.height) * o;
      } else {
        x = a.left; y = a.top; w = a.width; h = a.height;
      }
      if (w > 0.5 && h > 0.5) d += 'M' + x.toFixed(1) + ' ' + y.toFixed(1) + 'h' + w.toFixed(1) + 'v' + h.toFixed(1) + 'h' + (-w).toFixed(1) + 'z';
    }
    var v = d ? 'path("' + d + '")' : 'inset(100% 0 0 0)';
    if (v !== lastClip) { cv.style.clipPath = v; lastClip = v; }
  }

  /* 초점: 열린 핀이 있으면 그것, 없으면 화면 가운데에 가장 가까운 칸 머리. */
  function pickFocus() {
    pickFocus0();
    var lab = focus && focus.night ? "제" + focus.night + "야 ▾" : "목록 ▾";
    var nmEl = document.getElementById("nightmenu");
    if (nmEl && nmEl.textContent !== lab) nmEl.textContent = lab;
  }

  function pickFocus0() {
    focus = null;
    var best = null, bd = 1e9;
    for (var i = 0; i < SECS.length; i++) {
      var s = SECS[i];
      if (!s.on || s.kind === 'trans' || !s.ar) continue;
      if (s.kind === 'pin') {
        if (s.o > 0.5) { focus = s; return; }
        continue;
      }
      var c = (s.ar.top + s.ar.bottom) / 2, dd = Math.abs(c - H / 2);
      if (s.ar.bottom > 0 && s.ar.top < H && dd < bd) { bd = dd; best = s; }
    }
    focus = best;
  }

  var curP = 0, curId = '', lastKey = '';
  function drawFocus(dt) {
    if (RM) return;
    if (!focus) {
      if (lastKey !== 'none') { g.clearRect(0, 0, W, H); lastKey = 'none'; }
      return;
    }
    var target = focus.p;
    if (focus.el.id !== curId) { curId = focus.el.id; curP = target; }
    curP += (target - curP) * (1 - Math.exp(-dt / 0.08));
    if (Math.abs(target - curP) < 0.0005) curP = target;
    var moving = SHK > 0.01;
    SHK = SHK * Math.exp(-dt / 0.2);
    var key = curId + '|' + curP.toFixed(4) + '|' + (moving ? 1 : 0) + '|' + (dirty ? 1 : 0) + '|' + Math.round(SHK * 100);
    if (key === lastKey) return;
    lastKey = key;
    dirty = false;
    if (focus.kind === 'flow') {
      sky(g, W, H, P * Math.PI * 1.6 + curP * 0.4, shake(), 0);
      return;
    }
    var sc = SCN[focus.scene], S = st(focus.scene);
    if (sc && sc.draw) sc.draw(g, W, H, curP, S, focus.p);
    else sky(g, W, H, curP * 0.4, shake(), 0);
  }

  /* 미니 성도: 열두 밤의 별이 P 문턱에서 찍힌다. */
  var MSTAR = [], rr = mulberry(99);
  for (var k = 0; k < 12; k++) MSTAR.push({ ra: 0.04 + 0.92 * rr(), dec: 0.1 + 0.8 * rr() });
  var lastMini = '';
  function drawMini() {
    var w = W, h = MINI_H, pts = [];
    for (var k2 = 0; k2 < 12; k2++) {
      var on = RM || (MT[k2] !== undefined && P >= MT[k2] - 0.0001);
      if (on) pts.push([8 + (w - 16) * MSTAR[k2].ra, 10 + (h - 26) * MSTAR[k2].dec]);
    }
    var key = pts.length + '|' + Math.round(P * 1000) + '|' + w;
    if (key === lastMini) return;
    lastMini = key;
    mg.fillStyle = '#05070d';
    mg.fillRect(0, 0, w, h);
    mg.strokeStyle = 'rgba(216,210,192,.28)';
    mg.lineWidth = 1;
    for (var t = 0; t <= 24; t++) {
      var x = 8 + (w - 16) * t / 24;
      mg.beginPath(); mg.moveTo(x, h - 4); mg.lineTo(x, h - (t % 6 ? 8 : 14)); mg.stroke();
    }
    mg.setLineDash([2, 6]);
    mg.beginPath(); mg.moveTo(8, h * 0.5); mg.lineTo(w - 8, h * 0.5); mg.stroke();
    mg.setLineDash([]);
    mg.strokeStyle = 'rgba(122,31,26,.9)';
    var cx = 8 + (w - 16) * P;
    mg.beginPath(); mg.moveTo(cx, 2); mg.lineTo(cx, h - 2); mg.stroke();
    mg.strokeStyle = 'rgba(216,210,192,.6)';
    mg.beginPath();
    for (var j = 0; j < pts.length; j++) { if (j) mg.lineTo(pts[j][0], pts[j][1]); else mg.moveTo(pts[j][0], pts[j][1]); }
    mg.stroke();
    mg.fillStyle = '#d8d2c0';
    for (var m = 0; m < pts.length; m++) { mg.beginPath(); mg.arc(pts[m][0], pts[m][1], 2.2, 0, 6.2832); mg.fill(); }
    mini.setAttribute('aria-label', '미니 성도. 관측한 별 ' + pts.length + '/12. 문서 진행도 ' + Math.round(P * 100) + '%.');
    out('mini-n', pts.length + '/12');
  }

  function layoutMarks() {
    var total = Math.max(1, document.documentElement.scrollHeight - H);
    out('len', (document.documentElement.scrollHeight / Math.max(1, H)).toFixed(1) + '배');
    MT = [];
    SECS.forEach(function (s) {
      if (s.kind === 'pin' && s.night) {
        var r = s.el.getBoundingClientRect();
        MT[s.night - 1] = clamp((r.top + window.scrollY + r.height * 0.5 - H * 0.5) / total, 0, 1);
      }
    });
  }

  /* 동작 줄이기: 장면마다 건판 다섯 장(또는 한 장)을 정지 그림으로 찍는다. */
  function buildStrips() {
    document.querySelectorAll('[data-sec] .strips').forEach(function (box) {
      if (box.__built) return;
      box.__built = true;
      var el = box.closest('[data-sec]'), n = el.getAttribute('data-strip') === '1' ? 5 : 1;
      var ps = n === 5 ? [0, 0.25, 0.5, 0.75, 1] : [1];
      var sid = el.getAttribute('data-scene'), sc = SCN[sid];
      ps.forEach(function (pv, idx) {
        var c = document.createElement('canvas');
        c.width = 320; c.height = 400;
        c.setAttribute('role', 'img');
        c.setAttribute('aria-label', (el.getAttribute('data-label') || '정지 건판') + ', 경과 ' + Math.round(pv * 100) + '%');
        box.appendChild(c);
        if (sc && sc.draw) sc.draw(c.getContext('2d'), 320, 400, pv, st(sid), pv);
      });
    });
  }

  /* 입력: 손잡이(range), 단추, 누르고 있기. 스크롤을 막지 않는다. */
  document.addEventListener('input', function (e) {
    var t = e.target, sid = t.getAttribute && t.getAttribute('data-scene');
    if (!sid) return;
    var S = st(sid), key = t.getAttribute('data-key') || 'hand';
    if (key === 'hand') S.hand = (+t.value - (+t.min || 0)) / Math.max(1, (+t.max || 1) - (+t.min || 0));
    else S[key] = +t.value;
    if (key === 'day' || key === 'hour') S.set = true;
    dirty = true;
  });
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-act]');
    if (b) {
      var act = b.getAttribute('data-act'), S = st(b.getAttribute('data-scene') || 'x');
      if (act === 'star') S.sel = +b.getAttribute('data-val');
      if (act === 'blink') { S.blink = 1 - S.blink; S.count++; }
      if (act === 'step') S.step = Math.min(6, S.step + 1);
      if (act === 'reset') S.step = 0;
      dirty = true;
    }
    var a = e.target.closest && e.target.closest('a[href^="#src-"]');
    if (a) {
      var tgt = document.getElementById(a.getAttribute('href').slice(1));
      if (tgt) { tgt.classList.add('flash'); setTimeout(function () { tgt.classList.remove('flash'); }, 1400); }
    }
  });
  function holdOn(e) {
    var b = e.target.closest && e.target.closest('[data-hold]');
    if (b) { st(b.getAttribute('data-hold')).held = true; dirty = true; }
  }
  function holdOff() { for (var k in SS) SS[k].held = false; }
  document.addEventListener('pointerdown', holdOn);
  document.addEventListener('pointerup', holdOff);
  document.addEventListener('pointercancel', holdOff);
  document.addEventListener('keydown', function (e) {
    if ((e.key === ' ' || e.key === 'Enter') && e.target.getAttribute && e.target.getAttribute('data-hold')) {
      st(e.target.getAttribute('data-hold')).held = true;
    }
  });
  document.addEventListener('keyup', holdOff);

  var nm = document.getElementById('nightmenu'), nl = document.getElementById('nightlist');
  if (nm && nl) {
    nm.addEventListener('click', function () {
      var open = nl.hasAttribute('hidden');
      if (open) nl.removeAttribute('hidden'); else nl.setAttribute('hidden', '');
      nm.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { nl.setAttribute('hidden', ''); nm.setAttribute('aria-expanded', 'false'); }
    });
    document.addEventListener('click', function (e) {
      if (!nl.hasAttribute('hidden') && !e.target.closest('#nightbox')) { nl.setAttribute('hidden', ''); nm.setAttribute('aria-expanded', 'false'); }
    });
  }

  function loop(now) {
    var dt = Math.min(0.05, Math.max(0, (now - tl) / 1000));
    tl = now;
    P = window.scrollY / Math.max(1, document.documentElement.scrollHeight - H);
    for (var k in SS) { if (SS[k].held) { SS[k].T = (SS[k].T || 0) + dt; dirty = true; } }
    measure();
    writeDom();
    pickFocus();
    setClip();
    drawFocus(dt);
    drawMini();
    requestAnimationFrame(loop);
  }
  var tl = performance.now();

  function init() {
    SCN = window.SCENES || {};
    size();
    collect();
    if (RM) {
      SECS.forEach(function (s) { s.ats.forEach(function (e) { e.classList.add('on'); }); });
      buildStrips();
    }
    layoutMarks();
    window.addEventListener('resize', function () {
      if (window.innerWidth !== lastW) { size(); layoutMarks(); }
      dirty = true;
    }, { passive: true });
    window.addEventListener('scroll', function () { dirty = true; }, { passive: true });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () {
        GC = {};
        if (RM) {
          document.querySelectorAll('[data-sec] .strips').forEach(function (b) { b.__built = false; b.innerHTML = ''; });
          buildStrips();
        }
        layoutMarks();
        dirty = true;
      });
    }
    requestAnimationFrame(loop);
  }

  window.ENG = {
    sky: sky, ridge: ridge, glyph: glyph, out: out, flag: flag, shake: shake,
    seg: seg, ease: ease, clamp: clamp, mulberry: mulberry, cell: cellNum, state: st,
    RES: RES, SMALL: SMALL
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
