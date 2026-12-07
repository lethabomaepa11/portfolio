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
  ('boxfusion', $portfolio${"organization":"Boxfusion","role":"Graduate Software Engineer","dates":"Feb 2026 – present","title":"Making enterprise software easier to use and support","summary":"I help turn business requirements into usable software. My work spans discovery, frontend and backend changes, testing with users, and investigating issues after release.","contributions":[{"title":"Turning requirements into usable software","detail":"I work with analysts and stakeholders to clarify what a change needs to accomplish. I turn those conversations into smaller pieces of work and implement changes across the interface and backend so the software reflects how people actually do the job."},{"title":"Improving software that people already rely on","detail":"I trace how existing applications behave before changing them. I use code review and feedback from colleagues to simplify changes, catch edge cases, and leave the code easier for the next person to maintain."},{"title":"Following through after release","detail":"I help test changes, reproduce issues, and work through fixes. Feedback from testing and production informs what we improve next, rather than treating a release as the end of the work."}],"sortOrder":0}$portfolio$::jsonb, $portfolio${"organization":"Boxfusion","role":"Graduate Software Engineer","dates":"Feb 2026 – present","title":"Making enterprise software easier to use and support","summary":"I help turn business requirements into usable software. My work spans discovery, frontend and backend changes, testing with users, and investigating issues after release.","contributions":[{"title":"Turning requirements into usable software","detail":"I work with analysts and stakeholders to clarify what a change needs to accomplish. I turn those conversations into smaller pieces of work and implement changes across the interface and backend so the software reflects how people actually do the job."},{"title":"Improving software that people already rely on","detail":"I trace how existing applications behave before changing them. I use code review and feedback from colleagues to simplify changes, catch edge cases, and leave the code easier for the next person to maintain."},{"title":"Following through after release","detail":"I help test changes, reproduce issues, and work through fixes. Feedback from testing and production informs what we improve next, rather than treating a release as the end of the work."}],"sortOrder":0}$portfolio$::jsonb)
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
  ('graduate', $portfolio${"category":"Employment","title":"Graduate Software Engineer","organization":"Boxfusion","dates":"Feb 2026 – present","description":"I turn stakeholder feedback into practical changes across the frontend and backend. I work with analysts to clarify requirements, implement and review changes, and help test them before release.","proof":"I also investigate production issues and help the team carry fixes and feedback into the next iteration.","sortOrder":0}$portfolio$::jsonb, $portfolio${"category":"Employment","title":"Graduate Software Engineer","organization":"Boxfusion","dates":"Feb 2026 – present","description":"I turn stakeholder feedback into practical changes across the frontend and backend. I work with analysts to clarify requirements, implement and review changes, and help test them before release.","proof":"I also investigate production issues and help the team carry fixes and feedback into the next iteration.","sortOrder":0}$portfolio$::jsonb),
  ('student', '{"category":"Student leadership","title":"Tech & Innovation Lead","organization":"Geekulcha Student Society, NWU Vaal","dates":"Oct 2024 – Oct 2025","description":"I led technology and innovation activities for the campus chapter. In 2025 I built a student society portal to bring events and member activities together.","sortOrder":10}'::jsonb, '{"category":"Student leadership","title":"Tech & Innovation Lead","organization":"Geekulcha Student Society, NWU Vaal","dates":"Oct 2024 – Oct 2025","description":"I led technology and innovation activities for the campus chapter. In 2025 I built a student society portal to bring events and member activities together.","sortOrder":10}'::jsonb),
  ('degree', '{"category":"Education","title":"BSc Information Technology","organization":"North-West University (Vanderbijlpark campus)","dates":"Studies completed in 2025","description":"I completed my studies in 2025. My qualification was confirmed in January 2026, and I graduated in July 2026.","sortOrder":20}'::jsonb, '{"category":"Education","title":"BSc Information Technology","organization":"North-West University (Vanderbijlpark campus)","dates":"Studies completed in 2025","description":"I completed my studies in 2025. My qualification was confirmed in January 2026, and I graduated in July 2026.","sortOrder":20}'::jsonb),
  ('shesha-contributions', $portfolio${"category":"Open-source contributions","title":"Improving developer workflows","organization":"Open-source contribution","dates":"2026","description":"I contributed usability improvements that help developers find what they need and reuse work instead of rebuilding it.","sortOrder":30}$portfolio$::jsonb, $portfolio${"category":"Open-source contributions","title":"Improving developer workflows","organization":"Open-source contribution","dates":"2026","description":"I contributed usability improvements that help developers find what they need and reuse work instead of rebuilding it.","sortOrder":30}$portfolio$::jsonb),
  ('community', '{"category":"Student initiative","title":"Dev Unity","organization":"NWU Vaal","dates":"2025","description":"I started Dev Unity to connect IT students across year levels and encourage them to learn together.","sortOrder":40}'::jsonb, '{"category":"Student initiative","title":"Dev Unity","organization":"NWU Vaal","dates":"2025","description":"I started Dev Unity to connect IT students across year levels and encourage them to learn together.","sortOrder":40}'::jsonb)
on conflict (id) do nothing;
