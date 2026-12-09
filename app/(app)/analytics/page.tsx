"use client";

import { useMemo } from "react";
import {
  Activity,
  BarChart3,
  BriefcaseBusiness,
  Layers,
  Target,
  TrendingUp,
  Trophy,
} from "lucide-react";
import {
  ActivityChart,
  RoundPerformanceChart,
} from "@/components/analytics-charts";
import { CategorySwitcher } from "@/components/category-switcher";
import { PlacementFlow } from "@/components/placement-flow";
import {
  Badge,
  Card,
  EmptyState,
  InfoTip,
  PageHeader,
  StatCard,
} from "@/components/ui";
import {
  computeFlowLanes,
  computeMetrics,
  computeRoundPerformance,
  computeSourcePerformance,
  computeWeeklyActivity,
  filterApplications,
} from "@/lib/analytics";
import { formatPercent } from "@/lib/format";
import { useData } from "@/lib/store";
import { useCategory } from "@/components/category-provider";
import type { Category } from "@/lib/types";

export default function AnalyticsPage() {
  const { applications } = useData();
  const { category } = useCategory();

  const scoped = useMemo(
    () => filterApplications(applications, category),
    [applications, category],
  );
  const metrics = useMemo(
    () => computeMetrics(applications, category),
    [applications, category],
  );
  const lanes = useMemo(() => {
    const all = computeFlowLanes(applications);
    return category === "all" ? all : all.filter((lane) => lane.category === category);
  }, [applications, category]);
  const rounds = useMemo(
    () => scoped.flatMap((application) => application.rounds),
    [scoped],
  );
  const roundPerformance = useMemo(
    () => computeRoundPerformance(rounds),
    [rounds],
  );
  const weekly = useMemo(
    () => computeWeeklyActivity(scoped),
    [scoped],
  );
  const sources = useMemo(
    () => computeSourcePerformance(scoped),
    [scoped],
  );
  const onCampusMetrics = useMemo(
    () => computeMetrics(applications, "on_campus"),
    [applications],
  );
  const offCampusMetrics = useMemo(
    () => computeMetrics(applications, "off_campus"),
    [applications],
  );

  const rateCard = (value: number | null, hint: string) => (
    <span className="inline-flex items-center gap-1">
      {formatPercent(value)}
      <InfoTip text={hint} />
    </span>
  );

  return (
    <div className="animate-fade">
      <PageHeader
        eyebrow="The long view"
        title="Analytics"
        description="What is converting, where applications stall, and which sources actually answer."
        actions={
          <CategorySwitcher
            counts={{
              all: applications.length,
              on_campus: applications.filter((app) => app.category === "on_campus").length,
              off_campus: applications.filter((app) => app.category === "off_campus")
                .length,
            }}
          />
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Applications"
          value={metrics.applications}
          hint={`${metrics.active} still active`}
          icon={<BriefcaseBusiness size={16} />}
          tone="violet"
        />
        <StatCard
          label="Interview call rate"
          value={rateCard(
            metrics.interviewRate,
            "Applications with at least one reached screening, technical, managerial, or HR round ÷ all applications. OAs do not count.",
          )}
          hint="Reached at least one interview"
          icon={<Activity size={16} />}
          tone="blue"
        />
        <StatCard
          label="Offer rate"
          value={rateCard(
            metrics.offerRate,
            "Applications with an offer (pending, accepted, or declined) ÷ all applications.",
          )}
          hint={
            metrics.offered > 0
              ? `${metrics.accepted} accepted · ${metrics.declined} declined`
              : "No offers yet"
          }
          icon={<Trophy size={16} />}
          tone="emerald"
        />
        <StatCard
          label={category === "off_campus" ? "Heard back" : "Shortlist rate"}
          value={rateCard(
            category === "off_campus" ? metrics.heardBackRate : metrics.shortlistRate,
            category === "off_campus"
              ? "Off-campus applications with any response, including rejections, ÷ off-campus applications. Withdrawn applications are excluded."
              : "On-campus applications that passed the shortlist ÷ on-campus applications.",
          )}
          hint={
            category === "off_campus"
              ? "Any response, including a rejection"
              : "Past the on-campus first gate"
          }
          icon={<Target size={16} />}
          tone="sky"
        />
      </div>

      <Card className="mt-5 overflow-hidden p-6 sm:p-8">
        <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-sans text-[22px] font-extrabold tracking-[-0.025em] text-ink">
                Placement flow
              </h2>
              <Badge tone="neutral">{scoped.length} applications</Badge>
            </div>
            <p className="mt-2 max-w-2xl text-[13px] leading-relaxed text-muted">
              On-campus and off-campus, from applied to offer. Counts are cumulative reach, not a
              strict funnel — an application rejected at the first gate stays in
              Applied and Not offered. Hover any node for the exact definition.
            </p>
          </div>
          <Badge tone="blue" dot>
            Live from your data
          </Badge>
        </div>
        <PlacementFlow lanes={lanes} variant="full" />
      </Card>

      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <Card className="p-6">
          <div className="mb-5 flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-sans text-xl font-extrabold tracking-[-0.02em] text-ink">
                  Round performance
                </h2>
                <InfoTip text="Passed rounds ÷ (passed + failed rounds) for each round type. Pending, cancelled, and not-attended rounds are excluded." />
              </div>
              <p className="mt-1.5 text-[13px] leading-relaxed text-muted">
                Which round types are actually going your way.
              </p>
            </div>
            <BarChart3 size={16} className="text-faint" />
          </div>
          <RoundPerformanceChart data={roundPerformance} />
        </Card>

        <Card className="p-6">
          <div className="mb-5 flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-sans text-xl font-extrabold tracking-[-0.02em] text-ink">
                  Applications over time
                </h2>
                <InfoTip text="Bars are applications per ISO week. The line is the share of that week’s applications that reached at least one interview." />
              </div>
              <p className="mt-1.5 text-[13px] leading-relaxed text-muted">
                The last 12 weeks, with the weekly interview-rate cohort.
              </p>
            </div>
            <TrendingUp size={16} className="text-faint" />
          </div>
          <ActivityChart data={weekly} />
        </Card>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.15fr)_minmax(340px,0.85fr)]">
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between gap-3 border-b border-line px-6 py-5">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-sans text-xl font-extrabold tracking-[-0.02em] text-ink">
                  Source performance
                </h2>
                <InfoTip text="Off-campus applications grouped by platform. Heard back counts any response, including a rejection. Interview rate counts reached interviews ÷ applications." />
              </div>
              <p className="mt-1.5 text-[13px] leading-relaxed text-muted">
                Which platforms are worth your time.
              </p>
            </div>
            <Layers size={16} className="text-faint" />
          </div>
          {sources.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={<Layers size={18} />}
                title={
                  category === "on_campus"
                    ? "Source performance is off-campus only"
                    : "No off-campus sources yet"
                }
                description={
                  category === "on_campus"
                    ? "Switch to Off-campus or All to see platform-level conversion."
                    : "Log an off-campus application to see platform performance."
                }
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] text-left">
                <thead>
                  <tr className="border-b border-line text-[10.5px] uppercase tracking-[0.08em] text-muted">
                    <th className="px-6 py-3.5 font-semibold">Source</th>
                    <th className="px-4 py-3.5 text-right font-semibold">Apps</th>
                    <th className="px-4 py-3.5 text-right font-semibold">Heard back</th>
                    <th className="px-4 py-3.5 text-right font-semibold">Interview</th>
                    <th className="px-6 py-3.5 text-right font-semibold">Offers</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {sources.map((source) => (
                    <tr key={source.source} className="text-[13px]">
                      <td className="px-6 py-3.5 font-medium text-ink">
                        {source.source}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-[12px] text-muted">
                        {source.applications}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-[12px] text-muted">
                        {source.heardBack}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-[12px] text-muted">
                        {formatPercent(source.interviewRate)}
                      </td>
                      <td className="px-6 py-3.5 text-right font-mono text-[12px] text-muted">
                        {source.offered}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <Card className="p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-sans text-xl font-extrabold tracking-[-0.02em] text-ink">
                Category comparison
              </h2>
              <p className="mt-1.5 text-[13px] leading-relaxed text-muted">
                On-campus vs off-campus, for your account only.
              </p>
            </div>
            <InfoTip text="Each card uses the same definitions as the metric row, scoped to that category." />
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {(
              [
                {
                  key: "on_campus" as Category,
                  label: "On-campus",
                  color: "var(--blue)",
                  data: onCampusMetrics,
                },
                {
                  key: "off_campus" as Category,
                  label: "Off-campus",
                  color: "var(--violet)",
                  data: offCampusMetrics,
                },
              ] as const
            ).map((item) => (
              <div
                key={item.key}
                className="rounded-xl border border-line bg-surface-2/40 p-3.5"
              >
                <div className="flex items-center gap-2">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ background: item.color }}
                  />
                  <p className="text-xs font-semibold text-ink">{item.label}</p>
                </div>
                <div className="mt-3 space-y-2.5 text-[11px]">
                  <div className="flex items-center justify-between">
                    <span className="text-muted">Applications</span>
                    <span className="font-mono text-ink">{item.data.applications}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted">Interview rate</span>
                    <span className="font-mono text-ink">
                      {formatPercent(item.data.interviewRate)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted">Offer rate</span>
                    <span className="font-mono text-ink">
                      {formatPercent(item.data.offerRate)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted">Offers</span>
                    <span className="font-mono text-ink">{item.data.offered}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 rounded-xl border border-line bg-surface-2/30 px-3 py-2.5 text-[10px] leading-relaxed text-faint">
            Offer acceptance is {formatPercent(metrics.offerAcceptanceRate)} across{" "}
            {metrics.offered} offer{metrics.offered === 1 ? "" : "s"} in the selected
            view.
          </div>
        </Card>
      </div>

      <p className="mt-4 px-1 text-[10px] leading-relaxed text-faint">
        Pending and scheduled rounds count as reached. Cancelled and not-attended rounds
        do not. No metric compares you with anyone else — this is your own ledger.
      </p>
    </div>
  );
}
