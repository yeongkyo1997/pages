// ── 불 넣기 ─────────────────────────────────────────────────────────
function modeIsRM() { return matchMedia('(prefers-reduced-motion: reduce)').matches || (window.innerHeight < 500 && window.innerWidth > window.innerHeight); }
function applyMode() {
  const rm = modeIsRM(); const changed = rm !== E.rm; E.rm = rm;
  const de = document.documentElement; de.classList.toggle('rm', rm); de.classList.toggle('cv-on', !rm);
  return changed;
}
function boot() {
  applyMode();
  E.cv = { far: $('#cv-far'), mid: $('#cv-mid'), near: $('#cv-near') };
  for (const L of LAY) E.ctx[L] = E.cv[L].getContext('2d');
  E.W = document.documentElement.clientWidth; E.H = window.innerHeight; E.mob = E.W <= 720;
  pickTier();
  makeScenes();
  initRow();
  layout();
  observe();
  fillBack(); fillTally();
  if (E.rm) renderStatics();
  window.addEventListener('scroll', () => { /* 목표값은 루프가 scrollY에서 읽는다 */ }, { passive: true });
  let lastW = E.W;
  new ResizeObserver(() => { const w = document.documentElement.clientWidth; if (w !== lastW) { lastW = w; relayout(); } }).observe(document.documentElement);
  const onMode = () => { if (applyMode()) { layout(); if (E.rm) renderStatics(); E.force = true; } };
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', onMode);
  window.addEventListener('resize', onMode);
  const fontsDone = () => { E.fontsOK = true; layout(); fillTally(); if (E.rm) renderStatics(); };
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(fontsDone);
  setInterval(() => { const h = $('#hands'); if (h && h.textContent !== String(E.hands)) h.textContent = String(E.hands); }, 500);
  E.ready = true;
  requestAnimationFrame(loop);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
