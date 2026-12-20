if ($("#graph")) {
  const today = new Date();
  const year = today.getFullYear();
  $("#today").textContent = today.toLocaleDateString("en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const metrics = [
    ["Total customers", "2,486", "+128 this month", "users", "", "success"],
    [
      "Total photographers",
      "186",
      "+12 this month",
      "camera",
      "info",
      "success",
    ],
    [
      "Active customers",
      "1,894",
      "76.2% of all customers",
      "user-check",
      "success",
      "",
    ],
    [
      "Active photographers",
      "152",
      "81.7% of all photographers",
      "aperture",
      "warning",
      "",
    ],
  ];
  $(".metrics").innerHTML = metrics
    .map(
      ([label, value, note, icon, tone, color]) =>
        `<section class="card stat-card"><div class="stat-label">${label}<span class="stat-icon ${tone}"><i data-lucide="${icon}"></i></span></div><strong>${value}</strong><small class="${color}">${note}</small></section>`,
    )
    .join("");
  lucide.createIcons({ root: $(".metrics") });
  for (let i = 0; i < 3; i++)
    $("#year").add(new Option("Year " + (year - i), year - i));
  const series = [
    [74, 126, 98, 162, 138, 186, 84, 132, 106, 165, 139, 188],
    [52, 84, 66, 108, 94, 133, 48, 96, 72, 118, 91, 136],
    [38, 66, 50, 83, 72, 106, 42, 63, 52, 86, 75, 99],
    [24, 48, 36, 62, 44, 72, 33, 50, 38, 65, 58, 76],
  ];
  const tabs = [...document.querySelectorAll(".segments button")];
  let range = today.getMonth() < 6 ? 0 : 1;
  const months = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
  function draw() {
    const selected = Number($("#year").value);
    const start = range === 1 ? 6 : 0;
    const end = range === 0 ? 6 : 12;
    tabs.forEach((t, i) => t.setAttribute("aria-pressed", i === range));
    $("#period").textContent =
      "Monthly orders, " +
      months[start] +
      "–" +
      months[end - 1] +
      " " +
      selected;
    $("#current").textContent = selected;
    $("#previous").textContent = selected - 1;
    const width = $("#graph").clientWidth;
    const step = (width - 62) / (end - start - 1);
    const x = (i) => 40 + i * step;
    const points = (offset) =>
      series[year - selected + offset]
        .slice(start, end)
        .map((v, i) => [x(i), 200 - v * 0.93, v]);
    const data = points(0),
      prev = points(1);
    const line = (pts) =>
      pts
        .map(([px, py], i) =>
          i
            ? "C" +
              (px - step * 0.42) +
              " " +
              pts[i - 1][1] +
              " " +
              (px - step * 0.58) +
              " " +
              py +
              " " +
              px +
              " " +
              py
            : "M" + px + " " + py,
        )
        .join(" ");
    $("#graph").innerHTML =
      `<svg width="${width}" height="230" role="img" aria-label="Monthly orders for ${selected} versus ${selected - 1}: ${data.map((p, i) => months[start + i] + " " + p[2] + " vs " + prev[i][2]).join(", ")}">
 ${[0, 50, 100, 150, 200].map((v) => `<path d="M40 ${200 - v * 0.93}H${width - 22}" stroke="var(--entd-border)" stroke-dasharray="4 4"/><text x="0" y="${204 - v * 0.93}">${v}</text>`).join("")}
 <path d="${line(data)}V200H40Z" fill="currentColor" opacity=".09"/>
 <path d="${line(prev)}" stroke="var(--entd-chart-muted)" stroke-width="2" fill="none"/>
 <path d="${line(data)}" stroke="currentColor" stroke-width="2.75" fill="none"/>
 ${data.map(([px, py, v], i) => `<text text-anchor="middle" x="${px}" y="224">${step < 35 && i % 2 ? "" : months[start + i]}</text><circle cx="${px}" cy="${py}" r="4.5" stroke="currentColor" stroke-width="2.5" fill="var(--entd-surface)"><title>${months[start + i]} · ${selected}: ${v} · ${selected - 1}: ${prev[i][2]}</title></circle>`).join("")}</svg>`;
  }
  tabs.forEach(
    (t, i) =>
      (t.onclick = () => {
        range = i;
        draw();
      }),
  );
  $("#year").onchange = draw;
  draw();
  new ResizeObserver(draw).observe($("#graph"));
}
if ($("#orders")) {
  const rows = orderRows,
    columns = orderColumns;
  let filter = "";
  const search = $("input[type=search]");
  const filtered = () =>
    rows.filter(
      (row) =>
        (!filter || row[5] === filter) &&
        row
          .join(" ")
          .toLowerCase()
          .includes(search?.value.toLowerCase() || ""),
    );
  function render() {
    const list = filtered().slice(0, search ? rows.length : 5);
    $("#orders").innerHTML = list.length
      ? `<table><thead><tr>${columns.map((c) => "<th>" + c + "</th>").join("")}</tr></thead><tbody>${list.map(([id, name, photographer, service, total, status]) => `<tr><td><a href="invoices.html#${id}">${id}</a></td><td>${name}</td><td>${photographer}</td><td>${service}</td><td>${total}</td><td><span class="badge badge-${["success", "info", "danger"][statuses.indexOf(status)]}">${status}</span></td></tr>`).join("")}</tbody></table>`
      : "<p>No matching orders.</p>";
    $("#export").disabled = !list.length;
    if (!search) {
      $("#clear").hidden = !filter;
      $("#clear").textContent = filter + " ×";
      document
        .querySelectorAll("#channels button")
        .forEach((button, i) =>
          button.setAttribute("aria-pressed", filter === statuses[i]),
        );
    }
  }
  if (search) search.oninput = render;
  else {
    $("#channels").innerHTML = statuses
      .map(
        (s, i) =>
          `<button class="between"><span class="legend">${s}</span><strong>${[68, 23, 9][i]}%</strong></button>`,
      )
      .join("");
    document.querySelectorAll("#channels button").forEach(
      (button, i) =>
        (button.onclick = () => {
          filter = filter === statuses[i] ? "" : statuses[i];
          render();
        }),
    );
    $("#clear").onclick = () => {
      filter = "";
      render();
    };
  }
  render();
  $("#export").onclick = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob(
        [[columns, ...filtered()].map((row) => row.join(",")).join("\r\n")],
        { type: "text/csv" },
      ),
    );
    a.download = "entd-orders.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
}
