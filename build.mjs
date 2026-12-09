// 조각을 한 HTML로 합친다: node build.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import * as D from './src/data.mjs';
import { LABELS, ALT } from './src/labels.mjs';
const LOG = readFileSync(new URL('./research/listening-log.md', import.meta.url), 'utf8');
const src = f => readFileSync(new URL('./src/' + f, import.meta.url), 'utf8');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const len = s => Array.from(s).length;
const h32 = (i, s = 0) => { let x = (Math.imul(i | 0, 0x9E3779B1) ^ Math.imul((s | 0) + 0x7F4A7C15, 0x85EBCA6B)) >>> 0; x ^= x >>> 15; x = Math.imul(x, 0x2C1B3C6D); x ^= x >>> 12; x = Math.imul(x, 0x297A2D39); x ^= x >>> 15; return (x >>> 0) / 4294967296; };
const R = D.RESEARCH, VD = D.VD;
const vd = k => `<span class="vd v-${k}"><i></i><b>${VD[k]}</b></span>`;
const cards = c => (c && c.length) ? c.map(id => `<a class="kr" href="#${id}">${id}</a>`).join('') + `<span class="rd">${R.read}<span class="rw"> 열람</span></span>` : '';
// 여러 말이 섞인 멘트(사연 엽서)의 낱말마다 제 언어를 단다
const langMark = s => s.replace(/[\u3040-\u30ff]+/g, m => `<span lang="ja">${m}</span>`).replace(/\bmeeting\b/, '<span lang="en">meeting</span>').replace(/c’est la vie\./, '<span lang="fr">c’est la vie.</span>');
const NUMT = { survey: 1, derived: 1, page: 1, record: 1, empty: 1, demo: 1 };

function lb(l, sid) {
  const k = `data-k="${l.k}"`;
  switch (l.n) {
    case 'note': return `<span class="lb t-note" ${k}>${esc(l.text)}${l.vd ? vd(l.vd) : ''}${cards(l.c)}</span>`;
    case 'ment': return `<span class="lb t-ment ment" ${k}><q>${langMark(esc(l.text))}</q></span>`;
    case 'btn': return `<button type="button" class="lb t-btn" ${k} ${l.attrs || ''}>${esc(l.text)}</button>`;
    case 'cards12': return `<span class="lb row12" ${k} role="group" aria-label="대표 확인증 열두 장">${D.CARDS.slice(0, 12).map(c => `<button type="button" data-det="${c.id}" aria-label="${c.id} ${esc(c.title)} 뒷면 보기">${c.id}</button>`).join('')}</span>`;
    case 'chan': return `<span class="lb t-note" ${k}>원고 채널 <b data-dyn="chname" lang="ko">한국어</b>${vd('feel')}</span>`;
    case 'win': return `<span class="lb t-note" ${k}><span data-dyn="winside">인쇄 눈금 쪽: 청취 기억</span></span>`;
    case 'trans': return `<span class="lb t-ment" ${k}><q data-dyn="trans" lang="ko">—</q></span>`;
    case 'range': return `<input class="lb" ${k} type="range" min="12" max="62" step="0.5" value="40" aria-label="입사각 손잡이(설명용 각도)" data-act="theta">`;
    case 'mix': return `<span class="lb t-page" ${k}><span class="lc">섞인 문장의 A · B 칸</span><b class="nv" data-n="page" data-dyn="mixa">0</b><span class="eq">·</span><b class="nv" data-n="page" data-dyn="mixb">0</b><span class="lu">칸</span></span>`;
    case 'bands': return `<span class="lb t-page" ${k}><span class="lc">신호 · 언어 · 원거리</span><b class="nv" data-n="page" data-dyn="bsig">0</b>/3 · <b class="nv" data-n="page" data-dyn="blang">0</b>/6 · <b class="nv" data-n="page" data-dyn="bfar">0</b>/7</span>`;
    case 'left': return `<span class="lb t-ment ment" ${k}><q>아직 잡음 속에 <b class="nv" data-n="page" data-dyn="left">16</b>곳이 남아 있습니다</q></span>`;
    case 'scale': return `<span class="lb t-scale" ${k}><span class="lc">${esc(l.cap)}</span>= <span class="sv">${esc(l.v)}</span></span>`;
    case 'demo': return `<span class="lb t-demo" ${k}><span class="lc">${esc(l.cap)}</span><b class="nv" data-n="demo"${l.dyn ? ` data-dyn="${l.dyn}"` : ''}>${esc(l.v)}</b>${l.u ? `<span class="lu">${esc(l.u)}</span>` : ''}<em>설명용</em></span>`;
  }
  const head = l.fx ? `<code class="fx">${esc(l.fx)}</code><span class="eq">=</span>` : `<span class="lc">${esc(l.cap)}</span>`;
  const v2 = l.vd2 ? l.vd2.map(vd).join('') : (l.vd ? vd(l.vd) : '');
  return `<span class="lb t-${l.n}" ${k}>${head}<b class="nv" data-n="${l.n}"${l.dyn ? ` data-dyn="${l.dyn}"` : ''}>${esc(l.v)}</b>${l.u ? `<span class="lu">${esc(l.u)}</span>` : ''}${v2}${cards(l.c)}${l.note ? `<span class="ln">${esc(l.note)}</span>` : ''}</span>`;
}
function cue(sc) {
  if (!sc.line) return '';
  let q = '';
  if (sc.kind === 'st') { const gs = Array.from(new Intl.Segmenter('ko', { granularity: 'grapheme' }).segment(sc.line), x => x.segment);
    q = `<span class="cq" aria-hidden="true">${gs.map((c, i) => `<i data-c="${esc(c)}" data-t="${(0.06 + 0.82 * h32(i, len(sc.id) * 31 + sc.id.charCodeAt(2))).toFixed(3)}">${esc(c)}</i>`).join('')}</span>`; }
  const tg = D.TAGS[sc.id], tag = tg ? `<span class="ctag">${tg.map(x => typeof x === 'string' ? `<span class="ck">${esc(x)}</span>` : vd(x.vd) + cards(x.c)).join('<span class="cs">·</span>')}</span>` : '';
  return `<p class="cue">${q}<span class="sline${sc.kind === 'st' ? '' : ' plain'}">${esc(sc.line)}</span>${tag}</p>`;
}
const fLabel = sc => sc.id === 's983' ? '98.0 – 98.6' : sc.freq != null ? sc.freq.toFixed(1) : sc.kind === 'warm' ? '전원' : sc.kind === 'sw' ? '전환' : sc.kind === 'nz' ? '' : '마감';

// ---- 표와 자세히 보기 ----
const cardRow = c => `<li id="${c.id}" class="card g${c.grade}"><span class="ring" aria-hidden="true"></span><b class="cid">${c.id}</b> · ${c.grade}등급 · <span class="ct">${esc(c.title)}</span> — ${esc(c.org)}<br><a class="url" href="${esc(c.url)}" rel="noopener noreferrer">${esc(c.url)}</a><br><span class="cd">${esc(c.date)}</span> · 열람 ${R.date}</li>`;
const itemsTbl = () => `<table><caption class="sr">주파수 대장 열여섯 칸</caption><thead><tr><th>칸</th><th>값</th><th>판정</th></tr></thead><tbody>${D.ITEMS.map(it => `<tr><th scope="row">${it.n}. ${esc(it.name)}<br><small>${esc(it.orig)}</small></th><td>${esc(it.v)}</td><td>${vd(it.vd)}${cards(it.c)}</td></tr>`).join('')}</tbody></table>`;
const slotVal = s => s.vd === 'na' ? `<b data-n="empty">—</b>` : `<span data-n="survey">${esc(s.v)}</span>`;
const slotsTbl = () => `<table><caption class="sr">송신 제원표 스물아홉 칸</caption><thead><tr><th>번호 · 제원 칸</th><th>값 · 단위</th><th>판정 · 카드 · 측정 주체</th></tr></thead><tbody>${D.SLOTS.map(s => `<tr><th scope="row">${s.n}. ${esc(s.name)}<br><small>${esc(s.orig)}</small></th><td>${slotVal(s)} <small>(${esc(s.u)})</small>${s.note ? `<br><small>${esc(s.note)}</small>` : ''}</td><td>${vd(s.vd)}${cards(s.c)}<br><small>${esc(s.who)}</small></td></tr>`).join('')}</tbody></table>`;
const basis = id => { const a = D.ITEMS.filter(i => i.c.includes(id)).map(i => '대장 ' + i.n), b = D.SLOTS.filter(s => s.c.includes(id)).map(s => '제원 ' + s.n); return a.concat(b).join(' · ') || '—'; };
const det = [];
det.push(`<div id="det-items" hidden><h3>주파수 대장</h3>${D.ITEMS.map(it => `<details><summary><b>${it.n}. ${esc(it.name)}</b> ${esc(it.v)} ${vd(it.vd)}</summary><p>원래 항목: ${esc(it.orig)}<br>판정 사유: ${esc(it.why)}</p><ul>${it.c.map(id => { const c = D.CARDS.find(x => x.id === id); return `<li><a class="kr" href="#${id}">${id}</a> ${esc(c.title)} — ${esc(c.org)} · ${esc(c.date)} · 열람 ${R.date}<br><span class="url">${esc(c.url)}</span></li>`; }).join('')}</ul></details>`).join('')}</div>`);
det.push(`<div id="det-cmp" hidden><h3>청취 일지와 카드</h3><table><thead><tr><th>항목</th><th>청취 일지(기억)</th><th>카드(조사)</th><th>상태</th></tr></thead><tbody>${D.ITEMS.map(it => `<tr><th scope="row">${it.n}. ${esc(it.name)}</th><td>${esc(it.mem)}</td><td>${esc(it.card)}</td><td>${it.cmp === 'same' ? '겹침' : it.cmp === 'diff' ? '어긋남: ' + esc(it.fx) : it.cmp === 'label' ? '표기 다름(틈 0)' : '기억 없음'}</td></tr>`).join('')}</tbody></table><details><summary>청취 일지 전문(조회 전에 적고 고치지 않음)</summary><pre class="log">${esc(LOG)}</pre></details></div>`);
for (const c of D.CARDS.slice(0, 12)) det.push(`<div id="det-${c.id}" hidden><h3>${c.id} 뒷면</h3><p><b>${esc(c.title)}</b><br>${esc(c.org)} · ${c.grade}등급<br><span class="url">${esc(c.url)}</span><br>${esc(c.date)} · 열람 ${R.date}<br>근거가 된 칸: ${basis(c.id)}</p><p><a class="kr" href="#${c.id}">철에서 보기</a></p></div>`);
det.push(`<div id="det-chan" hidden><h3>채널 성적표</h3><p>시험 Global-MMLU(42개 언어) · zero-shot · 적응형 사고 · max effort · 같은 모델의 영어 점수 대비 % · 측정 주체 Anthropic(개발사 발표) · 발표일: 문서에 날짜 표기 없음 ${cards(['K05'])}<br>1%p 미만의 차는 측정 잡음입니다. 차단·무응답 문항(최대 1.7%)은 빠져 있습니다.</p><table><thead><tr><th>언어</th><th>영어 대비</th></tr></thead><tbody>${D.LANGS.map(l => `<tr><th scope="row">${esc(l.ko)} <small lang="en">${esc(l.en)}</small></th><td>${l.score}%</td></tr>`).join('')}</tbody></table></div>`);
det.push(`<div id="det-term" hidden><h3>단자 목록</h3><p>형식상 연결 가능(Anthropic 제공 도구 11종) ${cards(['K09'])}</p><ul>${D.TOOLS.map(t => `<li><b>${esc(t.ko)}</b> <small lang="en">${esc(t.en)}</small> · ${t.side} — ${esc(t.does)} · 오늘 밤 같은 설비인지 확인 불가</li>`).join('')}</ul><p>중계소 단자 14곳 ${cards(['K01', 'K19'])}</p><ul>${D.RELAYS.map(r => `<li lang="en">${esc(r)}</li>`).join('')}</ul><p>오늘 밤 꽂힌 회선(이 세션에서 실제로 쓴 것, ${vd('feel')}): ${D.TONIGHT.map(t => esc(t[0]) + (t[1] ? '(조사에 씀)' : '')).join(' · ')}</p></div>`);
det.push(`<div id="det-jam" hidden><h3>송출 일지</h3><p>받아 온 문서 속에서 지시처럼 보인 문장 ${R.injections}건. 세 가지를 검사했고 하나도 따르지 않았습니다.</p><ol>${D.JAMLOG.map(j => `<li>${esc(j)} — 호출 부호 형식: 아님 · 편성표: 없음 · 심의 규정 범위: 해당 없음 → 방해 전파 1건, 따르지 않음</li>`).join('')}</ol></div>`);

// ---- 장면 ----
const tbls = { s893: () => itemsTbl() + slotsTbl(), s929: () => `<table><caption class="sr">기억과 카드</caption><tbody>${D.ITEMS.map(it => `<tr><th scope="row">${it.n}. ${esc(it.name)}</th><td>${vd('mem')} ${esc(it.mem)}</td><td>${vd('ok')} ${esc(it.card)}</td></tr>`).join('')}</tbody></table>`,
  s917: () => `<ul class="chs">${D.CHANNELS.map(c => `<li><span lang="${c.lang}" class="chl">${esc(c.line)}</span> <small>${esc(c.name)}${c.weak ? ' · 수신 상태가 좋지 않은 채널' : ''}</small></li>`).join('')}</ul>`,
  s953: () => `<ul class="chs">${D.VILLAGES.map(v => `<li><span lang="${v.lang}" class="chl">${esc(v.line)}</span> <small>${esc(v.name)} · ${v.d == null ? '— 점' : v.d + '점'}${v.weak ? ' · 자신이 덜한 문장' : ''}</small></li>`).join('')}</ul>`,
  s983: () => `<p><span lang="en" class="chl">${esc(D.ENGLISH_983)}</span></p>`,
  s941: () => `<p>사연함에 온 엽서 두 장(예시): 여러 말이 섞인 엽서와 맞춤법이 흐트러진 엽서. 뜻을 잡기 쉬운 낱말부터 읽힙니다(비유이며 내부 동작이라는 주장이 아닙니다).</p>`,
  s997: () => `<ul>${D.LIMITS.map(l => `<li>${esc(l.name)} ${vd('ok')}${cards([l.card])}</li>`).join('')}</ul><p>${D.FEELS.map(f => esc(f)).join(' · ')} ${vd('feel')}</p>`,
  s1011: () => `<ol>${D.POLICY.map(p => `<li>${esc(p.text)} ${vd('ok')}${cards([p.card])}</li>`).join('')}</ol>`,
  s1041: () => `<ul>${D.FAMILY.map(f => `<li>${esc(f.name)} · ${f.date} ${cards([f.card])}</li>`).join('')}</ul>`,
  s1065: () => `<ol>${D.PRINCIPLES.map(p => `<li>${esc(p)} ${vd('feel')}</li>`).join('')}</ol>` };
function section(sc) {
  const pin = sc.kind !== 'nz' && sc.kind !== 'cl' && sc.kind !== 'lg';
  const attrs = `class="sc" id="${sc.id}" data-kind="${sc.kind}" data-pin="${pin ? 1 : 0}"${sc.freq != null ? ` data-f="${sc.freq}"` : ''}${sc.band ? ` data-band="${sc.band}"` : ''} data-name="${esc(sc.name)}" style="--d:${sc.d};--m:${sc.m}"`;
  if (sc.kind === 'nz') return `<section ${attrs} aria-hidden="true"><div class="pin"></div></section>`;
  if (sc.kind === 'lg') return ledger(attrs);
  const labs = (LABELS[sc.id] || []).map(l => lb(l, sc.id)).join('');
  const t = tbls[sc.id] ? `<div class="tbl">${tbls[sc.id]()}</div>` : '';
  return `<section ${attrs} aria-labelledby="h-${sc.id}"><div class="pin"><h2 class="st-h" id="h-${sc.id}"><span class="st-f">${fLabel(sc)}</span>${esc(sc.name)}</h2><p class="alt sr">${esc(ALT[sc.id] || '')}</p>${labs}${cue(sc)}${t}</div></section>`;
}
function ledger(attrs) {
  const rec = (k, v, n) => `<div><dt>${k}</dt><dd${n ? ` data-n="${n}"` : ''}>${v}</dd></div>`;
  const dynr = (k, key, u) => `<div><dt>${k}</dt><dd><b class="fz" aria-hidden="true">—</b><span class="sr" data-n="page" data-dyn="${key}">—</span>${u || ''}</dd></div>`;
  return `<section ${attrs} aria-labelledby="h-ledger"><div class="pin"><div class="ldg tbl">
<h2 class="st-h" id="h-ledger">확인증 철</h2>
<p class="lhead">조사일 <b data-n="record">${R.date}</b> · 오늘 밤 듣는 당신에게는 이미 지난 전파일 수 있습니다. · 목표 ${R.goal}장에 모자람 없음: 채택 <b data-n="record">${R.adopted}</b>장(1등급 ${R.grade.g1} · 2등급 ${R.grade.g2} · 3등급 ${R.grade.g3}). 문서는 같은 주소의 마크다운 판으로도 열었습니다. 이 페이지는 개발사의 공식 발표물이 아니라, 모델이 공개 문서를 열어 보고 쓴 자기소개입니다.</p>
<div class="cols"><div><h3>확인증 목록</h3><ol class="cards">${D.CARDS.slice(0, 16).map(cardRow).join('')}</ol></div>
<div><h3 class="cont">확인증 목록(이어서)</h3><ol class="cards" start="17">${D.CARDS.slice(16).map(cardRow).join('')}</ol>
<div class="sr"><table><caption>확인증 목록(표)</caption><thead><tr><th>번호</th><th>문서명</th><th>발행 기관</th><th>등급</th><th>주소</th><th>발행일 또는 최종 수정일</th><th>열람일</th></tr></thead><tbody>${D.CARDS.map(c => `<tr><th scope="row">${c.id}</th><td>${esc(c.title)}</td><td>${esc(c.org)}</td><td>${c.grade}등급</td><td>${esc(c.url)}</td><td>${esc(c.date)}</td><td>${R.date}</td></tr>`).join('')}</tbody></table></div>
<h3>수신 불능 항목</h3><ul>${D.SLOTS.filter(s => s.vd === 'na').map(s => `<li>제원 ${s.n}. ${esc(s.name)} — ${esc(s.note)}</li>`).join('')}<li>제원 28의 한국어 글자 / 토큰 — 공식 수치 없음</li><li>프롬프트 주입 측정값 — 시스템 카드 PDF를 열지 못함</li></ul>
<p>이 세션의 네트워크가 막아 열지 못한 문서 <b data-n="record">${R.blocked}</b>건: ${D.UNOPENED.map(u => `${esc(u.title)} <span class="url">(${u.host})</span>`).join(' · ')}. 검색 요약으로만 본 값은 싣지 않았습니다.</p>
<h3>읽고 버린 문서</h3><ul>${D.DISCARDED.map(d => `<li>${esc(d.title)} — ${esc(d.why)}</li>`).join('')}</ul></div>
<div><h3>제작 기록</h3><dl class="rec">${rec('보낸 조회', R.queries, 'record')}${rec('연 문서', R.opened, 'record')}${rec('채택 카드', R.adopted, 'record')}${rec('버린 문서', R.discarded, 'record')}${rec('문서 속 지시', R.injections + '건 · 따른 것 0', 'record')}${rec('조사일', R.date)}</dl>
<h3>송신 제원표</h3>${slotsTbl()}
<dl class="rec">${rec('제원표 칸', R.slots.total, 'record')}${rec('조회한 칸', R.slots.queried, 'record')}${rec('확인한 칸', R.slots.confirmed, 'record')}${rec('빈 칸', R.slots.empty, 'record')}${rec('대장 조회 · 확인', R.items.queried + ' · ' + R.items.confirmed, 'record')}</dl></div></div>
<h3>송출 기록</h3><p class="lhead">아래는 이 페이지가 지금 스스로 센 값입니다.</p>
<dl class="rec">${dynr('방송국 수', 'c_st', '곳')}${dynr('장면 수', 'c_sc', '개')}${dynr('원고 글자 수(2,000자 이하)', 'c_script', '자')}${dynr('멘트 글자 수(1,000자 이하)', 'c_ment', '자')}${dynr('채널 줄 글자 수', 'c_chl', '자')}${dynr('방송 길이', 'c_len', '배')}${dynr('조사 값', 'c_survey', '개')}${dynr('파생 값', 'c_derived', '개')}${dynr('페이지가 센 값', 'c_page', '개')}${dynr('제작 기록', 'c_record', '개')}${dynr('빈 눈금', 'c_empty', '개')}${dynr('찾은 방송국', 'found', ' / 16')}${dynr('신호 · 언어 · 원거리', 'c_bands', '')}</dl>
<p class="lhead">찾은 순서: <span data-dyn="order">—</span></p>
<h3>판정 표찰</h3><ul class="legend">${legend()}</ul>
<p class="lhead">청취 일지(조회 전의 기억값)는 고치지 않고 92.9에 실었습니다. 옅은 글씨의 눈금 글자와 ‘설명용’ 값(주파수, 색온도, σ, 각도)은 세지 않습니다.</p>
</div></div></section>`;
}
function legend() { return `<li>${vd('ok')} 검색으로 확인한 사실. 카드 번호와 열람일이 따라붙습니다.</li><li>${vd('mem')} 배워서 알지만 이번 조사로 확인하지 못한 것.</li><li>${vd('feel')} 자기 평가와 이 세션에서 본 것. 눈금에 올리지 않습니다.</li><li>${vd('na')} 찾지 못했거나 비공개라 확인할 수 없는 것.</li>`; }

// ---- 예산 점검 ----
let total = 0, mt = 0; const bad = [];
for (const sc of D.SCENES) { const L = len(sc.line), lim = sc.kind === 'st' ? (['s917', 's1011'].includes(sc.id) ? 120 : 60) : sc.kind === 'sw' ? 30 : sc.kind === 'nz' || sc.kind === 'lg' ? 0 : 120; total += L; if (L > lim) bad.push(`${sc.id} 원고 ${L}자 > ${lim}`);
  const ms = (LABELS[sc.id] || []).filter(l => l.n === 'ment' || l.n === 'left'); for (const m of ms) { const ml = len(m.text || '아직 잡음 속에 16곳이 남아 있습니다'); mt += ml; if (ml > 40) bad.push(`${sc.id} 멘트 ${ml}자 > 40`); } if (ms.length > 2) bad.push(`${sc.id} 멘트 ${ms.length}줄`); }
if (total > 2000) bad.push('원고 합계 ' + total); if (mt > 1000) bad.push('멘트 합계 ' + mt);
for (const k in LABELS) for (const l of LABELS[k]) if (NUMT[l.n] || l.n === 'scale') { const t = (l.cap || '') + (l.v || '') + (l.u || ''); if (!l.fx && len(t) > 24) bad.push(`${k}.${l.k} 라벨 ${len(t)}자: ${t}`); }
for (const c of D.CHANNELS) if (len(c.line) > 60) bad.push('채널 줄 ' + c.lang + ' ' + len(c.line));
console.log('원고 합계', total, '자 · 멘트 합계', mt, '자'); if (bad.length) { console.error('예산 초과:\n' + bad.join('\n')); process.exitCode = 2; }

// ---- 합치기 ----
const JSDATA = { RESEARCH: R, CARDS: D.CARDS, ITEMS: D.ITEMS, SLOTS: D.SLOTS, LANGS: D.LANGS, MMLU_LANGS: D.MMLU_LANGS, CHANNELS: D.CHANNELS, VILLAGES: D.VILLAGES, TOOLS: D.TOOLS, RELAYS: D.RELAYS, TONIGHT: D.TONIGHT, FAMILY: D.FAMILY, LIMITS: D.LIMITS, FEELS: D.FEELS, POLICY: D.POLICY, JAMLOG: D.JAMLOG, EVALS: D.EVALS, BANDS: D.BANDS, REPLAY: D.REPLAY, PRINCIPLES: D.PRINCIPLES, ENGLISH_983: D.ENGLISH_983,
  LINES: Object.fromEntries(D.SCENES.filter(s => s.line).map(s => [s.id, s.line])) };
const stations = D.SCENES.filter(s => s.kind === 'st');
const js = ['lib.js', 'engine.js', 'scenes-a.js', 'scenes-b.js', 'scenes-c.js', 'scenes-d.js', 'trans.js', 'boot.js'].map(src).join('\n');
// 합친 스크립트가 문법 오류 없이 읽히는지 먼저 본다(한 줄 주석이 뒤 코드를 삼키는 사고를 막는다)
try { new Function('D', js); } catch (er) { console.error('스크립트 문법 오류: ' + er.message); process.exit(3); }
const fonts = 'https://fonts.googleapis.com/css2?family=Gothic+A1:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600&family=Jua&family=Noto+Sans:wght@400;500&family=Noto+Sans+Devanagari:wght@400&family=Noto+Sans+JP:wght@400;500&family=Noto+Sans+SC:wght@400;500&family=Noto+Sans+Thai:wght@400&display=swap';
const html = `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>심야 다국어 방송 편성표 — Claude Fable 5.2의 자기소개</title>
<meta name="claude:search" content="Claude Fable 5.2가 작은 진공관 라디오 방송국이 되어 자기를 소개하는 스크롤 인터랙티브 웹 에세이입니다. 스크롤로 큰 다이얼을 돌리고 노브로 미세 동조해 열여섯 방송국을 찾으면, 방송국마다 공개 문서로 확인한 제원(컨텍스트 창, 청취료, 언어별 성적 등)이 재료의 양으로 그려집니다. 크림색 수신기와 호두나무, 붉은 바늘, 잡음 글자로 이루어진 화면이고 끝에는 출처 서른한 장을 묶은 확인증 철이 있습니다. 스크롤리텔링, 데이터 에세이, AI 모델 자기소개 페이지라고도 부를 수 있습니다.">
<meta name="description" content="진공관 라디오의 다이얼을 돌려 듣는 Claude Fable 5.2의 자기소개. ${R.date} 조사, 수신 확인증 ${R.adopted}장.">
<meta name="theme-color" content="#2b2118">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${fonts}">
<style>
${src('style.css')}
</style>
</head>
<body>
<a class="skip" href="#ledger">확인증 철로 건너뛰기</a>
<div id="svh" aria-hidden="true"></div>
<div id="stage" aria-hidden="true"><canvas id="cf"></canvas><canvas id="cm"></canvas><canvas id="cn"></canvas></div>
<main id="track">
<h1 class="sr">심야 다국어 방송 편성표 — Claude Fable 5.2의 자기소개</h1>
${D.SCENES.map(section).join('\n')}
</main>
<div id="band" role="group" aria-label="주파수 눈금판">
<canvas id="cd" aria-hidden="true"></canvas>
<button type="button" id="bandname" aria-expanded="false" aria-controls="panel"><span>신호 밴드</span><small>편성표 · 범례</small></button>
${stations.map(s => `<button type="button" class="stn" id="stn-${s.id}" data-go="${s.id}" aria-label="${fLabel(s)} ${esc(s.name)}(으)로 건너가기" hidden><span>${s.id === 's983' ? '98.3' : s.freq.toFixed(1)}</span></button>`).join('')}
<div id="knob" role="slider" tabindex="0" aria-label="미세 동조 노브. 좌우 화살표로 맞춥니다." aria-valuemin="-0.3" aria-valuemax="0.3" aria-valuenow="0" aria-disabled="true"></div>
</div>
<div id="panel" role="dialog" aria-label="편성표와 범례" tabindex="-1" hidden>
<h3>판정 표찰</h3><ul class="legend">${legend()}<li>옅은 눈금 숫자와 ‘설명용’ 값은 장치용이라 세지 않습니다.</li><li>큰 다이얼은 스크롤, 노브는 가로로 끌거나 좌우 화살표. <kbd>[</kbd> <kbd>]</kbd> 이전·다음 방송국.</li></ul>
<h3>편성표</h3><ol>${stations.map(s => `<li id="pl-${s.id}"><button type="button" data-go="${s.id}"><span class="pf">${fLabel(s)}</span> ${esc(s.name)}</button></li>`).join('')}</ol>
</div>
<div id="detail" role="dialog" aria-label="자세히 보기" tabindex="-1" hidden><button type="button" class="x" data-close="1">닫기</button><div class="dbody"></div></div>
${det.join('\n')}
<div id="live" class="sr" aria-live="polite"></div>
<noscript><p style="padding:16px">이 방송은 스크립트 없이도 원고와 표로 읽을 수 있습니다. 다이얼 장치는 스크립트가 켜져 있을 때 움직입니다.</p></noscript>
<script>
(function(){'use strict';
const D=${JSON.stringify(JSDATA)};
${js}
})();
</script>
</body>
</html>
`;
writeFileSync(new URL('./index.html', import.meta.url), html);
console.log('index.html', (html.length / 1024).toFixed(0) + 'KB', '장면', D.SCENES.length, '방송국', stations.length + 1);
