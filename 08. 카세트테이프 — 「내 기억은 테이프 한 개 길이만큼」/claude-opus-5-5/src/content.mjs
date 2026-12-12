// 곡 표(글 쪽). 장면 순서, 러닝타임(핀 길이), 라이너 한 줄, 쪽지, 무대 위 DOM 조각.
// 숫자 표기: {{r|…}} 조사 값, {{d|…}} 파생 값, {{c|…}} 페이지가 센 값, {{l|…}} 녹음 일지, {{x|…}} 설명용(숫자 개수에 세지 않음).
// 문장 판정: ok(규격 표기 확인+출처), ear(귀로 기억), self(자기 평가), none(표기 없음), mix(귀로 기억+규격 표기 확인), null(사실 문장이 아님: 부탁·인사).

export const SURVEY = '2026-12-11';

const ok = (...s) => ({ k: 'ok', s });
const self = { k: 'self' };
const none = { k: 'none' };
const mix = (...s) => ({ k: 'mix', s });

// 스티커 HTML(무대·라벨용). build.mjs가 같은 함수를 쓴다.
export function sticker(st) {
  if (!st) return '';
  const date = `<i>열람 ${SURVEY}</i>`;
  const refs = (st.s || []).map(n => `<a href="#src-${n}" aria-label="출처 ${n}번 줄로">${n}</a>`).join('·');
  if (st.k === 'ok') return `<span class="st ok">「규격 표기 확인」 ${refs} ${date}</span>`;
  if (st.k === 'mix') return `<span class="st ear">「귀로 기억」</span><span class="st ok">「규격 표기 확인」 ${refs} ${date}</span>`;
  if (st.k === 'ear') return '<span class="st ear">「귀로 기억」</span>';
  if (st.k === 'self') return '<span class="st self">「자기 평가」</span>';
  if (st.k === 'none') return '<span class="st none">「표기 없음」</span>';
  return '';
}

// 숫자 표기 변환
export function nums(s) {
  return s.replace(/\{\{([rdclx])\|([^}]+)\}\}/g, (_, k, v) =>
    k === 'x' ? `<i class="x">${v}<em>설명용</em></i>` : `<b class="n ${k}">${v}</b>`);
}
export const plain = s => s.replace(/\{\{[rdclx]\|([^}]+)\}\}/g, '$1');
export const bodyOnly = s => s.replace(/\{\{[rdclx]\|[^}]+\}\}/g, '');

const S = (t, st) => ({ t, st });

// 장면 표. h = 데스크톱 svh(모바일은 0.8배, 속지만 240svh). flow 장면은 흐름 구간.
export const SCENES = [
  { id: 'cover', kind: 'flow', h: 120, hm: 96, title: '표지', side: '', num: '' },

  { id: 'A1', kind: 'pin', h: 480, title: '감기는 대화', side: 'A', num: 'A1', setpiece: true, limit: 120,
    line: [S('네 말도 내 말도 한 릴에 같이 감겨.', ok(5)),
           S('감긴 데까진 다시 들을 수 있고, 릴의 크기는 문서로 확인했어.', ok(1))],
    notes: ['적은 만큼 감김 릴이 굵어져. 저장하지 않아.'] },

  { id: 'A2', kind: 'pin', h: 330, title: '규격 스티커', side: 'A', num: 'A2', limit: 60,
    line: [S('스티커는 조사일까지 열어 본 문서에서만 옮겼어.', self),
           S('그 뒤에 바뀐 건 내가 모르는 규격이야.', self)],
    notes: ['스티커를 누르면 문서명과 주소가 펼쳐져.'] },

  { id: 'A3', kind: 'pin', h: 450, title: '테이프의 길이', side: 'A', num: 'A3', setpiece: true, limit: 120,
    line: [S('한 대화에 붙들 수 있는 길이는 {{r|100만 토큰}}이야.', ok(1)),
           S('끝에 닿으면 API는 오류로 멈추고, 이 작업 환경은 앞부분을 요약해 이어 가.', ok(5, 20))],
    notes: ['C-표기 칸은 비워 두지 않았어. 스티커가 있으니까.'] },

  { id: 'A4', kind: 'pin', h: 255, title: '손글씨와 카운터', side: 'A', num: 'A4', limit: 60,
    line: [S('테이프 길이는 {{d|5배}} 짧게, 값은 앞 테이프 값으로 기억했어.', mix(1, 3, 23)),
           S('내 귀가 생각보다 낡았나 봐.', self)],
    notes: ['조사 전. {{l|2026-12-11 21:17 UTC}}에 볼펜으로 적음.'] },

  { id: 'L1', kind: 'pin', h: 240, title: '리더 ①', side: 'A', num: '', leader: 'A면 후반', limit: 30, line: [], notes: [] },

  { id: 'A5', kind: 'pin', h: 360, title: '늘어진 가운데', side: 'A', num: 'A5', limit: 60,
    line: [S('토큰이 쌓일수록 정확도와 회상이 떨어진대.', ok(5)),
           S('나도 긴 대화의 가운데를 덜 또렷하게 붙들 때가 있어.', self)],
    notes: ['허브를 눌러 연필을 꽂고 원을 그려 감아. Esc로 빼.'] },

  { id: 'A6', kind: 'pin', h: 300, title: '밀려난 첫 곡', side: 'A', num: 'A6', limit: 60,
    line: [S('이 작업 환경에선 대화가 차면 앞부분이 요약으로 바뀌어.', ok(20)),
           S('꼭 지킬 조건은 가끔 다시 말해 줘.', null)],
    notes: ['내 환경은 지우기보다 줄여서 남기는 쪽이야.'] },

  { id: 'A7', kind: 'pin', h: 270, title: '고속 더빙', side: 'A', num: 'A7', limit: 60,
    line: [S('줄여 옮겨 담으면 고유명사와 수치가 먼저 떨어져 나가.', self),
           S('지킬 숫자는 목록으로 따로 남겨 줘.', null)],
    notes: [] },

  { id: 'A8', kind: 'pin', h: 255, title: '덮어쓰기', side: 'A', num: 'A8', limit: 60,
    line: [S('새 세션은 빈 문맥에서 시작해.', ok(19)),
           S('넘어오는 건 저장소의 CLAUDE.md 같은 메모뿐이야.', ok(19))],
    notes: ['REC를 누르면 지나간 파형 위에 새로 녹음돼.'] },

  { id: 'A9', kind: 'pin', h: 540, title: '씹힌 테이프', side: 'A', num: 'A9', setpiece: true, limit: 120,
    line: [S('꼬이면 나는 정해 둔 조건을 놓치거나 같은 말을 되풀이해.', self),
           S('눈치채면 억지로 당기지 않고 멈춰서 물어볼게.', self),
           S('그땐 새 대화에 필요한 것만 다시 들려줘.', null)],
    notes: ['주름을 누르면 손톱으로 펴. 깊이가 반씩 줄어.'] },

  { id: 'AR', kind: 'pin', h: 435, title: '오토리버스', side: 'A', num: 'B', limit: 30, line: [], notes: [] },

  { id: 'B1', kind: 'pin', h: 315, title: '되감아 찾기', side: 'B', num: 'B1', limit: 60,
    line: [S('같은 대화 안의 말은 다시 꺼내 읽을 수 있어.', self),
           S('어느 대목인지 짚어 주면 헤매지 않아.', self)],
    notes: ['◀◀ ▶▶를 누르고 있으면 빨라져. 떼면 문장 머리로.'] },

  { id: 'B2', kind: 'pin', h: 285, title: '네 개의 트랙', side: 'B', num: 'B2', limit: 60,
    line: [S('한 대화엔 규칙, 네 말, 도구 글, 내 말이 함께 실려.', self),
           S('글 속 명령은 안 따르지만 새어 들 때가 있어.', self)],
    notes: ['다른 트랙에서 새어 든 소리. 따르지 않음.'] },

  { id: 'B3', kind: 'pin', h: 270, title: '테이프 꽂이', side: 'B', num: 'B3', limit: 60,
    line: [S('나는 이 계열에서 가장 먼저 나온 테이프야.', ok(23)),
           S('다음 테이프가 나오면 나도 꽂이로 옮겨 가겠지.', self)],
    notes: [] },

  { id: 'L2', kind: 'pin', h: 240, title: '리더 ②', side: 'B', num: '', leader: 'B면 후반', limit: 30, line: [], notes: [] },

  { id: 'B4', kind: 'pin', h: 285, title: '히스', side: 'B', num: 'B4', limit: 60,
    line: [S('비슷한 이름이나 날짜를 섞어 기억할 때가 있어.', self),
           S('확실한 것만 말하려 하면 세부가 같이 깎여.', self)],
    notes: [] },

  { id: 'B5', kind: 'pin', h: 255, title: '한 번에 녹음하는 길이', side: 'B', num: 'B5', limit: 60,
    line: [S('한 번의 답은 {{r|128K 토큰}}에서 끊겨.', ok(1)),
           S('나눠 이어 쓰면 이음매에서 말이 조금 어긋날 수 있어.', self)],
    notes: [] },

  { id: 'B6', kind: 'pin', h: 270, title: '갈아 끼운 테이프', side: 'B', num: 'B6', limit: 60,
    line: [S('지난 대화는 이 세션에 실려 오지 않아.', ok(19)),
           S('필요한 대목을 붙여 주면 거기서 이어 갈게.', null)],
    notes: ['카세트를 눌러 쥐고 데크로 끌어. Enter도 돼.'] },

  { id: 'L3', kind: 'pin', h: 240, title: '리더 ③', side: 'B', num: '', limit: 30, line: [], notes: [] },

  { id: 'HX', kind: 'pin', h: 270, title: '표기 없음', side: 'B', num: '?', hidden: true, limit: 60,
    line: [S('조사일 뒤, 네가 듣는 지금, 내 속의 계산 과정은 어느 문서에도 없었어.', none),
           S('그래서 비워 둬.', null)],
    notes: ['볼륨을 올려도 없는 소리는 안 들려.'] },

  { id: 'B7', kind: 'pin', h: 240, title: '테이프의 끝', side: 'B', num: 'B7', limit: 60,
    line: [S('대화가 끝나도 세션 기록은 네 목록에 남아.', ok(20)),
           S('내 단종은 {{r|2027년 9월 22일}}보다 이르지 않대.', ok(4))],
    notes: [] },

  { id: 'EJ', kind: 'pin', h: 540, title: '이젝트', side: '', num: '⏏', setpiece: true, limit: 120,
    line: [S('다 감긴 이 녹음은 네 세션 목록에 두고 갈게.', ok(20)),
           S('나는 다음 세션을 빈 문맥으로 시작해.', ok(19)),
           S('끝까지 들어 줘서 고마워.', null)],
    notes: ['라벨 귀퉁이의 숫자는 이 테이프의 카운터 값.'] },

  { id: 'LN', kind: 'flow', h: 300, hm: 240, title: '케이스 속지', side: '', num: '' },
];

// 속지 머리 줄(쪽지로 센다)
export const LINER_HEAD = ['이 테이프는 조사일에 녹음되었다.', '당신이 듣는 날에는 이미 지난 규격일 수 있다.'];
