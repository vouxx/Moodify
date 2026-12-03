# Streaming Site Project

Next.js 16 + Tailwind CSS + TypeScript 기반 스트리밍 사이트.

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Styling**: Tailwind CSS
- **Auth**: NextAuth v4
- **DB**: Supabase (PostgreSQL) — `moodify` 스키마, `postgres` 드라이버, `DATABASE_URL`
- **Language**: TypeScript

## 문서화 우선 (docs/ 폴더)

모든 작업은 `docs/` 폴더의 문서를 업데이트하면서 진행합니다.

| 파일 | 용도 | 업데이트 시점 |
| ---- | ---- | ------------ |
| `docs/README.md` | 프로젝트 개요 (Background, Goal, How it works) | 프로젝트 방향 변경 시 |
| `docs/spec.md` | 요구사항 및 상세 스펙 (FR/CON/SC 번호 체계) | 요구사항 변경 시 |
| `docs/plan.md` | 기술 구현 계획 (Architecture, Implementation Steps) | 새 기능/변경 계획 시 |
| `docs/tasks.md` | 작업 계획 및 추적 (Phase별 체크리스트) | 작업 시작/완료 시 |
| `docs/findings.md` | 기술적 발견사항 및 결정 (Technical Decisions, Issues) | 결정/발견/에러 발생 시 |
| `docs/progress.md` | 세션별 작업 내역 (Test Results, Error Log, Reboot Check) | 각 Phase 완료 시 |

## 작업 순서

1. **시작 전**: `docs/tasks.md`에서 현재 Phase 확인
2. **작업 중**: 결정/에러/발견 사항을 `docs/findings.md`에 기록
3. **완료 후**: `docs/tasks.md` 체크리스트 업데이트 + `docs/progress.md`에 작업 내역/파일 목록 기록
4. **Phase 변경 시**: `docs/tasks.md`의 Current Phase 업데이트

## 커밋 전 필수 규칙 (절대 생략 금지)

**git commit 전에 반드시 docs/ 업데이트를 먼저 완료해야 한다.**

- `docs/tasks.md` — 해당 작업 체크리스트 추가/완료 처리 + Current Phase 업데이트
- `docs/progress.md` — 작업 내역 + 수정 파일 목록 기록 + 5-Question Reboot Check 업데이트
- docs 파일을 코드 변경과 **같은 커밋에 포함**시킨다
- docs 업데이트 없이 커밋하지 않는다 (아무리 작은 변경이라도)

## 5-Question Reboot Check

컨텍스트 초기화 시 `docs/progress.md` 하단의 표를 확인:

1. 현재 어느 단계인가?
2. 다음에 할 일은?
3. 목표는?
4. 지금까지 배운 것?
5. 완료한 작업은?

Phase 상태: ⏸️ 대기 → 🔄 진행 중 → ✅ 완료

## 버전 관리

- 앱 버전은 `src/lib/version.ts`의 `APP_VERSION` 상수에 저장
- `npm run ship` 실행 시 `standard-version`이 `.versionrc`의 `bumpFiles` 설정을 통해 자동으로 버전 업데이트:
  - `package.json` / `package-lock.json` (json)
  - `src/lib/version.ts` (plain-text, `scripts/version-updater.js`)
- `layout.tsx` footer에서 `APP_VERSION`을 import하여 `© 2026 zei. All rights reserved. · v{APP_VERSION}` 형태로 표시
- **절대 수동으로 `version.ts`를 수정하지 않는다** — `npm run ship`이 자동 처리

## 네이밍 규칙

| 대상 | 규칙 | 예시 |
|------|------|------|
| 컴포넌트 파일 | PascalCase | `Sidebar.tsx` |
| 타입 파일 | camelCase | `customer.ts` |
| 커스텀 훅 | use + camelCase | `useCustomers.ts` |
| 타입/인터페이스 | PascalCase | `Customer` |
| 상수 | UPPER_SNAKE_CASE | `MAX_PAGE_SIZE` |
