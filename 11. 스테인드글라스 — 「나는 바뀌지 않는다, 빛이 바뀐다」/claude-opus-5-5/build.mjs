// 빌드: src/와 research/의 조각을 의존성 없는 한 파일 index.html로 합친다 (Node 내장 모듈만)
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { parseDay, isoDay, daysDiff, group3, fmt, fmtTrim } from './src/js/calc.mjs';

const ROOT = dirname(fileURLToPath(import.meta.url));
const rd = (p) => readFileSync(join(ROOT, p), 'utf8');
const jr = (p) => JSON.parse(rd(p));

// ----- 자재 -----
const SRCF = jr('research/01-sources.json');
const CELLS = jr('research/02-cells.json');
const ITEMS = jr('research/03-items.json');
const CORR = jr('research/04-corrections.json');
const INTAKE = jr('research/05-intake.json');
const TEXT = jr('src/text.json');
const SCENES = jr('src/scenes.json').scenes;
const CSS = rd('src/style.css');

const SOURCES = SRCF.sources;
const SRC = Object.fromEntries(SOURCES.map((s) => [s.no, s]));
const CELL = Object.fromEntries(CELLS.cells.map((c) => [c.no, c]));
const ITEM = Object.fromEntries(ITEMS.items.map((i) => [i.no, i]));
const FAM = CELLS.family.rows;
const RDAY = INTAKE.researchDate; // 조사일
const NQUERY = INTAKE.queries.length; // 보낸 조회 수
const ACC = [...new Set(SOURCES.map((s) => s.accessed))];
if (ACC.length !== 1) throw new Error('열람일이 여러 날이다: 꼬리표 표기를 바꿔야 한다');

// ----- 계산 값 (식과 입력 칸은 라벨 곁에 함께 적는다) -----
const F = {};
const SHIP = CELL[1].v.date, CUT = CELL[2].v.ym, CUTDAY = isoDay(parseDay(CUT));
F.shipMinusCut = daysDiff(CUT, SHIP);
F.sinceCut = daysDiff(CUT, RDAY);
F.firstShip = FAM[0].release;
F.sinceFirst = daysDiff(F.firstShip, RDAY);
F.cutDayFromFirst = daysDiff(F.firstShip, CUT);
F.shipDayFromFirst = daysDiff(F.firstShip, SHIP);
F.famDay = FAM.map((r) => daysDiff(F.firstShip, r.release));
F.famLag = FAM.map((r) => (r.cutoff ? daysDiff(r.cutoff, r.release) : null));
F.famGap = FAM.slice(1).map((r, k) => daysDiff(FAM[k].release, r.release));
F.supportLeft = daysDiff(RDAY, CELL[3].v.date);
F.lineScale = 10000; // 두루마리 한 줄 = 1만 토큰 (10의 거듭제곱, 1,000줄 아래)
F.lines = CELL[6].v.tokens / F.lineScale;
F.outLines = CELL[7].v.tokens / F.lineScale;
F.ctxOverOut = CELL[6].v.tokens / CELL[7].v.tokens;
F.ctxVsPrev = CELL[6].v.tokens / CELL[11].v.context;
F.px = CELL[18].v.maxW * CELL[18].v.maxH;
F.outOverIn = CELL[9].v.usd / CELL[8].v.usd;
F.batchIn = CELL[8].v.usd * (1 - CELL[10].v.batchPct / 100);
F.batchOut = CELL[9].v.usd * (1 - CELL[10].v.batchPct / 100);
F.charsPerTok = CELL[22].v.chars / CELL[22].v.tokens;
F.tokPer100 = 100 / F.charsPerTok;
F.ttft = CELL[15].v.s; F.tps = CELL[14].v.tps;
F.clockTravel = CELL[7].v.tokens / F.tps;
F.clockTotal = F.ttft + F.clockTravel;
F.stakeSec = F.clockTravel > 100 ? 10 : 1;
F.stakes = Math.ceil(F.clockTravel / F.stakeSec) + 1;
F.rpmGap = 60 / CELL[16].v.tiers[0].rpm;
F.outVsPrev = CELL[9].v.usd / CELL[11].v.output;
const ROWS = CORR.rows; const nSt = (s) => ROWS.filter((r) => r.status === s).length;
F.diff = nSt('diff'); F.same = nSt('same'); F.unknown = nSt('unknown'); F.empty = nSt('empty');
const NQ = CELLS.cells.filter((c) => c.queried).length, NC = CELLS.cells.filter((c) => c.status === 'confirmed').length, NE = CELLS.cells.length - NC;
if (F.shipMinusCut !== 84 || F.sinceCut !== 164 || F.sinceFirst !== 568) console.warn('계산 값 확인 필요', F);

// ----- 표기 도구 -----
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const uniq = (a) => [...new Set(a)];
const tSrc = (nos) => `<span class="tag t-src"><span class="seal" aria-hidden="true"></span><b>「성적서 첨부」</b>${uniq(nos).map((n) => `<a href="#src-${n}" aria-label="성적서 ${n}번">${n}</a>`).join('·')}<small>열람 ${ACC[0]}</small></span>`;
const tMem = () => '<span class="tag t-mem">「시공자 기억」</span>';
const tOpn = () => '<span class="tag t-opn">「시공자 소견」</span>';
const tNone = (sub) => `<span class="tag t-none"><span class="ring" aria-hidden="true"></span>「성적서 없음${sub ? '(' + sub + ')' : ''}」</span>`;
const N = (kind, txt, dyn) => `<span class="num" data-num="${kind}"${dyn ? ` data-dyn="${dyn}"` : ''}>${esc(txt)}</span>`;
const KIND = { src: '성적서 값', calc: '계산 값', count: '센 값', rec: '반입 기록' };
const kind = (k) => `<span class="kind">${KIND[k]}</span>`;
const fx = (s) => `<span class="f">${s}</span>`;
const ill = () => '<span class="illus">설명용</span>';
const deco = (id, txt) => `<span data-deco="${id}">${esc(txt)}</span>`;
const DECO = TEXT.deco;
const dLen = (s) => Array.from(s).length;
const bLen = (s) => Array.from(s.replace(/\s+/g, ' ').trim()).length;

// ----- 장면별 수치 라벨 -----
// lb(앵커, [보일 p 범위], 내용, 선택: {cls, dx, dy, cond})
const lb = (a, show, html, o = {}) => `<div class="lb${o.cls ? ' ' + o.cls : ''}" data-a="${a}" data-show="${show.join(',')}"${o.showm ? ` data-showm="${o.showm.join(',')}"` : ''}${o.dx ? ` data-dx="${o.dx}"` : ''}${o.dy ? ` data-dy="${o.dy}"` : ''}${o.cond ? ` data-cond="${o.cond}"` : ''}>${html}</div>`;
const hit = (id, a, show, label, cap) => `<button type="button" class="hit" data-hit="${id}" data-a="${a}" data-show="${show.join(',')}" aria-label="${esc(label)}"><span class="cap" aria-hidden="true">${esc(cap)}</span></button>`;
const sheet = (id, title, body) => `<div class="sheet" id="${id}" role="dialog" aria-label="${esc(title)}" hidden><button type="button" class="x" aria-label="닫기">×</button><h3>${esc(title)}</h3>${body}</div>`;
const dl = (rows) => '<dl>' + rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${v}</dd>`).join('') + '</dl>';
const srcRows = (nos) => uniq(nos).map((n) => { const s = SRC[n]; return [`성적서 ${n}`, `${esc(s.title)} · ${esc(s.issuer)}<br><span class="url">${esc(s.url)}</span> <a href="${esc(s.url)}" rel="noopener noreferrer">열기</a><br>발행 ${esc(s.date)} · 열람 ${esc(s.accessed)}`]; });
const verdictTag = (v, nos) => (v === 'src' ? tSrc(nos) : v === 'mem' ? tMem() : v === 'opn' ? tOpn() : v === 'none-undisclosed' ? tNone('비공개') : tNone());
const T12 = Object.fromEntries(CELL[12].v.tests.map((t) => [t.id, t]));
const T23 = Object.fromEntries(CELL[23].v.tests.map((t) => [t.id, t]));
const AA = CELL[13].v;

const L = {}, H = {}, C = {}, SH = {};
// 품목 01
L.i01 = [
  lb('record', [0.42, 0.6], `<b>자재 검수 조서</b>${fx(deco('i01-0', DECO.i01[0]))}조회 ${N('rec', NQUERY)} · 연 문서 ${N('rec', INTAKE.opened)} · 채택 ${N('rec', INTAKE.adopted)} · 버림 ${N('rec', INTAKE.discarded)} ${kind('rec')}${fx(`조사일 ${N('rec', RDAY)} · 반입 품명: 실행 환경이 통지(${esc(ITEM[1].value.split('· 모델 ID ')[1] || 'claude-opus-5-5')})`)}`),
  lb('clips', [0.44, 0.6], `클립에 물린 성적서 ${N('rec', INTAKE.adopted)}장 · 기둥 발치에 엎은 문서 ${N('rec', INTAKE.discarded)}장`, { dy: -40 }),
  lb('grid', [0.54, 0.74], `계량 견본창 ${N('count', CELLS.cells.length)}칸 · 조회 ${N('rec', NQ)} · 확인 ${N('rec', NC)} · 빈 ${N('rec', NE)} ${kind('rec')}`, { dx: 60 }),
  lb('hoops', [0.24, 0.34], `9번 상자 고리 ${N('src', CELL[19].v.count)}개 = 부속 철물 수(칸 19) ${tSrc(CELL[19].src)}${fx(`10번 상자 고리 ${N('src', CELL[20].v.count)}개 = 설치처 수(칸 20) ${tSrc(CELL[20].src)}`)}${fx(`분필 가위표 ${N('count', 2)}개: 기억과 어긋난 상자(9 · 10)`)}`, { dy: -70 }),
  lb('sample', [0.345, 0.44], `첫 「성적서 첨부」 상자의 견본 단면 · 기포 ${N('count', 46)}개${fx('도장 홈의 번호: 성적서 ' + ITEM[1].src.join('·'))}`, { dx: 30, dy: 40 }),
  lb('main', [0.64, 1], `<span class="big">${N('rec', NC)}</span>칸 확인 · 조회 ${N('rec', NQ)}칸 · 빈 ${N('rec', NE)}칸 ${kind('rec')}`, { cls: 'main' }),
];
H.i01 = ITEMS.items.map((it) => hit('box' + it.no, 'box:' + it.no, [0.08, 0.74], `상자 ${it.no} ${it.name} — ${it.verdict === 'src' ? '「성적서 첨부」' : '판정'}, 꼬리표 뒷면 펼치기`, String(it.no)));
for (const it of ITEMS.items) SH['box' + it.no] = sheet('sheet-box' + it.no, `꼬리표 뒷면 — 상자 ${it.no} ${it.name}`, dl([['값', esc(it.value)], ['판정', verdictTag(it.verdict, it.src)], ['판정 사유', esc(it.reason)]].concat(srcRows(it.src))));
// 품목 02
L.i02 = [
  lb('scale', [0.45, 1], `멀리온 날짜 눈금 · 0 = 소성 완료일 · 한 마디 30일(기준물)`, { dx: 26 }),
  lb('mark', [0.75, 1], `빛 끝 = 출하일 ${N('src', SHIP)} ${tSrc(CELL[1].src)}`, { dx: 26 }),
  lb('ped', [0.55, 1], `대좌의 빈 납틀: 미공개 규격 수(칸 24) ${tNone()}${fx('연 문서에서 \'비공개\'라고 밝힌 문장을 찾지 못함')}`, { dx: 26 }),
  lb('cell:clear', [0.42, 0.62], deco('i02-1', DECO.i02[1]), { cond: 'i02unpressed', dx: 30 }),
  lb('main', [0.75, 1], `<span class="big">${N('calc', F.shipMinusCut)}</span>일 · 출하일 − 소성 완료일 ${kind('calc')}${fx(`${SHIP} − ${CUTDAY} = ${F.shipMinusCut}일 · 소성 완료일 ${CUT}은 그 달 말일로 셈 · 입력 칸 1·2`)}${tSrc(CELL[1].src.concat(CELL[2].src))}`, { cls: 'main' }),
];
C.i02 = `<button type="button" class="ctl" data-act="i02key" data-a="cells" data-show="0.2,1">유리 누르기<span class="sr-only"> — 누른 자리에 잠깐 새겨지는 말: ${deco('i02-0', DECO.i02[0])}</span></button>`;
// 품목 03
const famName = (r) => r.name.replace('Claude ', '');
L.i03 = [
  lb('plinth:day1', [0.17, 0.27], `하루 = 한 칸(기준물) · 이 창의 소성 완료일 ${N('src', CUT)} ${tSrc(CELL[2].src)}`, { dy: -60 }),
  lb('logz', [0.26, 0.36], `<b>로그 눈금</b> 1 · 10 · 100 · 1,000일`),
  ...FAM.map((r, k) => lb('plate:' + k, [0.37, 0.66], r.self ? `<b>이 창</b>` : `${esc(r.name)} · 출하 ${N('src', r.release)} · ${N('src', r.context >= 1e6 ? r.context / 1e6 + 'M' : r.context / 1e3 + 'K')} · ${N('src', '$' + r.input)}/${N('src', '$' + r.output)} ${tSrc([r.relSrc, r.specSrc])}`, { dy: -54 })),
  ...F.famGap.map((g, k) => lb('gap:' + k, [0.5, 0.66], `${N('calc', g)}일 ${fx(`${FAM[k + 1].release} − ${FAM[k].release} · 칸 25`)}`, { cls: 'small' })),
  ...FAM.map((r, k) => lb('chalk:' + k, [0.53, 0.66], r.cutoff ? `분필 ${N('calc', F.famLag[k])}일 = 출하 − 소성 완료 ${fx(`${r.release} − ${isoDay(parseDay(r.cutoff))} · 칸 25·26`)}` : `${esc(famName(r))} 소성 완료일 ${tNone()}`, { cls: 'small', dy: 26 })),
  lb('plate:6', [0.4, 0.66], `이 창 ÷ 앞 가마(${esc(CELL[11].v.model)}): 개구부 ${N('calc', fmtTrim(F.ctxVsPrev))}배 · 투사 단가 ${N('calc', fmtTrim(F.outVsPrev))}배 ${kind('calc')}${fx('1M ÷ 1M · $20 ÷ $25 · 입력 칸 6·9·11')}`, { dy: 30 }),
  lb('keystone', [0.38, 0.66], `머릿돌 납 점 ${N('src', CELL[5].v.count)}개 = 같은 가마 창 수(칸 5) ${tSrc(CELL[5].src)}${fx(`같은 5.5 계열 형제: Claude Sonnet 5.5 · Claude Haiku 5.5 ${tSrc(ITEM[4].src)}`)}`, { dy: -80 }),
  lb('refw', [0.37, 0.66], `기준 폭 = 개구부 1M 토큰(가장 큰 값) · 빛 띠 기준 $10`, { dy: 60, cls: 'small' }),
  lb('chart', [0.8, 0.92], `가마 온도 기록지 ${ill()} 곡선 모양과 눈금 간격${fx(`세로 눈금: 소성 완료일 ${N('src', CUT)} · 출하일 ${N('src', SHIP)} ${tSrc([1])}`)}${fx(`서랭 끝 뒤의 바늘 글: ${deco('i03-0', DECO.i03[0])}`)}`, { dy: -90 }),
  lb('needle', [0.78, 1], `바늘: <span data-dyn="needle">승온</span>`, { cls: 'small', dy: 16 }),
  lb('main', [0.62, 1], `<span class="big">${N('calc', F.sinceFirst)}</span>일 · 조사일 − 첫 가마 출하일 ${kind('calc')}${fx(`${RDAY} − ${F.firstShip} = ${F.sinceFirst}일 · 입력 칸 25 · 조사일은 반입 기록`)}${tSrc([FAM[0].relSrc])}`, { cls: 'main' }),
];
H.i03 = FAM.map((r, k) => hit('arch' + k, 'arch:' + k, [0.36, 0.64], `${r.self ? '이 창' : r.name} 명판 펼치기`, r.self ? '이 창' : famName(r)));
FAM.forEach((r, k) => { SH['arch' + k] = sheet('sheet-arch' + k, `명판 — ${r.self ? '이 창 · ' : ''}${r.name}`, dl([['출하일', N('src', r.release) + ' ' + tSrc([r.relSrc])], ['소성 완료일', r.cutoff ? N('src', r.cutoff) + ' (학습 자료 ' + esc(r.training) + ') ' + tSrc([r.cutSrc]) : tNone()], ['개구부 치수', N('src', group3(r.context)) + ' 토큰 ' + tSrc([r.specSrc])], ['1회 투사 면적', N('src', group3(r.maxOutput)) + ' 토큰 ' + tSrc([r.specSrc])], ['단가', N('src', '$' + r.input) + ' / ' + N('src', '$' + r.output) + ' (100만 토큰당) ' + tSrc([r.specSrc])]].concat(srcRows(uniq([r.relSrc, r.cutSrc, r.specSrc].filter(Boolean)))))); });
C.i03 = `<div class="ctl slider" role="slider" tabindex="0" data-slide="i03" data-ctlid="i03" data-a="chart" data-dy="40" data-show="0.78,1" aria-label="기록지 바늘 (좌우 방향키나 가로로 끌기)" aria-valuemin="0" aria-valuemax="100" aria-valuenow="25" aria-valuetext="승온">◀ 바늘 ▶</div>`;
// 품목 04
L.i04 = [
  lb('spec', [0.18, 0.62], `분광 띠 380-780nm · 21표본 · 투과율 곡선 모양과 빛의 색온도(2,900-5,600K) ${ill()}`, { cls: 'small' }),
  lb('slotrow:0', [0.18, 0.62], `받는 것 — 빛 든 칸 ${N('src', CELL[17].v.inputs)}(글 · 이미지) ${tSrc(CELL[17].src)}${fx('음성 · 영상은 입력 목록에 없음')}`, { cls: 'small' }),
  lb('slotrow:1', [0.18, 0.62], `내보내는 것 — 빛 든 칸 ${N('src', CELL[17].v.outputs)}(글) ${tSrc(CELL[17].src)}`, { cls: 'small' }),
  lb('plate', [0.75, 1], `판유리 한도 한 장 ${N('src', '8,000 × 8,000')} px ${tSrc(CELL[18].src)}${fx(`요청당 ${N('src', CELL[18].v.imagesPerRequest)}장 · 한 장 ${N('src', CELL[18].v.imageMB)} MB · 요청 ${N('src', CELL[18].v.requestMB)} MB · PDF 쪽수 한도 ${tNone()}`)}`),
  lb('ref', [0.75, 1], `기준판 100만 px`, { cls: 'small', dy: 20 }),
  lb('main', [0.75, 1], `<span class="big">${N('calc', fmt(F.px / 1e4))}</span>만 px ${kind('calc')}${fx(`8,000 × 8,000 = ${group3(F.px)} px · 입력 칸 18`)}${tSrc(CELL[18].src)}`, { cls: 'main' }),
];
H.i04 = TEXT.glassNames.map((g, gi) => hit('pick' + gi, 'pick:' + gi, [0.18, 0.62], `${g} 셀 고르기 (분광 띠에 곡선 셋)`, g));
// 품목 05
const diffRows = ROWS.filter((r) => r.status === 'diff');
L.i05 = [
  lb('head:mem', [0.14, 0.84], `<b>시공자 기억 규격서</b> ${deco('i05-0', DECO.i05[0])} ${tMem()}`, { cls: 'small' }),
  lb('head:src', [0.14, 0.84], `<b>성적서 규격</b> · 번호는 행마다 ${tSrc(uniq(ROWS.flatMap((r) => r.srcNo)).sort((a, b) => a - b))}`, { cls: 'small' }),
  lb('ruler', [0.3, 1], `<div data-dyn="i05row"></div>`, { dx: 12 }),
  lb('rulerhead', [0.4, 0.75], `대조 자 머리 ${N('count', ROWS.length)}칸 · 어긋난 행마다 판유리 한 장`, { cls: 'small', dy: 30 }),
  lb('unknown', [0.32, 0.62], `${deco('i05-1', DECO.i05[1])} — ${N('count', F.unknown)}행`, { cls: 'small', dy: 20 }),
  lb('gap', [0.69, 0.81], `<b>정정 내역 첫 줄</b> · ${esc(diffRows[0].k)} ${diffRows[0].no} ${esc(diffRows[0].name)} — 기억 ‘${esc(diffRows[0].mem)}’ → 성적서 ‘${esc(diffRows[0].src)}’ ${tSrc(diffRows[0].srcNo)}`, { cls: 'small', dy: -10 }),
  lb('floorlist', [0.88, 1], `<b>정정 내역 ${N('count', F.diff)}건</b> · 따른 쪽은 모두 성적서<ul class="mini">${diffRows.map((r) => `<li>${esc(r.k)} ${r.no} ${esc(r.name)} · ${esc(r.reason)} ${tSrc(r.srcNo)}</li>`).join('')}</ul>`),
  lb('main', [0.5, 1], `<span class="big">${N('count', F.diff)}</span>행 어긋남 · 기억 없음 ${N('count', F.unknown)}행 · 같음 ${N('count', F.same)} · 빈 ${N('count', F.empty)} ${kind('count')}`, { cls: 'main' }),
];
C.i05 = `<div class="ctl grab" role="slider" tabindex="0" data-grab="i05" data-ctlid="i05" data-a="ruler" data-dx="-60" data-show="0.3,1" data-label="대조 자" aria-orientation="vertical" aria-label="대조 자 (누르거나 Enter로 잡기)" aria-valuemin="1" aria-valuemax="${ROWS.length}" aria-valuenow="1" aria-valuetext="${esc(ROWS[0].k + ' ' + ROWS[0].no + ' ' + ROWS[0].name)}">대조 자 ↕</div>`;
// 품목 06
const c10 = CELL[10].v;
L.i06 = [
  lb('pool:in', [0.5, 1], `입광 단가 ${N('src', '$' + CELL[8].v.usd)} ${tSrc(CELL[8].src)}`, { cls: 'small' }),
  lb('pool:out', [0.5, 1], `투사 단가 ${N('src', '$' + CELL[9].v.usd)} ${tSrc(CELL[9].src)}`, { cls: 'small' }),
  lb('pool:ref', [0.5, 1], `기준 웅덩이 $1`, { cls: 'small' }),
  lb('pool:disc', [0.6, 1], `점선: 일괄 처리 ${N('src', c10.batchPct + '%')} 할인 → ${N('calc', '$' + F.batchIn)} / ${N('calc', '$' + F.batchOut)} ${fx('$4 × 0.5 · $20 × 0.5 · 입력 칸 8·9·10')}${fx(`캐시 읽기 ${N('src', '$' + fmt(c10.cacheRead, 2))}(입력가의 ${N('src', c10.cacheReadPct + '%')}) · 캐시 쓰기 5분 ${N('src', '$' + c10.cacheWrite5m)} · 1시간 ${N('src', '$' + c10.cacheWrite1h)} ${tSrc(CELL[10].src)}`)}`, { cls: 'small' }),
  lb('marker', [0.3, 1], `<span data-dyn="floorword">빛 밖</span><span class="sr-only"> · 셀 색에 묶인 바닥 낱말 다섯: ${deco('i06-0', DECO.i06[0])}</span>`, { cls: 'small word', dx: 22, dy: -14 }),
  lb('main', [0.82, 1], `<span class="big">${N('src', '$' + CELL[9].v.usd)}</span>/ 100만 토큰 · 투사 단가 ${tSrc(CELL[9].src)}${fx(`투사 ÷ 입광 = ${N('calc', fmtTrim(F.outOverIn))}배 · $20 ÷ $4 · 입력 칸 8·9 ${kind('calc')}`)}`, { cls: 'main' }),
];
C.i06 = `<div class="ctl grab" role="slider" tabindex="0" data-grab="i06" data-ctlid="i06" data-a="marker" data-dx="-70" data-dy="10" data-show="0.3,1" data-label="사람 표식" aria-label="사람 표식 (누르거나 Enter로 잡기)" aria-valuemin="-160" aria-valuemax="160" aria-valuenow="0" aria-valuetext="바닥 빛 밖">표식 ✥</div>`;
// 품목 07
L.i07 = [
  lb('frame', [0.25, 0.5], `기준틀 10×10 · 한 칸 = 한 글자 · 알 하나 = 1토큰`, { cls: 'small', dy: -40 }),
  lb('langs', [0.55, 1], `벽의 빛 금 ${N('src', CELL[21].v.languages)}줄 = 표기 언어 수(칸 21) ${tSrc(CELL[21].src)}${fx(`한국어 ${N('src', CELL[21].v.korean + '%')}(영어 = 100%, ${esc(CELL[21].cond)})`)}`, { cls: 'small' }),
  lb('frame', [0.5, 0.75], `취급 주의(항목 13): 언어마다 출력 품질이 다름 ${tSrc(ITEM[13].src)}`, { cls: 'small', dy: 50 }),
  lb('main', [0.45, 1], `<span class="big">${N('calc', F.tokPer100)}</span>토큰 / 100글자 ${kind('calc')}${fx(`100 ÷ ${fmtTrim(F.charsPerTok)} = ${F.tokPer100} · ${fmtTrim(F.charsPerTok)} = 250만 글자 ÷ 100만 토큰 · 입력 칸 22`)}${tSrc(CELL[22].src)}`, { cls: 'main' }),
];
// 품목 08
L.i08 = [
  lb('pillar', [0.3, 1], `돌기둥 새김: 개구부 치수 ${N('src', group3(CELL[6].v.tokens))}토큰 ${tSrc(CELL[6].src)}${fx(`개구부 ÷ 1회 투사 = ${N('calc', fmtTrim(F.ctxOverOut, 1))}배(칸 6·7) · 앞 가마 ${esc(CELL[11].v.model)} 대비 ${N('calc', fmtTrim(F.ctxVsPrev))}배(칸 6·11) ${kind('calc')}`)}`, { cls: 'small' }),
  lb('lead', [0.06, 0.45], `두루마리 한 줄 = 10,000토큰(실제 축척)`, { cls: 'small', dy: -36 }),
  lb('count', [0.1, 1], `${deco('i08-0', DECO.i08[0])}: ${N('count', '0', 'passing')} / ${N('count', '0', 'exited')} ${kind('count')}`, { cls: 'small' }),
  lb('threshold', [0.8, 1], `문턱 돌 = 1회 투사 면적 ${N('src', group3(CELL[7].v.tokens))}토큰 = ${N('calc', fmtTrim(F.outLines, 1))}줄 ${tSrc(CELL[7].src)}${fx(`일괄 처리 API 베타 ${N('src', '300K')} ${tSrc(CELL[7].src)}`)}`, { cls: 'small' }),
  lb('main', [0.32, 1], `<span class="big">${N('src', CELL[6].v.tokens / 1e4)}</span>만 토큰 · 개구부 치수 ${tSrc(CELL[6].src)}${fx(`개구부에 한꺼번에 드는 줄 ${N('calc', F.lines)}줄 = ${group3(CELL[6].v.tokens)} ÷ ${group3(F.lineScale)} · 입력 칸 6 ${kind('calc')}`)}`, { cls: 'main' }),
];
C.i08 = `<div class="ctl slider" role="slider" tabindex="0" data-slide="i08" data-ctlid="i08" data-a="threshold" data-dy="-70" data-show="0.06,1" aria-label="두루마리 끝 밀어 넣기 (좌우 방향키나 가로로 끌기)" aria-valuemin="0" aria-valuemax="400" aria-valuenow="0" aria-valuetext="0줄 밀어 넣음">◀ 두루마리 끝</div>`;
// 품목 09
const TESTS = [
  { id: 'ipi', name: T23.ipi.name, short: '주입 공격', score: T23.ipi.score, full: T23.ipi.full, unit: '%', cond: T23.ipi.cond, also: T23.ipi.also, subject: 'Gray Swan(제조처 시스템 카드에 실림)', date: CELL[23].v.date, src: CELL[23].src, inner: { name: T23.sandbox.name, score: T23.sandbox.score, full: T23.sandbox.full, cond: T23.sandbox.cond } },
  { id: 'harmless', name: T23.harmless.name, short: '무해 응답', score: T23.harmless.score, full: T23.harmless.full, unit: '%', cond: T23.harmless.cond, also: T23.harmless.also, subject: '제조처', date: CELL[23].v.date, src: CELL[23].src },
  ...['swepro', 'tb4', 'hle', 'swemulti'].map((id) => ({ id, name: T12[id].name, short: { swepro: 'SWE Pro', tb4: '터미널', hle: 'HLE', swemulti: 'SWE 다국어' }[id], score: T12[id].score, full: T12[id].full, unit: '%', cond: T12[id].cond, subject: '제조처', date: CELL[12].v.date, src: CELL[12].src })),
  { id: 'aa', name: AA.index, short: 'AA 지수', score: AA.variants[0].score, full: null, unit: '', cond: '엔드포인트 ' + AA.endpoint, subject: 'Artificial Analysis(제3자)', date: null, src: CELL[13].src, variants: AA.variants },
];
L.i09 = [
  ...TESTS.map((t, k) => lb('test:' + k, [0.42, 0.66], t.full ? `${esc(t.name)} ${N('src', fmt(t.score, 1) + '%')} / 만점 100% ${fx(`${esc(t.cond)} · 측정 ${esc(t.subject)} · 발표 ${t.date}${t.also ? ' · ' + esc(t.also) : ''}`)}${t.inner ? fx(`안쪽 고리: ${esc(t.inner.name)} ${N('src', fmt(t.inner.score, 1) + '%')} · ${esc(t.inner.cond)}`) : ''}${tSrc(t.src)}` : `${esc(t.name)} · 만점 없음, 곧은 눈금 ${fx(t.variants.map((v) => `${v.name} ${N('src', fmt(v.score, 2))}`).join(' · '))}${fx(`${esc(t.cond)} · 측정 ${esc(t.subject)}`)}${tSrc(t.src)}`, { cls: 'small', showm: [+(0.42 + k * 0.032).toFixed(3), +(0.42 + k * 0.032 + 0.07).toFixed(3)] })),
  ...TESTS.map((t, k) => lb('weak:' + k, [0, 1], `${esc(TEXT.weak[t.id])} ${tOpn()}`, { cls: 'small', cond: 'weak' + k })),
  lb('limits', [0.12, 0.42], `<b>제조처가 밝힌 한계</b>(항목 13) ${esc(ITEM[13].value)} ${tSrc(ITEM[13].src)}${fx(`사용 제한 조건(항목 14): ${esc(ITEM[14].value)} ${tSrc(ITEM[14].src)}`)}`, { cls: 'small' }),
  lb('count', [0.3, 1], `깬 셀 ${N('count', '0', 'cracked')} · 약점 이름표 ${N('count', '0', 'weakshown')} ${kind('count')}`, { cls: 'small' }),
  lb('main', [0.42, 1], `<span class="big">${N('src', fmt(T23.ipi.score, 1))}</span>% · 간접 프롬프트 주입 공격 성공률(k=15) ${tSrc(CELL[23].src)}`, { cls: 'main' }),
];
H.i09 = TESTS.map((t, k) => hit('brk' + k, 'brk:' + k, [0.1, 0.64], `${t.short} 셀 누르기 (균열을 내거나 약점 이름표 걸기)`, t.short));
// 품목 10
L.i10 = [
  lb('wick', [0.22, 0.34], `초 한 자루 · 창 안쪽 1.5m, 높이 1m ${ill()}`, { cls: 'small', dx: 30 }),
  lb('memtag', [0.35, 1], `대화 밖에 남기는 기능: 메모리 도구(부속 철물, 칸 19) ${tSrc(CELL[19].src)}`, { cls: 'small' }),
  lb('P:start', [0.44, 0.58], `출발선에 머무는 몫 = 첫 빛까지 ${N('src', fmt(F.ttft, 2))}초 ${fx(`${esc(CELL[15].v.variant)}, 기본 effort · ${esc(CELL[15].cond)} · 측정 Artificial Analysis`)}${tSrc(CELL[15].src)}`, { cls: 'small' }),
  lb('P:front', [0.56, 0.72], `투사 속도 ${N('src', fmt(F.tps, 2))}토큰/초 (${esc(CELL[14].v.variant)}) ${tSrc(CELL[14].src)}${fx('말뚝 하나 = 10초')}`, { cls: 'small' }),
  lb('P:end', [0.8, 0.9], `요청 간격의 빛 금 ${N('calc', fmtTrim(F.rpmGap, 3))}초 ${fx(`60 ÷ 4,000 · Start 등급 ${N('src', '4,000')} RPM · 입력 칸 16`)}${tSrc(CELL[16].src)}`, { cls: 'small' }),
  lb('main', [0.42, 1], `<span class="big">${N('calc', fmt(F.clockTravel, 1))}</span>초 · 1회 투사 면적 ÷ 투사 속도 ${kind('calc')}${fx(`${group3(CELL[7].v.tokens)} ÷ ${fmt(F.tps, 2)} = ${fmt(F.clockTravel, 1)}초 · 입력 칸 7·14 · 시계 0-${N('calc', fmt(F.clockTotal, 1))}초(첫 빛 ${fmt(F.ttft, 2)}초 포함)`)}${tSrc(CELL[7].src.concat(CELL[14].src))}`, { cls: 'main' }),
];
C.i10 = `<button type="button" class="ctl" data-candle data-a="candle" data-dx="20" data-show="0,1" aria-pressed="false">초 켜기</button>`;
// 품목 11
L.i11 = [
  lb('slot:cut', [0.4, 1], `소성 완료일 ${N('src', CUT)} ${tSrc(CELL[2].src)}`, { cls: 'small', dy: 16 }),
  lb('slot:ship', [0.4, 1], `출하일 ${N('src', SHIP)} ${tSrc(CELL[1].src)}${fx(`출하일 − 소성 완료일 = ${N('calc', F.shipMinusCut)}일 · 칸 1·2`)}`, { cls: 'small', dy: 16 }),
  lb('slot:research', [0.4, 1], `조사일 ${N('rec', RDAY)} ${kind('rec')}`, { cls: 'small', dy: 16 }),
  lb('slot:support', [0.4, 1], `보수 지원 종료일 ${N('src', CELL[3].v.date)} 전에는 종료하지 않음 ${tSrc(CELL[3].src)}${fx(`보수 지원 종료일 − 조사일 = ${N('calc', F.supportLeft)}일 이상 · 칸 3`)}`, { cls: 'small', dy: 16 }),
  lb('slot:reader', [0.4, 1], `독자가 읽는 날: ${deco('i11-1', DECO.i11[1])} · —일`, { cls: 'small', dy: 16 }),
  lb('hatch', [0.32, 0.62], `${deco('i11-0', DECO.i11[0])} · 하루 한 칸, 30일마다 굵은 줄`, { cls: 'small', dy: -30 }),
  lb('dots', [0, 1], `찍힌 점 ${N('count', '0', 'dots')}개: 별빛이 떠난 시각 ${ill()}`, { cls: 'small', cond: 'i11dots', dy: -40 }),
  lb('main', [0.3, 1], `<span class="big">${N('calc', F.sinceCut)}</span>일 · 조사일 − 소성 완료일 ${kind('calc')}${fx(`${RDAY} − ${CUTDAY} = ${F.sinceCut}일 · 입력 칸 2 · 조사일은 반입 기록`)}${tSrc(CELL[2].src)}`, { cls: 'main' }),
];
const SLOT = { cut: ['소성 완료일 칸', `${N('src', CUT)} (신뢰 지식 기준 · 학습 자료 기준 모두)`, 'src', CELL[2].src, '세 문서가 같은 달을 적음'], ship: ['출하일 칸', N('src', SHIP), 'src', CELL[1].src, '개요 문서와 발표문의 날짜'], research: ['조사일 칸', N('rec', RDAY), 'rec', [], '실행 환경의 시스템 안내문과 셸 시계'], support: ['보수 지원 종료일 칸', `${N('src', CELL[3].v.date)} 전에는 종료하지 않음`, 'src', CELL[3].src, '지원 종료 일정 표의 상태'], reader: ['독자가 읽는 날 칸', '모름 · 기기 시계를 읽지 않는다', 'none', [], '조사일 뒤의 날은 성적서가 없다'] };
H.i11 = Object.keys(SLOT).map((k) => hit('slot-' + k, 'slot:' + k, [0.4, 1], SLOT[k][0] + ' 판정과 근거 펼치기', SLOT[k][0].replace(' 칸', '')));
for (const k in SLOT) { const s = SLOT[k]; SH['slot-' + k] = sheet('sheet-slot-' + k, SLOT[k][0], dl([['값', s[1]], ['판정', s[2] === 'src' ? tSrc(s[3]) : s[2] === 'rec' ? '반입 기록' + kind('rec') : tNone()], ['근거', esc(s[4])]].concat(s[3].length ? srcRows(s[3]) : []))); }
// 준공 검사
L.fin = [
  lb('head', [0.06, 1], `<b>준공 검사표</b> 검사 항목: 창은 시공 당시와 같은가${fx(`셀 ${N('count', '—', 'cells')}개 · 직렬화 ${N('count', '—', 'bytes')}바이트 ${kind('count')}`)}`, { cls: 'small' }),
  lb('seeds', [0.34, 0.6], `시드 좌표(직렬화 순서) <div class="seeds" data-dyn="seeds"></div>`, { cls: 'small' }),
  lb('ink', [0.46, 0.6], `바이트 하나 = 잉크 점 하나 · 한 줄 64바이트 · ${N('count', '—', 'rows')}줄`, { cls: 'small', dy: -40 }),
  lb('floorpieces', [0.58, 0.72], `회랑 바닥에 쌓인 빛 조각: 시간대 ${N('count', '0', 'pieces')}곳`, { cls: 'small' }),
  lb('crc', [0.82, 1], `CRC-32 시공 직후 <code data-dyn="crcLoad">—</code> / 지금 <code data-dyn="crcNow">—</code> ${kind('calc')}${fx('직렬화한 셀 자료(시드, 꼭짓점, 색 번호, 기포)의 CRC-32 · 다시 계산 <span data-dyn="recount">0번</span>')}`, { cls: 'small' }),
  lb('verdict', [0.84, 1], `<span data-deco="fin-0" data-dyn="verdict">${esc(DECO.fin[0])}</span>`, { cond: 'crcDone', dy: 40 }),
  lb('settle', [0.92, 1], `<b>결산</b> 28칸 · 조회 ${N('rec', NQ)} · 확인 ${N('rec', NC)} · 빈 ${N('rec', NE)} ${kind('rec')}${fx(`출하일 − 소성 완료일 = ${N('calc', F.shipMinusCut)}일 ${tSrc(CELL[1].src.concat(CELL[2].src))}`)}${fx(`조사일 ${N('rec', RDAY)}`)}`),
  lb('main', [0.46, 1], `<span class="big">${N('count', '—', 'bytes')}</span>바이트 · 직렬화한 셀 자료 ${kind('count')}`, { cls: 'main' }),
];
C.fin = `<button type="button" class="ctl" data-act="recrc" data-a="crc" data-dy="60" data-show="0.82,1">다시 계산</button>`;
// 전환: 빛 조각 번호는 캔버스에, 묶음 이름은 제목에
for (const id of ['t1', 't2', 't3']) L[id] = [];

// ----- 장면 HTML -----
const MAINSPEC = {
  i01: { glyph: String(NC), unit: '칸' }, i02: { glyph: String(F.shipMinusCut), unit: '일' }, i03: { glyph: String(F.sinceFirst), unit: '일' },
  i04: { glyph: fmt(F.px / 1e4), unit: '만 px' }, i05: { glyph: String(F.diff), unit: '행' }, i06: { glyph: '$' + CELL[9].v.usd, unit: '/ 100만 토큰' },
  i07: { glyph: String(F.tokPer100), unit: '토큰' }, i08: { glyph: String(CELL[6].v.tokens / 1e4), unit: '만 토큰' }, i09: { glyph: fmt(T23.ipi.score, 1), unit: '%' },
  i10: { glyph: fmt(F.clockTravel, 1), unit: '초' }, i11: { glyph: String(F.sinceCut), unit: '일' }, fin: { glyph: '—', unit: '바이트', runtime: true },
};
let BODY = 0; const BODYLIST = [];
function bandHtml(sc) {
  const ln = TEXT.lines[sc.id]; if (!ln) return '';
  const n = bLen(ln.t); BODY += n; BODYLIST.push([sc.id, n]);
  const lim = ['i01', 'i03', 'i09', 'i10', 'fin'].includes(sc.id) ? 120 : sc.trans ? 30 : 60;
  if (n > lim) throw new Error(`${sc.id} 본문 ${n}자 > ${lim}`);
  const tag = ln.v === 'src' ? tSrc(ln.src) : ln.v === 'mem' ? tMem() : tOpn();
  let head = '';
  if (sc.id === 'i01') head = `<span class="lead" data-bandshow="0,0.08"><span class="h1" role="heading" aria-level="1">나는 바뀌지 않는다, 빛이 바뀐다</span><span class="sub">스테인드글라스 창 1조 시방서 겸 견적서 — ${esc(ITEM[1].value.split(' · ')[0])} ${tSrc(ITEM[1].src)}</span></span>`;
  return `<div class="band-wrap"><p class="band">${head}<span${sc.id === 'i01' ? ' data-bandshow="0.08,1"' : ''}><span class="line" data-body="${sc.id}">${esc(ln.t)}</span> ${tag}</span></p></div>`;
}
function sceneHtml(sc) {
  const vd = sc.vh[0], vm = sc.vh[1];
  if (sc.kind === 'flow') return `<section class="scene flow" id="s-${sc.id}" data-id="${sc.id}" style="--vd:${vd};--vm:${vm}" aria-label="흐름 구간: 품목 ${sc.before.slice(1)} 앞"><p class="sr-only">${sc.three.map((t, i) => `p=${[0, 0.5, 1][i]}: ${esc(t)}`).join(' / ')}</p></section>`;
  if (sc.kind === 'doc') return sc.id === 'list' ? listHtml(sc) : plateHtml(sc);
  const isItem = /^i\d\d$/.test(sc.id);
  const title = sc.trans ? `<h2 class="title" id="h-${sc.id}"><span class="hour">${esc(sc.hour)}</span><span class="nm">「${esc(sc.name)}」</span></h2><p class="group" role="heading" aria-level="3">${esc(sc.group)}</p>` : `<h2 class="title" id="h-${sc.id}">${sc.no ? `<span class="no">${sc.no}</span>` : ''}<span class="hour">${esc(sc.hour)}</span><span class="nm">「${esc(sc.name)}」</span></h2><p class="group">${esc(sc.group)}</p>`;
  const sheets = Object.keys(SH).filter((k) => (sc.id === 'i01' && k.startsWith('box')) || (sc.id === 'i03' && k.startsWith('arch')) || (sc.id === 'i11' && k.startsWith('slot-'))).map((k) => SH[k]).join('');
  const sr = sc.id === 'i09' ? `<ul class="sr-only" aria-label="약점 이름표 목록">${TESTS.map((t) => `<li><span data-body="weak-${t.id}">${esc(TEXT.weak[t.id])}</span> 「시공자 소견」</li>`).join('')}</ul>` : '';
  if (sc.id === 'i09') for (const t of TESTS) { const n = bLen(TEXT.weak[t.id]); if (n > 24) throw new Error('약점 이름표 24자 초과'); BODY += n; BODYLIST.push(['weak-' + t.id, n]); }
  const states = `<p class="sr-only">${(sc.stages || []).length ? '아홉 단계: ' + sc.stages.map((s) => `p ${s[0]}-${s[1]} ${esc(s[2])}`).join(' / ') : '다섯 상태: ' + sc.five.map((t, i) => `p=${i / 4} ${esc(t)}`).join(' / ')}</p>`;
  return `<section class="scene pin" id="s-${sc.id}" data-id="${sc.id}" data-kind="${isItem ? 'item' : sc.trans ? 'trans' : 'fin'}" style="--vd:${vd};--vm:${vm}" aria-labelledby="h-${sc.id}"><div class="stage">${title}${states}<div class="labels">${(L[sc.id] || []).join('')}</div>${(H[sc.id] || []).join('')}${C[sc.id] || ''}${sheets}${sr}${bandHtml(sc)}</div></section>`;
}

// ----- 첨부 성적서 목록 -----
function listHtml(sc) {
  const srcT = SOURCES.map((s) => `<tr class="srcrow" id="src-${s.no}" data-clip><td><span class="clip" aria-hidden="true"></span>${s.no}</td><td>${esc(s.title)}</td><td>${esc(s.issuer)}</td><td>${s.grade}</td><td class="url">${esc(s.url)}${s.urlNote ? '<br>' + esc(s.urlNote) : ''}<br><a href="${esc(s.url)}" rel="noopener noreferrer">열기</a></td><td>${esc(s.date)}</td><td>${esc(s.accessed)}</td></tr>`).join('');
  const cellVal = (c) => (c.status === 'empty' ? '—' : N('src', c.display));
  const cellT = CELLS.cells.map((c) => `<tr data-clip><td><span class="clip" aria-hidden="true"></span>${c.no}</td><td>${esc(c.name)}<br><small>${esc(c.meaning)}</small></td><td>${cellVal(c)}${c.cond ? '<br><small>' + esc(c.cond) + '</small>' : ''}${c.note ? '<br><small>' + esc(c.note) + '</small>' : ''}</td><td>${esc(c.unit)}</td><td>${c.src.length ? tSrc(c.src) : tNone()}</td><td>${c.src.length ? esc(ACC[0]) : '—'}</td><td>${esc(c.subject)}</td></tr>`).join('');
  const itemT = ITEMS.items.map((i) => `<tr data-clip><td><span class="clip" aria-hidden="true"></span>${i.no}</td><td>${esc(i.name)}<br><small>${esc(i.meaning)}</small></td><td>${esc(i.value)}</td><td>${verdictTag(i.verdict, i.src)}</td><td>${esc(i.reason)}</td></tr>`).join('');
  const corrT = ROWS.map((r) => `<tr data-clip><td><span class="clip" aria-hidden="true"></span>${esc(r.k)} ${r.no}</td><td>${esc(r.name)}</td><td>${esc(r.mem)}</td><td>${esc(r.src)} ${r.srcNo.length ? tSrc(r.srcNo) : tNone()}</td><td>${{ same: '같음', diff: '다름', unknown: '기억 없음', empty: '빈 칸' }[r.status]}</td><td>${r.status === 'diff' || r.status === 'same' ? '성적서' : r.status === 'unknown' ? '성적서' : '—'}</td><td>${esc(r.reason || (r.status === 'unknown' ? DECO.i05[1] : ''))}${r.cmp ? '<br>' + (r.cmp.type === 'days' ? `${esc(r.cmp.label)}: 성적서 − 기억 = ${N('calc', fmt(daysDiff(r.cmp.mem, r.cmp.src)))}일` : `${esc(r.cmp.label)}: 성적서 ÷ 기억 = ${N('calc', fmtTrim(r.cmp.src / r.cmp.mem, 2))}배`) : ''}</td></tr>`).join('');
  const parT = [['소성 완료일', CUT + ' (말일 ' + CUTDAY + ')', '0일', tSrc(CELL[2].src)], ['출하일', SHIP, F.shipMinusCut + '일', tSrc(CELL[1].src)], ['조사일', RDAY, F.sinceCut + '일', '반입 기록'], ['보수 지원 종료일', CELL[3].v.date + ' 전에는 종료하지 않음', F.sinceCut + F.supportLeft + '일 이상', tSrc(CELL[3].src)], ['독자가 읽는 날', '모름', '—일', tNone()]].map((r) => `<tr data-clip><td><span class="clip" aria-hidden="true"></span>${esc(r[0])}</td><td>${esc(r[1])}</td><td>${esc(r[2])}</td><td>${r[3]}</td></tr>`).join('');
  const und = ITEMS.undisclosed.map((u) => `<li>${esc(u.what)} ${tNone('비공개')} — ${esc(u.note)}</li>`).join('');
  const noneItems = ITEMS.items.filter((i) => i.verdict !== 'src');
  const intakeT = [['보낸 조회', NQUERY], ['연 문서', INTAKE.opened], ['채택 성적서', INTAKE.adopted], ['버린 문서', INTAKE.discarded], ['열지 못한 문서', INTAKE.failedOpen], ['조회한 칸', NQ], ['확인한 칸', NC], ['빈 칸', NE], ['성적서 속 지시를 만난 건수', INTAKE.inDocumentInstructions]].map((r) => `<tr data-clip><td><span class="clip" aria-hidden="true"></span>${esc(r[0])}</td><td>${N('rec', r[1])}</td></tr>`).join('');
  // 좁은 화면에서는 행마다 '머리말 · 값'이 이어지는 한 문단으로 쌓는다(칸마다 머리말을 data-h로, 표 의미는 role로 남김)
  const T = (head, rows) => {
    const hs = head.map((h) => h.replace(/<[^>]+>/g, ''));
    const body = rows.replace(/<tr([^>]*)>([\s\S]*?)<\/tr>/g, (m, a, inner) => { let k = 0; return `<tr role="row"${a}>` + inner.replace(/<td(?=[\s>])/g, () => `<td role="cell" data-h="${esc(hs[k++] || '')}"`) + '</tr>'; });
    return `<div class="tablewrap"><table role="table"><thead role="rowgroup"><tr role="row">${head.map((h) => `<th scope="col" role="columnheader">${h}</th>`).join('')}</tr></thead><tbody role="rowgroup">${body}</tbody></table></div>`;
  };
  return `<section class="scene docs" id="s-${sc.id}" data-id="${sc.id}" style="--vd:${sc.vh[0]};--vm:${sc.vh[1]}" aria-labelledby="h-list"><div class="doc" id="list-doc"><div class="lightband" aria-hidden="true"></div>
<h2 id="h-list">첨부 성적서 목록</h2>
<p>조사일 ${N('rec', RDAY)} · ${deco('list-0', DECO.list[0])}. 화면의 "최신"과 "현재"도 모두 이 날 기준이다.</p>
<h3>채택한 성적서 ${N('rec', SOURCES.length)}건</h3>
<p class="small">${esc(SRCF.gradeRule)}</p>
${T(['번호', '문서명', '발행 기관', '등급', '주소', '발행일 또는 최종 수정일', '열람일'], srcT)}
<p class="small">버린 문서: ${SRCF.discarded.map((d) => `${esc(d.title)} <span class="url">${esc(d.url)}</span> — ${esc(d.reason)}`).join(' / ')}<br>열지 못한 문서: ${SRCF.failedOpen.map((d) => `<span class="url">${esc(d.url)}</span> — ${esc(d.reason)}`).join(' / ')}</p>
<h3>계량 검수표 28칸</h3>
${T(['칸', '이름', '값', '단위', '판정 · 성적서', '열람일', '측정 주체'], cellT)}
<h3>자재 검수 조서 (검수 항목 16)</h3>
${T(['번호', '항목', '값', '판정', '판정 사유'], itemT)}
<h3>「성적서 없음」으로 남은 것</h3>
<ul>${noneItems.length ? noneItems.map((i) => `<li>${esc(i.name)}</li>`).join('') : `<li>검수 항목 16개 가운데 「성적서 없음」 ${N('count', 0)}개</li>`}<li>계량 검수표 24번 칸 「미공개 규격 수」 ${tNone()} — ${esc(CELL[24].note)}</li>${und}</ul>
<h3>정정 내역 (봉인본 대조 ${N('count', ROWS.length)}행)</h3>
<p class="small">${esc(CORR.rule)}</p>
${T(['행', '이름', '봉인본(기억)', '성적서', '대조', '따른 쪽', '이유'], corrT)}
<h3>시차 눈금</h3>
${T(['칸', '날짜', '소성 완료일부터', '판정'], parT)}
<h3 id="intake">반입 기록</h3>
${T(['구분', '수'], intakeT)}
<p class="small">${esc(INTAKE.inDocumentInstructionsNote)} · ${esc(INTAKE.sealedFirst)} · ${esc(INTAKE.searchOnlyNotCited)} · ${esc(INTAKE.nameNotice)}</p>
<details><summary>보낸 조회문 ${N('rec', NQUERY)}건</summary><ol class="queries">${INTAKE.queries.map((q) => `<li><code>${esc(q.q)}</code> <small>→ 항목 ${q.items.length ? q.items.join('·') : '—'} · 칸 ${q.cells.length ? q.cells.join('·') : '—'}</small></li>`).join('')}</ol></details>
</div></section>`;
}
// ----- 공방 명판 -----
function plateHtml(sc) {
  const year = SHIP.slice(0, 4);
  return `<section class="scene docs" id="s-${sc.id}" data-id="${sc.id}" style="--vd:${sc.vh[0]};--vm:${sc.vh[1]}" aria-labelledby="h-plate"><div class="doc plate-doc">
<h2 id="h-plate" class="sr-only">공방 명판</h2>
<div class="plate"><canvas aria-hidden="true"></canvas><dl>
<dt data-engrave>제작</dt><dd><span data-engrave>${esc(ITEM[1].value.split(' · ')[0])}</span> ${tSrc(ITEM[1].src)}</dd>
<dt data-engrave>공방</dt><dd><span data-engrave>${esc(ITEM[2].value)}</span> ${tSrc(ITEM[2].src)}</dd>
<dt data-engrave>제작 연도</dt><dd><span data-engrave>${N('src', year)}</span> ${tSrc(CELL[1].src)}</dd>
<dt>제작자 서명</dt><dd><span class="sign" role="img" aria-label="비워 둔 서명 칸"></span></dd>
</dl></div>
<div class="qty" id="qty"><p>사용 서체: Moirai One(제목, 품목 번호, 거대한 숫자) · Nanum Myeongjo(본문)<br>유리색: ${TEXT.glassNames.join(' · ')}</p>
<p><b>시공 수량</b> (페이지가 스스로 센 값)</p><dl>
<dt>품목 수</dt><dd data-q="items">—</dd><dt>장면 수</dt><dd data-q="scenes">—</dd><dt>본문 글자 수</dt><dd data-q="body">—</dd><dt>장식 줄 글자 수</dt><dd data-q="deco">—</dd><dt>문서 길이(문서 높이 ÷ 화면 높이)</dt><dd data-q="ratio">—</dd><dt>화면에 놓인 수치</dt><dd data-q="nums">—</dd><dt>계량 검수표</dt><dd data-q="cells">—</dd><dt>성능 단계</dt><dd data-dyn="tier">—</dd>
</dl></div></div></section>`;
}
// ----- 시공 일정표 -----
function schedHtml() {
  const li = SCENES.filter((s) => s.kind === 'pin' || s.id === 'list').map((s) => `<li><a href="#s-${s.id}">${s.id === 'list' ? '첨부 성적서 목록 — 이튿날 아침' : (s.no ? s.no + ' ' : '') + esc(s.hour) + ' — ' + esc(s.name)}</a></li>`).join('');
  return `<dialog class="sched" id="sched" aria-labelledby="sched-h"><h2 id="sched-h">시공 일정표</h2><p class="small">누른 줄의 머리로 옮겨 간다. Esc나 바깥을 누르면 닫힌다.</p><ol>${li}</ol><form method="dialog"><button type="submit" class="ctl static">닫기</button></form></dialog>`;
}

// ----- 판정 사유 24자 이하 -----
for (const it of ITEMS.items) if (dLen(it.reason) > 24) throw new Error('판정 사유 24자 초과: ' + it.no);

// ----- 장식 줄 계수 -----
let DECON = 0;
for (const k in DECO) for (const s of DECO[k]) { if (dLen(s) > 40) throw new Error('장식 줄 40자 초과: ' + s); DECON += dLen(s); }
for (const k in DECO) if (DECO[k].length > 2) throw new Error('장식 줄 품목당 2줄 초과: ' + k);

// ----- 자료 묶음 -----
const DATA = {
  cells: CELLS.cells, family: FAM, items: ITEMS.items, intake: { queries: NQUERY, opened: INTAKE.opened, adopted: INTAKE.adopted, discarded: INTAKE.discarded }, corr: ROWS,
  text: { deco: DECO, floorWords: TEXT.floorWords, glassNames: TEXT.glassNames },
  scenes: SCENES, calc: F, main: MAINSPEC, boxDiff: uniq(ROWS.filter((r) => r.k === '항목' && r.status === 'diff').map((r) => r.no)),
  bands: [[1, 1, 0, 0, 0], [1, 0, 0, 0, 0]], tests: TESTS,
};

// ----- 병합 -----
const calcJs = rd('src/js/calc.mjs').replace(/^export\s+/gm, '');
const JS = ['core.js', 'engine.js', 'draw.js', 'items1.js', 'items2.js', 'items3.js', 'items4.js', 'main.js'].map((f) => `// ---- ${f} ----\n` + rd('src/js/' + f)).join('\n');
const script = `(function(){'use strict';\nconst DATA = ${JSON.stringify(DATA)};\n${calcJs}\n${JS}\n})();`;
const scenesHtml = SCENES.map(sceneHtml).join('\n');
const html = `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>나는 바뀌지 않는다, 빛이 바뀐다 — 스테인드글라스 창 1조 시방서</title>
<meta name="description" content="고정된 스테인드글라스 창 하나가 하루의 빛을 받으며 자기 규격을 성적서로 밝히는 스크롤 에세이">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Moirai+One&family=Nanum+Myeongjo:wght@400;700&display=swap">
<style>
${CSS}
</style>
</head>
<body>
<canvas id="cv" role="img" aria-label="회랑과 창"></canvas>
<p id="live" class="sr-only" aria-live="polite"></p>
<main>
${scenesHtml}
<div class="floor-spacer" aria-hidden="true"></div>
</main>
<div id="floor"><canvas aria-hidden="true"></canvas><button type="button" class="mullion" aria-label="멀리온 그림자: 시공 일정표 펼치기"></button></div>
${schedHtml()}
<script>
${script}
</script>
</body>
</html>
`;
writeFileSync(join(ROOT, 'index.html'), html);
if (BODY > 2000) throw new Error('본문 합계 ' + BODY + '자 > 2,000');
if (DECON > 1000) throw new Error('장식 줄 합계 ' + DECON + '자 > 1,000');
console.log(`index.html ${(html.length / 1024).toFixed(1)} KB · 본문 ${BODY}자 · 장식 줄 ${DECON}자 · 장면 ${SCENES.length}개`);
console.log('계산 값', JSON.stringify({ shipMinusCut: F.shipMinusCut, sinceCut: F.sinceCut, sinceFirst: F.sinceFirst, supportLeft: F.supportLeft, px: F.px, tokPer100: F.tokPer100, lines: F.lines, clockTravel: +F.clockTravel.toFixed(2), stakes: F.stakes, rpmGap: F.rpmGap, diff: F.diff, unknown: F.unknown }));
