$ErrorActionPreference = "Stop"

$baseDir = $PSScriptRoot
if ([string]::IsNullOrWhiteSpace($baseDir)) { $baseDir = (Get-Location).Path }
$outDir = Join-Path $baseDir "build_xlsx"
$xlsxPath = Join-Path $baseDir "boroflower_order_test.xlsx"
if (Test-Path $outDir) { Remove-Item -LiteralPath $outDir -Recurse -Force }
if (Test-Path $xlsxPath) { Remove-Item -LiteralPath $xlsxPath -Force }

New-Item -ItemType Directory -Path $outDir | Out-Null
New-Item -ItemType Directory -Path (Join-Path $outDir "_rels") | Out-Null
New-Item -ItemType Directory -Path (Join-Path $outDir "docProps") | Out-Null
New-Item -ItemType Directory -Path (Join-Path $outDir "xl") | Out-Null
New-Item -ItemType Directory -Path (Join-Path $outDir "xl\_rels") | Out-Null
New-Item -ItemType Directory -Path (Join-Path $outDir "xl\worksheets") | Out-Null

function XmlEscape([string]$s) {
  if ($null -eq $s) { return "" }
  return [System.Security.SecurityElement]::Escape($s)
}

function ColName([int]$n) {
  $name = ""
  while ($n -gt 0) {
    $n--
    $name = [char](65 + ($n % 26)) + $name
    $n = [math]::Floor($n / 26)
  }
  return $name
}

function CellXml([int]$row, [int]$col, $value) {
  $ref = "$(ColName $col)$row"
  if ($null -eq $value -or $value -eq "") { return "" }
  if ($value -is [hashtable] -and $value.ContainsKey("f")) {
    return "<c r=`"$ref`"><f>$(XmlEscape $value.f)</f></c>"
  }
  if ($value -is [int] -or $value -is [double] -or ($value -is [string] -and $value -match '^-?\d+(\.\d+)?$')) {
    return "<c r=`"$ref`"><v>$value</v></c>"
  }
  return "<c r=`"$ref`" t=`"inlineStr`"><is><t>$(XmlEscape ([string]$value))</t></is></c>"
}

function Write-Sheet([string]$name, [int]$id, [array]$rows) {
  $xmlRows = New-Object System.Collections.Generic.List[string]
  for ($r = 0; $r -lt $rows.Count; $r++) {
    $cells = New-Object System.Collections.Generic.List[string]
    for ($c = 0; $c -lt $rows[$r].Count; $c++) {
      $cell = CellXml ($r + 1) ($c + 1) $rows[$r][$c]
      if ($cell) { $cells.Add($cell) }
    }
    $xmlRows.Add("<row r=`"$($r + 1)`">$($cells -join '')</row>")
  }
  $sheet = @"
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheetViews><sheetView workbookViewId="0"/></sheetViews>
  <sheetFormatPr defaultRowHeight="18"/>
  <sheetData>
$($xmlRows -join "`n")
  </sheetData>
</worksheet>
"@
  Set-Content -LiteralPath (Join-Path $outDir "xl\worksheets\sheet$id.xml") -Value $sheet -Encoding UTF8
}

$inventory = @(
  @("품목명","단위","현재재고","특이사항","총입고","총출고","상태"),
  @("수입리시안셔스(샴페인/중국)","단",1,"",21,20,@{f='IF(C2<=0,"품절",IF(D2<>"","주의","발주가능"))'}),
  @("수입리시안셔스(연보라/중국)","단",0,"",7,7,@{f='IF(C3<=0,"품절",IF(D3<>"","주의","발주가능"))'}),
  @("수입리시안셔스(핑크/중국)","단",0,"상태 좋지 않음",14,14,@{f='IF(C4<=0,"품절",IF(D4<>"","주의","발주가능"))'}),
  @("수입리시안셔스(화이트/중국)","단",2,"",30,28,@{f='IF(C5<=0,"품절",IF(D5<>"","주의","발주가능"))'}),
  @("수입소국(노랑/중국)","단",5,"",14,9,@{f='IF(C6<=0,"품절",IF(D6<>"","주의","발주가능"))'}),
  @("수입소국(핑크/중국)","단",6,"",27,21,@{f='IF(C7<=0,"품절",IF(D7<>"","주의","발주가능"))'}),
  @("수입소국(화이트/중국)","단",10,"",77,67,@{f='IF(C8<=0,"품절",IF(D8<>"","주의","발주가능"))'}),
  @("수입스타티스(핑크/중국)","단",0,"",3,3,@{f='IF(C9<=0,"품절",IF(D9<>"","주의","발주가능"))'}),
  @("수입스타티스(화이트/중국)","단",0,"",3,3,@{f='IF(C10<=0,"품절",IF(D10<>"","주의","발주가능"))'}),
  @("수입스프레이장미(핑크/중국)","단",3,"",19,16,@{f='IF(C11<=0,"품절",IF(D11<>"","주의","발주가능"))'}),
  @("수입스프레이장미(핫핑크/중국)","단",5,"",18,13,@{f='IF(C12<=0,"품절",IF(D12<>"","주의","발주가능"))'}),
  @("수입스프레이카네이션(화이트/중국)","단",3,"",12,9,@{f='IF(C13<=0,"품절",IF(D13<>"","주의","발주가능"))'}),
  @("수입알스트로메리아(옐로우/중국)","단",4,"",22,18,@{f='IF(C14<=0,"품절",IF(D14<>"","주의","발주가능"))'}),
  @("수입알스트로메리아(핑크/중국)","단",6,"",32,26,@{f='IF(C15<=0,"품절",IF(D15<>"","주의","발주가능"))'}),
  @("수입알스트로메리아(화이트/중국)","단",4,"",32,28,@{f='IF(C16<=0,"품절",IF(D16<>"","주의","발주가능"))'}),
  @("수입염색카네이션(블루/중국)","단",22,"",34,12,@{f='IF(C17<=0,"품절",IF(D17<>"","주의","발주가능"))'}),
  @("수입장미(노랑/중국)","송이",30,"",200,170,@{f='IF(C18<=0,"품절",IF(D18<>"","주의","발주가능"))'}),
  @("수입장미(레드/중국)","송이",50,"",260,210,@{f='IF(C19<=0,"품절",IF(D19<>"","주의","발주가능"))'}),
  @("수입장미(오렌지/중국)","송이",60,"",260,200,@{f='IF(C20<=0,"품절",IF(D20<>"","주의","발주가능"))'}),
  @("수입장미(핑크/중국)","송이",150,"",470,320,@{f='IF(C21<=0,"품절",IF(D21<>"","주의","발주가능"))'}),
  @("수입장미(화이트/중국)","송이",180,"",480,300,@{f='IF(C22<=0,"품절",IF(D22<>"","주의","발주가능"))'}),
  @("수입카네이션(레드/중국)","단",2,"",10,8,@{f='IF(C23<=0,"품절",IF(D23<>"","주의","발주가능"))'}),
  @("수입카네이션(오렌지/중국)","단",8,"",19,11,@{f='IF(C24<=0,"품절",IF(D24<>"","주의","발주가능"))'}),
  @("수입카네이션(핑크/중국)","단",23,"",49,26,@{f='IF(C25<=0,"품절",IF(D25<>"","주의","발주가능"))'}),
  @("수입카네이션(화이트/중국)","단",2,"",10,8,@{f='IF(C26<=0,"품절",IF(D26<>"","주의","발주가능"))'}),
  @("수입파블로(중국)","단",6,"",18,12,@{f='IF(C27<=0,"품절",IF(D27<>"","주의","발주가능"))'}),
  @("염색카네이션(블루)","단",3,"",5,2,@{f='IF(C28<=0,"품절",IF(D28<>"","주의","발주가능"))'})
)

$start = @(
  @("보로플라워마켓 지점 발주 테스트 버전"),
  @("목적","지점 발주 담당자가 웹브라우저에서 재고를 확인하고 재고 범위 안에서만 발주하도록 하는 테스트 파일입니다."),
  @("원본 보호","원본 스프레드시트는 읽기 기준으로만 참고했습니다. 이 테스트 파일은 원본에 영향을 주지 않습니다."),
  @("구성","재고현황: 원본 재고 스냅샷 / 발주접수: 웹폼 접수 데이터 / 지점별 발주서: 접수된 주문 집계 / 코드 탭: Apps Script 웹앱 코드"),
  @("테스트 방법","발주접수 탭에 지점, 담당자, 품목, 신청수량을 입력하면 현재재고와 판정이 자동 계산됩니다."),
  @("웹앱 설치","AppsScript_Code와 WebApp_Index_HTML 탭의 코드를 Apps Script 프로젝트에 붙여넣고 웹앱으로 배포하면 브라우저 발주폼을 사용할 수 있습니다.")
)

$orders = @(
  @("접수시각","지점","담당자","품목명","단위","신청수량","현재재고","판정","메모","처리상태"),
  @("2026-05-29 09:00","1호","테스트","수입장미(레드/중국)",@{f='IFERROR(VLOOKUP(D2,재고현황!A:C,2,FALSE),"")'},10,@{f='IFERROR(VLOOKUP(D2,재고현황!A:C,3,FALSE),0)'},@{f='IF(F2="","",IF(F2<=G2,"접수","발주불가: 재고부족"))'},"샘플","대기"),
  @("2026-05-29 09:05","2호","테스트","수입리시안셔스(화이트/중국)",@{f='IFERROR(VLOOKUP(D3,재고현황!A:C,2,FALSE),"")'},5,@{f='IFERROR(VLOOKUP(D3,재고현황!A:C,3,FALSE),0)'},@{f='IF(F3="","",IF(F3<=G3,"접수","발주불가: 재고부족"))'},"재고초과 샘플","대기")
)
for ($i = 4; $i -le 200; $i++) {
  $orders += ,@("", "", "", "", @{f="IFERROR(VLOOKUP(D$i,재고현황!A:C,2,FALSE),`"`")"}, "", @{f="IFERROR(VLOOKUP(D$i,재고현황!A:C,3,FALSE),0)"}, @{f="IF(F$i=`"`",`"`",IF(F$i<=G$i,`"접수`",`"발주불가: 재고부족`"))"}, "", "대기")
}

$summary = @(
  @("지점별 발주서"),
  @("아래 QUERY 수식은 Google Sheets 변환 후 접수 상태 주문만 지점/품목별로 집계합니다."),
  @(@{f='QUERY(발주접수!B:J,"select B,D,E,sum(F) where H = ''접수'' group by B,D,E label sum(F) ''확정수량''",1)'})
)

$code = @(
  @("Code.gs"),
  @("const SHEET_ID = SpreadsheetApp.getActive().getId();"),
  @("function doGet() { return HtmlService.createHtmlOutputFromFile('Index').setTitle('보로플라워마켓 발주폼'); }"),
  @("function getInventory() {"),
  @("  const ss = SpreadsheetApp.openById(SHEET_ID);"),
  @("  const values = ss.getSheetByName('재고현황').getDataRange().getValues();"),
  @("  const header = values.shift();"),
  @("  return values.filter(r => r[0]).map(r => ({ item:r[0], unit:r[1], stock:Number(r[2] || 0), note:r[3] || '', status:r[6] || '' }));"),
  @("}"),
  @("function submitOrder(payload) {"),
  @("  const ss = SpreadsheetApp.openById(SHEET_ID);"),
  @("  const inventory = getInventory();"),
  @("  const found = inventory.find(x => x.item === payload.item);"),
  @("  if (!found) throw new Error('등록되지 않은 품목입니다.');"),
  @("  const qty = Number(payload.qty || 0);"),
  @("  if (!qty || qty < 1) throw new Error('수량을 1 이상 입력해주세요.');"),
  @("  if (qty > found.stock) throw new Error('재고 부족: 현재 재고 ' + found.stock + found.unit);"),
  @("  ss.getSheetByName('발주접수').appendRow([new Date(), payload.branch, payload.owner, payload.item, found.unit, qty, found.stock, '접수', payload.memo || '', '대기']);"),
  @("  return { ok:true, message:'발주가 접수되었습니다.' };"),
  @("}")
)

$html = @(
  @("Index.html"),
  @("<!doctype html><html><head><base target='_top'><meta name='viewport' content='width=device-width,initial-scale=1'><style>body{font-family:Arial,sans-serif;margin:24px;background:#f6f7f9;color:#1f2937}.tabs{display:flex;gap:8px;margin-bottom:16px}button{border:0;border-radius:6px;padding:10px 14px;background:#2563eb;color:white;cursor:pointer}button.secondary{background:#374151}select,input,textarea{width:100%;box-sizing:border-box;padding:10px;border:1px solid #d1d5db;border-radius:6px;margin:6px 0 12px;background:white}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px}.item{background:white;border:1px solid #e5e7eb;border-radius:6px;padding:12px}.bad{color:#b91c1c}.ok{color:#047857}</style></head><body>"),
  @("<div class='tabs'><button onclick='showForm()'>발주 입력</button><button class='secondary' onclick='showStock()'>재고현황</button></div><main id='app'></main>"),
  @("<script>let inventory=[];google.script.run.withSuccessHandler(function(v){inventory=v;showForm();}).getInventory();function showForm(){app.innerHTML='<label>지점</label><select id=''branch''><option>1호</option><option>2호</option><option>3호</option></select><label>담당자</label><input id=''owner''><label>품목</label><select id=''item''>'+inventory.map(function(x){return '<option>'+x.item+'</option>';}).join('')+'</select><label>수량</label><input id=''qty'' type=''number'' min=''1''><label>메모</label><textarea id=''memo''></textarea><button onclick=''submitOrder()''>발주 접수</button><p id=''msg''></p>';}function showStock(){app.innerHTML='<div class=''grid''>'+inventory.map(function(x){return '<div class=''item''><b>'+x.item+'</b><p>'+x.stock+x.unit+' <span class='+(x.stock>0?'ok':'bad')+'>'+x.status+'</span></p><small>'+(x.note||'')+'</small></div>';}).join('')+'</div>';}function submitOrder(){const p={branch:branch.value,owner:owner.value,item:item.value,qty:qty.value,memo:memo.value};google.script.run.withSuccessHandler(function(r){msg.textContent=r.message;}).withFailureHandler(function(e){msg.textContent=e.message;}).submitOrder(p);}</script></body></html>")
)

Write-Sheet "시작하기" 1 $start
Write-Sheet "재고현황" 2 $inventory
Write-Sheet "발주접수" 3 $orders
Write-Sheet "지점별 발주서" 4 $summary
Write-Sheet "AppsScript_Code" 5 $code
Write-Sheet "WebApp_Index_HTML" 6 $html

$contentTypes = @"
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
  <Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>
  <Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/worksheets/sheet3.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/worksheets/sheet4.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/worksheets/sheet5.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/worksheets/sheet6.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
</Types>
"@
Set-Content -LiteralPath (Join-Path $outDir "[Content_Types].xml") -Value $contentTypes -Encoding UTF8

$rootRels = @"
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/>
</Relationships>
"@
Set-Content -LiteralPath (Join-Path $outDir "_rels\.rels") -Value $rootRels -Encoding UTF8

$workbook = @"
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    <sheet name="시작하기" sheetId="1" r:id="rId1"/>
    <sheet name="재고현황" sheetId="2" r:id="rId2"/>
    <sheet name="발주접수" sheetId="3" r:id="rId3"/>
    <sheet name="지점별 발주서" sheetId="4" r:id="rId4"/>
    <sheet name="AppsScript_Code" sheetId="5" r:id="rId5"/>
    <sheet name="WebApp_Index_HTML" sheetId="6" r:id="rId6"/>
  </sheets>
</workbook>
"@
Set-Content -LiteralPath (Join-Path $outDir "xl\workbook.xml") -Value $workbook -Encoding UTF8

$workbookRels = @"
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet3.xml"/>
  <Relationship Id="rId4" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet4.xml"/>
  <Relationship Id="rId5" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet5.xml"/>
  <Relationship Id="rId6" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet6.xml"/>
  <Relationship Id="rId7" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>
"@
Set-Content -LiteralPath (Join-Path $outDir "xl\_rels\workbook.xml.rels") -Value $workbookRels -Encoding UTF8

$styles = @"
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <fonts count="1"><font><sz val="11"/><name val="Arial"/></font></fonts>
  <fills count="1"><fill><patternFill patternType="none"/></fill></fills>
  <borders count="1"><border/></borders>
  <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
  <cellXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/></cellXfs>
  <cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
</styleSheet>
"@
Set-Content -LiteralPath (Join-Path $outDir "xl\styles.xml") -Value $styles -Encoding UTF8

$core = @"
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:dcmitype="http://purl.org/dc/dcmitype/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <dc:title>보로플라워마켓 발주 테스트 버전</dc:title>
  <dc:creator>Codex</dc:creator>
  <dcterms:created xsi:type="dcterms:W3CDTF">2026-05-29T00:00:00Z</dcterms:created>
</cp:coreProperties>
"@
Set-Content -LiteralPath (Join-Path $outDir "docProps\core.xml") -Value $core -Encoding UTF8

$app = @"
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties" xmlns:vt="http://schemas.openxmlformats.org/officeDocument/2006/docPropsVTypes">
  <Application>Codex</Application>
</Properties>
"@
Set-Content -LiteralPath (Join-Path $outDir "docProps\app.xml") -Value $app -Encoding UTF8

Add-Type -AssemblyName System.IO.Compression.FileSystem
[System.IO.Compression.ZipFile]::CreateFromDirectory($outDir, $xlsxPath)
Write-Host $xlsxPath
