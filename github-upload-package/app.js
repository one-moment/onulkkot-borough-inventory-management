const inventory = [
  { item: "수입리시안셔스(샴페인/중국)", unit: "단", stock: 1, note: "", received: 21, shipped: 20, date: "2025. 10. 12" },
  { item: "수입리시안셔스(연보라/중국)", unit: "단", stock: 0, note: "", received: 7, shipped: 7 },
  { item: "수입리시안셔스(핑크/중국)", unit: "단", stock: 0, note: "상태 좋지 않음", received: 14, shipped: 14 },
  { item: "수입리시안셔스(화이트/중국)", unit: "단", stock: 2, note: "", received: 30, shipped: 28 },
  { item: "수입소국(노랑/중국)", unit: "단", stock: 5, note: "", received: 14, shipped: 9 },
  { item: "수입소국(핑크/중국)", unit: "단", stock: 6, note: "", received: 27, shipped: 21 },
  { item: "수입소국(화이트/중국)", unit: "단", stock: 10, note: "", received: 77, shipped: 67 },
  { item: "수입스타티스(핑크/중국)", unit: "단", stock: 0, note: "", received: 3, shipped: 3 },
  { item: "수입스타티스(화이트/중국)", unit: "단", stock: 0, note: "", received: 3, shipped: 3 },
  { item: "수입스프레이장미(핑크/중국)", unit: "단", stock: 3, note: "", received: 19, shipped: 16 },
  { item: "수입스프레이장미(핫핑크/중국)", unit: "단", stock: 5, note: "", received: 18, shipped: 13 },
  { item: "수입스프레이카네이션(화이트/중국)", unit: "단", stock: 3, note: "", received: 12, shipped: 9 },
  { item: "수입알스트로메리아(옐로우/중국)", unit: "단", stock: 4, note: "", received: 22, shipped: 18 },
  { item: "수입알스트로메리아(핑크/중국)", unit: "단", stock: 6, note: "", received: 32, shipped: 26 },
  { item: "수입알스트로메리아(화이트/중국)", unit: "단", stock: 4, note: "", received: 32, shipped: 28 },
  { item: "수입염색카네이션(블루/중국)", unit: "단", stock: 22, note: "", received: 34, shipped: 12 },
  { item: "수입장미(노랑/중국)", unit: "송이", stock: 30, note: "", received: 200, shipped: 170 },
  { item: "수입장미(레드/중국)", unit: "송이", stock: 50, note: "", received: 260, shipped: 210 },
  { item: "수입장미(오렌지/중국)", unit: "송이", stock: 60, note: "", received: 260, shipped: 200 },
  { item: "수입장미(핑크/중국)", unit: "송이", stock: 150, note: "", received: 470, shipped: 320 },
  { item: "수입장미(화이트/중국)", unit: "송이", stock: 180, note: "", received: 480, shipped: 300 },
  { item: "수입카네이션(레드/중국)", unit: "단", stock: 2, note: "", received: 10, shipped: 8 },
  { item: "수입카네이션(오렌지/중국)", unit: "단", stock: 8, note: "", received: 19, shipped: 11 },
  { item: "수입카네이션(핑크/중국)", unit: "단", stock: 23, note: "", received: 49, shipped: 26 },
  { item: "수입카네이션(화이트/중국)", unit: "단", stock: 2, note: "", received: 10, shipped: 8 },
  { item: "수입파블로(중국)", unit: "단", stock: 6, note: "", received: 18, shipped: 12 },
  { item: "염색카네이션(블루)", unit: "단", stock: 3, note: "", received: 5, shipped: 2 }
];

const $ = (selector) => document.querySelector(selector);
const ordersKey = "boroflower-test-orders";

const state = {
  itemOptions: [...inventory],
  orders: JSON.parse(localStorage.getItem(ordersKey) || "[]")
};

function classifyStock(row) {
  if (row.stock <= 0) return "soldout";
  if (row.note) return "caution";
  if (row.stock <= 3) return "low";
  return "available";
}

function statusText(row) {
  const type = classifyStock(row);
  if (type === "soldout") return "품절";
  if (type === "caution") return "주의";
  if (type === "low") return "소량";
  return "발주 가능";
}

function statusClass(row) {
  const type = classifyStock(row);
  if (type === "available") return "ok";
  if (type === "soldout") return "danger";
  return "warning";
}

function selectedItem() {
  return inventory.find((row) => row.item === $("#item").value) || inventory[0];
}

function renderItemOptions() {
  const keyword = $("#search").value.trim().toLowerCase();
  state.itemOptions = inventory.filter((row) => row.item.toLowerCase().includes(keyword));
  if (!state.itemOptions.length) {
    $("#item").innerHTML = "<option value=''>검색 결과 없음</option>";
    return;
  }
  $("#item").innerHTML = state.itemOptions
    .map((row) => `<option value="${row.item}">${row.item} (${row.stock}${row.unit})</option>`)
    .join("");
}

function renderPreview() {
  const row = selectedItem();
  if (!row) return;
  $("#itemPreview").innerHTML = `
    <div class="metric"><span>현재재고</span><strong>${row.stock}${row.unit}</strong></div>
    <div class="metric"><span>총입고</span><strong>${row.received}</strong></div>
    <div class="metric"><span>총출고</span><strong>${row.shipped}</strong></div>
    <div class="metric"><span>상태</span><strong>${statusText(row)}</strong></div>
  `;
  validateOrder();
}

function validateOrder() {
  const row = selectedItem();
  const qty = Number($("#qty").value);
  const box = $("#validationBox");
  const button = $("#submitButton");

  if (!row) {
    box.className = "validation-box danger";
    box.textContent = "품목을 선택해주세요.";
    button.disabled = true;
    return false;
  }

  if (!qty) {
    box.className = "validation-box";
    box.textContent = "수량을 입력하면 접수 가능 여부를 확인합니다.";
    button.disabled = true;
    return false;
  }

  if (qty > row.stock) {
    box.className = "validation-box danger";
    box.textContent = `발주불가: 현재 재고는 ${row.stock}${row.unit}입니다.`;
    button.disabled = true;
    return false;
  }

  if (row.note) {
    box.className = "validation-box danger";
    box.textContent = `발주불가: ${row.note}`;
    button.disabled = true;
    return false;
  }

  box.className = "validation-box ok";
  box.textContent = `접수 가능: 발주 후 예상 잔여 재고는 ${row.stock - qty}${row.unit}입니다.`;
  button.disabled = false;
  return true;
}

function renderStockList() {
  const keyword = $("#stockSearch").value.trim().toLowerCase();
  const filter = $("#stockFilter").value;
  const rows = inventory.filter((row) => {
    const matchesText = row.item.toLowerCase().includes(keyword);
    const matchesFilter = filter === "all" || classifyStock(row) === filter;
    return matchesText && matchesFilter;
  });

  $("#stockList").innerHTML = rows
    .map(
      (row) => `
        <article class="stock-card">
          <h3>${row.item}</h3>
          <div class="stock-meta"><span>재고</span><strong>${row.stock}${row.unit}</strong></div>
          <div class="stock-meta"><span>입고/출고</span><span>${row.received} / ${row.shipped}</span></div>
          <span class="badge ${statusClass(row)}">${statusText(row)}</span>
          ${row.note ? `<p>${row.note}</p>` : ""}
        </article>
      `
    )
    .join("");
}

function renderReceivedRows() {
  if (!state.orders.length) {
    $("#receivedRows").innerHTML = "<tr><td colspan='6'>아직 접수된 발주가 없습니다.</td></tr>";
    return;
  }
  $("#receivedRows").innerHTML = state.orders
    .map(
      (order) => `
        <tr>
          <td>${order.createdAt}</td>
          <td>${order.branch}</td>
          <td>${order.owner}</td>
          <td>${order.item}</td>
          <td>${order.qty}${order.unit}</td>
          <td>${order.status}</td>
        </tr>
      `
    )
    .join("");
}

function submitOrder(event) {
  event.preventDefault();
  if (!validateOrder()) return;

  const row = selectedItem();
  const order = {
    createdAt: new Date().toLocaleString("ko-KR"),
    branch: $("#branch").value,
    owner: $("#owner").value.trim(),
    item: row.item,
    unit: row.unit,
    qty: Number($("#qty").value),
    memo: $("#memo").value.trim(),
    status: "접수"
  };

  state.orders.unshift(order);
  localStorage.setItem(ordersKey, JSON.stringify(state.orders));
  renderReceivedRows();
  $("#orderForm").reset();
  setDefaultDate();
  renderItemOptions();
  renderPreview();
  showView("received");
}

function downloadCsv() {
  const header = ["접수시각", "지점", "담당자", "품목", "수량", "단위", "상태", "메모"];
  const rows = state.orders.map((order) => [
    order.createdAt,
    order.branch,
    order.owner,
    order.item,
    order.qty,
    order.unit,
    order.status,
    order.memo
  ]);
  const csv = [header, ...rows]
    .map((row) => row.map((cell) => `"${String(cell || "").replaceAll('"', '""')}"`).join(","))
    .join("\n");
  const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "boroflower-orders.csv";
  link.click();
  URL.revokeObjectURL(url);
}

function showView(name) {
  document.querySelectorAll(".tab").forEach((tab) => tab.classList.toggle("is-active", tab.dataset.view === name));
  document.querySelectorAll(".view").forEach((view) => view.classList.remove("is-active"));
  $(`#${name}View`).classList.add("is-active");
}

function setDefaultDate() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  $("#deliveryDate").value = tomorrow.toISOString().slice(0, 10);
}

function init() {
  $("#stockDate").textContent = "재고 기준: 원본 시트 스냅샷";
  $("#availableSummary").textContent = `발주 가능 ${inventory.filter((row) => row.stock > 0 && !row.note).length}개`;

  renderItemOptions();
  setDefaultDate();
  renderPreview();
  renderStockList();
  renderReceivedRows();

  $("#search").addEventListener("input", () => {
    renderItemOptions();
    renderPreview();
  });
  $("#item").addEventListener("change", renderPreview);
  $("#qty").addEventListener("input", validateOrder);
  $("#orderForm").addEventListener("submit", submitOrder);
  $("#stockSearch").addEventListener("input", renderStockList);
  $("#stockFilter").addEventListener("change", renderStockList);
  $("#downloadCsv").addEventListener("click", downloadCsv);
  document.querySelectorAll(".tab").forEach((tab) => tab.addEventListener("click", () => showView(tab.dataset.view)));
}

init();
