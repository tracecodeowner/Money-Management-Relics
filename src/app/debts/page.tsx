"use client";

import { FormEvent, useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { AuthGate } from "@/components/AuthGate";
import { createClient } from "@/lib/supabase/client";
import { Plus, Trash2 } from "lucide-react";

type Debt={id:string;name:string;original_amount:number;remaining_balance:number;installment_amount:number;due_date:string|null;classification:string;status:string};
const rupiah=(n:number)=>new Intl.NumberFormat("id-ID",{style:"currency",currency:"IDR",maximumFractionDigits:0}).format(n);
export default function DebtsPage(){return <AuthGate><AppShell><DebtManager/></AppShell></AuthGate>}
function DebtManager(){
 const [rows,setRows]=useState<Debt[]>([]); const [open,setOpen]=useState(false); const [message,setMessage]=useState("");
 const load=async()=>{const {data,error}=await createClient().from("debts").select("*").order("name");if(error)setMessage(error.message);else setRows((data||[]) as Debt[])};useEffect(()=>{load()},[]);
 const submit=async(e:FormEvent<HTMLFormElement>)=>{e.preventDefault();const f=new FormData(e.currentTarget);const s=createClient();const {data:{user}}=await s.auth.getUser();if(!user)return;const payload={name:String(f.get("name")),original_amount:Number(f.get("original_amount")),remaining_balance:Number(f.get("remaining_balance")),installment_amount:Number(f.get("installment_amount"))||0,due_date:String(f.get("due_date"))||null,classification:String(f.get("classification")),status:String(f.get("status")),user_id:user.id};const r=await s.from("debts").insert(payload);if(r.error)setMessage(r.error.message);else{setOpen(false);load()}};
 const remove=async(id:string)=>{if(confirm("Hapus utang ini?")){const r=await createClient().from("debts").delete().eq("id",id);if(r.error)setMessage(r.error.message);else load()}};
 const remaining=rows.reduce((s,r)=>s+r.remaining_balance,0);
 return <main className="module-page"><div className="module-header"><div><p>DEBT MANAGEMENT</p><h1>Utang & tagihan</h1></div><button className="primary-button" onClick={()=>setOpen(true)}><Plus size={16}/>Tambah utang</button></div><section className="stat-grid"><article><span>Total remaining</span><b>{rupiah(remaining)}</b></article><article><span>Jumlah account</span><b>{rows.length}</b></article></section>{message&&<div className="notice">{message}</div>}<section className="debt-grid">{rows.map(r=>{const paid=r.original_amount?Math.max(0,(r.original_amount-r.remaining_balance)/r.original_amount*100):0;return <article className="debt-card" key={r.id}><div><b>{r.name}</b><span>{r.status}</span></div><strong>{rupiah(r.remaining_balance)}</strong><small>of {rupiah(r.original_amount)}</small><div className="debt-progress"><i style={{width:`${paid}%`}}/></div><div className="debt-card-meta"><span>{paid.toFixed(0)}% paid</span><span>{r.due_date||r.classification}</span></div><button onClick={()=>remove(r.id)}><Trash2 size={14}/></button></article>})}</section>
 {open&&<div className="modal-backdrop" onMouseDown={()=>setOpen(false)}><form className="crud-modal" onSubmit={submit} onMouseDown={e=>e.stopPropagation()}><h2>Tambah utang</h2><label>Nama<input name="name" required/></label><label>Original amount<input name="original_amount" type="number" required/></label><label>Remaining balance<input name="remaining_balance" type="number" required/></label><label>Installment amount<input name="installment_amount" type="number"/></label><label>Due date<input name="due_date" type="date"/></label><label>Classification<select name="classification"><option>mandatory</option><option>flexible</option></select></label><label>Status<select name="status"><option>unpaid</option><option>partial</option><option>paid</option><option>overdue</option></select></label><button className="primary-button" type="submit">Simpan</button></form></div>}
 </main>
}
