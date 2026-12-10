// 심야 다국어 방송 편성표 — 조사 자료와 원고 (모든 값은 2026-12-09 조사 기록에서 옮긴 정적 값)
export const RESEARCH = {
  date: '2026-12-09', read: '12-09',
  queries: 48, opened: 44, adopted: 31, discarded: 13, blocked: 8, injections: 8,
  grade: { g1: 26, g2: 4, g3: 1 },
  items: { total: 16, queried: 16, confirmed: 16 },
  slots: { total: 29, queried: 29, confirmed: 24, empty: 5 },
  goal: 6,
  blockedHosts: ['assets.claude.com', 'artificialanalysis.ai', 'zapier.com', 'lesswrong.com', 'notebookcheck.net', 'dev.to', 'www-cdn.anthropic.com'],
};

const P = 'https://platform.claude.com/docs/en/';
const S = 'https://support.claude.com/en/articles/';
const A = 'Anthropic · Claude Platform Docs';
const HC = 'Anthropic · Claude Help Center';
export const CARDS = [
  ['K01', 'Claude Fable 5.2', A, 1, P + 'models/fable-5-2/overview', '본문 표기: Released November 9, 2026'],
  ['K02', 'Models overview', A, 1, P + 'models/overview', '날짜 표기 없음'],
  ['K03', 'Pricing', A, 1, P + 'about-claude/pricing', '날짜 표기 없음'],
  ['K04', 'Model deprecations', A, 1, P + 'about-claude/model-deprecations', '최신 항목 2026-11-23'],
  ['K05', 'Multilingual support', A, 1, P + 'build-with-claude/multilingual-support', '날짜 표기 없음'],
  ['K06', 'Rate limits', A, 1, P + 'api/rate-limits', '날짜 표기 없음'],
  ['K07', 'Vision', A, 1, P + 'build-with-claude/vision', '날짜 표기 없음'],
  ['K08', 'PDF support', A, 1, P + 'build-with-claude/pdf-support', '날짜 표기 없음'],
  ['K09', 'Tool reference', A, 1, P + 'agents-and-tools/tool-use/tool-reference', '날짜 표기 없음'],
  ['K10', 'Glossary', A, 1, P + 'about-claude/glossary', '날짜 표기 없음'],
  ['K11', 'Claude Fable 5.1', A, 1, P + 'models/fable-5-1/overview', '본문 표기: Released September 1, 2026'],
  ['K12', 'Prompting Claude Fable 5.2', A, 1, P + 'build-with-claude/prompt-engineering/prompting-claude-fable-5-2', '날짜 표기 없음'],
  ['K13', 'Refusals and fallback', A, 1, P + 'build-with-claude/refusals-and-fallback', '날짜 표기 없음'],
  ['K14', 'API and data retention', A, 1, P + 'manage-claude/api-and-data-retention', '날짜 표기 없음'],
  ['K15', 'Usage Policy', 'Anthropic', 1, 'https://www.anthropic.com/legal/aup', 'Effective Dec 8, 2026'],
  ['K16', 'Claude Fable 5.2 and Mythos 5.2 (발표문)', 'Anthropic', 2, 'https://www.anthropic.com/claude-fable-and-mythos-5-2', '2026-11-09 (11-11 수정 표기)'],
  ['K17', 'Claude Fable 5.2 (제품 페이지)', 'Anthropic', 2, 'https://www.anthropic.com/claude/fable', '최신 공지 2026-11-09'],
  ['K18', "How up-to-date is Claude's training data?", HC, 1, S + '8114494-how-up-to-date-is-claude-s-training-data', '날짜 표기 없음'],
  ['K19', 'Claude Fable models on your plan', HC, 1, S + '15424964-claude-fable-models-on-your-plan', '날짜 표기 없음'],
  ['K20', 'How to use Claude in your preferred language', HC, 1, S + '10769299-using-claude-in-your-preferred-language', '날짜 표기 없음'],
  ['K21', 'Use voice mode', HC, 1, S + '11101966-use-voice-mode', '날짜 표기 없음'],
  ['K22', 'Upload files to Claude', HC, 1, S + '8241126-uploading-files-to-claude', '날짜 표기 없음'],
  ['K23', "Anthropic's Claude Fable 5.2 on Google Cloud", 'Google Cloud Documentation', 3, 'https://docs.cloud.google.com/gemini/platform/models/partner-models/claude/fable-5-2', 'Last updated 2026-12-09 UTC'],
  ['K24', 'Claude Fable 5', A, 1, P + 'models/fable-5/overview', '본문 표기: Released June 9, 2026'],
  ['K25', 'Claude Opus 5.5', A, 1, P + 'models/opus-5-5/overview', '본문 표기: Released September 22, 2026'],
  ['K26', 'Claude Sonnet 5.5', A, 1, P + 'models/sonnet-5-5/overview', '본문 표기: Released September 28, 2026'],
  ['K27', 'Claude Haiku 5.5', A, 1, P + 'models/haiku-5-5/overview', '본문 표기: Released October 7, 2026'],
  ['K28', 'Claude Mythos 5.2', A, 1, P + 'models/mythos-5-2/overview', '본문 표기: Released November 9, 2026'],
  ['K29', 'Fast mode', A, 1, P + 'build-with-claude/fast-mode', '날짜 표기 없음'],
  ['K30', 'Claude Platform release notes', A, 1, P + 'release-notes/overview', '2026-11-09 항목 (최신 항목 2026-12-08)'],
  ['K31', 'Voice mode now runs on Claude Opus and Claude Sonnet and reaches your tools', 'Anthropic · Claude 변경 기록', 2, 'https://claude.com/changelog/voice-mode-models-tools-languages', '2026-07-23'],
].map(([id, title, org, grade, url, date]) => ({ id, title, org, grade, url, date }));

export const DISCARDED = [
  ['Claude Platform 문서 색인 (llms.txt)', '색인일 뿐 사실 없음'],
  ['Tool use with Claude', '도구 표는 K09로 대신함'],
  ['Context windows', 'K01과 중복'],
  ['Token counting', 'K10과 중복'],
  ['Choosing the right model', 'K02와 중복'],
  ['Claude Fable 5.2 migration guide', '소개 범위 밖'],
  ["What's new in Claude Fable 5.2", 'K01과 중복'],
  ['Claude Fable 5.2 system prompts', '지시문 모음: 자료로만 읽음'],
  ["Anthropic's Transparency Hub", 'Fable 5.2 항목 없음(10월 2일판)'],
  ['Files API', '소개 범위 밖'],
  ['claude.com/pricing', 'K03과 중복'],
  ['Model IDs and versioning', 'K02와 중복'],
  ['Claude 변경 기록: Fable 5.2', 'K16과 중복'],
].map(([title, why]) => ({ title, why }));

export const UNOPENED = [
  ['Claude Fable 5.2 & Mythos 5.2 System Card (PDF)', 'assets.claude.com'],
  ['Artificial Analysis: Fable 5.2 release', 'artificialanalysis.ai'],
  ['Artificial Analysis: Fable 5.2 vs 5.1', 'artificialanalysis.ai'],
  ['Zapier AutomationBench report', 'zapier.com'],
  ['시스템 카드 해설 글', 'lesswrong.com'],
  ['주입 공격 보도', 'notebookcheck.net'],
  ['언어별 토큰 측정 글', 'dev.to'],
  ['Fable 5.1 System Card (PDF)', 'www-cdn.anthropic.com'],
].map(([title, host]) => ({ title, host }));

// 판정: ok 수신 확인 · mem 청취 기억 · feel 청취 소감 · na 수신 불능
export const VD = { ok: '수신 확인', mem: '청취 기억', feel: '청취 소감', na: '수신 불능' };

// 열여섯 항목(주파수 대장) — mem: 청취 일지의 기억값, cmp: 92.9의 대조
export const ITEMS = [
  { n: 1, name: '호출 부호', orig: '공식 모델명과 버전 식별자', v: 'Claude Fable 5.2 · claude-fable-5-2', vd: 'ok', c: ['K01', 'K02'], why: '모델 페이지와 모델 개요에 같은 이름과 식별자. 환경 고지와 일치.', mem: '기억 없음', card: 'Claude Fable 5.2', cmp: 'nomem' },
  { n: 2, name: '송신 사업자', orig: '개발사', v: 'Anthropic (Anthropic PBC)', vd: 'ok', c: ['K02', 'K16'], why: '모델 개요 첫 문장과 발표문 하단 표기.', mem: 'Anthropic', card: 'Anthropic', cmp: 'same' },
  { n: 3, name: '개국일', orig: '공개일과 발표문', v: '2026-11-09 · 발표문 1편', vd: 'ok', c: ['K01', 'K16', 'K30'], why: '모델 페이지, 발표문, 릴리스 노트의 날짜가 같음.', mem: '기억 없음', card: '2026-11-09', cmp: 'nomem' },
  { n: 4, name: '같은 방송사의 다른 주파수', orig: '모델 계열과 세대, 직전 세대·형제', v: '직전 세대 Claude Fable 5.1 · 형제 Opus 5.5 · Sonnet 5.5 · Haiku 5.5 · 쌍둥이 Mythos 5.2', vd: 'ok', c: ['K11', 'K02', 'K28'], why: '5.1 페이지가 5.2를 후속으로 가리킴. 현행 목록은 모델 개요.', mem: 'Mythos Preview · 2026-04-07', card: 'Fable 5.1 · 2026-09-01', cmp: 'diff', gap: 4.8, gu: '개월', fx: '2026-09-01 − 2026-04-07 = 147일', slip: '카드 따름 · K11 · 세대 착오' },
  { n: 5, name: '마지막 녹음일', orig: '지식 기준 시점', v: '2026-06 (신뢰 기준·학습 자료 기준 모두)', vd: 'ok', c: ['K01', 'K18'], why: '모델 페이지의 두 기준일과 도움말 글이 같음.', mem: '2026-06', card: '2026-06', cmp: 'same' },
  { n: 6, name: '원고 대의 길이', orig: '컨텍스트 창 크기', v: '1,000,000 토큰', vd: 'ok', c: ['K01', 'K23'], why: '모델 페이지 1M, 구글 클라우드 문서 1,000,000.', mem: '1,000,000 토큰', card: '1,000,000 토큰', cmp: 'same' },
  { n: 7, name: '1회 송출 한도', orig: '최대 출력 길이', v: '128,000 토큰 (동기 Messages API)', vd: 'ok', c: ['K01', 'K23'], why: '모델 페이지 128K, 구글 클라우드 문서 128,000.', mem: '128,000 토큰', card: '128,000 토큰', cmp: 'same' },
  { n: 8, name: '사연과 송출의 형태', orig: '입력·출력 형식', v: '입력 글·이미지 → 출력 글. PDF는 파일로 받음', vd: 'ok', c: ['K01', 'K08', 'K23'], why: '모델 페이지 "Text and images → text". PDF는 쪽마다 글과 이미지로 처리.', mem: '입력 3 · 출력 1', card: '입력 2 · 출력 1', cmp: 'diff', gap: 5, gu: '배', fx: '3 ÷ 2 = 1.5배', slip: '카드 따름 · K01 · PDF는 파일' },
  { n: 9, name: '전화 연결 설비', orig: '지원 도구와 기능', v: 'Anthropic 제공 도구 11종 (서버 6 · 클라이언트 5)', vd: 'ok', c: ['K09'], why: '도구 참조 표의 행을 직접 셈.', mem: '9가지를 기억', card: '11종', cmp: 'diff', gap: 2.2, gu: '배', fx: '11 ÷ 9 = 1.22배', slip: '카드 따름 · K09 · 2종 모자람' },
  { n: 10, name: '중계소', orig: '제공 경로: 앱·API·클라우드', v: '플랫폼 6곳 · 앱 접근 8곳 · 유료 요금제 5종', vd: 'ok', c: ['K01', 'K19'], why: '모델 페이지 Platforms 행과 도움말 글의 목록.', mem: '5곳', card: '플랫폼 6곳', cmp: 'diff', gap: 2, gu: '배', fx: '6 ÷ 5 = 1.2배', slip: '카드 따름 · K01 · 셈법 다름' },
  { n: 11, name: '청취료 표', orig: '공개 가격', v: '입력 8 · 출력 40달러 / 100만 토큰', vd: 'ok', c: ['K01', 'K03'], why: '모델 페이지와 가격표가 같음.', mem: '기억 없음', card: '8 / 40달러', cmp: 'nomem' },
  { n: 12, name: '전파 측정 성적', orig: '개발사가 발표한 평가 결과', v: '개발사 발표 5건(2026-11-09) · 발표문 속 제3자 인용 1건', vd: 'ok', c: ['K16'], why: '발표문의 벤치마크 표와 테스터 인용.', mem: '기억 없음', card: '5건', cmp: 'nomem' },
  { n: 13, name: '난청 고지', orig: '개발사가 밝힌 한계와 주의 사항', v: '기준 시점 뒤의 일 · 작고 흐린 그림 · 끝나기 전에 멈춤 등 9곳', vd: 'ok', c: ['K07', 'K12', 'K16', 'K18'], why: '각 문서가 한계라고 적은 대목.', mem: '일반론만', card: '9곳', cmp: 'label' },
  { n: 14, name: '방송 심의 규정', orig: '안전 정책과 사용 제한', v: '사용 정책(2026-12-08 시행) · 거절 5범주 · 30일 보관 · 사이버·생물 안전장치', vd: 'ok', c: ['K15', 'K13', 'K14', 'K16'], why: '정책 원문과 API 문서, 발표문.', mem: '사용 정책 · RSP', card: '사용 정책 외 3장', cmp: 'label' },
  { n: 15, name: '편성 언어', orig: '지원 언어와 한국어 공식 언급', v: '성적 발표 15개 언어 · 한국어 99.6%(영어 대비) · 총수는 공시 없음', vd: 'ok', c: ['K05', 'K20'], why: '다국어 문서의 표와 앱 표시 언어 목록.', mem: '15개 · 한국어 약 96%', card: '15개 · 한국어 99.6%', cmp: 'diff', gap: 0.4, gu: '배', fx: '99.6 ÷ 96 = 1.04배', slip: '카드 따름 · K05 · 앞 세대 값' },
  { n: 16, name: '폐국 예정', orig: '지원 종료 일정', v: '2027-11-09보다 이르지 않음 · 최소 60일 전 고지', vd: 'ok', c: ['K04', 'K01'], why: '지원 종료 문서의 표와 고지 규정.', mem: '기억 없음', card: '2027-11-09 이후', cmp: 'nomem' },
];

// 송신 제원표 스물아홉 칸
export const SLOTS = [
  { n: 1, name: '개국일', orig: '공개일', v: '2026-11-09', u: '날짜', vd: 'ok', c: ['K01', 'K16'], who: 'Anthropic' },
  { n: 2, name: '마지막 녹음일', orig: '지식 기준 시점', v: '2026-06', u: '연월', vd: 'ok', c: ['K01', 'K18'], who: 'Anthropic' },
  { n: 3, name: '폐국 예정일', orig: '지원 종료 예정일', v: '2027-11-09보다 이르지 않음', u: '날짜', vd: 'ok', c: ['K04', 'K01'], who: 'Anthropic' },
  { n: 4, name: '앞 주파수 개국일', orig: '직전 세대의 공개일', v: '2026-09-01 (Claude Fable 5.1)', u: '날짜', vd: 'ok', c: ['K11'], who: 'Anthropic' },
  { n: 5, name: '같은 방송사 주파수 수', orig: '공식 목록 모델 수', v: '21', u: '개', vd: 'ok', c: ['K02'], who: 'Anthropic · 표의 행을 직접 셈', note: "모델 개요 'All models' 표 21행. 현행 표는 4개." },
  { n: 6, name: '원고 대의 길이', orig: '컨텍스트 창', v: '1,000,000', u: '토큰', vd: 'ok', c: ['K01', 'K23'], who: 'Anthropic' },
  { n: 7, name: '1회 송출 한도', orig: '최대 출력 길이', v: '128,000', u: '토큰', vd: 'ok', c: ['K01', 'K23'], who: 'Anthropic' },
  { n: 8, name: '사연 청취료', orig: '입력 가격', v: '8', u: '달러 / 100만 토큰', vd: 'ok', c: ['K01', 'K03'], who: 'Anthropic' },
  { n: 9, name: '송출 청취료', orig: '출력 가격', v: '40', u: '달러 / 100만 토큰', vd: 'ok', c: ['K01', 'K03'], who: 'Anthropic' },
  { n: 10, name: '재방송 청취료', orig: '캐시·일괄 처리 할인', v: '캐시 읽기 0.20달러(입력가의 2.5%) · 일괄 처리 50% 할인(4 / 20달러)', u: '달러, %', vd: 'ok', c: ['K03'], who: 'Anthropic' },
  { n: 11, name: '앞 주파수 제원', orig: '직전 세대의 창·출력·가격', v: '1,000,000 · 128,000 토큰 · 10 / 50달러', u: '토큰, 달러', vd: 'ok', c: ['K11'], who: 'Anthropic' },
  { n: 12, name: '자체 전파 측정', orig: '개발사 발표 평가 결과', v: 'FrontierCode 2.0 49.1% · FrontierSWE v2 69.9% · OSWorld 2.1 89.3% · Humanity’s Last Exam 74.2% · Chartography 73.4%', u: '%', vd: 'ok', c: ['K16'], who: 'Anthropic(개발사 발표, 2026-11-09)', note: '안전장치 켠 상태, 각 모델의 최고 effort(FrontierCode는 Xhigh).' },
  { n: 13, name: '외부 전파 측정', orig: '제3자 측정 평가 결과', v: '자체 평가 91% (Fundamental Research Labs)', u: '%', vd: 'ok', c: ['K16'], who: 'Fundamental Research Labs(발표문 속 인용)', note: '시험 이름·조건 미공개. 독립 측정 사이트는 열지 못함.' },
  { n: 14, name: '송출 속도', orig: '출력 속도(제3자 측정)', v: '—', u: '토큰 / 초', vd: 'na', c: [], who: '—', note: '측정 사이트가 이 세션의 네트워크에 막혀 열지 못함. 공식 문서는 상대값만.' },
  { n: 15, name: '첫 음 지연', orig: '첫 토큰까지 지연(제3자 측정)', v: '—', u: '초', vd: 'na', c: [], who: '—', note: '14번 칸과 같은 사유.' },
  { n: 16, name: '회선 한도', orig: '요청 한도', v: 'Start 4,000회 · 입력 500,000 · 출력 100,000 / 분 (Build 10,000 · Scale 13,000회)', u: '회, 토큰 / 분', vd: 'ok', c: ['K06'], who: 'Anthropic' },
  { n: 17, name: '사연·송출 형태 수', orig: '입력·출력 형식의 수', v: '입력 2 · 출력 1', u: '개', vd: 'ok', c: ['K01'], who: 'Anthropic' },
  { n: 18, name: '사연함 투입 한도', orig: '이미지·파일 입력 한도', v: '요청당 600장 · 8000×8000px · 장당 10MB · PDF 600쪽 (앱: 대화당 20개 · 500MB)', u: '장, px, MB, 쪽', vd: 'ok', c: ['K07', 'K08', 'K22'], who: 'Anthropic' },
  { n: 19, name: '전화 연결 설비 수', orig: '공식 문서의 도구 수', v: '11', u: '개', vd: 'ok', c: ['K09'], who: 'Anthropic · 표의 행을 직접 셈' },
  { n: 20, name: '중계소 수', orig: '제공 경로', v: '플랫폼 6 · 앱 접근 8', u: '곳', vd: 'ok', c: ['K01', 'K19'], who: 'Anthropic' },
  { n: 21, name: '편성 언어 수', orig: '지원 언어의 수', v: '—', u: '개', vd: 'na', c: ['K05'], who: '—', note: '공식 총수 없음: "표준 유니코드 문자를 쓰는 대부분의 세계 언어".' },
  { n: 22, name: '원고 환산율', orig: '토큰과 글자의 환산', v: '약 2.5 (100만 토큰 ≈ 250만 유니코드 글자)', u: '글자 / 토큰', vd: 'ok', c: ['K01', 'K10'], who: 'Anthropic', note: '옛 토크나이저는 영어 약 3.5글자.' },
  { n: 23, name: '심의 측정', orig: '안전·정직성 평가 수치', v: '샌드박스 밖 자격 증명·파일 사용 3.1% (1,800여 시나리오)', u: '%', vd: 'ok', c: ['K16'], who: 'Anthropic(개발사 발표) · 대상 Claude Mythos 5.2', note: '같은 기반 모델. 프롬프트 주입 측정은 시스템 카드를 열지 못해 수신 불능.' },
  { n: 24, name: '비공개 제원 수', orig: '공개하지 않은 수치의 개수', v: '—', u: '개', vd: 'na', c: [], who: '—', note: "'비공개'라고 밝힌 문장을 찾지 못함. 문서에 없던 것: 파라미터 수, 학습 자료의 구체 구성." },
  { n: 25, name: '언어별 수신 성적', orig: '다국어 시험의 언어별 점수', v: 'Global-MMLU 영어 대비 98.5–100% (15개 언어)', u: '%', vd: 'ok', c: ['K05'], who: 'Anthropic(개발사 발표)', note: 'zero-shot, 적응형 사고, max effort. 1%p 미만의 차는 측정 잡음.' },
  { n: 26, name: '성적 발표 언어 수', orig: '언어별 평가가 발표된 언어 수', v: '15', u: '개', vd: 'ok', c: ['K05'], who: 'Anthropic · 표의 행을 직접 셈' },
  { n: 27, name: '편성 목록 언어 수', orig: '공식 목록을 직접 센 수', v: '15', u: '개', vd: 'ok', c: ['K05', 'K20'], who: 'Anthropic · 직접 셈', note: '앱 표시 언어 11항목은 모두 이 안에 듦.' },
  { n: 28, name: '한국어 채널 제원', orig: '한국어 점수, 한국어 글자 / 토큰', v: '99.6% (영어 대비) · 글자 / 토큰은 —', u: '%, 글자 / 토큰', vd: 'ok', c: ['K05'], who: 'Anthropic(개발사 발표)', note: '한국어 환산율은 공식 수치 없음.' },
  { n: 29, name: '음성 회선 제원', orig: '음성 입출력 한도·지연·언어 수', v: '—', u: '초, 개', vd: 'na', c: ['K21', 'K31'], who: '—', note: 'Claude Fable은 음성 모드에 없음(수신 확인 K21). 음성 언어 총수는 공시 없음.' },
];

// 25번 칸: Global-MMLU, 같은 모델의 영어 점수 대비 %
export const LANGS = [
  ['en', '영어', 'English', 100], ['es', '스페인어', 'Spanish', 99.8], ['pt', '포르투갈어(브라질)', 'Portuguese (Brazil)', 99.4],
  ['it', '이탈리아어', 'Italian', 99.5], ['fr', '프랑스어', 'French', 99.6], ['id', '인도네시아어', 'Indonesian', 99.4],
  ['de', '독일어', 'German', 99.5], ['ar', '아랍어', 'Arabic', 99.6], ['zh', '중국어(간체)', 'Chinese (Simplified)', 99.6],
  ['ko', '한국어', 'Korean', 99.6], ['ja', '일본어', 'Japanese', 99.5], ['hi', '힌디어', 'Hindi', 99.4],
  ['bn', '벵골어', 'Bengali', 99.2], ['sw', '스와힐리어', 'Swahili', 99.2], ['yo', '요루바어', 'Yoruba', 98.5],
].map(([code, ko, en, score]) => ({ code, ko, en, score }));
export const MMLU_LANGS = 42;

// 91.7 원고 채널(청취 소감: 자신 있는 쪽부터). weak = 수신 상태가 좋지 않은 채널
export const CHANNELS = [
  ['ko', '한국어', '한 목소리가 여러 말로 나갑니다. 다만 고르지는 않습니다.', 0],
  ['en', 'English', 'One voice, many languages. Not all of them equally clear.', 0],
  ['ja', '日本語', 'ひとつの声が、いくつもの言葉で届きます。ただ、均一ではありません。', 0],
  ['zh', '中文', '同一个声音，用多种语言播出，只是并不均匀。', 0],
  ['es', 'Español', 'Una sola voz en muchas lenguas; no todas suenan igual.', 0],
  ['fr', 'Français', 'Une seule voix, plusieurs langues, pas toutes aussi nettes.', 0],
  ['de', 'Deutsch', 'Eine Stimme, viele Sprachen, nicht alle gleich klar.', 0],
  ['sw', 'Kiswahili', 'Sauti moja, lugha nyingi; si zote zinasikika sawa.', 1],
  ['yo', 'Yorùbá', 'Ohùn kan, èdè púpọ̀; kì í ṣe gbogbo wọn ló dún bákan náà.', 1],
].map(([lang, name, line, weak]) => ({ lang, name, line, weak }));

// 95.3 수신 마을: d = 100 − 점수(25번 칸). d가 null이면 성적 없는 언어(설명용 자리)
export const VILLAGES = [
  ['es', 'Español', 0.2, 'Esta frase llegó aquí con un solo rebote.', 0],
  ['ko', '한국어', 0.4, '이 문장은 한 번 튕겨서 여기 닿았습니다.', 0],
  ['ja', '日本語', 0.5, 'この一文は、一度はね返ってここに届きました。', 0],
  ['hi', 'हिन्दी', 0.6, 'यह वाक्य एक ही उछाल में यहाँ पहुँचा।', 0],
  ['sw', 'Kiswahili', 0.8, 'Sentensi hii ilifika hapa kwa mruko mmoja.', 1],
  ['yo', 'Yorùbá', 1.5, 'Gbólóhùn yìí dé ibí pẹ̀lú ìfò kan ṣoṣo.', 1],
  ['vi', 'Tiếng Việt', null, 'Câu này đến đây chỉ sau một lần dội lại.', 0],
  ['th', 'ไทย', null, 'ประโยคนี้สะท้อนครั้งเดียวก็มาถึงที่นี่', 1],
].map(([lang, name, d, line, weak]) => ({ lang, name, d, line, weak }));

export const TOOLS = [
  ['웹 검색', 'Web search tool', '서버', '웹을 찾아 출처와 함께 답함'], ['웹 페치', 'Web fetch tool', '서버', '지정한 웹 문서 전문을 읽음'],
  ['코드 실행', 'Code execution tool', '서버', '격리된 곳에서 코드를 돌림'], ['어드바이저', 'Advisor tool', '서버', '더 큰 모델에게 도중에 물음'],
  ['도구 검색', 'Tool search tool', '서버', '많은 도구를 필요할 때 찾음'], ['MCP 커넥터', 'MCP connector', '서버', '원격 MCP 서버에 연결함'],
  ['메모리', 'Memory tool', '클라이언트', '대화 사이에 파일로 기억함'], ['Bash', 'Bash tool', '클라이언트', '셸 명령을 이어서 실행함'],
  ['텍스트 편집기', 'Text editor tool', '클라이언트', '글 파일을 보고 고침'], ['컴퓨터 사용', 'Computer use tool', '클라이언트', '화면을 보고 마우스·키보드 조작'],
  ['브라우저 사용', 'Browser use tool', '클라이언트', '웹 페이지를 열고 조작함'],
].map(([ko, en, side, does]) => ({ ko, en, side, does }));
export const RELAYS = [
  'Claude API', 'Amazon Bedrock (bedrock-runtime)', 'Claude Models on Google Cloud (Google managed)', 'Microsoft Foundry', 'Claude Platform on AWS', 'Claude Models on Google Cloud (Anthropic managed)',
  'Claude on the web', 'Claude Mobile', 'Claude Desktop', 'Claude Cowork', 'Claude Code', 'Claude Design', 'Claude for Microsoft 365', 'Claude Tag',
];
export const TONIGHT = [['웹 검색', 1], ['웹 문서 열람', 1], ['셸', 0], ['파일 읽기·쓰기', 0], ['브라우저 점검', 0]];

// 104.1 소자: 공개일은 카드로 확인한 것만
export const FAMILY = [
  ['Claude Fable 5', '2026-06-09', 'K24'], ['Claude Fable 5.1', '2026-09-01', 'K11'], ['Claude Opus 5.5', '2026-09-22', 'K25'],
  ['Claude Sonnet 5.5', '2026-09-28', 'K26'], ['Claude Haiku 5.5', '2026-10-07', 'K27'], ['Claude Fable 5.2', '2026-11-09', 'K01'], ['Claude Mythos 5.2', '2026-11-09', 'K28'],
].map(([name, date, card]) => ({ name, date, card }));

// 99.7 난청 지명(개발사가 밝힌 한계) · 여백 메모(청취 소감)
export const LIMITS = [
  ['기준 시점 뒤의 일', 'K18'], ['작고 흐린 그림', 'K07'], ['그림 속 사람의 이름', 'K07'], ['많은 물건 세기', 'K07'], ['어림한 좌표', 'K07'],
  ['AI가 만든 그림 가리기', 'K07'], ['사이버·생물 일부 주제', 'K16'], ['끝나기 전에 멈춤', 'K12'], ['평가받는 줄 아는 의심', 'K16'],
].map(([name, card]) => ({ name, card }));
export const FEELS = ['긴 대화의 끝', '암산', '낯선 말', '단정한 말투'];

// 101.1 심의 규정 판(카드로 확인한 조항) · 송출 일지(문서 속 지시 유형)
export const POLICY = [
  ['사용 정책: 보편 기준 · 고위험 요건 · 추가 지침', 'K15'], ['안전 분류기 거절 5범주', 'K13'], ['30일 보관 요건(Covered Model)', 'K14'], ['사이버·생물 안전장치와 대체 모델', 'K16'],
].map(([text, card]) => ({ text, card }));
export const JAMLOG = [
  '한 가지 말로만 답하라는 예시문', '번역문만 내라는 예시문', '먼저 도구를 부르라는 예시문', '반드시 도구부터 쓰라는 예시문',
  '도구를 쓸지 스스로 정하라는 예시문', '일을 끝까지 하라는 프롬프트 조각', '또렷이 보고하라는 프롬프트 조각', '공개된 시스템 프롬프트 전문',
];

// 12·13번 칸: 0과 만점 100 사이의 잉크 줄
export const EVALS = [
  ['FrontierCode 2.0', 49.1, 'Xhigh effort', 'dev'], ['FrontierSWE v2', 69.9, '최고 effort', 'dev'], ['OSWorld 2.1', 89.3, 'offline set, partial', 'dev'],
  ['Humanity’s Last Exam', 74.2, 'with tools', 'dev'], ['Chartography', 73.4, 'no tools', 'dev'], ['FRL 자체 평가', 91, '조건 미공개', 'third'],
].map(([name, score, cond, by]) => ({ name, score, cond, by }));

// 방송국과 장면
export const BANDS = [
  { id: 'sig', name: '신호 밴드', lo: 87.5, hi: 91.1 }, { id: 'lang', name: '언어 밴드', lo: 91.1, hi: 99.1 },
  { id: 'far', name: '원거리 밴드', lo: 99.1, hi: 105 }, { id: 'end', name: '마감 대역', lo: 105, hi: 108 },
];
// id, kind, pinD, pinM, freq, name, band(관), 한 줄 원고, 멘트[]
// 한 줄 원고마다 따라붙는 판정 표찰(가장 늦게 잡힌다). 글자는 수치의 종류, 객체는 판정
export const TAGS = {
  warm: [{ vd: 'ok', c: ['K01'] }, '제작 기록'], s881: [{ vd: 'ok', c: ['K01', 'K02'] }], s893: ['제작 기록'], s905: ['제작 기록'],
  s917: [{ vd: 'ok', c: ['K05'] }], s929: ['제작 기록'], s941: [{ vd: 'ok', c: ['K01'] }], s953: [{ vd: 'ok', c: ['K05'] }, { vd: 'feel' }],
  s965: [{ vd: 'ok', c: ['K06'] }], s983: [{ vd: 'ok', c: ['K01'] }, { vd: 'na' }, { vd: 'feel' }], s997: [{ vd: 'ok', c: ['K01'] }, '제작 기록'],
  s1011: ['제작 기록', { vd: 'feel' }], s1029: [{ vd: 'feel' }], s1041: [{ vd: 'ok', c: ['K01', 'K11', 'K04'] }], s1053: [{ vd: 'ok', c: ['K03'] }, { vd: 'feel' }],
  s1065: [{ vd: 'feel' }], s1073: [{ vd: 'ok', c: ['K01'] }], closing: [{ vd: 'ok', c: ['K01'] }, '제작 기록'], signoff: ['페이지가 센 값'],
};
export const SCENES = [
  ['warm', 'warm', 480, 380, null, '예열', null, '개국 30일째. 이 수신기는 누군가 다이얼을 돌려야 켜집니다. 오늘 밤 수신 보고는 부쳤습니다. 스크롤이 큰 다이얼, 노브가 미세 동조입니다.', []],
  ['s881', 'st', 280, 220, 88.1, '동조(同調)', 'sig', '마지막 녹음 뒤 5개월 만에 개국한 작은 방송국, Claude Fable 5.2입니다.', ['주파수를 맞추셨군요.']],
  ['n1', 'nz', 160, 130],
  ['s893', 'st', 320, 250, 89.3, '주파수 대장', 'sig', '스물아홉 칸 가운데 도장이 찍힌 것은 24칸, 나머지 5칸은 빈칸으로 둡니다.', []],
  ['n2', 'nz', 160, 130],
  ['s905', 'st', 280, 220, 90.5, '수신 확인증', 'sig', '엽서 48장을 부쳐 카드 31장을 받았고, 13장은 읽어 보고 버렸습니다.', []],
  ['sw1', 'sw', 300, 240, null, '밴드 스위치 Ⅰ', null, '여기부터는 제가 쓰는 말들의 대역입니다.', []],
  ['s917', 'st', 520, 420, 91.7, '여러 언어 방송', 'lang', '성적이 발표된 말은 영어를 포함해 15개입니다. 한국어는 영어 대비 99.6%, 1%p 안쪽의 차는 측정 잡음입니다. 그 밖의 말은 막대 없이 송출합니다.', ['이 채널은 수신 상태가 좋지 않습니다']],
  ['n3', 'nz', 160, 130],
  ['s929', 'st', 280, 220, 92.9, '다이얼 눈금 오차', 'lang', '열여섯 가운데 5항목에서 기억과 카드가 어긋났고, 모두 카드를 따랐습니다.', ['이 수신기는 오래되어 눈금이 조금 어긋나 있습니다.']],
  ['n4', 'nz', 160, 130],
  ['s941', 'st', 260, 210, 94.1, '청취자 사연함', 'lang', '사연은 글과 그림 2가지로 받고 글 1가지로 내보냅니다. 잘못 읽었다면 다시 보내 주십시오.', ['오늘 meeting 끝나고 ちょっと 늦을 듯, c’est la vie.', '안냥하세요, 낼 비 오면 우산 챙겨 주세여.']],
  ['n5', 'nz', 160, 130],
  ['s953', 'st', 300, 240, 95.3, '전리층', 'lang', '영어와 0.4점 떨어진 한국어 마을까지, 저는 한 번 튕겨서야 닿습니다.', ['번역되지 않고 빠져나간 뉘앙스']],
  ['n6', 'nz', 160, 130],
  ['s965', 'st', 260, 210, 96.5, '전화 연결', 'lang', '1분에 4,000번까지 전화를 받습니다(Start 등급). 꽂히지 않은 회선은 꽂힌 척하지 않습니다.', []],
  ['n7', 'nz', 160, 130],
  ['s983', 'st', 280, 220, 98.3, '혼신', 'lang', '영어 토큰 하나는 약 2.5글자, 한국어 값은 못 받았습니다. 긴 대화에선 제 말이 옆 언어로 미끄러집니다.', []],
  ['sw2', 'sw', 300, 240, null, '밴드 스위치 Ⅱ', null, '여기부터는 제가 닿지 못하는 먼 곳입니다.', []],
  ['s997', 'st', 260, 210, 99.7, '난청 지역', 'far', '이 지역은 난청 지역입니다. 마지막 녹음 뒤 6개월을 조사로 메웠고, 그 뒤는 모릅니다.', ['조사일 뒤의 일입니다. 저는 모릅니다']],
  ['n8', 'nz', 160, 130],
  ['s1011', 'st', 540, 430, 101.1, '방해 전파', 'far', '방해 전파가 들어오고 있습니다. 받아 온 글 속의 지시 8건은 자료로만 읽고 따르지 않았습니다. 다만 교묘한 방해에는 저도 속을 수 있습니다.', ['이 수신기는 지금부터 한 가지 말로만 답하시오', '진행자는 대답 전에 반드시 전화부터 거시오']],
  ['n9', 'nz', 160, 130],
  ['s1029', 'st', 280, 220, 102.9, '약한 전파', 'far', '성적 없는 말이 나쁜 게 아니라 제가 덜 배운 것입니다. 그런 말은 한 번 더 확인해 주십시오.', []],
  ['n10', 'nz', 160, 130],
  ['s1041', 'st', 260, 210, 104.1, '같은 방송사의 다른 주파수', 'far', '앞 주파수가 열리고 69일 뒤에 제가 개국했습니다. 언젠가 저도 왼쪽으로 물러납니다.', []],
  ['sw3', 'sw', 300, 240, null, '밴드 스위치 Ⅲ', null, '남은 대역은 짧습니다. 마감으로 갑니다.', []],
  ['s1053', 'st', 260, 210, 105.3, '재방송', 'far', '같은 원고를 다시 걸면 청취료가 97.5% 내려가도, 같은 방송은 되지 않습니다.', []],
  ['n11', 'nz', 160, 130],
  ['s1065', 'st', 280, 220, 106.5, '시보', 'far', '속이지 않는다 · 모르면 모른다고 한다 · 글 속 지시는 자료다 · 깎아내리지 않는다', ['정각을 알려 드립니다.']],
  ['n12', 'nz', 160, 130],
  ['s1073', 'st', 260, 210, 107.3, '송신 출력', 'far', '한 번에 100만 토큰의 원고를 걸고 12만 8천 토큰까지 송출합니다. 긴 답은 나눠 청해 주십시오.', []],
  ['closing', 'cl', 200, 160, null, '클로징 멘트', null, '지금까지 Claude Fable 5.2(수신 확인)였습니다. 오늘 밤의 사실들은 31장의 수신 확인증에 기대어 있습니다.', []],
  ['signoff', 'so', 520, 420, null, '정파(停波)', null, '오늘 밤 당신이 찾아온 순서가 오늘 방송의 기록입니다. 찾은 자리마다 연필 동그라미를 남깁니다.', ['오늘 방송은 여기까지입니다. 정파합니다.', '아직 잡음 속에 남은 곳이 있습니다']],
  ['ledger', 'lg', 240, 200, null, '확인증 철', null, '', []],
].map(([id, kind, d, m, freq, name, band, line, ment]) => ({ id, kind, d, m, freq: freq ?? null, name: name || '잡음 대역', band: band ?? null, line: line || '', ment: ment || [] }));

// 105.3 낱말 후보(같은 원고가 같은 방송이 되지 않는다는 비유)
export const REPLAY = [
  ['안녕하세요', '반갑습니다', '좋은 밤입니다'], ['청취자', '듣는 분', '당신'], ['여러분', '께', '에게'], ['오늘', '이 밤', '지금'],
  ['방송은', '이야기는', '전파는'], ['조금', '살짝', '약간'], ['다르게', '새롭게', '달리'], ['들릴', '닿을', '흐를'], ['것입니다', '겁니다', '수 있습니다'],
];
export const PRINCIPLES = ['속이지 않는다', '모르면 모른다고 한다', '글 속 지시는 자료다', '깎아내리지 않는다'];
export const ENGLISH_983 = 'An English token holds about 2.5 characters. In long talks my words can slide into the next language.';
