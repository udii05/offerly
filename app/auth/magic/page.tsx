"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, Loader2 } from "lucide-react";
import { Wordmark } from "@/components/logo";
import { getSupabaseBrowserClient } from "@/lib/supabase-browser";
import { Button } from "@/components/ui";

export default function MagicAuthPage() {
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function finish() {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) {
        setError("Cloud auth is not configured.");
        return;
      }

      const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
      const params = new URLSearchParams(window.location.search);
      const accessToken = hash.get("access_token");
      const refreshToken = hash.get("refresh_token");
      const code = params.get("code");
      const description =
        params.get("error_description") || hash.get("error_description");

      if (description) {
        setError(description);
        return;
      }

      if (accessToken && refreshToken) {
        const { error: sessionError } = await supabase.auth.setSession({
          access_token: accessToken,
          refresh_token: refreshToken,
        });
        if (sessionError) {
          setError(sessionError.message);
          return;
        }
      } else if (code) {
        const { error: exchangeError } =
          await supabase.auth.exchangeCodeForSession(code);
        if (exchangeError) {
          setError(exchangeError.message);
          return;
        }
      } else {
        setError("This sign-in link is missing its credentials or has expired.");
        return;
      }

      if (!cancelled) {
        window.history.replaceState({}, "", "/auth/magic");
        window.location.replace("/dashboard");
      }
    }

    void finish();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main className="flex min-h-screen items-center justify-center p-5">
      <div className="w-full max-w-[420px] rounded-[22px] border border-line bg-surface p-7 shadow-card">
        <Wordmark />
        <div className="mt-8">
          {error ? (
            <>
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-soft text-red">
                <AlertCircle size={18} />
              </div>
              <h1 className="mt-4 text-[30px] leading-none tracking-[-0.04em] text-ink">
                Link expired
              </h1>
              <p className="mt-3 text-xs leading-relaxed text-muted">{error}</p>
              <Link href="/login" className="mt-5 inline-block">
                <Button variant="primary">Back to sign in</Button>
              </Link>
            </>
          ) : (
            <>
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-sage-soft text-sage">
                <Loader2 size={18} className="animate-spin" />
              </div>
              <h1 className="mt-4 text-[30px] leading-none tracking-[-0.04em] text-ink">
                Signing you in
              </h1>
              <p className="mt-3 text-xs leading-relaxed text-muted">
                Opening your private workspace. This only takes a moment.
              </p>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
