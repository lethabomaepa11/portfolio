-- This file is also exercised against a disposable PostgreSQL fixture.
do $$
declare
  required text;
  tbl text;
  col text;
  typ text;
  actual_type text;
begin
  foreach required in array array[
    'info:id:integer', 'info:headline:text', 'info:about:text', 'info:resume:text',
    'projects:id:', 'projects:slug:', 'skills:id:', 'p:id:', 'p:keys:',
    'blog_comments:id:', 'blog_posts:id:', 'project_comments:id:',
    'ab_experiments:id:', 'ab_variants:id:', 'ab_assignments:id:', 'ab_events:id:',
    'blog_likes:id:'
  ] loop
    tbl := split_part(required, ':', 1);
    col := split_part(required, ':', 2);
    typ := split_part(required, ':', 3);
    select c.data_type into actual_type from information_schema.columns c
      where c.table_schema = 'public' and c.table_name = tbl and c.column_name = col;
    if not found then
      raise exception 'Missing legacy column: public.%.%', tbl, col;
    end if;
    -- 0011 reads id = 1 and copies strings to JSON without changing legacy types.
    if typ = 'integer' and actual_type not in ('smallint', 'integer', 'bigint')
       or typ = 'text' and actual_type not in ('text', 'character varying') then
      raise exception 'Incompatible legacy column public.%.%: expected % family, found %',
        tbl, col, typ, actual_type;
    end if;
    if typ <> '' then
      raise notice 'Verified public.%.% (%)', tbl, col, actual_type;
    end if;
  end loop;
  -- The release grants privileges on skills but never reads or writes a skill label.
  -- Report the legacy shape without logging any stored values.
  raise notice 'Legacy skills columns: %', (
    select string_agg(column_name || ' ' || data_type, ', ' order by ordinal_position)
    from information_schema.columns where table_schema = 'public' and table_name = 'skills'
  );
  if not exists (select 1 from storage.buckets where id = 'files') then
    raise exception 'Expected existing files bucket is missing; stop before handling the hosted resume';
  end if;
  -- Refuse to replay manually created editor tables that lack a corresponding
  -- history entry. CREATE IF NOT EXISTS does not repair their existing shape.
  if ((to_regclass('public.portfolio_work_entries') is not null
       or to_regclass('public.portfolio_experience_entries') is not null)
        <> exists (select 1 from supabase_migrations.schema_migrations where version = '0010'))
    or ((to_regclass('public.portfolio_profile_copy') is not null)
        <> exists (select 1 from supabase_migrations.schema_migrations where version = '0011'))
    or ((to_regclass('public.portfolio_design') is not null)
        <> exists (select 1 from supabase_migrations.schema_migrations where version = '20261207130000')) then
    raise exception 'Editor table state and migration history disagree';
  end if;
end $$;
