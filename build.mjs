import {
  readFileSync,
  writeFileSync,
  copyFileSync,
  mkdirSync,
  watch,
  readdirSync,
} from "node:fs";
import H from "handlebars";
const read = (p) => readFileSync(p, "utf8").replace(/^\uFEFF/, "");
const assets = "dist/assets/";
mkdirSync(assets, { recursive: true });
for (const weight of [400, 500, 600, 700]) {
  const file = "inter-latin-" + weight + "-normal.woff2";
  copyFileSync("node_modules/@fontsource/inter/files/" + file, assets + file);
}
copyFileSync(
  "node_modules/lucide/dist/umd/lucide.min.js",
  assets + "lucide.js",
);
for (const pkg of ["lucide", "@fontsource/inter"])
  copyFileSync(
    "node_modules/" + pkg + "/LICENSE",
    assets + pkg.split("/").pop() + "-license.txt",
  );
function build() {
  copyFileSync("brand/mark.svg", assets + "mark.svg");
  for (const file of ["LICENSE", "THIRD_PARTY_NOTICES.md"])
    copyFileSync(file, "dist/" + file);

  for (const dir of ["core", "admin"])
    for (const f of readdirSync("src/" + dir))
      copyFileSync("src/" + dir + "/" + f, assets + f);
  for (const partial of ["customizer", "brand", "scene"])
    H.registerPartial(partial, read("src/partials/" + partial + ".html"));
  const layout = H.compile(read("src/partials/layout.html"));
  if (process.argv.includes("--starter")) {
    mkdirSync("release", { recursive: true });
    H.registerPartial("page", read("src/pages/blank.html"));
    writeFileSync(
      "release/starter.html",
      layout({
        starter: true,
        name: "blank",
        title: "Home",
        groups: [
          {
            section: "Workspace",
            links: [
              { id: "index", label: "Home", icon: "house", active: true },
            ],
          },
        ],
      }),
    );
  }
  const groups = [
    [
      "Overview",
      [
        ["index", "Dashboard", "layout-dashboard"],
        ["analytics", "Analytics", "chart-no-axes-combined"],
      ],
    ],
    [
      "Applications",
      [
        ["users", "Users", "users"],
        ["products", "Products", "package"],
        ["orders", "Orders", "shopping-bag"],
        ["invoices", "Invoices", "file-text"],
        ["transactions", "Transactions", "wallet"],
        ["calendar", "Calendar", "calendar-days"],
      ],
    ],
    [
      "Design system",
      [
        ["components", "Components", "blocks"],
        ["forms", "Forms", "list-checks"],
        ["tables", "Tables", "table"],
        ["charts", "Charts", "chart-pie"],
      ],
    ],
    [
      "Account",
      [
        ["profile", "Profile", "user-round"],
        ["settings", "Settings", "settings"],
        ["notifications", "Notifications", "bell"],
      ],
    ],
    [
      "Resources",
      [
        ["examples", "Page examples", "panels-top-left"],
        ["blank", "Blank page", "file"],
        ["docs", "Documentation", "book-open"],
      ],
    ],
  ];
  const standalone = [
    ["login", "Sign in"],
    ["register", "Sign up"],
    ["forgot-password", "Forgot password"],
    ["verify", "Verify code"],
    ["reset-password", "Reset password"],
    ["403", "Access denied"],
    ["404", "Page not found"],
    ["500", "Server error"],
  ];
  const links = groups.flatMap(([, pages]) => pages);
  for (const [name, title] of [...links, ...standalone]) {
    const simple = standalone.some(([id]) => id === name);
    const script = {
      users: "directory",
      products: "directory",
      calendar: "calendar",
      analytics: "finance",
      invoices: "finance",
      transactions: "finance",
      notifications: "account",
      settings: "account",
      profile: "account",
      forms: "account",
    }[name];
    H.registerPartial("page", read("src/pages/" + name + ".html"));
    writeFileSync(
      "dist/" + name + ".html",
      layout({
        name,
        title,
        simple,
        script,
        orders: [
          "analytics",
          "invoices",
          "transactions",

          "index",
          "orders",
        ].includes(name),
        dashboard: ["index", "orders"].includes(name),
        catalog: name === "components",
        groups: groups.map(([section, pages]) => ({
          section,
          links: pages.map(([id, label, icon]) => ({
            id,
            label,
            icon,
            active: id === name,
          })),
        })),
      }),
    );
  }
}

build();
if (process.argv.includes("--dev")) {
  const { createServer } = await import("vite");
  const server = await createServer({
    root: "dist",
    server: { fs: { strict: true } },
  });
  await server.listen();
  server.printUrls();
  let timer;
  watch("src", { recursive: true }, () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      try {
        build();
      } catch (error) {
        console.error(error);
      }
    }, 100);
  });
}
