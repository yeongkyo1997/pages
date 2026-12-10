# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 저장소 성격

정적 웹 페이지(GitHub Pages용) 모음이다. 각 페이지는 하나의 **주제**를 하나의 **모델**이 만든 결과물이며, 빌드 스크립트가 여러 소스 조각을 의존성 없는 단일 `index.html`로 합친다. 패키지 매니저·테스트 프레임워크·린터는 없다(Node.js 내장 모듈만 사용).

## 폴더 규칙: `<주제>/<모델>/`

생성하는 모든 파일은 반드시 `주제 > 모델` 2단 폴더 아래에 둔다. 저장소 루트에는 목차용 `index.html`과 `CLAUDE.md`만 둔다.

```
<topic-slug>/<model-id>/
  build.mjs          # 빌드 진입점 (해당 폴더의 index.html 생성)
  index.html         # 빌드 산출물 (커밋 대상: Pages가 그대로 서빙)
  src/               # 원본 조각
  research/          # 조사 기록 등 원자료
```

- 주제 폴더명은 영문 소문자 kebab-case 슬러그(예: `self-intro`). 같은 주제를 다른 모델이 만들면 같은 주제 폴더 아래에 모델 폴더를 추가한다.
- 모델 폴더명은 모델 ID 그대로(예: `claude-fable-5-2`, `claude-opus-5-5`). 작업 중인 모델 ID는 세션 정보로 확인한다.
- 기존 다른 모델의 폴더는 건드리지 않는다. 페이지끼리 파일을 공유하지 않는다(각 폴더가 독립적으로 빌드되어야 함).
- 새 페이지를 추가하거나 옮기면 루트 `index.html`의 목차 링크도 갱신한다.

## 빌드

각 페이지 폴더의 `build.mjs`는 `import.meta.url` 기준 상대 경로를 쓰므로 어느 디렉터리에서 실행해도 된다.

```
node self-intro/claude-fable-5-2/build.mjs
```

소스(`src/`, `research/`)를 고친 뒤에는 반드시 다시 빌드해 산출물 `index.html`도 함께 커밋한다. 산출물을 직접 손으로 고치지 않는다.

## `self-intro/claude-fable-5-2` 구조

"심야 다국어 방송 편성표" — 모델이 진공관 라디오 방송국이 되어 공개 문서로 확인한 자기 제원을 소개하는 스크롤 인터랙티브 페이지.

- `src/data.mjs`: 조사 값(확인증 카드 `CARDS`, 대장 `ITEMS`, 제원 `SLOTS`, 장면 목록 `SCENES` 등). 모든 값은 조사일 기준 정적 값이며 카드 번호(K01…)로 출처에 연결된다.
- `src/labels.mjs`: 장면별 라벨(`LABELS`)과 대체 텍스트(`ALT`). 라벨 종류(`n`)는 `build.mjs`의 `lb()`가 HTML로 바꾼다.
- `build.mjs`: 장면 섹션·표·자세히 보기 패널 HTML 생성 → **예산 점검**(원고/멘트/라벨 글자 수 한도 초과 시 `exitCode 2`) → 브라우저 스크립트를 순서대로 이어 붙여 `new Function`으로 문법 검사(실패 시 `exit 3`) → 데이터를 `const D=...`로 인라인해 단일 HTML 출력.
- 브라우저 스크립트는 하나의 IIFE 안에 다음 순서로 연결된다: `lib.js` → `engine.js`(스크롤·레이어·다이얼·동조, 전역 상태 `E`, 장면 등록 `def()`) → `scenes-a~d.js`(장면별 캔버스 그리기) → `trans.js` → `boot.js`(초기화, 런타임 카운트). 모듈 시스템이 없으므로 파일 간 공유는 같은 스코프의 최상위 선언으로 이뤄지며, 연결 순서가 중요하다.
- `research/listening-log.md`: 조회 전에 기록한 기억값. 원칙상 수정하지 않으며 빌드 시 페이지에 그대로 실린다.
- 판정 표찰 4종(`ok` 확인 / `mem` 기억 / `feel` 자기 평가 / `na` 확인 불가)이 모든 값에 붙는다. 새 값을 추가할 때도 판정과 카드 번호를 함께 단다.
- 디버깅용 핸들: 브라우저에서 `window.__radio`(`E`, `BY`, `jump` 등).
