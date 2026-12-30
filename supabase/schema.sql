-- Zaženi enkrat v Supabase > SQL Editor.
create table if not exists public.records (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  id text not null,
  kind text not null check (kind in ('program','session','plan','body','water','sleep','cardio','profile','watch','day','menu','eaten','shop')),
  date date not null,
  data jsonb not null,
  updated_at timestamptz not null,
  deleted boolean not null default false,
  primary key (user_id, id)
);
alter table public.records enable row level security;
revoke all on public.records from anon, authenticated;
grant select, insert, update, delete on public.records to authenticated;

-- Vsak uporabnik bere in spreminja samo svoje zapise.
drop policy if exists "lastni zapisi" on public.records;
create policy "lastni zapisi" on public.records for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
