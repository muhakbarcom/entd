(() => {
  const root = document.documentElement;
  let timer;
  const theme = {
    set(mode) {
      root.dataset.theme = mode;
      document.dispatchEvent(new CustomEvent("entd:theme", { detail: mode }));
      try {
        localStorage.setItem("entd-theme", mode);
      } catch {}
    },
  };
  try {
    root.dataset.theme = localStorage.getItem("entd-theme") || "light";
  } catch {}
  const modal = {
    open(selector) {
      document.querySelector(selector)?.showModal();
    },
    close(selector) {
      document.querySelector(selector)?.close();
    },
  };
  function notify(message, tone) {
    let el = document.querySelector(".entd-toast");
    if (!el) {
      el = document.createElement("div");
      el.className = "entd-toast";
      el.setAttribute("role", "status");
      document.body.append(el);
    }
    el.dataset.tone = tone;
    el.hidden = false;
    el.textContent = message;
    clearTimeout(timer);
    timer = setTimeout(() => (el.hidden = true), 3000);
  }
  const toast = Object.fromEntries(
    ["success", "info", "warning", "danger"].map((tone) => [
      tone,
      (message) => notify(message, tone),
    ]),
  );
  document.addEventListener("click", (event) => {
    const trigger = event.target.closest("[data-entd-toggle]");
    if (!trigger) return;
    const { entdToggle, entdTarget } = trigger.dataset;
    if (entdToggle === "modal") modal.open(entdTarget);
    if (entdToggle === "theme")
      theme.set(root.dataset.theme === "dark" ? "light" : "dark");
    if (entdToggle === "toast")
      notify(entdTarget, trigger.dataset.tone || "success");
  });

  function select(tab) {
    const group = tab.closest("[role=tablist]");
    for (const item of group.querySelectorAll("[role=tab]")) {
      const active = item === tab;
      item.setAttribute("aria-selected", active);
      item.tabIndex = active ? 0 : -1;
      document.getElementById(item.getAttribute("aria-controls")).hidden =
        !active;
    }
  }
  document.addEventListener("click", (event) => {
    const tab = event.target.closest(".tabs [role=tab]");
    if (tab) select(tab);
    const dismiss = event.target.closest("[data-entd-dismiss]");
    if (dismiss) dismiss.closest(".alert")?.remove();
    for (const menu of document.querySelectorAll(".dropdown[open]")) {
      if (
        !menu.contains(event.target) ||
        event.target.closest(".dropdown-list button,.dropdown-list a")
      )
        menu.open = false;
    }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      const menu = document.querySelector(".dropdown[open]");
      if (menu) {
        menu.open = false;
        menu.querySelector("summary").focus();
      }
      const tip = e.target.closest(".tip");
      if (tip) tip.classList.add("tip-hidden");
    }
    if (!e.target.matches(".tabs [role=tab]")) return;
    const tabs = [
      ...e.target.closest("[role=tablist]").querySelectorAll("[role=tab]"),
    ];
    const i = tabs.indexOf(e.target);
    const next = {
      ArrowRight: (i + 1) % tabs.length,
      ArrowLeft: (i + tabs.length - 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    select(tabs[next]);
    tabs[next].focus();
  });
  for (const type of ["focusin", "pointerover"])
    document.addEventListener(type, (e) =>
      e.target.closest(".tip")?.classList.remove("tip-hidden"),
    );
  function init(root = document) {
    for (const list of root.querySelectorAll("[data-entd-pages]")) {
      if (list.dataset.ready) continue;
      list.dataset.ready = "true";
      const rows = [...list.querySelectorAll("[data-item]")];
      const search = list.querySelector("[type=search]");
      const pager = list.querySelector(".pagination");
      const size = Math.max(1, Number(list.dataset.entdPages) || 5);
      let current = 1;
      function render() {
        const matches = rows.filter((el) =>
          el.textContent
            .toLowerCase()
            .includes(search?.value.trim().toLowerCase() || ""),
        );
        const pages = Math.ceil(matches.length / size);
        const visible = matches.slice((current - 1) * size, current * size);
        rows.forEach((el) => (el.hidden = !visible.includes(el)));
        const empty = list.querySelector(".empty");
        if (empty) empty.hidden = !!matches.length;
        pager.replaceChildren();
        function add(label, page, disabled) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "btn btn-sm";
          btn.textContent = label;
          btn.disabled = disabled;
          if (label === String(current))
            btn.setAttribute("aria-current", "page");
          btn.onclick = () => {
            current = page;
            render();
            pager.querySelector("[aria-current]")?.focus();
          };
          pager.append(btn);
        }
        if (pages > 1) {
          add("‹", current - 1, current === 1);
          pager.lastChild.setAttribute("aria-label", "Previous page");
          for (let p = 1; p <= pages; p++) add(String(p), p, false);
          add("›", current + 1, current === pages);
          pager.lastChild.setAttribute("aria-label", "Next page");
        }
      }
      search?.addEventListener("input", () => {
        current = 1;
        render();
      });
      for (const sort of list.querySelectorAll("th button")) {
        sort.onclick = () => {
          const th = sort.closest("th");
          const asc = th.getAttribute("aria-sort") !== "ascending";
          list
            .querySelectorAll("th")
            .forEach((el) => el.removeAttribute("aria-sort"));
          th.setAttribute("aria-sort", asc ? "ascending" : "descending");
          const value = (row) => row.cells[th.cellIndex].textContent.trim();
          rows.sort(
            (a, b) =>
              value(a).localeCompare(value(b), undefined, { numeric: true }) *
              (asc ? 1 : -1),
          );
          for (const row of rows) row.parentNode.append(row);
          current = 1;
          render();
        };
      }
      render();
    }
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", () => init());
  else init();
  window.ENTD = { theme, modal, toast, init };
})();
document.addEventListener("submit", (event) => {
  if (event.target.matches("form[data-entd-demo]")) {
    event.preventDefault();
    ENTD.toast.success("Email format is valid");
  }
});
