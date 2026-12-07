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
