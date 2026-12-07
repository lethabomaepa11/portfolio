-- This file is also exercised against a disposable PostgreSQL fixture.
do $$
declare
  required text;
  tbl text;
  col text;
  typ text;
begin
  foreach required in array array[
    'info:id:integer', 'info:headline:text', 'info:about:text', 'info:resume:text',
    'projects:id:', 'projects:slug:', 'skills:skill:', 'p:id:', 'p:keys:',
    'blog_comments:id:', 'blog_posts:id:', 'project_comments:id:',
    'ab_experiments:id:', 'ab_variants:id:', 'ab_assignments:id:', 'ab_events:id:',
    'blog_likes:id:'
  ] loop
    tbl := split_part(required, ':', 1);
    col := split_part(required, ':', 2);
    typ := split_part(required, ':', 3);
    if not exists (
      select 1 from information_schema.columns c
      where c.table_schema = 'public' and c.table_name = tbl and c.column_name = col
        and (typ = '' or c.data_type = typ)
    ) then
      raise exception 'Unexpected legacy schema: public.%.% is missing or incompatible', tbl, col;
    end if;
  end loop;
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
