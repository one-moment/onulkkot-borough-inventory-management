const SHEET_ID = "PUT_TEST_SPREADSHEET_ID_HERE";

const SHEETS = {
  inventory: "재고현황",
  orders: "발주접수",
  orderSummary: "지점별 발주서",
  branches: "지점목록"
};

const ORDER_STATUS = {
  received: "접수",
  cancelled: "취소",
  completed: "처리완료"
};

function doGet() {
  return HtmlService.createHtmlOutputFromFile("Index")
    .setTitle("보로플라워마켓 발주")
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function setupTestDatabase() {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  setupInventorySheet_(ss);
  setupOrdersSheet_(ss);
  setupBranchesSheet_(ss);
  setupOrderSummarySheet_(ss);
  return {
    ok: true,
    spreadsheetUrl: ss.getUrl(),
    sheets: Object.values(SHEETS)
  };
}

function getInventory() {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  const inventorySheet = ss.getSheetByName(SHEETS.inventory);
  const orderSheet = ss.getSheetByName(SHEETS.orders);
  assertSheet_(inventorySheet, SHEETS.inventory);

  const inventoryRows = rowsAsObjects_(inventorySheet.getDataRange().getValues());
  const reservedByItem = getReservedQtyByItem_(orderSheet);

  return inventoryRows
    .filter((row) => row["품목명"])
    .map((row) => {
      const item = String(row["품목명"]);
      const baseStock = toNumber_(row["현재재고"]);
      const reservedQty = reservedByItem[item] || 0;
      const availableStock = Math.max(baseStock - reservedQty, 0);
      const note = String(row["특이사항"] || "");
      return {
        item,
        unit: String(row["단위"] || ""),
        baseStock,
        reservedQty,
        stock: availableStock,
        availableStock,
        note,
        received: toNumber_(row["총입고"]),
        shipped: toNumber_(row["총출고"]),
        status: getInventoryStatus_(availableStock, note)
      };
    });
}

function submitOrder(payload) {
  validatePayload_(payload);

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);

  try {
    const ss = SpreadsheetApp.openById(SHEET_ID);
    const orderSheet = ss.getSheetByName(SHEETS.orders);
    assertSheet_(orderSheet, SHEETS.orders);

    const inventory = getInventory();
    const found = inventory.find((row) => row.item === payload.item);
    if (!found) {
      throw new Error("등록되지 않은 품목입니다.");
    }

    const qty = toNumber_(payload.qty);
    if (!Number.isInteger(qty) || qty < 1) {
      throw new Error("수량을 1 이상 정수로 입력해주세요.");
    }

    if (found.note) {
      throw new Error("발주불가: " + found.note);
    }

    if (qty > found.availableStock) {
      throw new Error("발주불가: 현재 발주 가능 재고는 " + found.availableStock + found.unit + "입니다.");
    }

    const orderId = Utilities.getUuid();
    orderSheet.appendRow([
      new Date(),
      orderId,
      payload.branch,
      payload.owner,
      payload.item,
      found.unit,
      qty,
      found.baseStock,
      found.reservedQty,
      found.availableStock,
      ORDER_STATUS.received,
      payload.deliveryDate || "",
      payload.memo || ""
    ]);

    return {
      ok: true,
      orderId,
      message: "발주가 접수되었습니다.",
      remainingStock: found.availableStock - qty
    };
  } finally {
    lock.releaseLock();
  }
}

function getOrdersByBranch(branch) {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  const sheet = ss.getSheetByName(SHEETS.orders);
  assertSheet_(sheet, SHEETS.orders);

  const normalizedBranch = String(branch || "").trim();
  return rowsAsObjects_(sheet.getDataRange().getValues())
    .filter((row) => !normalizedBranch || row["지점"] === normalizedBranch)
    .map((row) => ({
      createdAt: row["접수시각"],
      orderId: row["주문ID"],
      branch: row["지점"],
      owner: row["담당자"],
      item: row["품목명"],
      unit: row["단위"],
      qty: toNumber_(row["신청수량"]),
      status: row["처리상태"],
      deliveryDate: row["배송희망일"],
      memo: row["요청사항"]
    }))
    .reverse();
}

function getBranches() {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  const sheet = ss.getSheetByName(SHEETS.branches);
  assertSheet_(sheet, SHEETS.branches);

  return rowsAsObjects_(sheet.getDataRange().getValues())
    .filter((row) => row["지점"])
    .map((row) => ({
      branch: row["지점"],
      active: row["사용여부"] !== "N",
      memo: row["메모"] || ""
    }))
    .filter((row) => row.active);
}

function setupInventorySheet_(ss) {
  const sheet = getOrCreateSheet_(ss, SHEETS.inventory);
  sheet.clear();
  sheet.getRange(1, 1, 1, 8).setValues([[
    "품목명",
    "단위",
    "현재재고",
    "특이사항",
    "총입고",
    "총출고",
    "재고기준일",
    "상태"
  ]]);
  sheet.getRange(2, 1, sampleInventory_().length, 8).setValues(sampleInventory_());
  sheet.setFrozenRows(1);
  sheet.autoResizeColumns(1, 8);
}

function setupOrdersSheet_(ss) {
  const sheet = getOrCreateSheet_(ss, SHEETS.orders);
  sheet.clear();
  sheet.getRange(1, 1, 1, 13).setValues([[
    "접수시각",
    "주문ID",
    "지점",
    "담당자",
    "품목명",
    "단위",
    "신청수량",
    "기준재고",
    "기접수수량",
    "접수전가용재고",
    "처리상태",
    "배송희망일",
    "요청사항"
  ]]);
  sheet.setFrozenRows(1);
  sheet.autoResizeColumns(1, 13);
}

function setupBranchesSheet_(ss) {
  const sheet = getOrCreateSheet_(ss, SHEETS.branches);
  sheet.clear();
  sheet.getRange(1, 1, 1, 3).setValues([["지점", "사용여부", "메모"]]);
  sheet.getRange(2, 1, 4, 3).setValues([
    ["1호", "Y", ""],
    ["2호", "Y", ""],
    ["3호", "Y", ""],
    ["4호", "Y", ""]
  ]);
  sheet.setFrozenRows(1);
  sheet.autoResizeColumns(1, 3);
}

function setupOrderSummarySheet_(ss) {
  const sheet = getOrCreateSheet_(ss, SHEETS.orderSummary);
  sheet.clear();
  sheet.getRange("A1").setValue("지점별 발주서");
  sheet.getRange("A3").setFormula(
    "=QUERY(발주접수!A:M,\"select C,E,F,sum(G) where K = '접수' group by C,E,F label sum(G) '확정수량'\",1)"
  );
  sheet.autoResizeColumns(1, 8);
}

function getReservedQtyByItem_(orderSheet) {
  if (!orderSheet || orderSheet.getLastRow() < 2) {
    return {};
  }

  const rows = rowsAsObjects_(orderSheet.getDataRange().getValues());
  return rows.reduce((acc, row) => {
    if (row["처리상태"] !== ORDER_STATUS.received) {
      return acc;
    }
    const item = String(row["품목명"] || "");
    acc[item] = (acc[item] || 0) + toNumber_(row["신청수량"]);
    return acc;
  }, {});
}

function rowsAsObjects_(values) {
  if (!values || values.length < 2) {
    return [];
  }
  const headers = values[0].map((header) => String(header || "").trim());
  return values.slice(1).map((row) => {
    return headers.reduce((obj, header, index) => {
      if (header) {
        obj[header] = row[index];
      }
      return obj;
    }, {});
  });
}

function validatePayload_(payload) {
  if (!payload) {
    throw new Error("발주 데이터가 없습니다.");
  }
  ["branch", "owner", "item", "qty"].forEach((field) => {
    if (!payload[field]) {
      throw new Error("필수값이 누락되었습니다: " + field);
    }
  });
}

function getInventoryStatus_(stock, note) {
  if (note) return "주의";
  if (stock <= 0) return "품절";
  if (stock <= 3) return "소량";
  return "발주가능";
}

function getOrCreateSheet_(ss, name) {
  return ss.getSheetByName(name) || ss.insertSheet(name);
}

function assertSheet_(sheet, name) {
  if (!sheet) {
    throw new Error("시트를 찾을 수 없습니다: " + name);
  }
}

function toNumber_(value) {
  const number = Number(value || 0);
  return Number.isFinite(number) ? number : 0;
}

function sampleInventory_() {
  const today = new Date();
  return [
    ["수입리시안셔스(샴페인/중국)", "단", 1, "", 21, 20, today, "발주가능"],
    ["수입리시안셔스(연보라/중국)", "단", 0, "", 7, 7, today, "품절"],
    ["수입리시안셔스(핑크/중국)", "단", 0, "상태 좋지 않음", 14, 14, today, "주의"],
    ["수입리시안셔스(화이트/중국)", "단", 2, "", 30, 28, today, "소량"],
    ["수입소국(노랑/중국)", "단", 5, "", 14, 9, today, "발주가능"],
    ["수입소국(핑크/중국)", "단", 6, "", 27, 21, today, "발주가능"],
    ["수입소국(화이트/중국)", "단", 10, "", 77, 67, today, "발주가능"],
    ["수입스프레이장미(핑크/중국)", "단", 3, "", 19, 16, today, "소량"],
    ["수입알스트로메리아(핑크/중국)", "단", 6, "", 32, 26, today, "발주가능"],
    ["수입염색카네이션(블루/중국)", "단", 22, "", 34, 12, today, "발주가능"],
    ["수입장미(레드/중국)", "송이", 50, "", 260, 210, today, "발주가능"],
    ["수입장미(핑크/중국)", "송이", 150, "", 470, 320, today, "발주가능"],
    ["수입장미(화이트/중국)", "송이", 180, "", 480, 300, today, "발주가능"],
    ["수입카네이션(오렌지/중국)", "단", 8, "", 19, 11, today, "발주가능"],
    ["수입카네이션(핑크/중국)", "단", 23, "", 49, 26, today, "발주가능"]
  ];
}
