// 빌드: src/ 조각과 research/ 기록을 의존성 없는 단일 index.html로 합친다.
// 실행: node "31. 단식 증류기 — 「한 회차의 시음 기록부」/claude-opus-5-5/build.mjs"
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = dirname(fileURLToPath(import.meta.url));
const rd = (p) => readFileSync(join(ROOT, p), 'utf8');
const { LINES, CARD, PINTS, LAST, KEYWORDS, EXTRA, DECO2, NOSE_CARD, NOSING } = await import(new URL('./src/copy.mjs', import.meta.url));
const { sceneList } = await import(new URL('./src/table.mjs', import.meta.url));

const fail = [];
const glen = (s) => Array.from(String(s)).length;
const strip = (s) => String(s).replace(/\{\d+(?:,\d+)*\}/g, '');
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ── 검정 기록 ────────────────────────────────────────────────
const ledger = JSON.parse(rd('research/30-ledger.json'));
const items = JSON.parse(rd('research/31-items.json'));
const chalk = JSON.parse(rd('research/00-chalkboard.json'));
const log = JSON.parse(rd('research/40-log.json'));
const tsv = (p) => { const [h, ...rows] = rd(p).trim().split('\n').map((l) => l.split('\t')); return rows.map((r) => Object.fromEntries(h.map((k, i) => [k, r[i]]))); };
const docRows = tsv('research/20-documents.tsv');
const docs = docRows.filter((r) => r.status === '채택').map((r) => ({ n: +r.n, title: r.title, pub: r.publisher, grade: +r.grade, url: r.url, date: r.published_or_updated, read: r.read, note: r.note }));
const dropped = docRows.filter((r) => r.status !== '채택').length;
const queries = tsv('research/10-queries.tsv').length;
const notes = 0; // research/21-injection-check.txt: 병 속 쪽지 0건
if (queries !== log.queries) fail.push(`조회 수 불일치 ${queries} ≠ ${log.queries}`);
if (docs.length !== log.adopted || dropped !== log.discarded) fail.push('전표 수 불일치');
const cell = (n) => ledger.cells[n - 1];

// ── 장면 표 점검 ──────────────────────────────────────────────
const table = sceneList();
const count = (k) => table.filter((r) => r.kind === k).length;
const K = { glass: count('glass'), trans: count('trans'), pipe: count('pipe'), end: count('end') };
if (K.glass !== 16 || K.trans !== 3 || K.pipe !== 12 || K.end !== 3 || table.length !== 34) fail.push('장면 수 ' + JSON.stringify(K));
const sum = (i, f = () => true) => table.filter(f).reduce((a, r) => a + r.len[i], 0);
const HD = sum(0), HM = sum(1), PD = sum(0, (r) => r.kind === 'glass' || r.kind === 'trans'), PM = sum(1, (r) => r.kind === 'glass' || r.kind === 'trans');
if (HD < 7200 || HM < 6200) fail.push(`문서 길이 ${HD}/${HM}`);
if (PD / HD > 0.9 || PM / HM > 0.9) fail.push('핀 비중 90% 초과');
const glasses = table.filter((r) => r.kind === 'glass');
for (let i = 1; i < glasses.length; i++) if (glasses[i].meas.enc === glasses[i - 1].meas.enc) fail.push(`인코딩 겹침 ${glasses[i - 1].id}/${glasses[i].id}`);
for (const r of table) if (r.states && r.alt && r.states.length !== r.alt.length) fail.push(`대체 텍스트 수 ${r.id}`);

// ── 글자 수 ──────────────────────────────────────────────────
let body = 0;
for (const [id, v] of Object.entries(LINES)) {
  const n = v.sents.reduce((a, s) => a + glen(strip(s.t)), 0) + (id === 'S-16' ? glen(CARD) : 0);
  if (n > v.limit) fail.push(`${id} 한 줄 ${n}자 > ${v.limit}`);
  body += n;
}
[80, 40, 20].forEach((lim, i) => { if (glen(PINTS[i + 1]) > lim) fail.push(`S-10 ${i + 2}차 판 ${glen(PINTS[i + 1])}자`); body += glen(PINTS[i + 1]); });
if (glen(LAST) > 20) fail.push('S-11 마지막 문장'); body += glen(LAST);
body += glen(EXTRA.eraser) + 2 * glen(EXTRA.standard) + EXTRA.strands.reduce((a, s) => a + glen(s), 0) + glen(EXTRA.strandFixed) + EXTRA.headspace.reduce((a, s) => a + glen(s), 0);
const LEGEND = {
  v: '「검정 도수」는 검색으로 문서를 띄워 확인한 사실로, 근거 번호와 열람일이 붙는다.',
  n: '「코 기억」은 학습으로 알고 있으나 조사로 확인하지 못한 값이다.',
  s: '「자가 품평」은 증류기 자신의 평가이며 숫자로 바꾸지 않는다.',
  u: '「미검정」은 찾지 못했거나 공개되지 않아 확인할 수 없는 것이다.'
};
body += Object.values(LEGEND).reduce((a, s) => a + glen(s), 0);
body += NOSE_CARD.reduce((a, s) => a + glen(s), 0) + glen(NOSING.how) + [...NOSING.added, ...NOSING.strong].reduce((a, r) => a + glen(r[0]) + glen(r[1]), 0);
if (body > 2000) fail.push(`본문 ${body}자`);

const head = (r) => `${r.point} · <span class="len" data-num="counted">${r.len[0]}</span>svh · 거리${r.dist} · 접사 ${r.macro}회`;
let deco = 0;
for (const r of table) {
  if (r.kind !== 'glass') continue;
  const lines = [head(r).replace(/<[^>]+>/g, '')].concat(DECO2[r.id] ? [DECO2[r.id]] : []);
  if (lines.length > 2) fail.push(`${r.id} 장식 줄 수`);
  for (const l of lines) { if (glen(l) > 40) fail.push(`${r.id} 장식 줄 ${glen(l)}자: ${l}`); deco += glen(l); }
}
if (deco > 1000) fail.push(`장식 줄 ${deco}자`);

// ── 주 수치(거대한 숫자) ─────────────────────────────────────────
const days = (a, b) => (Date.UTC(...b.split('-').map((v, i) => i === 1 ? v - 1 : +v)) - Date.UTC(...a.split('-').map((v, i) => i === 1 ? v - 1 : +v))) / 864e5;
const S = ledger.survey;
const nf = (v) => v.toLocaleString('en-US');
const filled = (n) => cell(n).state === '찬 병';
// 거대한 주 수치 밑의 판정 표시(글자 수에 세지 않는다)
const gvMark = ([, kind, what]) => {
  if (kind === 'verified') { const m = /(\d+)번/.exec(what), c = m ? cell(+m[1]) : null; return c ? `「검정 도수」 ${m[1]}번 · 근거 ${c.src.join('·')} · ${c.read} 열람` : '「검정 도수」'; }
  if (kind === 'derived') return `파생 · ${what}`;
  if (kind === 'counted') return `페이지가 센 값 · ${what}`;
  if (kind === 'log') return `회차 기록 · ${what}`;
  return '「미검정」';
};
const defaultCut = { v1: 2, v2: 10 };
// S-09 목록에 인용한 본류의 숫자가 장부·칠판 값과 같은지
{
  const q = JSON.stringify(NOSING), want = [`'${nf(Math.round(cell(7).v.tokens / cell(14).v.tps))}초'`, `'${cell(6).v.tokens / 10000}만 토큰'`, `'모름 ${chalk.items.filter((i) => i.nose === '모름').length}줄'`];
  for (const w of want) if (!q.includes(w)) fail.push(`S-09 목록 인용 불일치: ${w}`);
}
const MV = {
  days: () => filled(1) ? [`<b>${days(cell(1).v.date, S)}</b><small>일</small>`, 'derived', '조사일 − 1번'] : ['<b>—</b><small>일</small>', 'none', ''],
  unknown: () => [`<b>모름 ${chalk.items.filter((i) => i.nose === '모름').length}</b>`, 'counted', '칠판의 모름 줄'],
  filled: () => [`<small>찬 병</small><b>${ledger.cells.filter((c) => c.state === '찬 병').length}</b><small>/ 28</small>`, 'log', '계량 장부'],
  ctx: () => filled(6) ? [`<b>${cell(6).v.tokens / 10000}만</b><small>토큰</small>`, 'verified', '6번 충전량'] : ['<b>—</b><small>토큰</small>', 'none', ''],
  outTime: () => filled(7) && filled(14) ? [`<b>${nf(Math.round(cell(7).v.tokens / cell(14).v.tps))}</b><small>초</small>`, 'derived', '7번 ÷ 14번'] : ['<b>—</b><small>초</small>', 'none', ''],
  inPrice: () => filled(8) ? [`<b>${cell(8).v.usd}</b><small>USD</small>`, 'verified', '8번 원료값'] : ['<b>—</b>', 'none', ''],
  yield: () => ['<b data-yield="1">—</b><small>%</small>', 'counted', '본류 수율'],
  diff: () => [`<b>다름 ${items.items.filter((i) => i.cmp === '다름').length}</b>`, 'counted', '따름 쪽지'],
  sumScore: () => filled(25) ? [`<b>${cell(25).v.score}</b><small>%</small>`, 'verified', '25번 증류 성적'] : ['<b>—</b>', 'none', ''],
  pints: () => [`<b data-pint="4">${glen(PINTS[3])}</b><small>자</small>`, 'counted', '4차 판 글자 수'],
  cpt: () => filled(22) ? [`<b>${cell(22).v.cpt}</b><small>글자 / 토큰</small>`, 'verified', '22번 방울당 글자'] : ['<b>—</b><small>글자 / 토큰</small>', 'none', ''],
  outIn: () => filled(8) && filled(9) ? [`<b>${cell(9).v.usd / cell(8).v.usd}</b><small>배</small>`, 'derived', '9번 ÷ 8번'] : ['<b>—</b><small>배</small>', 'none', ''],
  ctxRatio: () => filled(6) && filled(11) ? [`<b>${cell(6).v.tokens / cell(11).v.ctx}</b><small>배</small>`, 'derived', '6번 ÷ 11번의 충전량'] : ['<b>—</b><small>배</small>', 'none', ''],
  months: () => { if (!filled(2)) return ['<b>—</b><small>개월</small>', 'none', '']; const [y, m] = cell(2).v.month.split('-').map(Number); const [sy, sm] = S.split('-').map(Number); return [`<b>${(sy - y) * 12 + (sm - m)}</b><small>개월</small>`, 'derived', '조사일 − 2번']; },
  third: () => filled(13) ? [`<b>${cell(13).v.tests[0].score}</b><small>%</small>`, 'verified', '13번 제3자 분석 성적'] : ['<b>—</b>', 'none', ''],
  ratio: () => ['<b data-ratio="1">—</b><small>배</small>', 'counted', '본문 글자 수 ÷ 카드 문장 글자 수']
};

// ── 마크업 ──────────────────────────────────────────────────
const sup = (src) => `<sup class="src">${src.map((n) => `<a href="#src-${n}" data-src="${n}">${n}</a>`).join('·')}</sup>`;
const lineHtml = (t) => esc(t).replace(/\{(\d+(?:,\d+)*)\}/g, (_, g) => sup(g.split(',').map(Number)));
const TULIP = '<svg class="tulip" viewBox="0 0 10 14" aria-hidden="true"><path d="M2 1c-1 3-1 5 1 7 1 1 1 2 1 3v1H2.5v1h5v-1H6v-1c0-1 0-2 1-3 2-2 2-4 1-7z" fill="none" stroke="currentColor" stroke-width="1"/></svg>';
function bands(r) {
  const L = LINES[r.id]; if (!L) return '';
  const sents = L.sents;
  const out = sents.map((s, i) => {
    const pm = r.bands[Math.min(i, r.bands.length - 1)], pmM = r.bandsM ? r.bandsM[Math.min(i, r.bandsM.length - 1)] : pm;
    const bd = 68 + pm * (r.len[0] - 100) - 5, bm = 72 + pmM * (r.len[1] - 100) - 8;
    const hdr = i === 0 ? `<div class="bh"><span class="deco" data-t="deco">${head(r)}<small class="src mkh"> · 페이지가 센 값</small></span><span class="brass" aria-hidden="true">${r.id}</span></div>` : '';
    return `<div class="band" style="--bt-d:${bd.toFixed(1)};--bt-m:${bm.toFixed(1)}">${hdr}<p class="line self" data-t="body">${i === 0 ? `<span class="mk-self">${TULIP}<span class="sr">「자가 품평」 </span></span>` : ''}${lineHtml(s.t)}</p></div>`;
  });
  return `<div class="bands">${out.join('')}</div>`;
}
const GPOS = { 'S-10': 'style="top:3svh" data-fitw="0.3"', 'S-11': 'style="top:3svh" data-fitw="0.36"', 'S-01': 'style="right:auto;left:4vw;top:auto;bottom:16svh"', 'S-04': 'style="right:auto;left:3vw;top:3svh" data-fitw="0.3"', 'S-05': 'style="top:40svh" data-fitw="0.3"', 'S-06': 'style="right:auto;left:3vw;top:3svh" data-fitw="0.26"', 'S-07': 'style="right:auto;left:3vw;top:3svh" data-fitw="0.22"', 'S-08': 'style="right:auto;left:3vw;top:3svh" data-fitw="0.36"', 'S-09': 'style="top:3svh" data-fitw="0.3"', 'S-16': 'style="top:46svh"' };
// 거대한 숫자 III은 덮개 유리 한가운데에 새기고, IV는 마구리 한가운데에 칠한다(유리·통과 함께 움직이는 것은 장면의 gnXf)
const GNX = { 'T-2': { cls: 'ctr' }, 'T-3': { cls: 'ctr' } };
// 이음매: 핀 장면 바로 뒤의 핀 장면(배관 없이 맞붙은 곳). 앞 장면의 p=1 화면과 뒤 장면의 p=0 화면이 같은 그림이라
// 두 무대가 미끄러지며 갈리는 화면 높이 하나를 없애고(뒤 장면을 100svh 겹침) 그만큼을 전환의 핀 길이에 더해 문서 길이를 지킨다
const isPin = (x) => !!x && (x.kind === 'glass' || x.kind === 'trans');
const seamOf = (i) => isPin(table[i]) && isPin(table[i - 1]);
table.forEach((r, i) => { if (seamOf(i) && r.kind !== 'trans' && table[i - 1].kind !== 'trans') fail.push(`${r.id}: 전환 없는 이음매`); });
const extOf = (i) => table[i].kind === 'trans' ? 100 * ((seamOf(i) ? 1 : 0) + (seamOf(i + 1) ? 1 : 0)) : 0;
function sectionHtml(r, i) {
  if (r.kind === 'glass' || r.kind === 'trans') {
    const g = r.gn, mv = r.mv ? MV[r.mv.key]() : null;
    const gcls = r.kind === 'trans' ? ` grp${g.t}` : '';
    const gx = GNX[r.id] || {};
    const gn = `<h2 class="gn${gx.cls ? ' ' + gx.cls : ''}" id="h-${r.id}" data-mat="${g.mat}" data-fill="${g.fill.join(',')}"${g.group ? ' data-rec="1"' : ''}${gx.until ? ` data-until="${gx.until}"` : ''}><span class="gt">${g.t}</span><span class="sr"> ${r.kind === 'trans' ? '전환 ' : ''}${esc(r.name)} — ${esc(r.sub)}</span></h2>`;
    const gv = mv ? `<h3 class="gv" data-mat="${g.mat}" data-fill="${r.mv.fill.join(',')}" data-num="${mv[1]}" data-mark="${esc(gvMark(mv))}" ${GPOS[r.id] || ''}>${mv[0]}<span class="sr"> ${esc(mv[2])} · ${esc(gvMark(mv))}</span></h3>` : '';
    const ex = extOf(i), seam = seamOf(i) ? ' seam' : '';
    return `<section class="sc pin ${r.kind} g${r.grp}${gcls}${seam}" id="${r.id}" style="--hd:${r.len[0]};--hm:${r.len[1]}${ex ? `;--ex:${ex}` : ''}" aria-labelledby="h-${r.id}">
<div class="stage"><div class="gwrap">${gn}${gv}</div><div class="lay"></div></div>${bands(r)}</section>`;
  }
  if (r.kind === 'pipe') return `<section class="sc flow pipe" id="${r.id}" style="--hd:${r.len[0]};--hm:${r.len[1]}" aria-label="배관 구간: ${r.prev}에서 ${r.next}로"><div class="stage"><div class="lay"></div></div></section>`;
  return `<section class="sc flow end" id="${r.id}" style="--hd:${r.len[0]};--hm:${r.len[1]}" aria-labelledby="h-${r.id}"><div class="stage"><div class="lay"></div></div>${endHtml(r)}</section>`;
}
function endHtml(r) {
  if (r.id === 'E-1') {
    const short = docs.length >= 6 && docs.filter((d) => d.grade <= 2).length * 2 >= docs.length ? '모자람 없음: 채택 근거 ' + docs.length + '건, 그 가운데 1·2등급 ' + docs.filter((d) => d.grade <= 2).length + '건' : '근거가 모자람';
    const slips = docs.map((d) => `<li class="slip" id="src-${d.n}" data-slip="${d.n}"><b>${d.n}. ${esc(d.title)}</b><dl><dt>발행</dt><dd>${esc(d.pub)}</dd><dt>등급</dt><dd>${d.grade}등급</dd><dt>주소</dt><dd><a href="${esc(d.url)}" rel="noopener noreferrer">${esc(d.url)}</a></dd><dt>발행·수정</dt><dd>${esc(d.date)}</dd><dt>열람일</dt><dd>${d.read}</dd></dl></li>`).join('');
    const rows = ledger.cells.map((c) => `<tr id="cell-${c.n}"><td>${c.n}</td><td>${esc(c.name)}</td><td>${esc(c.meaning)}</td><td class="v">${esc(c.show)}</td><td>${esc(c.unit)}</td><td>${c.state}</td><td>${c.measurer}</td><td>${sup(c.src)}</td><td>${c.read}</td></tr>`).join('');
    return `<div class="endin"><h2 id="h-E-1" class="sr">근거 철</h2><div class="head-band"><p><b>근거 철</b> · 검정일 ${S}</p><p data-t="body">${EXTRA.standard}</p><p>${short} · 쏟은 병 ${dropped}건 · 병 속 쪽지 ${notes}건</p></div><ol class="slips">${slips}</ol>
<table class="ledger" aria-label="계량 장부 28칸"><thead><tr><th>칸</th><th>장부 칸</th><th>원래 뜻</th><th>값</th><th>단위</th><th>판정</th><th>측정 주체</th><th>근거</th><th>열람일</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  }
  if (r.id === 'E-2') return `<div class="endin"><h2 id="h-E-2" class="sr">회차 집계</h2><div class="tally" id="tally"></div></div>`;
  return `<div class="endin"><h2 id="h-E-3" class="sr">뒷면 표시</h2><div class="backlabel" id="backlabel"></div></div>`;
}
const ROWG = glasses.map((g, i) => `<span class="rg" data-g="${g.id}"><svg viewBox="0 0 20 40" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><clipPath id="rc${i}"><path d="M5 39h10v-1h-4v-9c5-1 7-7 6-16l-2-9H5L3 13c-1 9 1 15 6 16v9H5z"/></clipPath><g clip-path="url(#rc${i})"><rect class="liq" x="0" y="13" width="20" height="17" fill="${g.grp === 4 ? '#d39a3c' : '#b4612e'}" opacity=".8"/></g><line class="dry" x1="3" x2="17" y1="30" y2="30" stroke="#eee6d3" stroke-opacity=".55" stroke-width=".8"/><path class="rim" d="M5 39h10v-1h-4v-9c5-1 7-7 6-16l-2-9H5L3 13c-1 9 1 15 6 16v9H5z" fill="none" stroke="#eee6d3" stroke-opacity=".7" stroke-width="1"/></svg></span>`).join('');
const ORDER = table.filter((r) => r.kind !== 'pipe').map((r) => `<li><a href="#${r.id}" data-go="${r.id}"><b>${r.id.replace('T-1', 'ㄱ').replace('T-2', 'ㄴ').replace('T-3', 'ㄷ')}</b><span>${esc(r.name)}</span></a></li>`).join('');

// ── 데이터와 조립 ─────────────────────────────────────────────
const tableRT = table.map(({ id, kind, grp, name, sub, len, set, point, dist, macro, cam, camM, th, meas, layers, states, alt, prev, next, mv, zoom, bands: b }) => ({ id, kind, grp, name, sub, len, set, point, dist, macro, cam, camM, th, meas, layers, states, alt, prev, next, mv, zoom, bands: b }));
const DATA = { ledger, items, chalk, docs, dropped, notes, log, queries, table: tableRT, copy: { LINES, CARD, PINTS, LAST, KEYWORDS, EXTRA, LEGEND, DECO2, NOSE_CARD, NOSING }, defaultCut, build: { body, deco, HD, HM, PD, PM } };
const json = JSON.stringify(DATA).replace(/</g, '\\u003c');

const jsDir = join(ROOT, 'src/js');
const files = ['00-core.js', '01-data.js', '10-engine.js', '15-ctl.js', '20-draw.js', '30-glyph.js']
  .concat(readdirSync(join(jsDir, 'sc')).filter((f) => f.endsWith('.js')).sort().map((f) => 'sc/' + f))
  .concat(['80-ui.js', '90-static.js', '99-boot.js']);
const js = `(() => {\n'use strict';\n${files.map((f) => `// ▸ ${f}\n` + readFileSync(join(jsDir, f), 'utf8')).join('\n')}\n})();`;

if (fail.length) { console.error('빌드 중단:\n- ' + fail.join('\n- ')); process.exit(1); }
const html = rd('src/page.html')
  .replace('/*@CSS*/', () => rd('src/style.css'))
  .replace('<!--@SECTIONS-->', () => table.map(sectionHtml).join('\n'))
  .replace('<!--@ROW-->', () => ROWG)
  .replace('<!--@ORDER-->', () => ORDER)
  .replace('/*@DATA*/', () => json)
  .replace('/*@JS*/', () => js);
writeFileSync(join(ROOT, 'index.html'), html);
console.log(`index.html ${(html.length / 1024).toFixed(0)} KB · 장면 ${table.length}(잔 ${K.glass}, 전환 ${K.trans}, 배관 ${K.pipe}, 흐름 ${K.end}) · 문서 ${HD}/${HM}svh · 핀 비중 ${(PD / HD * 100).toFixed(1)}%/${(PM / HM * 100).toFixed(1)}% · 본문(빌드 셈) ${body}자 · 장식 줄 ${deco}자`);
