#!/usr/bin/env bash
set -euo pipefail

# This workflow addresses the verified legacy history only. A future migration
# needs its own reviewed allowlist and verification, not an implicit db push.
legacy=(0001 0002 0003 0004)
release=(0000 0005 0006 0007 0008 0009 0010 0011 20261207130000)
export LC_ALL=C
: "${DATABASE_URL:?Configure PORTFOLIO_SUPABASE_DB_URL in the portfolio-production GitHub environment}"
[[ "${OPERATION:-}" == inspect || "${OPERATION:-}" == apply ]] || exit 2
if [[ "$OPERATION" == apply && "${CONFIRMATION:-}" != 'APPLY PORTFOLIO MIGRATIONS' ]]; then
  echo 'Apply requires the explicit production confirmation.' >&2
  exit 2
fi

# Accept only the intended project, using the direct URL or its session pooler.
# Reject overrides and require a SSL connection independently of the URL.
node --input-type=module <<'JS'
const ref = 'hhzlebpsqquwvkfdilvn';
try {
  const url = new URL(process.env.DATABASE_URL);
  const direct = url.hostname === 'db.' + ref + '.supabase.co' && url.username === 'postgres';
  const pooler = /^aws-[0-9]+-[a-z0-9-]+\.pooler\.supabase\.com$/.test(url.hostname) &&
    url.username === 'postgres.' + ref;
  if (!['postgres:', 'postgresql:'].includes(url.protocol) || !url.password ||
      !(direct || pooler) || (url.port && url.port !== '5432') || url.pathname !== '/postgres' ||
      url.hash || [...url.searchParams].some(([key, value]) => key !== 'sslmode' || value !== 'require')) {
    throw new Error();
  }
} catch {
  console.error('Use the intended portfolio project’s direct or session-pooler URL, with SSL required.');
  process.exit(2);
}
JS

export PGSSLMODE=require
export PGCONNECT_TIMEOUT=15
psql_read() {
  PGOPTIONS='-c default_transaction_read_only=on -c statement_timeout=20000' \
    psql --no-psqlrc --no-password --set=ON_ERROR_STOP=1 --quiet --dbname="$DATABASE_URL" "$@"
}
scratch=$(mktemp -d)
trap 'rm -rf -- "$scratch"' EXIT
expected_files=$(printf '%s\n' "${legacy[@]}" "${release[@]}" | sort)
actual_files=$(for path in supabase/migrations/*.sql; do filename=${path##*/}; printf '%s\n' "${filename%%_*}"; done | sort)
[[ "$actual_files" == "$expected_files" ]] || { echo 'This checkout has an unreviewed migration set.' >&2; exit 2; }

psql_read --file=supabase/release/preflight.sql > /dev/null
psql_read --tuples-only --no-align --command='select version from supabase_migrations.schema_migrations order by version' > "$scratch/actual"
valid=false
for ((count=0; count<=${#release[@]}; count++)); do
  printf '%s\n' "${legacy[@]}" "${release[@]:0:count}" | sort > "$scratch/expected"
  if cmp -s "$scratch/actual" "$scratch/expected"; then valid=true; break; fi
done
[[ "$valid" == true ]] || { echo 'Production history is not the verified legacy history or an already applied prefix. Stopping without a write.' >&2; exit 2; }

if (( count < ${#release[@]} )); then
  printf 'Reviewed pending migrations: %s\n' "${release[*]:count}"
  npx --yes supabase@2.72.7 db push --db-url "$DATABASE_URL" --include-all --dry-run --yes
  if [[ "$OPERATION" == inspect ]]; then exit 0; fi
  npx --yes supabase@2.72.7 db push --db-url "$DATABASE_URL" --include-all --yes
fi
psql_read --file=supabase/release/verify.sql
psql_read --tuples-only --no-align --command='select version from supabase_migrations.schema_migrations order by version' > "$scratch/after"
[[ "$(cat "$scratch/after")" == "$expected_files" ]] || { echo 'Migration verification found unexpected history.' >&2; exit 3; }
echo 'Verified all portfolio migrations, editor tables, and public access restrictions.'
