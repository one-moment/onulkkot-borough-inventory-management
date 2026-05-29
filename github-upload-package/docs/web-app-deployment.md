# Apps Script Web App 배포 절차

현재 Codex 세션의 Google Drive 연결은 새 Spreadsheet 생성 권한이 부족해서 자동 배포까지 실행하지 못했습니다. 아래 순서대로 하면 같은 소스 코드로 테스트 Web App URL을 만들 수 있습니다.

## 1. 테스트 스프레드시트 생성

Google Drive에서 새 Google 스프레드시트를 만들고 이름을 `보로플라워마켓 발주 테스트 DB`로 지정합니다.

## 2. Apps Script 프로젝트 생성

스프레드시트에서 `확장 프로그램 > Apps Script`를 엽니다.

## 3. 파일 추가

- `Code.gs`: 저장소의 `apps-script/Code.gs` 내용을 붙여넣습니다.
- `Index.html`: Apps Script에서 HTML 파일을 추가하고 저장소의 `apps-script/Index.html` 내용을 붙여넣습니다.
- `appsscript.json`: 프로젝트 설정에서 매니페스트 표시를 켠 뒤 저장소의 `apps-script/appsscript.json` 내용을 반영합니다.

## 4. SHEET_ID 변경

`Code.gs` 상단의 값을 테스트 스프레드시트 ID로 변경합니다.

```js
const SHEET_ID = "PUT_TEST_SPREADSHEET_ID_HERE";
```

스프레드시트 URL이 아래와 같다면,

```text
https://docs.google.com/spreadsheets/d/SPREADSHEET_ID/edit
```

`/d/`와 `/edit` 사이의 값이 `SHEET_ID`입니다.

## 5. 테스트 DB 초기화

Apps Script 편집기에서 함수 선택 드롭다운을 `setupTestDatabase`로 바꾸고 실행합니다.

처음 실행 시 Google 권한 승인이 필요합니다.

## 6. 웹앱 배포

1. `배포 > 새 배포`
2. 유형 선택: `웹 앱`
3. 설명: `테스트 발주폼`
4. 실행 사용자: `나`
5. 액세스 권한: 테스트 범위에 맞게 선택
6. `배포`

배포 후 표시되는 URL이 테스트용 Web App URL입니다.

## 7. 동작 확인

- 발주 입력 화면이 열리는지 확인합니다.
- 재고가 0인 품목을 신청하면 발주가 막히는지 확인합니다.
- 재고보다 큰 수량을 신청하면 발주가 막히는지 확인합니다.
- 정상 주문이 `발주접수` 탭에 쌓이는지 확인합니다.
- `지점별 발주서` 탭에 집계가 반영되는지 확인합니다.
