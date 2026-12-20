"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { AuthGate } from "@/components/AuthGate";
import { createClient } from "@/lib/supabase/client";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { unparse } from "papaparse";
import { Download, FileText } from "lucide-react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

type Income={occurred_at:string;amount:number;source:string}; type Expense={occurred_at:string;amount:number;category:string}; type Trade={traded_at:string;realized_pnl_usd:number};

export default function ReportsPage(){return <AuthGate><AppShell><ReportsManager/></AppShell></AuthGate>}
function ReportsManager(){
 const [income,setIncome]=useState<Income[]>([]),[expense,setExpense]=useState<Expense[]>([]),[trades,setTrades]=useState<Trade[]>([]),[message,setMessage]=useState("");
 useEffect(()=>{const load=async()=>{const s=createClient();const [i,e,t]=await Promise.all([s.from("income_transactions").select("occurred_at,amount,source"),s.from("expense_transactions").select("occurred_at,amount,category"),s.from("trades").select("traded_at,realized_pnl_usd")]);if(i.error||e.error||t.error)setMessage(i.error?.message||e.error?.message||t.error?.message||"");else{setIncome((i.data||[]) as Income[]);setExpense((e.data||[]) as Expense[]);setTrades((t.data||[]) as Trade[])}};load()},[]);
 const chartData=income.slice(0,30).map((r,i)=>({day:i+1,income:Number(r.amount),expense:Number(expense[i]?.amount||0)}));
 const incomeTotal=income.reduce((s,r)=>s+Number(r.amount),0),expenseTotal=expense.reduce((s,r)=>s+Number(r.amount),0),trading=trades.reduce((s,r)=>s+Number(r.realized_pnl_usd||0),0);
 const exportCsv=()=>{const rows=[...income.map(r=>({type:"income",date:r.occurred_at,description:r.source,amount:r.amount})),...expense.map(r=>({type:"expense",date:r.occurred_at,description:r.category,amount:r.amount}))];const blob=new Blob([unparse(rows)],{type:"text/csv;charset=utf-8"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="relicsfinance-report.csv";a.click();URL.revokeObjectURL(url)};
 const exportPdf=()=>{const doc=new jsPDF();doc.setFontSize(18);doc.text("RelicsFinance Report",14,18);doc.setFontSize(11);doc.text(`Income: ${incomeTotal.toLocaleString("id-ID")}`,14,30);doc.text(`Expenses: ${expenseTotal.toLocaleString("id-ID")}`,14,38);doc.text(`Trading realized P/L USD: ${trading.toFixed(2)}`,14,46);autoTable(doc,{startY:55,head:[["Type","Date","Source/Category","Amount"]],body:[...income.map(r=>["Income",r.occurred_at,r.source,r.amount]),...expense.map(r=>["Expense",r.occurred_at,r.category,r.amount])]});doc.save("relicsfinance-report.pdf")};
 return <main className="module-page"><div className="module-header"><div><p>REPORTS</p><h1>Laporan keuangan</h1></div><div className="export-actions"><button onClick={exportCsv}><Download size={15}/>CSV</button><button onClick={exportPdf}><FileText size={15}/>PDF</button></div></div>{message&&<div className="notice">{message}</div>}<section className="stat-grid"><article><span>Total income</span><b>Rp {incomeTotal.toLocaleString("id-ID")}</b></article><article><span>Total expenses</span><b>Rp {expenseTotal.toLocaleString("id-ID")}</b></article><article><span>Realized trading P/L</span><b>${trading.toFixed(2)}</b></article></section><section className="report-chart table-card"><div className="panel-head"><div><p>CASH FLOW</p><h2>Income vs expenses</h2></div></div><div style={{height:330}}><ResponsiveContainer width="100%" height="100%"><AreaChart data={chartData}><CartesianGrid stroke="#ffffff10" vertical={false}/><XAxis dataKey="day" stroke="#667085"/><YAxis stroke="#667085"/><Tooltip/><Area type="monotone" dataKey="income" stroke="#a5ff60" fill="#a5ff6022"/><Area type="monotone" dataKey="expense" stroke="#ff6878" fill="#ff687822"/></AreaChart></ResponsiveContainer></div></section></main>
}
