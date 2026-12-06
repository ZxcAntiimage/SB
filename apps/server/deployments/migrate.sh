#!/bin/sh
set -eu

run_psql() {
  if [ -n "${PG_DSN:-}" ]; then
    psql --dbname="$PG_DSN" -X -v ON_ERROR_STOP=1 "$@"
  else
    psql -X -v ON_ERROR_STOP=1 "$@"
  fi
}

run_psql -c 'CREATE TABLE IF NOT EXISTS schema_migrations (
  version text PRIMARY KEY,
  applied_at timestamptz NOT NULL DEFAULT now()
)'

for file in "${MIGRATIONS_DIR:-/migrations}"/*.sql; do
  version=$(basename "$file")
  run_psql -f - --single-transaction \
    -v version="$version" -v migration="$file" <<'SQL'
SELECT pg_advisory_xact_lock(63804125);
SELECT NOT EXISTS (
  SELECT 1 FROM schema_migrations WHERE version = :'version'
) AS pending \gset
\if :pending
\i :migration
INSERT INTO schema_migrations(version) VALUES (:'version');
\endif
SQL
done