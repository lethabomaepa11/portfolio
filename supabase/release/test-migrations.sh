#!/usr/bin/env bash
set -euo pipefail
[[ "${PGHOST:-}" == 127.0.0.1 && -n "${PGPASSWORD:-}" ]] || {
  echo 'This fixture may run only against explicitly configured disposable localhost PostgreSQL.' >&2
  exit 2
}

read_sql() {
  psql --no-psqlrc --quiet --no-password --set=ON_ERROR_STOP=1 "$@"
}
for name in portfolio_release_fresh portfolio_release_legacy; do
  createdb --no-password "$name"
  export PGDATABASE="$name"
  read_sql --file=supabase/release/test-stub.sql
  if [[ "$name" == portfolio_release_legacy ]]; then
    for file in supabase/migrations/000[0-4]_*.sql; do
      read_sql --file="$file"
    done
    read_sql --file=supabase/release/test-legacy.sql
    read_sql --file=supabase/release/preflight.sql
    read_sql --file=supabase/migrations/0000_core_portfolio.sql
    for file in supabase/migrations/*.sql; do
      case "${file##*/}" in 000[0-4]_*) continue;; esac
      read_sql --file="$file"
    done
    read_sql --file=supabase/release/test-legacy-post.sql
  else
    for file in supabase/migrations/*.sql; do read_sql --file="$file"; done
  fi
  read_sql --file=supabase/release/verify.sql
  printf 'Verified fixture: %s\n' "$name"
done
