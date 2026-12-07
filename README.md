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
