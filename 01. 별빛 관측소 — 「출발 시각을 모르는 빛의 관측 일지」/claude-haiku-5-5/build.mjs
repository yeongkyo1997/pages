// Build script: assembles the single-file page from src/ and research/.
// Derived values and record counts are recomputed here from research/*.
// The build stops if a recomputed value differs from the expected value.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const at = (...p) => path.join(here, ...p);
const read = (p) => fs.readFileSync(at(p), 'utf8');

// The model name and identifier shown on the page. Change them here only.
const MODEL = 'Claude Haiku 5.5';
const MODEL_ID = 'claude-haiku-5-5';

const css = read('src/style.css');
const bodyTpl = read('src/body.html');
const engineJs = read('src/engine.js');
const scenesJs = read('src/scenes.js');
const sourcesDoc = JSON.parse(read('research/성표.json'));
const cellsDoc = JSON.parse(read('research/측광대장.json'));
const logLines = read('research/조회기록.jsonl')
  .split('\n')
  .filter((l) => l.trim())
  .map((l) => JSON.parse(l));

const SOURCES = sourcesDoc.sources;
const CELLS = cellsDoc.cells;
const ACCESSED = sourcesDoc.accessed;
const TODAY = [2026, 12, 11]; // survey date given by the run environment

const cell = (n) => {
  const c = CELLS.find((x) => x.n === n);
  if (!c) throw new Error(`cell ${n} missing`);
  return c;
};
const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const utc = (y, m, d) => Date.UTC(y, m - 1, d);
const days = (a, b) => Math.round((utc(...b) - utc(...a)) / 864e5);
const round1 = (x) => Math.round(x * 10) / 10;

// ---- derived values -------------------------------------------------------
const D = {
  c1c2: days([2026, 6, 1], [2026, 10, 7]), // cell 1 - cell 2 (first day of month)
  c1c2end: days([2026, 6, 30], [2026, 10, 7]), // same, end-of-month convention
  c1c4: days([2025, 10, 15], [2026, 10, 7]), // cell 1 - cell 4
  c3c1: days([2026, 10, 7], [2027, 10, 7]), // cell 3 (lower bound) - cell 1
  c9c8: round1(cell(9).num / cell(8).num), // output / input price
  c6c7: round1(cell(6).num / cell(7).num), // context / max output (7.8125 shown as 7.8)
  c6c11: round1(cell(6).num / cell(11).num[0]), // context now / context before
  disc: Math.round((1 - cell(10).num.cache_read / cell(8).num) * 100), // cache discount
  c22: cell(22).num,
  todayc2: days([2026, 6, 1], TODAY), // survey date - cell 2
  todayc1: days([2026, 10, 7], TODAY), // survey date - cell 1
  c1first: days([2026, 6, 30], [2026, 10, 7]), // cell 1 - earliest family release (Sonnet 5)
  seal: cell(24).num, // unpublished values (derived count)
};
const EXPECT = { c1c2: 128, c1c2end: 99, c1c4: 357, c3c1: 365, c9c8: 5, c6c7: 7.8, c6c11: 5, disc: 90, c22: 2.5, todayc2: 193, todayc1: 65, c1first: 99, seal: 3 };
for (const [k, v] of Object.entries(EXPECT)) {
  if (D[k] !== v) throw new Error(`derived ${k}: got ${D[k]}, expected ${v}`);
}

// ---- record counts ----------------------------------------------------------
const searches = logLines.filter((l) => l.kind === 'search');
const opens = logLines.filter((l) => l.kind === 'open');
const extracts = logLines.filter((l) => l.kind === 'extract');
const C = {
  requests: searches.length + opens.length,
  searches: searches.length,
  opens: opens.length,
  agentOpens: opens.filter((l) => l.agent === 'web-fetch').length,
  shellOpens: opens.filter((l) => l.agent !== 'web-fetch').length,
  extracts: extracts.length,
  docs: SOURCES.length,
  adopted: SOURCES.length,
  failed: opens.filter((l) => l.adopted === false && /실패/.test(l.note || '')).length,
  dropped: opens.filter((l) => l.adopted === false && !/실패/.test(l.note || '')).length,
  instr:
    searches.filter((l) => l.instruction_in_result).length +
    opens.filter((l) => l.instruction_in_doc).length,
  obs: CELLS.filter((c) => c.observed).length,
  conf: CELLS.filter((c) => c.observed && c.value !== null).length,
  blank: CELLS.filter((c) => c.observed && c.value === null).length,
  g1: SOURCES.filter((s) => s.grade === 1).length,
  g2: SOURCES.filter((s) => s.grade === 2).length,
  g3: SOURCES.filter((s) => s.grade === 3).length,
  bench: Object.keys(cell(12).num).length + Object.keys(cell(13).num).length,
};
const EXPECT_C = {
  requests: 46, searches: 18, opens: 28, agentOpens: 12, shellOpens: 16, extracts: 1,
  docs: 17, adopted: 17, failed: 1, dropped: 0, instr: 24, obs: 28, conf: 27, blank: 1,
  g1: 15, g2: 1, g3: 1, bench: 7,
};
for (const [k, v] of Object.entries(EXPECT_C)) {
  if (C[k] !== v) throw new Error(`count ${k}: got ${C[k]}, expected ${v}`);
}
// every observed cell must be cited by at least one logged request
const citedCells = new Set(logLines.flatMap((l) => l.cells || []));
const uncited = CELLS.filter((c) => c.observed && !citedCells.has(c.n)).map((c) => c.n);
if (uncited.length) throw new Error(`observed but never queried: ${uncited.join(',')}`);

// which nights draw each ledger cell (for the reference table)
const DRAWN = {
  1: ['1', '2', '4', '5', '10', '마지막'], 2: ['1', '6', '7', '10', '11', '마지막'], 3: ['2', '3'],
  4: ['2'], 5: ['5'], 6: ['4', '6'], 7: ['4', '6'], 8: ['3'], 9: ['3'], 10: ['3'], 11: ['4'],
  12: ['8'], 13: ['8'], 14: ['9'], 15: ['9'], 16: ['12'], 17: ['4'], 18: ['4', '9'], 19: ['4'],
  20: ['4'], 21: ['4'], 22: ['4'], 23: ['12'], 24: ['12'], 25: ['1'], 26: ['5', '7'], 27: ['7'],
  28: ['2'], 29: ['1', '7'],
};
const drawnText = (n) => (DRAWN[n] || []).map((x) => (x === '마지막' ? x : `제${x}야`)).join(' · ') || '—';

// ---- text helpers -----------------------------------------------------------
const DTEXT = {
  c1c2: `${D.c1c2}일`,
  c1c2end: `${D.c1c2end}일`,
  c1c4: `${D.c1c4}일`,
  c3c1: `${D.c3c1}일`,
  c9c8: `${D.c9c8}배`,
  c6c7: `${D.c6c7}배`,
  c6c11: `${D.c6c11}배`,
  disc: `${D.disc}%`,
  c22: `${D.c22}`,
  todayc2: `${D.todayc2}일`,
  todayc1: `${D.todayc1}일`,
  c1first: `${D.c1first}일`,
  seal: `${D.seal}`,
};
// values the page counts itself (listed in the back notes)
const COUNT_KEYS = ['n3-ratio', 'n4-count', 'n9-T', 'n11-count', 'n12-rms'];
// record counts that the ledger and the back notes print
const MAKE_KEYS = ['requests', 'searches', 'opens', 'docs', 'adopted', 'dropped', 'instr', 'obs', 'conf', 'blank', 'g1', 'g2', 'g3'];
const CTEXT = {
  requests: C.requests,
  searches: C.searches,
  opens: C.opens,
  docs: C.docs,
  adopted: C.adopted,
  dropped: C.dropped,
  instr: C.instr,
  obs: C.obs,
  conf: C.conf,
  blank: C.blank,
  g1: C.g1,
  g2: C.g2,
  g3: C.g3,
  bench: C.bench,
  date: ACCESSED,
  numsObs: C.conf,
  numsDer: Object.keys(DTEXT).length,
  numsCount: COUNT_KEYS.length,
  numsMake: MAKE_KEYS.length,
  nums: C.conf + Object.keys(DTEXT).length + COUNT_KEYS.length + MAKE_KEYS.length,
  // filled after the body is measured
  recChars: '⟦REC⟧',
  decoChars: '⟦DECO⟧',
  scenes: '⟦SCENES⟧',
  nights: '⟦NIGHTS⟧',
};

const TAG_S = (list) =>
  `<span class="tag t-s" title="열람일 ${esc(ACCESSED)}">성표 대조 ${list
    .split(',')
    .map((n) => `<a href="#src-${n.trim()}">S${n.trim()}</a>`)
    .join(' ')}</span>`;
const JUDGE_CLASS = { '성표 대조': 't-s', '육안 기억': 't-m', '자기 평가': 't-e', '관측되지 않음': 't-x' };
const judgeTag = (j) => `<span class="tag ${JUDGE_CLASS[j] || 't-x'}">${esc(j)}</span>`;

const valueText = (c) => (c.value === null ? '( )' : esc(c.value));
const numText = (c) => {
  if (typeof c.num !== 'number') throw new Error(`cell ${c.n} has no single number`);
  return String(c.num).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
};

// 2nd-line members of the 'cohort' cell: "Name date · ..." from cell 26
function membersInline() {
  const c26 = cell(26);
  const items = c26.value
    .replace(/^\d+건:\s*/, '')
    .split(' · ')
    .map((seg) => {
      const m = seg.match(/^(.+) (\d{4}-\d{2}-\d{2})$/);
      if (!m) throw new Error(`member segment not parsed: ${seg}`);
      return { name: m[1], date: m[2] };
    });
  if (items.length !== c26.num) throw new Error(`cell 26 lists ${items.length}, expected ${c26.num}`);
  const selfName = MODEL.replace(/^Claude /, '');
  return items
    .map((it) => `${esc(it.name)} ${it.date}${it.name === selfName ? ' (나)' : ''}`)
    .join(' · ');
}

function fillBody(tpl) {
  let out = tpl;
  out = out.replace(/\[\[S:([\d,\s]+)\]\]/g, (_, list) => TAG_S(list));
  out = out.replace(/\[\[M\]\]/g, () => judgeTag('육안 기억'));
  out = out.replace(/\[\[E\]\]/g, () => judgeTag('자기 평가'));
  out = out.replace(/\[\[X\]\]/g, () => judgeTag('관측되지 않음'));
  out = out.replace(/\{\{V:(\d+)\}\}/g, (_, n) => valueText(cell(Number(n))));
  out = out.replace(/\{\{N:(\d+)\}\}/g, (_, n) => numText(cell(Number(n))));
  out = out.replace(/\{\{D:(\w+)\}\}/g, (_, k) => {
    if (!(k in DTEXT)) throw new Error(`unknown derived token ${k}`);
    return DTEXT[k];
  });
  out = out.replace(/\{\{C:(\w+)\}\}/g, (_, k) => {
    if (!(k in CTEXT)) throw new Error(`unknown count token ${k}`);
    return esc(CTEXT[k]);
  });
  out = out.replace(/\{\{MODEL\}\}/g, () => esc(MODEL));
  out = out.replace(/\{\{MODEL_ID\}\}/g, () => esc(MODEL_ID));
  out = out.replace(/\{\{MEMBERS\}\}/g, () => membersInline());
  out = out.replace(/\{\{CELLS_TABLE\}\}/g, () => cellsTable());
  out = out.replace(/\{\{SOURCES_LIST\}\}/g, () => sourcesList());
  out = out.replace(/\{\{QUERY_LIST\}\}/g, () => queryList());
  if (/\{\{[A-Z_]+[:}]/.test(out) || /\[\[[SMEX][:\]]/.test(out)) throw new Error('unreplaced token left in body');
  return out;
}

function cellsTable() {
  const rows = CELLS.map((c) => {
    const srcs = c.src.map((n) => `<a href="#src-${n}">S${n}</a>`).join(' ');
    const val = c.value === null ? '( )' : esc(c.value);
    const name = `${esc(c.name)}${c.derived ? ' (파생)' : ''}<span class="sub">${esc(c.orig)}</span>`;
    const judge = judgeTag(c.judge);
    return `<tr id="cell-${c.n}"><th scope="row" data-h="칸">${c.n}</th><td data-h="대장의 칸">${name}</td><td class="v" data-h="값">${val}</td><td data-h="단위">${esc(c.unit)}</td><td data-h="판정">${judge}</td><td data-h="성표">${srcs}</td><td data-h="열람일">${esc(ACCESSED)}</td><td data-h="측정 주체">${esc(c.measurer)}</td><td data-h="그려진 밤">${esc(drawnText(c.n))}</td></tr>`;
  }).join('\n');
  return `<div class="tablewrap"><table class="cells"><caption>측광 대장 스물아홉 칸 (칸 24는 파생)</caption><thead><tr><th scope="col">칸</th><th scope="col">대장의 칸</th><th scope="col">값</th><th scope="col">단위</th><th scope="col">판정</th><th scope="col">성표</th><th scope="col">열람일</th><th scope="col">측정 주체</th><th scope="col">그려진 밤</th></tr></thead><tbody>\n${rows}\n</tbody></table></div>`;
}

function sourcesList() {
  return `<ol class="sources">\n${SOURCES.map((s) => {
    const instr = s.instruction_in_doc ? '문서 속 지시를 만남 (따르지 않음)' : '지시 없음';
    return `<li id="src-${s.no}"><strong>S${s.no}</strong> ${esc(s.title)}<br>발행 기관 ${esc(s.publisher)} · 등급 ${s.grade} · 발행일 ${esc(s.date)} · 열람일 ${esc(s.accessed)} · ${instr}<br><a href="${esc(s.url)}" rel="noopener noreferrer">${esc(s.url)}</a><br><em>${esc(s.note)}</em></li>`;
  }).join('\n')}\n</ol>`;
}

// Representative 12 lines of the request log; the rest as a count.
function queryList() {
  const reqs = logLines.filter((l) => l.kind === 'search' || l.kind === 'open');
  const shown = reqs.slice(0, 12);
  const rows = shown.map((l) => {
    if (l.kind === 'search') {
      const res = (l.result || l.note || '').slice(0, 60);
      return `<li><span class="q">${esc(l.query)}</span> <span class="r">${esc(res)}</span></li>`;
    }
    const res = l.adopted === false ? (/실패/.test(l.note || '') ? '열람 실패' : '버림') : '채택';
    return `<li><span class="q">열람 · ${esc(l.publisher || '')}</span> <span class="r">${res}</span></li>`;
  });
  const more = reqs.length - shown.length;
  return `<ol class="queries">${rows.join('')}${more > 0 ? `<li class="more">외 ${more}건</li>` : ''}</ol>`;
}

// ---- body text and record counts -------------------------------------------
// 기록 = elements with class "rec" (p, dd, li); 장식 = class "deco". Tags and numbers are not counted.
const textOf = (html) =>
  html
    .replace(/<span class="tag[^"]*">[\s\S]*?<\/span>/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/&[a-z]+;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
const classChars = (html, cls) => {
  const re = new RegExp(`<(p|dd|li)\\b[^>]*\\bclass="[^"]*\\b${cls}\\b[^"]*"[^>]*>([\\s\\S]*?)<\\/\\1>`, 'g');
  let n = 0;
  for (const m of html.matchAll(re)) n += textOf(m[2]).length;
  return n;
};

let body = fillBody(bodyTpl);
const recChars = classChars(body, 'rec');
const decoChars = classChars(body, 'deco');
if (recChars > 2000) throw new Error(`record text ${recChars} chars exceeds 2000`);
if (decoChars > 1000) throw new Error(`decor text ${decoChars} chars exceeds 1000`);
if (recChars < 900 || recChars > 1600) console.warn(`note: record text ${recChars} chars is outside the recommended 900-1600`);
const scenesN = (body.match(/data-sec="/g) || []).length;
const nightsN = (body.match(/data-night="/g) || []).length;
body = body
  .replace('⟦REC⟧', () => String(recChars))
  .replace('⟦DECO⟧', () => String(decoChars))
  .replace('⟦SCENES⟧', () => String(scenesN))
  .replace('⟦NIGHTS⟧', () => String(nightsN));
if (/⟦/.test(body)) throw new Error('count placeholder left in body');
if (scenesN !== 30) throw new Error(`expected 30 scroll scenes, found ${scenesN}`);
if (nightsN !== 12) throw new Error(`expected 12 nights, found ${nightsN}`);

const RESEARCH = {
  accessed: ACCESSED,
  cells: CELLS.map((c) => ({ n: c.n, name: c.name, value: c.value, num: c.num, iso: c.iso || null, observed: !!c.observed, judge: c.judge, src: c.src })),
  sources: SOURCES.map((s) => ({ no: s.no, grade: s.grade, title: s.title, url: s.url, date: s.date })),
  derived: D,
  counts: C,
  build: { recChars, decoChars, scenes: scenesN, nights: nightsN },
};
const json = JSON.stringify(RESEARCH).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');

const html = `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>01. 별빛 관측소 — 「출발 시각을 모르는 빛의 관측 일지」</title>
<meta name="description" content="관측 대상은 AI 언어 모델 자신. 성표 대조와 판정 표시를 달아 쓴 인터랙티브 관측 일지.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Nanum+Pen+Script&family=Noto+Serif+KR:wght@400;700&family=Space+Mono:wght@400;700&display=swap" rel="stylesheet">
<style>
${css}
</style>
</head>
<body>
<canvas id="sky" role="img" aria-label="관측 하늘. 화면 상태는 아래 본문 설명과 같다."></canvas>
${body}
<canvas id="mini" width="10" height="10" role="img" aria-label="하단 미니 성도. 관측한 별 수는 아래 이름 칸 옆에 적혀 있다."></canvas>
<script>window.RESEARCH = ${json};</script>
<script>
${engineJs}
</script>
<script>
${scenesJs}
</script>
</body>
</html>
`;

// The page must not read a clock for the survey or observation dates.
if (/new Date|Date\.now|Date\(\)/.test(html.replace(/window\.RESEARCH = [\s\S]*?;<\/script>/, ''))) {
  throw new Error('page code reads a clock; remove Date usage');
}
fs.writeFileSync(at('index.html'), html);

console.log('built index.html');
console.log(`bytes: ${Buffer.byteLength(html)}`);
console.log(`record chars (rec): ${recChars}; decor chars (deco): ${decoChars}; scenes: ${scenesN}; nights: ${nightsN}`);
console.log('derived:', JSON.stringify(D));
console.log('counts:', JSON.stringify(C));
