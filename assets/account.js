const page = document.body.dataset.page;
const storageKey = "entd-" + page;
let state = {};
try {
  state = JSON.parse(localStorage.getItem(storageKey)) || {};
} catch {}
function persist() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
    ENTD.toast.success("Changes saved");
  } catch {
    ENTD.toast.warning("Changes last until reload");
  }
}
if (page === "notifications") {
  const updates = [
    ["New booking", "Sofia Chen booked a portrait session."],
    ["Payment received", "Invoice INV-1282 was paid in full."],
    ["Schedule updated", "The wedding consultation moved to 14:30."],
  ];
  function draw() {
    const unread = updates.filter((_, i) => !state[i]).length;
    $("#unread").textContent = unread + " unread";
    $("#mark-all").disabled = !unread;
    $("#updates").innerHTML =
      updates
        .map(([title, desc], i) =>
          state[i] && $("#only").checked
            ? ""
            : `<div class="record ${state[i] ? "read" : ""}"><div><strong>${title}</strong><p>${desc}</p></div><button class="btn btn-sm" data-index="${i}">${state[i] ? "Mark unread" : "Mark read"}</button></div>`,
        )
        .join("") || "<p>You’re all caught up.</p>";
  }
  $("#updates").onclick = (e) => {
    const i = e.target.dataset.index;
    if (i !== undefined) {
      state[i] = !state[i];
      persist();
      draw();
    }
  };
  $("#only").onchange = draw;
  $("#mark-all").onclick = () => {
    updates.forEach((_, i) => (state[i] = true));
    persist();
    draw();
  };
  draw();
} else {
  const form = $("form");
  const fields = [...form.querySelectorAll("[name]")];
  function preview() {
    if (page !== "profile") return;
    const { fullName, job, about } = form.elements;
    $("#display").textContent = fullName.value;
    $("#role").textContent = job.value;
    $("#bio").textContent = about.value;
    $("#avatar").textContent = fullName.value
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((s) => s[0])
      .join("")
      .toUpperCase();
  }
  for (const field of fields)
    if (field.name in state)
      field[field.type === "checkbox" ? "checked" : "value"] =
        state[field.name];
  if (page === "settings") form.elements.theme.value = ENTD.appearance.mode;
  preview();
  form.onsubmit = (e) => {
    e.preventDefault();
    if (page === "forms") {
      ENTD.toast.success("Booking validated. No data sent.");
      return;
    }
    for (const field of fields)
      state[field.name] =
        field.type === "checkbox" ? field.checked : field.value;
    if (page === "settings") ENTD.appearance.setMode(state.theme);
    persist();
    preview();
  };
}
