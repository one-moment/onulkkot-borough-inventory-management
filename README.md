# 보로플라워마켓 지점 발주 웹앱

보로플라워마켓 생화 재고를 지점 담당자가 웹브라우저에서 확인하고, 재고 범위 안에서만 발주할 수 있도록 만든 테스트용 웹앱입니다.

## 현재 기능

- 지점/담당자/품목/수량/배송 희망일 입력
- 재고보다 많은 수량 입력 시 발주 접수 차단
- 특이사항이 있는 품목 발주 차단
- 재고현황 탭에서 품목 검색 및 상태 필터
- 접수내역 탭에서 브라우저 로컬 저장 및 CSV 다운로드

## 폴더 구조

```text
.
├── index.html              # 정적 웹앱 진입점
├── styles.css              # 화면 스타일
├── app.js                  # 발주 입력/재고 필터/접수내역 로직
├── apps-script/
│   ├── Code.gs             # Google Sheets 연동 Apps Script 백엔드 초안
│   └── Index.html          # Apps Script 웹앱용 프론트 초안
├── docs/
│   └── deployment.md       # 배포 및 운영 전환 안내
├── sample-data/
│   └── boroflower_order_test.xlsx
└── scripts/
    ├── build_test_workbook.ps1
    └── serve_static.ps1
```

## 로컬에서 보기

`index.html`을 브라우저에서 열면 바로 확인할 수 있습니다.

PowerShell 정적 서버를 사용할 수 있는 환경에서는 다음 명령으로도 실행할 수 있습니다.

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\serve_static.ps1 -Root . -Port 5178
```

## 다음 단계

1. GitHub 새 리포지토리에 이 폴더 전체 업로드
2. GitHub Pages 또는 Apps Script 웹앱 중 테스트 배포 방식 선택
3. 테스트용 Google Sheet에 `재고현황`, `발주접수`, `지점별 발주서` 탭 생성
4. `apps-script/Code.gs`를 Apps Script 프로젝트에 붙여넣고 웹앱 배포
5. 실제 재고 차감/동시 발주 충돌 방지 로직 보강
