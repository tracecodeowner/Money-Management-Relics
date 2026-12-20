"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  Bike,
  ChevronDown,
  CircleDollarSign,
  CreditCard,
  Dumbbell,
  LayoutDashboard,
  Menu,
  ReceiptText,
  Settings,
  TrendingUp,
  WalletCards,
  X,
} from "lucide-react";

type SeedSettings = {
  shopeeDailyTarget: number;
  boxingPerStudent: number;
  tradingCapitalUsd: number;
  tradingLot: number;
  foodBudgetDaily: number;
  electricityMonthly: number;
  wifiMonthly: number;
};

const defaultSettings: SeedSettings = {
  shopeeDailyTarget: 100000,
  boxingPerStudent: 30000,
  tradingCapitalUsd: 20,
  tradingLot: 0.001,
  foodBudgetDaily: 50000,
  electricityMonthly: 600000,
  wifiMonthly: 200000,
};

const rupiah = (value: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);

const usd = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);

const cashFlow = [
  { day: "1", income: 680, expense: 430 },
  { day: "5", income: 820, expense: 510 },
  { day: "10", income: 740, expense: 590 },
  { day: "15", income: 1120, expense: 640 },
  { day: "20", income: 960, expense: 710 },
  { day: "25", income: 1380, expense: 760 },
  { day: "30", income: 1240, expense: 820 },
];

const equity = [
  { day: "M1", balance: 20 },
  { day: "M2", balance: 21.4 },
  { day: "M3", balance: 20.8 },
  { day: "M4", balance: 24.2 },
  { day: "M5", balance: 23.1 },
  { day: "M6", balance: 27.6 },
  { day: "M7", balance: 30.2 },
];

const debts = [
  { name: "GoPinjam", original: 2000000, remaining: 1400600, next: "14 Feb", status: "Aktif" },
  { name: "SPinjam", original: 1500000, remaining: 1590000, next: "17 Feb", status: "Aktif" },
  { name: "Azriel", original: 600000, remaining: 600000, next: "Fleksibel", status: "Aktif" },
  { name: "Codot", original: 500000, remaining: 500000, next: "Fleksibel", status: "Aktif" },
  { name: "GoPayLater", original: 200000, remaining: 200000, next: "Fleksibel", status: "Aktif" },
];

const nav = [
  { label: "Overview", icon: LayoutDashboard, href: "/", active: true },
  { label: "Keuangan", icon: WalletCards, href: "/income" },
  { label: "Trading", icon: TrendingUp, href: "/trading" },
  { label: "ShopeeFood", icon: Bike, href: "/income" },
  { label: "Boxing", icon: Dumbbell, href: "/income" },
  { label: "Utang", icon: CreditCard, href: "/debts" },
  { label: "Laporan", icon: ReceiptText, href: "/reports" },
];

function AnimatedNumber({ value, format = "rupiah" }: { value: number; format?: "rupiah" | "usd" }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    let frame = 0;
    const start = performance.now();
    const duration = 900;
    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setShown(value * eased);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return <>{format === "usd" ? usd(shown) : rupiah(shown)}</>;
}

function MetricCard({
  label,
  value,
  delta,
  positive,
  format,
  accent,
}: {
  label: string;
  value: number;
  delta: string;
  positive?: boolean;
  format?: "rupiah" | "usd";
  accent?: boolean;
}) {
  return (
    <motion.article
      whileHover={{ y: -4, rotateX: 1.5, rotateY: -1.5 }}
      transition={{ type: "spring", stiffness: 260, damping: 20 }}
      className={`metric-card ${accent ? "accent-card" : ""}`}
    >
      <div className="metric-top">
        <span>{label}</span>
        <span className={`trend ${positive ? "up" : "down"}`}>
          {positive ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
          {delta}
        </span>
      </div>
      <div className="metric-value"><AnimatedNumber value={value} format={format} /></div>
    </motion.article>
  );
}

export default function Home() {
  const [settings, setSettings] = useState(defaultSettings);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [range, setRange] = useState("This month");

  useEffect(() => {
    const saved = window.localStorage.getItem("relicsfinance-settings");
    if (saved) setSettings({ ...defaultSettings, ...JSON.parse(saved) });
  }, []);

  const saveSettings = (next: SeedSettings) => {
    setSettings(next);
    window.localStorage.setItem("relicsfinance-settings", JSON.stringify(next));
  };

  const debtRemaining = useMemo(() => debts.reduce((sum, debt) => sum + debt.remaining, 0), []);

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNav ? "open" : ""}`}>
        <div className="brand">
          <div className="brand-mark">R</div>
          <div><b>Relics</b><span>Finance</span></div>
          <button className="close-nav" onClick={() => setMobileNav(false)}><X size={18} /></button>
        </div>
        <nav>
          {nav.map((item) => (
            <Link key={item.label} href={item.href} className={item.active ? "active" : ""}>
              <item.icon size={18} />
              <span>{item.label}</span>
              {item.label === "Utang" && <i>5</i>}
            </Link>
          ))}
        </nav>
        <button className="settings-link" onClick={() => setSettingsOpen(true)}>
          <Settings size={18} /> Pengaturan
        </button>
        <div className="profile">
          <div className="avatar">B</div>
          <div><b>Brian</b><span>Personal account</span></div>
          <ChevronDown size={16} />
        </div>
      </aside>

      {mobileNav && <button className="nav-backdrop" onClick={() => setMobileNav(false)} aria-label="Close menu" />}

      <main>
        <header>
          <button className="menu-button" onClick={() => setMobileNav(true)}><Menu size={20} /></button>
          <div>
            <p>COMMAND CENTER</p>
            <h1>Financial Overview</h1>
          </div>
          <div className="header-actions">
            <div className="live-status"><i /> SYSTEM LIVE</div>
            <select value={range} onChange={(event) => setRange(event.target.value)}>
              <option>Today</option>
              <option>7 days</option>
              <option>30 days</option>
              <option>This month</option>
              <option>Custom range</option>
            </select>
          </div>
        </header>

        <section className="metrics-grid">
          <MetricCard label="TOTAL INCOME" value={12480000} delta="12.4%" positive />
          <MetricCard label="TOTAL EXPENSES" value={6832000} delta="4.1%" />
          <MetricCard label="NET CASH FLOW" value={5648000} delta="18.2%" positive accent />
          <MetricCard label="AVAILABLE CASH" value={8234000} delta="8.6%" positive />
        </section>

        <section className="dashboard-grid">
          <article className="panel cash-flow-panel">
            <div className="panel-head">
              <div><p>CASH FLOW</p><h2>Income vs Expenses</h2></div>
              <div className="legend"><span className="income">Income</span><span className="expense">Expense</span></div>
            </div>
            <div className="chart-wrap">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={cashFlow}>
                  <defs>
                    <linearGradient id="incomeFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#9cff57" stopOpacity={0.32} />
                      <stop offset="95%" stopColor="#9cff57" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#ffffff10" vertical={false} />
                  <XAxis dataKey="day" stroke="#667085" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="#667085" fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ background: "#111820", border: "1px solid #ffffff18", borderRadius: 12 }} />
                  <Area type="monotone" dataKey="income" stroke="#9cff57" fill="url(#incomeFill)" strokeWidth={2} />
                  <Area type="monotone" dataKey="expense" stroke="#ff6878" fill="transparent" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </article>

          <article className="panel target-panel">
            <div className="panel-head"><div><p>DAILY TARGET</p><h2>ShopeeFood</h2></div><Bike size={20} /></div>
            <div className="target-ring" style={{ "--progress": "72%" } as React.CSSProperties}>
              <div><strong>72%</strong><span>Rp72k / {rupiah(settings.shopeeDailyTarget)}</span></div>
            </div>
            <div className="target-footer"><span>Remaining</span><b>{rupiah(settings.shopeeDailyTarget - 72000)}</b></div>
          </article>

          <article className="panel debt-panel">
            <div className="panel-head">
              <div><p>LIABILITIES</p><h2>Debt remaining</h2></div>
              <CreditCard size={20} />
            </div>
            <div className="debt-total">{rupiah(debtRemaining)}</div>
            <div className="progress-track"><motion.div initial={{ width: 0 }} animate={{ width: "38%" }} transition={{ duration: 1.2 }} /></div>
            <div className="debt-meta"><span>38% paid off</span><b>Next 14 Feb</b></div>
            <div className="debt-list">
              {debts.slice(0, 3).map((debt) => (
                <div key={debt.name}><span>{debt.name}</span><b>{rupiah(debt.remaining)}</b></div>
              ))}
            </div>
          </article>

          <article className="panel trading-panel">
            <div className="panel-head">
              <div><p>TRADING ACCOUNT</p><h2>Performance</h2></div>
              <div className="positive-badge">+15.8%</div>
            </div>
            <div className="trading-values">
              <div><span>Broker balance</span><b>{usd(30.2)}</b></div>
              <div><span>Realized P/L</span><b className="lime">+{usd(10.2)}</b></div>
            </div>
            <div className="equity-chart">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={equity}>
                  <XAxis dataKey="day" hide />
                  <Tooltip contentStyle={{ background: "#111820", border: "1px solid #ffffff18", borderRadius: 12 }} />
                  <Bar dataKey="balance" fill="#9cff57" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </article>

          <article className="panel activity-panel">
            <div className="panel-head"><div><p>ACTIVITY</p><h2>30-day consistency</h2></div><Activity size={20} /></div>
            <div className="heatmap">
              {Array.from({ length: 70 }).map((_, index) => (
                <motion.i
                  key={index}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.008 }}
                  className={`level-${(index * 7 + 3) % 5}`}
                />
              ))}
            </div>
          </article>

          <article className="panel boxing-panel">
            <div className="panel-head"><div><p>COACHING</p><h2>Boxing</h2></div><Dumbbell size={20} /></div>
            <div className="boxing-stat"><strong>8</strong><span>active students</span></div>
            <div className="boxing-stat"><strong>{rupiah(settings.boxingPerStudent * 8)}</strong><span>monthly estimate</span></div>
          </article>
        </section>
      </main>

      {settingsOpen && (
        <div className="modal-backdrop" onMouseDown={() => setSettingsOpen(false)}>
          <motion.form
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="settings-modal"
            onMouseDown={(event) => event.stopPropagation()}
            onSubmit={(event) => {
              event.preventDefault();
              const form = new FormData(event.currentTarget);
              saveSettings({
                shopeeDailyTarget: Number(form.get("shopeeDailyTarget")),
                boxingPerStudent: Number(form.get("boxingPerStudent")),
                tradingCapitalUsd: Number(form.get("tradingCapitalUsd")),
                tradingLot: Number(form.get("tradingLot")),
                foodBudgetDaily: Number(form.get("foodBudgetDaily")),
                electricityMonthly: Number(form.get("electricityMonthly")),
                wifiMonthly: Number(form.get("wifiMonthly")),
              });
              setSettingsOpen(false);
            }}
          >
            <div className="modal-head"><div><p>SEED DATA</p><h2>Edit initial values</h2></div><button type="button" onClick={() => setSettingsOpen(false)}><X size={18} /></button></div>
            {([
              ["shopeeDailyTarget", "ShopeeFood daily target (IDR)"],
              ["boxingPerStudent", "Boxing income per student (IDR)"],
              ["tradingCapitalUsd", "Trading starting capital (USD)"],
              ["tradingLot", "Trading lot"],
              ["foodBudgetDaily", "Food budget daily (IDR)"],
              ["electricityMonthly", "Electricity monthly (IDR)"],
              ["wifiMonthly", "WiFi monthly (IDR)"],
            ] as [keyof SeedSettings, string][]).map(([key, label]) => (
              <label key={key}>{label}<input name={key} type="number" step="any" defaultValue={settings[key]} /></label>
            ))}
            <button className="save-button" type="submit">Save changes</button>
          </motion.form>
        </div>
      )}
    </div>
  );
}
