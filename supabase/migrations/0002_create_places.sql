-- Migration: 新增 places 表（地點清單 + 評分系統）
-- 完全 idempotent：重複執行不會出錯

-- 1. places 表
create table if not exists public.places (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 100),
  address text not null check (char_length(address) between 1 and 200),
  latitude numeric(10, 8) not null,
  longitude numeric(11, 8) not null,
  rating_sum integer not null default 0 check (rating_sum >= 0),
  rating_count integer not null default 0 check (rating_count >= 0),
  created_at timestamptz not null default now()
);

-- 2. Index：推薦查詢效能
create index if not exists places_name_idx on public.places (name);
create index if not exists places_rating_idx 
  on public.places ((rating_sum::numeric / nullif(rating_count, 0)) desc, rating_count desc);
create index if not exists places_created_at_idx on public.places (created_at desc);

-- 3. RLS 與 Policies
alter table public.places enable row level security;

drop policy if exists "anyone can read places" on public.places;
create policy "anyone can read places"
  on public.places for select
  using (true);

drop policy if exists "anyone can insert places" on public.places;
create policy "anyone can insert places"
  on public.places for insert
  with check (
    char_length(name) between 1 and 100
    and char_length(address) between 1 and 200
    and latitude between -90 and 90
    and longitude between -180 and 180
  );

drop policy if exists "anyone can update places rating" on public.places;
create policy "anyone can update places rating"
  on public.places for update
  using (true)
  with check (true);

-- 4. Realtime publication
-- 如果 publication 不存在，請先建立： create publication if not exists supabase_realtime;
alter publication supabase_realtime add table public.places;
