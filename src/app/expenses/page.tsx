"use client";

import { FormEvent, useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { AuthGate } from "@/components/AuthGate";
import { createClient } from "@/lib/supabase/client";
import { Pencil, Plus, Trash2 } from "lucide-react";

type Expense = { id:string; occurred_at:string; amount:number; category:string; payment_method:string|null; notes:string|null; recurring:boolean };

export default function ExpensesPage(){ return <AuthGate><AppShell><ExpensesManager/></AppShell></AuthGate>; }

function ExpensesManager(){
 const [rows,setRows]=useState<Expense[]>([]); const [open,setOpen]=useState(false); const [editing,setEditing]=useState<Expense|null>(null); const [message,setMessage]=useState("");
 const load=async()=>{ const {data,error}=await createClient().from("expense_transactions").select("*").order("occurred_at",{ascending:false}).limit(100); if(error)setMessage(error.message); else setRows((data||[]) as Expense[]); };
 useEffect(()=>{load()},[]);
 const submit=async(e:FormEvent<HTMLFormElement>)=>{e.preventDefault(); const f=new FormData(e.currentTarget); const s=createClient(); const {data:{user}}=await s.auth.getUser(); if(!user)return; const payload={occurred_at:String(f.get("occurred_at")),amount:Number(f.get("amount")),category:String(f.get("category")),payment_method:String(f.get("payment_method")),notes:String(f.get("notes")||"")||null,recurring:f.get("recurring")==="on",user_id:user.id}; if(payload.amount<=0){setMessage("Amount harus lebih dari nol.");return;} const r=editing?await s.from("expense_transactions").update(payload).eq("id",editing.id):await s.from("expense_transactions").insert(payload); if(r.error)setMessage(r.error.message);else{setOpen(false);setEditing(null);load();}};
 const remove=async(id:string)=>{if(confirm("Hapus pengeluaran?")){const r=await createClient().from("expense_transactions").delete().eq("id",id);if(r.error)setMessage(r.error.message);else load();}};
 return <main className="module-page"><div className="module-header"><div><p>EXPENSE MANAGEMENT</p><h1>Pengeluaran</h1></div><button className="primary-button" onClick={()=>{setEditing(null);setOpen(true)}}><Plus size={16}/>Tambah pengeluaran</button></div>{message&&<div className="notice">{message}</div>}<section className="table-card"><div className="table-scroll"><table><thead><tr><th>Tanggal</th><th>Kategori</th><th>Amount</th><th>Metode</th><th>Recurring</th><th></th></tr></thead><tbody>{rows.map(r=><tr key={r.id}><td>{new Date(r.occurred_at).toLocaleString("id-ID")}</td><td>{r.category}</td><td>{new Intl.NumberFormat("id-ID",{style:"currency",currency:"IDR"}).format(r.amount)}</td><td>{r.payment_method}</td><td>{r.recurring?"Ya":"Tidak"}</td><td><button onClick={()=>{setEditing(r);setOpen(true)}}><Pencil size={15}/></button><button onClick={()=>remove(r.id)}><Trash2 size={15}/></button></td></tr>)}</tbody></table></div></section>
 {open&&<div className="modal-backdrop" onMouseDown={()=>setOpen(false)}><form className="crud-modal" onSubmit={submit} onMouseDown={e=>e.stopPropagation()}><h2>{editing?"Edit":"Tambah"} pengeluaran</h2><label>Tanggal<input name="occurred_at" type="datetime-local" defaultValue={editing?.occurred_at?.slice(0,16)||""} required/></label><label>Amount<input name="amount" type="number" min="1" defaultValue={editing?.amount||""} required/></label><label>Kategori<select name="category" defaultValue={editing?.category||"Food"}>{["Food","Fuel","Electricity","WiFi","Installments","Personal","Other"].map(x=><option key={x}>{x}</option>)}</select></label><label>Metode pembayaran<input name="payment_method" defaultValue={editing?.payment_method||""}/></label><label>Notes<textarea name="notes" defaultValue={editing?.notes||""}/></label><label className="check-label"><input name="recurring" type="checkbox" defaultChecked={editing?.recurring}/>Recurring expense</label><button className="primary-button" type="submit">Simpan</button></form></div>}
 </main>
}
