"use client";

import Link from "next/link";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  CalendarDays,
  Check,
  ShieldCheck,
} from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { Wordmark } from "@/components/logo";
import { useData } from "@/lib/store";
import type { FlowLane } from "@/lib/types";
import { cn } from "@/lib/utils";

const DEMO_LANES: FlowLane[] = [
  {
    category: "on_campus",
    counts: {
      applied: 12,
      nextRounds: 8,
      interview: 5,
      offered: 2,
      notOffered: 6,
      inProgress: 4,
      withdrawn: 0,
      accepted: 1,
      declined: 1,
      offerPending: 0,
      notOfferedBreakdown: { rejected: 4, noResponse: 0, notShortlisted: 2 },
    },
  },
  {
    category: "off_campus",
    counts: {
      applied: 18,
      nextRounds: 9,
      interview: 6,
      offered: 3,
      notOffered: 8,
      inProgress: 5,
      withdrawn: 2,
      accepted: 2,
      declined: 1,
      offerPending: 0,
      notOfferedBreakdown: { rejected: 3, noResponse: 5, notShortlisted: 0 },
    },
  },
];

const NAV = [
  { href: "#offer", label: "What it does" },
  { href: "#rounds", label: "Rounds" },
  { href: "#privacy", label: "Privacy" },
];

const TRACKS = [
  {
    number: "01",
    title: "Shortlist first.",
    label: "On-campus",
    color: "border-blue",
    labelColor: "text-blue",
    copy: "Neopat listings, the shortlist gate, and company-specific rounds. If the ID is not on the list, the track closes cleanly.",
    rows: ["Shortlist gate", "Company-specific rounds", "Campus outcomes"],
    offset: false,
  },
  {
    number: "02",
    title: "Signal, then silence.",
    label: "Off-campus",
    color: "border-violet",
    labelColor: "text-violet",
    copy: "LinkedIn, Naukri, Wellfound, YC, referrals, and company sites. Track the response, the rounds, and the silence.",
    rows: ["Platform source", "Email outcomes", "No-response tracking"],
    offset: true,
  },
];

const ROUND_STEPS = [
  {
    number: "01",
    title: "Shortlist result",
    body: "Selected or not, recorded as the first gate. No later round is implied if the gate did not open.",
    tags: ["Neopat", "ID list"],
  },
  {
    number: "02",
    title: "Online assessments",
    body: "One OA, two OAs, or none at all. Each assessment is its own entry with its own outcome.",
    tags: ["OA 1", "OA 2", "Pending"],
  },
  {
    number: "03",
    title: "Interviews",
    body: "Technical, managerial, and HR rounds in the order they actually happened, including repeats.",
    tags: ["Technical", "Managerial", "HR"],
  },
  {
    number: "04",
    title: "The outcome",
    body: "Offer, rejection, withdrawal, or silence. The tracker keeps the difference visible.",
    tags: ["Offer", "Rejected", "No response"],
  },
];

const SIGNALS = [
  { label: "Interview call rate", value: "57%", width: "57%" },
  { label: "Offer conversion", value: "29%", width: "29%" },
  { label: "Round pass rate", value: "67%", width: "67%" },
];

function CtaLink({
  href,
  children,
  variant = "solid",
  className,
}: {
  href: string;
  children: React.ReactNode;
  variant?: "solid" | "text";
  className?: string;
}) {
  if (variant === "text") {
    return (
      <Link
        href={href}
        className={cn(
          "group inline-flex items-center gap-1.5 text-[13px] font-bold text-ink transition hover:text-blue",
          className,
        )}
      >
        {children}
      </Link>
    );
  }

  return (
    <Link
      href={href}
      className={cn(
        "inline-flex h-11 items-center justify-center gap-2 rounded-full bg-blue px-5 text-sm font-semibold text-white transition-[background-color,transform] duration-200 hover:-translate-y-0.5 hover:bg-blue-2 dark:bg-white dark:text-black dark:hover:bg-[#e5e5e5]",
        className,
      )}
    >
      {children}
    </Link>
  );
}

function SeasonCanvas() {
  return (
    <div className="mx-auto mt-14 max-w-[1120px]">
      <div className="overflow-hidden rounded-[22px] border border-line bg-surface shadow-card">
        <div className="flex items-center justify-between gap-4 bg-[#1746c7] px-5 py-3 text-white dark:border-b dark:border-white/10 dark:bg-[#141414]">
          <div className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.14em]">
            <span className="h-1.5 w-1.5 rounded-full bg-white/70" />
            Season canvas
          </div>
          <span className="rounded-full border border-white/20 px-2 py-0.5 font-mono text-[8px] uppercase tracking-[0.12em] text-white/60">
            Preview
          </span>
        </div>

        <div className="grid lg:grid-cols-[1fr_280px]">
          <div className="p-5 sm:p-7">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-faint">
                  Placement flow
                </p>
                <p className="mt-1 font-display text-[26px] leading-none text-ink">
                  A season at a glance
                </p>
              </div>
              <span className="hidden font-mono text-[9px] uppercase tracking-[0.1em] text-faint sm:inline">
                Cumulative reach
              </span>
            </div>

            <div className="mt-6 space-y-5">
              {DEMO_LANES.map((lane) => {
                const color =
                  lane.category === "on_campus" ? "var(--blue)" : "var(--violet)";
                const label =
                  lane.category === "on_campus" ? "On-campus" : "Off-campus";
                const stages = [
                  { label: "Applied", count: lane.counts.applied },
                  { label: "Next", count: lane.counts.nextRounds },
                  { label: "Interview", count: lane.counts.interview },
                  { label: "Offer", count: lane.counts.offered },
                ];
                return (
                  <div key={lane.category}>
                    <div className="flex items-center gap-2">
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ background: color }}
                      />
                      <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted">
                        {label}
                      </span>
                      <span className="ml-auto font-mono text-[9px] text-faint">
                        {lane.counts.applied} applied
                      </span>
                    </div>
                    <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {stages.map((stage) => (
                        <div
                          key={stage.label}
                          className="rounded-xl border border-line bg-surface-2/40 px-3 py-2.5"
                        >
                          <p className="font-mono text-[8px] uppercase tracking-[0.1em] text-faint">
                            {stage.label}
                          </p>
                          <p className="mt-1 font-display text-[24px] leading-none text-ink">
                            {stage.count}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <aside className="border-t border-line bg-surface-2/35 p-5 lg:border-l lg:border-t-0">
            <div className="flex items-center justify-between">
              <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-faint">
                This week
              </p>
              <CalendarDays size={13} className="text-faint" />
            </div>
            <div className="mt-3 space-y-2">
              <div className="rounded-xl border border-line bg-surface px-3 py-3">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-semibold text-ink">2 interviews</p>
                  <span className="h-1.5 w-1.5 rounded-full bg-blue" />
                </div>
                <p className="mt-0.5 font-mono text-[8px] uppercase tracking-[0.08em] text-faint">
                  Next 7 days
                </p>
              </div>
              <div className="rounded-xl border border-line bg-surface px-3 py-3">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-semibold text-ink">1 offer</p>
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald" />
                </div>
                <p className="mt-0.5 font-mono text-[8px] uppercase tracking-[0.08em] text-faint">
                  Waiting on you
                </p>
              </div>
            </div>
            <div className="mt-5 border-t border-line pt-4">
              <p className="text-[10px] leading-relaxed text-muted">
                A private snapshot of both pipelines, without the spreadsheet.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

export function LandingPage() {
  const { hydrated, sessionEmail } = useData();
  const signedIn = hydrated && Boolean(sessionEmail);
  const openHref = signedIn ? "/dashboard" : "/login";
  const openLabel = signedIn ? "Open dashboard" : "Sign in to Offerly";

  return (
    <div className="min-h-screen">
      <div className="page-grain" aria-hidden="true" />

      <header className="sticky top-0 z-40 border-b border-line bg-bg/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1180px] items-center justify-between gap-6 px-5 sm:px-8">
          <Link href="/" aria-label="Offerly home">
            <Wordmark />
          </Link>

          <nav className="hidden items-center gap-7 md:flex" aria-label="Main navigation">
            {NAV.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-[12px] font-bold text-muted transition hover:text-ink"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link
              href={openHref}
              className="group inline-flex items-center gap-1.5 text-[12px] font-extrabold text-ink"
            >
              {signedIn ? "Dashboard" : "Sign in"}
              <ArrowUpRight
                size={13}
                className="transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section className="relative overflow-hidden">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(48%_48%_at_50%_0%,rgba(47,107,255,0.13),transparent_70%)] dark:bg-[radial-gradient(48%_48%_at_50%_0%,rgba(255,255,255,0.06),transparent_70%)]" />
          <div className="relative mx-auto max-w-[1180px] px-5 pb-16 pt-16 sm:px-8 sm:pt-24">
            <div className="mx-auto max-w-[940px] text-center">
              <div className="inline-flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                <span className="h-3 w-px bg-blue" />
                A private placement tracker
                <span className="h-3 w-px bg-blue" />
              </div>

              <h1 className="mt-6 font-display text-[54px] leading-[0.9] tracking-[-0.055em] text-ink sm:text-[80px] lg:text-[104px]">
                The whole season,
                <br />
                in one{" "}
                <span className="serif-em text-blue dark:text-[#a3a3a3]">clear</span>{" "}
                view.
              </h1>

              <p className="mx-auto mt-6 max-w-[560px] text-[15px] leading-[1.75] text-muted sm:text-[17px]">
                Keep on-campus and off-campus applications apart, log every
                shortlist and round, and see exactly where the season is moving.
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
                <CtaLink href={openHref}>
                  {openLabel}
                  <ArrowUpRight size={15} />
                </CtaLink>
                <a
                  href="#offer"
                  className="group inline-flex items-center gap-1.5 text-[13px] font-bold text-ink transition hover:text-blue"
                >
                  See how it works
                  <ArrowDownRight
                    size={14}
                    className="transition group-hover:translate-y-0.5 group-hover:translate-x-0.5"
                  />
                </a>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 font-mono text-[9px] uppercase tracking-[0.1em] text-faint">
                <span>Private workspace</span>
                <span className="text-line-strong">/</span>
                <span>Row-level security</span>
                <span className="text-line-strong">/</span>
                <span>No public signup</span>
              </div>
            </div>

            <SeasonCanvas />
          </div>
        </section>

        <section id="offer" className="scroll-mt-20 border-t border-line">
          <div className="mx-auto max-w-[1180px] px-5 py-16 sm:px-8 sm:py-24">
            <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
              <div className="h-fit lg:sticky lg:top-24">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-blue">
                  01 / The desk
                </p>
                <h2 className="mt-4 font-display text-[42px] leading-[0.98] tracking-[-0.045em] text-ink sm:text-[56px]">
                  Two tracks.
                  <br />
                  <span className="serif-em text-muted">No overlap.</span>
                </h2>
                <p className="mt-5 max-w-[360px] text-[14px] leading-[1.7] text-muted">
                  Campus placements and independent applications behave
                  differently. Offerly keeps them apart without making you manage
                  two tools.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {TRACKS.map((track) => (
                  <article
                    key={track.label}
                    className={cn(
                      "border-t-2 pt-5",
                      track.color,
                      track.offset && "sm:mt-10",
                    )}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p
                          className={cn(
                            "font-mono text-[9px] uppercase tracking-[0.12em]",
                            track.labelColor,
                          )}
                        >
                          {track.label}
                        </p>
                        <h3 className="mt-3 font-display text-[30px] leading-none text-ink">
                          {track.title}
                        </h3>
                      </div>
                      <span className="font-display text-[52px] leading-none text-ink/10">
                        {track.number}
                      </span>
                    </div>
                    <p className="mt-4 text-[13px] leading-[1.7] text-muted">
                      {track.copy}
                    </p>
                    <ul className="mt-6 border-t border-line">
                      {track.rows.map((row) => (
                        <li
                          key={row}
                          className="flex items-center justify-between border-b border-line py-2.5 text-[11px] text-muted"
                        >
                          {row}
                          <ArrowRight size={11} className="text-faint" />
                        </li>
                      ))}
                    </ul>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section
          id="rounds"
          className="scroll-mt-20 border-y border-line bg-surface-2/40"
        >
          <div className="mx-auto max-w-[1180px] px-5 py-16 sm:px-8 sm:py-24">
            <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-blue">
                  02 / Rounds
                </p>
                <h2 className="mt-4 font-display text-[42px] leading-[0.98] tracking-[-0.045em] text-ink sm:text-[56px]">
                  A season,
                  <br />
                  <span className="serif-em text-muted">round by round.</span>
                </h2>
                <p className="mt-5 max-w-[420px] text-[14px] leading-[1.7] text-muted">
                  No fixed template. Log the round that actually happened, then
                  move on.
                </p>

                <div className="relative mt-10 border-l border-line pl-6">
                  {ROUND_STEPS.map((step) => (
                    <div key={step.number} className="relative pb-8 last:pb-0">
                      <span className="absolute -left-[31px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-bg bg-blue" />
                      <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-faint">
                        {step.number}
                      </p>
                      <h3 className="mt-1 text-[15px] font-extrabold text-ink">
                        {step.title}
                      </h3>
                      <p className="mt-1 text-[12.5px] leading-relaxed text-muted">
                        {step.body}
                      </p>
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {step.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full border border-line bg-surface/70 px-2.5 py-1 font-mono text-[8px] uppercase tracking-[0.08em] text-muted"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="h-fit lg:sticky lg:top-24">
                <div className="rounded-[18px] border border-line bg-surface p-6 shadow-card">
                  <div className="flex items-center justify-between">
                    <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-faint">
                      What it gives back
                    </p>
                    <BarChart3 size={14} className="text-faint" />
                  </div>
                  <div className="mt-5 space-y-4">
                    {SIGNALS.map((signal) => (
                      <div key={signal.label}>
                        <div className="flex items-end justify-between gap-3">
                          <p className="text-[11px] text-muted">{signal.label}</p>
                          <p className="font-display text-[18px] leading-none text-ink">
                            {signal.value}
                          </p>
                        </div>
                        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-2">
                          <div
                            className="h-full rounded-full bg-blue"
                            style={{ width: signal.width }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                  <p className="mt-5 border-t border-line pt-4 text-[11px] leading-relaxed text-muted">
                    Not a dashboard to feed. A read on where the season is
                    actually moving.
                  </p>
                </div>
                <div className="mt-3 flex items-center gap-2 px-1 text-[10px] text-faint">
                  <Check size={12} className="text-blue" />
                  Definitions stay visible on hover.
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="privacy" className="scroll-mt-20 relative overflow-hidden bg-[#1746c7] text-white dark:border-y dark:border-white/10 dark:bg-[#0d0d0d]">
          <div className="login-grid absolute inset-0 opacity-20" />
          <div className="relative mx-auto max-w-[1180px] px-5 py-16 sm:px-8 sm:py-20">
            <div className="grid gap-8 lg:grid-cols-[1fr_0.8fr] lg:items-center">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/55">
                  03 / Privacy
                </p>
                <h2 className="mt-4 max-w-[560px] font-display text-[42px] leading-[1] tracking-[-0.045em] text-white sm:text-[56px]">
                  Private is the default.
                </h2>
                <p className="mt-4 max-w-[480px] text-[14px] leading-[1.7] text-white/65">
                  Every application and round is protected by Supabase row-level
                  security. Access is invite-only, and each workspace stays
                  isolated.
                </p>
              </div>
              <div className="rounded-[18px] border border-white/20 bg-white/10 p-5">
                <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-white/55">
                  The rule
                </p>
                <p className="mt-3 font-mono text-[13px] text-white">
                  auth.uid() = user_id
                </p>
                <p className="mt-2 text-[11px] leading-relaxed text-white/55">
                  Enforced in Postgres, not just hidden in the interface.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <span className="rounded-full border border-white/20 px-2.5 py-1 font-mono text-[8px] uppercase tracking-[0.08em] text-white/70">
                    RLS on every row
                  </span>
                  <span className="rounded-full border border-white/20 px-2.5 py-1 font-mono text-[8px] uppercase tracking-[0.08em] text-white/70">
                    No public signup
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="border-t border-line">
          <div className="mx-auto max-w-[1180px] px-5 py-16 sm:px-8 sm:py-24">
            <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
              <div className="h-fit lg:sticky lg:top-24">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-blue">
                  04 / How it works
                </p>
                <h2 className="mt-4 font-display text-[42px] leading-[0.98] tracking-[-0.045em] text-ink sm:text-[56px]">
                  Log it once.
                  <br />
                  <span className="serif-em text-muted">Read it clearly.</span>
                </h2>
                <p className="mt-5 max-w-[360px] text-[14px] leading-[1.7] text-muted">
                  Designed to be logged in seconds and read in one glance. The
                  point is not to feed a dashboard.
                </p>
              </div>

              <div className="border-t border-line">
                {[
                  {
                    number: "01",
                    title: "Log the opportunity",
                    body: "Pick a company, add the role, source, date, and whether it is on-campus or off-campus.",
                  },
                  {
                    number: "02",
                    title: "Record the shortlist and rounds",
                    body: "Mark the gate, then add OAs, screening calls, technical rounds, HR, or anything else as they happen.",
                  },
                  {
                    number: "03",
                    title: "Read the pattern",
                    body: "See where applications stop moving, which sources answer, and whether the interview rate is improving.",
                  },
                ].map((step) => (
                  <div
                    key={step.number}
                    className="grid grid-cols-[42px_1fr] gap-4 border-b border-line py-6 sm:grid-cols-[56px_1fr]"
                  >
                    <span className="font-display text-[30px] leading-none text-blue">
                      {step.number}
                    </span>
                    <div>
                      <h3 className="text-[15px] font-extrabold text-ink">
                        {step.title}
                      </h3>
                      <p className="mt-1 max-w-[520px] text-[12.5px] leading-relaxed text-muted">
                        {step.body}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="border-t border-line">
          <div className="mx-auto max-w-[1180px] px-5 py-20 text-center sm:px-8">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-faint">
              Ready when you are
            </p>
            <h2 className="mx-auto mt-4 max-w-[700px] font-display text-[42px] leading-[1] tracking-[-0.045em] text-ink sm:text-[58px]">
              See your season clearly.
            </h2>
            <p className="mx-auto mt-4 max-w-[430px] text-[14px] leading-relaxed text-muted">
              Sign in to your private workspace. Your data stays yours.
            </p>
            <div className="mt-7 flex justify-center">
              <CtaLink href={openHref}>
                {openLabel}
                <ArrowUpRight size={15} />
              </CtaLink>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-[1180px] flex-col gap-4 px-5 py-7 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div className="flex items-center gap-4">
            <Wordmark />
            <span className="hidden h-4 w-px bg-line sm:block" />
            <p className="text-[10.5px] text-faint">A private placement tracker.</p>
          </div>
          <div className="flex items-center gap-5 font-mono text-[9px] uppercase tracking-[0.1em] text-muted">
            <a href="#offer" className="transition hover:text-ink">
              What it does
            </a>
            <a href="#privacy" className="transition hover:text-ink">
              Privacy
            </a>
            <Link href={openHref} className="transition hover:text-ink">
              {signedIn ? "Dashboard" : "Sign in"}
            </Link>
            <ThemeToggle />
          </div>
        </div>
        <div className="mx-auto flex max-w-[1180px] flex-col gap-2 border-t border-line px-5 py-4 font-mono text-[8.5px] uppercase tracking-[0.1em] text-faint sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <span>© 2026 Offerly.</span>
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck size={10} /> Private by design
          </span>
        </div>
      </footer>
    </div>
  );
}
