// 빌드: src/ 조각과 research/ 원자료를 의존성 없는 단일 index.html로 합친다.
// 실행: node "<주제>/claude-opus-5-5/build.mjs" (Node 내장 모듈만 사용)
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const rd = p => readFileSync(join(here, p), 'utf8');
const json = p => JSON.parse(rd(p));

const { SCENES, sticker, nums, bodyOnly, plain, SURVEY, LINER_HEAD } = await import('./src/content.mjs');
const { stageHTML, coverHTML, linerHTML } = await import('./src/stage.mjs');

const srcDoc = json('research/sources.json');
const spec = json('research/spec.json');
const hand = json('research/handwritten.json');
const D = { sources: srcDoc.sources, unopened: srcDoc.unopened, discarded: srcDoc.discarded, spec, hand, survey: SURVEY };

// ---------- 점검: 멘트·쪽지 분량, 출처 번호 ----------
const errors = [];
const len = s => [...s].length;
let body = 0, notes = 0;
for (const sc of SCENES) {
  if (!sc.line) continue;
  const text = sc.line.map(x => x.t).join(' ');
  const n = len(bodyOnly(text)), all = len(plain(text));
  if (all > sc.limit) errors.push(`${sc.id} 한 줄 ${all}자 > ${sc.limit}자`);
  body += n;
  for (const x of sc.line) for (const s of (x.st && x.st.s) || []) if (!srcDoc.sources.find(o => o.n === s)) errors.push(`${sc.id} 없는 출처 ${s}`);
  if ((sc.notes || []).length > 2) errors.push(`${sc.id} 쪽지 두 줄 초과`);
  for (const t of sc.notes || []) { const k = len(plain(t)); notes += k; if (k > 40) errors.push(`${sc.id} 쪽지 ${k}자 > 40`); }
}
for (const t of LINER_HEAD) { const k = len(t); notes += k; if (k > 40) errors.push(`속지 머리 줄 ${k}자 > 40`); }
for (const c of spec.compare) if (c.why && len(c.why) > 24) errors.push(`A4 이유 라벨 ${c.n} ${len(c.why)}자 > 24`);
if (body > 2000) errors.push(`본문 합계 ${body}자 > 2,000자`);
if (notes > 1000) errors.push(`라벨·쪽지 합계 ${notes}자 > 1,000자`);
if (errors.length) { console.error('녹음 중단:\n' + errors.join('\n')); process.exit(1); }

// ---------- DOM ----------
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
function band(sc) {
  if (!sc.line || !sc.line.length) return '';
  const html = sc.line.map(x => `<span class="sen">${nums(x.t)}${x.st ? ' ' + sticker(x.st) : ''}</span>`).join(' ');
  return `<div class="band-track"><p class="band" data-limit="${sc.limit}">${html}</p></div>`;
}
let pinIndex = 0;
const sections = SCENES.map((sc, i) => {
  const gap = i < SCENES.length - 1 ? `<div class="gap" aria-hidden="true"></div>` : '';
  if (sc.id === 'cover') return `<section class="sc flow cover" id="cover" data-id="cover" style="--h:${sc.h};--hm:${sc.hm}">${coverHTML(D, SCENES)}</section>${gap}`;
  if (sc.id === 'LN') return `<section class="sc flow liner" id="LN" data-id="LN" style="--h:${sc.h};--hm:${sc.hm}" aria-labelledby="LN-t"><h2 id="LN-t" class="lt">케이스 속지</h2>${linerHTML(D)}</section>`;
  pinIndex++;
  const title = sc.leader ? `${sc.title} — ${sc.leader}` : sc.title;
  const numTxt = sc.num ? `<span class="gn" data-g="num">${esc(sc.num)}</span>` : '';
  return `<section class="sc pin${sc.setpiece ? ' setpiece' : ''}${sc.hidden ? ' hiddentrack' : ''}" id="${sc.id}" data-id="${sc.id}" style="--h:${sc.h};--hm:${sc.h * 0.8}" aria-labelledby="${sc.id}-t">
  <div class="stage"><div class="shove">
    <div class="lid" aria-hidden="true"><span>${esc(sc.num || '')}</span><b>${esc(sc.title)}</b></div>
    <h2 class="songnum" id="${sc.id}-t">${numTxt}<span class="tt">${esc(title)}</span></h2>
    ${stageHTML(sc, D)}
    <p class="alt sr" id="${sc.id}-alt" aria-live="off"></p>
    <div class="cuts" aria-hidden="true"></div>
  </div></div>${band(sc)}</section>${gap}`;
}).join('\n');

const DATA = {
  survey: SURVEY,
  sources: srcDoc.sources.map(({ n, title, grade, org, url, date }) => ({ n, title, grade, org, url, date })),
  spec: { cells: spec.cells.map(({ n, name, num, st, value, src, by, unit }) => ({ n, name, num, st, value, src, by, unit })), log: spec.log, tools: spec.tools, platforms: spec.platforms, rack: spec.rack, languages: spec.languages, compare: spec.compare.map(({ n, v, num, ratio, hand, stick, why, src }) => ({ n, v, num, ratio, hand, stick, why, src })), items: spec.items.map(({ n, name, value, src, st }) => ({ n, name, value, src, st })) },
  hand: hand.items.map(({ no, text }) => ({ n: no, text })),
  scenes: SCENES.map(s => ({ id: s.id, kind: s.kind, h: s.h, hm: s.hm || s.h * 0.8, title: s.title, num: s.num, setpiece: !!s.setpiece, hidden: !!s.hidden, leader: s.leader || '', line: (s.line || []).map(x => plain(x.t)), notes: (s.notes || []).map(plain) })),
  build: { body, notes },
};

const css = rd('src/style.css');
const js = ['core.js', 'draw.js', 'surface.js', 'scenes-a.js', 'scenes-b.js', 'ui.js'].map(f => `// ---- ${f}\n` + rd('src/js/' + f)).join('\n');
// 스크롤을 빼앗는 코드가 없는지 점검: wheel·touchmove에 preventDefault, scroll-snap mandatory, 독자가 누르지 않은 scrollTo
{
  const bare = js.replace(/\/\/[^\n]*/g, '');
  const bad = [];
  if (/addEventListener\(\s*['"](wheel|touchmove|mousewheel)['"]/.test(bare)) bad.push('wheel·touchmove 리스너');
  if (/scroll-snap-type\s*:\s*[a-z]+\s+mandatory/.test(css)) bad.push('scroll-snap mandatory');
  if (/scroll-behavior\s*:\s*smooth/.test(css)) bad.push('스무스 스크롤');
  if (bad.length) { console.error('녹음 중단: ' + bad.join(', ')); process.exit(1); }
}

const html = `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>08. 카세트테이프 — 내 기억은 테이프 한 개 길이만큼 · Claude Opus 5.5</title>
<meta name="description" content="Claude Opus 5.5가 녹음한 믹스테이프. 컨텍스트 윈도우, 곧 한 대화에서 붙들 수 있는 길이에 관한 스크롤 장면 스물넷.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Do+Hyeon&family=IBM+Plex+Mono:wght@400;600&family=IBM+Plex+Sans+KR:wght@400;600&family=Nanum+Pen+Script&display=swap">
<style>
${css}
</style>
</head>
<body>
<a class="skip" href="#LN">속지(출처와 녹음 일지)로 건너뛰기</a>
<div class="deck-canvas" aria-hidden="false">
  <canvas id="cv0" role="img" aria-label="원경: 방의 벽과 데크 안쪽"></canvas>
  <canvas id="cv1" role="img" aria-label="중경과 근경: 카세트, 테이프, 헤드"></canvas>
  <canvas id="cv2" role="img" aria-label="보조: 거대한 곡 번호와 숫자를 채우는 테이프 가닥"></canvas>
</div>
<header class="counter" id="counter">
  <button type="button" class="ctr" id="ctr" aria-expanded="false" aria-controls="jlist" aria-label="테이프 카운터. 눌러서 곡 목록 펼치기">
    <span class="drum" data-d="2"><span class="col"></span></span><span class="drum" data-d="1"><span class="col"></span></span><span class="drum" data-d="0"><span class="col"></span></span>
  </button>
  <span class="ctr-scale">1 = 5자</span>
  <p class="sr" id="ctr-live" aria-live="polite"></p>
  <nav class="jlist" id="jlist" hidden aria-label="곡 목록"><ol></ol></nav>
</header>
<main id="tape">
${sections}
</main>
<noscript><p class="nojs">이 테이프는 자바스크립트로 감긴다. 글과 출처는 위에 그대로 있다.</p></noscript>
<script>
window.__D = ${JSON.stringify(DATA)};
${js}
</script>
</body>
</html>
`;

writeFileSync(join(here, 'index.html'), html);
console.log(`index.html ${Math.round(html.length / 1024)}KB · 본문 ${body}자 · 라벨·쪽지 ${notes}자 · 장면 ${SCENES.length}`);
