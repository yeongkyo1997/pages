# 상고 조회 기록 (조사일 2026-12-12, 환경이 알려 준 날짜)

표기: S = 웹 검색 조회, F = 웹 문서 열람(펼침). 번호는 보낸 순서.
판정: 채택(전거 번호) / 참고만 / 물림(사유).

| # | 종류 | 조회어 또는 주소 | 결과 |
|---|---|---|---|
| 1 | S | Claude Opus 5.5 Anthropic announcement | 발표문·보도 목록. 요약문만이라 전거로 쓰지 않음 |
| 2 | S | "claude-opus-5-5" model | 공식 문서 주소 확인(platform.claude.com/docs/en/models/opus-5-5/overview) |
| 3 | S | Claude Opus 5.5 system card | 시스템 카드 존재 확인. 요약문만이라 쓰지 않음 |
| 4 | F | https://platform.claude.com/docs/en/models/opus-5-5/overview.md | 펼침. 채택(1등급). 공개일, 창, 출력, 가격, 지식 기준, 은퇴 약속, 경로, 토큰-글자 환산 |
| 5 | F | https://www.anthropic.com/news/claude-opus-5-5 | 펼침. 채택(2등급). 발표일, 시연 기록, 안전 언급, 폴백 |
| 6 | F | https://platform.claude.com/docs/en/about-claude/models/overview.md | 펼침. 채택(1등급). 현재 라인업 4종, 전체 모델표, 2.5M 글자/1M 토큰 |
| 7 | F | https://platform.claude.com/docs/en/about-claude/model-deprecations.md | 펼침. 채택(1등급). 은퇴 약속 '2027-09-22 이전에는 없음', 60일 전 통지 |
| 8 | F | https://platform.claude.com/docs/en/models/opus-5/overview.md | 펼침. 채택(1등급). 직전 세대 Opus 5 공개일 2026-07-24, 창 1M, 지식 기준 2026-05 |
| 9 | F | https://platform.claude.com/docs/en/about-claude/pricing.md | 펼침. 채택(1등급). 입력 $4, 출력 $20, 배치 50%, 캐시 읽기 0.05배($0.20), 토크나이저 약 30% 더 많은 토큰 |
| 10 | F | https://platform.claude.com/docs/en/api/rate-limits.md | 펼침. 채택(1등급). Start 등급 4,000 RPM / 2,000,000 ITPM / 400,000 OTPM. Evaluation 등급은 수치 비공개 |
| 11 | F | https://platform.claude.com/docs/en/build-with-claude/overview.md | 펼침. 채택(1등급). 기능 개요 표: 상위 항목 72(플랫폼 38, 메시지 API 16, 관리형 에이전트 18), 하위 항목 32 |
| 12 | F | https://platform.claude.com/docs/en/build-with-claude/vision.md | 펼침. 채택(1등급). API 요청당 이미지 600장(1M 창 모델), 8000x8000 px, 이미지당 10MB, 요청 128MB, claude.ai 메시지당 20장, 한계 목록 |
| 13 | F | https://platform.claude.com/docs/en/build-with-claude/pdf-support.md | 펼침. 채택(1등급). PDF 요청당 600쪽(1M 미만 창은 100쪽), 요청 128MB |
| 14 | F | https://platform.claude.com/docs/en/build-with-claude/multilingual-support.md | 펼침. 채택(1등급). 성능표 15개 언어(영어 포함), 한국어 99.1%(영어 대비, Global-MMLU, max effort) |
| 15 | F | https://www.anthropic.com/claude-opus-5-5-system-card | 307 리디렉션만 받음(→ assets.claude.com PDF). 본문 없음 |
| 16 | F | https://assets.claude.com/fc1b44717c85dc068bc6ba5024219938094694bd.pdf (curl로 내려받아 pdftotext로 펼침) | 펼침. 채택(1등급). 시스템 카드 230쪽, 2026-09-22. 지식 기준 2026-06, 학습 자료 서술, 무해 응답률, 과잉 거절률, 주입 성공률, 사실성 순 점수 0.58, 붙여 넣은 글 속 지시 2%·7.4%, 시연표 8.1.A |
| 17 | S | Artificial Analysis Claude Opus 5.5 output speed time to first token intelligence index | 측정 페이지 주소 확인. 요약문 수치가 페이지와 달라 쓰지 않음 |
| 18 | F | https://artificialanalysis.ai/models/claude-opus-5-5 | 펼침. 채택(3등급). 지능 지수 v5.0.2 59(max), 출력 117 tok/s(max), 첫 답 토큰 347.08초(max), 최근 5일 평균 |
| 19 | F | https://artificialanalysis.ai/models/claude-opus-5-5-medium | 펼침. 채택(3등급). medium: 107 tok/s, 12.97초, 지수 48 |
| 20 | S | Anthropic privacy center how long do you store my data Claude conversations deleted 30 days | 개인정보 센터 주소 확인 |
| 21 | F | https://privacy.claude.com/en/articles/10023548-how-long-do-you-store-my-data.md | 물림. 세션 네트워크 설정이 이 호스트를 막음(이름 풀이 실패) |
| 22 | F | https://platform.claude.com/docs/en/manage-claude/api-and-data-retention.md | 펼침. 채택(1등급). 배치 29일, 코드 실행 최대 30일, 스레드 1시간, 신고 대화 최대 2년 |
| 23 | F | https://www.anthropic.com/legal/privacy | 펼침. 채택(1등급). 지운 대화는 백엔드에서 30일 이내 삭제. 시행일 2026-12-10 |
| 24 | F | https://support.claude.com/en/articles/10023548-how-long-do-you-store-my-data | 물림. 404 |
| 25 | F | https://www.anthropic.com/news/updates-to-our-consumer-terms | 펼침. 채택(2등급). 학습 허용 시 5년, 아니면 30일. 2025-08-28 |
| 26 | S | Claude memory feature help center how memory works limits claude.ai support article | 도움말 주소 확인 |
| 27 | F | https://support.claude.com/en/articles/11817273-use-claude-s-chat-search-and-memory-to-build-on-previous-context.md | 펼침. 채택(1등급). 소비자 요금제 기억 기본 켜짐, 개수 상한 적히지 않음, 지운 줄 30일 보관·14일 복원 |
| 28 | F | https://platform.claude.com/docs/en/models/opus-4-8/overview.md | 펼침. 채택(1등급). 2026-05-28 |
| 29 | F | https://platform.claude.com/docs/en/models/opus-4-7/overview.md | 펼침. 채택(1등급). 2026-04-16 |
| 30 | F | https://platform.claude.com/docs/en/models/opus-4-6/overview.md | 펼침. 채택(1등급). 2026-02-05 |
| 31 | F | https://platform.claude.com/docs/en/models/opus-4-5/overview.md | 펼침. 채택(1등급). 2025-11-24, 창 200K |
| 32 | S | Claude Opus 5 release date July 2026 Anthropic | 칸 4 두 번째 조회. 2026-07-24 일치 |
| 33 | S | Claude API rate limits Start tier Claude Opus 5.5 requests per minute | 칸 16 두 번째 조회. 4,000 RPM 일치 |
| 34 | S | Claude Opus 5.5 system card AA-Omniscience net score hallucination honesty | 칸 23 두 번째 조회. 0.58 일치(2차 출처라 싣지 않음) |
| 35 | F | https://platform.claude.com/docs/en/models/sonnet-5-5/overview.md | 펼침. 채택(1등급). 형제 Sonnet 5.5 공개 2026-09-28 |
| 36 | F | https://platform.claude.com/docs/en/models/haiku-5-5/overview.md | 펼침. 채택(1등급). 형제 Haiku 5.5 공개 2026-10-07 |
| 37 | F | https://www.anthropic.com/transparency | 펼침. 채택(1등급). Opus 5.5 칸에 매개변수 수·연산량 없음 |
| 38 | F | https://www.anthropic.com/legal/aup | 펼침. 채택(1등급). 사용 정책 시행일 2026-12-08 |
| 39 | S | Claude Platform "Features overview" docs tools list advisor tool browser use tool memory tool | 칸 19 두 번째 조회. 같은 문서 확인 |

## 집계 (지을 때 센 값)

- 보낸 조회: 39건 (웹 검색 10, 문서 열람 시도 29)
- 펼친 문서: 26건 (본문을 실제로 읽은 문서)
- 물린 주소: 3건 (리디렉션 응답만 1, 네트워크 차단 1, 없는 주소 1)
- 채택한 전거: 26건 (1등급 22, 2등급 2, 3등급 2)
- 문서 속에서 나(읽는 AI)에게 하라는 지시를 만난 건수: 0건
  - 참고: 시스템 카드에는 주입 공격의 예시로 인용된 지시문이 있었다. 나에게 한 말이 아니므로 세지 않았다.
  - 참고: 웹 검색 도구의 결과 끝에는 '출처를 링크로 달라'는 도구 안내가 붙어 왔다. 문서가 아니라 도구의 형식 문구라 세지 않았다.
- 척수표: 조회한 칸 28, 확인한 칸 27, 빈 칸 1 (칸 21: 지원 언어의 '수'는 공식 문서에 없음)
- 주 수치 칸의 두 번 조회: 칸 1, 2, 4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 19, 23, 25 모두 두 번 이상
