const payment = { Completed: "Paid", Ongoing: "Pending", Cancelled: "Voided" };
const amount = (row) => Number(row[4].slice(1));
const paid = (rows) =>
  rows
    .filter((row) => row[5] === "Completed")
    .reduce((sum, row) => sum + amount(row), 0);
const money = (value) =>
  "$" + value.toLocaleString("en-US", { minimumFractionDigits: 2 });
if ($("#ledger")) {
  const transactions = document.body.dataset.page === "transactions";
  $("tbody").innerHTML = orderRows
    .map(
      ([id, name, , service, total, status], i) =>
        `<tr data-item>${transactions ? "<td>TX-" + (4508 - i) + "</td>" : ""}<td><a href="invoices.html#${id}">${id}</a></td><td>${name}</td><td>${service}</td><td>${total}</td><td><span class="badge badge-${["success", "warning", "danger"][statuses.indexOf(status)]}">${payment[status]}</span></td></tr>`,
    )
    .join("");
  if (!transactions) {
    function showInvoice() {
      const row = orderRows.find((r) => r[0] === location.hash.slice(1));
      $("#ledger").hidden = !!row;
      $("#invoice").hidden = !row;
      if (!row) return;
      const [id, name, photographer, service, total, status] = row;
      $("#receipt").innerHTML =
        `<div class="between"><h1>Invoice ${id}</h1><span class="badge">${payment[status]}</span></div><hr><div class="between"><div><p>Billed to</p><h2>${name}</h2></div><div><p>Issued by</p><h2>ENTD Studio</h2></div></div><div class="record"><div><strong>${service} session</strong><p>Photography by ${photographer}</p></div>${total}</div><div class="between"><strong>Invoice total</strong><strong>${total}</strong></div><div class="between"><h2>Balance due</h2><h2>${status === "Ongoing" ? total : "$0.00"}</h2></div><p>Sample invoice · For demonstration only</p>`;
    }
    $("#print").onclick = () => window.print();
    window.addEventListener("hashchange", showInvoice);
    showInvoice();
  }
} else {
  const group = (index, key) => orderRows.filter((row) => row[index] === key);
  const keys = (index) => [...new Set(orderRows.map((row) => row[index]))];
  const stats = [
    ["Collected", money(paid(orderRows))],
    [
      "Pending",
      money(group(5, "Ongoing").reduce((sum, row) => sum + amount(row), 0)),
    ],
    ["Completed", group(5, "Completed").length],
    ["Cancelled", group(5, "Cancelled").length],
  ];
  $("#totals").innerHTML = stats
    .map(
      ([label, value]) =>
        `<section class="card"><p>${label}</p><h2 class="amount">${value}</h2></section>`,
    )
    .join("");
  function draw() {
    const counts = $("#measure").selectedIndex === 1;
    const values = keys(3).map((k) =>
      counts ? group(3, k).length : paid(group(3, k)),
    );
    $("#caption").textContent = counts
      ? "All orders, including cancellations"
      : "Collected revenue from completed orders";
    $("#bars").innerHTML = keys(3)
      .map(
        (k, i) =>
          `<span style="--value:${(values[i] * 75) / Math.max(1, ...values)}%">${k} · ${counts ? values[i] : "$" + values[i]}</span>`,
      )
      .join("");
  }
  $("#measure").onchange = draw;
  draw();
  $("#mix").innerHTML = statuses
    .map(
      (s) =>
        `<div class="record"><div><div class="between"><strong>${s}</strong>${group(5, s).length} of ${orderRows.length}</div><progress class="progress" aria-label="${s}" value="${group(5, s).length}" max="${orderRows.length}"></progress></div></div>`,
    )
    .join("");
  $("#performance").innerHTML =
    '<table class="table"><thead><tr><th>Photographer</th><th>Sessions</th><th>Collected</th></tr></thead><tbody>' +
    keys(2)
      .map(
        (k) =>
          `<tr><td>${k}</td><td>${group(2, k).length}</td><td>${money(paid(group(2, k)))}</td></tr>`,
      )
      .join("") +
    "</tbody></table>";
}
