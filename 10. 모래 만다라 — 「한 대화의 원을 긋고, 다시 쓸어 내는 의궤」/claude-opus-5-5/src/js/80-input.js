// 독자의 손: Pointer Events 한 길. 세로가 섞이는 긋기·붓질·끌기는 '손을 댄' 상태에서만 붙잡는다.
const INP = { pid: null, i: -1, cap: false, upT: -9 };
const ENG_NOTE = '손을 댔다. 놓으려면 Esc, 또는 바깥을 두드린다.';

function engage(i) {
  if (ENG.on && ENG.i === i) return;
  release();
  const pl = PL[i];
  ENG.on = true; ENG.i = i;
  pl.stage.classList.add('engaged');
  const n = pl.stage.querySelector('.engaged-note');
  if (n) n.textContent = ENG_NOTE;
  INP.upT = S.t;
  hit(pl.key + ':engage', 0);
}
function release() {
  if (!ENG.on) return;
  const pl = PL[ENG.i];
  ENG.on = false; ENG.i = -1; ENG.pid = null;
  if (pl && pl.stage) {
    pl.stage.classList.remove('engaged');
    const n = pl.stage.querySelector('.engaged-note');
    if (n) n.textContent = '';
  }
  if (INP.cap && INP.pid !== null && pl && pl.stage) { try { pl.stage.releasePointerCapture(INP.pid); } catch (_) { /* 이미 놓였다 */ } }
  INP.cap = false;
}

const SKIP_SEL = '.hot, .lbl, a, button, details, summary, input, .scroll, .engaged-note';
function bindInput() {
  for (const pl of PL) {
    if (!pl.stage) continue;
    const st = pl.stage, i = pl.i;
    st.addEventListener('pointerdown', (e) => {
      if (E.static || e.button > 0) return;
      if (e.target.closest(SKIP_SEL)) return;
      const R = RIT[pl.key];
      S.lastInput = S.t;
      if (ENG.on && ENG.i !== i) release();
      if (R && R.engage && !(ENG.on && ENG.i === i)) { engage(i); return; }
      if (!R || !R.input) return;
      INP.pid = e.pointerId; INP.i = i; INP.cap = false;
      if (ENG.on && ENG.i === i) { try { st.setPointerCapture(e.pointerId); INP.cap = true; } catch (_) { /* 붙잡지 못하면 그대로 */ } }
      if (R.input.down) R.input.down(e);
    });
    st.addEventListener('pointermove', (e) => {
      if (INP.pid !== e.pointerId || INP.i !== i) return;
      S.lastInput = S.t;
      const R = RIT[pl.key];
      if (R && R.input && R.input.move) R.input.move(e);
    });
    const end = (e) => {
      if (INP.pid !== e.pointerId || INP.i !== i) return;
      INP.pid = null; INP.cap = false; INP.upT = S.t;
      S.lastInput = S.t;
      const R = RIT[pl.key];
      if (R && R.input && R.input.up) R.input.up(e);
    };
    st.addEventListener('pointerup', end);
    st.addEventListener('pointercancel', end);
    st.addEventListener('lostpointercapture', end);
    const note = st.querySelector('.engaged-note');
    if (note) note.addEventListener('click', () => release());
  }
  // 바깥을 두드리면 놓는다
  document.addEventListener('pointerdown', (e) => {
    if (!ENG.on) return;
    const st = PL[ENG.i] && PL[ENG.i].stage;
    if (st && st.contains(e.target) && !e.target.closest('.engaged-note')) return;
    release();
  }, true);
  // 무대의 단추(.hot)
  document.getElementById('rite').addEventListener('click', (e) => {
    const b = e.target.closest('.hot');
    if (b) {
      const pl = PL[Number(b.closest('.place').dataset.i)];
      const R = pl && RIT[pl.key];
      if (R && R.hot) R.hot(b.dataset.k, b);
      S.lastInput = S.t;
      return;
    }
    const row = e.target.closest('.scroll .row');
    if (row) {
      const open = row.getAttribute('aria-expanded') !== 'true';
      row.setAttribute('aria-expanded', String(open));
      const v = row.parentElement.querySelector('.val');
      if (v) v.hidden = !open;
      measureProlog();
      S.lastInput = S.t;
    }
  });
  // 서고 띠의 펼침(r9 토막 등)은 높이만 바꾼다: 다시 잴 것 없음
  document.addEventListener('keydown', (e) => onKey(e, true));
  document.addEventListener('keyup', (e) => onKey(e, false));
}

function onKey(e, down) {
  if (e.key === 'Escape') {
    if (down && !TOC.el.hidden) { tocClose(); e.preventDefault(); return; }
    if (down && ENG.on) { release(); e.preventDefault(); }
    return;
  }
  if (!TOC.el.hidden) return;
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  // 1-5: 안료 고르기
  if (down && /^[1-5]$/.test(e.key) && !e.target.closest('input, textarea')) {
    selectBottle(Number(e.key) - 1, false);
    return;
  }
  // 무대에 초점이 있을 때만 의식으로 보낸다(그 밖의 방향키·Space는 스크롤 그대로)
  const st = e.target.closest && e.target.closest('.stage');
  if (!st || e.target !== st) return;
  const i = Number(st.dataset.i), pl = PL[i], R = RIT[pl.key];
  if (!R || E.static) return;
  S.lastInput = S.t;
  if (down && e.key === 'Enter' && R.engage && !(ENG.on && ENG.i === i)) { engage(i); e.preventDefault(); return; }
  if (R.input && R.input.key) R.input.key(e, down);
}
