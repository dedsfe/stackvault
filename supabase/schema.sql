create extension if not exists pgcrypto;

create table if not exists public.tools (
  id uuid primary key default gen_random_uuid(),
  user_id uuid,
  url text not null,
  canonical_url text,
  title text,
  description text,
  image_url text,
  favicon_url text,
  category text,
  tags text[] default '{}',
  notes text,
  pricing text default 'unknown',
  status text default 'saved',
  rating int,
  content_type text default 'tool',
  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now(),
  constraint tools_status_check check (
    status in ('saved', 'testing', 'favorite', 'using', 'rejected')
  ),
  constraint tools_pricing_check check (
    pricing in ('free', 'freemium', 'paid', 'unknown')
  ),
  constraint tools_rating_check check (
    rating is null or (rating >= 1 and rating <= 5)
  ),
  constraint tools_content_type_check check (
    content_type in ('tool', 'site', 'article', 'video', 'youtube_video', 'other')
  )
);

create index if not exists tools_created_at_idx on public.tools (created_at desc);
create index if not exists tools_category_idx on public.tools (category);
create index if not exists tools_status_idx on public.tools (status);
create index if not exists tools_content_type_idx on public.tools (content_type);
create index if not exists tools_tags_idx on public.tools using gin (tags);

create or replace function public.set_tools_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_tools_updated_at on public.tools;
create trigger set_tools_updated_at
before update on public.tools
for each row
execute function public.set_tools_updated_at();

alter table public.tools enable row level security;

drop policy if exists "Allow public read tools during prototype" on public.tools;
create policy "Allow public read tools during prototype"
on public.tools
for select
to anon
using (true);

drop policy if exists "Allow public insert tools during prototype" on public.tools;
create policy "Allow public insert tools during prototype"
on public.tools
for insert
to anon
with check (true);

drop policy if exists "Allow public update tools during prototype" on public.tools;
create policy "Allow public update tools during prototype"
on public.tools
for update
to anon
using (true)
with check (true);

drop policy if exists "Allow public delete tools during prototype" on public.tools;
create policy "Allow public delete tools during prototype"
on public.tools
for delete
to anon
using (true);

create table if not exists public.ai_jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid,
  tool_id uuid references public.tools(id) on delete cascade,
  project_id uuid,
  type text not null,
  status text not null default 'pending',
  input_json jsonb not null,
  output_markdown text,
  error_message text,
  local_job_path text,
  created_at timestamp with time zone not null default now(),
  started_at timestamp with time zone,
  completed_at timestamp with time zone,
  constraint ai_jobs_type_check check (
    type in (
      'generate_design_md',
      'generate_codex_prompt',
      'generate_project_summary',
      'generate_onboarding_doc',
      'generate_dos_donts'
    )
  ),
  constraint ai_jobs_status_check check (
    status in ('pending', 'processing', 'completed', 'failed')
  )
);

create index if not exists ai_jobs_tool_id_idx on public.ai_jobs (tool_id);
create index if not exists ai_jobs_status_idx on public.ai_jobs (status);
create index if not exists ai_jobs_created_at_idx on public.ai_jobs (created_at desc);

create or replace function public.set_ai_jobs_started_at()
returns trigger
language plpgsql
as $$
begin
  if new.status = 'processing' and old.status is distinct from 'processing' then
    new.started_at = coalesce(new.started_at, now());
  end if;
  if new.status = 'completed' and old.status is distinct from 'completed' then
    new.completed_at = coalesce(new.completed_at, now());
  end if;
  return new;
end;
$$;

drop trigger if exists set_ai_jobs_timestamps on public.ai_jobs;
create trigger set_ai_jobs_timestamps
before update on public.ai_jobs
for each row
execute function public.set_ai_jobs_started_at();

alter table public.ai_jobs enable row level security;

drop policy if exists "Allow public read ai jobs during prototype" on public.ai_jobs;
create policy "Allow public read ai jobs during prototype"
on public.ai_jobs
for select
to anon
using (true);

drop policy if exists "Allow public insert ai jobs during prototype" on public.ai_jobs;
create policy "Allow public insert ai jobs during prototype"
on public.ai_jobs
for insert
to anon
with check (true);

drop policy if exists "Allow public update ai jobs during prototype" on public.ai_jobs;
create policy "Allow public update ai jobs during prototype"
on public.ai_jobs
for update
to anon
using (true)
with check (true);

create table if not exists public.design_documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid,
  tool_id uuid references public.tools(id) on delete cascade,
  ai_job_id uuid references public.ai_jobs(id) on delete set null,
  title text not null,
  content_md text not null,
  source_url text,
  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now()
);

create index if not exists design_documents_tool_id_idx on public.design_documents (tool_id);
create index if not exists design_documents_created_at_idx on public.design_documents (created_at desc);

create or replace function public.set_design_documents_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_design_documents_updated_at on public.design_documents;
create trigger set_design_documents_updated_at
before update on public.design_documents
for each row
execute function public.set_design_documents_updated_at();

alter table public.design_documents enable row level security;

drop policy if exists "Allow public read design documents during prototype" on public.design_documents;
create policy "Allow public read design documents during prototype"
on public.design_documents
for select
to anon
using (true);

-- Sample data
insert into public.tools (
  url,
  canonical_url,
  title,
  description,
  image_url,
  favicon_url,
  category,
  tags,
  pricing,
  status,
  rating
) values
  (
    'https://www.raycast.com',
    'https://www.raycast.com',
    'Raycast',
    'Launcher premium para macOS com extensoes, snippets, automacoes e comandos rapidos.',
    'https://images.unsplash.com/photo-1518005020951-eccb494ad742?auto=format&fit=crop&w=1200&q=80',
    'https://www.raycast.com/favicon.png',
    'Productivity',
    array['macOS', 'launcher', 'workflow'],
    'freemium',
    'favorite',
    5
  ),
  (
    'https://linear.app',
    'https://linear.app',
    'Linear',
    'Sistema rapido e elegante para issues, roadmap e operacao de produto.',
    'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80',
    'https://linear.app/favicon.ico',
    'Productivity',
    array['product', 'issues', 'roadmap'],
    'paid',
    'using',
    5
  ),
  (
    'https://supabase.com',
    'https://supabase.com',
    'Supabase',
    'Backend open-source com Postgres, auth, storage, realtime e edge functions.',
    'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1200&q=80',
    'https://supabase.com/favicon/favicon-32x32.png',
    'Development',
    array['database', 'postgres', 'backend'],
    'freemium',
    'using',
    5
  )
on conflict do nothing;

alter table public.tools
add column if not exists content_type text default 'tool';

alter table public.tools
drop constraint if exists tools_content_type_check;

alter table public.tools
add constraint tools_content_type_check check (
  content_type in ('tool', 'site', 'article', 'video', 'youtube_video', 'other')
);

create index if not exists tools_content_type_idx on public.tools (content_type);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid,
  name text not null,
  slug text,
  description text,
  cover_image_url text,
  logo_url text,
  type text default 'app',
  status text default 'idea',
  stack text[] default '{}',
  github_url text,
  live_url text,
  app_store_url text,
  figma_url text,
  content_md text default '',
  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now(),
  constraint projects_type_check check (
    type in (
      'app', 'site', 'tool', 'game', 'landing_page', 'experiment', 'channel', 'other'
    )
  ),
  constraint projects_status_check check (
    status in ('idea', 'building', 'published', 'paused', 'archived')
  )
);

create index if not exists projects_updated_at_idx on public.projects (updated_at desc);
create index if not exists projects_created_at_idx on public.projects (created_at desc);
create index if not exists projects_status_idx on public.projects (status);
create index if not exists projects_type_idx on public.projects (type);
create index if not exists projects_stack_idx on public.projects using gin (stack);

alter table public.projects
drop constraint if exists projects_type_check;

alter table public.projects
add constraint projects_type_check check (
  type in (
    'app', 'site', 'tool', 'game', 'landing_page', 'experiment', 'channel', 'other'
  )
);

create or replace function public.set_projects_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_projects_updated_at on public.projects;
create trigger set_projects_updated_at
before update on public.projects
for each row
execute function public.set_projects_updated_at();

alter table public.projects enable row level security;

drop policy if exists "Allow public read projects during prototype" on public.projects;
create policy "Allow public read projects during prototype"
on public.projects
for select
to anon
using (true);

drop policy if exists "Allow public insert projects during prototype" on public.projects;
create policy "Allow public insert projects during prototype"
on public.projects
for insert
to anon
with check (true);

drop policy if exists "Allow public update projects during prototype" on public.projects;
create policy "Allow public update projects during prototype"
on public.projects
for update
to anon
using (true)
with check (true);

drop policy if exists "Allow public delete projects during prototype" on public.projects;
create policy "Allow public delete projects during prototype"
on public.projects
for delete
to anon
using (true);

create table if not exists public.project_notes (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references public.projects(id) on delete cascade,
  title text not null default 'New Note',
  content_md text default '',
  content_json jsonb,
  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now()
);

create index if not exists project_notes_project_id_idx on public.project_notes (project_id);
create index if not exists project_notes_updated_at_idx on public.project_notes (updated_at desc);

create or replace function public.set_project_notes_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_project_notes_updated_at on public.project_notes;
create trigger set_project_notes_updated_at
before update on public.project_notes
for each row
execute function public.set_project_notes_updated_at();

alter table public.project_notes enable row level security;

drop policy if exists "Allow public read project notes during prototype" on public.project_notes;
create policy "Allow public read project notes during prototype"
on public.project_notes
for select
to anon
using (true);

drop policy if exists "Allow public insert project notes during prototype" on public.project_notes;
create policy "Allow public insert project notes during prototype"
on public.project_notes
for insert
to anon
with check (true);

drop policy if exists "Allow public update project notes during prototype" on public.project_notes;
create policy "Allow public update project notes during prototype"
on public.project_notes
for update
to anon
using (true)
with check (true);

drop policy if exists "Allow public delete project notes during prototype" on public.project_notes;
create policy "Allow public delete project notes during prototype"
on public.project_notes
for delete
to anon
using (true);

-- TASKS TABLE
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references public.projects(id) on delete cascade not null,
  title text not null,
  is_completed boolean default false,
  due_date date,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create index if not exists tasks_project_id_idx on public.tasks (project_id);
create index if not exists tasks_due_date_idx on public.tasks (due_date);

create or replace function public.set_tasks_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_tasks_updated_at on public.tasks;
create trigger set_tasks_updated_at
before update on public.tasks
for each row
execute function public.set_tasks_updated_at();

alter table public.tasks enable row level security;

drop policy if exists "Allow public read tasks during prototype" on public.tasks;
create policy "Allow public read tasks during prototype"
on public.tasks for select to anon using (true);

drop policy if exists "Allow public insert tasks during prototype" on public.tasks;
create policy "Allow public insert tasks during prototype"
on public.tasks for insert to anon with check (true);

drop policy if exists "Allow public update tasks during prototype" on public.tasks;
create policy "Allow public update tasks during prototype"
on public.tasks for update to anon using (true) with check (true);

drop policy if exists "Allow public delete tasks during prototype" on public.tasks;
create policy "Allow public delete tasks during prototype"
on public.tasks for delete to anon using (true);
