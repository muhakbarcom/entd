if (document.querySelector(".catalog")) {
  const find = (s) => document.querySelector(s);
  const cards = [...document.querySelectorAll(".example")];
  const filters = [...document.querySelectorAll(".catalog-filter button")];
  const search = find("#find-component");
  let group = "All";
  function filter() {
    let count = 0;
    for (const card of cards) {
      card.hidden =
        (group !== "All" && group !== card.dataset.group) ||
        !card.dataset.key.includes(search.value.trim().toLowerCase());
      if (!card.hidden) count++;
    }
    find("#count").textContent = count + " of " + cards.length + " components";
    find("#no-results").hidden = !!count;
    filters.forEach((b) =>
      b.setAttribute("aria-pressed", b.textContent.trim() === group),
    );
  }
  for (const card of cards) {
    const name = card.querySelector("h2").textContent.trim();
    const markup = card
      .querySelector(".preview")
      .innerHTML.trim()
      .replace(/\n      /g, "\n");
    card.dataset.key = (
      name +
      " " +
      card.dataset.group +
      " " +
      card.querySelector("p").textContent +
      " " +
      markup
    ).toLowerCase();
    const source = document.createElement("div");
    source.className = "source";
    source.id = card.id + "-source";
    source.hidden = true;
    const pre = document.createElement("pre");
    pre.textContent = markup;
    const actions = document.createElement("div");
    actions.className = "cluster";
    function button(text, fn) {
      const b = document.createElement("button");
      b.className = "btn btn-sm";
      b.textContent = text;
      b.onclick = fn;
      actions.append(b);
      return b;
    }
    const show = button("Code", () => {
      source.hidden = !source.hidden;
      show.setAttribute("aria-expanded", !source.hidden);
    });
    show.setAttribute("aria-controls", source.id);
    show.setAttribute("aria-expanded", "false");
    show.setAttribute("aria-label", name + " code");
    button("Copy", async () => {
      try {
        await navigator.clipboard.writeText(markup);
        ENTD.toast.success("Copied " + name.toLowerCase());
      } catch {
        if (source.hidden) show.click();
        const range = document.createRange();
        range.selectNodeContents(pre);
        const selection = getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        ENTD.toast.info("Code selected. Press Ctrl+C or ⌘C to copy.");
      }
    }).setAttribute("aria-label", "Copy " + name);
    card.querySelector(".between").append(actions);
    source.append(pre);
    card.append(source);
  }
  filters.forEach(
    (b) =>
      (b.onclick = () => {
        group = b.textContent.trim();
        filter();
      }),
  );
  search.oninput = filter;
  find("#reset-filter").onclick = () => {
    group = "All";
    search.value = "";
    filter();
    search.focus();
  };
  filter();
}
