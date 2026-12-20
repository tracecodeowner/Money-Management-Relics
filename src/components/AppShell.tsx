"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bike, CreditCard, Dumbbell, LayoutDashboard, LogOut, ReceiptText, TrendingUp, WalletCards } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

const links = [
  ["/", "Overview", LayoutDashboard],
  ["/income", "Pemasukan", WalletCards],
  ["/expenses", "Pengeluaran", ReceiptText],
  ["/trading", "Trading", TrendingUp],
  ["/debts", "Utang", CreditCard],
  ["/reports", "Laporan", ReceiptText],
] as const;

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const signOut = async () => {
    if (isSupabaseConfigured) await createClient().auth.signOut();
  };

  return (
    <div className="module-layout">
      <aside className="module-sidebar">
        <Link href="/" className="module-brand"><b>R</b><span>RelicsFinance</span></Link>
        <nav>
          {links.map(([href, label, Icon]) => (
            <Link key={href} href={href} className={pathname === href ? "active" : ""}><Icon size={17} />{label}</Link>
          ))}
        </nav>
        <button className="signout" onClick={signOut}><LogOut size={17} />Keluar</button>
      </aside>
      <div className="module-content">{children}</div>
    </div>
  );
}
