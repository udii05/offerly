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
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Modal,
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
  formatInrPackage,
  formatPercent,
  formatRelativeDays,
  greetingForHour,
  longDateToday,
  monthShort,
  dayOfMonth,
  parsePackageForSort,
} from "@/lib/format";
import { applicationDisplayStatus } from "@/lib/stages";
import { useData } from "@/lib/store";
import { useCategory } from "@/components/category-provider";
import type { AttentionItem, UpcomingRound } from "@/lib/types";

export default function DashboardPage() {
  const router = useRouter();
  const { applications, currentUser } = useData();
  const { category } = useCategory();
  const [addOpen, setAddOpen] = useState(false);
  const [offersOpen, setOffersOpen] = useState(false);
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

  const offers = useMemo(
    () =>
      scoped.filter(
        (application) =>
          application.status === "offer" ||
          application.status === "offer_accepted",
      ),
    [scoped],
  );
  const sortedOffers = useMemo(
    () =>
      [...offers].sort(
        (a, b) =>
          parsePackageForSort(b.package) - parsePackageForSort(a.package) ||
          a.company.name.localeCompare(b.company.name),
      ),
    [offers],
  );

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

  return (
    <div className="animate-fade">
      <PageHeader
        eyebrow={longDateToday()}
        title={
          <>
            {greetingForHour()}, {name}.
          </>
        }
        actions={
          <div className="flex flex-wrap items-center gap-3">
            <CategorySwitcher
              counts={{
                all: applications.length,
                on_campus: applications.filter((app) => app.category === "on_campus")
                  .length,
                off_campus: applications.filter((app) => app.category === "off_campus")
                  .length,
              }}
            />
            <Button variant="primary" size="lg" onClick={() => setAddOpen(true)}>
              <Plus size={16} />
              Add application
            </Button>
          </div>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Applications"
          value={metrics.applications}
          icon={<BriefcaseBusiness size={16} />}
          tone="violet"
        />
        <StatCard
          label="Interview call rate"
          value={formatPercent(metrics.interviewRate)}
          icon={<Activity size={16} />}
          tone="blue"
        />
        <StatCard
          label="Offers"
          value={offers.length}
          icon={<Trophy size={16} />}
          tone="emerald"
          onClick={() => setOffersOpen(true)}
          ariaLabel="View offers in hand"
        />
        <StatCard
          label={category === "off_campus" ? "Heard back" : "Shortlist rate"}
          value={formatPercent(
            category === "off_campus" ? metrics.heardBackRate : metrics.shortlistRate,
          )}
          icon={<Target size={16} />}
          tone="sky"
        />
      </div>

      <Card className="mt-6 overflow-hidden p-6 sm:p-7">
        <h2 className="mb-4 font-sans text-xl font-extrabold tracking-[-0.025em] text-ink">
          Placement flow
        </h2>
        <PlacementFlow lanes={flowLanes} variant="compact" />
      </Card>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card className="p-6">
          <h2 className="mb-4 font-sans text-lg font-extrabold tracking-[-0.02em] text-ink">
            Upcoming rounds
          </h2>
          {upcoming.length === 0 ? (
            <p className="py-6 text-center text-[13px] text-muted">No rounds scheduled.</p>
          ) : (
            <div className="space-y-2">
              {upcoming.map(({ round, application }) => (
                <Link
                  key={round.id}
                  href={`/applications/${application.id}`}
                  className="group flex items-center gap-3 rounded-xl px-2 py-2 transition hover:bg-surface-2"
                >
                  <span className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl border border-line bg-surface-2/70">
                    <span className="font-mono text-[9px] uppercase leading-none text-muted">
                      {monthShort(round.scheduled_at ?? "")}
                    </span>
                    <span className="mt-1 font-display text-base font-normal leading-none text-ink">
                      {dayOfMonth(round.scheduled_at ?? "")}
                    </span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[14px] font-semibold text-ink">
                      {application.company.name}
                    </span>
                    <span className="mt-0.5 block truncate text-[12px] text-muted">
                      {round.label} · {formatDateTime(round.scheduled_at)}
                    </span>
                  </span>
                  <ChevronRight
                    size={15}
                    className="shrink-0 text-faint transition group-hover:translate-x-0.5 group-hover:text-muted"
                  />
                </Link>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-6">
          <h2 className="mb-4 font-sans text-lg font-extrabold tracking-[-0.02em] text-ink">
            Needs attention
          </h2>
          {attention.length === 0 ? (
            <div className="flex items-center gap-2.5 py-6 text-[13px] text-emerald">
              <span className="h-2 w-2 rounded-full bg-emerald" />
              You&apos;re all caught up.
            </div>
          ) : (
            <div className="space-y-2">
              {attention.map(({ application, reason }) => (
                <Link
                  key={application.id}
                  href={`/applications/${application.id}`}
                  className="group flex items-center gap-3 rounded-xl px-2 py-2 transition hover:bg-surface-2"
                >
                  <CompanyLogo company={application.company} size={36} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[14px] font-semibold text-ink">
                      {application.company.name}
                    </span>
                    <span className="mt-0.5 block truncate text-[12px] text-amber">
                      {reason}
                    </span>
                  </span>
                  <ChevronRight
                    size={15}
                    className="shrink-0 text-faint transition group-hover:translate-x-0.5 group-hover:text-muted"
                  />
                </Link>
              ))}
            </div>
          )}
        </Card>
      </div>

      <Card className="mt-6 overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-line px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-sans text-lg font-extrabold tracking-[-0.02em] text-ink">
              Recent applications
            </h2>
            <p className="mt-1 text-[12px] text-muted">
              The five most recently touched opportunities.
            </p>
          </div>
          <Link
            href="/applications"
            className="inline-flex items-center gap-1 self-start text-[12.5px] font-semibold text-muted transition hover:text-ink sm:self-auto"
          >
            All applications <ArrowRight size={13} />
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
              const displayStatus = applicationDisplayStatus(
                application,
                application.rounds,
              );
              return (
                <Link
                  key={application.id}
                  href={`/applications/${application.id}`}
                  className="group grid grid-cols-[1fr_auto] items-center gap-3 px-6 py-4 transition hover:bg-surface-2/60 sm:grid-cols-[minmax(260px,1.4fr)_auto_auto]"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <CompanyLogo company={application.company} size={38} />
                    <div className="min-w-0">
                      <p className="truncate text-[15px] font-semibold text-ink">
                        {application.company.name}
                      </p>
                      <p className="mt-0.5 truncate text-[12px] text-muted">
                        {application.role_title}
                      </p>
                    </div>
                  </div>
                  <div className="hidden min-w-0 text-right sm:block">
                    <p className="font-mono text-[10px] text-faint">
                      {formatDate(application.applied_on)}
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted">
                      {formatRelativeDays(application.applied_on)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge tone={displayStatus.tone} dot>
                      {displayStatus.label}
                    </Badge>
                    <ChevronRight
                      size={16}
                      className="text-faint transition group-hover:translate-x-0.5 group-hover:text-muted"
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </Card>

      <Modal
        open={offersOpen}
        onClose={() => setOffersOpen(false)}
        title="Offers in hand"
        description={
          sortedOffers.length > 0 ? "Sorted by package, highest first." : undefined
        }
        size="lg"
        footer={
          <Button variant="secondary" onClick={() => setOffersOpen(false)}>
            Close
          </Button>
        }
      >
        {sortedOffers.length === 0 ? (
          <p className="py-8 text-center text-[13px] text-muted">
            No offers in hand yet.
          </p>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-line">
            {sortedOffers.map((application) => {
              const displayStatus = applicationDisplayStatus(
                application,
                application.rounds,
              );
              return (
                <Link
                  key={application.id}
                  href={`/applications/${application.id}`}
                  onClick={() => setOffersOpen(false)}
                  className="group flex items-center gap-3 border-b border-line px-4 py-4 last:border-b-0 transition hover:bg-surface-2"
                >
                  <CompanyLogo company={application.company} size={40} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[14px] font-semibold text-ink">
                      {application.company.name}
                    </span>
                    <span className="mt-0.5 block truncate text-[12px] text-muted">
                      {application.role_title}
                    </span>
                  </span>
                  <span className="shrink-0 text-right">
                    <span className="block text-[14px] font-semibold text-ink">
                      {formatInrPackage(application.package) || "No package"}
                    </span>
                    <Badge tone={displayStatus.tone} dot className="mt-1">
                      {displayStatus.label}
                    </Badge>
                  </span>
                  <ChevronRight
                    size={16}
                    className="shrink-0 text-faint transition group-hover:translate-x-0.5 group-hover:text-muted"
                  />
                </Link>
              );
            })}
          </div>
        )}
      </Modal>
      <ApplicationFormDialog
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onSaved={(id) => router.push(`/applications/${id}`)}
      />
    </div>
  );
}
