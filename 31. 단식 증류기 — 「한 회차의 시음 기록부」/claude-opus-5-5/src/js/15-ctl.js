// ── 손잡이: 모두 Pointer Events 한 경로와 키보드 ─────────────────────────
function ctlBox(sc) { let c = $('.ctl', sc.stage); if (!c) { c = el('div', 'ctl'); c.setAttribute('role', 'group'); c.setAttribute('aria-label', sc.id + ' 손잡이'); sc.stage.appendChild(c); } return c; }
// 가로 끌기 손잡이(touch-action: pan-y로 세로 스크롤을 살린다)
function ctlSlider(sc, o) {
  const w = el('div', 'sl');
  w.innerHTML = `<span class="sl-l">${o.label}</span><span class="sl-t" role="slider" tabindex="0" aria-label="${o.label}"><i class="sl-k"></i></span><output class="sl-o"></output>`;
  ctlBox(sc).appendChild(w);
  const t = $('.sl-t', w), k = $('.sl-k', w), out = $('.sl-o', w);
  let v = o.val;
  const set = (nv, user) => {
    nv = +clamp(Math.round(nv / o.step) * o.step, o.min, o.max).toFixed(6); if (nv === v && !user) { /* 같은 값 */ }
    v = nv; const f = (v - o.min) / (o.max - o.min);
    k.style.transform = `translate3d(${(f * 100).toFixed(1)}cqw,0,0)`;
    k.style.setProperty('--f', f);
    const txt = o.fmt ? o.fmt(v) : String(v);
    t.setAttribute('aria-valuemin', o.min); t.setAttribute('aria-valuemax', o.max); t.setAttribute('aria-valuenow', v); t.setAttribute('aria-valuetext', txt);
    out.textContent = txt; o.on(v); sc.st.dirty = true;
  };
  let drag = false;
  const fromX = (cx) => { const r = t.getBoundingClientRect(); return o.min + clamp((cx - r.left) / r.width) * (o.max - o.min); };
  t.addEventListener('pointerdown', (e) => { drag = true; t.setPointerCapture(e.pointerId); set(fromX(e.clientX), true); });
  t.addEventListener('pointermove', (e) => { if (drag) set(fromX(e.clientX), true); });
  const end = () => { if (drag) { drag = false; E.hands++; } };
  t.addEventListener('pointerup', end); t.addEventListener('pointercancel', end);
  t.addEventListener('keydown', (e) => {
    let d = 0; if (e.key === 'ArrowLeft') d = -o.step; else if (e.key === 'ArrowRight') d = o.step; else if (e.key === 'Home') d = -1e9; else if (e.key === 'End') d = 1e9; else return;
    e.preventDefault(); set(v + d, true); E.hands++;
  });
  set(v);
  return { el: w, set, get: () => v };
}
function ctlToggle(sc, label, on0, fn, o = {}) {
  const b = el('button', 'tg' + (o.cls ? ' ' + o.cls : ''), label); b.type = 'button'; b.setAttribute('aria-pressed', String(!!on0));
  let on = !!on0;
  b.addEventListener('click', () => { on = !on; b.setAttribute('aria-pressed', String(on)); E.hands++; fn(on); sc.st.dirty = true; });
  (o.host || ctlBox(sc)).appendChild(b);
  return { el: b, set(v) { on = v; b.setAttribute('aria-pressed', String(on)); }, get: () => on };
}
function ctlBtn(sc, label, fn, o = {}) {
  const b = el('button', 'bt' + (o.cls ? ' ' + o.cls : ''), label); b.type = 'button';
  b.addEventListener('click', (e) => { E.hands++; fn(e); sc.st.dirty = true; });
  (o.host || ctlBox(sc)).appendChild(b); return b;
}
// 세로 끌기가 꼭 필요한 손: 탭·Enter로 '조작 중'에 든 뒤에만 포인터를 붙잡는다. Esc나 바깥 탭으로 놓는다
function grabMode(sc, b, o) {
  let on = false, y0 = 0, v0 = 0;
  const stop = () => { if (!on) return; on = false; b.classList.remove('grab'); b.setAttribute('aria-pressed', 'false'); b.setAttribute('aria-label', o.label); o.end && o.end(); sc.st.dirty = true; };
  b.setAttribute('aria-pressed', 'false');
  b.addEventListener('click', () => { if (on) return; on = true; E.hands++; b.classList.add('grab'); b.setAttribute('aria-pressed', 'true'); b.setAttribute('aria-label', o.label + ' — 조작 중, 위아래로 끌거나 ↑↓, 놓으려면 Esc'); o.start && o.start(); sc.st.dirty = true; });
  b.addEventListener('pointerdown', (e) => { if (!on) return; b.setPointerCapture(e.pointerId); y0 = e.clientY; v0 = o.get(); e.preventDefault(); });
  b.addEventListener('pointermove', (e) => { if (!on || !b.hasPointerCapture(e.pointerId)) return; o.set(v0 + (y0 - e.clientY) / 160); sc.st.dirty = true; });
  b.addEventListener('keydown', (e) => {
    if (!on) return;
    if (e.key === 'ArrowUp') { o.set(o.get() + 0.1); e.preventDefault(); } else if (e.key === 'ArrowDown') { o.set(o.get() - 0.1); e.preventDefault(); }
    else if (e.key === 'Enter' && o.enter) { o.enter(); e.preventDefault(); } else if (e.key === 'Escape') { stop(); }
    sc.st.dirty = true;
  });
  document.addEventListener('pointerdown', (e) => { if (on && !b.contains(e.target)) stop(); });
  return { stop, on: () => on };
}
