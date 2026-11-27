"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  BriefcaseBusiness,
  Check,
  GitBranch,
  LayoutDashboard,
  ListChecks,
  LockKeyhole,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
} from "lucide-react";
import { PlacementFlow } from "@/components/placement-flow";
import { ThemeToggle } from "@/components/theme-toggle";
import { Wordmark } from "@/components/logo";
import { Badge } from "@/components/ui";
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
  { href: "#features", label: "Features" },
  { href: "#flow", label: "Placement flow" },
  { href: "#privacy", label: "Privacy" },
];

const MARQUEE = [
  "On-campus",
  "Off-campus",
  "Shortlists",
  "Online assessments",
  "Technical rounds",
  "HR rounds",
  "Interview calls",
  "Offers",
];

function CtaLink({
  href,
  children,
  variant = "solid",
  className,
}: {
  href: string;
  children: React.ReactNode;
  variant?: "solid" | "dark" | "ghost";
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex h-11 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold transition-[background-color,transform,border-color] duration-200 hover:-translate-y-0.5",
        variant === "solid" && "bg-blue text-white hover:bg-blue-2",
        variant === "dark" && "bg-ink text-bg hover:opacity-90",
        variant === "ghost" &&
          "border border-line-strong bg-surface/60 text-ink hover:bg-surface-2",
        className,
      )}
    >
      {children}
    </Link>
  );
}

function MiniFlowDark() {
  return (
    <div className="space-y-2">
      {DEMO_LANES.map((lane) => {
        const color = lane.category === "on_campus" ? "#7fa6ff" : "#a4afff";
        const stages = [
          { label: "Applied", count: lane.counts.applied },
          { label: "Next", count: lane.counts.nextRounds },
          { label: "Interview", count: lane.counts.interview },
          { label: "Offer", count: lane.counts.offered },
        ];
        return (
          <div
            key={lane.category}
            className="rounded-xl border border-white/10 bg-white/[0.035] p-2.5"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ background: color }}
                />
                <span className="font-mono text-[8px] font-medium uppercase tracking-[0.14em] text-white/45">
                  {lane.category === "on_campus" ? "On-campus" : "Off-campus"}
                </span>
              </div>
              <span className="font-mono text-[8px] text-white/25">
                {lane.counts.applied} applied
              </span>
            </div>
            <div className="mt-2 flex items-center gap-1">
              {stages.map((stage, index) => (
                <div key={stage.label} className="flex min-w-0 flex-1 items-center gap-1">
                  <div className="min-w-0 flex-1 rounded-lg border border-white/10 bg-[#0f1b2d] px-2 py-1.5">
                    <p className="truncate font-mono text-[6.5px] uppercase tracking-[0.1em] text-white/30">
                      {stage.label}
                    </p>
                    <p
                      className="mt-0.5 font-display text-[16px] leading-none text-white"
                      style={{ fontFamily: "var(--font-instrument)" }}
                    >
                      {stage.count}
                    </p>
                  </div>
                  {index < stages.length - 1 ? (
                    <ArrowRight size={8} className="shrink-0 text-white/20" />
                  ) : null}
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function HeroConsole() {
  return (
    <div className="relative">
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="h-[430px] w-[430px] rounded-full border border-line/60" />
        <div className="absolute h-[320px] w-[320px] rounded-full border border-dashed border-line/50" />
        <div className="absolute h-[210px] w-[210px] rounded-full border border-line/40" />
        <span className="absolute right-[9%] top-[10%] h-2 w-2 rounded-full bg-blue shadow-[0_0_0_5px_rgba(47,107,255,0.12)]" />
        <span className="absolute bottom-[13%] left-[7%] h-1.5 w-1.5 rounded-full bg-violet" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[600px] rotate-[-1deg] overflow-hidden rounded-[18px] border border-white/10 bg-[#0b1626] text-white shadow-float transition-transform duration-500 hover:rotate-0 hover:-translate-y-1">
        <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
          <div className="flex gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-[#ff6b5e]" />
            <span className="h-1.5 w-1.5 rounded-full bg-[#f6c453]" />
            <span className="h-1.5 w-1.5 rounded-full bg-[#8fd36b]" />
          </div>
          <span className="flex flex-1 items-center justify-center gap-1 rounded-md border border-white/10 bg-white/[0.03] px-2 py-1 font-mono text-[8px] text-white/30">
            <LockKeyhole size={9} />
            offerly / dashboard
          </span>
          <span className="inline-flex items-center gap-1.5 font-mono text-[8px] uppercase tracking-[0.1em] text-[#7fa6ff]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#7fa6ff]" />
            synced
          </span>
        </div>

        <div className="grid min-h-[330px] grid-cols-[120px_minmax(0,1fr)]">
          <aside className="border-r border-white/10 p-3">
            <div className="mb-4 flex items-center gap-2 text-[10px] font-extrabold tracking-[-0.04em] text-white">
              <span className="flex h-5 w-5 items-center justify-center rounded-[6px] bg-[#2f6bff]">
                <Sparkles size={10} />
              </span>
              Offerly
            </div>
            {[
              { icon: LayoutDashboard, label: "Dashboard", active: true },
              { icon: BriefcaseBusiness, label: "Applications" },
              { icon: BarChart3, label: "Analytics" },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className={cn(
                    "mb-1 flex items-center gap-2 rounded-md px-2 py-1.5 font-mono text-[7.5px]",
                    item.active
                      ? "bg-[#2f6bff]/15 text-[#9fbcff]"
                      : "text-white/35",
                  )}
                >
                  <Icon size={10} />
                  {item.label}
                </div>
              );
            })}
            <div className="mt-6 border-t border-white/10 pt-3">
              <p className="font-mono text-[6.5px] uppercase tracking-[0.12em] text-white/25">
                Workspace
              </p>
              <p className="mt-1 text-[8px] text-white/45">Private by default</p>
            </div>
          </aside>

          <div className="p-3.5">
            <div className="mb-2.5 flex items-end justify-between">
              <div>
                <p className="font-mono text-[7px] uppercase tracking-[0.14em] text-white/30">
                  Season overview
                </p>
                <p
                  className="mt-1 text-[18px] leading-none text-white"
                  style={{ fontFamily: "var(--font-instrument)" }}
                >
                  Placement flow
                </p>
              </div>
              <span className="rounded-full border border-[#2f6bff]/25 bg-[#2f6bff]/10 px-2 py-0.5 font-mono text-[6.5px] uppercase tracking-[0.1em] text-[#9fbcff]">
                Private
              </span>
            </div>

            <div className="mb-2 grid grid-cols-3 gap-1.5">
              {[
                { label: "Applications", value: "30" },
                { label: "Interview rate", value: "37%" },
                { label: "Offers", value: "5" },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-lg border border-white/10 bg-[#0f1b2d] px-2 py-1.5"
                >
                  <p className="font-mono text-[6px] uppercase tracking-[0.1em] text-white/30">
                    {stat.label}
                  </p>
                  <p
                    className="mt-1 text-[17px] leading-none text-white"
                    style={{ fontFamily: "var(--font-instrument)" }}
                  >
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>

            <MiniFlowDark />

            <div className="mt-2 flex items-center justify-between rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1.5">
              <span className="inline-flex items-center gap-1.5 font-mono text-[6.5px] text-white/35">
                <span className="h-1.5 w-1.5 rounded-full bg-[#7fa6ff]" />
                Latest: offer accepted
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono text-[6.5px] text-white/25">
                Next: HR round <ArrowUpRight size={8} />
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="absolute -left-4 top-[12%] z-20 hidden items-center gap-2 rounded-xl border border-line bg-surface px-3 py-2 shadow-card sm:flex float-slow">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-soft text-blue">
          <Check size={11} />
        </span>
        <div>
          <p className="text-[10px] font-semibold text-ink">Shortlist passed</p>
          <p className="font-mono text-[7px] uppercase tracking-[0.1em] text-faint">
            rounds unlocked
          </p>
        </div>
      </div>

      <div className="absolute -right-3 bottom-[10%] z-20 hidden items-center gap-2 rounded-xl border border-line bg-surface px-3 py-2 shadow-card sm:flex float-slow [animation-delay:600ms]">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue text-white">
          <Target size={11} />
        </span>
        <div>
          <p className="text-[10px] font-semibold text-ink">Offer tracked</p>
          <p className="font-mono text-[7px] uppercase tracking-[0.1em] text-faint">
            accepted
          </p>
        </div>
      </div>
    </div>
  );
}

function Hero() {
  const { hydrated, sessionEmail } = useData();
  const signedIn = hydrated && Boolean(sessionEmail);
  const openHref = signedIn ? "/dashboard" : "/login";
  const openLabel = signedIn ? "Open dashboard" : "Sign in to Offerly";

  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(55%_55%_at_18%_0%,rgba(47,107,255,0.14),transparent_65%),radial-gradient(45%_45%_at_100%_20%,rgba(91,108,255,0.1),transparent_65%)]" />
      <div className="mx-auto w-full max-w-[1180px] px-5 sm:px-8 relative grid items-center gap-12 pb-14 pt-14 lg:grid-cols-[minmax(0,0.94fr)_minmax(0,1.06fr)] lg:gap-14 lg:pb-20 lg:pt-20">
        <div className="animate-rise min-w-0">
          <div className="flex items-center gap-2.5">
            <span className="h-[7px] w-[7px] rounded-full bg-blue shadow-[0_0_0_4px_rgba(47,107,255,0.14)]" />
            <span className="font-mono text-[10.5px] font-medium uppercase tracking-[0.16em] text-ink-2">
              A private placement tracker
            </span>
          </div>

          <h1 className="mt-6 max-w-[650px] font-display text-[58px] font-normal leading-[0.92] tracking-[-0.05em] text-ink sm:text-[78px] lg:text-[92px]">
            Every round.
            <br />
            One <span className="hero-em">clear</span> view.
          </h1>

          <p className="mt-6 max-w-[540px] text-[16px] leading-[1.7] text-ink-2 sm:text-[18px]">
            Offerly keeps on-campus and off-campus applications apart, records
            every shortlist, OA, and interview, and turns the season into one calm,
            private view.
          </p>

          <div className="mt-8 flex flex-wrap gap-2.5">
            <CtaLink href={openHref}>
              {openLabel}
              <ArrowUpRight size={15} />
            </CtaLink>
            <a
              href="#flow"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-line-strong bg-surface/60 px-5 text-sm font-semibold text-ink transition hover:-translate-y-0.5 hover:bg-surface-2"
            >
              See the flow
              <ArrowDownRight size={15} />
            </a>
          </div>

          <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-[12px] font-semibold text-muted">
            <span className="inline-flex items-center gap-1.5">
              <Check size={13} className="text-blue" />
              Private workspace
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check size={13} className="text-blue" />
              No public signup
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check size={13} className="text-blue" />
              Row-level security
            </span>
          </div>

          <div className="mt-9 grid max-w-[520px] grid-cols-3 border-y border-line">
            {[
              { value: "211", label: "companies seeded" },
              { value: "1", label: "private workspace" },
              { value: "0", label: "shared lists" },
            ].map((stat, index) => (
              <div
                key={stat.label}
                className={cn("py-4", index > 0 && "border-l border-line pl-5")}
              >
                <strong
                  className="block text-[32px] leading-none text-ink"
                  style={{ fontFamily: "var(--font-instrument)", fontWeight: 400 }}
                >
                  {stat.value}
                </strong>
                <span className="mt-1.5 block font-mono text-[9px] uppercase tracking-[0.12em] text-muted">
                  {stat.label}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-8 flex items-center justify-between gap-4 border-t border-line pt-5">
            <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-muted">
              Built for the messy middle of placement season
            </span>
            <a
              href="#features"
              className="inline-flex shrink-0 items-center gap-3 font-mono text-[9.5px] uppercase tracking-[0.12em] text-muted"
            >
              Scroll
              <span className="relative block h-px w-10 bg-ink after:absolute after:-top-[2px] after:right-0 after:h-[5px] after:w-[5px] after:rotate-[-45deg] after:border-b after:border-r after:border-ink" />
            </a>
          </div>
        </div>

        <div className="animate-rise min-w-0 [animation-delay:120ms]">
          <HeroConsole />
        </div>
      </div>
    </section>
  );
}

function Marquee() {
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee-track">
        {[...MARQUEE, ...MARQUEE].map((item, index) => (
          <span key={`${item}-${index}`}>
            {item}
            <i className="marquee-dot" />
          </span>
        ))}
      </div>
    </div>
  );
}

export function LandingPage() {
  const { hydrated, sessionEmail } = useData();
  const signedIn = hydrated && Boolean(sessionEmail);
  const openHref = signedIn ? "/dashboard" : "/login";
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const root = document.documentElement;
      const max = root.scrollHeight - root.clientHeight;
      setProgress(max > 0 ? Math.min(1, root.scrollTop / max) : 0);
      setScrolled(root.scrollTop > 12);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="min-h-screen">
      <div className="page-grain" aria-hidden="true" />

      <header
        className={cn(
          "sticky top-0 z-40 bg-bg/80 backdrop-blur-xl transition-[border-color,box-shadow]",
          scrolled
            ? "border-b border-line shadow-[0_10px_32px_rgba(11,22,38,0.045)]"
            : "border-b border-transparent",
        )}
      >
        <div className="mx-auto w-full max-w-[1180px] px-5 sm:px-8 relative flex h-[72px] items-center justify-between gap-6">
          <Link href="/" aria-label="Offerly home">
            <Wordmark />
          </Link>

          <nav className="hidden items-center gap-8 md:flex" aria-label="Main navigation">
            {NAV.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-[13px] font-bold text-muted transition hover:text-ink"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-2 rounded-full border border-line bg-surface/60 px-2.5 py-1.5 font-mono text-[9px] uppercase tracking-[0.1em] text-muted lg:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-blue" />
              Private workspace
            </span>
            <ThemeToggle />
            <CtaLink href={openHref} variant="dark" className="h-9 px-4 text-xs">
              {signedIn ? "Dashboard" : "Sign in"}
              <ArrowUpRight size={13} />
            </CtaLink>
          </div>
        </div>
        <span
          className="absolute bottom-0 left-0 h-[2px] w-full origin-left bg-blue"
          style={{ transform: `scaleX(${progress})` }}
        />
      </header>

      <main>
        <Hero />
        <Marquee />

        <section className="border-b border-line">
          <div className="mx-auto w-full max-w-[1180px] px-5 sm:px-8 grid gap-4 py-7 sm:grid-cols-3">
            {[
              {
                icon: GitBranch,
                title: "On-campus + off-campus",
                body: "Both placement tracks stay visibly separate.",
              },
              {
                icon: ListChecks,
                title: "Rounds on your terms",
                body: "Any number of OAs, technical, HR, or other rounds.",
              },
              {
                icon: BarChart3,
                title: "Signals, not noise",
                body: "The rates and stages that actually move.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-soft text-blue">
                    <Icon size={14} />
                  </span>
                  <div>
                    <p className="text-[12.5px] font-extrabold text-ink">{item.title}</p>
                    <p className="mt-0.5 text-[11.5px] leading-relaxed text-muted">
                      {item.body}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="py-20 sm:py-28">
          <div className="mx-auto w-full max-w-[1180px] px-5 sm:px-8 max-w-[1000px]">
            <div className="flex items-center gap-2.5">
              <span className="h-[7px] w-[7px] rounded-full bg-blue shadow-[0_0_0_4px_rgba(47,107,255,0.14)]" />
              <span className="font-mono text-[10.5px] font-medium uppercase tracking-[0.16em] text-ink-2">
                The idea
              </span>
            </div>
            <blockquote
              className="mt-6 max-w-[930px] text-[40px] leading-[1.02] tracking-[-0.04em] text-ink sm:text-[64px]"
              style={{ fontFamily: "var(--font-instrument)", fontWeight: 400 }}
            >
              A placement season is not one funnel. It is dozens of small decisions.
            </blockquote>
            <p className="mt-6 max-w-[560px] text-[15px] leading-relaxed text-muted">
              Offerly keeps every one of them visible without turning your day into
              data entry.
            </p>
          </div>
        </section>

        <section id="features" className="py-20 sm:py-28 scroll-mt-24 border-t border-line">
          <div className="mx-auto w-full max-w-[1180px] px-5 sm:px-8">
            <div className="max-w-[780px]">
              <div className="flex items-center gap-2.5">
                <span className="h-[7px] w-[7px] rounded-full bg-blue shadow-[0_0_0_4px_rgba(47,107,255,0.14)]" />
                <span className="font-mono text-[10.5px] font-medium uppercase tracking-[0.16em] text-ink-2">
                  Built for the real process
                </span>
              </div>
              <h2 className="mt-5 text-[38px] leading-[0.98] tracking-[-0.04em] text-ink sm:text-[56px]">
                Placements are not one funnel.
                <br />
                <span className="serif-em text-muted">Offerly treats them that way.</span>
              </h2>
              <p className="mt-5 max-w-[590px] text-[15.5px] leading-relaxed text-muted">
                On-campus and off-campus. Company-specific rounds. Real outcomes.
                The tracker should follow the process, not the other way around.
              </p>
            </div>

            <div className="mt-12 grid gap-4 md:grid-cols-3">
              {[
                {
                  icon: GitBranch,
                  tag: "01 / Pipelines",
                  title: "On-campus + off-campus, kept apart",
                  body: "A shortlist gate on campus. LinkedIn, Naukri, Wellfound, referrals, and company sites off campus. Separate views and separate rates.",
                },
                {
                  icon: ListChecks,
                  tag: "02 / Rounds",
                  title: "Rounds on your terms",
                  body: "Some companies run two OAs, some go straight to technical, some add a managerial round. Log each one as it happens, without forcing a template.",
                },
                {
                  icon: BarChart3,
                  tag: "03 / Signals",
                  title: "Signals, not noise",
                  body: "Interview call rate, offer rate, round pass rates, source performance, and the exact stage where applications stop moving.",
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <article
                    key={item.title}
                    className="group flex flex-col rounded-[18px] border border-line bg-surface/55 p-6 transition duration-300 hover:-translate-y-1 hover:bg-surface hover:shadow-card"
                  >
                    <div className="mb-8 flex items-center justify-between">
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-soft text-blue">
                        <Icon size={17} />
                      </span>
                      <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted">
                        {item.tag}
                      </span>
                    </div>
                    <h3 className="font-sans text-[19px] font-extrabold tracking-[-0.02em] text-ink">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-[14px] leading-[1.6] text-muted">
                      {item.body}
                    </p>
                    <div className="mt-auto pt-6">
                      <div className="h-px bg-line" />
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section id="flow" className="py-20 sm:py-28 scroll-mt-24 border-y border-line bg-surface-2/45">
          <div className="mx-auto w-full max-w-[1180px] px-5 sm:px-8">
            <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-[650px]">
                <div className="flex items-center gap-2.5">
                  <span className="h-[7px] w-[7px] rounded-full bg-blue shadow-[0_0_0_4px_rgba(47,107,255,0.14)]" />
                  <span className="font-mono text-[10.5px] font-medium uppercase tracking-[0.16em] text-ink-2">
                    The placement flow
                  </span>
                </div>
                <h2 className="mt-5 text-[38px] leading-[0.98] tracking-[-0.04em] text-ink sm:text-[56px]">
                  Follow every opportunity to{" "}
                  <span className="serif-em text-muted">its outcome.</span>
                </h2>
                <p className="mt-4 max-w-[560px] text-[15px] leading-relaxed text-muted">
                  Separate lanes. Cumulative reach. Honest outcomes. Hover any node to
                  see exactly what it counts.
                </p>
              </div>
              <Badge tone="blue" dot>
                Live visualization
              </Badge>
            </div>
            <div className="rounded-[18px] border border-line bg-surface p-4 shadow-card sm:p-6">
              <PlacementFlow lanes={DEMO_LANES} variant="full" />
            </div>
          </div>
        </section>

        <section id="privacy" className="py-20 sm:py-28 scroll-mt-24">
          <div className="mx-auto w-full max-w-[1180px] px-5 sm:px-8">
            <div className="relative overflow-hidden rounded-[28px] border border-white/10 bg-[#0b1626] p-7 text-white shadow-float sm:p-10">
              <div className="login-grid absolute inset-0 opacity-40" />
              <div className="tinted-emerald absolute inset-0 opacity-40" />
              <div className="relative z-10 grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="h-[7px] w-[7px] rounded-full bg-[#7fa6ff] shadow-[0_0_0_4px_rgba(127,166,255,0.16)]" />
                    <span className="font-mono text-[10.5px] font-medium uppercase tracking-[0.16em] text-[#9fbcff]">
                      Private by design
                    </span>
                  </div>
                  <h2 className="mt-5 max-w-[520px] text-[38px] leading-[1.02] tracking-[-0.04em] text-white sm:text-[56px]">
                    Your work.
                    <br />
                    <span className="serif-em text-[#9fbcff]">Your workspace.</span>
                  </h2>
                  <p className="mt-5 max-w-[480px] text-[14px] leading-[1.7] text-white/55">
                    Every application and round is protected by Supabase row-level
                    security. Access is invite-only, there is no public signup, and
                    your workspace is yours alone.
                  </p>
                  <div className="mt-6 flex flex-wrap gap-2">
                    {["RLS on every row", "Invite-only access", "No public signup"].map(
                      (item) => (
                        <span
                          key={item}
                          className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.1em] text-white/55"
                        >
                          {item}
                        </span>
                      ),
                    )}
                  </div>
                </div>

                <div className="grid gap-2.5">
                  {[
                    {
                      icon: LockKeyhole,
                      title: "Row-level security",
                      body: "auth.uid() = user_id, enforced in Postgres.",
                    },
                    {
                      icon: ShieldCheck,
                      title: "Private by default",
                      body: "No shared lists. No public signup.",
                    },
                    {
                      icon: Target,
                      title: "One account, one view",
                      body: "Your applications stay in your workspace.",
                    },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.title}
                        className="rounded-xl border border-white/10 bg-white/[0.04] p-4"
                      >
                        <Icon size={15} className="text-[#9fbcff]" />
                        <p className="mt-2 text-[12px] font-semibold text-white">
                          {item.title}
                        </p>
                        <p className="mt-1 text-[10.5px] leading-relaxed text-white/40">
                          {item.body}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="how-it-works" className="py-20 sm:py-28 scroll-mt-24 border-t border-line">
          <div className="mx-auto w-full max-w-[1180px] px-5 sm:px-8">
            <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="h-[7px] w-[7px] rounded-full bg-blue shadow-[0_0_0_4px_rgba(47,107,255,0.14)]" />
                  <span className="font-mono text-[10.5px] font-medium uppercase tracking-[0.16em] text-ink-2">
                    How it works
                  </span>
                </div>
                <h2 className="mt-5 text-[38px] leading-[0.98] tracking-[-0.04em] text-ink sm:text-[56px]">
                  Three steps.
                  <br />
                  <span className="serif-em text-muted">No maintenance guilt.</span>
                </h2>
                <p className="mt-5 max-w-[380px] text-[15px] leading-relaxed text-muted">
                  Offerly is designed to be logged in seconds and read in one glance.
                  The point is not to feed a dashboard. The point is to know where you
                  stand.
                </p>
              </div>

              <div className="space-y-3">
                {[
                  {
                    number: "01",
                    icon: BriefcaseBusiness,
                    title: "Log the opportunity",
                    body: "Pick a company, add the role, source, date, and whether it is on-campus or off-campus.",
                  },
                  {
                    number: "02",
                    icon: ListChecks,
                    title: "Record the shortlist and rounds",
                    body: "Mark the shortlist gate, then add OAs, screening calls, technical rounds, HR, or anything else as they happen.",
                  },
                  {
                    number: "03",
                    icon: TrendingUp,
                    title: "Read the pattern",
                    body: "See where applications stop moving, which sources answer, and whether your interview rate is actually improving.",
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.number}
                      className="flex gap-4 rounded-[18px] border border-line bg-surface/60 p-5 transition hover:-translate-y-0.5 hover:bg-surface hover:shadow-card"
                    >
                      <span className="font-mono text-[10px] text-faint">
                        {item.number}
                      </span>
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-soft text-blue">
                        <Icon size={15} />
                      </span>
                      <div>
                        <p className="text-[14px] font-extrabold text-ink">
                          {item.title}
                        </p>
                        <p className="mt-1 text-[12.5px] leading-relaxed text-muted">
                          {item.body}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        <section className="border-t border-line">
          <div className="mx-auto w-full max-w-[1180px] px-5 sm:px-8 py-14">
            <div className="flex flex-col items-start justify-between gap-6 rounded-[24px] border border-line bg-surface p-7 shadow-card sm:flex-row sm:items-center sm:p-9">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-faint">
                  Ready when you are
                </p>
                <h2 className="mt-2 text-[30px] leading-[1] tracking-[-0.04em] text-ink sm:text-[38px]">
                  See your season{" "}
                  <span className="serif-em text-muted">clearly.</span>
                </h2>
                <p className="mt-2 max-w-[430px] text-[13.5px] leading-relaxed text-muted">
                  Sign in to your private workspace. Your data stays yours.
                </p>
              </div>
              <CtaLink href={openHref}>
                {signedIn ? "Open dashboard" : "Sign in to Offerly"}
                <ArrowUpRight size={15} />
              </CtaLink>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto w-full max-w-[1180px] px-5 sm:px-8 flex flex-col gap-5 py-8 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <Wordmark />
            <span className="hidden h-4 w-px bg-line sm:block" />
            <p className="text-[10.5px] text-faint">A private placement tracker.</p>
          </div>
          <div className="flex items-center gap-5 font-mono text-[9.5px] uppercase tracking-[0.1em] text-muted">
            <a href="#features" className="transition hover:text-ink">
              Features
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
        <div className="mx-auto w-full max-w-[1180px] px-5 sm:px-8 flex flex-col gap-2 border-t border-line py-4 font-mono text-[8.5px] uppercase tracking-[0.1em] text-faint sm:flex-row sm:items-center sm:justify-between">
          <span>© 2026 Offerly. Private project.</span>
          <span>Next.js · Supabase · Vercel</span>
        </div>
      </footer>
    </div>
  );
}
