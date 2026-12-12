// 병 선반(다섯 병, 다시 채워지지 않는다)과 의궤의 차례.
const SHELF = { el: null, btns: [], cvs: [], lefts: [], mark: null };
const TOC = { el: null, opener: null, btns: [] };

function bindShelf() {
  SHELF.el = document.getElementById('shelf');
  SHELF.btns = Array.from(SHELF.el.querySelectorAll('.bottle'));
  SHELF.cvs = SHELF.btns.map((b) => b.querySelector('canvas'));
  SHELF.lefts = SHELF.btns.map((b) => b.querySelector('.left'));
  SHELF.mark = SHELF.el.querySelector('.scrollmark');
  SHELF.btns.forEach((b, k) => {
    b.addEventListener('click', () => selectBottle(k, false));
    b.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      selectBottle((k + (e.key === 'ArrowRight' ? 1 : 4)) % 5, true);
    });
  });
  TOC.el = document.getElementById('toc');
  TOC.btns = Array.from(TOC.el.querySelectorAll('button[data-go]'));
  document.querySelectorAll('.toc-open').forEach((b) => b.addEventListener('click', () => tocOpen(b)));
  TOC.el.querySelector('.toc-close').addEventListener('click', () => tocClose());
  TOC.el.addEventListener('click', (e) => { if (!e.target.closest('.toc-in')) tocClose(); });
  TOC.btns.forEach((b) => b.addEventListener('click', () => goPlace(Number(b.dataset.go))));
}

function selectBottle(k, focus) {
  if (S.shelfGone) return;
  S.sel = k;
  shelfDirty = true;
  shelfUpdate();
  if (focus) SHELF.btns[k].focus();
}

// 병 하나: 먹 테두리, 안료의 높이 = 남은 알 ÷ 4,800
function bottleDraw(k) {
  const cv = SHELF.cvs[k];
  if (!cv) return;
  const x = cv.getContext('2d'), W = cv.width, H = cv.height;
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.clearRect(0, 0, W, H);
  const path = () => {
    x.beginPath();
    x.moveTo(W * 0.38, 3); x.lineTo(W * 0.62, 3); x.lineTo(W * 0.62, H * 0.2);
    x.quadraticCurveTo(W * 0.9, H * 0.24, W * 0.9, H * 0.36); x.lineTo(W * 0.9, H - 3); x.lineTo(W * 0.1, H - 3); x.lineTo(W * 0.1, H * 0.36);
    x.quadraticCurveTo(W * 0.1, H * 0.24, W * 0.38, H * 0.2); x.closePath();
  };
  const lv = BOT[k] / 4800;
  if (lv > 0) {
    x.save(); path(); x.clip();
    const top = H - 3 - (H - 6) * 0.82 * lv;
    x.fillStyle = rgb(PAL[k][0]); x.fillRect(0, top, W, H);
    if (k === 4) { x.strokeStyle = 'rgba(39,35,31,.25)'; x.lineWidth = 1; x.beginPath(); x.moveTo(0, top + 0.5); x.lineTo(W, top + 0.5); x.stroke(); }
    x.restore();
  }
  path();
  x.lineWidth = 2; x.strokeStyle = INK_CSS; x.stroke();
}

function shelfUpdate() {
  if (!shelfDirty || !SHELF.el) return;
  shelfDirty = false;
  for (let k = 0; k < 5; k++) {
    bottleDraw(k);
    const v = fmt(BOT[k]);
    if (SHELF.lefts[k].textContent !== v) SHELF.lefts[k].textContent = v;
    const lab = `${PIG_NAME[k]} 병, 남은 알 ${v}${BOT[k] ? '' : ', 빈 병'}`;
    if (SHELF.btns[k].getAttribute('aria-label') !== lab) SHELF.btns[k].setAttribute('aria-label', lab);
    SHELF.btns[k].setAttribute('aria-checked', String(S.sel === k));
    SHELF.btns[k].tabIndex = S.sel === k ? 0 : -1;
  }
  const gone = !!S.shelfGone;
  if (SHELF.el.classList.contains('gone') !== gone) {
    SHELF.el.classList.toggle('gone', gone);
    SHELF.btns.forEach((b) => { b.disabled = gone; });
    if (SHELF.mark) SHELF.mark.disabled = gone;
  }
}

function measureShelf() {
  bottleXs = SHELF.btns.map((b) => { const r = b.getBoundingClientRect(); return r.left + r.width / 2; });
}

// ── 의궤의 차례 ─────────────────────────────────────
function tocOpen(from) {
  if (!TOC.el.hidden) { tocClose(); return; }
  TOC.opener = from || null;
  TOC.el.hidden = false;
  if (SHELF.mark) SHELF.mark.setAttribute('aria-expanded', 'true');
  const here = CUR.i;
  let focusBtn = TOC.btns[0];
  for (const b of TOC.btns) {
    const on = Number(b.dataset.go) === here;
    b.classList.toggle('here', on);
    if (on) { b.setAttribute('aria-current', 'location'); focusBtn = b; } else b.removeAttribute('aria-current');
  }
  focusBtn.focus({ preventScroll: true });
  focusBtn.scrollIntoView({ block: 'nearest' });
}
function tocClose(restore = true) {
  if (TOC.el.hidden) return;
  TOC.el.hidden = true;
  if (SHELF.mark) SHELF.mark.setAttribute('aria-expanded', 'false');
  if (restore && TOC.opener && !TOC.opener.disabled) TOC.opener.focus({ preventScroll: true });
  TOC.opener = null;
}
// 독자가 누른 자리로만 옮긴다(독자가 누르지 않은 scrollTo는 쓰지 않는다)
function goPlace(i) {
  tocClose(false);
  const pl = PL[i];
  if (!pl) return;
  measure();
  window.scrollTo(0, Math.max(0, Math.round(pl.top)));
  const t = pl.stage || pl.el;
  if (!pl.stage) pl.el.tabIndex = -1;
  t.focus({ preventScroll: true });
}
