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

create table if not exists public.debt_payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  debt_id uuid not null references public.debts(id) on delete cascade,
  paid_at timestamptz not null,
  amount numeric not null check (amount >= 0),
  notes text
);

create table if not exists public.debt_schedules (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  debt_id uuid references public.debts(id) on delete cascade,
  name text not null,
  due_at date not null,
  amount numeric not null check (amount >= 0),
  paid boolean not null default false
);

create table if not exists public.trading_accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  broker_balance_usd numeric not null default 0,
  realized_pnl_usd numeric not null default 0,
  unrealized_pnl_usd numeric not null default 0,
  starting_capital_usd numeric not null default 20
);

create table if not exists public.trading_withdrawals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  withdrawn_at timestamptz not null,
  amount_usd numeric not null check (amount_usd >= 0),
  exchange_rate numeric not null check (exchange_rate > 0),
  received_idr numeric not null check (received_idr >= 0),
  notes text
);

alter table public.debt_payments enable row level security;
alter table public.debt_schedules enable row level security;
alter table public.trading_accounts enable row level security;
alter table public.trading_withdrawals enable row level security;

create policy "debt payments are user owned" on public.debt_payments for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "debt schedules are user owned" on public.debt_schedules for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "trading accounts are user owned" on public.trading_accounts for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "trading withdrawals are user owned" on public.trading_withdrawals for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

insert into storage.buckets (id, name, public)
values ('relicsfinance', 'relicsfinance', false)
on conflict (id) do nothing;

create policy "own relicsfinance uploads"
on storage.objects for all
using (bucket_id = 'relicsfinance' and (storage.foldername(name))[1] = auth.uid()::text)
with check (bucket_id = 'relicsfinance' and (storage.foldername(name))[1] = auth.uid()::text);

create or replace function public.seed_relicsfinance_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  gopinjam_id uuid;
  spinjam_id uuid;
begin
  insert into public.settings(user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  insert into public.debts(user_id,name,original_amount,remaining_balance,installment_amount,classification,status)
  values
    (new.id,'GoPinjam',2000000,2000000,0,'mandatory','unpaid'),
    (new.id,'SPinjam',1500000,1500000,0,'mandatory','unpaid'),
    (new.id,'Azriel',600000,600000,0,'flexible','unpaid'),
    (new.id,'Codot',500000,500000,0,'flexible','unpaid'),
    (new.id,'GoPayLater',200000,200000,0,'flexible','unpaid')
  on conflict do nothing;

  select id into gopinjam_id from public.debts where user_id=new.id and name='GoPinjam';
  select id into spinjam_id from public.debts where user_id=new.id and name='SPinjam';

  insert into public.debt_schedules(user_id,debt_id,name,due_at,amount) values
    (new.id,gopinjam_id,'GoPinjam','2026-01-15',332000),
    (new.id,spinjam_id,'SPinjam','2026-01-17',530000),
    (new.id,gopinjam_id,'GoPinjam','2026-02-14',735600),
    (new.id,gopinjam_id,'GoPinjam','2026-02-15',332600),
    (new.id,spinjam_id,'SPinjam','2026-02-17',530000),
    (new.id,gopinjam_id,'GoPinjam','2026-03-14',735600),
    (new.id,spinjam_id,'SPinjam','2026-03-17',530000);
  return new;
end;
$$;

drop trigger if exists on_auth_user_seed_relicsfinance on auth.users;
create trigger on_auth_user_seed_relicsfinance
after insert on auth.users
for each row execute function public.seed_relicsfinance_new_user();
