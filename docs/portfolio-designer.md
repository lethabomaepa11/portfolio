# Portfolio builder: iteration map

## Working flows

- Select a real portfolio route or the private editor workspace in the canvas. The private canvas needs a signed-in session and suppresses real action handlers.
- Drop a registered library item on an existing section to insert after it. Clicking the item provides a keyboard-accessible alternative.
- A Button is a navigation component, not a script runner. Configure the label, destination and visual variant; click it in the canvas to style all instances or just that button.
- Remove inserted items from the layout. Built-in sections can be hidden and restored without removing their configuration or changing the source records. The component inspector also supports viewport-specific visibility for public elements.
- Export page JSON downloads the layout, appearance overrides for loaded components, and relevant design topics. It excludes API records and credentials. This is an export format, not an import or whole-site backup.
- Saved workspace appearance applies privately through the authenticated draft. Public publication excludes workspace styles. The visual designer itself stays fixed as a recovery path.

## References and design decisions

- [Shesha Form Builder Canvas](https://docs-shesha.azurewebsites.net/docs/0.46/front-end-basics/configured-views/form-builder-canvas/): registered toolbox items, explicit drop targets, and a real canvas.
- [NocoBase actions](https://nocode.docs.nocobase.com/interface-builder/actions/): model a button as a configured action separate from its appearance.
- [Wix Studio Inspector](https://support.wix.com/en/article/studio-editor-using-the-inspector-panel): distinguish shared, per-instance and responsive appearance settings.
- [WooCommerce Site Editor](https://woocommerce.com/document/woocommerce-store-editing/the-editor/): separate template layout, reusable parts, and site-wide styling.

Next coverage: nested containers and insertion points, additional editor views and fields, semantic component metadata, typed content bindings, shared layout and theme controls, and validated JSON import. Don’t treat the editor as an arbitrary CSS/HTML/JavaScript execution environment.

Check on Windows with npm.cmd run check, node --test tests/*.test.js, npm.cmd run build, and node tests/portfolio-designer.browser.mjs --with-window-events. Browser fixtures use isolated data, not production Supabase.
