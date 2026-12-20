"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

export default function AuthPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    createClient().auth.getSession().then(({ data }) => {
      if (data.session) router.replace("/");
    });
  }, [router]);

  const submitForm = async (event: FormEvent) => {
    event.preventDefault();
    if (!isSupabaseConfigured) {
      setMessage("Konfigurasi Supabase belum tersedia.");
      return;
    }
    setBusy(true);
    setMessage("");
    const supabase = createClient();
    const result = mode === "login"
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({ email, password });
    setBusy(false);
    if (result.error) setMessage(result.error.message);
    else if (mode === "signup") setMessage("Akun dibuat. Periksa email jika konfirmasi perlu diaktifkan.");
    else router.replace("/");
  };

  return (
    <main className="auth-page">
      <section className="auth-brand">
        <div className="brand-token">R</div>
        <p>PERSONAL COMMAND CENTER</p>
        <h1>Relics<span>Finance</span></h1>
        <small>Cash, trading, coaching, and liabilities in one system.</small>
      </section>
      <section className="auth-card">
        <p className="eyebrow">SECURE ACCESS</p>
        <h2>{mode === "login" ? "Welcome back" : "Create account"}</h2>
        {!isSupabaseConfigured && <div className="notice">Supabase belum dikonfigurasi. Tambahkan environment variables terlebih dahulu.</div>}
        <form onSubmit={submitForm}>
          <label>Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
          <label>Password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={6} required /></label>
          <button className="primary-button" disabled={busy}>{busy ? "Memproses..." : mode === "login" ? "Masuk" : "Daftar"}</button>
        </form>
        {message && <div className="auth-message">{message}</div>}
        <button className="text-button" onClick={() => setMode(mode === "login" ? "signup" : "login")}>
          {mode === "login" ? "Belum punya akun? Daftar" : "Sudah punya akun? Masuk"}
        </button>
      </section>
    </main>
  );
}
