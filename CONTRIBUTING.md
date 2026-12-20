# Contributing to ENTD

Use Node.js 24, npm and Google Chrome. Run `npm ci`, then `npm run dev`. Make changes in src, not dist.

1. Keep the built HTML usable with relative paths and local assets.
2. Check light and dark modes, keyboard navigation and a narrow viewport.
3. Add a Playwright test for changed behavior and run `npm run check`, `npm test` and `npm audit`.
4. Describe the change, testing and any limitations. Attach screenshots for UI changes using fictional data.

For bug reports, include the page, browser, viewport and steps to reproduce. Do not share credentials or private records. Please report sensitive issues privately to the maintainers.

An optional GitHub Actions workflow is included in [docs/ci.yml](docs/ci.yml). To enable it in your own repository, copy it to `.github/workflows/ci.yml`.
