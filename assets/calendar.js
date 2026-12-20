let date = new Date();
const key = (d) => [d.getFullYear(), d.getMonth() + 1, d.getDate()].join("-");
let events = [
  { day: key(date), title: "Family portrait · Studio A", time: "10:00" },
  {
    day: key(new Date(date.getFullYear(), date.getMonth(), 15)),
    title: "Wedding consultation",
    time: "14:30",
  },
];
try {
  events = JSON.parse(localStorage.getItem("entd-sessions")) ?? events;
} catch {}
function commit() {
  try {
    localStorage.setItem("entd-sessions", JSON.stringify(events));
  } catch {
    ENTD.toast.warning("Changes last until reload");
  }
  draw();
}
function draw() {
  const year = date.getFullYear(),
    month = date.getMonth();
  $("#month").textContent = date.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
  $("#day").textContent = date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
  const grid = $(".calendar-grid");
  grid.innerHTML =
    "Su Mo Tu We Th Fr Sa"
      .split(" ")
      .map((d) => "<span>" + d + "</span>")
      .join("") + "<span></span>".repeat(new Date(year, month, 1).getDay());
  for (let i = 1; i <= new Date(year, month + 1, 0).getDate(); i++) {
    const button = document.createElement("button");
    const target = new Date(year, month, i);
    button.textContent = i;
    button.setAttribute("aria-pressed", i === date.getDate());
    if (events.some((e) => e.day === key(target))) button.className = "booked";
    button.onclick = () => {
      date = target;
      draw();
      $(".calendar-grid [aria-pressed=true]").focus();
    };
    grid.append(button);
  }
  const agenda = $("#agenda");
  agenda.replaceChildren();
  for (const event of events
    .filter((e) => e.day === key(date))
    .sort((a, b) => a.time.localeCompare(b.time))) {
    const row = document.createElement("div");
    row.className = "record";
    row.innerHTML = '<div></div><button class="btn btn-sm">Remove</button>';
    row.firstChild.textContent = event.time + " · " + event.title;
    row.lastChild.onclick = () => {
      events = events.filter((e) => e !== event);
      commit();
    };
    agenda.append(row);
  }
  if (!agenda.childElementCount) agenda.textContent = "No sessions scheduled.";
}
for (const [id, delta] of [
  ["#prev", -1],
  ["#next", 1],
])
  $(id).onclick = () => {
    date = new Date(date.getFullYear(), date.getMonth() + delta, 1);
    draw();
  };
$("#today-button").onclick = () => {
  date = new Date();
  draw();
};
$("form").onsubmit = (e) => {
  e.preventDefault();
  events.push({
    day: key(date),
    ...Object.fromEntries(new FormData(e.target)),
  });
  e.target.reset();
  commit();
};
draw();
