// ── 보일러 하나: rAF 루프 하나와 IntersectionObserver 하나 ─────────────────
const SC = {};                       // 장면 모듈(그리기)
const LAY = ['far', 'mid', 'near'];
const TAU_L = { far: 0.20, mid: 0.12, near: 0.08 };
const PAR = { far: 0.5, mid: 1, near: 1.5 };
const E = {
  list: [], byId: {}, ctx: {}, cv: {}, dpr: 1, W: 0, H: 0, CH: 0, mob: false, rm: false,
  tier: 0, q: 1, y: 0, lastY: -1, vel: 0, vN: 0, P: 0, t: 0, last: 0, slow: 0, drew: false,
  vis: new Set(), io: new Set(), act: new Set(), sig: '', force: true, hands: 0, fontsOK: false, docH: 0, focus: null, ready: false,
  share: { strand: -1, steel: false }   // 잔 사이에 넘어가는 손님의 손(S-05 가닥 → S-06, S-06 목 재질 → S-07)
};
const QF = [1, 0.5, 0.28], DPRC = [2, 1.5, 1];

function pickTier() {
  const c = navigator.hardwareConcurrency || 4, dpr = window.devicePixelRatio || 1;
  const area = (screen.width || 1280) * (screen.height || 800) * dpr * dpr;
  let t = 0;
  if (E.mob) t = 1;
  if (c <= 4 || area > 9e6) t = Math.max(t, 1);
  if (c <= 2) t = 2;
  E.tier = t; E.q = QF[t];
}

function makeScenes() {
  const host = $('#run');
  D.table.forEach((row, i) => {
    const el = document.getElementById(row.id);
    const sc = {
      row, id: row.id, kind: row.kind, i, el, stage: $('.stage', el) || el, lay: $('.lay', el),
      pin: row.kind === 'glass' || row.kind === 'trans', top: 0, h: 0, hs: 0, rTop: 0, sTop: 0,
      pT: 0, pL: { far: 0, mid: 0, near: 0 }, pMax: 0, dirty: { far: true, mid: true, near: true },
      th: (row.th || []).map((t) => ({ ...t, on: false, t0: -9, from: 0, to: 0, v: 0 })),
      thv: {}, shake: { t0: -9, a: 0 }, pan: { x: 0, y: 0, lx: null, ly: null, vx: 0, vy: 0 },
      labs: [], hots: [], st: { dirty: true }, def: SC[row.id] || SC[row.kind] || {}, sIdx: -1, gnBox: []
    };
    sc.keys = (row.cam || [[0, 2, 0, 0]]).filter((k) => Array.isArray(k));
    for (const t of sc.th) sc.thv[t.id] = 0;
    E.list.push(sc); E.byId[sc.id] = sc;
  });
  // 이음매: 앞 핀 장면(sA)과 뒤 핀 장면(sB)
  E.list.forEach((sc, i) => { const a = E.list[i - 1]; if (sc.pin && a && a.pin) { sc.sA = a; a.sB = sc; } });
  for (const sc of E.list) { try { sc.def.init && sc.def.init(sc); } catch (e) { console.error(sc.id, e); } }
}

// 이음매: 뒤 장면은 핀에 들 때까지 감춘다(hid). 뒤 장면이 핀에 든 뒤의 앞 장면(cov)은 그림을 뒤 장면에 넘기고
// 글자와 거대한 숫자만 제 무대와 함께 밀려 나간다. 앞 장면 p=1과 뒤 장면 p=0이 같은 그림이라 이음이 보이지 않는다
function seamSync(y) {
  let ch = false;
  for (const sc of E.list) {
    if (!sc.sA && !sc.sB) continue;
    const hid = !E.rm && !!sc.sA && sc.top - y > 0.5, cov = !E.rm && !!sc.sB && sc.sB.top - y < -0.5;
    if (hid !== !!sc.hid) { sc.hid = hid; sc.el.classList.toggle('hid', hid); ch = true; }
    if (cov !== !!sc.cov) { sc.cov = cov; ch = true; }
  }
  if (ch) E.force = true;
}

// 카메라(장면 표의 키프레임, 모바일 키프레임, 장면이 정한 덮어쓰기)
function camFor(sc, p) {
  const keys = E.mob && sc.row.camM ? sc.keysM || (sc.keysM = sc.row.camM) : sc.keys;
  let c = camAt(keys, p);
  if (sc.def.cam) c = sc.def.cam(sc, p, c) || c;
  return c;
}

function layout() {
  const de = document.documentElement;
  E.W = de.clientWidth; E.H = window.innerHeight; E.mob = E.W <= 720;
  const rw = $('#row'); E.rowH = rw ? rw.offsetHeight : 60;
  const cnv = E.cv.mid; E.CH = cnv ? cnv.clientHeight || E.H : E.H;
  E.dpr = Math.min(window.devicePixelRatio || 1, DPRC[E.tier]);
  for (const L of LAY) { const c = E.cv[L]; if (!c) continue; const w = Math.round(E.W * E.dpr), h = Math.round(E.CH * E.dpr); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } }
  const sy = window.scrollY;
  for (const sc of E.list) {
    const r = sc.el.getBoundingClientRect();
    sc.top = r.top + sy; sc.h = r.height; sc.hs = sc.pin && !E.rm ? sc.stage.offsetHeight : sc.h;
  }
  E.docH = de.scrollHeight;
  for (const sc of E.list) {
    for (const l of sc.labs.concat(sc.hots)) { l.w = l.el.offsetWidth; l.h = l.el.offsetHeight; }
    if (sc.def.layout) sc.def.layout(sc);
    measureGiants(sc);
  }
  E.force = true;
}

function relayout() { pickTier(); layout(); if (E.rm) renderStatics(); }

// 진행도 → 층별 현재값(지수 추종) → 문턱 → 스프링
function stepScene(sc, dt, H) {
  const rTop = sc.top - E.y;
  let p;
  if (sc.pin && !E.rm) { p = clamp(-rTop / (sc.h - H)); sc.sTop = Math.min(Math.max(rTop, 0), rTop + sc.h - sc.hs); }
  else { const span = Math.min(0.75 * (H + sc.h), H - (sc.top - Math.max(0, E.docH - H))); p = clamp((H - rTop) / Math.max(1, span)); sc.sTop = rTop; }
  sc.rTop = rTop; sc.pT = p;
  for (const L of LAY) {
    let c = sc.pL[L];
    if (c !== p) { c += (p - c) * (1 - Math.exp(-dt / TAU_L[L])); if (Math.abs(p - c) < 0.0005) c = p; sc.pL[L] = c; sc.dirty[L] = true; }
  }
  const pm = sc.pL.mid;
  if (pm > sc.pMax) { sc.pMax = pm; }
  for (const t of sc.th) {
    const want = pm >= t.p;
    if (want !== t.on) {
      t.from = t.v; t.to = want ? 1 : 0; t.t0 = E.t; t.on = want;
      if (want && !E.rm) { sc.shake.t0 = E.t; sc.shake.a = t.sh; }
    }
    const tau = E.t - t.t0;
    if (tau < 0.6) { t.v = t.from + (t.to - t.from) * springAt(tau, t.ov); sc.dirty.mid = sc.dirty.near = sc.dirty.far = true; }
    else t.v = t.to;
    sc.thv[t.id] = t.v;
  }
  // 카메라 팬 속도(시차: 근경 1.5배, 원경 0.5배, 멈추면 0)
  const cam = camFor(sc, pm), short = Math.min(E.W, sc.hs || H), k = cam.s * short;
  const fx = cam.x * k, fy = cam.y * k, P = sc.pan;
  if (P.lx !== null && dt > 0) {
    const vx = (fx - P.lx) / dt, vy = (fy - P.ly) / dt, a = 1 - Math.exp(-dt / 0.12);
    // 배율이 바뀌는 순간의 튐은 버린다
    const ok = Math.abs(vx) < 6000 && Math.abs(vy) < 6000;
    P.vx += ((ok ? vx : 0) - P.vx) * a; P.vy += ((ok ? vy : 0) - P.vy) * a;
    if (Math.abs(P.vx) < 2 && Math.abs(P.vy) < 2) { P.vx = 0; P.vy = 0; }
  }
  P.lx = fx; P.ly = fy;
}

// 감쇠 사인의 첫 마루가 표의 px(4–8)과 같도록 나눈다(첫 마루는 진폭의 약 0.71)
const SHK = (() => { const t = Math.atan(38 / 9) / 38; return Math.exp(-9 * t) * Math.sin(38 * t); })();
function shakeOf(sc) {
  const tau = E.t - sc.shake.t0;
  if (tau > 0.5 || tau < 0) return 0;
  return sc.shake.a / SHK * Math.exp(-tau * 9) * Math.sin(tau * 38);
}

// 층별 화면 이동(시차)
function parOf(sc, L) {
  const f = PAR[L] - 1;
  let x = clamp(-sc.pan.vx * 0.12 * f, -48, 48), y = clamp(-sc.pan.vy * 0.12 * f, -48, 48);
  if (!sc.pin) y += f * 0.35 * (sc.rTop - (E.H - sc.h) / 2);
  return { x, y };
}

// 그리기 문맥: 월드 좌표(짧은 변 = 1 at 거리1)
function mkG(sc, L, ctx) {
  const p = sc.pL[L], cam = camFor(sc, p);
  const R = { x: 0, y: sc.sTop, w: E.W, h: sc.pin ? sc.hs : sc.h };
  const short = Math.min(R.w, sc.pin ? R.h : E.H);
  const k = cam.s * short, par = parOf(sc, L), sh = shakeOf(sc);
  const ox = R.x + R.w / 2 - cam.x * k + par.x, oy = R.y + (sc.pin ? R.h : R.h) / 2 - cam.y * k + par.y + sh;
  const d = E.dpr;
  const g = {
    c: ctx, L, p, k, s: cam.s, fx: cam.x, fy: cam.y, px: 1 / k, R, ox, oy, d, W: R.w, H: R.h, sc, st: sc.st,
    x0: (R.x - ox) / k, y0: (Math.max(R.y, 0) - oy) / k, x1: (R.x + R.w - ox) / k, y1: (Math.min(R.y + R.h, E.CH) - oy) / k,
    vel: E.rm ? 0 : E.vN, q: E.q, mob: E.mob, t: E.t, sh,
    th: (id) => sc.thv[id] || 0,
    world() { ctx.setTransform(d * k, 0, 0, d * k, d * ox, d * oy); },
    screen() { ctx.setTransform(d, 0, 0, d, d * R.x, d * (R.y + sh)); },
    toS(x, y) { return [ox + x * k - R.x, oy + y * k - R.y]; }
  };
  g.world();
  return g;
}

function drawLayer(L) {
  const ctx = E.ctx[L], c = E.cv[L];
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, c.width, c.height);
  for (const sc of E.list) {
    if (!E.vis.has(sc)) continue;
    const top = sc.sTop, h = sc.pin ? sc.hs : sc.h;
    if (top > E.CH || top + h < 0) continue;
    ctx.save();
    ctx.setTransform(E.dpr, 0, 0, E.dpr, 0, 0);
    ctx.beginPath(); ctx.rect(0, Math.max(top, 0), E.W, Math.min(top + h, E.CH) - Math.max(top, 0)); ctx.clip();
    try {
      const g = mkG(sc, L, ctx);
      if (sc.def[L] && !sc.cov) sc.def[L](g, g.p, sc);
      if (L === 'near') { drawGiants(sc, ctx); drawFrame(sc, ctx); }
    } catch (e) { if (!sc.err) { sc.err = 1; console.error(sc.id, L, e); } }
    ctx.restore();
    sc.dirty[L] = false;
  }
}

// 놋쇠 테 칸: 핀에 드는 동안 네 변이 화면 가장자리까지 밀려난다
function drawFrame(sc, ctx) {
  if (!sc.pin || sc.sTop <= 0.5 || sc.sTop >= E.H) return;
  const e = clamp(sc.sTop / E.H), W = E.W, top = sc.sTop;
  const ix = W * 0.11 * e, iy = E.H * 0.09 * e;
  const x0 = ix, y0 = top + iy, x1 = W - ix, y1 = Math.min(top + sc.hs, E.CH) - iy * 0.4;
  ctx.setTransform(E.dpr, 0, 0, E.dpr, 0, 0);
  ctx.fillStyle = PAL.soot;
  ctx.beginPath(); ctx.rect(0, top, W, E.CH - top); ctx.rect(x1, y0, x0 - x1, y1 - y0); ctx.fill('evenodd');
  ctx.strokeStyle = rgba('cu', 0.9); ctx.lineWidth = 3; ctx.strokeRect(x0 - 2, y0 - 2, x1 - x0 + 4, y1 - y0 + 4);
  ctx.strokeStyle = rgba('cu', 0.45); ctx.lineWidth = 1; ctx.strokeRect(x0 - 9, y0 - 9, x1 - x0 + 18, y1 - y0 + 18);
  ctx.fillStyle = rgba('cu', 0.8);
  for (const [x, y] of [[x0 - 5, y0 - 5], [x1 + 5, y0 - 5], [x0 - 5, y1 + 5], [x1 + 5, y1 + 5]]) { ctx.beginPath(); ctx.arc(x, y, 3, 0, TAU); ctx.fill(); }
}

// 라벨과 손잡이 자리(쓰기 단계)
// 라벨이 비켜야 할 아래 띠: 휴대폰은 잔 줄과 조작 단추, 넓은 화면은 잔 줄
// 아래 비움: 폰의 고정 잔은 손잡이 상자 자리(150)까지, 손잡이 상자가 없는 잔(noCtl)은 잔 줄만큼
function botRes(sc) { return E.mob ? (sc.pin ? (sc.noCtl ? (E.rowH || 0) + 8 : 150) : 8) : (sc.pin ? (E.rowH || 0) + 8 : 8); }
function placeDom(sc) {
  const R = { w: E.W, h: sc.pin ? sc.hs : sc.h };
  const reserve = botRes(sc);
  for (const l of sc.labs.concat(sc.hots)) {
    if (l.row) {
      const box = E.mob ? ctlBox(sc) : (sc.lay || sc.el);
      if (l.el.parentNode !== box) { box.appendChild(l.el); l.el.classList.toggle('inrow', E.mob); l.tr = ''; l.el.style.transform = ''; l.on = null; l.el.style.display = ''; }
      if (E.mob) { const on = l.vis ? !!l.vis(sc.pL.mid, sc) : true; if (l.on !== on) { l.on = on; l.el.style.display = on ? '' : 'none'; l.el.style.opacity = on ? '1' : '0'; l.el.style.visibility = on ? 'visible' : 'hidden'; } continue; }
    }
    const on = l.vis ? !!l.vis(sc.pL.mid, sc) : true;
    if (!on) { if (l.on !== false) { l.on = false; l.el.style.opacity = '0'; l.el.style.visibility = 'hidden'; } continue; }
    const L = l.layer || 'mid', cam = camFor(sc, sc.pL[L]);
    const short = Math.min(R.w, sc.pin ? R.h : E.H), k = cam.s * short;
    let X, Y;
    if (l.sx != null) { X = l.sx(R, sc); Y = l.sy(R, sc); }
    else { X = R.w / 2 + (l.ax - cam.x) * k; Y = R.h / 2 + (l.ay - cam.y) * k; if (l.f) { const o = l.f(sc, k); X += o[0]; Y += o[1]; } }
    let x = X + (l.dx || 0), y = Y + (l.dy || 0);
    if (l.c) { x -= l.w / 2; y -= l.h / 2; }
    const out = x < -l.w - 40 || x > R.w + 40 || y < -l.h - 40 || y > R.h + 40;
    if (out && !l.pin) { if (l.on !== false) { l.on = false; l.el.style.opacity = '0'; l.el.style.visibility = 'hidden'; } continue; }
    x = clamp(x, 6, Math.max(6, R.w - l.w - 6)); y = clamp(y, 6, Math.max(6, R.h - l.h - reserve));
    const tr = `translate3d(${x.toFixed(1)}px,${(y + shakeOf(sc)).toFixed(1)}px,0)`;
    if (l.tr !== tr) { l.tr = tr; l.el.style.transform = tr; }
    if (l.on !== true) { l.on = true; l.el.style.opacity = '1'; l.el.style.visibility = 'visible'; }
  }
  if (sc.pin) {
    const s = shakeOf(sc), tr = s ? `translate3d(0,${s.toFixed(1)}px,0)` : '';
    if (sc.trS !== tr) { sc.trS = tr; const g = $('.gwrap', sc.stage); if (g) g.style.transform = tr; }
  }
}

// 대체 텍스트: 장면 상태가 바뀌면 장면 표의 문안으로
function updateAlt() {
  const sc = E.focus; if (!sc) return;
  const st = sc.row.states || [0], p = sc.pL.mid;
  let i = 0; for (let j = 0; j < st.length; j++) if (p >= st[j] - 0.02) i = j;
  if (sc.sIdx === i && E.altSc === sc) return;
  sc.sIdx = i; E.altSc = sc;
  const nm = `${sc.id} ${sc.row.name}`;
  const alt = (sc.def.alt && sc.def.alt(sc, i)) || (sc.row.alt ? sc.row.alt[i] : '');
  E.cv.mid.setAttribute('aria-label', `${nm}, 중경: ${alt}`);
  const ly = sc.row.layers || {};
  E.cv.far.setAttribute('aria-label', `${nm}, 원경: ${ly.far || '그을음색 증류동의 벽'}`);
  E.cv.near.setAttribute('aria-label', `${nm}, 근경: ${ly.near || '앞 유리와 놋쇠 테'}`);
}

function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.1, E.last ? (now - E.last) / 1000 : 0.016);
  E.last = now; E.t = now / 1000;
  // 읽기(한꺼번에)
  const y = window.scrollY, H = window.innerHeight;
  if (H !== E.H) { E.H = H; }
  E.y = y;
  if (E.lastY < 0) E.lastY = y;
  const vi = dt > 0 ? (y - E.lastY) / dt : 0; E.lastY = y;
  E.vel += (vi - E.vel) * (1 - Math.exp(-dt / 0.12)); if (Math.abs(E.vel) < 4) E.vel = 0;
  E.vN = clamp(E.vel / 2600, -1, 1);
  const maxY = Math.max(1, E.docH - H); E.P = clamp(y / maxY);
  updateRow();
  if (E.rm) { rmDirty(); return; }
  // 계산
  let sig = '', best = null, bestA = 0;
  for (const sc of E.act) stepScene(sc, dt, H);
  seamSync(y);
  for (const sc of E.act) {
    const h = sc.pin ? sc.hs : sc.h, top = sc.sTop;
    const vis = !sc.hid && top < E.CH && top + h > 0;
    if (vis) { E.vis.add(sc); sig += sc.id + (top | 0) + ';'; const a = Math.min(top + h, H) - Math.max(top, 0); if (a > bestA) { bestA = a; best = sc; } }
    else E.vis.delete(sc);
  }
  for (const sc of E.vis) if (!E.act.has(sc)) E.vis.delete(sc);
  E.focus = best;
  const moved = sig !== E.sig; E.sig = sig;
  const velOn = Math.abs(E.vel) > 4;
  let drew = false;
  // 쓰기
  for (const sc of E.vis) { if (sc.def.update) sc.def.update(sc, sc.pL.mid); placeDom(sc); if (sc.st.dirty) { sc.dirty.far = sc.dirty.mid = sc.dirty.near = true; sc.st.dirty = false; } }
  for (const L of LAY) {
    let need = E.force || moved || (velOn && L !== 'far');
    if (!need) for (const sc of E.vis) if (sc.dirty[L] || shakeOf(sc)) { need = true; break; }
    if (need) { drawLayer(L); drew = true; }
  }
  E.force = false;
  updateAlt();
  // 품질: 20ms 넘는 프레임이 열 번 이어지면 한 단계 내림
  if (E.drew && dt < 0.25) { if (dt > 0.02) E.slow++; else E.slow = 0; if (E.slow >= 10 && E.tier < 2) { E.tier++; E.q = QF[E.tier]; E.slow = 0; layout(); } }
  E.drew = drew;
}

function observe() {
  const io = new IntersectionObserver((ents) => {
    for (const en of ents) { const sc = E.list.find((s) => s.el === en.target); if (!sc) continue; if (en.isIntersecting) E.io.add(sc); else E.io.delete(sc); }
    const act = new Set();
    for (const sc of E.list) if (E.io.has(sc)) { act.add(sc); if (E.list[sc.i - 1]) act.add(E.list[sc.i - 1]); if (E.list[sc.i + 1]) act.add(E.list[sc.i + 1]); }
    E.act = act; E.force = true;
  }, { rootMargin: '25% 0px 25% 0px' });
  for (const sc of E.list) io.observe(sc.el);
}

// 라벨·손잡이 만들기(장면 모듈이 부름)
function addLab(sc, html, o = {}) {
  const e = el('div', 'pl ' + (o.cls || ''), html);
  e.style.opacity = '0'; e.style.visibility = 'hidden';
  (o.host || sc.lay || sc.el).appendChild(e);
  const l = { el: e, ax: o.a ? o.a[0] : 0, ay: o.a ? o.a[1] : 0, dx: o.dx || 0, dy: o.dy || 0, vis: o.vis, layer: o.layer, pin: o.pin, c: o.c, f: o.f, sx: o.sx, sy: o.sy, w: 0, h: 0 };
  sc.labs.push(l); return l;
}
function addHot(sc, label, o = {}) {
  const b = el('button', 'hot ' + (o.cls || ''), o.html || '');
  b.type = 'button'; b.setAttribute('aria-label', label);
  if (o.pressed != null) b.setAttribute('aria-pressed', String(o.pressed));
  b.style.opacity = '0'; b.style.visibility = 'hidden';
  (sc.lay || sc.el).appendChild(b);
  const h = { el: b, ax: o.a[0], ay: o.a[1], dx: 0, dy: 0, c: true, vis: o.vis, layer: o.layer, f: o.f, w: 0, h: 0, row: !!o.row };
  if (o.on) b.addEventListener('click', (ev) => { E.hands++; o.on(ev, h); sc.st.dirty = true; });
  sc.hots.push(h); return h;
}
// 한 장면의 쪽지 칸(누르면 펼쳐지는 정보)
function note(sc, html, opener) {
  let n = $('.note', sc.stage);
  if (!n) { n = el('div', 'note'); n.setAttribute('role', 'region'); n.setAttribute('aria-live', 'polite'); n.setAttribute('aria-label', sc.id + ' 쪽지'); sc.stage.appendChild(n); }
  if (html == null) { n.hidden = true; n.innerHTML = ''; return; }
  n.hidden = false;
  n.innerHTML = `<button type="button" class="x" aria-label="쪽지 닫기">×</button>${html}`;
  $('.x', n).addEventListener('click', () => { n.hidden = true; if (opener) opener.focus(); });
}
