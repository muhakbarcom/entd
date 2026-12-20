const page = document.body.dataset.page;
const users = page === "users";
const key = "entd-" + page + "-v1";
const names = users
  ? ["Alex Morgan", "Olivia Park", "Ethan Brooks", "Sofia Chen", "James Wilson"]
  : ["Studio portrait", "Wedding day", "Family outdoors", "Corporate event"];
let items = names.map((label, i) => ({
  id: String(i + 1),
  label,
  value: users
    ? label.toLowerCase().replace(" ", ".") + "@example.com"
    : [128, 940, 260, 375][i],
  category: (users
    ? ["Administrator", "Photographer", "Photographer", "Editor", "Editor"]
    : ["Studio", "Event", "Outdoor", "Event"])[i],
  status: i === names.length - 1 ? "Inactive" : "Active",
}));
try {
  items = JSON.parse(localStorage.getItem(key)) ?? items;
} catch {}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(items));
  } catch {
    ENTD.toast.warning("Local storage unavailable. Changes last until reload.");
  }
}
const search = $("#directory input"),
  statusFilter = $("#directory select"),
  editor = $("#editor");
function display(item) {
  return users ? item.value : "$" + Number(item.value).toFixed(2);
}
function initials(item) {
  return item.label
    .split(/\s+/)
    .slice(0, 2)
    .map((v) => v[0])
    .join("")
    .toUpperCase();
}
function render() {
  const records = $("#records");
  records.replaceChildren();
  for (const item of items) {
    if (statusFilter.selectedIndex && item.status !== statusFilter.value)
      continue;
    if (
      ![item.label, item.value, item.category]
        .join(" ")
        .toLowerCase()
        .includes(search.value.trim().toLowerCase())
    )
      continue;
    const row = document.createElement("div");
    row.className = "record";
    row.innerHTML =
      '<span class="avatar"></span><div><a></a><p></p></div><span class="badge"></span><a class="btn btn-sm">Edit</a>';
    const [link, edit] = row.querySelectorAll("a");
    link.href = "#view/" + item.id;
    edit.href = "#edit/" + item.id;
    edit.setAttribute("aria-label", "Edit " + item.label);
    link.textContent = item.label;
    row.querySelector(".avatar").textContent = initials(item);
    row.querySelector("p").textContent = item.category + " · " + display(item);
    const badge = row.querySelector(".badge");
    badge.textContent = item.status;
    if (item.status === "Active") badge.classList.add("badge-success");
    records.append(row);
  }
  if (!records.childElementCount) records.textContent = "No matching records.";
}
let current;
function route() {
  const [mode, id] = location.hash.slice(1).split("/");
  current = items.find((item) => item.id === id);
  const edit = mode === "new" || (current && mode === "edit");
  const view = current && mode === "view";
  $("#directory").hidden = !!(view || edit);
  $("#detail").hidden = !view;
  editor.hidden = !edit;
  if (view) {
    $("#name").textContent = current.label;
    $("#initials").textContent = initials(current);
    $("#summary").textContent = [
      display(current),
      current.category,
      current.status,
    ].join(" · ");
    $("#edit").href = "#edit/" + id;
  } else if (edit) {
    editor.reset();
    editor.querySelector("h1").textContent =
      (current ? "Edit " : "Create ") + (users ? "user" : "product");
    for (const input of editor.querySelectorAll("[name]"))
      if (current) input.value = current[input.name];
    editor.elements.label.focus();
  } else render();
  window.scrollTo(0, 0);
}
editor.onsubmit = (e) => {
  e.preventDefault();
  const item = Object.fromEntries(new FormData(editor));
  item.label = item.label.trim();
  item.id = current?.id || String(Date.now());
  if (current) Object.assign(current, item);
  else items.unshift(item);
  save();
  location.hash = "view/" + item.id;
};
$("#remove").onclose = (e) => {
  if (e.target.returnValue !== "delete" || !current) return;
  e.target.returnValue = "";
  items = items.filter((item) => item !== current);
  save();
  location.hash = "";
};
search.oninput = render;
statusFilter.onchange = render;
window.addEventListener("hashchange", route);
route();
