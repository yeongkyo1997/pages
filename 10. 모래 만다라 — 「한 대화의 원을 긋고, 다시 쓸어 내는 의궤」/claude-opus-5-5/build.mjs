// 빌드 진입점: src/ 조각과 research/ 자료를 의존성 없는 단일 index.html로 합친다.
// 실행: node "<이 폴더>/build.mjs" (어느 디렉터리에서 실행해도 된다)
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';

const here = new URL('./', import.meta.url);
const read = (rel) => readFileSync(new URL(rel, here), 'utf8');

const facts = JSON.parse(read('research/03-facts.json'));
const seal = JSON.parse(read('research/01-seal.json'));
const css = read('src/style.css');
const jsDir = new URL('src/js/', here);
const js = readdirSync(jsDir)
  .filter((f) => f.endsWith('.js'))
  .sort()
  .map((f) => `/* ── ${f} ── */\n` + readFileSync(new URL(f, jsDir), 'utf8'))
  .join('\n');

const { page } = await import(new URL('src/content.mjs', here).href);
const html = page({ facts, seal, css, js: `(() => {\n'use strict';\n${js}\n})();` });

writeFileSync(new URL('index.html', here), html);
console.log(`index.html ${Buffer.byteLength(html)} bytes`);
