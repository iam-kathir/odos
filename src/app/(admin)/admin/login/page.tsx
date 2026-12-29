"use client";

import { Suspense, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Lock, ArrowLeft, Loader2, AlertCircle } from "lucide-react";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { TypedDatabase } from "@/lib/supabase/admin";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

function sanitizeNextPath(raw: string | null): string {
  if (!raw) return "/admin";
  if (raw.startsWith("/admin") && !raw.startsWith("//")) {
    return raw;
  }
  return "/admin";
}

function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);

  const nextPath = sanitizeNextPath(searchParams.get("next"));
  const urlError = searchParams.get("error");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(() => {
    if (urlError === "unauthorized") {
      return "Signed-in account does not have an active role in ODOS admin_users.";
    }
    return null;
  });

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!supabase) {
      setErrorMsg(
        "Supabase environment variables are not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY."
      );
      return;
    }

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setErrorMsg("Enter both email and password.");
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      });

      if (error || !data.user) {
        setErrorMsg(error?.message ?? "Invalid email or password.");
        setLoading(false);
        return;
      }

      const typedClient = supabase as unknown as SupabaseClient<TypedDatabase>;
      const { data: adminRow, error: adminError } = await typedClient
        .from("admin_users")
        .select("role")
        .eq("id", data.user.id)
        .maybeSingle();

      if (adminError || !adminRow?.role) {
        await supabase.auth.signOut();
        setErrorMsg(
          "Your account authenticated, but no ODOS administrator role was found."
        );
        setLoading(false);
        return;
      }

      router.replace(nextPath);
      router.refresh();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Unable to sign in right now."
      );
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md rounded-2xl bg-[#181818] border border-[#F5F0E8]/10 p-7 sm:p-9 shadow-2xl">
      <div className="flex items-center justify-between gap-4 mb-8">
        <div>
          <p className="font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[#F47735]">
            ODOS // Protected Surface
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#F5F0E8] mt-1 tracking-tight">
            Admin Studio
          </h1>
        </div>
        <div className="w-10 h-10 rounded-full bg-[#252525] border border-[#F5F0E8]/10 flex items-center justify-center text-[#F47735]">
          <Lock className="w-4 h-4" />
        </div>
      </div>

      {!supabase && (
        <div className="mb-6 rounded-xl border border-[#F47735]/35 bg-[#F47735]/10 px-4 py-3 text-xs text-[#FF9B62] leading-relaxed">
          Supabase client environment variables are missing. Configure{" "}
          <code className="font-mono-tech">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
          <code className="font-mono-tech">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>{" "}
          to enable login.
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-2.5 rounded-xl border border-[#F47735]/40 bg-[#F47735]/10 px-4 py-3 text-xs text-[#F5F0E8]"
        >
          <AlertCircle className="w-4 h-4 text-[#F47735] shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-1.5">
          <label
            htmlFor="admin-email"
            className="block font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#A5A19A]"
          >
            Email Address
          </label>
          <input
            id="admin-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            disabled={loading || !supabase}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="lead@edccit.org"
            className="w-full rounded-xl bg-[#101010] border border-[#F5F0E8]/15 px-4 py-3 text-sm text-[#F5F0E8] placeholder:text-[#A5A19A]/50 focus:outline-none focus:border-[#F47735] transition-colors disabled:opacity-50"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="admin-password"
            className="block font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#A5A19A]"
          >
            Password
          </label>
          <input
            id="admin-password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            disabled={loading || !supabase}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••••••"
            className="w-full rounded-xl bg-[#101010] border border-[#F5F0E8]/15 px-4 py-3 text-sm text-[#F5F0E8] placeholder:text-[#A5A19A]/50 focus:outline-none focus:border-[#F47735] transition-colors disabled:opacity-50"
          />
        </div>

        <button
          type="submit"
          disabled={loading || !supabase}
          className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#F47735] hover:bg-[#FF9B62] text-[#101010] font-semibold text-sm py-3 px-6 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Verifying Session…</span>
            </>
          ) : (
            <span>Sign In to Admin Studio</span>
          )}
        </button>
      </form>

      <div className="mt-8 pt-5 border-t border-[#F5F0E8]/10 flex items-center justify-between text-xs text-[#A5A19A]">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 hover:text-[#F5F0E8] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Public Site</span>
        </Link>
        <span className="font-mono-tech text-[11px] text-[#A5A19A]/70">
          EDC // CIT
        </span>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <main className="min-h-screen bg-[#101010] text-[#F5F0E8] flex items-center justify-center px-5 py-12 relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          background:
            "radial-gradient(circle at 50% 20%, rgba(244, 119, 53, 0.14), transparent 55%)",
        }}
      />
      <div className="relative z-10 w-full flex justify-center">
        <Suspense
          fallback={
            <div className="w-full max-w-md rounded-2xl bg-[#181818] border border-[#F5F0E8]/10 p-9 text-center font-mono-tech text-xs text-[#A5A19A]">
              Loading authentication console…
            </div>
          }
        >
          <AdminLoginForm />
        </Suspense>
      </div>
    </main>
  );
}
