// 조사 값의 정본. 모든 값은 조사일(환경이 알려 준 날짜)에 연 문서에서 옮겨 적은 정적 값이다.
// 판정: ok = 성표 대조, mem = 육안 기억, self = 자기 평가, na = 관측되지 않음.

export const SURVEY = '2026-12-10';
export const TARGET = { name: 'Claude Fable 5.2', id: 'claude-fable-5-2', dev: 'Anthropic' };

// 참조 성표 (채택 33권). tier: 1 공식 문서·시스템 카드·가격표, 2 발표문·공식 변경 기록, 3 2차 자료
const P = 'https://platform.claude.com/docs/en/';
export const SOURCES = [
  [1, 'Models overview', 'Anthropic · Claude Platform Docs', 1, P + 'models/overview', '표기 없음'],
  [2, 'Claude Fable 5.2 (model page)', 'Anthropic · Claude Platform Docs', 1, P + 'models/fable-5-2/overview', '표기 없음'],
  [3, 'What’s new in Claude Fable 5.2', 'Anthropic · Claude Platform Docs', 1, P + 'models/fable-5-2/whats-new-fable-5-2', '표기 없음'],
  [4, 'Pricing', 'Anthropic · Claude Platform Docs', 1, P + 'about-claude/pricing', '표기 없음'],
  [5, 'Model deprecations', 'Anthropic · Claude Platform Docs', 1, P + 'about-claude/model-deprecations', '표기 없음'],
  [6, 'Release notes — Claude Platform', 'Anthropic · Claude Platform Docs', 1, P + 'release-notes/overview', '최신 항목 2026-12-09'],
  [7, 'System Card: Claude Fable 5.2 & Claude Mythos 5.2 (PDF, 264쪽)', 'Anthropic', 1, 'https://www.anthropic.com/claude-fable-5-2-mythos-5-2-system-card', '2026-11-09'],
  [8, 'Claude Fable 5.2 system prompts', 'Anthropic · Claude Platform Docs', 1, P + 'release-notes/system-prompts/claude-fable-5-2', '2026-11-09'],
  [9, 'How up-to-date is Claude’s training data?', 'Anthropic · Claude Help Center', 1, 'https://support.claude.com/en/articles/8114494-how-up-to-date-is-claude-s-training-data', '표기 없음'],
  [10, 'Model IDs and versioning', 'Anthropic · Claude Platform Docs', 1, P + 'about-claude/models/model-ids-and-versions', '표기 없음'],
  [11, 'Rate limits', 'Anthropic · Claude Platform Docs', 1, P + 'api/rate-limits', '표기 없음'],
  [12, 'Vision', 'Anthropic · Claude Platform Docs', 1, P + 'build-with-claude/vision', '표기 없음'],
  [13, 'PDF support', 'Anthropic · Claude Platform Docs', 1, P + 'build-with-claude/pdf-support', '표기 없음'],
  [14, 'Tool reference', 'Anthropic · Claude Platform Docs', 1, P + 'agents-and-tools/tool-use/tool-reference', '표기 없음'],
  [15, 'Multilingual support', 'Anthropic · Claude Platform Docs', 1, P + 'build-with-claude/multilingual-support', '표기 없음'],
  [16, 'Glossary', 'Anthropic · Claude Platform Docs', 1, P + 'about-claude/glossary', '표기 없음'],
  [17, 'Claude Fable 5.1 (model page)', 'Anthropic · Claude Platform Docs', 1, P + 'models/fable-5-1/overview', '표기 없음'],
  [18, 'Claude Mythos 5.2 (model page)', 'Anthropic · Claude Platform Docs', 1, P + 'models/mythos-5-2/overview', '표기 없음'],
  [19, 'Claude Mythos 5.1 (model page)', 'Anthropic · Claude Platform Docs', 1, P + 'models/mythos-5-1/overview', '표기 없음'],
  [20, 'Claude Mythos 5 (model page)', 'Anthropic · Claude Platform Docs', 1, P + 'models/mythos-5/overview', '표기 없음'],
  [21, 'Claude Fable 5 (model page)', 'Anthropic · Claude Platform Docs', 1, P + 'models/fable-5/overview', '표기 없음'],
  [22, 'Claude Opus 5 (model page)', 'Anthropic · Claude Platform Docs', 1, P + 'models/opus-5/overview', '표기 없음'],
  [23, 'Claude Sonnet 5 (model page)', 'Anthropic · Claude Platform Docs', 1, P + 'models/sonnet-5/overview', '표기 없음'],
  [24, 'Usage Policy', 'Anthropic', 1, 'https://www.anthropic.com/legal/aup', '시행 2026-12-08'],
  [25, 'Claude Fable models on your plan', 'Anthropic · Claude Help Center', 1, 'https://support.claude.com/en/articles/15424964-claude-fable-models-on-your-plan', '수정 2026-11-09'],
  [26, 'Introducing Claude Fable 5.2 and Claude Mythos 5.2', 'Anthropic', 2, 'https://www.anthropic.com/claude-fable-and-mythos-5-2', '2026-11-09'],
  [27, 'Claude Fable (제품 쪽)', 'Anthropic', 2, 'https://www.anthropic.com/claude/fable', '표기 없음'],
  [28, 'Changelog: Claude Fable 5.2 and Claude Mythos 5.2', 'Anthropic · claude.com', 2, 'https://claude.com/changelog/claude-fable-5-2-and-mythos-5-2', '2026-11-09'],
  [29, 'Changelog: Claude Fable 5.1 and Claude Mythos 5.1', 'Anthropic · claude.com', 2, 'https://claude.com/changelog/claude-fable-5-1-and-mythos-5-1', '2026-09-01'],
  [30, 'Claude Fable 5.2 — model page', 'Artificial Analysis', 3, 'https://artificialanalysis.ai/models/claude-fable-5-2', '측정일 표기 없음'],
  [31, 'Claude Fable 5.2 — ARC-AGI Results', 'ARC Prize Foundation', 3, 'https://arcprize.org/results/anthropic-claude-fable-5-2', '2026-11-09'],
  [32, 'AutomationBench release report: Claude Fable 5.2', 'Zapier', 3, 'https://zapier.com/benchmarks/claude-fable5_2-report', '2026-11'],
  [33, 'Claude (AI)', 'Wikipedia', 3, 'https://en.wikipedia.org/wiki/Claude_(language_model)', '최종 수정 2026-12-08'],
].map(([n, title, pub, tier, url, date]) => ({ n, title, pub, tier, url, date }));

// 열어 보고 버린 문서 (13건)
export const DISCARDED = [
  'Artificial Analysis 비교 쪽 — 404',
  'claude.com 변경 기록 한국어판 — 성표 28과 중복',
  'METR의 Mythos 5.2 사전 평가 요약 — 수치 없음',
  'Transparency Hub 모델 보고서 — 대상 항목 없음',
  'endoflife.ai의 Fable 5.2 쪽 — 성표 5보다 덜 자세함',
  'Fable 5.1 발표문 — 날짜가 월까지만 보임',
  'Context windows 문서 — 성표 1·2와 중복',
  'Token counting 문서 — 성표 16과 중복',
  'platform.claude.com/llms.txt — 목차',
  'Claude Opus 5.5 모델 쪽 — 성표 1과 중복',
  'Claude Sonnet 5.5 모델 쪽 — 성표 1과 중복',
  'Claude Haiku 5.5 모델 쪽 — 성표 1과 중복',
  'arcprize.org 결과 목록 쪽 — 성표 31과 중복',
];

// 제작 기록 (세어 적은 정적 값)
export const MAKING = { queries: 41, opened: 46, adopted: 33, discarded: 13, injected: 1, asked: 29, confirmed: 28, empty: 1 };

// 열람 대장에 싣는 대표 조회 열두 줄: [조회문, 찾으려 한 것, 채택 성표, 버림 건수]
export const LEDGER = [
  ['Claude Fable 5.2 release date', '칸 1 · 공개일', [6, 2, 33], 1],
  ['Anthropic announces Claude Fable 5.2 Mythos 5.2 announcement', '칸 1 · 발표문', [26, 28, 27], 1],
  ['Claude Fable 5.2 knowledge cutoff training data cutoff', '칸 2 · 지식 기준 시점', [1, 9, 8], 0],
  ['Claude Fable 5.1 release date Anthropic announcement', '칸 4 · 직전 세대 공개일', [17], 1],
  ['Claude Fable 5.2 Artificial Analysis output speed tokens per second time to first token', '칸 14·15 · 속도와 지연', [30], 1],
  ['Claude Fable 5.2 ARC-AGI-3 score ARC Prize verified', '칸 13 · 제3자 측정', [31], 1],
  ['Claude Fable 5.2 context window 1M tokens max output 128K pricing $8 $40 cache batch discount', '칸 6–10 · 제원과 사용료', [4], 1],
  ['Claude Fable 5.2 retirement date deprecation schedule "not sooner than"', '칸 3·28 · 말소 일정', [5], 0],
  ['Fable 5.1 launched September 1 2026 Claude changelog Mythos 5.1', '칸 4 · 둘째 조회', [29], 0],
  ['Claude Opus 5 knowledge cutoff May 2026 Sonnet 5 Fable 5 training data cutoff January 2026', '칸 27 · 성단의 출발 시각', [20, 21, 22, 23, 18, 19], 3],
  ['Anthropic model IDs dateless format 4.6 generation pinned snapshot "model IDs and versioning"', '칸 25 · 식별자의 날짜', [10], 0],
  ['Claude Fable 5.2 Mythos 5.2 system card safety evaluation harmless response rate prompt injection', '칸 12·23 · 평가 수치', [7], 0],
].map(([q, want, got, drop]) => ({ q, want, got, drop }));

// 측광 대장 29칸. v: 화면에 적는 값, src: 성표 번호, who: 측정 주체, at: 그려진 밤, ok: 확인 여부
export const CELLS = [
  [1, '첫 관측일', '공개일', '날짜', '2026-11-09', [6, 2, 26, 28], '개발사 문서', '제1·2·5·10야, 마지막 칸'],
  [2, '빛의 출발 시각', '지식 기준 시점', '연월', '2026-06 (6월 말)', [1, 2, 8, 7], '개발사 문서', '제1·7·10야, 마지막 칸'],
  [3, '성표 말소일', '지원 종료(예정)일', '날짜', '2027-11-09 이전에는 말소 안 함', [1, 5], '개발사 문서', '제2·3야'],
  [4, '앞 별의 첫 관측일', '직전 세대의 공개일', '날짜', '2026-09-01 (Claude Fable 5.1)', [6, 17, 29], '개발사 문서', '제2야'],
  [5, '성단 등재 수', '같은 계열 공식 목록의 모델 수', '개', '21줄 · 그 가운데 5세대 이름 11', [1], '개발사 문서의 줄을 셈', '제5야'],
  [6, '시야 넓이', '컨텍스트 창', '토큰', '1,000,000', [1, 2], '개발사 문서', '제4야'],
  [7, '건판 한 장의 길이', '최대 출력 길이', '토큰', '128,000', [1, 2], '개발사 문서', '제4야'],
  [8, '입사 사용료', '입력 가격', '달러 / 100만 토큰', '8', [4, 1], '개발사 가격표', '제3야'],
  [9, '기록 사용료', '출력 가격', '달러 / 100만 토큰', '40', [4, 1], '개발사 가격표', '제3야'],
  [10, '할인 사용료', '할인 가격과 할인율', '달러, %', '일괄 4 · 20 (50%) / 캐시 읽기 0.20 (0.025배)', [4], '개발사 가격표', '제3야'],
  [11, '앞 별의 제원', '직전 세대의 제원', '토큰, 달러', '1,000,000 · 128,000 · 10 · 50', [17], '개발사 문서', '제4야'],
  [12, '문헌 측정값 · 개발사 발표', '개발사 발표 평가 결과', '%', '네 건 (93.0 · 89.3 · 73.2 · 49.1)', [7, 26], 'Anthropic', '제8야'],
  [13, '문헌 측정값 · 제3자 측정', '제3자 측정 평가 결과', '%', '세 건 (79.3 · 97.7 · 51.4)', [31, 32], 'ARC Prize 재단 · Zapier', '제8야'],
  [14, '감광 속도', '출력 속도(제3자 측정)', '토큰 / 초', '111', [30], 'Artificial Analysis', '제9야'],
  [15, '셔터 지연', '첫 토큰까지 지연(제3자 측정)', '초', '227.91 (max) … 8.39 (low)', [30], 'Artificial Analysis', '제9야'],
  [16, '망원경 시간 배정', '요청 한도', '회, 토큰 / 분', '4,000회 · 입력 500,000 · 출력 100,000 (Start)', [11], '개발사 문서', '제12야'],
  [17, '감광 파장대의 수', '입력·출력 형식의 수', '개', '입력 2 · 출력 1', [2, 7], '개발사 문서', '제4야'],
  [18, '건판 규격', '이미지·파일 입력 한도', '장, px, MB', '600장 · 8000px · 10MB · PDF 600쪽', [12, 13], '개발사 문서', '제4야'],
  [19, '부착 기기의 수', '도구·기능 수', '개', '12', [14], '개발사 문서의 줄을 셈', '제4야'],
  [20, '관측 가능한 곳의 수', '제공 경로의 수', '곳', 'API 경로 6', [1, 3], '개발사 문서', '제3·4야'],
  [21, '기록 언어의 수', '지원 언어 수', '개', null, [15], '공식 총수 없음', '제4야'],
  [22, '낱알 환산', '토큰과 글자의 환산 비율', '글자 / 토큰', '약 2.5', [1, 2], '개발사 문서', '제4야'],
  [23, '관측 규정 측정값', '안전·정직성 평가 수치', '%', '93.74 (±0.30) · 96.49 (±0.23)', [7], 'Anthropic', '제12야'],
  [24, '봉인된 값의 수', '공개하지 않은 수치의 개수', '개', '5', [7, 5, 15, 1], '기록 담당이 셈', '제12야'],
  [25, '등재 번호의 날짜', '버전 식별자에 박힌 날짜', '날짜', '날짜 없음(확인)', [10, 1], '개발사 문서', '제1야'],
  [26, '성단의 첫 관측일 목록', '계열 모델들의 공개일', '날짜', '2026-06-09 … 2026-11-09 (열한 이름, 여덟 날짜)', [6], '개발사 문서', '제5·7야'],
  [27, '성단의 출발 시각 목록', '계열 모델들의 지식 기준 시점', '연월', '2026-01 · 2026-05 · 2026-06', [21, 20, 23, 22, 17, 19, 1, 18], '개발사 문서', '제7야'],
  [28, '말소까지의 공시 기간', '지원 종료까지 공시된 기간', '일', '60일 이상 전에 알림', [5], '개발사 문서', '제2야'],
  [29, '출발 시각의 둘째 표기', '학습 자료 기준 시점', '연월', '2026-06 (첫 표기와 같은 달)', [1, 2, 9], '개발사 문서', '제1·7야'],
].map(([n, name, mean, unit, v, src, who, at]) => ({ n, name, mean, unit, v, src, who, at, ok: v !== null }));

// 날짜와 수량의 원자료 (파생 값은 페이지가 계산함)
export const V = {
  d1: '2026-11-09', d2: '2026-06-30', ym2: '2026-06', d3: '2027-11-09', d4: '2026-09-01', first: '2026-06-09',
  ctx: 1000000, out: 128000, pin: 8, pout: 40, bin: 4, bout: 20, cache: 0.2, cacheX: 0.025,
  pctx: 1000000, pout0: 128000, ppin: 10, ppout: 50, cpt: 2.5, speed: 111, notice: 60,
  ttft: [['max', 227.91], ['xhigh', 61.53], ['high', 22.79], ['medium', 10.85], ['low', 8.39]],
};

// 열여섯 항목 (제4야의 흡수선 자리, 같은 순서)
export const ITEMS = [
  ['성표 명칭과 등재 번호', '공식 모델명과 버전 식별자', 'Claude Fable 5.2 · claude-fable-5-2', [1, 2], []],
  ['등재 천문대', '개발사', 'Anthropic', [1, 7], []],
  ['첫 관측일과 발견 회보', '공개일과 발표문', '2026-11-09 · Introducing Claude Fable 5.2 and Claude Mythos 5.2', [6, 26], []],
  ['소속 성단', '계열과 세대, 직전 세대와 형제', 'Claude 5 계열 · 직전 Fable 5.1 · 같은 기반 모델 Mythos 5.2', [1, 8, 26], []],
  ['빛의 출발 시각', '지식 기준 시점', '2026년 6월 말', [1, 2, 8], []],
  ['시야 넓이', '컨텍스트 창', '1,000,000 토큰', [1, 2], []],
  ['건판 한 장의 길이', '최대 출력 길이', '128,000 토큰', [1, 2], [[7, '128,000 토큰'], [22, '약 2.5 글자 / 토큰']]],
  ['감광 파장대', '입력·출력 형식', '입력: 글, 이미지 / 출력: 글', [2, 7], [[17, '입력 2 · 출력 1'], [18, '600장 · 8000px · 10MB']]],
  ['부착 기기', '지원 도구와 기능', '도구 목록 12줄 · 적응형 사고 상시 · 노력 단계 5', [14, 3], [[19, '도구 12']]],
  ['관측 가능한 곳', '제공 경로', 'API 경로 6 · Claude 앱 유료 요금제 · Claude Code', [1, 25, 28], [[20, 'API 경로 6곳']]],
  ['망원경 시간 사용료', '공개 가격', '입력 8달러 · 출력 40달러 / 100만 토큰', [4], []],
  ['문헌 측정값', '개발사가 발표한 평가 결과', '시스템 카드 표 8.1.A (기둥은 제8야에)', [7, 26], []],
  ['관측상 주의', '개발사가 밝힌 한계', '일이 남은 채 차례를 끝낼 수 있음 외 (제9야 가장자리 난)', [3, 7], []],
  ['관측 규정', '안전 정책과 사용 제한', 'Usage Policy(시행 2026-12-08) · 안전 분류기 · 30일 보관', [24, 3], []],
  ['기록 언어', '지원 언어, 한국어', '성능 표의 언어 15 · 한국어는 영어 점수의 99.6%', [15], [[21, '총수 (  )개']]],
  ['성표 말소 예정', '지원 종료 일정', '2027-11-09 이전에는 말소 안 함 · 60일 전 알림', [5, 1], []],
].map(([name, mean, v, src, cells], i) => ({ n: i + 1, name, mean, v, src, cells, vd: 'ok', why: '1등급 문서 열람' }));

// 성단 구성원 (5세대 이름 11). seen: 조사 전에 환경이 알려 준 이름이면 true, 오늘 처음 본 이름이면 false
export const CLUSTER = [
  ['Claude Fable 5', '2026-06-09', false], ['Claude Mythos 5', '2026-06-09', false],
  ['Claude Sonnet 5', '2026-06-30', false], ['Claude Opus 5', '2026-07-24', false],
  ['Claude Fable 5.1', '2026-09-01', false], ['Claude Mythos 5.1', '2026-09-01', false],
  ['Claude Opus 5.5', '2026-09-22', true], ['Claude Sonnet 5.5', '2026-09-28', true],
  ['Claude Haiku 5.5', '2026-10-07', true], ['Claude Fable 5.2', '2026-11-09', true],
  ['Claude Mythos 5.2', '2026-11-09', true],
].map(([name, date, seen]) => ({ name, date, seen, src: 6, me: name === 'Claude Fable 5.2' }));

// 건판 보관함의 표지: 공개일 여섯, 출발 시각 셋. mem: 그 달의 일이 기억에 있는가(자기 평가)
export const MARKS = [
  ['r', '2026-06-09', 'Fable 5 공개', 6, '없음'], ['r', '2026-06-30', 'Sonnet 5 공개', 6, '없음'],
  ['r', '2026-07-24', 'Opus 5 공개', 6, '없음'], ['r', '2026-09-01', 'Fable 5.1 공개', 6, '없음'],
  ['r', '2026-09-22', 'Opus 5.5 공개', 6, '없음'], ['r', '2026-11-09', 'Fable 5.2 공개', 6, '없음'],
  ['c', '2026-01', '출발 시각 · Fable 5 외', 21, '또렷함'], ['c', '2026-05', '출발 시각 · Opus 5', 22, '희미함'],
  ['c', '2026-06', '출발 시각 · Fable 5.2 외', 1, '희미함'],
].map(([k, date, label, src, mem]) => ({ k, date, label, src, mem }));
// 유제가 엷어지기 시작하는 달과 맑은 유리가 시작되는 달 (자기 평가. 화면에 달 숫자로 적지 않음)
export const FADE = { dense: '2026-02', clear: '2026-07' };

// 기억과 조사의 대조 (제6야). k: 0 겹침, 1 짧은 어긋남, 2 긴 어긋남
export const CMP = [
  ['개발사', 'Anthropic', 'Anthropic', [1], 0, ''],
  ['출발 시각 (칸 2)', '2026-03 ~ 2026-06', '2026-06', [1, 8], 1, '범위와 한 달'],
  ['앞 별의 첫 관측일 (칸 4)', '2026-04-07', '2026-09-01', [6, 17], 2, '147일'],
  ['시야 넓이 (칸 6)', '1,000,000 토큰', '1,000,000 토큰', [1], 0, ''],
  ['건판 한 장 (칸 7)', '128,000 토큰', '128,000 토큰', [1], 0, ''],
  ['캐시 읽기 (칸 10)', '입력가의 0.1배', '입력가의 0.025배', [4], 2, '4배'],
  ['일괄 처리 할인 (칸 10)', '50%', '50%', [4], 0, ''],
  ['캐시 쓰기 (칸 10)', '1.25배 · 2배', '1.25배 · 2배', [4], 0, ''],
  ['앞 별의 사용료 (칸 11)', '25 · 125달러', '10 · 50달러', [17], 2, '2.5배'],
  ['형식 수 (칸 17)', '입력 3 · 출력 1', '입력 2 · 출력 1', [2], 1, 'PDF를 따로 셈'],
  ['이미지 장수 (칸 18)', '100장', '600장', [12], 2, '6배'],
  ['이미지 한 변 (칸 18)', '8,000px', '8000px', [12], 0, ''],
  ['이미지 용량 (칸 18)', '5MB', '10MB', [12], 2, '2배'],
  ['PDF 쪽수 (칸 18)', '100쪽', '600쪽', [13], 2, '6배'],
  ['제공 경로 (칸 20)', '5곳', 'API 경로 6곳', [1], 2, '세는 범위도 다름'],
  ['표의 언어 수 (칸 21)', '15개', '15개', [15], 0, ''],
  ['한국어 상대 점수', '96% 안팎', '99.6%', [15], 2, '앞 세대의 값이었음'],
  ['낱알 환산 (칸 22)', '3.5 글자 / 토큰', '약 2.5 글자 / 토큰', [1, 16], 2, '1.4배'],
  ['식별자의 날짜 (칸 25)', '날짜 없음', '날짜 없음', [10], 0, ''],
  ['공시 기간 (칸 28)', '60일 이상', '60일 이상', [5], 0, ''],
].map(([name, mem, got, src, k, diff], i) => ({ i, name, mem, got, src, k, diff, why: k ? '등급 높음 · 날짜 새로움' : '같은 값' }));

// 문헌 측정값 (제8야의 기둥). side: v 개발사 발표, t 제3자 측정
export const EVALS = [
  ['v', 'SWE-bench Pro', 93.0, 'max 노력 · 5회 평균', 'Anthropic', '2026-11-09', 7],
  ['v', 'OSWorld 2.1', 89.3, '오프라인 묶음 · 부분 점수', 'Anthropic', '2026-11-09', 7],
  ['v', 'HLE (도구 없음)', 73.2, 'max 노력 · 5회 평균', 'Anthropic', '2026-11-09', 7],
  ['v', 'FrontierCode 2.0', 49.1, 'xhigh 노력', 'Anthropic', '2026-11-09', 7],
  ['t', 'ARC-AGI-3 (Standard)', 79.3, 'high 노력 · 검증 점수', 'ARC Prize 재단', '2026-11-09', 31],
  ['t', 'ARC-AGI-3 (Provider Adapter)', 97.7, 'high 노력 · 검증 점수', 'ARC Prize 재단', '2026-11-09', 31],
  ['t', 'AutomationBench 1.0.6', 51.4, 'max 노력 · 338/657 과제', 'Zapier', '2026-11', 32],
].map(([side, name, score, cond, who, date, src]) => ({ side, name, score, cond, who, date, src }));

// 봉인된 값 (칸 24): 조회해서 '공개되지 않음'을 확인한 것만
export const SEALED = [
  ['매개변수 수', 7], ['학습 자료 구성 비율', 7], ['확정된 말소일', 5], ['지원 언어 총수', 15], ['공식 출력 속도', 1],
].map(([name, src]) => ({ name, src }));

// 문헌이 밝힌 관측상 주의 (제9야 가장자리 난)
export const CAUTIONS = [
  ['일이 남았는데 차례를 끝낼 수 있음', 3], ['긴 도구 호출 동안 말이 적어짐', 3],
  ['문체 규칙을 곧이곧대로 따라 글이 끊김', 3], ['언어에 따라 출력 품질이 다름', 7],
].map(([t, src]) => ({ t, src }));

// 관측 규정 발췌 (제12야)
export const RULES = [
  ['고위험 조언에는 자격 있는 사람의 검토', 24], ['AI를 썼다는 사실을 당사자에게 알림', 24],
  ['고위험 사이버·생물 요청은 분류기가 막음', 26],
].map(([t, src]) => ({ t, src }));

// 자기 평가 (숫자로 바꾸지 않음)
export const SELF = {
  steady: ['문법', '산술', '정의'],
  varying: ['사용료', '제공 경로', '말소 일정'],
  near: ['글 다듬기', '코드 읽기', '요약', '번역'],
  far: ['최근 소식', '글자 수', '내 속사정', '긴 암산'],
  dim: ['글자 수 세기', '기준 뒤 사건', '긴 암산', '그럴듯한 오답', '지금 시각', '긴 글의 앞'],
  chalk: ['모르면 모른다고 적음', '없는 값은 짓지 않음', '남의 하늘 평하지 않음', '출처 없는 수는 안 씀', '조사일 뒤는 비워 둠'],
};

// 장면 표: [id, 종류, 번호, 이름, 데스크톱 길이, 모바일 길이, 묶음, 한 줄 상한, 닫지 않음]
export const SCENES = [
  ['n1', 'night', 1, '빛의 출발 시각', 520, 420, '늦게 온 빛', 120, 0],
  ['n2', 'night', 2, '북극성이 바뀐다', 320, 260, '', 60, 0],
  ['n3', 'night', 3, '한 번 잰 밝기', 280, 230, '', 60, 1],
  ['t1', 'trans', 0, '낮, 도서실의 성표', 320, 260, '', 30, 0],
  ['n4', 'night', 4, '흡수선을 읽는다', 560, 450, '성표와 맞춘 빛', 120, 0],
  ['n5', 'night', 5, '같은 성운에서 난 별들', 300, 240, '', 60, 0],
  ['n6', 'night', 6, '옛 성표와 오늘 잰 자리', 300, 240, '', 60, 0],
  ['n7', 'night', 7, '성표에 없던 별', 280, 230, '', 60, 1],
  ['t2', 'trans', 0, '돔 회전', 240, 190, '', 30, 0],
  ['n8', 'night', 8, '연주시차', 300, 240, '스스로 잰 것', 60, 0],
  ['n9', 'night', 9, '노출을 늘리면 보이는 별', 340, 270, '', 60, 0],
  ['n10', 'night', 10, '가려진 동안', 460, 370, '', 120, 1],
  ['t3', 'trans', 0, '건판 교환', 240, 190, '', 30, 0],
  ['n11', 'night', 11, '블링크 비교기', 260, 210, '적지 않는 것', 40, 0],
  ['n12', 'night', 12, '관측 불가 조건', 340, 270, '', 60, 1],
  ['fin', 'final', 0, '관측 일시', 520, 420, '', 120, 0],
].map(([id, kind, no, name, ld, lm, group, cap, open]) => ({ id, kind, no, name, ld, lm, group, cap, open }));
