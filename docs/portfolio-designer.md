# Portfolio builder: iteration map

## Working flows

- Select a real portfolio route or the private editor workspace in the canvas. In Workspace, switch among Profile and CV, Work and experience, Projects, Blog posts, and Contact details. Use the inspector for shared or view-specific dashboard headings, and for parts such as project search and individual contact fields. The private canvas needs a signed-in session and suppresses real action handlers. Project form and Blog post form show the real standalone forms with blank data, without loading or changing an in-progress draft.
- Drop a registered library item on an existing section to insert after it. Clicking the item provides a keyboard-accessible alternative.
- Add a Layout group, then drop reusable text, buttons or card lists into it. Set it to stack or two columns; columns stack on phones. Style each group independently by selecting it in the canvas. Use Duplicate group to copy the layout, children, and their individual styles in one step. Ungroup keeps the children on the page. Existing native sections stay at the page level.
- A Button is a navigation component, not a script runner. Configure the label, destination and visual variant; click it in the canvas to style all instances or just that button.
- Remove inserted items from the layout. Built-in sections can be hidden and restored without removing their configuration or changing the source records. The component inspector also supports viewport-specific visibility for public elements.
- Export page JSON downloads the layout, appearance overrides for loaded components, and relevant design topics. It excludes API records and credentials. A public page export can be imported back into the same page as an undoable draft edit. Import restores layout, block settings, and styles for text, buttons and groups unique to that page. Shared colors and styles, topics, and private workspace settings stay unchanged.
- Saved workspace appearance applies privately through the authenticated draft. Public publication excludes workspace styles. The visual designer itself stays fixed as a recovery path.

## References and design decisions

- [Shesha Form Builder Canvas](https://docs-shesha.azurewebsites.net/docs/0.46/front-end-basics/configured-views/form-builder-canvas/): registered toolbox items, explicit drop targets, and a real canvas.
- [NocoBase actions](https://nocode.docs.nocobase.com/interface-builder/actions/): model a button as a configured action separate from its appearance.
- [Wix Studio Inspector](https://support.wix.com/en/article/studio-editor-using-the-inspector-panel): distinguish shared, per-instance and responsive appearance settings.
- [WooCommerce Site Editor](https://woocommerce.com/document/woocommerce-store-editing/the-editor/): separate template layout, reusable parts, and site-wide styling.

Next coverage: deeper nesting and more insertion points, additional standalone editor forms and fields, semantic component metadata, typed content bindings, shared layout and theme controls, and opt-in restore for shared design settings. Don’t treat the editor as an arbitrary CSS/HTML/JavaScript execution environment.

Check on Windows with npm.cmd run check, node --test tests/*.test.js, npm.cmd run build, and node tests/portfolio-designer.browser.mjs --with-window-events. Browser fixtures use isolated data, not production Supabase.
