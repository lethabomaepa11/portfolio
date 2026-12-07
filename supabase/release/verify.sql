do $$
declare
  relation regclass;
  editor_table text;
begin
  foreach editor_table in array array[
    'portfolio_work_entries', 'portfolio_experience_entries', 'portfolio_profile_copy', 'portfolio_design'
  ] loop
    relation := to_regclass('public.' || editor_table);
    if relation is null then
      raise exception 'Missing editor table: %', editor_table;
    end if;
    if not (select relrowsecurity from pg_class where oid = relation)
      or has_table_privilege('anon', relation, 'SELECT, INSERT, UPDATE, DELETE')
      or has_table_privilege('authenticated', relation, 'SELECT, INSERT, UPDATE, DELETE')
      or not has_table_privilege('service_role', relation, 'SELECT')
      or not has_table_privilege('service_role', relation, 'UPDATE') then
      raise exception 'Unexpected API access for %', editor_table;
    end if;
  end loop;
  if not exists (select 1 from public.portfolio_profile_copy where id = 1)
    or not exists (select 1 from public.portfolio_design where id = 1)
    or not exists (select 1 from public.portfolio_work_entries)
    or not exists (select 1 from public.portfolio_experience_entries)
    or to_regprocedure('public.verify_editor_key(text)') is null
    or to_regprocedure('public.verify_editor_session(text)') is null then
    raise exception 'Required editor records or authentication functions are missing';
  end if;
end $$;
