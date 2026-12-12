// ── 정적 검정 기록(빌드 때 박음)과 판정 표시 글자 ─────────────────────────
const D = JSON.parse(document.getElementById('run-data').textContent);
const SURVEY = D.ledger.survey;
const CELL = (n) => D.ledger.cells[n - 1];
const ITEM = (n) => D.items.items[n - 1];
const CHALKI = (n) => D.chalk.items[n - 1];
const DOC = (n) => D.docs.find((d) => d.n === n);
const isFilled = (n) => CELL(n) && CELL(n).state === '찬 병';

// 근거 번호 위첨자(누르면 근거 철의 그 전표로)
function sup(src) { return `<sup class="src">${src.map((n) => `<a href="#src-${n}" data-src="${n}">${n}</a>`).join('·')}</sup>`; }
// 「검정 도수」 라벨: 먹색 활자 + 위첨자 + 열람일
function vlab(n, text, opt = {}) {
  const c = CELL(n), src = opt.src || c.src;
  return `<span class="lab v"${opt.fact ? '' : ' data-num="verified"'} data-cell="${n}" data-srcs="${src.join(',')}"><b>${text}</b>${sup(src)}<small>${opt.sub ? opt.sub + ' · ' : ''}${c.measurer} · ${c.read} 열람</small></span>`;
}
// 파생 값: 식과 칸 번호
function dlab(text, formula, opt = {}) { return `<span class="lab d" data-num="derived"><b>${text}</b><small>${formula}${opt.sub ? ' · ' + opt.sub : ''}</small></span>`; }
// 페이지가 센 값
function clab(text, what, id) { return `<span class="lab c" data-num="counted"${id ? ` id="${id}"` : ''}><b>${text}</b><small>${what} · 페이지가 센 값</small></span>`; }
// 회차 기록
function llab(text, what) { return `<span class="lab l" data-num="log"><b>${text}</b><small>${what} · 회차 기록</small></span>`; }
// 설명용(세지 않음)
function ilab(text) { return `<span class="lab i" data-num="illus">${text} <em>설명용</em></span>`; }
// 「코 기억」: 분필 회색 칠판 글씨(S-02, S-08에서만 숫자)
function nlab(text) { return `<span class="lab n" data-num="nose">${text}</span>`; }
// 「미검정」: 줄표와 빈 눈금
function ulab(text, why) { return `<span class="lab u" data-num="none"><b>— ${text}</b><i class="gauge0" aria-hidden="true"></i><small>(${why}) 「미검정」</small></span>`; }
// 기준물(눈금 한 칸 = …)
function rlab(text) { return `<span class="lab r">${text}</span>`; }
// 놋쇠 글자(장식 줄)
function blab(text) { return `<span class="lab b" data-t="deco">${text}</span>`; }
const TULIP = '<svg class="tulip" viewBox="0 0 10 14" aria-hidden="true"><path d="M2 1c-1 3-1 5 1 7 1 1 1 2 1 3v1H2.5v1h5v-1H6v-1c0-1 0-2 1-3 2-2 2-4 1-7z" fill="none" stroke="currentColor" stroke-width="1"/></svg>';
function selfmark(text) { return `<span class="mk-self">${TULIP}${text}</span>`; }

// 파생 값 계산(입력이 하나라도 검정 값이 아니면 null)
const DER = {
  days: () => isFilled(1) ? dnum(SURVEY) - dnum(CELL(1).v.date) : null,
  ctxOut: () => isFilled(6) && isFilled(7) ? CELL(6).v.tokens / CELL(7).v.tokens : null,
  outTime: () => isFilled(7) && isFilled(14) ? CELL(7).v.tokens / CELL(14).v.tps : null,
  outIn: () => isFilled(8) && isFilled(9) ? CELL(9).v.usd / CELL(8).v.usd : null,
  ctxRatio: () => isFilled(6) && isFilled(11) ? CELL(6).v.tokens / CELL(11).v.ctx : null,
  gapPrev: () => isFilled(1) && isFilled(4) ? dnum(CELL(1).v.date) - dnum(CELL(4).v.date) : null,
  months: () => { if (!isFilled(2)) return null; const [y, m] = CELL(2).v.month.split('-').map(Number); const [sy, smn] = SURVEY.split('-').map(Number); return (sy - y) * 12 + (smn - m); },
  untilEnd: () => isFilled(3) ? dnum(CELL(3).v.date) - dnum(SURVEY) : null,
  cacheRatio: () => isFilled(10) && isFilled(8) ? CELL(10).v.cacheRead / CELL(8).v.usd : null
};

// 항목 검정 라벨(2.3의 열여섯 항목): 값에 수치가 있으면 수치로 센다
const hasNum = (t) => /[0-9]/.test(String(t).replace(/Claude [A-Za-z]+ [0-9.]+|claude-[a-z0-9-]+|ASL-[0-9]|CB-[0-9]/g, ''));
function ilabV(n, text, opt = {}) {
  const it = ITEM(n);
  return `<span class="lab v"${hasNum(text) ? ' data-num="verified"' : ''} data-item="${n}"><b>${text}</b>${sup(it.src)}<small>${opt.sub ? opt.sub + ' · ' : ''}${it.read} 열람</small></span>`;
}
