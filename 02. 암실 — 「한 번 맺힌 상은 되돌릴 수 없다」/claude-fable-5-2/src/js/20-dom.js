// 문서 뼈대: 공정 행, 상단 띠, 공정표, 벽 게시물. 글자는 처음부터 DOM에 있다.
const CIRC = '①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯';
const snb = (n) => '<button class="sn" type="button" data-s="' + n + '" aria-label="참조 데이터시트 ' + pad2(n) + '번으로 가기">#' + pad2(n) + '</button>';
function markHTML(marks) {
  return (marks || []).map((m) => '<span class="mk">「' + m[0] + '」' + (m[1] && m[1].length ? ' ' + m[1].map(snb).join(' ') + ' · 열람 ' + DAY : '') + '</span>').join(' ');
}
function tagHTML(it) {
  const sh = it.s && it.s.length ? it.s.map(snb).join(' ') : '';
  if (it.k === 's') return '<span class="mk">「시트 대조」 ' + sh + ' · 열람 ' + DAY + (it.w ? ' · ' + esc(it.w) : '') + '</span>';
  if (it.k === 'c') return '<span class="mk">계산값 = ' + esc(it.f) + (sh ? ' · ' + sh + ' · 열람 ' + DAY : '') + '</span>';
  if (it.k === 'n') return '<span class="mk">센 값' + (it.w ? ' · ' + esc(it.w) : '') + '</span>';
  if (it.k === 'p') return '<span class="mk">준비 기록' + (it.w ? ' · ' + esc(it.w) : '') + '</span>';
  return '';
}
function recItem(it) {
  const v = it.dyn ? '<span class="v" data-dyn="' + it.dyn + '">—</span>' : '<span class="v">' + esc(it.v) + '</span>';
  return '<div class="k-' + it.k + '"><span class="l">' + esc(it.l) + '</span> ' + v + (it.u ? ' ' + esc(it.u) : '') + ' ' + tagHTML(it) + '</div>';
}
function lineHTML(r) {
  const units = r.line.replace(/([.,]) /g, '$1\u0001').split('\u0001');
  return '<span class="ln">' + units.map((u) => '<span class="ib">' + esc(u) + '</span>').join(' ') + '</span> ' + markHTML(r.mark);
}
function buildRow(r, i) {
  const sec = el('section', { class: 'row ' + r.kind + (r.set ? ' set' : '') + (r.tr ? ' tr' : ''), id: 'r-' + r.id, 'data-i': i, 'aria-labelledby': 'h-' + r.id });
  sec.style.setProperty('--hd', r.h[0]); sec.style.setProperty('--hm', r.h[1]); if (r.bp != null) sec.style.setProperty('--bp', r.bp);
  if (r.wall) { sec.innerHTML = wallHTML(r); return sec; }
  const hd = '<div class="hd"><span class="tm">' + r.t + '</span><span class="nm">' + r.name + '</span><span class="pl">' + r.place + '</span><ul class="todo" aria-label="작업자 지시">' + r.todo.map((t) => '<li>' + t + '</li>').join('') + '</ul></div>';
  const gt = '<h2 class="gt" id="h-' + r.id + '"><span class="vh">' + r.name + ' </span>' + r.t + '</h2>';
  let gn = '', main = '';
  if (r.num) {
    const n = r.num;
    gn = '<p class="gn" aria-hidden="true"><span class="gv"' + (n.dyn ? ' data-dyn="' + n.dyn + '">—' : '>' + n.v) + '</span><span class="gu">' + n.u + '</span><span class="gf">' + esc(n.l) + (n.f ? ' = ' + esc(n.f) : '') + '</span></p>';
    main = recItem(n);
  }
  const rec = '<details class="rec"><summary>인화 기록' + (r.num ? ' · 주 수치' : '') + '</summary>' + main + r.rec.map(recItem).join('') + '</details>';
  const memos = r.id === 'stripfix' ? '' : '<div class="pmb">' + (r.memo || []).map((m) => '<p class="pm">' + esc(m) + '</p>').join('') + (r.latent ? '<p class="mk">인화지에 잠상으로 실린 한 줄 ' + markHTML(r.mark) + '</p>' : '') + '</div>';
  if (r.kind === 'pin') {
    sec.innerHTML = '<div class="sb">' + gt + gn + '</div><div class="sf"><div class="hit"></div>' + hd + rec + memos +
      '<div class="ctl"></div><p class="mag" aria-hidden="true"></p>' + (r.latent ? '<p class="vh">인화지에 맺히는 문장: <span class="ln">' + esc(r.line) + '</span></p>' : '') + '</div>' +
      (r.line && !r.latent ? '<div class="bt"><p class="band">' + lineHTML(r) + '</p></div>' : '');
  } else {
    sec.innerHTML = '<div class="win"><div class="hit"></div></div><div class="fc">' + gt + hd + rec + memos +
      (r.line ? '<p class="band">' + lineHTML(r) + '</p>' : '') + '<div class="ctl"></div><div class="body"></div></div>' + (gn ? '<div class="gb">' + gn + '</div>' : '');
  }
  return sec;
}
function wallHTML(r) {
  const M = DATA.meta;
  const sw = [['#140707', '암흑의 바탕'], ['#9e2a1f', '안전등'], ['#cfc7bd', '은'], ['#a69c90', '연필'], ['#2a2420', '명실의 바탕'], ['#fffaf0', '인화지의 흰색']]
    .map((c) => '<span class="ib"><i style="background:' + c[0] + '"></i><span class="mono">' + c[0] + '</span> ' + c[1] + '</span>').join(' ');
  const mix = '<article class="post" id="post-mix"><div class="glow"></div><h3>약품 배합표</h3><div class="tw"><table class="t-mix"><thead><tr><th>품목</th><th>용량</th><th>비고</th></tr></thead><tbody>' +
    '<tr><td>서체 = 현상액</td><td>본문 Hahmlet 가변 <span class="ex">300-700</span> · 수치 IBM Plex Mono</td><td>못 받으면 Nanum Myeongjo, 그다음 serif</td></tr>' +
    '<tr><td>색 = 정착액</td><td class="sw6">' + sw + '</td><td>#fffaf0 은 04:45 뒤 인화지의 흰색에만 쓴다</td></tr>' +
    '<tr><td>물 = 코드</td><td class="k-n">외부 라이브러리 <span class="v mono" data-dyn="ext">0</span>g</td><td>스크립트는 이 한 장 안에만 있다 <span class="mk">센 값</span></td></tr>' +
    '<tr><td>원판 = 이 페이지를 쓴 모델</td><td>' + M.model + ' · <span class="mono">' + M.id + '</span> · ' + M.maker + '</td><td>' + markHTML([['시트 대조', [1, 3]]]) + '</td></tr>' +
    '<tr><td>작업자 = 독자</td><td>당신</td><td>손댄 만큼 인화지가 달라진다</td></tr></tbody></table></div></article>';
  const cutsOf = (s) => (s.c.length ? '대조한 컷 ' + s.c.map((n) => CIRC[n - 1]).join(' ') : '') + (s.c.length && s.k.length ? ' · ' : '') + (s.k.length ? '대조한 칸 ' + s.k.join(', ') + '번' : '') + (s.nb ? '이웃 컷의 이름과 출시일' : '');
  const rows = DATA.sheets.map((s) => '<tr class="sr" id="sheet-' + pad2(s.n) + '" tabindex="0" role="button" aria-expanded="false"><td class="n"><i class="pin"></i>' + pad2(s.n) + '</td><td>' + esc(s.t) + '</td><td>' + esc(s.pub) + '</td><td class="n">' + s.g + '등급</td><td class="u"><a href="' + s.url + '" rel="noopener noreferrer">' + s.url + '</a></td><td>' + esc(s.date) + '</td><td class="n">' + DAY + '</td></tr>' +
    '<tr class="more" hidden><td colspan="7">' + cutsOf(s) + '</td></tr>').join('');
  const cells = DATA.cells.map((c) => '<tr class="k-s"><td class="n">' + c.n + '</td><td>' + esc(c.nm) + ' <span class="more">(' + esc(c.og) + ')</span></td><td class="mono">' + esc(c.v) + '</td><td>' + esc(c.u) + '</td><td>「시트 대조」</td><td class="n">' + c.s.map(snb).join(' ') + '</td><td class="n">' + DAY + '</td><td>' + esc(c.w) + '</td><td class="n">' + c.at.join(' · ') + '</td></tr>').join('');
  const ref = '<article class="post" id="post-ref"><h3>참조 데이터시트</h3><p class="hn"><span class="mono">조사일 ' + DAY + '</span> <span class="mk">준비 기록</span><br>이 시트들은 조사일 기준이다. 당신이 이 인화지를 받는 날에는 이미 지난 판일 수 있다.</p>' +
    '<div class="tw"><table class="t-ref"><thead><tr><th>번호</th><th>문서명</th><th>발행 기관</th><th>등급</th><th>URL</th><th>발행일·최종 수정일</th><th>열람일</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
    '<h3 style="margin-top:28px">노출 계산표</h3><div class="tw"><table class="t-cel"><thead><tr><th>번호</th><th>암실 이름 (원래 뜻)</th><th>값</th><th>단위</th><th>판정</th><th>시트 번호</th><th>열람일</th><th>측정 주체</th><th>맺힌 공정 시각</th></tr></thead><tbody>' + cells + '</tbody></table></div>' +
    '<h3 style="margin-top:28px">「미상」으로 둔 컷과 칸</h3><ul class="unk">' + DATA.unknown.map((u) => '<li>' + esc(u[0]) + ' — ' + esc(u[1]) + ' <span class="mk">「미상」</span></li>').join('') + '</ul></article>';
  const P = M.prep;
  const dd = (l, k, tail) => '<dt>' + l + '</dt><dd class="k-n"><span data-dyn="' + k + '">—</span>' + (tail || '') + '</dd>';
  const pp = (l, v, u) => '<dt>' + l + '</dt><dd class="k-p">' + v + (u || '') + '</dd>';
  const log = '<article class="post" id="post-log"><h3>작업 기록</h3><h4>오늘의 작업<i class="ul" id="ul1"></i></h4><dl class="log">' +
    dd('공정 행 수', 'cRows', '행') + dd('장면 수', 'cScenes', '개') + dd('인화될 문장 글자 수', 'cBody', '자') + dd('연필 메모 글자 수', 'cMemo', '자') +
    dd('종류별 수치 개수', 'cKinds') + dd('문서 길이 (문서 높이 ÷ 화면 높이)', 'cLen', '배') + dd('흔든 횟수', 'agit', '번') + dd('초점 오차', 'eps') +
    dd('흑화된 줄 수', 'black', '줄') + dd('물을 간 횟수', 'water', '번') + dd('스포팅 점 (메움 · 과함 · 남김)', 'spotCounts', '점') +
    '</dl><h4>준비 기록<i class="ul" id="ul2"></i></h4><dl class="log">' + pp('조회 수', P.queries, '건') + pp('연 문서 수', P.opened, '건') + pp('채택한 시트 수', P.adopted, '장') + pp('버린 문서 수', P.discarded, '건') +
    pp('계산표의 조회 · 확인 · 빈 칸', P.cellsQ + ' · ' + P.cellsC + ' · ' + P.cellsE, '칸') + '<dt>조사일</dt><dd class="k-p"><span style="position:relative;display:inline-block">' + DAY + '<i class="ul" id="ul3"></i></span></dd></dl>' +
    '<p class="endnote">안전등은 켜 둔다.</p></article>';
  return '<div class="walls"><h2 class="vh" id="h-end">끝: 벽 게시물 3장</h2>' + mix + ref + log + '</div>';
}
function buildDOM() {
  const main = $('#main');
  DATA.rows.forEach((r, i) => main.appendChild(buildRow(r, i)));
  // 작업 지시서: 처음부터 벽에 붙어 있다
  const first = $('#r-prep .sf');
  const ord = el('div', { class: 'lb order', id: 'order' }, '<h1>02. 암실<br><span class="ib">한 번 맺힌 상은</span> <span class="ib">되돌릴 수 없다</span></h1><p>' + DATA.meta.order + '</p><p class="mono">원판 ' + DATA.meta.model + '</p>');
  first.appendChild(ord);
  const st = $('#strip');
  let li = '';
  for (let f = 1; f <= 12; f++) li += '<li data-f="' + f + '"><canvas width="64" height="42" role="img" aria-label="프레임 ' + pad2(f) + ': 아직 찍히지 않음"></canvas><span>' + pad2(f) + '</span></li>';
  st.innerHTML = '<button class="clip" type="button" aria-expanded="false" aria-controls="chart" aria-label="공정표 펴기">공정<br>표</button><span class="edge">공정 시각</span><ol aria-label="밀착 인화 프레임 12칸">' + li + '</ol><p class="pm">' + DATA.rows[3].memo[0] + '</p>';
  $('#chart').innerHTML = DATA.rows.map((r, i) => '<button type="button" data-go="' + i + '"><span class="tm">' + r.t + '</span>' + r.name + '</button>').join('');
  document.addEventListener('click', (e) => {
    let b = e.target.closest ? e.target.closest('.sn') : null;
    if (!b && e.target.closest && !e.target.closest('button,a,summary,[role=slider],.sr')) {   // 글 속 번호는 작다. 손 닿는 범위를 44px 로 넓혀 가장 가까운 번호를 고른다
      const host = e.target.closest('.rec,.band,.lb,.card,.drymemo,.fc,.post,.tw');
      if (host) { let best = 23; host.querySelectorAll('.sn').forEach((q) => { const r = q.getBoundingClientRect(); if (!r.width) return; const dx = Math.abs(e.clientX - (r.left + r.right) / 2), dy = Math.abs(e.clientY - (r.top + r.bottom) / 2); if (dx <= 22 && dy <= 22 && Math.max(dx, dy) < best) { best = Math.max(dx, dy); b = q; } }); }
    }
    if (b) { e.preventDefault(); e.stopPropagation(); gotoSheet(+b.dataset.s); }
  });
  $$('.sr').forEach((tr) => {
    const tog = () => { const m = tr.nextElementSibling, open = m.hidden; m.hidden = !open; tr.setAttribute('aria-expanded', open ? 'true' : 'false'); };
    tr.addEventListener('click', (e) => { if (!e.target.closest('a')) tog(); });
    tr.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tog(); } });
  });
  if (window.innerWidth > 720) $$('.rec').forEach((d) => { d.open = true; });
}
function gotoSheet(n) {
  const tr = $('#sheet-' + pad2(n)); if (!tr) return;
  tr.nextElementSibling.hidden = false; tr.setAttribute('aria-expanded', 'true');
  tr.scrollIntoView({ block: 'center' }); tr.focus({ preventScroll: true });
}
// 센 값: 페이지가 스스로 센다
const COUNT = {};
function countAll() {
  const len = (s) => Array.from(s).length;
  COUNT.rows = $$('.row').filter((s) => !s.classList.contains('tr') && s.id !== 'r-end').length;
  COUNT.scenes = $$('.row').filter((s) => s.id !== 'r-end').length + $$('.post').length;
  COUNT.body = $$('.ln').reduce((a, e) => a + len(e.textContent), 0);
  COUNT.memo = $$('.pm').reduce((a, e) => a + len(e.textContent), 0);
  COUNT.kinds = ['s', 'c', 'n', 'p'].map((k) => $$('.k-' + k).length);
  COUNT.ext = $$('script[src]').length;
}
function dynVal(k) {
  const sp = spotTally();
  switch (k) {
    case 'sheets': return String(ST.sheets.length);
    case 'cutsSeen': return String(ST.cuts.length);
    case 'dust': return String(ST.dust);
    case 'framesDone': return String(framesDone());
    case 'loupe': return String(ST.loupe.length);
    case 'eps': return ST.eps.toFixed(2);
    case 'masks': return String(ST.masks.filter(Boolean).length);
    case 'agit': return String(ST.agit);
    case 'diverge': return String(divergeAt() + 1);
    case 'steps': return String(ST.steps.length);
    case 'maxDiff': return CMP.max.toFixed(2);
    case 'mism': return String(CMP.mism);
    case 'stepsAll': return String(DATA.compare.length);
    case 'butted': return String(ST.butted ? DATA.compare.length : 0);
    case 'fixCounts': return ST.fix.filter((s) => s === 2).length + ' · ' + ST.fix.filter((s) => s === 3).length + ' · ' + ST.rew.filter((w) => w.s === 2).length;
    case 'black': return String(ST.fix.filter((s) => s === 3).length);
    case 'water': return String(ST.water);
    case 'unrolled': return String(ST.unrolled.length);
    case 'spots0': return String(ST.dust);
    case 'spotMain': return sp[0] + ' · ' + sp[2];
    case 'spotCounts': return sp[0] + ' · ' + sp[1] + ' · ' + sp[2];
    case 'cRows': return String(COUNT.rows);
    case 'cScenes': return String(COUNT.scenes);
    case 'cBody': return nf(COUNT.body);
    case 'cMemo': return nf(COUNT.memo);
    case 'cKinds': return '시트 값 ' + COUNT.kinds[0] + ' · 계산값 ' + COUNT.kinds[1] + ' · 센 값 ' + COUNT.kinds[2] + ' · 준비 기록 ' + COUNT.kinds[3];
    case 'cLen': return COUNT.len ? COUNT.len.toFixed(1) : '—';
    case 'ext': return String(COUNT.ext || 0);
  }
  return '—';
}
function spotTally() {
  const s = ST.spots || []; let a = 0, b = 0, c = 0;
  s.forEach((q) => { if (q.st === 1) a++; else if (q.st === 2) b++; else c++; });
  if (!ST.spots) c = ST.dust;
  return [a, b, c];
}
function divergeAt() {
  const A = DATA.test.a.map((s) => Array.from(s)); let i = 0;
  for (;;) { const ch = A[0][i]; if (ch == null || !A.every((a) => a[i] === ch)) return i; i++; }
}
// 대조 시험 띠의 셈: d = 편집 거리 ÷ 긴 쪽 글자 수, 숫자 단은 |암기 − 시트| ÷ 시트
const CMP = { d: [], diff: [], max: 0, maxI: 0, mism: 0 };
(function () {
  DATA.compare.forEach((c, i) => {
    const d = lev(c.m, c.v) / Math.max(Array.from(c.m).length, Array.from(c.v).length);
    let diff = d;
    if (c.num) { const a = parseFloat(c.m.replace(/,/g, '')), b = parseFloat(c.v.replace(/,/g, '')); diff = Math.abs(a - b) / b; }
    CMP.d.push(d); CMP.diff.push(diff);
    if (d > 0) CMP.mism++;
    if (diff > CMP.max) { CMP.max = diff; CMP.maxI = i; }
  });
})();
let dynDirty = true;
function touch() { dynDirty = true; if (typeof wake === 'function') wake(); }
function refreshDyn() {
  dynDirty = false;
  $$('[data-dyn]').forEach((e) => { const v = dynVal(e.dataset.dyn); if (e.textContent !== v) { e.textContent = v; if (e.classList.contains('gv') && typeof giantDirty === 'function') giantDirty(); } });
}
