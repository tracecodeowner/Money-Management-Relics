"use client";

import { FormEvent, useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { AuthGate } from "@/components/AuthGate";
import { createClient } from "@/lib/supabase/client";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";

type Income = { id: string; occurred_at: string; amount: number; source: string; notes: string | null };

export default function IncomePage() {
  return <AuthGate><AppShell><IncomeManager /></AppShell></AuthGate>;
}

function IncomeManager() {
  const [rows, setRows] = useState<Income[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Income | null>(null);
  const [search, setSearch] = useState("");
  const [source, setSource] = useState("All");
  const [message, setMessage] = useState("");

  const load = async () => {
    const supabase = createClient();
    const { data, error } = await supabase.from("income_transactions").select("*").order("occurred_at", { ascending: false }).limit(100);
    if (error) setMessage(error.message); else setRows((data || []) as Income[]);
  };
  useEffect(() => { load(); }, []);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const payload = {
      occurred_at: String(form.get("occurred_at")),
      amount: Number(form.get("amount")),
      source: String(form.get("source")),
      notes: String(form.get("notes") || "") || null,
      user_id: user.id,
    };
    if (!payload.amount || payload.amount < 0) { setMessage("Amount harus lebih dari nol."); return; }
    const result = editing
      ? await supabase.from("income_transactions").update(payload).eq("id", editing.id)
      : await supabase.from("income_transactions").insert(payload);
    if (result.error) setMessage(result.error.message);
    else { setOpen(false); setEditing(null); load(); }
  };

  const remove = async (id: string) => {
    if (!confirm("Hapus transaksi ini?")) return;
    const { error } = await createClient().from("income_transactions").delete().eq("id", id);
    if (error) setMessage(error.message); else load();
  };

  const filtered = rows.filter((row) =>
    (source === "All" || row.source === source) &&
    `${row.notes || ""} ${row.source} ${row.amount}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <main className="module-page">
      <div className="module-header"><div><p>INCOME MANAGEMENT</p><h1>Pemasukan</h1></div><button className="primary-button" onClick={() => { setEditing(null); setOpen(true); }}><Plus size={16}/>Tambah pemasukan</button></div>
      <div className="toolbar"><label><Search size={16}/><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari transaksi" /></label><select value={source} onChange={(e) => setSource(e.target.value)}><option>All</option><option>ShopeeFood</option><option>Boxing Coaching</option><option>Trading Withdrawal</option><option>Other</option></select></div>
      {message && <div className="notice">{message}</div>}
      <section className="table-card"><div className="table-scroll"><table><thead><tr><th>Tanggal</th><th>Sumber</th><th>Amount</th><th>Notes</th><th></th></tr></thead><tbody>
        {filtered.map((row) => <tr key={row.id}><td>{new Date(row.occurred_at).toLocaleString("id-ID")}</td><td>{row.source}</td><td>{new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR" }).format(row.amount)}</td><td>{row.notes}</td><td><button onClick={() => { setEditing(row); setOpen(true); }}><Pencil size={15}/></button><button onClick={() => remove(row.id)}><Trash2 size={15}/></button></td></tr>)}
        {!filtered.length && <tr><td colSpan={5} className="empty">Belum ada transaksi.</td></tr>}
      </tbody></table></div></section>
      {open && <div className="modal-backdrop" onMouseDown={() => setOpen(false)}><form className="crud-modal" onSubmit={submit} onMouseDown={(e) => e.stopPropagation()}>
        <h2>{editing ? "Edit" : "Tambah"} pemasukan</h2>
        <label>Date & time<input name="occurred_at" type="datetime-local" defaultValue={editing?.occurred_at?.slice(0,16) || ""} required /></label>
        <label>Amount (IDR)<input name="amount" type="number" min="1" defaultValue={editing?.amount || ""} required /></label>
        <label>Source<select name="source" defaultValue={editing?.source || "ShopeeFood"}><option>ShopeeFood</option><option>Boxing Coaching</option><option>Trading Withdrawal</option><option>Other</option></select></label>
        <label>Notes<textarea name="notes" defaultValue={editing?.notes || ""} /></label>
        <button className="primary-button" type="submit">Simpan</button>
      </form></div>}
    </main>
  );
}
