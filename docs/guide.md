# ENTD usage guide

## Component catalog

Open dist/components.html to browse 27 examples across Basics, Forms, Navigation, Feedback and Data display. Use Code to inspect an example or Copy to reuse the snippet. If clipboard access is blocked, ENTD selects the code for manual copying.

- Load entd.css and entd.js once. Components inherit the host font. The demo uses Inter.
- Change IDs and matching aria-controls, aria-labelledby, aria-describedby and data-entd-target references when repeating components. Give independent radio groups different names.
- Use ENTD.modal.open("#example") and ENTD.modal.close("#example") for native dialogs. ENTD.toast supports success, info, warning and danger methods.
- For local pagination, set data-entd-pages to the page size, mark each record with data-item and include a .pagination container. The data table adds search and sortable column headings. Call ENTD.init() after inserting a new list. Lists use a snapshot of rows at initialization.
- The example form uses native validation and data-entd-demo to prevent submission. Remove this attribute and configure your own submit handler to connect it to an application.
- The file input only selects local files. Sample buttons and dropdown actions do not persist data.

## Demo pages

The build generates 26 HTML pages. Open index.html for dashboard navigation or examples.html for authentication and error layouts. The sidebar menu scrolls independently.

- Users and Products use hash routes for detail, creation and editing. Try users.html#view/1 or products.html#new.
- Orders, Analytics, Invoices and Transactions share eight sample orders. Follow an invoice number to print its detail. Dashboard headline figures illustrate a separate, larger dataset.
- Calendar, directories, profile, preferences and read status use browser storage when available. Storage may be isolated per file on file URLs. Use npm run dev for a shared origin. Use fictional data only.
- Login, registration and recovery are navigation demos. Use code 123456. No account is created, no email is sent and no access control is enforced. Error layouts are static HTML examples.
- The Forms page validates locally. Charts includes standalone markup for four visualizations.


## Theme customizer

Use the sliders button in the header, the standalone page card or Settings → Customize theme. The preview updates immediately. Reset restores Light, Indigo, Classic, Comfortable and Soft without deleting demo records. Escape closes the panel without undoing changes.

The panel supports Light, Dark and System appearance, six accent presets, three sidebar treatments, two dashboard densities and three corner styles. System follows the device preference. The sun or moon shortcut switches to an explicit mode. Use ENTD.appearance.setMode("system") to follow the device again.

The admin layout loads assets/theme.js before rendering to restore preferences. It uses the entd-appearance-v1 browser storage key. Use a shared HTTP origin for consistent cross-page storage on browsers that isolate local files. Standalone Core remains independent of the customization panel.
