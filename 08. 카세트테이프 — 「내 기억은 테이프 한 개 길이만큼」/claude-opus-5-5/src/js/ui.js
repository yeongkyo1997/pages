// 조작(독자의 손), 카운터의 곡 목록, 속지의 실측, 정지 그림, 시작. 스크롤은 빼앗지 않는다.
const pOf = id => pinP(byId(id), scrollY);
const poke = () => { S.dirty = Math.max(S.dirty, 2); };
const on = (el, ev, fn, o) => el && el.addEventListener(ev, fn, o);
// 가로 끌기·방향키 슬라이더(touch-action: pan-y, 세로 스크롤은 그대로)
function slider(el, o) {
  if (!el) return;
  const write = () => { const v = o.get(); el.setAttribute('aria-valuenow', (+v.toFixed(2)).toString()); if (o.text) el.setAttribute('aria-valuetext', o.text(v)); el.style.setProperty('--v', ((v - o.min) / (o.max - o.min)).toFixed(3)); };
  const set = v => { o.set(clamp(v, o.min, o.max)); write(); poke(); };
  let drag = null;
  on(el, 'pointerdown', e => { drag = { x: e.clientX, v: o.get(), id: e.pointerId }; el.setPointerCapture(e.pointerId); });
  on(el, 'pointermove', e => { if (drag && e.pointerId === drag.id) set(drag.v + (e.clientX - drag.x) / o.px * (o.dir || 1)); });
  const end = e => { if (drag && e.pointerId === drag.id) { drag = null; try { el.releasePointerCapture(e.pointerId); } catch (_) {} } };
  on(el, 'pointerup', end); on(el, 'pointercancel', end);
  on(el, 'keydown', e => {
    const k = e.key, d = (k === 'ArrowRight' || k === 'ArrowUp') ? 1 : (k === 'ArrowLeft' || k === 'ArrowDown') ? -1 : 0;
    if (d) { e.preventDefault(); set(o.get() + d * o.step * (o.dir || 1)); }
    else if (k === 'Home') { e.preventDefault(); set(o.min); } else if (k === 'End') { e.preventDefault(); set(o.max); }
  });
  write();
}
// 라디오 묶음(좌우 방향키)
function radios(btns, onPick) {
  btns.forEach((b, i) => {
    on(b, 'click', () => pick(i));
    on(b, 'keydown', e => { const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0; if (d) { e.preventDefault(); const j = (i + d + btns.length) % btns.length; pick(j); btns[j].focus(); } });
  });
  function pick(i) { btns.forEach((b, j) => { b.setAttribute('aria-checked', j === i ? 'true' : 'false'); b.tabIndex = j === i ? 0 : -1; }); onPick(btns[i], i); poke(); }
  const cur = btns.findIndex(b => b.getAttribute('aria-checked') === 'true'); btns.forEach((b, j) => { b.tabIndex = j === (cur < 0 ? 0 : cur) ? 0 : -1; });
}

// ---------- 카운터와 곡 목록(J카드) ----------
function buildJList() {
  const ol = $('#jlist ol'); if (!ol) return;
  const songs = DATA.scenes.filter(s => s.kind === 'pin' && s.num && (!s.hidden || S.hxSeen));
  ol.innerHTML = songs.map(s => `<li><a href="#${s.id}"><span>${s.hidden ? '?' : escH(s.num)}</span>${s.hidden ? '' : escH(s.title)}</a></li>`).join('');
}
function setupCounter() {
  const btn = byEl('ctr'), list = byEl('jlist');
  const open = v => { if (!list) return; if (v) buildJList(); list.hidden = !v; btn.setAttribute('aria-expanded', v ? 'true' : 'false'); };
  on(btn, 'click', () => open(list.hidden));
  on(list, 'click', e => { if (e.target.closest('a')) open(false); });
  on(document, 'pointerdown', e => { if (list && !list.hidden && !e.target.closest('#counter')) open(false); });
  on(document, 'keydown', e => { if (e.key === 'Escape' && list && !list.hidden) { open(false); btn.focus(); } });
}

// ---------- A면 ----------
function setupA() {
  const memo = byEl('memo');
  on(memo, 'input', () => { S.memo = plen(memo.value); poke(); });
  // A2 품번 스티커: 누르면 그 항목의 판정과 출처
  const pop = byEl('A2-pop');
  $$('#A2-net .stk').forEach(b => on(b, 'click', () => {
    const it = DATA.spec.items.find(x => x.n === +b.dataset.item); if (!it || !pop) return;
    const was = b.getAttribute('aria-expanded') === 'true';
    $$('#A2-net .stk').forEach(x => x.setAttribute('aria-expanded', 'false'));
    if (was) { pop.hidden = true; return; }
    b.setAttribute('aria-expanded', 'true');
    const st = it.st === 'ok' ? `「규격 표기 확인」 출처 ${it.src.join('·')} · 열람 ${DATA.survey}` : it.st === 'hand' ? '「귀로 기억」' : '「표기 없음」';
    pop.innerHTML = `<b>${escH(CIRC[it.n - 1] + ' ' + it.name)}</b><br>${escH(it.value)}<br><small>${escH(st)}</small>`; pop.hidden = false;
  }));
  radios($$('#A4-v0, #A4-v1, #A4-v2'), b => { S.A4v = +b.dataset.v; });
  // A5 연필: 탭이나 Enter로 꽂고, 그 뒤 포인터를 잡아 돌린다. Esc나 다시 누르기로 뗀다.
  const hub = byEl('A5-hub'), stage = hub && hub.closest('.stage');
  let rot = null;
  const release = () => {
    if (!S.A5pen) return;
    S.A5pen = false; S.A5rel = { t0: S.now || performance.now(), a0: A5now() }; rot = null;
    hub.setAttribute('aria-pressed', 'false'); hub.textContent = '연필 꽂기'; if (stage) stage.style.touchAction = '';
    fireThreshold('A5', 'pen', false, 0.1, 0); poke();
  };
  const turn = da => { S.A5ang = (S.A5ang || 0) + da; S.A5 = Math.max(0, (S.A5 == null ? 0.06 : S.A5) - 0.012 * Math.abs(da) / TAU); S.A5rel = null; poke(); };
  on(hub, 'click', () => {
    if (S.A5pen) { release(); return; }
    S.A5pen = true; S.A5 = A5now(); S.A5rel = null; hub.setAttribute('aria-pressed', 'true'); hub.textContent = '연필 빼기(Esc)';
    if (stage) stage.style.touchAction = 'none';
    fireThreshold('A5', 'pen', true, 0.12, 4); poke();
  });
  on(hub, 'keydown', e => { if (!S.A5pen) return; if (e.key === 'ArrowRight') { e.preventDefault(); turn(Math.PI / 8); } else if (e.key === 'ArrowLeft') { e.preventDefault(); turn(-Math.PI / 8); } });
  on(stage, 'pointerdown', e => {
    if (!S.A5pen || e.target === hub) return;
    const r = hub.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    rot = { id: e.pointerId, a: Math.atan2(e.clientY - cy, e.clientX - cx), cx, cy }; stage.setPointerCapture(e.pointerId);
  });
  on(stage, 'pointermove', e => {
    if (!rot || e.pointerId !== rot.id) return;
    const a = Math.atan2(e.clientY - rot.cy, e.clientX - rot.cx); let d = a - rot.a; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; rot.a = a; turn(d);
  });
  on(stage, 'pointerup', e => { if (rot && e.pointerId === rot.id) rot = null; });
  on(document, 'keydown', e => { if (e.key === 'Escape') release(); });
  // A6 고리 위 문장 칸: 누르면 그 문장을 다시 말해 준다(누른 순간의 길이 자리에 끼운다)
  const cells = byEl('A6-cells');
  if (cells) {
    cells.innerHTML = SENT6.map(x => `<button type="button" data-i="${x.i}" aria-label="${escH((x.t || '메모').slice(0, 40))} — 다시 말해 주기"><i></i></button>`).join('');
    cells.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      const p = pOf('A6'); S.A6re = S.A6re || []; S.A6re.push({ i: +b.dataset.i, bp: base6(p), at: total6(p) }); poke();
    });
  }
  radios($$('#A7-r1, #A7-r2, #A7-r4'), b => { S.A7r = +b.dataset.r; });
  // A8 REC: 처음 누르면 기본 구간을 그때까지로 굳히고, 켤 때마다 새 구간을 연다
  on(byEl('A8-rec'), 'click', () => {
    const A = st8(), p = pOf('A8');
    if (!A.touched) { const was = recOn8(p); A.touched = true; A.segs = A.maxP > 0.3 ? [[0.3, Math.min(0.7, A.maxP)]] : []; A.on = !was; }
    else A.on = !A.on;
    if (A.on) A.segs.push([p, p]);
    poke();
  });
  // A9 주름: 누르면 손톱으로 편다(깊이가 반씩, 두 번까지)
  const wr = byEl('A9-wr');
  if (wr) {
    wr.innerHTML = WR9.map(w => `<button type="button" data-i="${w.i}" aria-label="주름 ${w.i + 1} 펴기"></button>`).join('');
    wr.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      const i = +b.dataset.i; S.A9fix = S.A9fix || {}; S.A9fix[i] = Math.min(2, (S.A9fix[i] || 0) + 1);
      b.setAttribute('aria-label', `주름 ${i + 1}: ${S.A9fix[i] === 1 ? '한 번 폈음' : '두 번 폈음'}`); poke();
    });
  }
}

// ---------- B면 ----------
// B1 큐/리뷰: 누르고 있는 시간에 비례해 최대 16배. 떼면 가장 가까운 문장 머리로 0.25초 스냅.
let lastB1 = 0;
function tickB1() {
  const now = S.now, dt = Math.min(0.05, Math.max(0, (now - (lastB1 || now)) / 1000)); lastB1 = now;
  const h = S.b1hold, sn = S.b1snap;
  if (h) {
    const spd = Math.min(16, 1 + (now - h.t0) / 1000 * 9); S.b1spd = spd;
    S.b1off = clamp((S.b1off || 0) + h.dir * spd * 14 * dt, -TA.n, TA.n); S.anim = true;
  } else if (sn) {
    const k = clamp((now - sn.t0) / 250); S.b1off = lerp(sn.from, sn.to, sstep(k)); S.b1spd = lerp(sn.spd, 1, k);
    if (k < 1) S.anim = true; else S.b1snap = null;
  }
}
const _domB1 = SCN.B1.dom;
SCN.B1.dom = function (p, s, cam) { tickB1(); return _domB1.call(this, p, s, cam); };
function setupB() {
  const hold = dir => { S.b1hold = { dir, t0: S.now || performance.now() }; S.b1snap = null; S.b1press = (S.b1press || 0) + 1; lastB1 = S.now; poke(); };
  const letGo = () => {
    if (!S.b1hold) return; S.b1hold = null;
    const p = pOf('B1'), ch = headB1(p), q = SENTS_A[sentAt(ch)], nx = SENTS_A[sentAt(ch) + 1];
    const tgt = nx && Math.abs(nx.s - ch) < Math.abs(q.s - ch) ? nx.s : q.s;
    S.b1snap = { from: S.b1off || 0, to: (S.b1off || 0) + (tgt - ch), t0: S.now || performance.now(), spd: S.b1spd || 1 }; poke();
  };
  for (const [id, dir] of [['B1-rew', -1], ['B1-ff', 1]]) {
    const b = byEl(id);
    on(b, 'pointerdown', e => { b.setPointerCapture(e.pointerId); hold(dir); });
    on(b, 'pointerup', letGo); on(b, 'pointercancel', letGo); on(b, 'lostpointercapture', letGo);
    on(b, 'keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); hold(dir); } });
    on(b, 'keyup', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); letGo(); } });
  }
  on(byEl('B1-play'), 'click', () => { S.b1hold = null; S.b1snap = null; S.b1spd = 1; poke(); });
  on(document, 'keydown', e => { if (e.key === 'Escape') letGo(); });
  slider(byEl('B2-screw'), { get: () => S.B2phi || 0, set: v => { S.B2phi = v; }, min: -3, max: 3, step: 0.25, px: 40, text: v => `${v.toFixed(2)}도(설명용)` });
  // B3 케이스: 반쯤 빠져나오며 이름, 발매일, 테이프 길이, 출처 번호가 펼쳐진다(우열의 말은 없다)
  const pop = byEl('B3-pop'), others = DATA.spec.rack.filter(r => !r.self);
  $$('#B3-rack .case').forEach((b, i) => on(b, 'click', () => {
    S.B3open = S.B3open || {}; S.B3open[i] = !S.B3open[i]; b.setAttribute('aria-expanded', S.B3open[i] ? 'true' : 'false');
    if (pop) { const open = others.filter((_, j) => S.B3open[j]); pop.hidden = !open.length; pop.innerHTML = open.map(q => `<p><b>${escH(q.name)}</b> · 발매 ${q.date} · 테이프 길이 ${escH(q.ctx)} 토큰 · 출처 ${q.src.join('·')}</p>`).join(''); }
    poke();
  }));
  // B4 잡음 감소
  const nr = byEl('B4-nr');
  on(nr, 'click', () => { S.B4nr = !S.B4nr; nr.setAttribute('aria-pressed', S.B4nr ? 'true' : 'false'); poke(); });
  slider(byEl('B4-knob'), { get: () => S.B4a == null ? 0.9 : S.B4a, set: v => { S.B4a = v; }, min: 0.15, max: 0.9, step: 0.05, px: 160, dir: -1, text: v => `알파 ${v.toFixed(2)}(설명용)` });
  // B5 부탁한 길이와 이어서
  radios($$('#B5-q0, #B5-q1, #B5-q2'), b => { S.B5q = +b.dataset.q; });
  on(byEl('B5-more'), 'click', () => { S.B5cont = true; poke(); });
  // B6 지난 테이프 넣기: 더빙된 길이가 L에 더해져 카운터가 뛴다
  $$('#B6-tapes .ctape').forEach((b, i) => on(b, 'click', () => {
    S.B6in = S.B6in || {}; if (S.B6in[i] != null) return;
    S.B6in[i] = S.now || performance.now(); S.dub += DUB6; poke();
  }));
  slider(byEl('HX-vol'), { get: () => S.HXg || 0, set: v => { S.HXg = v; }, min: 0, max: 1, step: 0.05, px: 200, text: v => `볼륨 ${Math.round(v * 100)}%` });
  on(byEl('B7-play'), 'click', () => { S.B7click = S.now || performance.now(); poke(); });
}

// ---------- 흐름 구간: 속지 ----------
let lnP = -1, selfKey = '';
function selfCount() {
  const songs = DATA.scenes.filter(s => /^[AB]\d$/.test(s.num) || s.hidden).length;
  const cnt = cls => $$(`.n.${cls}`).filter(el => !el.closest('#selfcount')).length;
  const H = document.documentElement.scrollHeight, fixes = Object.values(S.A9fix || {}).filter(v => v > 0).length;
  const gone = state6(1).gone.length;
  const rows = [
    ['곡 수', `${songs}곡(A면 9, B면 7, 목록에 없는 곡 1)`], ['장면 수', `${DATA.scenes.length}`],
    ['본문 글자 수', `${fmt(DATA.build.body)}자 / 상한 2,000자`], ['라벨·쪽지 글자 수', `${fmt(DATA.build.notes)}자 / 상한 1,000자`],
    ['문서 길이', `${fmt(H)}px · 화면 높이의 ${(H / innerHeight).toFixed(1)}배`],
    ['종류별 숫자 개수', `조사 값 ${cnt('r')} · 파생 값 ${cnt('d')} · 페이지가 센 값 ${cnt('c')} · 녹음 일지 ${cnt('l')}`],
    ['카운터 최종 값', String(finalV()).padStart(3, '0')], ['편 주름 수', `${fixes}`], ['밀려난 문장 수', `${gone}`],
  ];
  const key = rows.map(r => r[1]).join('|'); if (key === selfKey) return; selfKey = key;
  const dl = byEl('selfcount'); if (dl) dl.innerHTML = rows.map(([a, b]) => `<dt>${a}</dt><dd>${escH(b)}</dd>`).join('');
}
S.flowDom = y => {
  const ln = byId('LN'); if (!ln || !ln.el) return;
  const p = clamp((y + innerHeight - ln.top) / (innerHeight + ln.h));
  if (Math.abs(p - lnP) > 0.002) { lnP = p; ln.el.style.setProperty('--lp', p.toFixed(3)); }
  if (p <= 0) return;
  // 면마다 펼침 u: 넓은 화면은 p로(0.25 둘째, 0.5 셋째, 0.75 다섯째 면), 한 열이면 그 면이 화면에 들어오는 만큼
  const faces = ln.faces || (ln.faces = $$('.face', ln.el)), wide = V.W >= 1000;
  faces.forEach((el, i) => {
    if (!i) return;
    const u = wide ? clamp((p - FACE_P[i][0]) / (FACE_P[i][1] - FACE_P[i][0])) : clamp((innerHeight - el.getBoundingClientRect().top) / (innerHeight * 0.45));
    const v = u.toFixed(3); if (el.dataset.u !== v) { el.dataset.u = v; el.style.setProperty('--u', v); }
  });
  selfCount();
};
const FACE_P = [[0, 0], [0.06, 0.25], [0.25, 0.5], [0.5, 0.64], [0.62, 0.75]];

// ---------- 흔들림 줄이기: 핀을 풀고 곡마다 정지 그림 5컷 ----------
function renderCuts(s) {
  const sc = SCN[s.id], box = $('.cuts', s.el); if (!sc || !box || box.dataset.done) return;
  box.dataset.done = '1';
  const save = { W: V.W, H: V.H, S: V.S, dpr: V.dpr }, c = CX[1], cv = CV[1], w = 480, h = 300;
  V.W = w; V.H = h; V.S = Math.min(w, h); V.dpr = 1; cv.width = w; cv.height = h;
  const imgs = [];
  for (const p of sc.cuts || [0.02, 0.25, 0.5, 0.75, 0.98]) {
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = col('ol'); c.fillRect(0, 0, w, h);
    const cam = sc.camFn ? sc.camFn(p) : camAt(sc.cam, p);
    try { applyCam(c, cam); sc.draw(c, cam, p, s); if (sc.aux) { c.setTransform(1, 0, 0, 1, 0, 0); sc.aux(c, cam, p, s); } } catch (_) { /* 한 컷이 실패해도 나머지는 그린다 */ }
    let url = ''; try { url = cv.toDataURL('image/webp', 0.8); } catch (_) { url = ''; }
    imgs.push(`<img src="${url}" width="${w}" height="${h}" alt="${escH((sc.alt ? sc.alt(p) : s.title).slice(0, 160))}" loading="lazy">`);
  }
  Object.assign(V, save); cv.width = Math.round(V.W * V.dpr); cv.height = Math.round(V.H * V.dpr);
  box.innerHTML = imgs.join('');
}

// ---------- 시작 ----------
function boot() {
  V.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.classList.toggle('rm', V.reduced);
  measureViewport(); pickTier();
  setupCounter(); setupA(); setupB();
  layout();
  if (V.reduced) {
    const cio = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { const s = PINS.find(q => q.el === e.target); if (s) renderCuts(s); } }, { rootMargin: '25% 0px 25% 0px' });
    PINS.forEach(s => cio.observe(s.el));
    const upd = () => { const v = counterValue(scrollY); setCounter(v); counterLive(v); if (S.flowDom) S.flowDom(scrollY); };
    addEventListener('scroll', upd, { passive: true }); upd();
  }
  requestAnimationFrame(frame);
  let rt = 0;
  new ResizeObserver(() => { cancelAnimationFrame(rt); rt = requestAnimationFrame(() => { const w = V.W, h = V.H; measureViewport(); if (w !== V.W || h !== V.H) pickTier(); layout(); }); }).observe(document.body);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { layout(); poke(); });
}
boot();
