-- Additive only. No existing health tables are changed.
begin;
create table if not exists public.daddy_game_backup_v6911 (
 owner_id uuid primary key references auth.users(id) on delete cascade,
 revision bigint not null default 1 check (revision > 0),
 payload jsonb not null check (jsonb_typeof(payload)='object' and pg_column_size(payload) <= 2097152),
 updated_at timestamptz not null default now()
);
alter table public.daddy_game_backup_v6911 enable row level security;
revoke all on public.daddy_game_backup_v6911 from anon, authenticated;
grant select, insert, update on public.daddy_game_backup_v6911 to authenticated;
drop policy if exists own_read on public.daddy_game_backup_v6911;
create policy own_read on public.daddy_game_backup_v6911 for select to authenticated using (owner_id=(select auth.uid()));
drop policy if exists own_insert on public.daddy_game_backup_v6911;
create policy own_insert on public.daddy_game_backup_v6911 for insert to authenticated with check (owner_id=(select auth.uid()) and revision=1);
drop policy if exists own_update on public.daddy_game_backup_v6911;
create policy own_update on public.daddy_game_backup_v6911 for update to authenticated using (owner_id=(select auth.uid())) with check (owner_id=(select auth.uid()));
commit;
