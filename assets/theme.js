(() => {
  const root = document.documentElement;
  const system = matchMedia("(prefers-color-scheme: dark)");
  const key = "entd-appearance-v1";
  const choices = {
    mode: ["Appearance", "Light", "Dark", "System"],
    accent: [
      "Accent color",
      "Indigo",
      "Blue",
      "Teal",
      "Forest",
      "Rose",
      "Amber",
    ],
    sidebar: ["Sidebar", "Classic", "Tinted", "Midnight"],
    density: ["Density", "Comfortable", "Compact"],
    corners: ["Corners", "Soft", "Square", "Round"],
  };
  const defaults = Object.fromEntries(
    Object.entries(choices).map(([key, options]) => [
      key,
      options[1].toLowerCase(),
    ]),
  );
  const state = { ...defaults };
  let saved = true;
  function restore() {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      for (const [name, options] of Object.entries(choices)) {
        if (
          options
            .slice(1)
            .some((label) => label.toLowerCase() === value?.[name])
        )
          state[name] = value[name];
      }
      if (!value && root.dataset.theme === "dark") state.mode = "dark";
    } catch {
      saved = false;
    }
    apply();
  }
  function apply() {
    for (const [name, value] of Object.entries(state))
      root.dataset[name] = value;
    root.dataset.theme =
      state.mode === "system"
        ? system.matches
          ? "dark"
          : "light"
        : state.mode;
    const select = document.querySelector("select[name=theme]");
    if (select) select.value = state.mode;
    for (const button of document.querySelectorAll("#theme-controls button")) {
      button.setAttribute(
        "aria-pressed",
        state[button.dataset.option] === button.value,
      );
    }
    const note = document.getElementById("theme-note");
    if (note && !saved)
      note.textContent =
        "Browser storage is unavailable. Changes apply to this page only.";
  }
  function change(values) {
    Object.assign(state, values);
    try {
      localStorage.setItem(key, JSON.stringify(state));
      localStorage.setItem(
        "entd-theme",
        state.mode === "dark" ? "dark" : "light",
      );
    } catch {
      saved = false;
    }
    apply();
  }
  restore();
  ENTD.appearance = {
    get mode() {
      return state.mode;
    },
    setMode(mode) {
      if (["light", "dark", "system"].includes(mode)) change({ mode });
    },
  };
  document.addEventListener("entd:theme", (event) =>
    ENTD.appearance.setMode(event.detail),
  );
  system.addEventListener("change", () => {
    if (state.mode === "system") apply();
  });
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) restore();
  });
  window.addEventListener("storage", (event) => {
    if (event.key === key) restore();
  });
  document.addEventListener("DOMContentLoaded", () => {
    const panel = document.getElementById("customizer");
    const container = document.getElementById("theme-controls");
    for (const [name, [title, ...options]] of Object.entries(choices)) {
      const group = document.createElement("fieldset");
      group.innerHTML = "<legend>" + title + "</legend><div></div>";
      for (const label of options) {
        const button = document.createElement("button");
        button.value = label.toLowerCase();
        button.dataset.option = name;
        button.textContent = label;
        if (name === "accent") {
          button.dataset.accent = button.value;
          button.title = label;
          button.setAttribute("aria-label", label);
        }
        button.onclick = () => change({ [name]: button.value });
        group.lastElementChild.append(button);
      }
      container.append(group);
    }
    apply();
    document
      .querySelectorAll(".open-theme")
      .forEach((btn) => (btn.onclick = () => panel.showModal()));
    panel
      .querySelectorAll("[data-close-theme]")
      .forEach((btn) => (btn.onclick = () => panel.close()));
    panel.onclick = (e) => {
      if (e.target === panel && e.clientX < panel.getBoundingClientRect().left)
        panel.close();
    };
    document.getElementById("reset-theme").onclick = () => change(defaults);
    if (document.querySelector(".standalone")) lucide.createIcons();
  });
})();
