<picture>
  <source media="(prefers-color-scheme: dark)" srcset="brand/entd-dark.svg">
  <img src="brand/entd.svg" width="176" alt="ENTD">
</picture>

# Simple Admin Dashboard Template

ENTD is a responsive admin template built with HTML, CSS and vanilla JavaScript. Start with a blank workspace, explore 26 demo pages, or copy one of 27 component examples into an existing project.

**[Live demo](https://muhakbarcom.github.io/entd/)** | **[Download the latest release](https://github.com/muhakbarcom/entd/releases/latest)** | [Component catalog](https://muhakbarcom.github.io/entd/components.html)

[Usage guide](docs/guide.md) · [Theme preview](docs/theme.png) · [Changelog](CHANGELOG.md) · [MIT license](LICENSE)

![ENTD dashboard showing studio bookings, monthly trends and recent orders](docs/dashboard.png)

## Choose your starting point

| Package | Includes | First step |
| --- | --- | --- |
| Starter | Shared layout, navigation, theme controls and Core | Extract and edit `index.html` |
| Full | All demo pages, example data and component catalog | Extract and open `index.html` |
| Source | Templates, styles, scripts, tests and build tools | Install dependencies and run the dev server |

Keep the assets folder beside the HTML files. Starter and Full work offline without Node.js or a backend. If your browser isolates storage across local files, serve the folder from one origin to share preferences across pages.

## Explore the demo

- Follow an invoice number from Orders to a printable invoice. Try the calendar, edit a sample user or export filtered orders as CSV.
- Open Components to filter examples, inspect markup and copy a snippet.
- Choose the sliders icon to change appearance, accent, sidebar, density and corner radius. Reset restores the default indigo theme.

**Demo only.** Authentication screens simulate navigation. They provide no access control or password recovery. Use fictional details. Some demo records persist in browser storage.

## Develop locally

Use Node.js 24 and npm. Run these commands from the project root.

```sh
npm ci
npm run dev
```

Run `npm run build` to generate `dist/`. Edit `src/pages/` and `src/partials/` for markup, register pages in `build.mjs`, and put theme overrides in `src/admin/custom.css`. Generated files are overwritten on build.

## Use Core independently

Copy `src/core/entd.css` and `src/core/entd.js` to your project's assets folder.

```html
<link rel="stylesheet" href="assets/entd.css">
<script defer src="assets/entd.js"></script>
<button class="btn btn-primary" data-entd-toggle="toast" data-entd-target="Saved">Save</button>
```

## Contribute

See [contributing](CONTRIBUTING.md) for checks and [release preparation](docs/release.md) for packaging. Artwork and color specifications are in the [brand guide](brand/README.md).

## License

Copyright © 2026 ENTD contributors. Released under the [MIT License](LICENSE). Inter and Lucide retain their [respective licenses](THIRD_PARTY_NOTICES.md).
