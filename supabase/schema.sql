-- =============================================================================
-- Azure Portal Simulator — Guided Lab platform schema
-- À exécuter dans Supabase : Project > SQL Editor > New query > coller > Run.
-- Idempotent : peut être relancé sans dupliquer les objets.
-- =============================================================================

-- ── profiles ─────────────────────────────────────────────────────────────────
-- Un profil par utilisateur, créé automatiquement à l'inscription (trigger plus bas).
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "profiles: select own" on public.profiles;
create policy "profiles: select own" on public.profiles
  for select using (auth.uid() = id);

drop policy if exists "profiles: update own" on public.profiles;
create policy "profiles: update own" on public.profiles
  for update using (auth.uid() = id);

drop policy if exists "profiles: insert own" on public.profiles;
create policy "profiles: insert own" on public.profiles
  for insert with check (auth.uid() = id);

-- Crée automatiquement un profil quand un utilisateur s'inscrit.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data ->> 'full_name')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ── labs ─────────────────────────────────────────────────────────────────────
-- Catalogue des labs. Lecture publique (tout utilisateur connecté peut voir le
-- catalogue) ; seul un rôle admin (via le dashboard Supabase) peut l'éditer.
create table if not exists public.labs (
  id text primary key,
  title text not null,
  level text not null,
  description text not null
);

alter table public.labs enable row level security;

drop policy if exists "labs: read all authenticated" on public.labs;
create policy "labs: read all authenticated" on public.labs
  for select using (auth.role() = 'authenticated');

insert into public.labs (id, title, level, description) values
  ('create-vm', 'Créer et configurer une machine virtuelle', 'Débutant',
   'Déployer une VM, la sécuriser avec un NSG, et gérer son cycle de vie.'),
  ('vnet-nsg', 'Créer un réseau virtuel et sécuriser l''accès', 'Intermédiaire',
   'Construire un VNet multi-sous-réseaux et appliquer les bonnes pratiques réseau.')
on conflict (id) do update set
  title = excluded.title,
  level = excluded.level,
  description = excluded.description;

-- ── user_progress ────────────────────────────────────────────────────────────
create table if not exists public.user_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  lab_id text not null references public.labs (id) on delete cascade,
  status text not null default 'not_started' check (status in ('not_started', 'in_progress', 'completed')),
  current_step integer not null default 0,
  score integer not null default 0,
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  unique (user_id, lab_id)
);

alter table public.user_progress enable row level security;

drop policy if exists "user_progress: select own" on public.user_progress;
create policy "user_progress: select own" on public.user_progress
  for select using (auth.uid() = user_id);

drop policy if exists "user_progress: insert own" on public.user_progress;
create policy "user_progress: insert own" on public.user_progress
  for insert with check (auth.uid() = user_id);

drop policy if exists "user_progress: update own" on public.user_progress;
create policy "user_progress: update own" on public.user_progress
  for update using (auth.uid() = user_id);

drop policy if exists "user_progress: delete own" on public.user_progress;
create policy "user_progress: delete own" on public.user_progress
  for delete using (auth.uid() = user_id);

-- ── lab_events ───────────────────────────────────────────────────────────────
-- Journal détaillé : une ligne par action de l'apprenant (correcte ou non).
create table if not exists public.lab_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  lab_id text not null references public.labs (id) on delete cascade,
  step_number integer not null,
  action_taken text not null,
  expected_action text not null,
  is_correct boolean not null,
  azure_message text not null,
  created_at timestamptz not null default now()
);

alter table public.lab_events enable row level security;

drop policy if exists "lab_events: select own" on public.lab_events;
create policy "lab_events: select own" on public.lab_events
  for select using (auth.uid() = user_id);

drop policy if exists "lab_events: insert own" on public.lab_events;
create policy "lab_events: insert own" on public.lab_events
  for insert with check (auth.uid() = user_id);

create index if not exists lab_events_user_lab_idx on public.lab_events (user_id, lab_id, created_at);

-- ── skills ───────────────────────────────────────────────────────────────────
create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  skill_name text not null,
  unlocked_at timestamptz not null default now(),
  unique (user_id, skill_name)
);

alter table public.skills enable row level security;

drop policy if exists "skills: select own" on public.skills;
create policy "skills: select own" on public.skills
  for select using (auth.uid() = user_id);

drop policy if exists "skills: insert own" on public.skills;
create policy "skills: insert own" on public.skills
  for insert with check (auth.uid() = user_id);

-- =============================================================================
-- Fin du script.
-- =============================================================================
