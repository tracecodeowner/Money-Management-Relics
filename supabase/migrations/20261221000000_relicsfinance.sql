create table if not exists public.settings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  shopee_daily_target numeric not null default 100000,
  boxing_per_student numeric not null default 30000,
  trading_capital_usd numeric not null default 20,
  trading_lot numeric not null default 0.001,
  food_budget_daily numeric not null default 50000,
  electricity_monthly numeric not null default 600000,
  wifi_monthly numeric not null default 200000,
  unique(user_id)
);

create table if not exists public.income_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  occurred_at timestamptz not null,
  amount numeric not null check (amount >= 0),
  source text not null,
  notes text,
  attachment_path text
);

create table if not exists public.expense_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  occurred_at timestamptz not null,
  amount numeric not null check (amount >= 0),
  category text not null,
  payment_method text,
  notes text,
  recurring boolean not null default false
);

create table if not exists public.debts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  original_amount numeric not null check (original_amount >= 0),
  remaining_balance numeric not null check (remaining_balance >= 0),
  installment_amount numeric not null default 0,
  due_date date,
  classification text not null default 'flexible',
  status text not null default 'unpaid'
);

create table if not exists public.trades (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  traded_at timestamptz not null,
  symbol text not null,
  direction text not null check (direction in ('BUY', 'SELL')),
  lot_size numeric not null check (lot_size > 0),
  entry_price numeric,
  exit_price numeric,
  realized_pnl_usd numeric not null default 0,
  exchange_rate numeric,
  fees numeric not null default 0,
  screenshot_path text,
  strategy text,
  emotion text,
  entry_notes text,
  exit_notes text
);

alter table public.settings enable row level security;
alter table public.income_transactions enable row level security;
alter table public.expense_transactions enable row level security;
alter table public.debts enable row level security;
alter table public.trades enable row level security;

create policy "settings are user owned" on public.settings for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "income is user owned" on public.income_transactions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "expenses are user owned" on public.expense_transactions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "debts are user owned" on public.debts for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "trades are user owned" on public.trades for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
