create table if not exists public.games (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  author text not null default 'Ẩn danh',
  cover text,
  players int not null default 0,
  scene jsonb not null default '[]',
  script text not null default '',
  created_at timestamptz not null default now()
);
alter table public.games enable row level security;
create policy "public read" on public.games for select using (true);
create policy "public insert" on public.games for insert with check (true);
alter publication supabase_realtime add table public.games;
