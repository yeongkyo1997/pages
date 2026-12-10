// 빌드: src/ 의 조각을 의존성 없는 index.html 한 장으로 붙인다. Node 내장 모듈만 쓴다.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { DATA } from './src/data.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const src = (...p) => join(here, 'src', ...p);
const len = (s) => Array.from(s).length;
const fail = [];
const need = (ok, msg) => { if (!ok) fail.push(msg); };

// 분량 검사
let body = 0, memo = 0;
for (const r of DATA.rows) {
  const n = len(r.line || '');
  body += n;
  if (r.lim) need(n <= r.lim, `${r.t} 한 줄 ${n}자 > ${r.lim}자`);
  else need(n === 0, `${r.t} 에는 문장이 없어야 한다`);
  need((r.memo || []).length <= 2, `${r.t} 연필 메모가 두 줄을 넘는다`);
  for (const m of r.memo || []) { memo += len(m); need(len(m) <= 40, `${r.t} 메모 ${len(m)}자 > 40자`); }
  for (const t of r.todo) need(len(t) <= 24, `${r.t} 지시 라벨 ${len(t)}자 > 24자`);
  need(r.todo[r.todo.length - 1] === '스크롤', `${r.t} 지시의 마지막은 스크롤`);
  for (const a of r.alts) need(len(a) <= 40, `${r.t} 캡션 ${len(a)}자 > 40자`);
  need(r.alts.length === (r.kind === 'pin' ? 5 : 3), `${r.t} 상태 수`);
}
for (const a of DATA.test.a) { body += len(a); need(len(a) <= 30, `시험 띠 답 ${len(a)}자 > 30자`); }
for (const a of DATA.fix) { body += len(a); need(len(a) <= 24, `정착 줄 ${len(a)}자 > 24자`); }
for (const d of DATA.defects) { body += len(d.sh); need(len(d.sh) <= 30, `결함 모양 ${len(d.sh)}자 > 30자`); need(len(d.nm) <= 24, `결함 이름 ${len(d.nm)}자`); }
memo += len(DATA.compareNote);
need(body <= 2000, `인화될 문장 ${body}자 > 2,000자`);
need(memo <= 1000, `연필 메모 ${memo}자 > 1,000자`);

const proc = DATA.rows.filter((r) => !r.tr && !r.wall).length;
const trans = DATA.rows.filter((r) => r.tr).length;
need(proc === 16, `공정 ${proc}행`);
need(trans === 3, `전환 ${trans}회`);
need(DATA.sheets.length === DATA.meta.prep.adopted, '채택 시트 수');
need(DATA.cells.length === 28 && DATA.cuts.length === 16, '칸·컷 수');
const sum = (i) => DATA.rows.reduce((a, r) => a + r.h[i], 0);
const pin = (i) => DATA.rows.filter((r) => r.kind === 'pin').reduce((a, r) => a + r.h[i], 0);
need(sum(0) >= 6600 && sum(1) >= 5300, '문서 길이 하한');
need(pin(0) / sum(0) <= 0.9 && pin(1) / sum(1) <= 0.9, '고정 상자 비율');
if (fail.length) { console.error('검사 실패:\n- ' + fail.join('\n- ')); process.exit(1); }

const js = readdirSync(src('js')).filter((f) => f.endsWith('.js')).sort()
  .map((f) => `// ── ${f}\n` + readFileSync(src('js', f), 'utf8')).join('\n');
const css = readFileSync(src('style.css'), 'utf8');
const script = `(function(){'use strict';\nconst DATA=${JSON.stringify(DATA)};\n${js}\n})();`;
if (script.includes('</script')) { console.error('스크립트 안에 닫는 태그가 있다'); process.exit(1); }
const html = readFileSync(src('template.html'), 'utf8')
  .replace('/*CSS*/', () => css).replace('/*JS*/', () => script);
writeFileSync(join(here, 'index.html'), html);
console.log(`index.html ${(html.length / 1024).toFixed(0)}KB · 공정 ${proc}행 · 전환 ${trans}회 · 장면 ${proc + trans + 3} · 문장 ${body}자 · 메모 ${memo}자 · 길이 ${sum(0) / 100}배/${sum(1) / 100}배 · 고정 ${(pin(0) / sum(0) * 100).toFixed(1)}%`);
