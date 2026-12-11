// ===== main: 부팅, 단일 rAF 루프, 수치 라벨 배치, 조작, 회랑 바닥, 시공 일정표, 정지 그림, 자체 계수 =====
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const ITEM_IDS = ['i01', 'i02', 'i03', 'i04', 'i05', 'i06', 'i07', 'i08', 'i09', 'i10', 'i11'];
const LEAD_DOT = new Set(['i02', 'i03', 'i04', 'i06', 'i07', 'i08', 'i09', 'i10', 'i11']); // 주 수치가 성적서 값에서 나온 품목
const CUT_IDS = new Set(['i01', 'i03', 'i04', 'i05', 'i06', 'i09', 'i10', 'fin', 't1', 't2', 't3']);
const MORNING = [[0, -4, 70], [1, 12, 55]]; // 준공 검사 뒤 이튿날 아침(목록과 명판)
let CV = null, CTX = null, FLC = null, FCTX = null;
const M = {
  measureReq: true, sizeReq: true, lastW: 0, lastH: 0, slow: 0,
  live: '', aria: '', grab: null, sheet: null, opener: null, pt: null,
  floorKey: '', bandPx: 0, light: null, flowId: null, lastActive: null, dyn: {},
  figs: [], figIO: null, condCache: {}, lbDirty: new Set(),
};

// ----- 조건부 라벨 -----
const COND = {
  i02unpressed: () => !I02.pressed,
  i11dots: () => I11.dots.length > 0,
  crcDone: () => S.crcNow !== null,
};
for (let k = 0; k < 7; k++) COND['weak' + k] = () => I09.shown.has(k);

// ----- 부팅 -----
function boot() {
  S.reduced = isReduced();
  S.unpinned = S.reduced || isLowLandscape();
  document.body.classList.toggle('unpinned', S.unpinned);
  S.tier = S.seedTier = pickTier();
  S.glass = buildGlass(TIERS[S.seedTier].seeds);
  S.crcLoad = crc32(serializeGlass(S.glass)); // 페이지가 열릴 때 계산해 둔 값
  S.crcNow = null; // 지금 값은 검사표에서(또는 '다시 계산'으로) 새로 계산한다
  prepGlass(S.glass); prepStars(4000);
  S.scenes = DATA.scenes.map((d, i) => Object.assign({}, d, { idx: i, el: document.getElementById('s-' + d.id), pT: 0, pl: { n: 0, m: 0, f: 0 }, top: 0, h: 1, _cap: false, _fresh: true }));
  S.byId = {}; for (const sc of S.scenes) S.byId[sc.id] = sc;
  S.pins = S.scenes.filter((s) => s.kind === 'pin');
  for (const sc of S.scenes) initEvents(sc);
  for (const sc of S.scenes) { const m = SCN[sc.id]; if (m && m.init) m.init(sc); }
  CV = $('#cv'); CTX = CV.getContext('2d', { alpha: false });
  FLC = $('#floor canvas'); FCTX = FLC.getContext('2d');
  collectDom(); fillStatic(); bindInput(); observe();
  measureAll();
  if (S.unpinned) setupFigures();
  document.fonts && document.fonts.ready.then(() => { S.fontsReady = true; GLY.clear(); M.measureReq = true; S.dirty = true; for (const f of M.figs) f.done = false; refreshFigures(); });
  setTimeout(() => { if (!S.fontsReady) { S.fontsReady = true; S.dirty = true; } }, 4000);
  requestAnimationFrame(tick);
}

// ----- DOM 수집 -----
function rng(s, d = [0, 1]) { if (!s) return d; const a = s.split(',').map(Number); return [a[0], a[1]]; }
function collectDom() {
  for (const sc of S.scenes) {
    const el = sc.el; if (!el) continue;
    const mob = window.innerWidth <= 720;
    const pick = (sel) => $$(sel, el).map((e) => ({ e, a: e.dataset.a, show: rng(mob && e.dataset.showm ? e.dataset.showm : e.dataset.show), dx: +(e.dataset.dx || 0), dy: +(e.dataset.dy || 0), cond: e.dataset.cond || null, w: 0, h: 0, on: null }));
    sc._lbs = pick('.lb'); sc._hits = pick('.hit'); sc._ctls = pick('.ctl');
    sc._lab = $('.labels', el); sc._stage = $('.stage', el); sc._band = $('.band-wrap', el);
    sc._bandAlt = $$('[data-bandshow]', el).map((e) => ({ e, show: rng(e.dataset.bandshow) }));
    for (const h of sc._hits) h.e.inert = !S.unpinned;
  }
  M.live = ''; M.liveEl = $('#live');
}
// 런타임에만 정해지는 값(바이트 수, 시드 좌표, CRC)을 정적 글자로 채운다
function setDyn(key, txt) { if (M.dyn[key] === txt) return; M.dyn[key] = txt; for (const e of $$('[data-dyn="' + key + '"]')) { e.textContent = txt; markLb(e); } }
function markLb(e) { const lb = e.closest('.lb,.ctl'); if (lb) M.lbDirty.add(lb); }
// 글이 바뀐 라벨만 프레임 앞머리에서 크기를 다시 읽는다
function remeasureLabels() {
  if (!M.lbDirty.size) return;
  for (const sc of S.scenes) for (const L of (sc._lbs || []).concat(sc._ctls || [])) if (M.lbDirty.has(L.e)) { L.w = L.e.offsetWidth; L.h = L.e.offsetHeight; }
  M.lbDirty.clear();
}
function fillStatic() {
  const g = S.glass;
  DATA.main.fin.glyph = group3(g.bytes.length); // 준공 검사의 주 수치: 직렬화 바이트 수(런타임에 센 값)
  setDyn('cells', group3(g.n)); setDyn('bytes', group3(g.bytes.length)); setDyn('rows', group3(Math.ceil(g.bytes.length / 64)));
  setDyn('crcLoad', hex8(S.crcLoad)); setDyn('crcNow', '—');
  const parts = []; for (let i = 0; i < g.n; i++) parts.push((i + 1) + ' (' + g.seeds[2 * i].toFixed(4) + ', ' + g.seeds[2 * i + 1].toFixed(4) + ')');
  setDyn('seeds', parts.join(' · '));
  setDyn('tier', TIERS[S.seedTier].name + ' 단계 · 시드 ' + g.n + '개');
  updateCrcDom();
  selfCount();
}
function updateCrcDom() {
  if (S.crcNow === null) return;
  setDyn('crcNow', hex8(S.crcNow));
  const same = S.crcNow === S.crcLoad;
  setDyn('verdict', same ? DATA.text.deco.fin[0] : '불일치 — 다시 계산이 필요하다');
  setDyn('recount', FIN.recomputed + '번');
}

// ----- 배치 측정 (프레임 앞머리에서만) -----
function measureAll() {
  measure();
  const W = window.innerWidth, H = window.innerHeight, d = S.V.dpr;
  CV.width = Math.round(W * d); CV.height = Math.round(H * d);
  const fh = FLC.parentElement.clientHeight || Math.round(H * S.V.band);
  FLC.width = Math.round(W * d); FLC.height = Math.round(fh * d); M.bandPx = fh;
  M.lastW = W; M.lastH = H;
  document.documentElement.style.setProperty('--band-pin-px', bandPinPx() + 'px');
  for (const sc of S.scenes) { for (const L of (sc._lbs || []).concat(sc._hits || [], sc._ctls || [])) { L.w = L.e.offsetWidth; L.h = L.e.offsetHeight; } if (sc._band) sc._bandTop = sc._band.offsetTop; }
  M.floorKey = ''; M.glintText = null; M.rowY = null; M.listP = -1; M.plateP = -1; S.dirty = true;
  selfCount();
}
function resizeOnly() {
  const W = window.innerWidth, H = window.innerHeight, d = Math.min(2, window.devicePixelRatio || 1);
  S.V.H = H; S.V.min = Math.min(W, H); S.V.dpr = d;
  CV.width = Math.round(W * d); CV.height = Math.round(H * d);
  rebuildKeys(); for (const id in SCN) if (SCN[id].resize) SCN[id].resize(S.V);
  M.lastH = H; S.dirty = true;
}

// ----- 관찰자 -----
function observe() {
  addEventListener('scroll', () => { S.dirty = true; }, { passive: true });
  addEventListener('resize', () => { const W = window.innerWidth, H = window.innerHeight; if (W !== M.lastW) M.measureReq = true; else if (H !== M.lastH) M.sizeReq = true; S.dirty = true; });
  // 문서 높이가 바뀌면(서체 적재, 표 접힘) 장면 위치를 다시 잰다
  let lastBH = 0; const ro = new ResizeObserver(() => { const bh = document.body.offsetHeight; if (bh !== lastBH) { lastBH = bh; M.measureReq = true; S.dirty = true; } });
  ro.observe(document.body);
  const io = new IntersectionObserver((ents) => { for (const en of ents) { const id = en.target.dataset.id; if (en.isIntersecting) S.near.add(id); else S.near.delete(id); } S.dirty = true; }, { rootMargin: '25% 0px 25% 0px' });
  for (const sc of S.scenes) if (sc.el) io.observe(sc.el);
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', () => location.reload());
}

// ----- 한 rAF 루프 -----
function tick(now) {
  requestAnimationFrame(tick);
  const t = now / 1000; let dt = t - S.lastT; S.lastT = t; if (!(dt > 0) || dt > 0.25) dt = 0.016; S.dt = dt; S.t = t;
  if (M.measureReq) { M.measureReq = false; M.sizeReq = false; measureAll(); }
  else if (M.sizeReq) { M.sizeReq = false; resizeOnly(); }
  remeasureLabels();
  const y = window.scrollY; S.scrollY = y;
  const H = S.V.H;
  const raw = (y - S.lastScrollY) / dt; S.lastScrollY = y;
  S.vel = S.reduced ? 0 : S.vel + (raw - S.vel) * (1 - Math.exp(-dt / 0.1));
  if (Math.abs(S.vel) < 3 && raw === 0) S.vel = 0;
  S.P = clamp(y / Math.max(1, S.docH - H), 0, 1);
  if (S.unpinned) { tickStatic(y, H); return; }
  let busy = S.dirty || S.vel !== 0;
  let active = null;
  for (const sc of S.scenes) {
    const isAct = sc.kind === 'pin' && sc.top <= y + 0.5 && sc.top + sc.h >= y + H - 0.5;
    if (isAct) active = sc;
    if (!S.near.has(sc.id) && !isAct) { sc._fresh = true; continue; }
    sc.pT = progressOf(sc, y, H);
    if (sc._fresh) { sc.pl.n = sc.pl.m = sc.pl.f = sc.pT; stepEvents(sc, sc.pT, dt, true); sc._fresh = false; busy = true; }
    if (smoothScene(sc, dt)) busy = true;
    stepEvents(sc, sc.pl.m, dt, false);
    if (eventsBusy(sc)) busy = true;
    if (!sc._cap && sc.pl.m >= 0.999) capturePieces(sc);
  }
  if (active !== M.lastActive) { onActiveChange(M.lastActive, active); M.lastActive = active; busy = true; }
  S.active = active;
  const mod = active && SCN[active.id];
  if (mod && mod.animating && mod.animating()) busy = true;
  if (active && !S.fontsReady) busy = true;
  if (!busy) { docMotion(); return; }
  const t0 = performance.now();
  if (active) renderPin(active, dt); else renderFlow(y, H);
  drawFloorBand();
  docMotion();
  updateLive(active, y, H);
  S.dirty = false;
  const ms = performance.now() - t0;
  if (ms > 20) { if (++M.slow >= 10 && S.tier > 0) { S.tier--; M.slow = 0; setDyn('tier', TIERS[S.tier].name + ' 단계 · 시드 ' + S.glass.n + '개'); } } else M.slow = 0;
}
function eventsBusy(sc) {
  for (const e of sc._ev || []) { const tgt = e.on ? 1 : 0; if (Math.abs(e.y - tgt) > 0.0005 || Math.abs(e.vy) > 0.005) return true; if (S.t - e.kick < 0.65) return true; }
  return false;
}
function renderPin(sc, dt) {
  const V = S.V; const R = makeR(sc, V, sc.pl, false); R.nudge = nudgeOf(sc);
  const mod = SCN[sc.id];
  if (mod && mod.step) mod.step(R, dt);
  CTX.setTransform(1, 0, 0, 1, 0, 0); CTX.globalAlpha = 1; CTX.globalCompositeOperation = 'source-over';
  CTX.fillStyle = PAL.stone; CTX.fillRect(0, 0, CV.width, CV.height);
  if (mod && mod.draw) mod.draw(CTX, R);
  const off = sc.pl.m < 0.5 ? sc.top : sc.top + sc.h - V.H;
  drawSlabs(CTX, R, R.open, off);
  sc._R = R; M.light = R.light;
  // 회랑 바닥 띠: 핀 안에서는 얇게, 가장자리에서 석재 판과 함께 열리고 닫힌다. 한 줄 띠는 바닥 띠 위로 비켜 선다
  const bandShift = R.open * Math.max(0, M.bandPx - bandPinPx());
  $('#floor').style.transform = 'translate3d(0,' + bandShift.toFixed(1) + 'px,0)';
  const lift = Math.max(0, M.bandPx - bandShift - bandPinPx() + 8 * (1 - R.open));
  if (sc._band && Math.abs((sc._lift || 0) - lift) > 0.25) { sc._lift = lift; sc._band.style.transform = lift > 0.25 ? 'translate3d(0,' + (-lift).toFixed(1) + 'px,0)' : ''; }
  placeOverlay(sc, R);
}
function bandPinPx() { return Math.max(44, S.V.mobile ? 44 : S.V.H * 0.05); }
// 흐름 배치: 앞 핀의 p=1 해에서 다음 핀의 p=0 해로 넘어가는 사이
function flowLight(y, H) {
  let prev = null, next = null;
  for (const sc of S.pins) { if (sc.top + sc.h - H <= y + 0.5) prev = sc; else if (!next && sc.top >= y - 0.5) next = sc; }
  let a, b, y0, y1;
  if (prev && next) { a = sunAtKeys(prev.sun, 1); b = sunAtKeys(next.sun, 0); y0 = prev.top + prev.h - H; y1 = next.top; }
  else if (prev) { a = [MORNING[0][1], MORNING[0][2]]; b = [MORNING[1][1], MORNING[1][2]]; y0 = prev.top + prev.h - H; y1 = Math.max(y0 + 1, S.docH - H); }
  else { const n = next || S.pins[0]; a = b = sunAtKeys(n.sun, 0); y0 = 0; y1 = 1; }
  const u = clamp((y - y0) / Math.max(1, y1 - y0), 0, 1);
  const alt = lerp(a[0], b[0], u), az = lerp(a[1], b[1], u);
  let pool = null; const fl = S.scenes.find((s) => s.kind === 'flow' && s.top < y + H && s.top + s.h > y);
  if (fl) pool = fl.top + fl.h / 2;
  // 핀과 핀 사이에서는 검수원이 걷고 빛웅덩이가 바닥을 아래에서 위로 건넌다
  const walk = prev && next ? { u, dir: S.pins.indexOf(next) % 2 ? 1 : -1 } : null;
  return { light: lightState(alt, az, null, 0), pool, flow: fl || null, walk };
}
function renderFlow(y, H) {
  const V = S.V; const f = flowLight(y, H);
  CTX.setTransform(1, 0, 0, 1, 0, 0); CTX.globalAlpha = 1; CTX.globalCompositeOperation = 'source-over';
  CTX.fillStyle = PAL.stone; CTX.fillRect(0, 0, CV.width, CV.height);
  drawFlowComp(CTX, V, f.light, y, f.pool, null, f.walk);
  M.light = f.light; M.flowId = f.flow ? f.flow.id : null;
  $('#floor').style.transform = 'translate3d(0,0,0)';
}
function onActiveChange(prev, next) {
  if (prev) { hideOverlay(prev); closeSheet(); if (M.grab) releaseGrab(); }
  S.dirty = true;
}

// ----- 수치 라벨, 누름 단추, 조작 단추의 자리 -----
function anchorPx(sc, name, R) {
  if (!name) return null;
  const mod = SCN[sc.id];
  let a = mod && mod.anchor ? mod.anchor(name, R.V) : null;
  if (!a && mod && mod.hitAnchor) a = mod.hitAnchor(name);
  if (!a) return null;
  if (a.screen) return R._main ? [R._main[0], R._main[1] - 8, 'above'] : null;
  if (a.px) return a.px;
  return w2s(R, a.layer || 'm', a.x, a.y);
}
function visibleOn(L, p, R) { if (R && R.open < 0.6) return false; if (p < L.show[0] || p > L.show[1]) return false; if (L.cond && COND[L.cond] && !COND[L.cond]()) return false; return true; }
function setOn(L, on) { if (L.on === on) return; L.on = on; L.e.classList.toggle('on', on); if (L.e.classList.contains('hit')) L.e.inert = !on; if (!on) L.e.style.transform = 'translate3d(-9999px,0,0)'; }
function hideOverlay(sc) { for (const L of (sc._lbs || []).concat(sc._hits || [], sc._ctls || [])) setOn(L, false); }
const RING8 = [[0, 1], [0, -1], [-1, 0], [1, 0], [-1, 1], [1, 1], [-1, -1], [1, -1]];
function placeOverlay(sc, R) {
  const V = R.V, p = R.p; const placed = [];
  const top = 8;
  const nud = R.nudge || 0;
  if (sc._lab) sc._lab.style.transform = nud ? 'translate3d(0,' + nud.toFixed(2) + 'px,0)' : '';
  let alt = false; for (const L of sc._bandAlt || []) { const on = p >= L.show[0] && p <= L.show[1]; if (L.on !== on) { L.on = on; L.e.classList.toggle('vh', !on); alt = true; } }
  if (alt && sc._band) sc._bandTop = sc._band.offsetTop; // 띠 높이가 바뀌면 바닥 기준선도 다시
  const bottom = (sc._bandTop || V.H * 0.8) - (sc._lift || 0) - 6;
  // 누름 단추: 대상 위에 그대로 (겹침 계산의 장애물)
  for (const L of sc._hits) {
    const on = visibleOn(L, p, R); const q = on ? anchorPx(sc, L.a, R) : null;
    if (!q || q[0] < -20 || q[0] > V.W + 20 || q[1] < -20 || q[1] > bottom) { setOn(L, false); continue; }
    const w = Math.max(44, L.w), h = Math.max(44, L.h); const x = clamp(q[0] - w / 2, 2, V.W - w - 2), yy = clamp(q[1] - h / 2, top, bottom - h);
    setOn(L, true); L.e.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + yy.toFixed(1) + 'px,0)'; placed.push([x, yy, w, h]);
  }
  const items = [];
  for (const L of sc._ctls.concat(sc._lbs)) {
    const on = visibleOn(L, p, R); let q = on ? anchorPx(sc, L.a, R) : null;
    const isCtl = L.e.classList.contains('ctl');
    // 조작 단추는 대상이 화면 밖이어도 늘 닿을 수 있게 왼쪽 아래 자리에 둔다
    if (on && isCtl && (!q || q[0] < 0 || q[0] > V.W || q[1] < 0 || q[1] > bottom)) q = [12, bottom - 60 - 52 * sc._ctls.indexOf(L)];
    if (!q || q[0] < -40 || q[0] > V.W + 40 || q[1] < -40 || q[1] > V.H + 40) { setOn(L, false); continue; }
    items.push({ L, x: q[0] + L.dx, y: q[1] + L.dy - (q[2] === 'above' ? (L.h || 30) : 0), ctl: L.e.classList.contains('ctl') });
  }
  const rank = (it) => (it.ctl ? 0 : it.L.a === 'main' ? 1 : 2);
  items.sort((a, b) => rank(a) - rank(b) || a.y - b.y);
  // 거대한 주 수치의 글자 면도 장애물로 둔다
  if (R._main) placed.push([R._main[0], R._main[1], R._main[2] - R._main[0], R._main[3] - R._main[1]]);
  for (const it of items) {
    const L = it.L; const w = L.w || 120, h = L.h || 30;
    let x = clamp(it.x, 4, Math.max(4, V.W - w - 4)), yy = clamp(it.y, top, Math.max(top, bottom - h));
    let clear = false;
    for (let k = 0; k < 24; k++) {
      let hit = null; for (const r of placed) if (x < r[0] + r[2] + 3 && x + w + 3 > r[0] && yy < r[1] + r[3] + 3 && yy + h + 3 > r[1]) { hit = r; break; }
      if (!hit) { clear = true; break; }
      const down = hit[1] + hit[3] + 4; if (down + h <= bottom) yy = down; else { const up = hit[1] - h - 4; if (up >= top) yy = up; else { x = hit[0] + hit[2] + 6 + w <= V.W ? hit[0] + hit[2] + 6 : Math.max(4, hit[0] - w - 6); } }
    }
    if (!clear) { // 위아래로만 밀다 막히면 처음 자리 둘레를 가까운 데부터 찾아본다
      const bx = clamp(it.x, 4, Math.max(4, V.W - w - 4)), by = clamp(it.y, top, Math.max(top, bottom - h));
      search: for (let k = 1; k <= 12; k++) for (const [ux, uy] of RING8) {
        const X = clamp(bx + ux * k * 26, 4, Math.max(4, V.W - w - 4)), Y = clamp(by + uy * k * 18, top, Math.max(top, bottom - h));
        let ok = true; for (const r of placed) if (X < r[0] + r[2] + 3 && X + w + 3 > r[0] && Y < r[1] + r[3] + 3 && Y + h + 3 > r[1]) { ok = false; break; }
        if (ok) { x = X; yy = Y; clear = true; break search; }
      }
    }
    if (!clear && !it.ctl && L.a !== 'main') { setOn(L, false); continue; }
    setOn(L, true); L.e.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + yy.toFixed(1) + 'px,0)'; placed.push([x, yy, w, h]);
  }
  updateDynLabels(sc, R);
}
// 스크롤과 독자 조작으로 값이 바뀌는 라벨
function updateDynLabels(sc, R) {
  const id = sc.id;
  if (id === 'i03') { setDyn('needle', SCN.i03.valueText()); setAria('i03', Math.round(I03.needle * 100), SCN.i03.valueText()); }
  if (id === 'i05') { const r = I05.rows[I05.r]; if (M.dyn.i05row !== I05.r) { M.dyn.i05row = I05.r; fillRuler(r); } setAria('i05', I05.r + 1, r.k + ' ' + r.no + ' ' + r.name); }
  if (id === 'i06') { const w = I06.word >= 0 ? DATA.text.floorWords[I06.word] : '빛 밖'; setDyn('floorword', w); setAria('i06', Math.round(I06.X * 100), '바닥 ' + w); }
  if (id === 'i08') { const c = i08Counts(R.p); setDyn('passing', group3(c.passing)); setDyn('exited', group3(c.exited)); setAria('i08', Math.round(I08.push), group3(Math.round(I08.push)) + '줄 밀어 넣음'); }
  if (id === 'i09') { setDyn('cracked', String(crackedCount())); setDyn('weakshown', String(I09.shown.size)); }
  if (id === 'i11') setDyn('dots', String(I11.dots.length));
  if (id === 'fin') { setDyn('pieces', String(S.pieces.filter((x) => x.polys.length).length)); updateCrcDom(); }
}
function setAria(id, now, txt) {
  const e = $('[data-ctlid="' + id + '"]'); if (!e) return;
  if (e.getAttribute('aria-valuenow') !== String(now)) e.setAttribute('aria-valuenow', String(now));
  if (e.getAttribute('aria-valuetext') !== txt) e.setAttribute('aria-valuetext', txt);
}
function fillRuler(r) {
  const box = $('[data-dyn="i05row"]'); if (!box) return;
  const tagS = (nos) => nos.length ? '<span class="tag t-src"><span class="seal" aria-hidden="true"></span><b>「성적서 첨부」</b>' + nos.map((n) => '<a href="#src-' + n + '">' + n + '</a>').join('·') + '</span>' : '<span class="tag t-none"><span class="ring" aria-hidden="true"></span>「성적서 없음」</span>';
  let h = '<b>' + esc(r.k) + ' ' + r.no + ' · ' + esc(r.name) + '</b>';
  h += '<span class="f">봉인본: ' + esc(r.mem) + ' <span class="tag t-mem">「시공자 기억」</span></span>';
  h += '<span class="f">성적서: ' + esc(r.src) + ' ' + tagS(r.srcNo) + '</span>';
  if (r.status === 'unknown') h += '<span class="f">' + esc(DATA.text.deco.i05[1]) + '</span>';
  else if (r.status === 'empty') h += '<span class="f">둘 다 비어 있음 · 따른 쪽 없음</span>';
  else h += '<span class="f">따른 쪽: 성적서 · ' + esc(r.reason || '') + '</span>';
  if (r.cmp) {
    if (r.cmp.type === 'days') h += '<span class="f">' + esc(r.cmp.label) + ': 성적서 − 기억 = <span class="num">' + fmt(daysDiff(r.cmp.mem, r.cmp.src)) + '</span>일 (기억 ' + esc(r.cmp.mem) + ', 성적서 ' + esc(r.cmp.src) + ')</span>';
    else h += '<span class="f">' + esc(r.cmp.label) + ': 성적서 ÷ 기억 = <span class="num">' + fmtTrim(r.cmp.src / r.cmp.mem, 2) + '</span>배 (기억 ' + fmtTrim(r.cmp.mem, 2) + ', 성적서 ' + fmtTrim(r.cmp.src, 2) + ')</span>';
  }
  box.innerHTML = h; markLb(box);
}
function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

// ----- 바닥 조각: 품목의 p가 처음 1에 닿을 때 한 번만 회랑 바닥으로 -----
function capturePieces(sc) {
  sc._cap = true;
  if (!ITEM_IDS.includes(sc.id)) return;
  const s = sunAtKeys(sc.sun, 1); const L = lightState(s[0], s[1], sc, 1).L;
  const n = S.acts[sc.id] || 0;
  const pc = { id: sc.id, polys: [], alpha: 0.06 + 0.014 * Math.min(10, n), slot: S.pieces.length, lead: LEAD_DOT.has(sc.id) };
  if (L[1] > 0.004 && L[2] > 0.01) {
    for (const c of S.glass.cells) {
      const pts = [];
      for (let i = 0; i < c.v.length; i += 2) { floorHit(L, c.v[i], c.v[i + 1], _a); pts.push(_a[0], _a[1]); }
      const cl = clipHalf(pts, 0, 1, 6); if (cl.length < 6) continue;
      pc.polys.push({ ci: c.color, pts: Float32Array.from(cl) });
    }
  }
  S.pieces.push(pc); M.floorKey = '';
}
// ----- 회랑 바닥 띠 -----
function drawFloorBand() {
  const V = S.V, d = V.dpr, W = V.W, h = M.bandPx; const L = M.light || lightState(-10, 0, null, 0);
  const key = S.P.toFixed(4) + '|' + S.pieces.length + '|' + L.cct.toFixed(0) + '|' + W + '|' + h;
  if (key === M.floorKey) return; M.floorKey = key;
  const c = FCTX; c.setTransform(d, 0, 0, d, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  const b = 0.5 + 0.55 * L.bright;
  c.fillStyle = rgbStr(mixLin(STONE_LIN, mulLin(STONE_LIN, L.tint), 0.5), b * 0.95); c.fillRect(0, 0, W, h);
  c.fillStyle = 'rgba(14,13,16,0.55)'; const rowH = V.mobile ? 22 : 34;
  for (let yy = rowH; yy < h; yy += rowH) c.fillRect(0, yy, W, 1.5);
  for (let r = 0; r * rowH < h; r++) { let x = -h01(r, 3) * 90, k = 0; while (x < W && k < 80) { c.fillRect(x, r * rowH, 1.5, rowH); x += 80 + h01(r * 31 + k, 7) * 110; k++; } }
  c.fillStyle = 'rgba(230,224,212,0.16)'; c.fillRect(0, 0, W, 1);
  // 옮겨 온 빛 조각 (겹친 곳은 밝아진다)
  const sx = (X) => W / 2 + (X * W) / 7, sy = (Z) => 4 + (Z / 6) * (h - 8);
  c.globalCompositeOperation = 'lighter';
  for (const pc of S.pieces) {
    for (const q of pc.polys) {
      c.fillStyle = rgbStr(GLASS_LIN[q.ci], 1.25, pc.alpha); c.beginPath();
      for (let i = 0; i < q.pts.length; i += 2) { const X = sx(q.pts[i]), Y = sy(q.pts[i + 1]); if (!i) c.moveTo(X, Y); else c.lineTo(X, Y); }
      c.closePath(); c.fill();
    }
  }
  c.globalCompositeOperation = 'source-over';
  for (const pc of S.pieces) {
    if (!pc.lead || !pc.polys.length) continue;
    let mx = -1e9, my = 1e9; for (const q of pc.polys) for (let i = 0; i < q.pts.length; i += 2) { if (q.pts[i] > mx) mx = q.pts[i]; if (q.pts[i + 1] < my) my = q.pts[i + 1]; }
    c.fillStyle = '#55525a'; c.beginPath(); c.arc(clamp(sx(mx), 6, W - 6), clamp(sy(my), 5, h - 5), 3.2, 0, TAU); c.fill(); c.strokeStyle = '#8c8890'; c.lineWidth = 1; c.stroke();
  }
  // 멀리온 그림자: P=0 서쪽(오른쪽) 끝, P=1 동쪽(왼쪽) 끝
  const mx = (1 - S.P) * W; const g = c.createLinearGradient(mx - 26, 0, mx + 26, 0);
  g.addColorStop(0, 'rgba(14,13,16,0)'); g.addColorStop(0.35, 'rgba(14,13,16,0.85)'); g.addColorStop(0.65, 'rgba(14,13,16,0.85)'); g.addColorStop(1, 'rgba(14,13,16,0)');
  c.fillStyle = g; c.fillRect(mx - 26, 0, 52, h);
  const btn = $('#floor .mullion'); btn.style.transform = 'translate3d(' + clamp(mx, 22, W - 22).toFixed(1) + 'px,0,0)';
}

// ----- 흐름 문서의 모션: 목록의 아침 빛띠와 클립, 명판의 반사광 -----
function docMotion() {
  const y = S.scrollY, H = S.V.H;
  const ls = S.byId.list; if (ls && ls.el) {
    const p = progressOf(ls, y, H); if (M.listP !== p) {
      M.listP = p; const doc = M.listDoc || (M.listDoc = $('#list-doc')); const band = M.lightBand || (M.lightBand = $('.lightband', doc));
      if (!M.rows) { M.rows = $$('tr[data-clip]', doc); M.intakeY = 0; }
      if (!M.rowY || M.measuredFor !== M.lastW) { M.rowY = M.rows.map((r) => r.offsetTop + (r.offsetParent && r.offsetParent !== doc ? r.offsetParent.offsetTop : 0)); const it = $('#intake', doc); M.intakeY = it ? it.offsetTop : doc.offsetHeight; M.measuredFor = M.lastW; }
      const by = p * M.intakeY; band.style.transform = 'translate3d(0,' + by.toFixed(1) + 'px,0)';
      for (let i = 0; i < M.rows.length; i++) { const on = M.rowY[i] <= by; if (M.rows[i]._on !== on) { M.rows[i]._on = on; M.rows[i].classList.toggle('clipped', on); } }
    }
  }
  const pl = S.byId.plate; if (pl && pl.el) { const p = progressOf(pl, y, H); if (M.plateP !== p) { M.plateP = p; drawGlint(p); } }
}
function drawGlint(p) {
  const cv = M.glintCv || (M.glintCv = $('.plate canvas')); if (!cv) return;
  const plate = cv.parentElement; const w = plate.clientWidth, h = plate.clientHeight; const d = S.V.dpr;
  if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); M.glintText = null; }
  if (!M.glintText) { const pr = plate.getBoundingClientRect(); M.glintText = $$('[data-engrave]', plate).map((e) => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return { t: e.textContent, x: r.left - pr.left, y: r.top - pr.top + r.height * 0.78, font: cs.fontSize + ' ' + cs.fontFamily }; }); }
  const c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h);
  const gx = lerp(-0.25 * w, 1.25 * w, p); const g = c.createLinearGradient(gx - 70, 0, gx + 70, 0);
  g.addColorStop(0, 'rgba(230,224,212,0)'); g.addColorStop(0.5, 'rgba(240,236,226,0.95)'); g.addColorStop(1, 'rgba(230,224,212,0)');
  c.strokeStyle = g; c.lineWidth = 0.8; c.textBaseline = 'alphabetic';
  for (const t of M.glintText) { c.font = t.font; c.strokeText(t.t, t.x, t.y); }
}

// ----- 대체 텍스트와 실황 글 -----
function stateText(sc, p) {
  if (sc.stages) { for (const s of sc.stages) if (p >= s[0] && p <= s[1]) return s[2]; }
  if (sc.five) return sc.five[Math.round(p * 4)];
  if (sc.three) return sc.three[Math.round(p * 2)];
  return '';
}
function updateLive(active, y, H) {
  let txt = '';
  if (active) { const t = stateText(active, active.pl.m); txt = (active.no ? active.no + ' ' : '') + active.hour + ' 「' + active.name + '」 — ' + t + floorLine(active); }
  else { const fl = M.flowId ? S.byId[M.flowId] : null; txt = fl ? '흐름 구간 — ' + stateText(fl, progressOf(fl, y, H)) : '회랑 — 빛웅덩이 없이 포석이 지나간다'; }
  if (txt !== M.aria) { M.aria = txt; CV.setAttribute('aria-label', txt); }
  const key = active ? active.id + ':' + Math.round(active.pl.m * 4) : 'flow:' + M.flowId;
  if (key !== M.live) { M.live = key; M.liveEl.textContent = txt; }
}
function floorLine(sc) {
  const L = sc._R ? sc._R.light : null; if (!L) return '';
  if (L.direct > 0.05) return ' 바닥에는 셀 색 웅덩이가 떨어진다.';
  if (sc.id === 'i10' && S.candle) return ' 촛불 빛이 창 바깥 마당에 뒤집힌 웅덩이로 떨어진다.';
  return ' 바닥에 떨어지는 빛이 없다.';
}

// ----- 입력: 포인터 이벤트 한 경로 -----
function bindInput() {
  document.addEventListener('pointerdown', onDown);
  document.addEventListener('pointermove', onMove, { passive: true });
  document.addEventListener('pointerup', onUp);
  document.addEventListener('pointercancel', () => { M.pt = null; });
  document.addEventListener('keydown', onKey);
  document.addEventListener('click', onClick);
  $('#floor .mullion').addEventListener('click', () => { const d = $('#sched'); if (d.showModal) d.showModal(); else d.setAttribute('open', ''); });
  $('#sched').addEventListener('click', (e) => { const d = e.currentTarget; if (e.target === d) d.close(); if (e.target.closest('a')) d.close(); });
}
function ctlScene(e) { const s = e.closest('.scene'); return s ? S.byId[s.dataset.id] : null; }
function curR(sc) { return sc && sc._R ? sc._R : null; }
function onDown(e) {
  const t = e.target;
  if (M.sheet && !t.closest('.sheet') && !t.closest('.hit')) { closeSheet(); return; }
  if (t.closest('.sheet') || t.closest('dialog')) return;
  const slide = t.closest('[data-slide]'), grab = t.closest('[data-grab]');
  if (M.grab && grab !== M.grab.e && !t.closest('a,button')) { releaseGrab(); M.pt = null; return; }
  if (slide) { slide.setPointerCapture(e.pointerId); M.pt = { mode: 'slide', id: e.pointerId, e: slide, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, moved: false }; return; }
  if (grab) { if (M.grab) { grab.setPointerCapture(e.pointerId); M.pt = { mode: 'drag', id: e.pointerId, e: grab, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, moved: false }; } else M.pt = { mode: 'grabtap', id: e.pointerId, e: grab, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, moved: false }; return; }
  if (t.closest('a,button,input,[role=slider]')) return;
  const fig = t.closest('.fig canvas');
  if (fig || (S.active && t.closest('.scene'))) M.pt = { mode: 'tap', id: e.pointerId, fig, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, moved: false };
}
function onMove(e) {
  const pt = M.pt; const sc = S.active;
  if (pt && pt.id === e.pointerId) {
    const dx = e.clientX - pt.x, dy = e.clientY - pt.y; pt.x = e.clientX; pt.y = e.clientY;
    if (Math.hypot(e.clientX - pt.x0, e.clientY - pt.y0) > 8) pt.moved = true;
    if (pt.mode === 'slide') { const s = ctlScene(pt.e); const R = curR(s); const id = pt.e.dataset.slide; if (R && SCN[id].dragTo) { SCN[id].dragTo(R, e.clientX, e.clientY, dx); act(id); } else if (id === 'i03') SCN.i03.slide(dx / 300); else if (id === 'i08') SCN.i08.move(-dx / 4); refreshFigures(id); S.dirty = true; return; }
    if (pt.mode === 'drag') { const s = ctlScene(pt.e); const R = curR(s); const id = pt.e.dataset.grab; if (R) SCN[id].dragTo(R, e.clientX, e.clientY); S.dirty = true; return; }
  }
  if (sc && sc.id === 'i07' && e.pointerType !== 'touch' && sc._R) { SCN.i07.pointer(sc._R, e.clientX, e.clientY, e.movementX || 0, e.movementY || 0, false); }
}
function onUp(e) {
  const pt = M.pt; if (!pt || pt.id !== e.pointerId) return; M.pt = null;
  if (pt.e && pt.e.hasPointerCapture && pt.e.hasPointerCapture(e.pointerId)) pt.e.releasePointerCapture(e.pointerId);
  if (pt.mode === 'grabtap' && !pt.moved) { setGrab(pt.e); return; }
  if (pt.mode === 'tap' && !pt.moved) canvasTap(e.clientX, e.clientY, pt.fig);
}
function canvasTap(sx, sy, fig) {
  if (fig) { const F2 = M.figs.find((f) => f.cv === fig); if (!F2 || !F2.R) return; const r = fig.getBoundingClientRect(); const k = F2.R.V.W / r.width; const x = (sx - r.left) * k, y = (sy - r.top) * k; const w = s2w(F2.R, 'm', x, y); const mod = SCN[F2.sc.id]; if (mod && mod.canvasDown && mod.canvasDown(F2.R, w[0], w[1], x, y)) { finishGrowth(); refreshFigures(F2.sc.id); } return; }
  const sc = S.active; if (!sc || !sc._R) return; const R = sc._R; const mod = SCN[sc.id]; if (!mod) return;
  const w = s2w(R, 'm', sx, sy);
  if (mod.canvasDown) mod.canvasDown(R, w[0], w[1], sx, sy);
  if (sc.id === 'i07') mod.pointer(R, sx, sy, 0, 0, true);
  S.dirty = true;
}
function finishGrowth() { for (const v of I09.cracks.values()) v.n = v.segs.length; }
function onClick(e) {
  const t = e.target;
  const hit = t.closest('.hit'); if (hit) { const sc = ctlScene(hit); const mod = SCN[sc.id]; const R = curR(sc) || figR(sc); const sid = mod.onHit ? mod.onHit(hit.dataset.hit, R) : null; if (S.reduced) finishGrowth(); if (sid) openSheet(sid, hit); refreshFigures(sc.id); S.dirty = true; return; }
  const x = t.closest('.sheet .x'); if (x) { closeSheet(); return; }
  const c = t.closest('[data-candle]'); if (c) { const on = SCN.i10.toggle(); syncCandle(on); if (S.reduced) S.candleT = -10; refreshFigures('i10'); return; }
  const a = t.closest('[data-act]');
  if (a) {
    const k = a.dataset.act;
    if (k === 'i02key') { SCN.i02.key(); refreshFigures('i02'); }
    if (k === 'recrc') { recomputeCrc(); FIN.checked = true; updateCrcDom(); act('fin'); refreshFigures('fin'); }
    S.dirty = true;
  }
}
function figR(sc) { const f = M.figs.find((x) => x.sc === sc && x.p === 1); return f && f.R ? f.R : makeR(sc, S.V, { n: 1, m: 1, f: 1 }, true); }
function onKey(e) {
  if (e.key === 'Escape') { if (M.sheet) closeSheet(); if (M.grab) releaseGrab(); return; }
  const t = e.target; if (!(t instanceof Element)) return;
  const slide = t.closest('[data-slide]');
  if (slide) {
    const id = slide.dataset.slide; const step = e.shiftKey ? 5 : 1;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); const s = e.key === 'ArrowLeft' ? -1 : 1; if (id === 'i03') SCN.i03.slide(0.02 * s * step); else if (id === 'i08') SCN.i08.move(s * 4 * step); refreshFigures(id); S.dirty = true; }
    return;
  }
  const grab = t.closest('[data-grab]');
  if (grab) {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (M.grab) releaseGrab(); else setGrab(grab); return; }
    if (!M.grab) return; // 잡기 전에는 방향키가 문서를 스크롤한다
    const id = grab.dataset.grab; const k = e.key;
    if (id === 'i05' && (k === 'ArrowUp' || k === 'ArrowDown')) { e.preventDefault(); SCN.i05.move(k === 'ArrowUp' ? -1 : 1); }
    if (id === 'i06' && k.startsWith('Arrow')) { e.preventDefault(); SCN.i06.move(k === 'ArrowLeft' ? -1 : k === 'ArrowRight' ? 1 : 0, k === 'ArrowUp' ? -1 : k === 'ArrowDown' ? 1 : 0); }
    refreshFigures(id); S.dirty = true;
  }
}
function setGrab(el) {
  const id = el.dataset.grab; M.grab = { e: el, id }; SCN[id].grab(true); el.classList.add('grabbed'); el.style.touchAction = 'none';
  el.setAttribute('aria-label', el.dataset.label + ' (잡힘: 끌거나 방향키, Esc로 놓기)'); S.dirty = true;
}
function releaseGrab() {
  const g = M.grab; if (!g) return; M.grab = null; SCN[g.id].grab(false); g.e.classList.remove('grabbed'); g.e.style.touchAction = '';
  g.e.setAttribute('aria-label', g.e.dataset.label + ' (누르거나 Enter로 잡기)'); S.dirty = true;
}
function openSheet(id, opener) {
  closeSheet(); const sh = document.getElementById(id); if (!sh) return;
  sh.hidden = false; M.sheet = sh; M.opener = opener; const x = $('.x', sh); if (x) x.focus({ preventScroll: true });
}
function closeSheet() { const sh = M.sheet; if (!sh) return; sh.hidden = true; M.sheet = null; if (M.opener && document.contains(M.opener)) M.opener.focus({ preventScroll: true }); M.opener = null; }

// ----- 동작 줄이기와 낮은 가로 화면: 정지 그림과 다섯 컷 -----
function setupFigures() {
  for (const sc of S.pins) {
    const st = sc._stage; if (!st) continue;
    const fig = document.createElement('figure'); fig.className = 'fig';
    const cv = document.createElement('canvas'); cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', (sc.no ? sc.no + ' ' : '') + sc.name + ' — p=1 완성 상태: ' + stateText(sc, 1));
    const cap = document.createElement('figcaption'); cap.textContent = 'p=1 완성 상태';
    fig.appendChild(cv); fig.appendChild(cap);
    M.figs.push({ sc, cv, p: 1, done: false, main: true });
    if (CUT_IDS.has(sc.id)) {
      const cuts = document.createElement('div'); cuts.className = 'cuts';
      for (const p of [0, 0.25, 0.5, 0.75, 1]) {
        const f2 = document.createElement('figure'); const c2 = document.createElement('canvas'); c2.setAttribute('role', 'img'); c2.setAttribute('aria-label', 'p=' + p + ' 상태: ' + stateText(sc, p));
        const fc = document.createElement('figcaption'); fc.textContent = 'p ' + p; f2.appendChild(c2); f2.appendChild(fc); cuts.appendChild(f2);
        M.figs.push({ sc, cv: c2, p, done: false, main: false });
      }
      fig.appendChild(cuts);
    }
    // 정지 배치 순서: 제목 → 그림 → 한 줄 띠 → 수치 라벨과 단추
    const before = sc._lab || null; st.insertBefore(fig, before); if (sc._band) st.insertBefore(sc._band, before);
  }
  M.figIO = new IntersectionObserver((ents) => { for (const en of ents) { const f = M.figs.find((x) => x.cv === en.target); if (f) f.vis = en.isIntersecting; } S.dirty = true; }, { rootMargin: '100% 0px 100% 0px' });
  for (const f of M.figs) M.figIO.observe(f.cv);
  for (const sc of S.scenes) { for (const L of (sc._lbs || []).concat(sc._hits || [], sc._ctls || [])) { L.on = true; L.e.classList.add('on'); if (L.e.classList.contains('hit')) L.e.inert = false; } }
}
// 정지 배치에서도 조건부 라벨(약점 이름표, 찍은 점 등)은 독자의 조작 뒤에만 보인다
function staticConds() {
  for (const sc of S.scenes) for (const L of sc._lbs || []) { if (!L.cond) continue; const on = !COND[L.cond] || COND[L.cond](); if (L.on !== on) { L.on = on; L.e.classList.toggle('on', on); L.e.hidden = !on; } }
}
function refreshFigures(id) { if (!S.unpinned) return; for (const f of M.figs) if (!id || f.sc.id === id) f.done = false; S.dirty = true; }
function renderFigure(f) {
  const sc = f.sc; const box = f.cv.parentElement; const cw = Math.max(120, box.clientWidth || 300);
  const asp = clamp(M.lastW / M.lastH, 0.62, 1.8); const W = Math.round(cw), H = Math.round(cw / asp);
  const d = Math.min(2, window.devicePixelRatio || 1);
  if (f.cv.width !== Math.round(W * d)) { f.cv.width = Math.round(W * d); f.cv.height = Math.round(H * d); }
  const saveV = S.V; const V = Object.assign({}, saveV, { W, H, min: Math.min(W, H), dpr: d });
  S.V = V; sc._keys = camKeysOf(sc).map((k) => resolveKey(sc, k, V)); const mod = SCN[sc.id]; if (mod && mod.resize) mod.resize(V);
  stepEvents(sc, f.p, 0, true);
  const R = makeR(sc, V, { n: f.p, m: f.p, f: f.p }, true); R.nudge = 0;
  const c = f.cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = PAL.stone; c.fillRect(0, 0, f.cv.width, f.cv.height);
  if (mod && mod.draw) mod.draw(c, R);
  S.V = saveV; sc._keys = camKeysOf(sc).map((k) => resolveKey(sc, k, saveV)); if (mod && mod.resize) mod.resize(saveV);
  f.R = R; f.done = true;
  if (f.main) { sc._R = R; if (!sc._cap) capturePieces(sc); }
}
function tickStatic(y, H) {
  let n = 0;
  for (const f of M.figs) { if (f.vis && !f.done && n < 3) { renderFigure(f); n++; } }
  if (n) S.dirty = true;
  for (const sc of S.scenes) { if (sc._lbs) updateDynLabels(sc, sc._R || { p: 1 }); }
  staticConds();
  M.light = flowLight(y, H).light; drawFloorBand(); docMotion();
  S.dirty = false;
}

// ----- 시공 수량: 페이지가 스스로 센다 -----
function selfCount() {
  const q = $('#qty'); if (!q) return;
  const chars = (s) => Array.from(s.replace(/\s+/g, ' ').trim()).length;
  let body = 0; for (const e of $$('[data-body]')) body += chars(e.textContent);
  const deco = new Map(); for (const e of $$('[data-deco]')) deco.set(e.dataset.deco, chars(e.textContent));
  let decoN = 0; for (const v of deco.values()) decoN += v;
  const kinds = { src: 0, calc: 0, count: 0, rec: 0 }; for (const e of $$('[data-num]')) kinds[e.dataset.num]++;
  const items = $$('.scene[data-kind="item"]').length, scenes = $$('.scene').length;
  const ratio = S.docH / Math.max(1, window.innerHeight);
  const cells = DATA.cells; const queried = cells.filter((c) => c.queried).length, confirmed = cells.filter((c) => c.status === 'confirmed').length;
  const set = (k, v) => { const e = $('[data-q="' + k + '"]', q); if (e && e.textContent !== v) e.textContent = v; };
  set('items', items + '개'); set('scenes', scenes + '개'); set('body', group3(body) + '자 (2,000자 이하)'); set('deco', group3(decoN) + '자 (1,000자 이하)');
  set('ratio', S.unpinned ? '정지 그림 배치라 세지 않음' : ratio.toFixed(1) + '배');
  set('nums', '성적서 값 ' + kinds.src + ' · 계산 값 ' + kinds.calc + ' · 센 값 ' + kinds.count + ' · 반입 기록 ' + kinds.rec);
  set('cells', cells.length + '칸 · 조회 ' + queried + ' · 확인 ' + confirmed + ' · 빈 ' + (cells.length - confirmed));
  M.count = { items, scenes, body, deco: decoN, ratio, kinds, cells: cells.length, queried, confirmed };
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
