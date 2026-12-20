# Preparing an ENTD release

1. Confirm the version in package.json and package-lock.json matches the changelog. Review the staged diff and rights to all contributed artwork.
2. Use Node.js 24, npm, Chrome and Python 3.10+. Run `npm ci`, `npm run check`, `npm test` and `npm audit`.
3. Run `node scripts/preview.mjs` after building if visuals changed. Review docs/dashboard.png, docs/theme.png and brand/social.png.
4. Run `npm run package`. Verify the three ZIP files against release/SHA256SUMS.txt. Extract Starter and Full in separate directories and open index.html offline. Build Source in a fresh directory.
5. For an approved publication, use the repository name entd and description “Simple Admin Dashboard Template built with HTML, CSS and vanilla JavaScript.” Suggested topics include admin-dashboard, dashboard-template, html, css and vanilla-js.
6. Set brand/social.png as the social preview. Tag the verified commit with the version prefixed by v. Attach the three ZIP files and SHA256SUMS.txt to the release. Use the changelog entry as release notes. Check the public downloads before announcing.

If an archive fails verification, withdraw the affected release and publish a corrected patch with new checksums. Do not reuse a public tag.
