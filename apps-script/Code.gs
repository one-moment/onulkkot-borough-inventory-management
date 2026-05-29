const SHEET_ID = "PUT_TEST_SPREADSHEET_ID_HERE";
const INVENTORY_SHEET = "재고현황";
const ORDERS_SHEET = "발주접수";

function doGet() {
  return HtmlService.createHtmlOutputFromFile("Index")
    .setTitle("보로플라워마켓 발주")
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function getInventory() {
  const sheet = SpreadsheetApp.openById(SHEET_ID).getSheetByName(INVENTORY_SHEET);
  const values = sheet.getDataRange().getValues();
  values.shift();

  return values
    .filter((row) => row[0])
    .map((row) => ({
      item: row[0],
      unit: row[1],
      stock: Number(row[2] || 0),
      note: row[3] || "",
      received: Number(row[4] || 0),
      shipped: Number(row[5] || 0),
      status: row[6] || ""
    }));
}

function submitOrder(payload) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);

  try {
    const ss = SpreadsheetApp.openById(SHEET_ID);
    const orderSheet = ss.getSheetByName(ORDERS_SHEET);
    const inventory = getInventory();
    const found = inventory.find((row) => row.item === payload.item);

    if (!found) {
      throw new Error("등록되지 않은 품목입니다.");
    }

    const qty = Number(payload.qty || 0);
    if (!Number.isInteger(qty) || qty < 1) {
      throw new Error("수량을 1 이상 정수로 입력해주세요.");
    }

    if (found.note) {
      throw new Error("발주불가: " + found.note);
    }

    if (qty > found.stock) {
      throw new Error("발주불가: 현재 재고는 " + found.stock + found.unit + "입니다.");
    }

    orderSheet.appendRow([
      new Date(),
      payload.branch,
      payload.owner,
      payload.item,
      found.unit,
      qty,
      found.stock,
      "접수",
      payload.deliveryDate || "",
      payload.memo || "",
      "대기"
    ]);

    return {
      ok: true,
      message: "발주가 접수되었습니다.",
      remainingStock: found.stock - qty
    };
  } finally {
    lock.releaseLock();
  }
}
