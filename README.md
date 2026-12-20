# RelicsFinance

RelicsFinance is a Next.js personal financial command center for cash flow, ShopeeFood, boxing coaching, trading, debts, and reports.

## Local development

```bash
npm install
npm run dev
```

Copy `.env.example` to `.env.local` and add your Supabase URL and browser anon key.

## Supabase

Apply `supabase/migrations/20261221000000_relicsfinance.sql` to a Supabase project. Tables have row-level security policies for `auth.uid() = user_id`.

Never put the Supabase service-role key in browser code or public environment variables.
