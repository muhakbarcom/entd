const $ = (s) => document.querySelector(s);
const mobile = matchMedia("(max-width: 1023px)");
function toggleMenu(open) {
  document.body.classList.toggle("toggled", open);
  $("#menu").setAttribute("aria-expanded", String(mobile.matches === open));
}
toggleMenu(false);
mobile.addEventListener("change", () => toggleMenu(false));
$("#menu").onclick = () =>
  toggleMenu(!document.body.classList.contains("toggled"));
document.addEventListener("keydown", (e) => {
  if (
    e.key === "Escape" &&
    mobile.matches &&
    document.body.classList.contains("toggled")
  ) {
    toggleMenu(false);
    $("#menu").focus();
  }
});

$(".backdrop").onclick = () => toggleMenu(false);
document.addEventListener("click", (e) => {
  if (!e.target.closest(".workspace")) $(".workspace").open = false;
});
function connection() {
  $("#connection").textContent = navigator.onLine ? "Online" : "Offline";
  $("#connection").classList.toggle("offline", !navigator.onLine);
}
window.addEventListener("online", connection);
window.addEventListener("offline", connection);
connection();
lucide.createIcons();
const activeLink = document.querySelector('aside nav [aria-current="page"]');
if (activeLink) activeLink.scrollIntoView({ block: "nearest" });
try {
  const profile = JSON.parse(localStorage.getItem("entd-profile"));
  if (profile) {
    document.querySelector(".profile div").firstChild.textContent =
      profile.fullName;
    document.querySelector(".profile span").textContent = profile.job;
    document.querySelector(".profile b").textContent = profile.fullName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((s) => s[0])
      .join("")
      .toUpperCase();
  }
} catch {}
