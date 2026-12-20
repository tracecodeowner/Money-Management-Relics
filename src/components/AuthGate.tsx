"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { Session } from "@supabase/supabase-js";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

export function AuthGate({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [session, setSession] = useState<Session | null | undefined>(undefined);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setSession(null);
      return;
    }
    const supabase = createClient();
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  if (!isSupabaseConfigured) {
    return (
      <main className="module-page">
        <section className="module-card setup-card">
          <p className="eyebrow">SETUP REQUIRED</p>
          <h1>Supabase belum dikonfigurasi</h1>
          <p>Isi <code>.env.local</code> dengan project URL dan anon key, lalu jalankan migration dari folder <code>supabase/migrations</code>.</p>
          <a className="primary-button" href="/auth">Buka halaman autentikasi</a>
        </section>
      </main>
    );
  }

  if (session === undefined) return <main className="module-page"><div className="loading-shell">Memuat sesi...</div></main>;
  if (!session) {
    router.replace("/auth");
    return <main className="module-page"><div className="loading-shell">Mengarahkan ke login...</div></main>;
  }
  return <>{children}</>;
}
