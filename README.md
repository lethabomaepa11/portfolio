# Lethabo Maepa — Software Engineering Portfolio

A recruiter-focused portfolio presenting enterprise software delivery, applied AI engineering, selected products, technical capabilities, and career evidence.

## Stack

- SvelteKit 2 and Svelte 5
- Tailwind CSS
- Supabase
- Netlify
- Brevo transactional email

## Local development

Create a `.env` file with the required public Supabase configuration and server-only email credential:

```env
PUBLIC_SUPABASE_URL="your-project-url"
PUBLIC_SUPABASE_ANON_KEY="your-anon-key"
BREVO_API_KEY="your-server-only-key"
```

Then run:

```bash
npm install
npm run dev
```

The development server is available at `http://localhost:5173`.

## Validation

```bash
npm run build
npm audit --omit=dev
```

## Content and editor

Public portfolio data flows through `/api/portfolio`. The editor lives at `/editor`; write endpoints require the secure editor session. Career highlights, comment moderation, and editor credential hardening are defined in the Supabase migrations under `supabase/migrations`.

Sensitive credentials must remain in environment variables and must never be committed.

### Work and Experience

With migration `supabase/migrations/0010_managed_work_and_experience.sql` applied to the linked
Supabase project, open **Editor / Work** and switch between **Work** and **Experience**.
Use **Save draft** to write private changes and **Publish saved draft** to change what visitors see.
**Unpublish** removes the public snapshot without deleting the draft.

The migration copies the already reviewed work and experience copy as initial entries. It does
not overwrite existing entries or modify the resume. Both tables are private and the server
needs its existing `SUPABASE_SERVICE_ROLE_KEY` to access them. Do not add the key to GitHub.
Without the migration the public site uses the existing reviewed copy and the editor shows a
setup message. Apply the migration through the normal reviewed Supabase release process.

### Profile headline and About

Apply `supabase/migrations/0011_profile_copy.sql` to enable **Editor / Profile** copy editing.
The migration copies the legacy headline and About into a private draft, without publishing them
or changing the existing public copy or CV. **Publish saved draft** makes both fields public.
**Restore original public copy** switches back to the reviewed defaults and keeps the draft.

### Visual portfolio designer

Apply `supabase/migrations/20261207130000_portfolio_design.sql` to enable saving and publishing in **Editor / Design**. No changes appear publicly until **Publish saved design**. Restore keeps the draft while returning to the original public design.

Home and Profile use registered sections with shared navigation anchors. The designer also exposes native sections in About, Skills, Experience, Contact, How I work, Projects, Blog, and the project, work, and blog detail templates. Drag those sections or add reusable blocks between them. Keep editing the underlying data and article text in the relevant editor; the visual designer does not edit individual pixels or arbitrary templates. Currently exploring instances share the same topics.

To register a new reusable section, give it a stable key and declare its editable fields in `src/lib/portfolio-builder.js`. Add its plain-data validation and settings control if needed, then render the component in `ReusableSection.svelte`. Persist plain configuration only; the renderer is selected at build time, never by running user-supplied HTML or code.

### Live designer workspace

Open **Editor / Design** to use `/editor/design`. The middle frame loads an authenticated, read-only view of the actual public route at desktop, tablet or phone width. Click a real section to inspect it, reorder by its canvas grip or Layers, and preview the changes without publishing. Save and Publish remain separate.

The workspace consumes the backend with the generated Orval client. Edit `openapi/portfolio.json` to change the contract and run `npm run openapi:generate` to regenerate it. Plain-text sections may use manual text or an allowed public profile text field; project and work collections use their matching list renderer and never bind to arbitrary URLs, API paths or HTML.

Arrange registered layers on Home and place reusable layers before or after the existing content on supported routes. Layer appearance supports spacing and surfaces. The built-in detail templates still move as a whole: editing their individual fields, absolute positioning and pixel-level overrides are not implemented.

To run the isolated full-browser test, build first (`npm run build`), then run `node tests/portfolio-designer.browser.mjs`. It exercises actual local routes with a fake backend and cannot write to production. Set `DESIGNER_TEST_BROWSER` if Edge is installed elsewhere.

## GitHub release checklist

1. Review the homepage journey in its PR preview. Check the opening in a fresh tab, the closing at the bottom of Home, and the published Supabase resume link.
2. Review the designer separately at `/editor/design`. Check Home and Profile independently and try the phone canvas. Verify draft and publish against a non-production database only; do not use a production-linked preview for test edits.
3. Before enabling hosted writes, compare the target Supabase project's recorded migration history and actual schema against `supabase/migrations`. The Work and Experience editor needs `0010_managed_work_and_experience.sql`, Profile copy needs `0011_profile_copy.sql`, and designer persistence needs `20261207130000_portfolio_design.sql`. Do not replay the baseline on an existing database or mark a migration applied without checking its schema. A passing Netlify build does not establish that database migrations ran.
4. Apply only verified pending migrations through the reviewed GitHub-linked Supabase release path. If that path or the target project cannot be confirmed, stop before changing the database. The portfolio owner merges on GitHub; do not deploy directly from Netlify or the local checkout.

The designer edits registered sections, not arbitrary markup, individual article paragraphs, form internals, or individual graphics in the live timeline.
