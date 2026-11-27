"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  AlertCircle,
  ArrowRight,
  BriefcaseBusiness,
  CalendarDays,
  ChevronRight,
  Clock3,
  Plus,
  Sparkles,
  Target,
  Trophy,
} from "lucide-react";
import { ApplicationFormDialog } from "@/components/application-form-dialog";
import { CategorySwitcher } from "@/components/category-switcher";
import { CompanyLogo } from "@/components/company-logo";
import { PlacementFlow } from "@/components/placement-flow";
import { StatusBadge } from "@/components/status-badge";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  PageHeader,
  StatCard,
} from "@/components/ui";
import {
  computeFlowLanes,
  computeMetrics,
  filterApplications,
} from "@/lib/analytics";
import {
  formatDate,
  formatDateTime,
  formatPercent,
  formatRelativeDays,
  greetingForHour,
  longDateToday,
  monthShort,
  dayOfMonth,
} from "@/lib/format";
import { applicationStage, hasReachedInterview, stageLabel } from "@/lib/stages";
import { useData } from "@/lib/store";
import { useCategory } from "@/components/category-provider";
import type { AttentionItem, UpcomingRound } from "@/lib/types";

export default function DashboardPage() {
  const router = useRouter();
  const { applications, currentUser, mode } = useData();
  const { category } = useCategory();
  const [addOpen, setAddOpen] = useState(false);
  const [now] = useState(() => Date.now());

  const scoped = useMemo(
    () => filterApplications(applications, category),
    [applications, category],
  );
  const metrics = useMemo(
    () => computeMetrics(applications, category),
    [applications, category],
  );
  const flowLanes = useMemo(() => {
    const lanes = computeFlowLanes(applications);
    return category === "all"
      ? lanes
      : lanes.filter((lane) => lane.category === category);
  }, [applications, category]);

  const recent = useMemo(() => scoped.slice(0, 5), [scoped]);

  const upcoming = useMemo(() => {
    const items: UpcomingRound[] = [];
    for (const application of scoped) {
      for (const round of application.rounds) {
        if (
          round.outcome === "pending" &&
          round.scheduled_at &&
          new Date(round.scheduled_at).getTime() >= now
        ) {
          items.push({ round, application });
        }
      }
    }
    return items
      .sort(
        (a, b) =>
          new Date(a.round.scheduled_at ?? 0).getTime() -
          new Date(b.round.scheduled_at ?? 0).getTime(),
      )
      .slice(0, 4);
  }, [scoped, now]);

  const attention = useMemo(() => {
    const items: AttentionItem[] = [];
    for (const application of scoped) {
      if (application.status !== "active") continue;
      if (application.category === "on_campus") {
        const shortlist = application.rounds.find(
          (round) => round.type === "shortlisting",
        );
        if (!shortlist || shortlist.outcome === "pending") {
          items.push({ application, reason: "Awaiting shortlist" });
        }
        continue;
      }
      if (application.rounds.length === 0) {
        const days = Math.floor(
          (now - new Date(application.updated_at).getTime()) / 86_400_000,
        );
        if (days >= 21) {
          items.push({
            application,
            reason: `No activity for ${days} days`,
          });
        }
      }
    }
    return items.slice(0, 4);
  }, [scoped, now]);

  const name = currentUser?.profile.full_name.split(" ")[0] ?? "there";
  const firstName = currentUser?.profile.full_name ?? name;

  return (
    <div className="animate-fade">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {mode === "local" ? (
            <>
              <Badge tone="blue" dot>
                Preview data loaded
              </Badge>
              <p className="text-[11px] text-faint">
                Everything here is editable. Clear or reload it from Settings.
              </p>
            </>
          ) : (
            <>
              <Badge tone="blue" dot>
                Cloud sync
              </Badge>
              <p className="text-[11px] text-faint">
                Private Supabase workspace · your rounds save automatically.
              </p>
            </>
          )}
        </div>
        <CategorySwitcher
          counts={{
            all: applications.length,
            on_campus: applications.filter((app) => app.category === "on_campus").length,
            off_campus: applications.filter((app) => app.category === "off_campus")
              .length,
          }}
        />
      </div>

      <PageHeader
        eyebrow={longDateToday()}
        title={
          <>
            {greetingForHour()}, {name}.
          </>
        }
        description={
          scoped.length === 0
            ? "Your desk is clear. Add the first opportunity and the pipelines will start taking shape."
            : "Here is the shape of your placement season so far — opportunities, rounds, and what needs a nudge."
        }
        actions={
          <Button variant="primary" onClick={() => setAddOpen(true)}>
            <Plus size={15} />
            Add application
          </Button>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Applications"
          value={metrics.applications}
          hint={`${metrics.active} still in play`}
          icon={<BriefcaseBusiness size={16} />}
          tone="violet"
        />
        <StatCard
          label="Interview call rate"
          value={formatPercent(metrics.interviewRate)}
          hint={`${scoped.filter((app) => hasReachedInterview(app.rounds)).length} reached an interview`}
          icon={<Activity size={16} />}
          tone="blue"
        />
        <StatCard
          label="Offers"
          value={metrics.offered}
          hint={
            metrics.offered > 0
              ? `${metrics.accepted} accepted · ${metrics.declined} declined`
              : "No offers yet — keep going"
          }
          icon={<Trophy size={16} />}
          tone="emerald"
        />
        <StatCard
          label={category === "off_campus" ? "Heard back" : "Shortlist rate"}
          value={formatPercent(
            category === "off_campus" ? metrics.heardBackRate : metrics.shortlistRate,
          )}
          hint={
            category === "off_campus"
              ? "Any response, including rejections"
              : "On-campus, past the first gate"
          }
          icon={<Target size={16} />}
          tone="sky"
        />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(310px,1fr)]">
        <Card className="overflow-hidden p-5 sm:p-6">
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-display text-lg font-normal tracking-[-0.02em] text-ink">
                  Placement flow
                </h2>
                <Badge tone="neutral">{scoped.length} applications</Badge>
              </div>
              <p className="mt-1 text-xs text-muted">
                How far each opportunity has travelled. Hover a node for its definition.
              </p>
            </div>
            <Link
              href="/analytics"
              className="hidden items-center gap-1 text-[11px] font-medium text-blue transition hover:gap-2 sm:inline-flex"
            >
              View full graph <ArrowRight size={12} />
            </Link>
          </div>
          <PlacementFlow lanes={flowLanes} variant="compact" />
        </Card>

        <div className="grid gap-4">
          <Card className="p-5">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h2 className="font-display text-base font-normal tracking-[-0.02em] text-ink">
                  Upcoming rounds
                </h2>
                <p className="mt-0.5 text-[11px] text-faint">The next few dates on the calendar.</p>
              </div>
              <CalendarDays size={16} className="text-faint" />
            </div>
            {upcoming.length === 0 ? (
              <p className="rounded-xl border border-dashed border-line px-3 py-5 text-center text-[11px] text-faint">
                Nothing scheduled. Add a pending round with a date and it will appear here.
              </p>
            ) : (
              <div className="space-y-1.5">
                {upcoming.map(({ round, application }) => (
                  <Link
                    key={round.id}
                    href={`/applications/${application.id}`}
                    className="group flex items-center gap-3 rounded-xl px-1.5 py-1.5 transition hover:bg-surface-2"
                  >
                    <span className="flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-xl border border-line bg-surface-2/70">
                      <span className="font-mono text-[8px] uppercase leading-none text-faint">
                        {monthShort(round.scheduled_at ?? "")}
                      </span>
                      <span className="mt-0.5 font-display text-sm font-normal leading-none text-ink">
                        {dayOfMonth(round.scheduled_at ?? "")}
                      </span>
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-semibold text-ink">
                        {application.company.name}
                      </span>
                      <span className="block truncate text-[10px] text-muted">
                        {round.label} · {formatDateTime(round.scheduled_at)}
                      </span>
                    </span>
                    <ChevronRight
                      size={13}
                      className="shrink-0 text-faint transition group-hover:translate-x-0.5 group-hover:text-muted"
                    />
                  </Link>
                ))}
              </div>
            )}
          </Card>

          <Card className="p-5">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h2 className="font-display text-base font-normal tracking-[-0.02em] text-ink">
                  Needs attention
                </h2>
                <p className="mt-0.5 text-[11px] text-faint">Small nudges, not alarms.</p>
              </div>
              <AlertCircle size={16} className="text-faint" />
            </div>
            {attention.length === 0 ? (
              <div className="flex items-center gap-2 rounded-xl border border-emerald/15 bg-emerald-soft/30 px-3 py-3 text-[11px] text-emerald">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald" />
                All clear. Nothing is waiting on you.
              </div>
            ) : (
              <div className="space-y-1.5">
                {attention.map(({ application, reason }) => (
                  <Link
                    key={application.id}
                    href={`/applications/${application.id}`}
                    className="group flex items-center gap-3 rounded-xl px-1.5 py-1.5 transition hover:bg-surface-2"
                  >
                    <CompanyLogo company={application.company} size={30} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-semibold text-ink">
                        {application.company.name}
                      </span>
                      <span className="block truncate text-[10px] text-amber">
                        {reason}
                      </span>
                    </span>
                    <ChevronRight
                      size={13}
                      className="shrink-0 text-faint transition group-hover:translate-x-0.5 group-hover:text-muted"
                    />
                  </Link>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>

      <Card className="mt-4 overflow-hidden">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <div>
            <h2 className="font-display text-base font-normal tracking-[-0.02em] text-ink">
              Recent applications
            </h2>
            <p className="mt-0.5 text-[11px] text-faint">
              The five most recently touched opportunities.
            </p>
          </div>
          <Link
            href="/applications"
            className="inline-flex items-center gap-1 text-[11px] font-medium text-muted transition hover:text-ink"
          >
            All applications <ArrowRight size={12} />
          </Link>
        </div>
        {recent.length === 0 ? (
          <div className="p-5">
            <EmptyState
              icon={<BriefcaseBusiness size={18} />}
              title="No applications yet"
              description="Add your first opportunity, or load the preview data again from Settings."
              action={
                <Button variant="primary" onClick={() => setAddOpen(true)}>
                  <Plus size={14} /> Add application
                </Button>
              }
            />
          </div>
        ) : (
          <div className="divide-y divide-line">
            {recent.map((application) => {
              const stage = applicationStage(application, application.rounds);
              return (
                <Link
                  key={application.id}
                  href={`/applications/${application.id}`}
                  className="group grid grid-cols-[1fr_auto] items-center gap-3 px-5 py-3.5 transition hover:bg-surface-2/60 sm:grid-cols-[minmax(220px,1.4fr)_minmax(140px,1fr)_auto_auto]"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <CompanyLogo company={application.company} size={34} />
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-semibold text-ink">
                        {application.company.name}
                      </p>
                      <p className="truncate text-[10px] text-muted">
                        {application.role_title}
                      </p>
                    </div>
                  </div>
                  <div className="hidden min-w-0 sm:block">
                    <p className="truncate text-[11px] text-muted">{application.source}</p>
                    <p className="mt-0.5 font-mono text-[9px] text-faint">
                      {formatDate(application.applied_on)} · {formatRelativeDays(application.applied_on)}
                    </p>
                  </div>
                  <Badge
                    tone={
                      application.category === "on_campus" ? "blue" : "violet"
                    }
                    className="hidden sm:inline-flex"
                  >
                    {stageLabel(stage)}
                  </Badge>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={application.status} />
                    <ChevronRight
                      size={14}
                      className="text-faint transition group-hover:translate-x-0.5 group-hover:text-muted"
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </Card>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 px-1 text-[10px] text-faint">
        <span className="inline-flex items-center gap-1.5">
          <Sparkles size={11} /> Private workspace for {firstName}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Clock3 size={11} />{" "}
          {mode === "cloud" ? "Cloud sync · Supabase" : "Local preview · Supabase sync comes next"}
        </span>
      </div>

      <ApplicationFormDialog
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onSaved={(id) => router.push(`/applications/${id}`)}
      />
    </div>
  );
}
