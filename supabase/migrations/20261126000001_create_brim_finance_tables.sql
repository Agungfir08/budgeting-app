-- Brim Budgeting schema for Clerk + Supabase Third-Party Auth
-- Owner isolation enforced via Row Level Security using Clerk's JWT `sub` claim.

create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.budgets (
  id uuid primary key default gen_random_uuid(),
  user_id text not null default (auth.jwt()->>'sub'),
  category text not null check (char_length(trim(category)) between 1 and 80),
  monthly_limit numeric(14, 2) not null check (monthly_limit > 0),
  color text not null default '#1B6B52' check (color ~ '^#[0-9A-Fa-f]{6}$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id text not null default (auth.jwt()->>'sub'),
  title text not null check (char_length(trim(title)) between 1 and 120),
  type text not null check (type in ('income', 'expense')),
  category text not null check (char_length(trim(category)) between 1 and 80),
  amount numeric(14, 2) not null check (amount > 0),
  date date not null,
  note text not null default '' check (char_length(note) <= 300),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Indexes aligned with RLS predicates (leftmost column: user_id) and common query sorts/filters
create unique index if not exists budgets_user_category_uidx
  on public.budgets (user_id, lower(category));

create index if not exists transactions_user_date_created_idx
  on public.transactions (user_id, date desc, created_at desc);

create index if not exists transactions_user_type_category_idx
  on public.transactions (user_id, type, category);

-- Triggers to keep updated_at accurate
create trigger budgets_set_updated_at
  before update on public.budgets
  for each row
  execute function public.set_updated_at();

create trigger transactions_set_updated_at
  before update on public.transactions
  for each row
  execute function public.set_updated_at();

-- Explicit API role grants (no anonymous access)
revoke all on public.budgets from anon;
revoke all on public.transactions from anon;

grant select, insert, update, delete on public.budgets to authenticated;
grant select, insert, update, delete on public.transactions to authenticated;

-- Enable Row Level Security
alter table public.budgets enable row level security;
alter table public.transactions enable row level security;

-- RLS policies for public.budgets
create policy "Users can view their own budgets"
  on public.budgets
  for select
  to authenticated
  using ((select auth.jwt()->>'sub') = user_id);

create policy "Users can create their own budgets"
  on public.budgets
  for insert
  to authenticated
  with check ((select auth.jwt()->>'sub') = user_id);

create policy "Users can update their own budgets"
  on public.budgets
  for update
  to authenticated
  using ((select auth.jwt()->>'sub') = user_id)
  with check ((select auth.jwt()->>'sub') = user_id);

create policy "Users can delete their own budgets"
  on public.budgets
  for delete
  to authenticated
  using ((select auth.jwt()->>'sub') = user_id);

-- RLS policies for public.transactions
create policy "Users can view their own transactions"
  on public.transactions
  for select
  to authenticated
  using ((select auth.jwt()->>'sub') = user_id);

create policy "Users can create their own transactions"
  on public.transactions
  for insert
  to authenticated
  with check ((select auth.jwt()->>'sub') = user_id);

create policy "Users can update their own transactions"
  on public.transactions
  for update
  to authenticated
  using ((select auth.jwt()->>'sub') = user_id)
  with check ((select auth.jwt()->>'sub') = user_id);

create policy "Users can delete their own transactions"
  on public.transactions
  for delete
  to authenticated
  using ((select auth.jwt()->>'sub') = user_id);
