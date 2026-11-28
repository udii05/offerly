"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Wordmark } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button, Input } from "@/components/ui";
import { useData } from "@/lib/store";

const PREVIEW_EMAIL = "demo.one@offerly.local";
const PREVIEW_PASSWORD = "offerly123";

export default function LoginPage() {
  const router = useRouter();
  const { hydrated, sessionEmail, signIn, mode } = useData();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (hydrated && sessionEmail) router.replace("/dashboard");
  }, [hydrated, sessionEmail, router]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setPending(true);
    try {
      const result = await signIn(email, password);
      if (result.error) {
        setError(result.error);
        return;
      }
      router.replace("/dashboard");
    } catch (submitError) {
      setError(
        submitError instanceof Error ? submitError.message : "Could not sign in.",
      );
    } finally {
      setPending(false);
    }
  }

  function fillPreviewAccount() {
    setEmail(PREVIEW_EMAIL);
    setPassword(PREVIEW_PASSWORD);
    setError(null);
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden p-4 sm:p-6">
      <div className="page-grain" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_60%_at_50%_-10%,rgba(47,107,255,0.13),transparent_65%),radial-gradient(45%_45%_at_100%_100%,rgba(91,108,255,0.1),transparent_60%)] dark:bg-[radial-gradient(60%_60%_at_50%_-10%,rgba(255,255,255,0.07),transparent_65%),radial-gradient(45%_45%_at_100%_100%,rgba(255,255,255,0.04),transparent_60%)]" />
      <div className="absolute right-4 top-4 z-20 sm:right-6 sm:top-6">
        <ThemeToggle />
      </div>
      <div className="animate-rise relative grid w-full max-w-[1080px] overflow-hidden rounded-[26px] border border-line bg-surface shadow-float md:grid-cols-[1.04fr_0.96fr]">
        <section className="relative hidden min-h-[640px] flex-col justify-between overflow-hidden bg-[#0b1626] p-10 text-white dark:bg-[#0a0a0a] md:flex">
          <div className="login-grid absolute inset-0 opacity-60" />
          <div className="tinted-emerald absolute inset-0 opacity-50" />
          <div className="relative z-10">
            <Link href="/" aria-label="Back to Offerly home">
              <Wordmark className="[&_span:last-child]:text-white" />
            </Link>
            <div className="mt-24 max-w-sm">
              <div className="flex items-center gap-2.5">
                <span
                  className="h-[7px] w-[7px] rounded-full"
                  style={{
                    background: "var(--panel-accent)",
                    boxShadow: "0 0 0 4px var(--panel-accent-soft)",
                  }}
                />
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/45">
                  Private placement workspace
                </span>
              </div>
              <h1 className="mt-5 text-[52px] leading-[0.95] tracking-[-0.045em] text-white">
                Every round.
                <br />
                <span className="serif-em text-[var(--panel-accent)]">One clear view.</span>
              </h1>
              <p className="mt-5 max-w-xs text-sm leading-relaxed text-white/55">
                Keep every application, shortlist, interview, and offer in one
                quiet, private place.
              </p>
            </div>
          </div>

          <div className="relative z-10">
            <div className="mb-8 flex items-center gap-3">
              {["Applied", "Next", "Interview", "Offer"].map((label, index) => (
                <div key={label} className="flex items-center gap-3">
                  <div className="flex flex-col items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{
                        background:
                          index === 0
                            ? "var(--panel-accent)"
                            : index === 1
                              ? "var(--panel-accent-2)"
                              : index === 2
                                ? "var(--panel-accent-3)"
                                : "#f5f9ff",
                        opacity: 1 - index * 0.12,
                      }}
                    />
                    <span className="font-mono text-[8.5px] uppercase tracking-[0.12em] text-white/30">
                      {label}
                    </span>
                  </div>
                  {index < 3 ? (
                    <span className="mb-5 h-px w-7 bg-white/15 sm:w-10" />
                  ) : null}
                </div>
              ))}
            </div>
            <p className="max-w-xs text-[11px] leading-relaxed text-white/30">
              Private by default. Access is invite-only.
            </p>
          </div>
        </section>

        <section className="flex flex-col justify-center px-6 py-10 sm:px-10 md:px-12">
          <div className="mb-8 flex items-center justify-between md:hidden">
            <Link href="/" aria-label="Back to Offerly home">
              <Wordmark />
            </Link>
            <span className="text-[10px] text-faint">Private</span>
          </div>
          <div className="mx-auto w-full max-w-[360px]">
            <Link
              href="/"
              className="mb-7 inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-muted transition hover:text-ink"
            >
              <ArrowLeft size={12} />
              Back to home
            </Link>
            <div className="mb-8">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-faint">
                Welcome back
              </p>
              <h2 className="mt-2 text-[42px] leading-[1] tracking-[-0.045em] text-ink">
                Sign in
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-muted">
                Use your private Offerly account to open your workspace.
              </p>
            </div>

            <form onSubmit={submit} className="space-y-4">
              <div>
                <label
                  htmlFor="email"
                  className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.12em] text-muted"
                >
                  Email
                </label>
                <div className="relative">
                  <Mail
                    size={15}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint"
                  />
                  <Input
                    id="email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="you@example.com"
                    className="pl-9"
                    required
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.12em] text-muted"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock
                    size={15}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint"
                  />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Your password"
                    className="pl-9 pr-10"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-faint transition hover:bg-surface-2 hover:text-muted"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
              </div>

              {error ? (
                <p className="rounded-xl border border-red/20 bg-red-soft px-3 py-2 text-xs text-red">
                  {error}
                </p>
              ) : null}

              <Button
                type="submit"
                variant="primary"
                size="lg"
                className="w-full"
                disabled={pending}
              >
                {pending ? "Opening..." : "Open my workspace"}
                <ArrowUpRight size={15} />
              </Button>
            </form>

            {mode === "local" ? (
              <div className="mt-7 rounded-2xl border border-line bg-surface-2/60 p-3.5">
                <div className="mb-2.5 flex items-center gap-2">
                  <Sparkles size={13} className="text-blue" />
                  <p className="text-[11px] font-semibold text-ink">Local preview</p>
                </div>
                <button
                  type="button"
                  onClick={fillPreviewAccount}
                  className="group flex w-full items-center justify-between gap-3 rounded-xl border border-line bg-surface px-3 py-2.5 text-left transition hover:border-blue/30 hover:bg-blue-soft/30"
                >
                  <span>
                    <span className="block text-xs font-semibold text-ink">
                      Use the preview account
                    </span>
                    <span className="mt-0.5 block font-mono text-[9px] text-faint">
                      sample data · stays in this browser
                    </span>
                  </span>
                  <ArrowUpRight
                    size={13}
                    className="shrink-0 text-faint transition group-hover:text-blue"
                  />
                </button>
                <p className="mt-2.5 font-mono text-[9px] leading-relaxed text-faint">
                  Preview password:{" "}
                  <span className="text-muted">{PREVIEW_PASSWORD}</span>
                </p>
              </div>
            ) : (
              <div className="mt-7 rounded-2xl border border-blue/15 bg-blue-soft/30 p-3.5">
                <div className="mb-2 flex items-center gap-2">
                  <ShieldCheck size={13} className="text-blue" />
                  <p className="text-[11px] font-semibold text-blue">
                    Private workspace
                  </p>
                </div>
                <p className="text-[10px] leading-relaxed text-muted">
                  Sign in with the private email and password created for your
                  account. Access is invite-only.
                </p>
              </div>
            )}

            <div className="mt-6 flex items-center justify-center gap-4 font-mono text-[9px] uppercase tracking-[0.1em] text-faint">
              <span>Private workspace</span>
              <span className="h-1 w-1 rounded-full bg-line-strong" />
              <span>On-campus &amp; off-campus</span>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
