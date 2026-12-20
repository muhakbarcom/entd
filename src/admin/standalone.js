const form = document.querySelector("form");
if (form) {
  const confirm = form.querySelectorAll("[type=password]")[1];
  if (confirm)
    form.oninput = () =>
      confirm.setCustomValidity(
        confirm.value === form.querySelector("input").value
          ? ""
          : "Passwords must match",
      );
  form.onsubmit = (event) => {
    event.preventDefault();
    const recovery =
      document.body.dataset.page === "verify" &&
      new URLSearchParams(location.search).get("flow") === "reset";
    form.reset();
    location.href = recovery ? "reset-password.html" : form.dataset.next;
  };
}
