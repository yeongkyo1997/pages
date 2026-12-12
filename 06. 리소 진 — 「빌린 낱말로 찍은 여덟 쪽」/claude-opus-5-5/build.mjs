// 빌드: src 조각과 research 원자료를 의존성 없는 index.html 한 장으로 합친다.
// 실행: node build.mjs (어느 디렉터리에서든). Node 내장 모듈만 씀.
// 글자 한도를 넘으면 index.html을 안 쓰고 멈춘다(상한을 넘으면 내보내지 말고 줄여).
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import vm from 'node:vm';

const here = new URL('./', import.meta.url);
const rd = p => readFileSync(new URL(p, here), 'utf8');
const errs = [];
const fail = m => errs.push(m);
const chars = s => [...(s || '')].length;

/* 스크립트 순서 */
const ORDER = ['01-text', '02-core', '03-engine', '04-kit', '10-c1', '11-c1', '20-c2', '21-c2', '30-c3', '31-c3', '32-c3', '40-end', '41-end', '90-boot'];

/* 1) 기억 판 원고(조사 전에 써 둔 것)가 그대로인지 */
const memRaw = rd('research/memory.json');
const memWant = rd('research/memory.sha256').trim().split(/\s+/)[0];
const memGot = createHash('sha256').update(memRaw).digest('hex');
if (memWant !== memGot) fail(`research/memory.json 해시가 조사 전 기록과 다름 (${memGot})`);

const DATA = {
  memory: JSON.parse(memRaw),
  values: JSON.parse(rd('research/values.json')),
  sources: JSON.parse(rd('research/sources.json')),
  queries: JSON.parse(rd('research/queries.json'))
};

/* 2) 지면 글 한도 */
const ctx = {};
vm.createContext(ctx);
vm.runInContext(rd('src/01-text.js') + '\n;this.TXT = TXT;', ctx, { filename: '01-text.js' });
const TXT = ctx.TXT;
const SET = new Set(['c1-cover', 'c2-p3', 'c2-p45', 'fold']);
const GAP = new Set(['gap1', 'gap2', 'gap3', 'last']); /* 사이 장면과 맨 뒷장 띠지는 없거나 30자 이하 */
let band = 0, bandMax = 0;
for (const [k, s] of Object.entries(TXT.band)) {
  const n = chars(s), lim = SET.has(k) ? 120 : GAP.has(k) ? 30 : 60;
  band += n; bandMax = Math.max(bandMax, n);
  if (n > lim) fail(`띠지 ${k}: ${n}자 > ${lim}자`);
}
if (band > 2000) fail(`띠지 합계 ${band}자 > 2,000자`);
let plate = 0, plateLines = 0, plateMax = 0;
for (const [k, lines] of Object.entries(TXT.plate)) {
  if (lines.length > 2) fail(`판 문구 ${k}: ${lines.length}줄 > 2줄`);
  for (const [s] of lines) { const n = chars(s); plate += n; plateLines++; plateMax = Math.max(plateMax, n); if (n > 40) fail(`판 문구 ${k}: ${n}자 > 40자 「${s}」`); }
}
if (plate > 1000) fail(`판 문구 합계 ${plate}자 > 1,000자`);
const smp = TXT.sample, fixes = new Set();
smp.fix.forEach(f => Object.values(f).forEach(s => s && fixes.add(s)));
const sample = chars(smp.orig) + chars(smp.mine) + smp.ans.reduce((a, s) => a + chars(s), 0) + [...fixes].reduce((a, s) => a + chars(s), 0);
if (sample > 500) fail(`견본 글 ${sample}자 > 500자`);
const nDocs = new Set(DATA.queries.batches.flatMap(b => b.opened)).size;
TXT.thanks.forEach(s => { const t = s.replace('{D}', String(nDocs)); if (chars(t) > 24) fail(`thanks 줄 ${chars(t)}자 > 24자 「${t}」`); });
if (TXT.thanks.length !== 5) fail(`thanks 줄 수 ${TXT.thanks.length} ≠ 5`);

/* 3) 합치기 */
const style = rd('src/style.css');
const script = ORDER.map(n => `/* ═══ ${n}.js ═══ */\n` + rd(`src/${n}.js`)).join('\n');
const json = JSON.stringify(DATA).replace(/</g, '\\u003c').split(String.fromCharCode(0x2028)).join('\\u2028').split(String.fromCharCode(0x2029)).join('\\u2029');
if (/<\/script/i.test(script)) fail('스크립트 안에 </script 문자열이 있음');
let html = rd('src/shell.html');
for (const [mark, body] of [['/*STYLE*/', style], ['/*DATA*/', json], ['/*SCRIPT*/', script]]) {
  if (html.split(mark).length !== 2) fail(`셸의 ${mark} 자리가 하나가 아님`);
  html = html.replace(mark, () => body);
}

/* 4) 바깥 요청은 서체뿐: 스크립트·이미지·CSS url()·통신 함수가 바깥을 부르는지 */
const ext = [...html.matchAll(/<(script|img|iframe|link|source|video|audio)\b[^>]*\b(?:src|href)\s*=\s*"(https?:)?\/\/([^"/]+)/gi)].map(m => m[3]);
const badHost = ext.filter(h => h !== 'fonts.googleapis.com' && h !== 'fonts.gstatic.com');
if (badHost.length) fail('서체 말고 바깥 요청: ' + [...new Set(badHost)].join(', '));
if (/url\(\s*["']?https?:/i.test(style)) fail('CSS url()이 바깥 주소를 부름');
for (const w of ['fetch(', 'XMLHttpRequest', 'sendBeacon', 'WebSocket', 'EventSource', 'localStorage', 'sessionStorage', 'indexedDB', 'document.cookie', 'Date.now(']) if (script.includes(w)) fail(`스크립트에 ${w} 있음`);
/* 기기 시계를 읽는 new Date()는 금지(조사일인 척하지 않음). 정해진 날짜를 만드는 new Date(Date.UTC(...))만 씀 */
if (/new Date\(\s*\)/.test(script) || /new Date\((?!Date\.UTC\()/.test(script)) fail('스크립트가 기기 시계(new Date)를 읽음');

if (errs.length) {
  console.error('빌드 멈춤 — 한도나 규칙을 넘음:\n- ' + errs.join('\n- '));
  process.exit(1);
}
writeFileSync(new URL('index.html', here), html);
console.log(`index.html ${(Buffer.byteLength(html) / 1024).toFixed(0)} KiB · 띠지 ${band}자(최장 ${bandMax}) · 판 문구 ${plateLines}줄 ${plate}자(최장 ${plateMax}) · 견본 ${sample}자 · 연 문서 ${nDocs}`);
