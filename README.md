# RelicsFinance

RelicsFinance is a Next.js personal financial command center for cash flow, ShopeeFood, boxing coaching, trading, debts, and reports.

## Local development

```bash
npm install
npm run dev
```

Copy `.env.example` to `.env.local` and add your Supabase URL and publishable key. Legacy anon-key projects can use `NEXT_PUBLIC_SUPABASE_ANON_KEY` instead.

Apply `supabase/migrations/20261221000000_relicsfinance.sql` before using authenticated modules. The migration creates user-owned tables, RLS policies, private storage policies, initial editable settings, debt records, schedule records, and a trigger that seeds initial values for newly created users.

No service-role key belongs in this project. Uploads are restricted to a private `relicsfinance/{auth.uid()}` storage path.

## Supabase
