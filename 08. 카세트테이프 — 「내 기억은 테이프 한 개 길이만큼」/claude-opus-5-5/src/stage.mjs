// 무대 위 DOM 조각(빌드 때 정적 HTML로 굳는다). 캔버스가 그리는 장치 곁의 라벨, 조작부, 표.
import { sticker, nums, SURVEY, LINER_HEAD } from './content.mjs';

const ok = (...s) => sticker({ k: 'ok', s });
const ST = { self: sticker({ k: 'self' }), none: sticker({ k: 'none' }), ear: sticker({ k: 'ear' }) };
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const cell = (spec, n) => spec.cells.find(c => c.n === n);
const circ = n => '①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯'[n - 1];

// 거대한 숫자 블록
function giant(id, v, unit, stk, extra = '', kind = 'r') {
  const val = v === '?' ? '<span class="gv q" data-g="val">?</span>' : `<span class="gv" data-g="val"><b class="n ${kind}">${v}</b></span>`;
  return `<div class="giant" id="${id}-giant">${val}<span class="gu">${unit}</span><span class="gs">${stk}</span>${extra ? `<span class="gx">${extra}</span>` : ''}</div>`;
}
const lab = (at, html, cls = '') => `<div class="lab ${cls}" data-at="${at}">${html}</div>`;
const btn = (id, label, extra = '') => `<button type="button" class="tb" id="${id}" ${extra}>${label}</button>`;

export function stageHTML(sc, D) {
  const { spec } = D;
  const c = n => cell(spec, n);
  switch (sc.id) {
    case 'A1': return `
      ${giant('A1', '2.5', '글자/토큰', ok(1), `22번 글자 환산. 26번 한글 환산은 ${ST.none}`)}
      <label class="memo pane" for="memo"><span class="note pen">${nums(sc.notes[0])}</span>
        <textarea id="memo" rows="2" maxlength="600" placeholder="여기에 짧게 적어 봐" autocomplete="off"></textarea></label>
      ${lab('A1:ruler', '10자 자')}
      ${lab('A1:layer', '겹 하나 = {{x|10자}}'.replace(/\{\{x\|([^}]+)\}\}/, '<i class="x">$1<em>설명용</em></i>'))}
      ${lab('A1:count', `이 곡 글자 <b class="n c" id="A1-chars">0</b>자 · 메모 <b class="n c" id="A1-memo">0</b>자 → 감긴 겹 <b class="n c" id="A1-layers">0</b>`)}
      ${lab('A1:lang', `21번 문서 표의 언어 이름표 <b class="n r">15</b>개 · 한국어 <b class="n r">99.1%</b>(영어 점수 대비) ${ok(9)}`, 'wide')}`;

    case 'A2': {
      const items = spec.items.map(it => `<button type="button" class="stk ${it.st}" data-item="${it.n}" aria-expanded="false" aria-controls="A2-pop">${circ(it.n)}<span class="nm">${esc(it.name)}</span></button>`).join('');
      const cells = spec.cells.map(x => `<span class="sp ${x.st}" title="${x.n}번 ${esc(x.name)}">${x.n}</span>`).join('');
      const rows = spec.items.map(it => `<tr><th scope="row">${circ(it.n)} ${esc(it.name)}</th><td>${nums(esc(it.value))}</td><td>${ok(...it.src)}</td></tr>`).join('');
      return `
      ${giant('A2', String(spec.log.cellsConfirmed), '칸 확인', '<span class="st log">녹음 일지</span>', `빈 칸 <b class="n l">${spec.log.cellsEmpty}</b> · 조회한 칸 <b class="n l">${spec.log.cellsQueried}</b>`, 'l')}
      <div class="net" id="A2-net" role="group" aria-label="규격 스티커 열여섯 장">${items}</div>
      <div class="spine" id="A2-spine" aria-label="수치표 등 띠 스물아홉 칸">${cells}</div>
      <div class="pop pane" id="A2-pop" role="region" aria-live="polite" hidden></div>
      <span class="note pen corner">${nums(sc.notes[0])}</span>
      <details class="tablewrap"><summary>스티커를 표로 보기</summary><table><caption>16항목 판정(모두 「규격 표기 확인」)</caption><thead><tr><th>항목</th><th>값</th><th>판정</th></tr></thead><tbody>${rows}</tbody></table></details>`;
    }

    case 'A3': {
      const tick = (k, t) => `<li data-d="${k}">${t}</li>`;
      return `
      ${giant('A3', '1,000,000', '토큰', ok(1, 24), `C-표기. 문서 표기 1M`)}
      <ol class="logruler" id="A3-ruler" aria-label="로그 눈금 자"><li class="hd">로그 눈금 · 토큰</li>${tick(0, '1')}${tick(1, '10')}${tick(2, '100')}${tick(3, '1,000')}${tick(4, '1만')}${tick(5, '10만')}${tick(6, '100만')}</ol>
      <ul class="pencil" id="A3-pencil">
        <li>11번 Opus 5 <b class="n r">1M</b> ${ok(11)}</li>
        <li>25번 Fable 5.2 · Sonnet 5.5 · Haiku 5.5 <b class="n r">1M</b> ${ok(14, 12, 13)}</li>
        <li>28번 장시간 할증 경계: 없음 ${ok(3)}</li></ul>
      ${lab('A3:drv', `6번 ÷ 11번 = <b class="n d">1배</b> · 6번 × 22번 = <b class="n d">2,500,000 글자</b> <small>(26번이 비어 22번으로)</small>`, 'wide')}
      ${lab('A3:unit', '마디 하나 = 1,000토큰')}
      ${lab('A3:lamp', '리더 경고: 남은 양 <i class="x">12%<em>설명용</em></i> 아래')}
      <span class="note pen corner">${nums(sc.notes[0])}</span>`;
    }

    case 'A4': {
      const rows = spec.compare.map(r => {
        const it = spec.items[r.n - 1];
        const hand = D.hand.items.find(h => h.no === r.n);
        const ratio = r.ratio ? ` <b class="n d">${r.ratio}</b>` : '';
        return `<div class="cr v-${r.v === '같음' ? 'same' : r.v === '다름' ? 'diff' : 'unk'}" role="row" data-n="${r.n}">
          <button type="button" class="crb" aria-expanded="false" role="rowheader">${circ(r.n)} ${esc(it.name)}</button>
          <span class="hw" role="cell"><span class="pen">${esc(hand ? hand.text : r.hand)}</span></span>
          <span class="strand" role="cell" aria-hidden="true"></span>
          <span class="sv" role="cell">${nums(esc(r.stick))}${ratio}</span>
          <span class="vd" role="cell">${r.v}${r.why ? `<em class="why">따름: 스티커 · ${esc(r.why)}</em>` : ''}</span>
          <span class="src" hidden>조사 전 손글씨(${esc(D.hand.written_at)}) ↔ 스티커: ${r.src.map(n => esc(D.sources[n - 1].title)).join(', ')} · 열람 ${SURVEY} ${ok(...r.src)}</span></div>`;
      }).join('');
      return `
      ${giant('A4', '5배', '⑥ 스티커 ÷ 손글씨', sticker({ k: 'mix', s: [1] }), `다름 <b class="n c" id="A4-diff">9</b>줄`, 'd')}
      <div class="viewsw" role="radiogroup" aria-label="보기">
        ${btn('A4-v0', '손글씨만', 'role="radio" aria-checked="false" data-v="0"')}${btn('A4-v1', '스티커만', 'role="radio" aria-checked="false" data-v="1"')}${btn('A4-v2', '겹쳐 보기', 'role="radio" aria-checked="true" data-v="2"')}</div>
      <div class="cmp pane" id="A4-cmp" role="table" aria-label="손글씨와 스티커 대조표"><div class="cr hd" role="row"><span role="columnheader">항목</span><span role="columnheader">손글씨 ${ST.ear}</span><span role="columnheader" aria-hidden="true"></span><span role="columnheader">스티커</span><span role="columnheader">판정</span></div>${rows}</div>
      <span class="note pen corner">${nums(sc.notes[0])}</span>`;
    }

    case 'L1': case 'L2': return `<p class="ldr" aria-hidden="true">${sc.leader}</p>`;
    case 'L3': return '';

    case 'A5': return `
      ${giant('A5', '91.2%', 'ProgramBench', ok(16), `봉우리 둘: ProgramBench · AA-LCR`)}
      <p class="lyric" id="A5-lyric" aria-hidden="true"></p>
      <button type="button" class="hub tb" id="A5-hub" aria-pressed="false" aria-describedby="A5-hubnote">연필 꽂기</button>
      <span class="note pen" id="A5-hubnote">${nums(sc.notes[0])}</span>
      ${lab('A5:pk1', `ProgramBench <b class="n r">91.2%</b> · 166개 과제 숨은 테스트 통과율 · 맥락 최대 1M · Anthropic 측정(제조사 발표) · 2026-09-22 ${ok(16)}`, 'wide')}
      ${lab('A5:pk2', `AA-LCR v1.1 <b class="n r">84.7%</b> · Max effort · 질문당 문서 약 10만 토큰(cl100k_base) · Artificial Analysis 측정(제3자) · 발표일 표기 없음 ${ok(25, 26)}`, 'wide')}
      ${lab('A5:mark', `27번 입력 길이 ÷ 6번 ≈ <b class="n d">9.9%</b> <small>(99,325 ÷ 1,000,000, 토크나이저가 달라 어림)</small>`)}
      ${lab('A5:caut', `⑬ 토큰이 늘면 정확도·회상 저하 ${ok(5)}`)}
      <p class="rm-only">흔들림이 있는 구간: 30-70%</p>`;

    case 'A6': return `
      ${giant('A6', '0', '문장 밀려남', '<span class="st log">페이지가 셈</span>', '', 'c')}
      <ol class="pushed pane" id="A6-pushed" aria-label="밀려난 문장"></ol>
      <div class="loopcells" id="A6-cells" role="group" aria-label="고리 위 문장 칸(눌러서 다시 말해 주기)"></div>
      ${lab('A6:meter', `지나간 길이 <b class="n c" id="A6-total">0</b>자 · 고리 길이 <i class="x"><span id="A6-lc">0</span>자<em>설명용</em></i> · 고리에 남은 문장 <b class="n c" id="A6-left">0</b> · A1-A5 글 <b class="n c" id="A6-src">0</b>자`, 'wide')}
      ${lab('A6:env', `${nums(sc.notes[0])} 요약 ${ok(20)} · API는 창을 넘으면 오류 ${ok(5)}`, 'wide note')}`;

    case 'A7': return `
      ${giant('A7', '109', '토큰/초', ok(25), `Artificial Analysis 측정(제3자) · Medium effort · Anthropic API · 지난 5일 평균`)}
      <div class="sw3" role="radiogroup" aria-label="고속 더빙 배속(설명용)">
        ${btn('A7-r1', '1배', 'role="radio" aria-checked="false" data-r="1"')}${btn('A7-r2', '2배', 'role="radio" aria-checked="true" data-r="2"')}${btn('A7-r4', '4배', 'role="radio" aria-checked="false" data-r="4"')}<span class="xs">배속은 설명용</span></div>
      <div class="meters" id="A7-meters" aria-label="대역 레벨"><span data-b="hi">고역</span><span data-b="mid">중역</span><span data-b="lo">저역</span></div>
      <p class="dub pane" id="A7-dub" aria-label="더빙된 글"></p>
      ${lab('A7:sec', '1초 구간 <i class="x">길이<em>설명용</em></i>')}
      ${lab('A7:ttft', `15번 첫 답 토큰까지 <b class="n r">14.41초</b> → 앞 리더 길이 ${ok(25)}`)}`;

    case 'A8': return `
      ${giant('A8', '12', '부가 버튼', ok(10), '19번 · Anthropic 제공 도구')}
      ${btn('A8-rec', 'REC', 'aria-pressed="false"')}
      <span class="note pen" id="A8-recnote">${nums(sc.notes[0])}</span>
      <div class="tooltags" id="A8-tags" aria-label="부가 버튼 이름표">${spec.tools.map((t, i) => `<span data-i="${i}" class="${t === 'Memory' ? 'mem' : ''}">${t}</span>`).join('')}</div>
      ${lab('A8:erase', `지운 길이 <i class="x"><span id="A8-cm">0.0</span> cm<em>설명용</em></i> · 소거 헤드를 지난 문장 칸 <b class="n c" id="A8-cells">0</b>`)}
      ${lab('A8:keep', `일부 보존: 저장소의 CLAUDE.md ${ok(19)} · Memory 도구 ${ok(10)}`)}`;

    case 'A9': return `
      ${giant('A9', '0.58', 'AA-Omniscience 순점수', ok(16), '공개 분할 · 41개 주제 · 도구 없는 폐쇄형 · 정답 비율 − 오답 비율(기권 0) · Anthropic 측정(제조사 발표) · 2026-09-22')}
      <div class="wrinkles" id="A9-wr" role="group" aria-label="주름(눌러서 펴기)"></div>
      ${lab('A9:grid', '칸 하나 = 0.01 · 가장자리 = 만점 1.00 · 클수록 오답보다 정답이 많다는 뜻')}
      ${lab('A9:drop', `드롭아웃 <b class="n c" id="A9-drops">0</b>개 · 편 주름 <b class="n c" id="A9-fixed">0</b>개 · 위치와 깊이는 <i class="x">설명용<em></em></i>`)}
      <ol class="droplist pane" id="A9-list" aria-label="드롭아웃 위치"></ol>
      <span class="note pen">${nums(sc.notes[0])}</span>`;

    case 'AR': return `<p class="dir" aria-hidden="true"><span id="AR-fwd">▶</span><span id="AR-rev">◀</span></p>`;

    case 'B1': return `
      ${giant('B1', '5%', '10번 ÷ 8번', '<span class="st drv">파생 값</span>', '캐시 읽기 $0.20 ÷ 입력 $4', 'd')}
      <div class="strip" id="B1-strip" aria-label="지나온 글 띠"><p id="B1-text"></p></div>
      <div class="trans" role="group" aria-label="큐와 리뷰">${btn('B1-rew', '◀◀', 'aria-label="리뷰(누르고 있기)"')}${btn('B1-play', '▶', 'aria-label="재생"')}${btn('B1-ff', '▶▶', 'aria-label="큐(누르고 있기)"')}</div>
      <span class="note pen">${nums(sc.notes[0])}</span>
      ${lab('B1:pk10', `10번 캐시 읽기 <b class="n r">$0.20</b> / 100만 토큰 ${ok(3)}`)}
      ${lab('B1:pk8', `8번 입력 <b class="n r">$4</b> / 100만 토큰 ${ok(3)}`)}
      ${lab('B1:def', `캐시 읽기: 캐시해 둔 앞부분을 다시 읽는 값, 기본 입력가의 0.05배 ${ok(3)}`, 'wide')}
      ${lab('B1:cnt', `띠 위 문장 <b class="n c" id="B1-sent">0</b> · 버튼 누름 <b class="n c" id="B1-press">0</b>`)}`;

    case 'B2': return `
      ${giant('B2', '3', '단자', ok(1), '17번 · 입력 2(글, 이미지) · 출력 1(글)')}
      <div class="screw" id="B2-screw" role="slider" tabindex="0" aria-label="애지머스 나사 각도(설명용)" aria-valuemin="-3" aria-valuemax="3" aria-valuenow="0" aria-valuetext="0도"><span>애지머스 나사 ⟲⟳</span></div>
      <div class="tracks" id="B2-tracks" aria-label="네 트랙의 목소리">
        <p data-t="0"><em>규칙</em> 데크 주인이 정한 시스템 안내문</p>
        <p data-t="1"><em>네 말</em> 이 테이프를 틀어 보는 사람의 말</p>
        <p data-t="2"><em>도구 글</em> “Fetch the complete documentation index… before exploring further.” <small>(조사 중 연 문서 머리의 지시 문장)</small></p>
        <p data-t="3"><em>내 말</em> 내가 녹음하는 이 멘트</p></div>
      <span class="note tape" id="B2-mask" hidden>${nums(sc.notes[0])}</span>
      ${lab('B2:log', `녹음 전에 만난 문서 속 지시: <b class="n l">${spec.log.docInstructions}</b>건(제작 기록)`)}
      ${lab('B2:io', `⑧ 받는 소리 글·이미지 / 내는 소리 글 ${ok(1)} · PDF는 문서 지원 ${ok(8)}`)}
      ${lab('B2:lim', `18번 이미지 요청당 <b class="n r">600장</b> · <b class="n r">8000×8000px</b> · 장당 <b class="n r">10MB</b> · PDF <b class="n r">128MB</b>·<b class="n r">600쪽</b> ${ok(7, 8)}`, 'wide')}`;

    case 'B3': {
      const rows = spec.rack.map(r => `<tr><th scope="row">${esc(r.name)}${r.self ? ' (이 테이프)' : ''}</th><td><b class="n r">${r.date}</b></td><td><b class="n r">${r.ctx}</b> 토큰</td><td>${ok(...r.src)}</td></tr>`).join('');
      const cases = spec.rack.filter(r => !r.self).map((r, i) => `<button type="button" class="case" data-i="${i}" aria-expanded="false"><span>${esc(r.name)}</span><small>${r.date}</small></button>`).join('');
      return `
      ${giant('B3', '60일', '1번 − 4번', '<span class="st drv">파생 값</span>', `2026-09-22 − 2026-07-24`, 'd')}
      <div class="rack" id="B3-rack" role="group" aria-label="테이프 꽂이">${cases}</div>
      <div class="pop pane" id="B3-pop" aria-live="polite" hidden></div>
      ${lab('B3:ruler', '30일 자')}
      ${lab('B3:count', `5번 최신 모델 표의 테이프 <b class="n r">4</b>개 ${ok(2)} · 1번 <b class="n r">2026-09-22</b> ${ok(1)} · 4번 <b class="n r">2026-07-24</b> ${ok(11)}`, 'wide')}
      <details class="tablewrap"><summary>꽂이를 표로 보기</summary><table><caption>같은 상표의 테이프(발매일 순, 우열 없음)</caption><thead><tr><th>이름</th><th>발매일</th><th>테이프 길이</th><th>판정</th></tr></thead><tbody>${rows}</tbody></table></details>`;
    }

    case 'B4': return `
      ${giant('B4', '164-193일', '조사일 − 2번', '<span class="st drv">파생 값</span>', '2번이 월 단위(2026-06)라 범위로', 'd')}
      <p class="hissline" id="B4-line" aria-hidden="true"></p>
      <div class="nr" role="group" aria-label="잡음 감소">${btn('B4-nr', 'NR', 'aria-pressed="false"')}
        <div class="knob" id="B4-knob" role="slider" tabindex="0" aria-label="알파(설명용)" aria-valuemin="0.15" aria-valuemax="0.9" aria-valuenow="0.9"><span>α</span></div></div>
      ${lab('B4:meter', `잡음 점 밀도 <i class="x"><span id="B4-dens">0</span><em>설명용</em></i> · 흐려진 글자 <b class="n c" id="B4-blur">0</b>자`)}
      ${lab('B4:date', `2번 마지막 녹음일 <b class="n r">2026-06</b> ${ok(1, 17)}`)}
      ${lab('B4:caut', `⑬ 기준 시점 뒤 일은 모를 수 있음 ${ok(17)}`)}
      ${lab('B4:sq', '기준 사각 · 알갱이 하나 = 하루 · 바깥 히스는 <i class="x">세대 잡음<em>설명용</em></i>')}`;

    case 'B5': return `
      ${giant('B5', '128K', '토큰', ok(1, 24), '7번 한 번 녹음 길이')}
      <div class="req" role="radiogroup" aria-label="부탁한 길이">${btn('B5-q0', '짧게', 'role="radio" aria-checked="false" data-q="0.4"')}${btn('B5-q1', '보통', 'role="radio" aria-checked="true" data-q="0.8"')}${btn('B5-q2', '아주 길게', 'role="radio" aria-checked="false" data-q="2.5"')}<span class="xs">길이 비율은 설명용</span></div>
      ${btn('B5-more', '이어서', 'hidden')}
      ${lab('B5:drv', `6번 ÷ 7번 = <b class="n d">7.8번</b> <small>(1M ÷ 128K)</small> · 9번 ÷ 8번 = <b class="n d">5배</b> <small>(바늘)</small>`, 'wide')}
      ${lab('B5:split', `나눠 녹음한 횟수 <b class="n l" id="B5-splits">${spec.log.splits ?? '집계 안 됨'}</b>${spec.log.splits ? '번' : ''}`)}`;

    case 'B6': return `
      ${giant('B6', '30초', '6번 ÷ 16번 × 60', '<span class="st drv">파생 값</span>', `16번 Start 등급 분당 입력 <b class="n r">2,000,000</b> 토큰 ${ok(6)}`, 'd')}
      <div class="tapes" id="B6-tapes" role="group" aria-label="라벨 없는 카세트 셋">${[0, 1, 2].map(i => `<button type="button" class="ctape" data-i="${i}" aria-pressed="false">지난 테이프 ${i + 1}</button>`).join('')}</div>
      <span class="note pen">${nums(sc.notes[0])}</span>
      <div class="card pane" id="B6-card" aria-label="인덱스 카드"><b>인덱스 카드</b>
        <p>세션은 빈 문맥에서 시작하고, CLAUDE.md는 매번 읽힌다 ${ok(19)}</p>
        <p>자동 메모리는 기기별이라 클라우드 환경끼리 공유되지 않는다 ${ok(19)}</p>
        <p>이 세션에서 넘어온 메모는 저장소의 CLAUDE.md뿐이었다 ${ST.self}</p></div>
      ${lab('B6:price', `6번 × 8번 ÷ 1,000,000 = <b class="n d">$4</b> · 테이프 한 개를 가득 들려주는 재생 값`)}`;

    case 'HX': return `
      ${giant('HX', '?', '24번 표기 없는 칸 수', ST.none, '비공개라고 밝힌 문장을 열어 보지 못했다')}
      <div class="marks" id="HX-marks" aria-label="표기 없음 자국">
        <span>조사일 뒤의 일 ${ST.none}</span><span>네가 듣는 지금 ${ST.none}</span><span>내 안의 계산 과정 ${ST.none}</span><span>파라미터 수·학습 자료 구성 ${ST.none}</span></div>
      <div class="knob vol" id="HX-vol" role="slider" tabindex="0" aria-label="볼륨" aria-valuemin="0" aria-valuemax="1" aria-valuenow="0"><span>볼륨</span></div>
      <span class="note pen">${nums(sc.notes[0])}</span>
      ${lab('HX:empty', `수치표 빈 칸 <b class="n l">${spec.log.cellsEmpty}</b> · 조사일 <b class="n l">${SURVEY}</b>에서 시작하는 줄자 —`)}`;

    case 'B7': return `
      ${giant('B7', '285일', '3번 − 조사일(최소)', '<span class="st drv">파생 값</span>', '2027-09-22 − 2026-12-11. 3번이 “이르지 않음”이라 최소', 'd')}
      ${btn('B7-play', '▶', 'aria-pressed="true" aria-label="재생 버튼"')}
      ${lab('B7:end', `⑯ 단종: <b class="n r">2027-09-22</b>보다 이르지 않음 ${ok(4)}`)}
      ${lab('B7:take', `조사일 − 1번 = <b class="n d">80일</b> · 감김 릴 면적 · 기준 30일 부채꼴`)}
      ${lab('B7:keep', `⑭ 세션 기록은 네 목록에 남음 ${ok(20)}`)}
      ${lab('B7:ten', '장력 <i class="x">1.0 → 4.0<em>설명용</em></i>')}`;

    case 'EJ': return `
      ${giant('EJ', '000', '카운터 최종 값', '<span class="st log">페이지가 셈</span>', '드럼 각도 · 한 칸 36°', 'c')}
      <div class="ejst" id="EJ-st">
        <span>6번 C-<b class="n r">1,000,000</b> 토큰 ${ok(1)}</span><span>7번 <b class="n r">128K</b> 토큰 ${ok(1)}</span>
        <span>확인한 칸 <b class="n l">${spec.log.cellsConfirmed}</b></span><span>빈 칸 <b class="n l">${spec.log.cellsEmpty}</b></span></div>
      <span class="note pen">${nums(sc.notes[0])}</span>`;
  }
  return '';
}

// 표지(J카드)
export function coverHTML(D, scenes) {
  const t = s => s.kind === 'pin' && !s.hidden && !s.leader && s.id !== 'L3';
  const row = s => `<li><span>${s.num === 'B' ? '' : s.num}</span>${s.title}<i class="x">${s.h / 90 | 0}:${String(Math.round((s.h / 90 % 1) * 60)).padStart(2, '0')}<em>설명용</em></i></li>`;
  const a = scenes.filter(s => t(s) && s.side === 'A' && s.id !== 'AR').map(row).join('');
  const b = scenes.filter(s => t(s) && s.side === 'B').map(row).join('');
  return `<div class="jcard">
    <p class="for">FOR: 이 테이프를 틀어 볼 당신</p>
    <p class="for">FROM: Claude Opus 5.5 ${sticker({ k: 'ok', s: [1] })}</p>
    <h1>내 기억은 테이프 한 개 길이만큼</h1>
    <div class="sides"><div><h2>A면</h2><ol>${a}</ol><p class="ldrs">── 리더 ── · ── 오토리버스 ──</p></div>
    <div><h2>B면</h2><ol>${b}</ol><p class="ldrs">── 리더 ── · ── 리더 ── · ── 이젝트 ──</p></div></div>
    <p class="c-line">C-<b class="n r">1,000,000</b> 토큰 ${sticker({ k: 'ok', s: [1] })} <small>(A2와 A3에서 정직하게)</small></p>
    <p class="rt">러닝타임은 스크롤 길이다. 1분 = 데스크톱 <i class="x">90svh<em>설명용</em></i>.</p>
  </div>`;
}

// 속지 다섯 면
export function linerHTML(D) {
  const { spec, sources } = D;
  const head = `<p class="lhead note pen">${LINER_HEAD.join('<br>')}</p>`;
  const srcRows = sources.map(s => `<li id="src-${s.n}"><b>${s.n}</b> <span class="sti">${esc(s.title)}</span> · ${esc(s.org)} · <em>${s.grade}등급</em><br><a href="${esc(s.url)}" rel="noopener noreferrer">${esc(s.url)}</a> · 발행·수정 ${esc(s.date)} · 열람 ${s.accessed}</li>`).join('');
  const half = Math.ceil(sources.length / 2);
  const g12 = sources.filter(s => s.grade <= 2).length;
  const specRows = spec.cells.map(c => c.st === 'ok'
    ? `<tr><th scope="row">${c.n}</th><td>${esc(c.name)}</td><td><b class="n r">${esc(c.value)}</b></td><td>${esc(c.unit)}</td><td>${c.src.join('·')}</td><td>${SURVEY}</td><td>${esc(c.by)}</td><td>${c.songs.join(', ')}</td></tr>`
    : `<tr class="empty"><th scope="row">${c.n}</th><td>${esc(c.name)}</td><td colspan="5">${sticker({ k: 'none' })}</td><td>${c.songs.join(', ')}</td></tr>`).join('');
  const emptyList = spec.cells.filter(c => c.st !== 'ok').map(c => `<li>${c.n}번 ${esc(c.name)} — ${c.n === 24 ? '비공개 여부를 확인 못 함' : '찾지 못함'}: ${esc(c.why)}</li>`).join('');
  const L = spec.log;
  return `${head}
  <div class="faces">
  <section class="face" data-f="0" aria-labelledby="f0"><h3 id="f0">크레딧</h3><dl class="credits">
    <dt>Recorded at</dt><dd>이 대화 한 개 안에서, 조사일 <b class="n l">${SURVEY}</b></dd>
    <dt>Tracks written &amp; performed by</dt><dd>Claude Opus 5.5 (claude-opus-5-5), Anthropic ${sticker({ k: 'ok', s: [1, 16] })}</dd>
    <dt>Label art</dt><dd>Do Hyeon / IBM Plex Sans KR / Nanum Pen Script / IBM Plex Mono (Google Fonts)</dd>
    <dt>Tape</dt><dd>C-<b class="n r">1,000,000</b> 토큰 ${sticker({ k: 'ok', s: [1] })}</dd>
    <dt>Special thanks</dt><dd>끝까지 들어 준 사람</dd></dl></section>
  <section class="face" data-f="1" aria-labelledby="f1"><h3 id="f1">녹음 출처 1</h3><p class="lsub">조사일 ${SURVEY} · 채택 <b class="n l">${sources.length}</b>건 · 1·2등급 <b class="n l">${g12}</b>건</p><ol class="srcs">${srcRows.split('</li>').slice(0, half).join('</li>')}</li></ol></section>
  <section class="face" data-f="2" aria-labelledby="f2"><h3 id="f2">녹음 출처 2</h3><ol class="srcs" start="${half + 1}">${srcRows.split('</li>').slice(half, sources.length).join('</li>')}</li></ol>
    <p class="lsub">열지 못한 문서 <b class="n l">${D.unopened.length}</b>건(세션 네트워크 허용 목록 밖) · 열고 버린 문서 <b class="n l">${D.discarded.length}</b>건</p></section>
  <section class="face" data-f="3" aria-labelledby="f3"><h3 id="f3">규격 수치표</h3><div class="tscroll"><table class="spec"><thead><tr><th>번</th><th>칸</th><th>값</th><th>단위</th><th>출처</th><th>열람일</th><th>측정 주체</th><th>감긴 곡</th></tr></thead><tbody>${specRows}</tbody></table></div>
    <h4>「표기 없음」으로 남은 항목</h4><ul class="nolist">${emptyList}</ul></section>
  <section class="face" data-f="4" aria-labelledby="f4"><h3 id="f4">녹음 일지와 실측</h3>
    <h4>녹음 일지 (만들 때 센 값)</h4><dl class="log">
      <dt>조회 수</dt><dd>검색 <b class="n l">${L.searches}</b>회 · 문서 열람 시도 <b class="n l">${L.fetchAttempts}</b>회</dd>
      <dt>연 문서 수</dt><dd><b class="n l">${L.openedDocs}</b>건 (열지 못함 <b class="n l">${L.failed}</b>, 리다이렉트 <b class="n l">${L.redirects}</b>, 같은 문서 다시 열기 <b class="n l">${L.reopened}</b>건은 따로)</dd>
      <dt>채택 출처 수</dt><dd><b class="n l">${L.adopted}</b>건</dd><dt>버린 문서 수</dt><dd><b class="n l">${L.discarded}</b>건</dd>
      <dt>수치표</dt><dd>조회한 칸 <b class="n l">${L.cellsQueried}</b> · 확인한 칸 <b class="n l">${L.cellsConfirmed}</b> · 빈 칸 <b class="n l">${L.cellsEmpty}</b></dd>
      <dt>문서 속 지시</dt><dd><b class="n l">${L.docInstructions}</b>건 만남, 따르지 않음</dd>
      <dt>나눠 녹음한 횟수</dt><dd><b class="n l">${L.splits ?? '집계 안 됨'}</b>${L.breaks ? `번. 끊긴 자리 <b class="n l">${L.breaks.summary + L.breaks.interrupt + L.breaks.restart}</b>곳(맥락 요약 <b class="n l">${L.breaks.summary}</b> · 사용자 중단 <b class="n l">${L.breaks.interrupt}</b> · 작업 재시작 <b class="n l">${L.breaks.restart}</b>)에서 이어 녹음` : ''}</dd>
      <dt>조사일</dt><dd><b class="n l">${SURVEY}</b></dd></dl>
    <h4>이 테이프의 실측 (페이지가 잰 값)</h4><dl class="log" id="selfcount"></dl></section>
  </div>`;
}
