/* ===== engine: 스크롤 · 층 · 카메라 · 다이얼 · 동조 ===== */
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const root = document.documentElement;
const mqRM = matchMedia('(prefers-reduced-motion: reduce)'), mqLand = matchMedia('(orientation: landscape) and (max-height: 499px)');
const E = { W: 0, H: 0, Hs: 0, FH: 0, bandH: 0, cueH: 0, dpr: 1, mobile: false, flow: false, tier: 2, y: 0, yN: 0, yM: 0, yF: 0, yPrev: 0, v: 0, sway: 0, t: 0, last: 0, P: 0,
  knob: 0, knobV: 0, knobOn: false, f: 87.5, fPrev: 87.5, plate: 0, found: new Set(), order: [], hold: {}, ph: 0, shake: { t: 9, px: 0 }, kicks: {}, dirty: true, slow: 0, sound: false, cur: null, capture: null, ready: false, t0: 0 };
const SCN = [], BY = {}, DEF = {}, PIN = [], STN = [];
const ACT = {};
const def = (id, o) => { DEF[id] = o; };
const LAY = [{ n: 'far', k: .5 }, { n: 'mid', k: 1 }, { n: 'near', k: 1.6 }];
const env = { E, kick: k => { const t0 = E.kicks[k]; return t0 == null ? null : E.t - t0; } };
const live = msg => { const el = $('#live'); if (el) { el.textContent = ''; setTimeout(() => { el.textContent = msg; }, 30); } };
const dyn = (k, v) => { if (E.cut) return; /* 다섯 컷의 작은 그림을 그리는 동안에는 페이지가 센 값을 건드리지 않는다 */ v = String(v); for (const el of $$('[data-dyn="' + k + '"]')) if (el.textContent !== v) { const n0 = el.textContent.length; el.textContent = v; if (n0 !== v.length) { const lb = el.closest('.lb'); if (lb) lb._dirty = 1; } } };
const bandOf = f => f < 91.1 ? 0 : f < 99.1 ? 1 : f < 105 ? 2 : 3;

function setup() {
  for (const el of $$('section.sc')) {
    const id = el.id, kind = el.dataset.kind, pin = el.querySelector('.pin');
    const sc = { el, pin, id, kind, pinned: el.dataset.pin === '1', i: SCN.length, top: 0, h: 0, def: DEF[id] || DEF[kind] || {}, act: false, pm: 0, pn: 0, pf: 0, prev: 0, oy: 0, s: 0, st: {}, labs: {}, cue: null,
      freq: el.dataset.f ? +el.dataset.f : null, band: el.dataset.band || null, name: el.dataset.name || '' };
    for (const lb of $$('.lb', el)) sc.labs[lb.dataset.k] = { el: lb, w: 0, h: 0, x: 0, y: 0, o: -1 };
    const cue = $('.cue', el); if (cue) sc.cue = { el: cue, tag: $('.ctag', cue), chars: $$('.cq i', cue).map((s, i) => ({ el: s, ch: s.dataset.c, th: +s.dataset.t, a: /^[\x20-\x7e]$/.test(s.dataset.c), on: null, nz: -1, i })) };
    SCN.push(sc); BY[id] = sc; if (sc.pinned) PIN.push(sc); if (kind === 'st') STN.push(sc);
  }
  SCN.forEach((s, i) => { s.prevSc = SCN[i - 1] || null; s.nextSc = SCN[i + 1] || null; });
  SCN[SCN.length - 1].last = true;
  for (const sc of SCN) if (sc.def.init) sc.def.init(sc);
}
const CV = {};
function measure() {
  const w = root.clientWidth; E.W = w; E.H = $('#svh').offsetHeight || innerHeight; E.FH = Math.max(E.H, $('#stage').offsetHeight || innerHeight);
  E.mobile = w <= 720; E.bandH = $('#band').offsetHeight; E.safeT = parseFloat(getComputedStyle($('#svh')).paddingTop) || 0; /* 화면 위쪽 안전 영역(앱의 윗줄 아래로 그려질 때) */ E.dpr = Math.min(2, devicePixelRatio || 1) * (E.tier === 0 ? .75 : 1);
  // 큐 시트가 높이 한도에서 잘리면 줄 간격을 줄이고, 그래도 넘치면 판정 표찰을 띠 위 꼬리표로 올린다
  if (!E.flow) { const over = el => { const rg = document.createRange(); rg.selectNodeContents(el); return rg.getBoundingClientRect().bottom > el.getBoundingClientRect().bottom - 1; }; for (const s of SCN) if (s.cue) { const el = s.cue.el; el.classList.remove('tight', 'tab'); if (over(el)) { el.classList.add('tight'); if (over(el)) el.classList.add('tab'); } } }
  let ch = 0; if (E.mobile) for (const s of SCN) if (s.cue) ch = Math.max(ch, s.cue.el.offsetHeight); E.cueH = ch;
  E.Hs = Math.max(240, E.H - E.bandH - (E.mobile ? ch : 0));
  if (!E.flow) for (const k of ['far', 'mid', 'near']) { const c = CV[k].canvas; c.width = Math.round(w * E.dpr); c.height = Math.round(E.FH * E.dpr); }
  const dc = CV.dial.canvas; dc.width = Math.round(w * E.dpr); dc.height = Math.round(E.bandH * E.dpr);
  for (const s of SCN) { s.top = s.el.offsetTop; s.h = s.el.offsetHeight; if (s.cue) { s.cue.w = s.cue.el.offsetWidth; s.cue.h = s.cue.el.offsetHeight; } for (const k in s.labs) { const L = s.labs[k]; L.w = L.el.offsetWidth; L.h = L.el.offsetHeight; L.o = -1; } s.lay = null; }
  E.docH = Math.max(1, root.scrollHeight - innerHeight); E.y = E.yN = E.yM = E.yF = E.yPrev = scrollY; MASKS.clear(); E.dirty = true; placeStations(); counts();
}
function tierInit() { const hc = navigator.hardwareConcurrency || 4, small = Math.min(screen.width, screen.height) <= 720; E.tier = hc >= 8 ? 2 : hc >= 4 ? 1 : 0; if (small && E.tier > 1) E.tier = 1; }
const gridDims = big => { const t = E.tier, m = E.mobile; if (big) return m ? (t ? [36, 50] : [28, 40]) : t === 2 ? [80, 50] : t === 1 ? [64, 40] : [48, 30]; return m ? (t ? [30, 40] : [24, 32]) : t === 2 ? [60, 40] : t === 1 ? [48, 32] : [40, 26]; };

/* ---- 진행도 ---- */
function pOf(sc, y) { if (sc.pinned) { const a = sc.top, b = sc.top + sc.h - E.H; return clamp((y - a) / Math.max(1, b - a)); }
  if (sc.last) return clamp((y + E.H - sc.top) / Math.max(1, sc.h)); return clamp((E.H - (sc.top - y)) / (E.H + sc.h)); }
function sm(k, tgt, tau, dt) { const d = tgt - E[k]; if (d === 0) return 0; if (Math.abs(d) / E.H < .0005) { E[k] = tgt; return 1; } E[k] += d * (1 - Math.exp(-dt / tau)); return 1; }
function dialAt(sc, p) { return sc.def.dial ? sc.def.dial(p, sc) : (sc.rest != null ? sc.rest : E.f); }
function dialFreq(y) { let k = 0; for (let i = 0; i < PIN.length; i++) if (y >= PIN[i].top) k = i; const s = PIN[k], a = s.top, b = s.top + s.h - E.H;
  if (y <= b) return dialAt(s, clamp((y - a) / Math.max(1, b - a))); const n = PIN[k + 1]; if (!n) return dialAt(s, 1); return lerp(dialAt(s, 1), dialAt(n, 0), clamp((y - b) / Math.max(1, n.top - b))); }
function curScene(y) { const m = y + E.H * .5; let c = SCN[0]; for (const s of SCN) if (m >= s.top) c = s; return c; }

/* ---- 찾았다 ---- */
function markFound(sc) { if (E.found.has(sc.id)) return; E.found.add(sc.id); E.order.push(sc.id); E.kicks['found'] = E.t; if (!E.flow) { E.shake = { t: 0, px: 6 }; E.animUntil = E.t + .7; } const b = $('#stn-' + sc.id); if (b) b.classList.add('got'); const li = $('#pl-' + sc.id); if (li) li.classList.add('got');
  live(sc.freq + ' ' + sc.name + ': 찾았습니다. 지금까지 ' + E.found.size + '곳.'); counts(); E.dirty = true; }
function counts() { const n = E.found.size, bc = { sig: 0, lang: 0, far: 0 }; for (const id of E.found) bc[BY[id].band]++;
  dyn('found', n); dyn('left', 16 - n); dyn('bsig', bc.sig); dyn('blang', bc.lang); dyn('bfar', bc.far); dyn('order', E.order.map(id => BY[id].freq).join(' → ') || '—'); dyn('c_bands', bc.sig + '/3 · ' + bc.lang + '/6 · ' + bc.far + '/7'); E.bc = bc; }

/* ---- 틱 ---- */
function tick(now) {
  requestAnimationFrame(tick); if (!E.ready) return;
  const dt = Math.min(.05, Math.max(.001, (now - E.last) / 1000)); E.last = now; E.t = (now - E.t0) / 1000;
  if (E.flow) { flowTick(dt); return; }
  const y = E.y, inst = (y - E.yPrev) / dt; E.yPrev = y; E.v += (inst - E.v) * (1 - Math.exp(-dt / .09)); if (inst === 0 && Math.abs(E.v) < 3) E.v = 0;
  let mv = sm('yN', y, .08, dt) | sm('yM', y, .12, dt) | sm('yF', y, .20, dt);
  if (E.knobV !== 0) { E.knobV *= Math.exp(-dt / .12); if (Math.abs(E.knobV) < .002) E.knobV = 0; }
  E.sway += (clamp(E.v / 900, -1, 1) * 6 - E.sway) * (1 - Math.exp(-dt / .1)); if (E.v === 0 && Math.abs(E.sway) < .05) E.sway = 0;
  const anim = mv || E.v !== 0 || E.sway !== 0 || E.knobV !== 0 || E.shake.t < .6 || E.pending || E.animUntil > E.t;
  if (!anim && !E.dirty) return; E.dirty = false; E.shake.t += dt;
  E.ph += dt * (Math.min(50, Math.abs(E.v) / 40) + Math.min(40, Math.abs(E.knobV) * 900));
  const t0 = performance.now(); update(dt); draw();
  if (performance.now() - t0 > 20) { if (++E.slow >= 10 && E.tier > 0) { E.tier--; E.slow = 0; measure(); } } else E.slow = 0;
}
function update(dt) {
  const y = E.y, H = E.H; E.pending = false;
  for (const s of SCN) { const near = (s.top - y) < H * 1.3 && (s.top + s.h - y) > -H * .3, strict = (s.top - y) < H * 1.02 && (s.top + s.h - y) > -H * .02; s.on = strict || (near && (s.act || !E.io)); if (!s.on) continue;
    s.pm = pOf(s, E.yM); s.pn = pOf(s, E.yN); s.pf = pOf(s, E.yF);
    if (s.pinned) { const a = s.top, b = s.top + s.h - H; s.oy = y < a ? a - y : y > b ? b - y : 0; } }
  const cur = curScene(E.yM); if (cur !== E.cur) { if (E.cur) E.cur.el.classList.remove('cur'); cur.el.classList.add('cur'); E.cur = cur; }
  E.knobOn = !(cur.id === 'warm' && cur.pm < .88); $('#knob').setAttribute('aria-disabled', E.knobOn ? 'false' : 'true');
  const fb = dialFreq(E.yM); E.fBase = fb; E.fPrev = E.f; E.f = fb + (E.knobOn ? E.knob : 0); E.P = clamp(y / E.docH);
  const pl = bandOf(fb + 1e-6); if (pl !== E.plate) { E.plate = pl; placeStations(); }
  // 동조와 찾기
  for (const s of STN) { if (!s.on) { E.hold[s.id] = 0; continue; }
    const r = s.def.tune ? s.def.tune(E.f, s.pm, s) : { s: gauss(E.f, s.freq, .25) }; s.s = r.s; s.sRaw = r.raw != null ? r.raw : r.s;
    const ok = (r.ok != null ? r.ok : s.sRaw >= .9) && (cur === s || r.any);
    if (ok && !E.found.has(s.id)) { E.hold[s.id] = (E.hold[s.id] || 0) + dt; E.pending = true; if (E.hold[s.id] >= 2) markFound(s); } else if (!ok) E.hold[s.id] = 0; }
  // 문턱과 장면 갱신
  for (const s of SCN) { if (!s.on) continue; const d = s.def, p = s.pm;
    if (d.th) for (const th of d.th) if (s.prev < th[0] && p >= th[0]) { E.kicks[s.id + th[2]] = E.t; E.shake = { t: 0, px: th[1] }; E.animUntil = E.t + .7; }
    if (d.update) d.update(s, p, dt); s.prev = p; }
  for (const s of SCN) if (s.on) { labels(s); cueUpdate(s); }
}
function setEnv(sc, p, z) { env.W = E.W; env.H = E.Hs; env.FH = E.FH; env.dpr = E.dpr; env.t = E.t; env.v = E.v; env.tier = E.tier; env.mobile = E.mobile; env.p = p; env.z = z; env.px = 1 / z; env.sc = sc; env.st = sc.st; env.s = sc.s; env.found = E.found.has(sc.id); env.ph = E.ph; env.f = E.f; env.knob = E.knob; env.id = sc.id; env.flow = E.flow; return env; }
const camOf = (sc, p) => { const d = sc.def; return typeof d.cam === 'function' ? d.cam(p, env) : camAt(d.cam || CAM1, p, E.W, E.Hs); };
const CAM1 = [[0, 1, .5, .5], [1, 1, .5, .5]];
function box(sc) { let top, bot; if (sc.pinned) { top = sc.oy; bot = sc.oy + E.H; if (sc.oy === 0) bot = E.FH; } else { top = sc.top - E.y; bot = top + sc.h; } return [Math.max(0, top), Math.min(E.FH, bot)]; }
function draw() {
  const W = E.W, sh = E.shake.t < .6 ? E.shake.px * Math.exp(-10 * E.shake.t) * Math.cos(30 * E.shake.t) : 0;
  for (const L of LAY) { const c = CV[L.n]; c.setTransform(E.dpr, 0, 0, E.dpr, 0, 0); c.clearRect(0, 0, W, E.FH); }
  for (const sc of SCN) { if (!sc.on) continue; const d = sc.def, b = box(sc); if (b[1] <= b[0]) continue; const oy = sc.pinned ? sc.oy : 0;
    for (const L of LAY) { const c = CV[L.n], p = L.n === 'far' ? sc.pf : L.n === 'near' ? sc.pn : sc.pm; if (!d[L.n] && L.n !== 'far') continue;
      c.save(); c.beginPath(); c.rect(0, b[0], W, b[1] - b[0]); c.clip(); setEnv(sc, p, 1); env.clipY = b[0]; env.clipH = b[1] - b[0]; env.oy = oy; env.layer = L.n;
      if (L.n === 'far') { const bg = typeof d.bg === 'function' ? d.bg(p, env) : (d.bg || 'glass'); c.fillStyle = bg.charAt(0) === 'r' ? bg : col(bg); c.fillRect(0, b[0], W, b[1] - b[0]); }
      if (d[L.n]) { const cam = camOf(sc, p); env.z = cam.z; env.px = 1 / cam.z; env.cam = cam; const rx = W / 2, ry = E.Hs / 2;
        c.translate(W / 2, oy + E.Hs / 2 + sh + (L.n === 'near' ? 0 : E.sway)); c.scale(cam.z, cam.z); c.translate(-(rx + L.k * (cam.x - rx)), -(ry + L.k * (cam.y - ry))); d[L.n](c, p, env); }
      c.restore(); }
    if (d.hud) { const c = CV.near; c.save(); c.beginPath(); c.rect(0, b[0], W, b[1] - b[0]); c.clip(); setEnv(sc, sc.pm, 1); env.clipY = b[0]; env.clipH = b[1] - b[0]; env.oy = oy; c.translate(0, oy + sh); d.hud(c, sc.pm, env); c.restore(); } }
  for (const sc of SCN) if (sc.on && sc.def.over) { setEnv(sc, sc.pm, 1); sc.def.over(CV.near, sc.pm, env); }
  drawDial();
}
/* ---- 무대 위 수치 라벨 ---- */
function labels(sc) {
  const d = sc.def; if (!d.labels) return; const pinOK = sc.pinned ? true : true; setEnv(sc, sc.pm, 1); const cam = camOf(sc, sc.pm); env.z = cam.z; env.cam = cam;
  const list = d.labels(sc.pm, env) || [], W = E.W, Hs = E.Hs, seen = {}, vis = [], top0 = 6 + (E.safeT || 0);
  const offY = sc.pinned ? 0 : -(sc.top - E.y);
  for (const it of list) { const L = sc.labs[it[0]]; if (!L) continue; seen[it[0]] = 1; if (L.el._dirty) { L.el._dirty = 0; L.w = L.el.offsetWidth; L.h = L.el.offsetHeight; } const o = clamp(it[3] == null ? 1 : it[3]); if (o <= .01) { if (L.o !== 0) { L.el.style.opacity = 0; L.el.style.visibility = 'hidden'; L.o = 0; } continue; }
    let x = it[5] ? it[1] : (it[1] - cam.x) * cam.z + W / 2, yy = it[5] ? it[2] : (it[2] - cam.y) * cam.z + Hs / 2; const an = it[4] || 'l';
    if (!it[5] && (x < -30 || x > W + 30 || yy < -30 || yy > Hs + 30)) { if (L.o !== 0) { L.el.style.opacity = 0; L.el.style.visibility = 'hidden'; L.o = 0; } continue; }
    x = an === 'c' ? x - L.w / 2 : an === 'r' ? x - L.w - 8 : x + 8; yy -= L.h / 2;
    L.tx = clamp(x, 6, Math.max(6, W - L.w - 6)); L.ty = clamp(yy, top0, Math.max(top0, Hs - L.h - 6)); L.to = o; vis.push(L); }
  for (const k in sc.labs) if (!seen[k]) { const L = sc.labs[k]; if (L.o !== 0) { L.el.style.opacity = 0; L.el.style.visibility = 'hidden'; L.o = 0; } }
  // 겹침 풀기: 먼저 아래로 밀고, 바닥과 큐 시트에 걸린 것은 아래에서부터 위로 올린다
  const cueR = !E.mobile && sc.cue && sc.cue.w && sc.pinned && (sc.cue.sl == null || sc.cue.sl > .3) ? { x: W - 16 - sc.cue.w - 6, y: Hs - 14 - sc.cue.h - 6 } : null;
  const hit = (A, B) => B.tx < A.tx + A.w + 4 && B.tx + B.w + 4 > A.tx && B.ty < A.ty + A.h + 3 && B.ty + B.h + 3 > A.ty;
  vis.sort((a, b) => a.ty - b.ty); for (let i = 0; i < vis.length; i++) for (let j = 0; j < i; j++) { const A = vis[j], B = vis[i]; if (hit(A, B)) B.ty = A.ty + A.h + 4; }
  vis.sort((a, b) => a.ty - b.ty); for (let i = vis.length - 1; i >= 0; i--) { const B = vis[i]; let lim = Hs - 4 - B.h; if (cueR && B.tx + B.w > cueR.x) lim = Math.min(lim, cueR.y - B.h - 2); if (B.ty > lim) B.ty = lim; for (let n = 0, mv = true; mv && n < 8; n++) { mv = false; for (let j = i + 1; j < vis.length; j++) { const A = vis[j]; if (hit(A, B)) { B.ty = A.ty - B.h - 4; mv = true; } } } if (B.ty < top0) B.ty = top0; }
  for (const L of vis) { const x = Math.round(L.tx), yy = Math.round(L.ty + offY); if (L.x !== x || L.y !== yy) { L.el.style.transform = 'translate3d(' + x + 'px,' + yy + 'px,0)'; L.x = x; L.y = yy; } const o = Math.round(L.to * 20) / 20; if (L.o !== o) { L.el.style.opacity = o; L.el.style.visibility = 'visible'; L.o = o; } }
}
/* ---- 큐 시트: 한 줄 원고가 s만큼 잡힌다 ---- */
function cueUpdate(sc) {
  const q = sc.cue; if (!q) return; const p = sc.pm; let s = sc.kind === 'st' ? sc.s : 1; if (sc.def.cueS) s = sc.def.cueS(sc, p); if (sc.kind !== 'st') s = 1;
  const slide = sc.pinned ? ((sc.i === 0 ? 1 : ss(.03, .1, p)) - ss(.95, 1, p)) : 1; if (q.sl !== slide) { q.sl = slide; q.el.style.transform = E.mobile ? 'translate3d(0,' + Math.round((1 - slide) * 140) + 'px,0)' : 'translate3d(' + Math.round((1 - slide) * 520) + 'px,0,0)'; q.el.style.visibility = slide < .01 ? 'hidden' : 'visible'; }
  if (slide < .01) return; const ph = E.ph;
  if (q.tag && q.chars.length) { const on = s >= .88 || E.found.has(sc.id); if (q.tagOn !== on) { q.tagOn = on; q.tag.classList.toggle('off', !on); } } // 판정 표찰은 가장 늦게 잡힌다
  for (const c of q.chars) { const on = s > c.th; if (on) { if (c.on !== true) { c.el.textContent = c.ch; c.el.classList.remove('nz'); c.on = true; } } else { const k = Math.floor(ph * (.6 + c.th)) + c.i * 7; if (c.on !== false || c.nz !== k) { c.el.textContent = c.ch === ' ' ? ' ' : c.a ? nza(c.i, ph) : nzc(c.i + 31, ph); if (c.on !== false) c.el.classList.add('nz'); c.on = false; c.nz = k; } } }
}
/* ---- 눈금판 띠(관통 장치) ---- */
function fx(f) { const b = D.BANDS[E.plate], cm = E.mobile || E.bandH < 80, x0 = E.mobile ? 58 : cm ? 80 : 168, x1 = E.W - (cm ? 62 : 132); return x0 + (f - b.lo) / (b.hi - b.lo) * (x1 - x0); }
function placeStations() { for (const s of STN) { const b = $('#stn-' + s.id); if (!b) continue; const on = bandOf(s.freq) === E.plate; b.hidden = !on; if (on) b.style.transform = 'translate3d(' + Math.round(fx(s.freq) - 22) + 'px,0,0)'; } const bn = $('#bandname'); if (bn) bn.firstChild.textContent = D.BANDS[E.plate].name; }
function tubeT() { const n = E.found.size; return 1800 + 1400 * n / 16; }
function drawDial() {
  const c = CV.dial, W = E.W, H = E.bandH, m = E.mobile || H < 80; c.setTransform(E.dpr, 0, 0, E.dpr, 0, 0); c.clearRect(0, 0, W, H);
  c.fillStyle = col('cream'); c.fillRect(0, 0, W, H);
  // 진공관 셋(밴드와 짝): 찾은 만큼 달아오른다. 눈금창 뒤 조명도 같은 색온도를 따른다
  { const ht = E.cur && E.cur.id === 'warm' ? ss(.6, .95, BY.warm ? pOf(BY.warm, E.yM) : 1) : 1; c.fillStyle = rgb(kelvin(tubeT()), (.05 + .09 * E.found.size / 16) * ht); c.fillRect(0, 0, W, H); }
  const warm = BY.warm, wp = warm ? pOf(warm, E.yM) : 1, heat = E.cur && E.cur.id === 'warm' ? ss(.6, .95, wp) : 1, bc = E.bc || { sig: 0, lang: 0, far: 0 }, fr = [bc.sig / 3, bc.lang / 6, bc.far / 7];
  const x0 = fx(D.BANDS[E.plate].lo), x1 = fx(D.BANDS[E.plate].hi);
  for (let i = 0; i < 3; i++) { const Tk = (1800 + 1400 * fr[i]) * heat, k = kelvin(Tk), tx = m ? lerp(x0, x1, (i + .5) / 3) : lerp(x0, x1, (i + .5) / 3), ty = H * .56, r = m ? H * .3 : H * .34;
    if (heat > .02) { c.fillStyle = rgb(k, .16 * heat); if (m) c.fillRect(lerp(x0, x1, i / 3), H * .2, (x1 - x0) / 3, H * .62); else { circ(c, tx, ty, r * 1.9); c.fill(); circ(c, tx, ty, r * 1.25); c.fill(); } }
    if (!m) { c.strokeStyle = col('ink', .32); c.lineWidth = 1.2; rr(c, tx - r * .55, ty - r * .95, r * 1.1, r * 1.9, r * .5); c.stroke(); c.strokeStyle = rgb(k, .35 + .6 * heat); c.lineWidth = 2; c.beginPath(); for (let j = 0; j <= 12; j++) { const yy = ty - r * .5 + j / 12 * r; c.lineTo(tx + (j % 2 ? r * .16 : -r * .16), yy); } c.stroke(); } }
  // 눈금(설명용 숫자는 옅은 연필)
  const b = D.BANDS[E.plate], st = clamp(Math.abs(E.v) / 2500) * .12, base = H * (m ? .3 : .26), groove = BY.warm && E.cur && E.cur.id === 'warm' ? seg(wp, .76, .88) : 1;
  c.strokeStyle = col('ink', .72); c.lineWidth = 1; c.beginPath(); c.moveTo(x0, base); c.lineTo(x1, base);
  for (let f = Math.ceil(b.lo * 10 - 1e-6); f <= Math.round(b.hi * 10); f++) { const x = fx(f / 10), big = f % 10 === 0, mid = f % 5 === 0, hh = (big ? H * .3 : mid ? H * .2 : H * .11) * (1 + st); if (m && !mid) continue; c.moveTo(x, base); c.lineTo(x + E.v * .0008 * hh, base + hh); }
  c.stroke(); c.font = '400 ' + (m ? 10 : 12) + 'px ' + FM; c.textAlign = 'center'; c.textBaseline = 'top'; c.fillStyle = col('ink', .68);
  for (let f = Math.ceil(b.lo); f <= Math.floor(b.hi); f++) { if (m && f % 2) continue; c.fillText(f, fx(f), base + H * .34); }
  // 방송국 홈과 찾은 표시
  let gi = 0; for (const s of STN) { gi++; if (bandOf(s.freq) !== E.plate) continue; if (gi > Math.ceil(groove * 16)) continue; const x = fx(s.freq), got = E.found.has(s.id);
    c.fillStyle = col('ink'); c.beginPath(); c.moveTo(x - 5, base - 1); c.lineTo(x + 5, base - 1); c.lineTo(x, base + 8); c.closePath(); c.fill();
    if (got) { c.strokeStyle = col('ink', .62); c.lineWidth = 1.6; c.beginPath(); c.ellipse(x, base + H * .16, m ? 9 : 13, m ? 7 : 10, -.2, .3, TAU + .5); c.stroke(); } }
  c.fillStyle = col('ink', .68); c.font = '400 ' + (m ? 9 : 11) + 'px ' + FG; c.textAlign = 'right'; c.textBaseline = 'top'; c.fillText('MHz · 설명용', x1, H * (m ? .02 : .04));
  if (E.plate === 3) { c.fillStyle = col('ink', .68); c.font = '400 ' + (m ? 10 : 12) + 'px ' + FG; c.textAlign = 'right'; c.fillText('정파', x1 - 4, base + H * .5); }
  // 붉은 바늘: 관성 기울기와 잔상
  const nx = fx(E.f), tilt = clamp(E.v / 3000, -1, 1) * 6 * PI / 180, gh = Math.min(6, Math.floor(Math.abs(E.v) / 500)), dxf = fx(E.f) - fx(E.fPrev);
  for (let g = gh; g >= 0; g--) { c.save(); c.translate(nx - Math.sign(dxf || E.v) * g * 5, H * .08); c.rotate(-tilt); c.strokeStyle = col('red', g ? .14 : 1); c.lineWidth = g ? 2 : 2.5; ln(c, 0, 0, 0, H * .84); if (!g) { c.fillStyle = col('red'); circ(c, 0, 0, 3.5); c.fill(); } c.restore(); }
  // 2초 유지 고리
  let hold = 0; for (const k in E.hold) hold = Math.max(hold, E.hold[k]); if (hold > 0 && hold < 2) { c.strokeStyle = col('red', .9); c.lineWidth = 2.5; c.beginPath(); c.arc(nx, H * .08, 9, -PI / 2, -PI / 2 + TAU * hold / 2); c.stroke(); }
  const ft = E.kicks.found; if (ft != null && E.t - ft < .6) { c.strokeStyle = col('red', 1 - (E.t - ft) / .6); c.lineWidth = 2; circ(c, nx, H * .08, 9 + (E.t - ft) * 40); c.stroke(); E.animUntil = Math.max(E.animUntil || 0, ft + .65); }
  c.strokeStyle = col('ink'); c.lineWidth = 2; ln(c, 0, 1, W, 1);
}
/* ---- 입력: 노브, 키, 건너가기 ---- */
function nudge(d) { if (!E.knobOn) return; const k = clamp(E.knob + d, -.3, .3); E.knobV = (k - E.knob) || E.knobV; E.knob = k; const kb = $('#knob'); kb.style.setProperty('--r', (k / .3 * 130) + 'deg'); kb.setAttribute('aria-valuenow', k.toFixed(3)); kb.setAttribute('aria-valuetext', (k >= 0 ? '+' : '') + k.toFixed(2) + ' MHz'); E.dirty = true; }
function jump(sc, frac) { if (!sc) return; const y = E.flow ? sc.top : sc.pinned ? sc.top + (sc.h - E.H) * (frac == null ? .04 : frac) : sc.top; scrollTo({ top: Math.round(y) + 1, behavior: 'auto' }); }
function jumpRel(dir) { const list = [BY.warm].concat(STN, [BY.signoff]); const y = E.y + E.H * .5; let k = 0; for (let i = 0; i < list.length; i++) if (y >= list[i].top) k = i; jump(list[clamp(k + dir, 0, list.length - 1)]); }
function inputs() {
  addEventListener('scroll', () => { const y = scrollY; if (Math.abs(y - E.y) > E.H * 2.5) { E.yN = E.yM = E.yF = E.yPrev = y; E.v = 0; } E.y = y; E.dirty = true; }, { passive: true });
  const kb = $('#knob'); let drag = null;
  kb.addEventListener('pointerdown', ev => { if (!E.knobOn) return; drag = { x: ev.clientX, k: E.knob }; kb.setPointerCapture(ev.pointerId); kb.classList.add('on'); });
  kb.addEventListener('pointermove', ev => { if (!drag) return; nudge(drag.k + (ev.clientX - drag.x) * .0022 - E.knob); });
  const end = () => { drag = null; kb.classList.remove('on'); }; kb.addEventListener('pointerup', end); kb.addEventListener('pointercancel', end);
  addEventListener('keydown', ev => { if (ev.defaultPrevented || ev.altKey || ev.ctrlKey || ev.metaKey) return; const tg = ev.target, tn = tg && tg.tagName; if (tn === 'INPUT' || tn === 'TEXTAREA' || tn === 'SELECT') return;
    if (E.capture && E.capture(ev)) { ev.preventDefault(); return; }
    if (ev.key === 'Escape') { closePanels(); return; }
    if (tg && tg.dataset && tg.dataset.keys) return;
    if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') { nudge((ev.key === 'ArrowRight' ? 1 : -1) * (ev.shiftKey ? .005 : .02)); ev.preventDefault(); }
    else if (ev.key === '[' || ev.key === ']') jumpRel(ev.key === ']' ? 1 : -1); });
  for (const b of $$('[data-go]')) b.addEventListener('click', () => { closePanels(); jump(BY[b.dataset.go]); });
  $('#bandname').addEventListener('click', () => { const p = $('#panel'); p.hidden = !p.hidden; $('#bandname').setAttribute('aria-expanded', String(!p.hidden)); if (!p.hidden) p.focus(); });
  addEventListener('pointerdown', ev => { const p = $('#panel'); if (!p.hidden && !p.contains(ev.target) && ev.target.id !== 'bandname' && !$('#bandname').contains(ev.target)) closePanels(); const d = $('#detail'); if (!d.hidden && !d.contains(ev.target) && !ev.target.closest('[data-det]')) d.hidden = true; if (E.release && !ev.target.closest('[data-cap]')) E.release(); });
  document.addEventListener('click', ev => { const a = ev.target.closest('a.kr'); if (a) { const t = $(a.getAttribute('href')); if (t) { ev.preventDefault(); closePanels(); t.scrollIntoView({ block: 'center' }); t.classList.add('hit'); setTimeout(() => t.classList.remove('hit'), 1600); } }
    const dt = ev.target.closest('[data-det]'); if (dt) showDetail(dt.dataset.det, dt); });
  if (window.ResizeObserver) { let lw = root.clientWidth; new ResizeObserver(() => { const w = root.clientWidth; if (w !== lw) { lw = w; measure(); if (E.flow) flowLayout(); } }).observe(root); }
  const mode = () => location.reload(); mqRM.addEventListener && mqRM.addEventListener('change', mode); mqLand.addEventListener && mqLand.addEventListener('change', mode);
  if (window.IntersectionObserver) { E.io = new IntersectionObserver(es => { for (const en of es) { const s = BY[en.target.id]; if (s) { s.act = en.isIntersecting; if (E.flow && s.act) flowSee(s); } } E.dirty = true; }, { rootMargin: '25% 0px 25% 0px' }); for (const s of SCN) E.io.observe(s.el); }
}
function closePanels() { $('#panel').hidden = true; $('#bandname').setAttribute('aria-expanded', 'false'); $('#detail').hidden = true; if (E.release) E.release(); }
function showDetail(key, from) { const d = $('#detail'), src = $('#det-' + key); if (!src) return; $('#detail .dbody').innerHTML = src.innerHTML; d.hidden = false; d.focus(); }

/* ---- 저자극·가로 모드: 핀을 풀고 정지 그림으로 ---- */
const CUTS = { warm: 1, s881: 1, s917: 1, s929: 1, s953: 1, s983: 1, s997: 1, s1011: 1, s1065: 1, signoff: 1 };
function flowInit() { root.classList.add('flow'); for (const sc of SCN) { if (!sc.def.mid && !sc.def.far && !sc.def.near) continue; if (sc.kind === 'nz' || sc.kind === 'lg') continue;
    const f = document.createElement('canvas'), wr = document.createElement('div'); wr.className = 'figwrap'; f.className = 'fig'; f.setAttribute('role', 'img'); f.setAttribute('aria-label', ($('.alt', sc.el) || {}).textContent || sc.name); wr.appendChild(f); const alt = $('.alt', sc.el); sc.pin.insertBefore(wr, alt ? alt.nextSibling : sc.pin.firstChild); sc.fig = f; sc.figwrap = wr;
    if (CUTS[sc.id]) { const w = document.createElement('div'); w.className = 'cuts'; for (const p of [0, .25, .5, .75, 1]) { const fg = document.createElement('figure'), cv = document.createElement('canvas'), cap = document.createElement('figcaption'); cap.textContent = 'p = ' + p; cv.dataset.p = p; fg.appendChild(cv); fg.appendChild(cap); w.appendChild(fg); } sc.pin.appendChild(w); sc.cuts = $$('canvas', w); } } }
function flowLayout() { for (const sc of SCN) { sc.drawn = false; if (sc.act) flowSee(sc); } }
function renderTo(cv, sc, p, cssW, cssH) { const dpr = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(cssW * dpr); cv.height = Math.round(cssH * dpr); const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
  const sW = E.W, sHs = E.Hs, sFH = E.FH, sH = E.H; E.W = cssW; E.Hs = cssH; E.FH = cssH; E.H = cssH; const d = sc.def; sc.s = 1; sc.pm = sc.pn = sc.pf = p;
  setEnv(sc, p, 1); env.clipY = 0; env.clipH = cssH; env.oy = 0; env.dpr = dpr; env.s = 1; const bg = typeof d.bg === 'function' ? d.bg(p, env) : (d.bg || 'glass'); c.fillStyle = bg.charAt(0) === 'r' ? bg : col(bg); c.fillRect(0, 0, cssW, cssH);
  if (d.update) d.update(sc, p, 0);
  for (const L of LAY) { if (!d[L.n]) continue; c.save(); c.beginPath(); c.rect(0, 0, cssW, cssH); c.clip(); setEnv(sc, p, 1); env.dpr = dpr; env.clipY = 0; env.clipH = cssH; env.oy = 0; env.layer = L.n; env.s = 1; const cam = camOf(sc, p); env.z = cam.z; env.px = 1 / cam.z; env.cam = cam; c.translate(cssW / 2, cssH / 2); c.scale(cam.z, cam.z); c.translate(-(cssW / 2 + L.k * (cam.x - cssW / 2)), -(cssH / 2 + L.k * (cam.y - cssH / 2))); d[L.n](c, p, env); c.restore(); }
  if (d.hud) { setEnv(sc, p, 1); env.dpr = dpr; env.clipY = 0; env.clipH = cssH; env.oy = 0; env.s = 1; c.save(); d.hud(c, p, env); c.restore(); }
  let lab = null; if (d.labels) { setEnv(sc, p, 1); env.s = 1; const cam = camOf(sc, p); env.z = cam.z; env.cam = cam; lab = (d.labels(p, env) || []).map(it => [it[0], it[5] ? it[1] : (it[1] - cam.x) * cam.z + cssW / 2, it[5] ? it[2] : (it[2] - cam.y) * cam.z + cssH / 2, it[3] == null ? 1 : it[3], it[4]]);
    if (d.cond) { const mx = {}; for (const pp of [.06, .12, .3, .5, .7, .9, 1]) { setEnv(sc, pp, 1); env.s = 1; const c2 = camOf(sc, pp); env.z = c2.z; env.cam = c2; for (const it of d.labels(pp, env) || []) if (d.cond.indexOf(it[0]) >= 0) mx[it[0]] = Math.max(mx[it[0]] || 0, it[3] == null ? 1 : it[3]); } for (const it of lab) if (it[0] in mx) it[5] = mx[it[0]]; } }
  E.W = sW; E.Hs = sHs; E.FH = sFH; E.H = sH; return lab; }
function flowSee(sc) { if (sc.drawn || !sc.fig) return; sc.drawn = true; const tall = E.W <= 720 && innerHeight > innerWidth, w = sc.fig.clientWidth || Math.min(E.W - 24, 960), h = Math.round(w * (tall ? 1.5 : E.W <= 720 ? 1.05 : .58)); sc.fig.style.height = h + 'px';
  const lab = renderTo(sc.fig, sc, 1, w, h) || []; const on = {}, vis = [];
  const cond = sc.def.cond || []; for (const it of lab) { const L = sc.labs[it[0]]; if (!L) continue; if (cond.indexOf(it[0]) >= 0) L.el.hidden = (it[5] == null ? it[3] : it[5]) <= .05; if (it[3] <= .05 || L.el.classList.contains('t-ment')) continue; L.el.classList.add('onfig'); if (L.el.parentNode !== sc.figwrap) sc.figwrap.appendChild(L.el); L.w = L.el.offsetWidth; L.h = L.el.offsetHeight; const an = it[4] || 'l'; let x = an === 'c' ? it[1] - L.w / 2 : an === 'r' ? it[1] - L.w - 8 : it[1] + 8; L.tx = clamp(x, 4, Math.max(4, w - L.w - 4)); L.ty = clamp(it[2] - L.h / 2, 4, Math.max(4, h - L.h - 4)); vis.push(L); on[it[0]] = 1; }
  const hit = (A, B) => B.tx < A.tx + A.w + 4 && B.tx + B.w + 4 > A.tx && B.ty < A.ty + A.h + 3 && B.ty + B.h + 3 > A.ty;
  vis.sort((a, b) => a.ty - b.ty); for (let i = 0; i < vis.length; i++) for (let j = 0; j < i; j++) { const A = vis[j], B = vis[i]; if (hit(A, B)) B.ty = A.ty + A.h + 4; }
  vis.sort((a, b) => a.ty - b.ty); for (let i = vis.length - 1; i >= 0; i--) { const B = vis[i], lim = h - 4 - B.h; if (B.ty > lim) B.ty = lim; for (let n = 0, mv = true; mv && n < 8; n++) { mv = false; for (let j = i + 1; j < vis.length; j++) { const A = vis[j]; if (hit(A, B)) { B.ty = A.ty - B.h - 4; mv = true; } } } if (B.ty < 4) B.ty = 4; }
  for (const L of vis) L.el.style.transform = 'translate3d(' + Math.round(L.tx) + 'px,' + Math.round(L.ty) + 'px,0)';
  if (sc.cuts) { E.cut = true; for (const cv of sc.cuts) { const cw = cv.clientWidth || 120, ch = Math.round(cw * (tall ? 1.5 : E.W <= 720 ? 1.05 : .58)); renderTo(cv, sc, +cv.dataset.p, cw, ch); cv.style.height = ch + 'px'; } E.cut = false; } }
function flowTick(dt) { // 정지 화면: 그림이 2초 보이면 찾은 것으로 친다
  const y = scrollY, H = innerHeight; E.y = y; E.P = clamp(y / E.docH); let cur = null;
  for (const s of STN) { const r = s.el.getBoundingClientRect(); const vis = Math.min(H, r.bottom) - Math.max(0, r.top), ok = vis > Math.min(r.height, H) * .5; if (ok) cur = cur || s;
    if (ok && !E.found.has(s.id)) { E.hold[s.id] = (E.hold[s.id] || 0) + dt; if (E.hold[s.id] >= 2) { markFound(s); if (BY.signoff) { BY.signoff.drawn = false; if (BY.signoff.act) flowSee(BY.signoff); } if (BY.closing) { BY.closing.drawn = false; if (BY.closing.act) flowSee(BY.closing); } } } else if (!ok) E.hold[s.id] = 0; }
  const f = cur ? cur.freq : (E.order.length ? BY[E.order[E.order.length - 1]].freq : 87.5); if (f !== E.f || E.dirty) { E.fPrev = E.f = f; E.plate = bandOf(f); placeStations(); E.v = 0; drawDial(); E.dirty = false; }
  if (E.flowT == null || E.t - E.flowT > .5) { E.flowT = E.t; drawDial(); }
}
