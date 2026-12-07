-- Content drafts and published snapshots are separate. Only the server role can access these tables.
create or replace function public.set_portfolio_entry_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at = clock_timestamp();
  return new;
end;
$$;

create table if not exists public.portfolio_work_entries (
  id text primary key check (char_length(id) <= 64 and id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  draft jsonb not null check (jsonb_typeof(draft) = 'object'),
  published jsonb check (published is null or jsonb_typeof(published) = 'object'),
  updated_at timestamptz not null default clock_timestamp()
);
alter table public.portfolio_work_entries enable row level security;
revoke all on public.portfolio_work_entries from public, anon, authenticated;
grant select, insert, update on public.portfolio_work_entries to service_role;
drop trigger if exists portfolio_entry_updated_at on public.portfolio_work_entries;
create trigger portfolio_entry_updated_at before update on public.portfolio_work_entries for each row execute function public.set_portfolio_entry_updated_at();
-- Preserve the currently reviewed site content on first setup.
insert into public.portfolio_work_entries (id, draft, published)
values
  ('boxfusion', '{"organization":"Boxfusion","role":"Graduate Software Engineer","dates":"Feb 2026 – present","title":"From requirements to production support","summary":"I’ve worked on an application our team released to production, helped improve existing software after on-site discovery and contributed a developer tool that colleagues took forward.","contributions":[{"title":"Membership and events","detail":"I worked with analysts, stakeholders and other developers to turn manual processes into steps people could complete online. I contributed to development, demonstrations and user acceptance testing. Our team released the first version in September 2026, and I helped investigate issues after launch."},{"title":"Agricultural operations","detail":"I spent time on site learning how people worked before making changes to existing applications. I contributed to reporting, access control and operational workflows. Feedback from code review helped me simplify a reporting change."},{"title":"AI-assisted developer tooling","detail":"I created and tested an initial tool to help developers work with forms. It became part of our shared tooling. I handed it over to another developer, and the team continued to refine it."}],"sortOrder":0}'::jsonb, '{"organization":"Boxfusion","role":"Graduate Software Engineer","dates":"Feb 2026 – present","title":"From requirements to production support","summary":"I’ve worked on an application our team released to production, helped improve existing software after on-site discovery and contributed a developer tool that colleagues took forward.","contributions":[{"title":"Membership and events","detail":"I worked with analysts, stakeholders and other developers to turn manual processes into steps people could complete online. I contributed to development, demonstrations and user acceptance testing. Our team released the first version in September 2026, and I helped investigate issues after launch."},{"title":"Agricultural operations","detail":"I spent time on site learning how people worked before making changes to existing applications. I contributed to reporting, access control and operational workflows. Feedback from code review helped me simplify a reporting change."},{"title":"AI-assisted developer tooling","detail":"I created and tested an initial tool to help developers work with forms. It became part of our shared tooling. I handed it over to another developer, and the team continued to refine it."}],"sortOrder":0}'::jsonb)
on conflict (id) do nothing;

create table if not exists public.portfolio_experience_entries (
  id text primary key check (char_length(id) <= 64 and id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  draft jsonb not null check (jsonb_typeof(draft) = 'object'),
  published jsonb check (published is null or jsonb_typeof(published) = 'object'),
  updated_at timestamptz not null default clock_timestamp()
);
alter table public.portfolio_experience_entries enable row level security;
revoke all on public.portfolio_experience_entries from public, anon, authenticated;
grant select, insert, update on public.portfolio_experience_entries to service_role;
drop trigger if exists portfolio_entry_updated_at on public.portfolio_experience_entries;
create trigger portfolio_entry_updated_at before update on public.portfolio_experience_entries for each row execute function public.set_portfolio_entry_updated_at();
-- Preserve the currently reviewed site content on first setup.
insert into public.portfolio_experience_entries (id, draft, published)
values
  ('graduate', '{"category":"Employment","title":"Graduate Software Engineer","organization":"Boxfusion","dates":"Feb 2026 – present","description":"I joined a 12-month graduate programme on 1 February 2026. I work with analysts, stakeholders and other developers on new and existing enterprise applications.","proof":"I contributed to a team release in September 2026 and supported testing, production fixes and further changes.","sortOrder":0}'::jsonb, '{"category":"Employment","title":"Graduate Software Engineer","organization":"Boxfusion","dates":"Feb 2026 – present","description":"I joined a 12-month graduate programme on 1 February 2026. I work with analysts, stakeholders and other developers on new and existing enterprise applications.","proof":"I contributed to a team release in September 2026 and supported testing, production fixes and further changes.","sortOrder":0}'::jsonb),
  ('student', '{"category":"Student leadership","title":"Tech & Innovation Lead","organization":"Geekulcha Student Society, NWU Vaal","dates":"Oct 2024 – Oct 2025","description":"I led technology and innovation activities for the campus chapter. In 2025 I built a student society portal to bring events and member activities together.","sortOrder":10}'::jsonb, '{"category":"Student leadership","title":"Tech & Innovation Lead","organization":"Geekulcha Student Society, NWU Vaal","dates":"Oct 2024 – Oct 2025","description":"I led technology and innovation activities for the campus chapter. In 2025 I built a student society portal to bring events and member activities together.","sortOrder":10}'::jsonb),
  ('degree', '{"category":"Education","title":"BSc Information Technology","organization":"North-West University (Vanderbijlpark campus)","dates":"Studies completed in 2025","description":"I completed my studies in 2025. My qualification was confirmed in January 2026, and I graduated in July 2026.","sortOrder":20}'::jsonb, '{"category":"Education","title":"BSc Information Technology","organization":"North-West University (Vanderbijlpark campus)","dates":"Studies completed in 2025","description":"I completed my studies in 2025. My qualification was confirmed in January 2026, and I graduated in July 2026.","sortOrder":20}'::jsonb),
  ('shesha-contributions', '{"category":"Open-source contributions","title":"Form designer tooling","organization":"Shesha Framework","dates":"2026","description":"I submitted two pull requests: a searchable Layers panel for the form designer and component copy and paste across forms.","links":[{"label":"Layers panel PR","url":"https://github.com/shesha-io/shesha-framework/pull/5699"},{"label":"Copy and paste PR","url":"https://github.com/shesha-io/shesha-framework/pull/5730"}],"sortOrder":30}'::jsonb, '{"category":"Open-source contributions","title":"Form designer tooling","organization":"Shesha Framework","dates":"2026","description":"I submitted two pull requests: a searchable Layers panel for the form designer and component copy and paste across forms.","links":[{"label":"Layers panel PR","url":"https://github.com/shesha-io/shesha-framework/pull/5699"},{"label":"Copy and paste PR","url":"https://github.com/shesha-io/shesha-framework/pull/5730"}],"sortOrder":30}'::jsonb),
  ('community', '{"category":"Student initiative","title":"Dev Unity","organization":"NWU Vaal","dates":"2025","description":"I started Dev Unity to connect IT students across year levels and encourage them to learn together.","sortOrder":40}'::jsonb, '{"category":"Student initiative","title":"Dev Unity","organization":"NWU Vaal","dates":"2025","description":"I started Dev Unity to connect IT students across year levels and encourage them to learn together.","sortOrder":40}'::jsonb)
on conflict (id) do nothing;
