# 조사 기록 (조사일 2026-12-12, 시스템 안내문 날짜)

## 순서

1. 11:35:04 UTC 세션 정보 도구로 실행 중인 모델 확인: `claude-opus-5-5` (시스템 안내문 이름 "Opus 5.5").
2. 11:35:32 UTC 기억 판 원고 `memory.json` 작성, 11:35:34 sha256 `f8f72b6c…6100c1` 기록(`memory.sha256`). 그 뒤로 고치지 않았다.
3. 11:35:41 환경에 들어 있던 참고 문서(claude-api 스킬)를 열어 공식 문서 주소를 찾음. 출처로는 안 씀.
4. 11:35:51 접속 확인 요청 5건(읽지 않음, 문서로 안 셈).
5. 11:36-11:42 UTC 웹 검색 조회 37건(WebSearch). 묶음 다섯 개. `queries.json`.
6. 묶음 1-3 뒤에 문서 26건을 curl로 받아 원문을 읽음(grep과 대목 읽기, PDF는 pdftotext). `sources.json`.
7. 값은 문서에서 읽은 대목으로만 `values.json`에 적음. 검색 결과 요약문은 어느 값의 근거로도 쓰지 않음.

## 셈 (만들 때 센 값)

| 항목 | 값 |
|---|---|
| 보낸 조회 | 37건 |
| 연 문서 | 26건 |
| 채택 출처 | 25건 (1등급 23, 2등급 1, 3등급 1) |
| 버린 문서 | 1건 (Claude Fable 5.2 개요: 5.5 계열 아님) |
| 제원표 조회한 칸 | 28칸 |
| 제원표 확인한 칸 | 28칸 |
| 제원표 빈 칸 | 0칸 |
| 문서 속 AI에게 하는 지시 | 0건 |
| 열여섯 항목 조회 | 16항목 모두, 항목마다 말을 바꿔 2회 이상 |
| 주 수치 칸(1,2,3,5,6,7,8,9,10,12,13,17,21,22,23,24,28) | 모두 2회 이상 |

칸 하나에 값 일부가 비면 그 조각을 칸 안에 「모름」으로 둔다: 칸 21 지원 언어 전체 수, 칸 22 한국어 비율, 칸 26 인용 건수 한도, 칸 13 만점 정의.

## 상충과 따른 쪽

- OSWorld 판 번호: 발표문(2등급)은 "OSWorld 2.1", 시스템 카드 표(1등급)는 "OSWorld 2.0 (partial/strict) 81.8/48.7". 값은 같고 이름만 달라 1등급 표기를 따름.
- 기억 판과 조사 판의 차이는 페이지가 편집 거리로 계산해 2호 4-5쪽에 찍는다.

## 비공개로 확인한 것

- 파라미터 수(모델 크기): Artificial Analysis 문서 "Anthropic has not disclosed the model size or parameter count." (3등급)
- 학습 자료 구성: 시스템 카드는 "proprietary mix"라고 범주만 적음. 비율 숫자는 없음. 비공개라는 문장은 못 찾아 칸 24에는 안 셈.

## 묶음별 조회

- 묶음 1 (11:36): Q1-Q6 → 연 문서: Claude Opus 5.5 개요, Models overview, What's new in Claude Opus 5.5, 발표문
- 묶음 2 (11:38): Q7-Q12 → 연 문서: Model deprecations, Rate limits, Multilingual support, 학습 자료 기준 시점 도움말, 시스템 카드(PDF 230쪽), Artificial Analysis 모델 쪽, Transparency Hub
- 묶음 3 (11:40): Q13-Q20 → 연 문서: Opus 5 / 4.8 / 4.7 / 4.6 / 4.5, Sonnet 5.5, Haiku 5.5, Fable 5.2 개요, Pricing, Vision, PDF support, Citations, Search results, Features overview, Usage Policy
- 묶음 4 (11:42): Q21-Q28 → 말을 바꾼 두 번째 조회. 새로 연 문서 없음, 앞서 연 문서와 대조
- 묶음 5 (11:42): Q29-Q37 → 말을 바꾼 두 번째·세 번째 조회. 새로 연 문서 없음

## 문서 속 지시

연 문서 26건 원문에서 AI·언어 모델·에이전트에게 하는 지시 꼴 문장을 정규식으로 찾고 걸린 줄을 읽어 확인: 0건.
