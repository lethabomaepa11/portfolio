# Portfolio database release from GitHub

Netlify builds the website; it does not execute these SQL migrations. The production dashboard showed history `0001` through `0004` and none of the editor tables. The early tables were created outside the migration history. Replaying the old baseline used to overwrite the storage bucket configuration and the moderation migration could approve comments again.

1. Review and merge the database PR on GitHub.
2. Under GitHub Settings → Environments, create `portfolio-production`. Restrict it to the protected `main` branch and require a reviewer if available. Set its secret `PORTFOLIO_SUPABASE_DB_URL` to the portfolio project's **direct or session pooler** Postgres URI; require SSL and use port 5432. Store it in the GitHub environment only, never in a commit or chat. GitHub-hosted runners without IPv6 should use the session pooler, not the transaction pooler.
3. In Actions → **Portfolio database release**, run **inspect** on `main`. It checks the target, the existing schema, and the exact known migration history before asking the Supabase CLI for a dry run. Check the pending versions and take a backup or export using your normal production process before applying.
4. After review, run **apply** with the confirmation shown in Actions. The workflow repeats inspection before applying. It then checks migration history, required editor tables, draft singleton rows, and access controls. If preflight disagrees, it stops; do not bypass it, repair the history, or replay the blog migration manually.
5. Review the public site and verify authorized editor access without publishing test edits to production. The release never updates the `info.resume` field or overwrites the existing files bucket.

The workflow accepts the observed legacy state and each ordered release prefix so a failed release can be diagnosed without blindly replaying history. An unreviewed migration file or manually created editor table stops this one-time release path. This does not configure ongoing automatic production migration deployments.
