// 시작과 한 고리: 재고, 짓고, requestAnimationFrame 하나로 돈다. 어디에도 저장하지 않는다.
const CUR = { i: 0, p: 0 };
const SCR = { y: 0 };
const RUN = { midCam: null, liveT: -9, ariaT: -9, shelfT: -9, slowN: 0, force: true, lastW: 0, nudgeY: 0, nudgeEl: null, ariaLast: '', theatre: null, errs: new Set(), stillIO: null, gen: 0 };

function logOnce(key, err) {
  if (RUN.errs.has(key)) return;
  RUN.errs.add(key);
  console.error(key, err);
}

function applyStaticClass() {
  document.documentElement.classList.toggle('static', E.static);
}

// 모래 격자: 원 하나를 덮는 주 격자(칸 3px, 성능 단계에 따라 4·5px). 한 번만 짓는다.
function buildWorld() {
  E.tier = pickTier();
  E.cellPx = cellPxFor(E.tier);
  const G = Math.max(120, Math.round((E.s1 * 2.04) / E.cellPx));
  cellW = 2.04 / G;
  F.main = new Floor(G, G, cellW, cellW, -1.02, -1.02, [1, 0], [0, 1]);
  makeTiles();
}

function sizeCanvases() {
  for (const L of LAYERS) {
    if (!L.cv) continue;
    const w = Math.max(1, Math.round(E.vw * E.dpr)), h = Math.max(1, Math.round(E.vh * E.dpr));
    if (L.cv.width !== w || L.cv.height !== h) { L.cv.width = w; L.cv.height = h; }
    L.dirty = true;
  }
}

function setGlobalLive() {
  setLive('dropped', fmt(droppedCount()));
  setLive('spillAll', fmt(DROP.spill));
  setLive('scrapedAll', fmt(DROP.scraped));
  setLive('left', fmt(BOT.reduce((a, b) => a + b, 0)));
  setLive('writes', fmt(S.writes));
  setLive('swept', fmt(sweptCount())); // 기록 줄의 '쓸어 모은 알'(정지 그림에서도)
}

// 이 원의 기록: 페이지가 실제로 센 값
function selfCount() {
  const chars = (sel) => Array.from(document.querySelectorAll(sel)).reduce((s, e) => s + Array.from(e.textContent.trim()).length, 0);
  setLive('sc-rites', String(PL.filter((p) => /^r\d+$/.test(p.key)).length));
  setLive('sc-scenes', String(PL.length));
  setLive('sc-line', fmt(chars('[data-c="line"]')));
  setLive('sc-glyph', fmt(chars('[data-c="glyph"]')));
  for (const k of ['s', 'd', 'c', 'r', 'x']) setLive('sc-n' + k, fmt(document.querySelectorAll('.num.n' + k).length));
  setLive('sc-close', String(PL.reduce((s, p) => s + (RIT[p.key] && RIT[p.key].close ? RIT[p.key].close.length : 0), 0)));
  setLive('sc-len', `화면 높이의 ${(docH / Math.max(1, E.vh)).toFixed(1)}배`);
}

function placeP(pl, s) {
  if (pl.kind === 'pin') return clamp((s - pl.top) / Math.max(1, pl.h - E.vh));
  return Math.min(clamp(flowP(pl, s)) / 0.75, 1);
}

function onScroll() { SCR.y = window.scrollY; }

function onResize() {
  const wasStatic = E.static, w0 = RUN.lastW;
  readEnv();
  if (E.vw < 1 || E.vh < 1) return;
  applyStaticClass();
  RUN.lastW = E.vw;
  sizeCanvases();
  fitBands();
  measure();
  measureShelf();
  if (E.vw !== w0 || wasStatic !== E.static) { measureProlog(); measureLabels(); selfCount(); }
  SCR.y = window.scrollY;
  if (E.static) { setupStills(); RUN.gen++; redrawVisibleStills(); }
  RUN.force = true;
}

function onFonts() {
  fontsReady = true;
  for (const pl of PL) {
    const R = RIT[pl.key];
    if (R && R.fonts) { try { R.fonts(); } catch (err) { logOnce(pl.key + ':fonts', err); } }
  }
  fitBands(); measure(); measureProlog(); measureLabels(); measureShelf();
  selfCount();
  RUN.force = true;
  if (E.static) { RUN.gen++; redrawVisibleStills(); }
}

// ── 동작 줄이기·낮게 눕힌 화면: 핀을 풀고 정지 그림 ─────────────
function setupStills() {
  for (const pl of PL) {
    if (pl.kind !== 'pin') continue;
    const box = pl.el.querySelector('.stills');
    if (!box || box.dataset.built) continue;
    box.dataset.built = '1';
    const ps = pl.five ? [0, 0.25, 0.5, 0.75, 1] : [1];
    box.classList.toggle('one', !pl.five);
    for (const p of ps) { const c = document.createElement('canvas'); c.dataset.p = String(p); box.appendChild(c); }
    const cap = document.createElement('p');
    cap.className = 'cap';
    cap.textContent = pl.five ? '정지 그림 다섯 컷: p = 0 · 0.25 · 0.5 · 0.75 · 1' : '정지 그림: 끝난 모습(p = 1)';
    box.appendChild(cap);
  }
  if (!RUN.stillIO) {
    RUN.stillIO = new IntersectionObserver((ents) => {
      for (const e of ents) { e.target._vis = e.isIntersecting; if (e.isIntersecting) drawStills(e.target); }
    }, { rootMargin: '60% 0px 60% 0px' });
    document.querySelectorAll('.stills').forEach((b) => RUN.stillIO.observe(b));
  }
}
function redrawVisibleStills() { document.querySelectorAll('.stills').forEach((b) => { if (b._vis) drawStills(b); }); }
function drawStills(box) {
  if (!fontsReady || !E.static) return;
  const i = Number(box.closest('.place').dataset.i);
  for (const c of box.querySelectorAll('canvas')) {
    const cw = c.clientWidth || c.parentElement.clientWidth / 5 || 160;
    const k = cw / E.vw;
    const W = Math.max(1, Math.round(E.vw * k * E.dpr)), H = Math.max(1, Math.round(E.vh * k * E.dpr));
    const tag = `${RUN.gen}:${W}x${H}`;
    if (c.dataset.drawn === tag) continue;
    c.width = W; c.height = H;
    const ctx = c.getContext('2d');
    const base = { x: 0, y: 0, k };
    const p = Number(c.dataset.p);
    for (let li = 0; li < 3; li++) {
      try { drawScene(ctx, li, i, p, base, false); } catch (err) { logOnce(PL[i].key + ':still', err); }
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
    }
    c.dataset.drawn = tag;
  }
}

// ── 한 고리 ─────────────────────────────────────────
function frame(ts) {
  requestAnimationFrame(frame);
  if (E.static) return;
  const w0 = performance.now();
  const t = ts / 1000;
  const dt = S.last ? clamp(t - S.last, 0.001, 0.1) : 1 / 60;
  S.last = t; S.t = t; S.dt = dt; S.frame++;
  // 빠르기(지수 감쇠 평균): 들썩임·늘어짐·기울기·잔상에만 쓴다
  const sy = SCR.y;
  const v = (sy - S.lastSy) / dt;
  S.lastSy = sy;
  S.vel += (v - S.vel) * (1 - Math.exp(-dt / 0.12));
  if (Math.abs(S.vel) < 2) S.vel = 0;
  S.velSigned = S.vel;
  S.kv = clamp(Math.abs(S.vel) / 3000);
  S.P = clamp(sy / Math.max(1, docH - E.vh));
  smoothLayers(sy, dt);
  for (const L of LAYERS) L.scene = sceneAt(L.u * E.vh);
  const sMid = LAYERS[1].u * E.vh;
  for (const pl of PL) pl.p = placeP(pl, sMid);
  const m = LAYERS[1].scene.main;
  CUR.i = m.i; CUR.p = m.p;
  if (ENG.on && (ENG.i !== m.i || (INP.pid === null && S.t - INP.upT > 8))) release();

  // 보이는 자리와 앞뒤 한 자리만 움직인다
  for (const pl of PL) {
    const R = RIT[pl.key];
    if (R && R.step && nearVisible(pl.i)) { try { R.step(dt); } catch (err) { logOnce(pl.key + ':step', err); } }
  }
  let busy = RUN.force || S.t - S.lastInput < 0.6 || anyImpactLive() || S.kv > 0.001;
  if (!busy) {
    for (const pl of PL) {
      const R = RIT[pl.key];
      if (R && R.busy && nearVisible(pl.i) && R.busy()) { busy = true; break; }
    }
  }
  RUN.force = false;

  let drewMid = false;
  for (let li = 0; li < 3; li++) {
    const L = LAYERS[li];
    if (!L.dirty && !busy) continue;
    L.dirty = false;
    const ctx = L.ctx;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
    if (li > 0) ctx.clearRect(0, 0, L.cv.width, L.cv.height);
    const s = L.scene;
    try {
      const cam = drawScene(ctx, li, s.main.i, s.main.p, BASE0, li === 0);
      if (li === 1) { RUN.midCam = cam; drewMid = true; }
      if (s.box) drawBox(ctx, li, s.box);
    } catch (err) { logOnce(PL[s.main.i].key + ':draw' + li, err); }
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
  }
  checkThresholds(m.i, m.p);

  if (drewMid) {
    lblBegin(m.i);
    const R = RIT[PL[m.i].key];
    if (R && R.labels && PL[m.i].kind === 'pin') { try { R.labels(m.p, RUN.midCam || camAt(m.i, m.p)); } catch (err) { logOnce(PL[m.i].key + ':labels', err); } }
    lblEnd();
  }
  // 서막의 두루마리(DOM 글): 근경 층과 같은 p
  if (nearVisible(0)) { try { RIT.prologue.dom(placeP(PL[0], LAYERS[2].u * E.vh)); } catch (err) { logOnce('prologue:dom', err); } }

  // 문턱의 충격: 무대 전체를 밀었다 되돌린다
  const ny = nudgeNow();
  if (Math.abs(ny - RUN.nudgeY) > 0.05 || (ny === 0 && RUN.nudgeY !== 0)) {
    RUN.nudgeY = ny;
    const tr = ny ? `translate3d(0,${ny.toFixed(2)}px,0)` : '';
    RUN.theatre.style.transform = tr;
    const st = PL[m.i].stage;
    if (RUN.nudgeEl && RUN.nudgeEl !== st) RUN.nudgeEl.style.transform = '';
    if (st) { st.style.transform = tr; RUN.nudgeEl = st; }
  }
  if (shelfDirty && S.t - RUN.shelfT > 0.1) { RUN.shelfT = S.t; shelfUpdate(); }
  if (S.t - RUN.liveT > 0.25) { RUN.liveT = S.t; setGlobalLive(); }
  flushLive();
  if (S.t - RUN.ariaT > 0.5) {
    RUN.ariaT = S.t;
    const R = RIT[PL[m.i].key];
    let txt = PL[m.i].name || '';
    try { if (R && R.aria) txt = R.aria(m.p); } catch (err) { logOnce(PL[m.i].key + ':aria', err); }
    txt = `중경: ${txt} 떨군 알 ${fmt(droppedCount())}.`;
    if (txt !== RUN.ariaLast) { RUN.ariaLast = txt; LAYERS[1].cv.setAttribute('aria-label', txt); }
  }
  // 한 프레임이 20ms를 넘는 일이 열 번 이어지면 한 단계 내린다
  if (performance.now() - w0 > 20) {
    if (++RUN.slowN >= 10) { RUN.slowN = 0; if (E.tier < 2) { E.tier++; RUN.force = true; } }
  } else RUN.slowN = 0;
}

function start() {
  readEnv();
  applyStaticClass();
  RUN.lastW = E.vw;
  buildWorld();
  bindPlaces();
  bindShelf();
  RUN.theatre = document.getElementById('theatre');
  const ids = ['cv-far', 'cv-mid', 'cv-near'];
  LAYERS.forEach((L, k) => { L.cv = document.getElementById(ids[k]); L.ctx = L.cv.getContext('2d', { alpha: k > 0 }); });
  sizeCanvases();
  fitBands();
  measure();
  measureShelf();
  for (const pl of PL) {
    const R = RIT[pl.key];
    if (R && R.init && pl.key !== 'prologue') { try { R.init(); } catch (err) { logOnce(pl.key + ':init', err); } }
  }
  measureProlog();
  try { RIT.prologue.init(); } catch (err) { logOnce('prologue:init', err); }
  measureLabels();
  bindInput();
  observe();
  SCR.y = S.lastSy = window.scrollY;
  for (const L of LAYERS) L.u = SCR.y / Math.max(1, E.vh);
  selfCount();
  shelfUpdate();
  setGlobalLive();
  flushLive();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize);
  if (window.ResizeObserver) new ResizeObserver(() => onResize()).observe(RUN.theatre);
  if (mqReduce.addEventListener) mqReduce.addEventListener('change', onResize);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(onFonts);
  else onFonts();
  if (E.static) setupStills();
  requestAnimationFrame(frame);
}

start();
