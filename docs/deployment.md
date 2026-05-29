# 배포 안내

## 1. 테스트 기간 권장 구조

테스트 기간에는 Google Sheets를 DB처럼 사용해도 충분합니다.

```text
웹 발주폼
→ Google Apps Script
→ Google Sheets
```

브라우저 코드에서 Google API 키나 서비스 계정 키를 직접 쓰지 않고, Apps Script 또는 서버 API가 중간에서 재고 확인과 발주 접수를 처리해야 합니다.

## 2. GitHub Pages로 정적 화면 배포

현재 루트의 `index.html`, `styles.css`, `app.js`는 정적 웹앱입니다.

1. GitHub 리포지토리 생성
2. 이 폴더 내용을 업로드
3. GitHub 리포지토리의 `Settings > Pages`
4. Source를 `Deploy from a branch`로 설정
5. Branch를 `main`, folder를 `/root`로 선택

이 방식은 화면 테스트에는 좋지만, Google Sheets에 직접 쓰려면 별도 백엔드가 필요합니다.

## 3. Apps Script 웹앱 배포

가장 빠르게 실제 테스트를 시작하는 방식입니다.

1. 테스트용 Google Spreadsheet 생성
2. `확장 프로그램 > Apps Script` 열기
3. `apps-script/Code.gs` 내용을 `Code.gs`에 붙여넣기
4. `apps-script/Index.html` 파일을 Apps Script 프로젝트에 추가
5. `SHEET_ID` 값을 테스트 스프레드시트 ID로 변경
6. `배포 > 새 배포 > 웹 앱`
7. 실행 사용자: 본인
8. 액세스 권한: 조직 내부 또는 링크가 있는 사용자

## 4. 운영 전환 시 권장 구조

파일럿 이후 주문량이 늘어나면 다음 구조를 권장합니다.

```text
프론트엔드: Vercel, Netlify, GitHub Pages
백엔드 API: Cloud Run, Render, Railway
DB: PostgreSQL, Supabase, Firebase
관리용 리포트: Google Sheets 연동 또는 자동 내보내기
```

Google Sheets는 관리자가 보기 좋지만, 동시 주문과 재고 차감이 많아지면 전용 DB가 안정적입니다.
