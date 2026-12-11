// ── 시음 테이블 잔 줄, 순서표, 페이지가 센 값 ───────────────────────────
const ROW = { gl: [], hi: [], open: false };
function initRow() {
  const btn = $('#rowbtn'), ord = $('#order');
  ROW.gl = $$('.rg', btn).map((r) => ({ el: r, sc: E.byId[r.dataset.g], liq: $('.liq', r), dry: $('.dry', r), hi: 0, tr: '', dtr: '', cur: false }));
  const close = () => { ROW.open = false; ord.hidden = true; btn.setAttribute('aria-expanded', 'false'); };
  btn.addEventListener('click', () => { ROW.open = !ROW.open; ord.hidden = !ROW.open; btn.setAttribute('aria-expanded', String(ROW.open)); E.hands++; if (ROW.open) { const a = $('a', ord); a && a.focus(); } });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && ROW.open) { close(); btn.focus(); } });
  ord.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-go]'); if (!a) return;
    e.preventDefault(); const t = document.getElementById(a.dataset.go);
    close(); E.hands++;
    if (t) { t.scrollIntoView({ block: 'start' }); seamSync(window.scrollY); const h = $('h2,[tabindex]', t); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); } }
  });
}
function updateRow() {
  const span = Math.max(1, E.docH - E.H);
  let cur = null;
  for (const g of ROW.gl) {
    const sc = g.sc; if (!sc) continue;
    const P0 = sc.top / span, P1 = (sc.top + sc.h - E.H) / span;
    const L = clamp((E.P - P0) / Math.max(1e-6, P1 - P0));
    if (L > g.hi) g.hi = L;
    // 액면(잔 높이 13-30 사이)과 마른 테 자국(가장 높이 찼던 자리)
    const tr = `scaleY(${L.toFixed(3)})`; if (tr !== g.tr) { g.tr = tr; g.liq.style.transform = tr; }
    const dtr = `translateY(${(-17 * g.hi).toFixed(2)}px)`; if (dtr !== g.dtr) { g.dtr = dtr; g.dry.style.transform = dtr; g.dry.style.opacity = g.hi > 0.01 ? '1' : '0'; }
    if (E.P >= P0 && E.P <= P1 + 1e-4) cur = g;
  }
  for (const g of ROW.gl) { const c = g === cur; if (c !== g.cur) { g.cur = c; g.el.classList.toggle('cur', c); } }
}

// 페이지가 센 값(본문, 장식 줄, 수치, 문서 길이, 손)
function visibleText(n) {
  const c = n.cloneNode(true); $$('.sr,sup,.src', c).forEach((x) => x.remove());
  return c.textContent.replace(/\s+/g, ' ').trim();
}
function countPage() {
  const body = $$('[data-t="body"]').reduce((a, e) => a + glen(visibleText(e)), 0);
  const deco = $$('[data-t="deco"]').reduce((a, e) => a + glen(visibleText(e)), 0);
  const num = { verified: 0, derived: 0, counted: 0, log: 0 };
  for (const e of $$('[data-num]')) if (e.dataset.num in num) num[e.dataset.num]++;
  const macro = D.table.reduce((a, r) => a + (r.macro || 0), 0);
  return {
    glass: $$('section.glass').length, scenes: $$('section.sc').length, trans: $$('section.trans').length, pipes: $$('section.pipe').length, ends: $$('section.end').length,
    body, deco, num, numAll: num.verified + num.derived + num.counted + num.log,
    ratio: E.docH / Math.max(1, E.H), macro, hands: E.hands
  };
}
function fillTally() {
  const t = $('#tally'); if (!t) return;
  const c = countPage(), L = D.log;
  const row = (k, v, what, kind) => `<div data-num="${kind}"><small>${what}</small><br><b>${v}</b> ${k}</div>`;
  t.innerHTML = [
    row('회', L.queries, '뜬 횟수', 'log'), row('건', L.opened, '띄워 읽은 병', 'log'), row('장', L.adopted, '못에 꿴 전표', 'log'), row('건', L.discarded, '쏟은 병', 'log'),
    row('건', L.notes, '병 속 쪽지(따르지 않음)', 'log'), row('칸', L.cellsQueried, '뜬 칸', 'log'), row('칸', L.cellsFilled, '찬 병', 'log'), row('칸', L.cellsEmpty, '빈 병', 'log'),
    row('잔', c.glass, '잔 수 · 페이지가 센 값', 'counted'), row('장면', c.scenes, `장면 수(잔 ${c.glass}, 전환 ${c.trans}, 배관 ${c.pipes}, 흐름 ${c.ends})`, 'counted'),
    row(`자 · ${c.body <= 2000 ? '2,000자 이하' : '2,000자 넘음'}`, nf(c.body), '본문 글자 수', 'counted'),
    row(`자 · ${c.deco <= 1000 ? '1,000자 이하' : '1,000자 넘음'}`, nf(c.deco), '장식 줄 글자 수', 'counted'),
    row(`개(검정 ${c.num.verified}, 파생 ${c.num.derived}, 센 값 ${c.num.counted}, 회차 기록 ${c.num.log})`, c.numAll, '화면의 수치', 'counted'),
    row('배', c.ratio.toFixed(1), '문서 길이(화면 높이의 몇 배)', 'counted'), row('회', c.macro, '접사 수', 'counted'),
    `<div data-num="counted"><small>손님이 쓴 손 수</small><br><b id="hands">${c.hands}</b> 번</div>`
  ].join('');
  E.tally = c;
}
function fillBack() {
  const b = $('#backlabel'); if (!b) return;
  const it1 = ITEM(1), it2 = ITEM(2), c21 = CELL(21);
  const langs = isFilled(21) ? c21.v.list : [];
  b.innerHTML = `<p><b>병 뒷면</b></p>
<p>이 회차를 증류한 모델: <b>${esc(it1.value)}</b>${sup(it1.src)} · 제조장 <b>${esc(it2.value)}</b>${sup(it2.src)} <span class="mk-v">「검정 도수」</span></p>
<p>서체 넷: Gowun Batang(본문) · Nanum Gothic Coding(계기와 숫자) · Gaegu(칠판 분필) · Stardos Stencil(통 스텐실)</p>
<p>색 다섯: <span class="sw" style="background:#14100d"></span>그을음 #14100d · <span class="sw" style="background:#eee6d3"></span>라벨지 #eee6d3 · <span class="sw" style="background:#2b2119"></span>먹 #2b2119 · <span class="sw" style="background:#b4612e"></span>구리 #b4612e · <span class="sw" style="background:#d39a3c"></span>호박 #d39a3c</p>
<p>표기 언어 ${vlab(21, `${langs.length}개 언어`)} (줄 하나 = 언어 하나, 한국어는 영어 점수의 ${c21.v.korean}%)</p>
<ul class="langs">${langs.map((l) => `<li>${esc(l)}</li>`).join('') || '<li>—</li>'}</ul>`;
}
