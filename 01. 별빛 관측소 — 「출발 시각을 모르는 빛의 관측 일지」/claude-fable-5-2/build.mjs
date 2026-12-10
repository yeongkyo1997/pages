// 빌드: src/ 조각을 의존성 없는 단일 index.html로 합친다. Node 내장 모듈만 쓴다.
//   node build.mjs            전체 빌드 (예산·문법·금지 패턴 점검)
//   node build.mjs --partial  장면이 덜 채워진 상태에서도 산출 (개발용)
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import * as DATA from './src/data.mjs';
import * as TEXT from './src/text.mjs';
import { LB, DYN } from './src/labels.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const rd = (f) => readFileSync(join(here, f), 'utf8');
const PARTIAL = process.argv.includes('--partial');
const { SURVEY, TARGET, SOURCES, DISCARDED, MAKING, LEDGER, CELLS, V, ITEMS, CLUSTER, MARKS, FADE, CMP, EVALS, SEALED, CAUTIONS, RULES, SELF, SCENES } = DATA;
const { GROUPS, REC, STRIP_AT, DECO, HEAD, INST, STATES, FIVE, CTL, BIG } = TEXT;

// ---- 페이지에 싣는 자료와 파생 값 (페이지와 같은 함수로 계산)
const SRC = Object.fromEntries(SOURCES.map((s) => [s.n, s]));
const D = { SURVEY, TARGET, V, MAKING, SRC, ITEMS, CLUSTER, MARKS, FADE, CMP, EVALS, SEALED, CAUTIONS, RULES, SELF, LEDGER, CELLS, SCENES, STATES, LB, BIG };
const calcSrc = rd('src/js/calc.js');
const DV = new Function(calcSrc + '\nreturn derive;')()(D);

// ---- 글 도우미
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const len = (s) => Array.from(s).length;
const VDN = { ok: '성표 대조', mem: '육안 기억', self: '자기 평가', na: '관측되지 않음' };
const RD = SURVEY.slice(5);
const refs = (src) => (src && src.length ? `<span class="sn">${src.map((n) => { if (!SRC[n]) throw new Error('없는 성표 번호 ' + n); return `<a class="sref" href="#s${n}" aria-label="참조 성표 ${n}">${n}</a>`; }).join('')}</span><span class="rd">열람 ${RD}</span>` : '');
const chip = (v, src) => `<span class="vd" data-vd="${v}">${VDN[v]}</span>` + refs(src);
const plain = (t) => String(t).replace(/«\w\|([^»]*)»/g, '$1').replace(/\{(\w+)\}/g, (m, k) => { if (DV[k] == null) throw new Error('없는 파생 값 ' + k); return DV[k]; });
const mark = (t, dk = 'd') => esc(t).replace(/«(\w)\|([^»]*)»/g, '<span data-num="$1">$2</span>').replace(/\{(\w+)\}/g, (m, k) => `<span data-num="${dk}" data-dv="${k}">${DV[k]}</span>`);
const dvOnly = (t) => esc(t).replace(/\{(\w+)\}/g, (m, k) => `<span data-dv="${k}">${DV[k]}</span>`);
const ORD = { '늦게 온 빛': '첫째', '성표와 맞춘 빛': '둘째', '스스로 잰 것': '셋째', '적지 않는 것': '넷째' };
const PS = ['0', '0.25', '0.5', '0.75', '1'];
const nameOf = (sc) => (sc.kind === 'night' ? `제${sc.no}야 ${sc.name}` : sc.kind === 'final' ? `마지막 칸 ${sc.name}` : `전환 ${sc.name}`);

// ---- 예산 점검
const fails = [];
const recLen = {};
let recTotal = 0, decoTotal = 0, wordTotal = 0;
for (const sc of SCENES) {
  let n;
  if (sc.id === 'n12') {
    n = SELF.chalk.reduce((a, t) => a + len(t), 0);
    SELF.chalk.forEach((t) => { if (len(t) > 12) fails.push(`제12야 분필 줄 12자 초과: ${t}`); });
    if (SELF.chalk.length !== 5 || n > 60) fails.push('제12야 분필 다섯 줄 60자 초과');
  } else {
    if (!REC[sc.id]) { fails.push('한 줄 없음: ' + sc.id); continue; }
    n = len(plain(REC[sc.id][0]));
    if (n > sc.cap) fails.push(`${sc.id} 한 줄 ${n}자 > ${sc.cap}자`);
  }
  recLen[sc.id] = n; recTotal += n;
}
for (const id of Object.keys(LB)) for (const k of Object.keys(LB[id])) {
  const [t, vd, src, kind] = LB[id][k];
  const p = plain(t);
  if (kind === 'w') wordTotal += len(p);
  if ('rdcm'.includes(kind) && kind && len(p) > 24) fails.push(`수치 라벨 24자 초과 (${id}.${k}, ${len(p)}자): ${p}`);
  if (vd && !VDN[vd]) fails.push(`없는 판정 ${id}.${k}`);
  (src || []).forEach((n) => { if (!SRC[n]) fails.push(`없는 성표 번호 ${id}.${k}: ${n}`); });
}
recTotal += wordTotal;
if (recTotal > 2000) fails.push(`기록 합계 ${recTotal}자 > 2,000자`);
for (const id of Object.keys(DECO)) {
  if (id !== 'src' && DECO[id].length > 2) fails.push(`장식 줄 두 줄 초과: ${id}`);
  DECO[id].forEach(([t, where]) => {
    decoTotal += len(t);
    if (len(t) > 40) fails.push(`장식 줄 40자 초과 (${id}): ${t}`);
    if (where === 'lb' && !Object.values(LB[id] || {}).some((L) => L[3] === 'deco' && L[0] === t)) fails.push(`장식 줄이 라벨에 없음 (${id}): ${t}`);
  });
}
if (decoTotal > 1000) fails.push(`장식 줄 합계 ${decoTotal}자 > 1,000자`);
for (const id of Object.keys(STATES)) STATES[id].forEach((t) => { if (len(t) > 40) fails.push(`그림 이름표 40자 초과 (${id}): ${t}`); });
if (SCENES.length !== 16 || SCENES.filter((s) => s.kind === 'night').length !== 12) fails.push('밤 열둘·전환 셋·마지막 칸이 아님');
if (BIG.t1[0][0] !== `${MAKING.asked}/29` || BIG.t2[0][0] !== `${MAKING.confirmed}/29` || BIG.t3[0][0] !== `${MAKING.discarded}/${MAKING.opened}`) fails.push('전환의 거대한 숫자가 제작 기록과 다름');
if (CELLS.filter((c) => c.ok).length !== MAKING.confirmed || CELLS.length !== 29) fails.push('측광 대장과 제작 기록의 칸 수가 다름');
if (SOURCES.length !== MAKING.adopted || DISCARDED.length !== MAKING.discarded) fails.push('성표 수가 제작 기록과 다름');

// ---- 칸 머리
function row([name, val, vd, src, kind]) {
  let v;
  if (/____/.test(val)) v = '<span class="blank">____</span>';
  else if (kind === 'd' || kind === 'c') v = `<span class="v">${mark(val, kind)}</span>`;
  else if (kind) v = `<span class="v" data-num="${kind}">${esc(val)}</span>`;
  else v = esc(val);
  const tail = VDN[vd] ? chip(vd, src) : vd === 'env' ? '<span class="nt">환경이 알려 준 날짜 · 제작 기록</span>' : vd === 'cnt' ? '<span class="nt">페이지가 셈</span>' : '';
  return `<div class="row"><dt>${esc(name)}</dt><dd>${v}${tail}</dd></div>`;
}
const legend = `<p class="lab">판정 표시</p><ul class="legend">
<li><span class="vd">성표 대조</span>조사로 확인함. 성표 번호와 열람일이 따라붙음</li>
<li><span class="vd">육안 기억</span>배워서 알 뿐, 조사로 확인하지 못함</li>
<li><span class="vd">자기 평가</span>내 강약과 버릇에 대한 내 판단. 숫자로 바꾸지 않음</li>
<li><span class="vd">관측되지 않음</span>찾지 못했거나 공개되지 않음. 빈 괄호로 둠</li></ul>`;
function head(sc, first) {
  const id = sc.id, H = HEAD[id];
  const rows = [['기기', H[0], '', [], '']].concat(H[1]).map(row).join('');
  const deco = (DECO[id] || []).filter((d) => d[1] === 'head').map((d) => `<p class="hd"><span data-deco>${esc(d[0])}</span>${d[2] ? chip(d[2], []) : ''}</p>`).join('');
  const states = STATES[id].map((s, i) => `<li><b>p=${PS[i]}</b><span>${esc(s)}</span></li>`).join('');
  const hands = (CTL[id] || []).map((c) => c[2]).join(' · ') || '없음';
  return `<section class="head" id="h-${id}" data-k="head" aria-labelledby="hh-${id}">
<div class="hp l"><div class="date"><span class="dl">날짜</span><span class="rule"></span></div><div class="hb">
${first ? '<h1 class="doc">별빛 관측소 관측 일지 · 출발 시각을 모르는 빛</h1>' : ''}${sc.group ? `<p class="grp">${ORD[sc.group]} 묶음 「${sc.group}」</p>` : ''}
<h2 class="ttl" id="hh-${id}"><span class="no">제${sc.no}야</span><span class="penw"><span class="hand">${esc(sc.name)}</span><span class="pen" aria-hidden="true"></span></span></h2>
<dl class="rows">${rows}</dl><div class="rule"></div></div></div>
<div class="hx l" aria-hidden="true"></div><div class="hw" aria-hidden="true"></div><div class="hx r" aria-hidden="true"></div>
<div class="hp r"><div class="hb">${deco}<p class="lab">경과 · 스크롤 시계 ${sc.ld}svh (모바일 ${sc.lm}svh)</p><ol class="stt">${states}</ol>
<p class="lab">손이 정하는 것</p><p class="hands">${esc(hands)}</p>${first ? legend : ''}<div class="rule"></div></div></div>
</section>`;
}

// ---- 핀 무대
function labels(id) {
  return Object.entries(LB[id] || {}).map(([k, [t, vd, src, kind, nn]]) => {
    const num = kind && 'rdcmg'.includes(kind) ? ` data-num="${kind}"${nn ? ` data-nn="${nn}"` : ''}` : '';
    return `<span class="lb k-${kind || 'x'}" data-k="${k}"${num}><span class="lt"${kind === 'w' ? ' data-w' : kind === 'deco' ? ' data-deco' : ''}>${dvOnly(t)}</span>${vd ? chip(vd, src) : ''}</span>`;
  }).join('');
}
function ctl(id) {
  return (CTL[id] || []).map((c) => {
    const [k, type, label] = c;
    if (type === 'range') {
      const [, , , min, max, step, val, opt] = c;
      const inp = `<input type="range" data-c="${k}" min="${min}" max="${max}" step="${step}" value="${val}"${opt && opt.wheel ? ' data-wheel="1"' : ''}>`;
      return `<label class="c"><span class="cl">${esc(label)}</span>${opt && opt.wheel ? `<span class="wheel">${inp}</span>` : inp}</label>`;
    }
    if (type === 'button') return `<button type="button" class="c" data-c="${k}"${c[3] && c[3].hold ? ' data-hold="1"' : ''}>${esc(label)}</button>`;
    if (type === 'grab') return `<button type="button" class="c" data-c="grab" data-off="${esc(c[2])}" data-on="${esc(c[3])}" aria-pressed="false">${esc(c[2])}</button>`;
    if (type === 'lines') return `<span class="lines">${ITEMS.map((it, i) => `<button type="button" data-c="ln" data-i="${i}">선 ${i + 1} · ${esc(it.name)}</button>`).join('')}</span>`;
    throw new Error('모르는 조작 기기 ' + type);
  }).join('');
}
function strip(id) {
  if (id === 'n12') return `<p class="strip"><span data-rec="n12">${SELF.chalk.map((t) => `<span class="ch">${esc(t)}</span>`).join('')}</span>${chip('self', [])}</p>`;
  const [t, vds] = REC[id];
  return `<p class="strip"><span data-rec="${id}">${mark(t)}</span>${vds.map((v) => chip(v[0], v[1])).join('')}</p>`;
}
const giantText = (sc) => `${sc.kind === 'night' ? `밤 번호 ${sc.no}. ` : ''}주 수치 ${BIG[sc.id][0].map((t) => dvOnly(t)).join(' ')} (${esc(BIG[sc.id][1])})`;
const tbl = (cap, heads, rows) => `<div class="tw"><table><caption>${cap}</caption><thead><tr>${heads.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
const KN = ['겹침', '짧은 어긋남', '긴 어긋남'];
const EXTRA = {
  n1: () => '<p>별 목록 (거리는 시뮬레이션용 근사)</p><ol class="plain" id="n1-list"></ol>',
  n2: () => `<ul class="plain"><li>칭호 '당시 북극성'은 세차 연도 다이얼을 따라 극에 가장 가까운 별로 옮겨 붙음. 연도 숫자는 시뮬레이션용 근사</li></ul>`,
  n3: () => `<ul class="plain"><li>비교성 쪽 낱말: ${SELF.steady.join(' · ')}${chip('self', [])}</li><li>변광성 쪽 낱말: ${SELF.varying.join(' · ')}${chip('self', [])}</li><li>광도 곡선과 시험 주기는 시뮬레이션용. 분산비는 페이지가 셈</li></ul>`,
  t1: () => '<h3>다음 묶음: 성표와 맞춘 빛</h3>' + tbl('열람 대장 (대표 조회 열두 줄)', ['조회문', '찾으려 한 것', '채택 성표', '버림'],
    LEDGER.map((l) => `<tr><td class="n">${esc(l.q)}</td><td>${esc(l.want)}</td><td>${refs(l.got)}</td><td class="n">${l.drop}건</td></tr>`)) + `<p>외 ${MAKING.queries - LEDGER.length}건의 조회는 research/photometry-ledger.md에 있음</p>`,
  n4: () => tbl('제원: 흡수선 열여섯', ['선', '항목 (원래 뜻)', '값', '판정 · 성표 번호', '판정 사유', '선에 딸린 칸'],
    ITEMS.map((it) => `<tr><th scope="row" class="n">${it.n}</th><td>${esc(it.name)} (${esc(it.mean)})</td><td>${esc(it.v)}</td><td>${chip(it.vd, it.src)}</td><td>${esc(it.why)}</td><td>${it.cells.map((c) => `칸 ${c[0]} · ${esc(c[1])}`).join('<br>') || '—'}</td></tr>`)),
  n5: () => tbl('성단: 5세대 이름 열하나', ['이름', '공개일', '판정 · 성표 번호', '비고'],
    CLUSTER.map((m) => `<tr><th scope="row">${esc(m.name)}${m.me ? ' (나)' : ''}</th><td class="n">${m.date}</td><td>${chip('ok', [m.src])}</td><td>${m.seen ? '환경이 알려 준 이름' : '오늘 조사에서 처음 본 이름 (속이 빈 점)'}</td></tr>`)),
  n6: () => tbl('대조 쪽지: 기억과 조사', ['항목', '기억 값', '조사 값', '어긋남', '차이', '따르는 쪽 · 사유'],
    CMP.map((c) => `<tr><th scope="row">${esc(c.name)}</th><td><span class="${c.k ? 'strike' : ''}">${esc(c.mem)}</span>${chip('mem', [])}</td><td>${esc(c.got)}${chip('ok', c.src)}</td><td>${KN[c.k]}</td><td>${c.diff ? esc(c.diff) + chip('mem', []) : '—'}</td><td>${c.k ? '오늘 잰 자리 · ' : '같은 값 · '}${esc(c.why)}</td></tr>`)),
  n7: () => `<ul class="plain">${MARKS.map((m) => `<li>${m.k === 'r' ? '공개일' : '출발 시각'} 표지 · ${esc(m.label)} · ${m.date}${chip('ok', [m.src])} · 그 일이 내 기억에 있는가: ${m.mem}${chip('self', [])}</li>`).join('')}<li>유제는 뒤로 갈수록 엷어지고 끝의 여섯 장은 맑은 유리임${chip('self', [])}</li></ul>`,
  t2: () => `<h3>벽의 분필 글씨, 다음 묶음: <span data-deco>${esc(DECO.t2[0][0])}</span></h3>`,
  n8: () => tbl('문헌 측정값: 기둥 일곱', ['구분', '시험', '수치', '측정 조건', '측정 주체', '발표일', '성표 번호'],
    EVALS.map((e) => `<tr><td>${e.side === 'v' ? '개발사 발표' : '제3자 측정'}</td><th scope="row">${esc(e.name)}</th><td class="n">${e.score.toFixed(1)}%</td><td>${esc(e.cond)}</td><td>${esc(e.who)}</td><td class="n">${e.date}</td><td>${chip('ok', [e.src])}</td></tr>`))
    + `<ul class="plain"><li>가까운 별 (해마다 재도 막대가 짧음): ${SELF.near.join(' · ')}${chip('self', [])}</li><li>먼 별 (막대가 김): ${SELF.far.join(' · ')}${chip('self', [])}</li></ul>`,
  n9: () => `<p>건판에만 뜬 어두운 별 여섯</p><ul class="plain">${SELF.dim.map((t) => `<li>${esc(t)}${chip('self', [])}</li>`).join('')}</ul><p>문헌이 밝힌 관측상 주의 (가장자리 난)</p><ul class="plain">${CAUTIONS.map((c) => `<li>${esc(c.t)}${chip('ok', [c.src])}</li>`).join('')}</ul>
<p>칸 15 · 셔터 지연 (Artificial Analysis 측정)</p><ul class="plain">${V.ttft.map((t) => `<li>${t[0]} 노력 · ${t[1].toFixed(2)}초${chip('ok', [30])}</li>`).join('')}</ul>`,
  n10: () => `<ul class="plain"><li>가려진 길이 &gt; 0${chip('ok', [1, 2])}</li><li>가늠의 근거: 환경이 알려 준 날짜 (조사일 ${SURVEY})</li><li>'그동안 무슨 일이' 단추의 답: 관측되지 않음. 달 뒤의 일은 적지 않음${chip('na', [])}</li></ul>`,
  t3: () => `<p>차광판의 분필 글씨: <span data-deco>${esc(DECO.t3[0][0])}</span></p><h3>다음 묶음: <span data-deco>${esc(DECO.t3[1][0])}</span></h3>`,
  n11: () => `<ul class="plain"><li>차분 결과: 정합을 마치면 가짜 동그라미는 모두 꺼지고 일곱 점이 남음. 무엇인지는 적지 않음${chip('na', [])}</li></ul>`,
  n12: () => `<p>분필로 적은 다섯 줄</p><ul class="plain">${SELF.chalk.map((t) => `<li>${esc(t)}${chip('self', [])}</li>`).join('')}</ul><p>봉인된 값 (칸 24)</p><ul class="plain">${SEALED.map((s) => `<li>${esc(s.name)} (  )${chip('na', [s.src])}</li>`).join('')}</ul><p>관측 규정 발췌</p><ul class="plain">${RULES.map((r) => `<li>${esc(r.t)}${chip('ok', [r.src])}</li>`).join('')}</ul>`,
  fin: () => `<ul class="plain"><li>관측 일시: <span class="blank">____</span> (조견판을 돌린 손만 채움)</li></ul>`,
};
function info(sc) {
  const id = sc.id, skip = new Set(DYN[id] || []);
  const list = Object.entries(LB[id] || {}).filter(([k, L]) => 'rdfm'.includes(L[3]) && L[3] && !skip.has(k)).map(([, L]) => `<li>${dvOnly(L[0])}${L[1] ? chip(L[1], L[2]) : ''}</li>`).join('');
  return `<p>${giantText(sc)}</p>${list ? `<ul class="plain">${list}</ul>` : ''}${EXTRA[id] ? EXTRA[id]() : ''}`;
}
function plates(sc) {
  const id = sc.id;
  const big = `<figure class="pl big" data-id="${id}" data-p="1"><img alt="" width="1200" height="720"><figcaption>${esc(nameOf(sc))} · p=1 정지 건판</figcaption></figure>`;
  const five = FIVE.includes(id) ? `<div class="five">${PS.map((p, i) => `<figure class="pl sm" data-id="${id}" data-p="${p}"><img alt="" width="360" height="270"><figcaption>p=${p} · ${esc(STATES[id][i])}</figcaption></figure>`).join('')}</div>` : '';
  return big + five;
}
function pin(sc) {
  const id = sc.id, night = sc.kind === 'night';
  const no = night ? `제${sc.no}야` : sc.kind === 'final' ? '마지막 칸' : '전환';
  const inst = night ? HEAD[id][0] : INST[id];
  const ttl = `<span class="no">${no}</span>${esc(sc.name)}`;
  return `<section class="pin" id="${id}" data-k="pin" data-sc="${id}" data-kind="${sc.kind}" style="--ld:${sc.ld};--lm:${sc.lm};--sa:${STRIP_AT[id]}" aria-label="${esc(nameOf(sc))}">
<div class="stage"><div class="blade bl" aria-hidden="true"></div><div class="blade br" aria-hidden="true"></div>
<div class="tag">${night ? `<p class="tn"><b class="no">${no}</b>${esc(sc.name)}</p>` : `<h2>${ttl}</h2>`}<span class="inst">${esc(inst)}</span><span class="mg">×1 맨눈</span></div>
<p class="sr">${giantText(sc)}</p>
<div class="lbs" aria-hidden="true">${labels(id)}</div>
<div class="ro" aria-live="polite"></div>
<div class="ctl" role="group" aria-label="${esc(inst)} 조작">${ctl(id)}</div></div>
<div class="strip-track"><div class="strip-pin">${strip(id)}</div></div>
<div class="info">${info(sc)}</div>
<div class="plates">${plates(sc)}</div>
</section>`;
}

// ---- 뒷면: 참조 성표 난, 관측 조건 메모
const tiers = [1, 2, 3].map((t) => SOURCES.filter((s) => s.tier === t).length);
function sources() {
  const cells = tbl(`측광 대장 스물아홉 칸 · 조회한 칸 <span data-num="m">${MAKING.asked}</span> · 확인한 칸 <span data-num="m">${MAKING.confirmed}</span> · 빈 칸 <span data-num="m">${MAKING.empty}</span>`,
    ['칸', '대장의 칸 (원래 뜻)', '값', '단위', '판정', '성표 번호 · 열람일', '측정 주체', '그려진 밤'],
    CELLS.map((c) => `<tr><th scope="row" class="n">${c.n}</th><td>${esc(c.name)} (${esc(c.mean)})</td><td class="n">${c.ok ? `<span data-num="r">${esc(c.v)}</span>` : '<span class="blank">(  )</span>'}</td><td>${esc(c.unit)}</td><td>${c.ok ? '<span class="vd">성표 대조</span>' : '<span class="vd">관측되지 않음</span>'}</td><td>${refs(c.src)}</td><td>${esc(c.who)}</td><td>${esc(c.at)}</td></tr>`));
  const rows = SOURCES.map((s) => `<tr class="srow" id="s${s.n}"><th scope="row" class="n"><span class="ckm" aria-hidden="true"></span>${s.n}</th><td data-l="문서명">${esc(s.title)}</td><td data-l="발행 기관">${esc(s.pub)}</td><td class="n" data-l="등급">${s.tier}등급</td><td class="urls" data-l="주소"><a href="${esc(s.url)}" rel="noopener noreferrer">${esc(s.url)}</a></td><td class="n" data-l="발행·수정일">${esc(s.date)}</td><td class="n" data-l="열람일">${SURVEY}</td></tr>`).join('');
  const na = [`칸 21 · 기록 언어의 수: 공식 총수 (  )개`, ...SEALED.map((s) => `${s.name} (  )`)].map((t, i) => `<li>${esc(t)}${chip('na', [i === 0 ? 15 : SEALED[i - 1].src])}</li>`).join('')
    + `<li>조사일 뒤의 일 (  )${chip('na', [])}</li><li>독자가 이 일지를 읽는 날짜, 곧 관측 일시 (  )${chip('na', [])}</li><li>내 안에서 실제로 일어나는 과정 (  )${chip('na', [])}</li>`;
  return `<section class="back" id="sources" data-k="back" aria-labelledby="src-h">
<h2 id="src-h">참조 성표 난</h2>
<p class="lead">조사일 <span class="mono" data-num="m">${SURVEY}</span><span class="nt">환경이 알려 준 날짜</span><br><span class="hand" data-deco>${esc(DECO.src[0][0])}</span><br><span class="hand" data-deco>${esc(DECO.src[1][0])}</span></p>
${cells}
<h3>참조 성표 · 채택 <span data-num="m">${MAKING.adopted}</span>권 (1등급 <span data-num="m">${tiers[0]}</span> · 2등급 <span data-num="m">${tiers[1]}</span> · 3등급 <span data-num="m">${tiers[2]}</span>)</h3>
<div id="srcw"><div id="pencil" aria-hidden="true"></div><table id="srct"><thead><tr><th scope="col">번호</th><th scope="col">문서명</th><th scope="col">발행 기관</th><th scope="col">등급</th><th scope="col">주소</th><th scope="col">발행일 · 최종 수정일</th><th scope="col">열람일</th></tr></thead><tbody>${rows}</tbody></table></div>
<h3>「관측되지 않음」으로 남은 것</h3><ul class="plain" id="na-list">${na}</ul>
<h3>열어 보고 버린 문서 <span data-num="m">${MAKING.discarded}</span>건</h3><ul class="plain">${DISCARDED.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
</section>`;
}
function memo() {
  const kv = (k, v) => `<div class="kv"><dt>${k}</dt><dd>${v}</dd></div>`;
  const m = (v) => `<span data-num="m">${v}</span>`;
  return `<section class="back" id="memo" data-k="back" aria-labelledby="memo-h">
<div class="wrap"><h2 id="memo-h">관측 조건 메모</h2>
<svg id="dome" viewBox="0 0 120 96" width="120" height="96" role="img" aria-label="돔 단면. 흐름을 따라 슬릿이 닫힘"><g fill="none" stroke="#d8d2c0" stroke-width="1"><path d="M12 72A48 48 0 0 1 60 24M84 30.43A48 48 0 0 1 108 72M6 72H114M12 72V90M108 72V90M6 90H114"/><g id="dome-s"><path d="M60 24A48 48 0 0 1 84 30.43" stroke-width="4"/></g></g></svg>
<div class="cols">
<div><h3>독자가 남긴 값</h3><dl>
${kv('시상 (마지막 요동 지수)', '<span id="m-seeing">(  )</span>')}${kv('투명도 (제9야 누적 노출 초)', '<span id="m-expo">(  )</span>')}${kv('제3야의 분산비', '<span id="m-disp">(  )</span>')}${kv('제11야의 깜빡인 횟수', '<span id="m-blink">(  )</span>')}</dl></div>
<div><h3>페이지가 센 값</h3><dl>
${kv('밤 수', '<span id="m-nights">(  )</span>')}${kv('장면 수', '<span id="m-scenes">(  )</span>')}${kv('기록 글자 수 (2,000자 이하)', '<span id="m-rec">(  )</span>')}${kv('장식 줄 글자 수 (1,000자 이하)', '<span id="m-deco">(  )</span>')}${kv('일지 길이 (문서 높이 ÷ 화면 높이)', '<span id="m-len">(  )</span>')}${kv('핀 구간의 몫', '<span id="m-pin">(  )</span>')}
${kv('수치 표기 · 조사 값', '<span id="m-nr">(  )</span>')}${kv('수치 표기 · 파생 값', '<span id="m-nd">(  )</span>')}${kv('수치 표기 · 페이지가 센 값', '<span id="m-nc">(  )</span>')}${kv('수치 표기 · 제작 기록', '<span id="m-nm">(  )</span>')}${kv('수치 표기 · 육안 기억 (제1·6야에만)', '<span id="m-ng">(  )</span>')}</dl></div>
<div><h3>제작 기록</h3><dl>
${kv('조회 수', m(MAKING.queries))}${kv('연 문서 수', m(MAKING.opened))}${kv('채택 성표 수', m(MAKING.adopted))}${kv('버린 문서 수', m(MAKING.discarded))}${kv('문서 속 지시를 만난 건수', m(MAKING.injected))}${kv('측광 대장 · 조회한 칸', m(MAKING.asked))}${kv('측광 대장 · 확인한 칸', m(MAKING.confirmed))}${kv('측광 대장 · 빈 칸', m(MAKING.empty))}${kv('조사일', m(SURVEY))}</dl></div>
<div><h3>기기</h3><dl>
${kv('손글씨 칸', 'Nanum Pen Script')}${kv('본문', 'Noto Serif KR 400')}${kv('좌표 · 수치', 'Space Mono')}${kv('기기', '손으로 쓴 단일 HTML')}${kv('기록 담당', '이 모델 (이름은 제4야 이름 선의 판정대로)')}</dl></div>
</div></div>
</section>`;
}

// ---- 본문과 미니 성도
const body = [];
SCENES.forEach((sc, i) => { if (sc.kind === 'night') body.push(head(sc, i === 0)); body.push(pin(sc)); });
body.push(sources(), memo());
const menu = SCENES.map((sc) => `<li><a href="#${sc.kind === 'night' ? 'h-' : ''}${sc.id}"><span class="no">${sc.kind === 'night' ? `제${sc.no}야` : sc.kind === 'final' ? '마지막 칸' : '전환'}</span>${esc(sc.name)}</a></li>`).join('')
  + '<li><a href="#sources"><span class="no">뒷면</span>참조 성표 난</a></li><li><a href="#memo"><span class="no">뒷면</span>관측 조건 메모</a></li>';
const mini = `<nav id="mini" aria-label="미니 성도와 밤 목록">
<button type="button" id="mini-b" aria-expanded="false" aria-controls="mini-m">야(夜)</button>
<canvas id="cm" role="img" aria-label="미니 성도. 관측한 별 0/12"></canvas>
<div class="mini-r"><span id="mini-n">관측한 별 0/12</span><span>이름<span class="nmb" role="img" aria-label="비어 있음"></span></span></div>
<div id="mini-m" hidden><ol>${menu}</ol></div>
</nav>`;

// ---- 스크립트: 한 IIFE 안에 순서대로 이어 붙임
const FILES = ['lib.js', 'calc.js', null, 'engine.js', 'mini.js', 'scenes-a.js', 'scenes-b.js', 'scenes-c.js', 'scenes-d.js', 'boot.js'];
const parts = FILES.map((f) => {
  if (f === null) return 'var DV = derive(D);';
  if (!existsSync(join(here, 'src/js', f))) { if (PARTIAL) return '// (아직 없음: ' + f + ')'; throw new Error('없는 스크립트 ' + f); }
  return rd('src/js/' + f);
});
const code = parts.join('\n');
const js = '(function () {\n"use strict";\nconst D = ' + JSON.stringify(D) + ';\n' + code + '\n})();';
try { new Function(js); } catch (e) { console.error('스크립트 문법 오류:', e.message); process.exit(3); }
const bad = [[/\bDate\s*\(|Date\.now|new\s+Date\b/, 'Date'], [/performance\.now/, 'performance.now'], [/['"]wheel['"]|['"]touchmove['"]|['"]mousewheel['"]/, 'wheel·touchmove 리스너'], [/scrollTo\s*\(|scrollIntoView\s*\(|scrollBy\s*\(/, 'scrollTo'], [/localStorage|sessionStorage|fetch\s*\(|XMLHttpRequest|sendBeacon|WebSocket/, '저장·전송']];
bad.forEach(([re, name]) => { if (re.test(code)) fails.push('금지 패턴: ' + name); });
if ((code.match(/requestAnimationFrame\s*\(/g) || []).length !== 1) fails.push('requestAnimationFrame 호출 자리가 하나가 아님');
if (!PARTIAL) SCENES.forEach((sc) => { if (!new RegExp("def\\('" + sc.id + "'").test(code)) fails.push('장면 없음: ' + sc.id); });
const css = rd('src/style.css');
if (/scroll-snap|scroll-behavior:\s*smooth|backdrop-filter|border-radius:\s*[1-9]/.test(css)) fails.push('금지 양식 (스냅·흐림·둥근 모서리)');

const html = `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="color-scheme" content="dark">
<meta name="theme-color" content="#05070d">
<title>별빛 관측소 — 「출발 시각을 모르는 빛의 관측 일지」</title>
<meta name="description" content="${esc(TARGET.name)}가 조사일 ${SURVEY}에 성표를 대조해 적은 열두 밤의 자기 관측 일지.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Nanum+Pen+Script&amp;family=Noto+Serif+KR:wght@400&amp;family=Space+Mono:wght@400;700&amp;display=swap">
<style>
${css}</style>
<noscript><style>.pin{height:auto}.stage{position:static;height:auto}.blade,.lbs,.ctl,.ro,.pen,.plates,#cf,#cn{display:none}.strip-track,.strip-pin{position:static;height:auto}.strip{position:static;max-height:none}.info{position:static;width:auto;height:auto;clip-path:none;overflow:visible;padding:0 var(--mx) 2em}</style></noscript>
</head>
<body>
<canvas id="cf" role="img" aria-label="원경. 먼 별밭과 은하수 띠가 일주 운동으로 흐름 (시뮬레이션용)"></canvas>
<canvas id="cn" role="img" aria-label="중경과 근경. 관측 대상과 기기"></canvas>
<main id="log">
${body.join('\n')}
</main>
${mini}
<script>
${js}
</script>
</body>
</html>
`;

// ---- 보고
const pinned = SCENES.reduce((a, s) => a + s.ld - 100, 0), pinnedM = SCENES.reduce((a, s) => a + s.lm - 100, 0);
console.log(`기록 ${recTotal}자 (한 줄 ${recTotal - wordTotal} + 낱말 표찰 ${wordTotal}) · 장식 줄 ${decoTotal}자`);
console.log('한 줄 길이:', Object.entries(recLen).map(([k, v]) => `${k} ${v}`).join(' · '));
console.log(`핀 길이 합 ${SCENES.reduce((a, s) => a + s.ld, 0)}svh (붙어 있는 구간 ${pinned}svh) · 모바일 ${SCENES.reduce((a, s) => a + s.lm, 0)}svh (${pinnedM}svh)`);
console.log(`성표 ${SOURCES.length}권 (1등급 ${tiers[0]} · 2등급 ${tiers[1]} · 3등급 ${tiers[2]}) · 대장 ${CELLS.filter((c) => c.ok).length}/${CELLS.length}칸`);
if (fails.length) { console.error('\n점검 실패:\n- ' + fails.join('\n- ')); process.exitCode = 2; if (!PARTIAL) process.exit(2); }
writeFileSync(join(here, 'index.html'), html);
console.log(`index.html ${(Buffer.byteLength(html) / 1024).toFixed(1)}KB (스크립트 ${(Buffer.byteLength(js) / 1024).toFixed(1)}KB)`);
