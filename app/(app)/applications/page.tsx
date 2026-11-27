"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowDownUp,
  BriefcaseBusiness,
  ChevronRight,
  Plus,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { ApplicationFormDialog } from "@/components/application-form-dialog";
import { CategorySwitcher } from "@/components/category-switcher";
import { CompanyLogo } from "@/components/company-logo";
import { StatusBadge } from "@/components/status-badge";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  PageHeader,
  Select,
} from "@/components/ui";
import { filterApplications } from "@/lib/analytics";
import { formatDate, formatRelativeDays } from "@/lib/format";
import { applicationStage, stageLabel, STATUS_LABELS } from "@/lib/stages";
import { useData } from "@/lib/store";
import { useCategory } from "@/components/category-provider";
import type { ApplicationStatus } from "@/lib/types";

type SortKey = "updated" | "applied" | "company" | "stage";

export default function ApplicationsPage() {
  const router = useRouter();
  const { applications } = useData();
  const { category } = useCategory();
  const [addOpen, setAddOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<ApplicationStatus | "all">("all");
  const [source, setSource] = useState("all");
  const [sort, setSort] = useState<SortKey>("updated");

  const scoped = useMemo(
    () => filterApplications(applications, category),
    [applications, category],
  );

  const sources = useMemo(
    () => [...new Set(scoped.map((application) => application.source))].sort(),
    [scoped],
  );

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const rows = scoped.filter((application) => {
      if (status !== "all" && application.status !== status) return false;
      if (source !== "all" && application.source !== source) return false;
      if (!needle) return true;
      return (
        application.company.name.toLowerCase().includes(needle) ||
        application.role_title.toLowerCase().includes(needle) ||
        application.source.toLowerCase().includes(needle)
      );
    });

    return [...rows].sort((a, b) => {
      if (sort === "company") return a.company.name.localeCompare(b.company.name);
      if (sort === "applied") return b.applied_on.localeCompare(a.applied_on);
      if (sort === "stage") {
        return (
          applicationStage(b, b.rounds) - applicationStage(a, a.rounds) ||
          b.updated_at.localeCompare(a.updated_at)
        );
      }
      return b.updated_at.localeCompare(a.updated_at);
    });
  }, [query, scoped, sort, source, status]);

  return (
    <div className="animate-fade">
      <PageHeader
        eyebrow="The full ledger"
        title="Applications"
        description="Search, filter, and open any opportunity. The detail page is where the rounds live."
        actions={
          <Button variant="primary" onClick={() => setAddOpen(true)}>
            <Plus size={15} />
            Add application
          </Button>
        }
      />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <CategorySwitcher
          counts={{
            all: applications.length,
            on_campus: applications.filter((app) => app.category === "on_campus").length,
            off_campus: applications.filter((app) => app.category === "off_campus")
              .length,
          }}
        />
        <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-faint">
          {filtered.length} of {scoped.length} shown
        </p>
      </div>

      <Card className="mb-4 p-3">
        <div className="grid gap-2 md:grid-cols-[1fr_160px_150px_175px]">
          <div className="relative">
            <Search
              size={14}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint"
            />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search company, role, or source…"
              className="pl-9"
            />
          </div>
          <Select
            value={status}
            onChange={(event) => setStatus(event.target.value as ApplicationStatus | "all")}
            aria-label="Filter by status"
          >
            <option value="all">All statuses</option>
            {Object.entries(STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
          <Select
            value={source}
            onChange={(event) => setSource(event.target.value)}
            aria-label="Filter by source"
          >
            <option value="all">All sources</option>
            {sources.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </Select>
          <Select
            value={sort}
            onChange={(event) => setSort(event.target.value as SortKey)}
            aria-label="Sort applications"
          >
            <option value="updated">Recent</option>
            <option value="applied">Newest applied</option>
            <option value="company">Company A–Z</option>
            <option value="stage">Furthest stage</option>
          </Select>
        </div>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<BriefcaseBusiness size={18} />}
          title={scoped.length === 0 ? "No applications here yet" : "No matches"}
          description={
            scoped.length === 0
              ? "Add your first opportunity and start building your pipelines."
              : "Try a different search, status, or source."
          }
          action={
            scoped.length === 0 ? (
              <Button variant="primary" onClick={() => setAddOpen(true)}>
                <Plus size={14} /> Add application
              </Button>
            ) : (
              <Button
                variant="secondary"
                onClick={() => {
                  setQuery("");
                  setStatus("all");
                  setSource("all");
                }}
              >
                Clear filters
              </Button>
            )
          }
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="hidden grid-cols-[minmax(230px,1.5fr)_minmax(150px,1fr)_130px_120px_150px_24px] items-center gap-3 border-b border-line px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.1em] text-faint lg:grid">
            <span>Opportunity</span>
            <span>Source</span>
            <span>Applied</span>
            <span>Stage</span>
            <span>Status</span>
            <span />
          </div>
          <div className="divide-y divide-line">
            {filtered.map((application) => {
              const stage = applicationStage(application, application.rounds);
              return (
                <Link
                  key={application.id}
                  href={`/applications/${application.id}`}
                  className="group block px-4 py-3.5 transition hover:bg-surface-2/60 sm:px-5 lg:grid lg:grid-cols-[minmax(230px,1.5fr)_minmax(150px,1fr)_130px_120px_150px_24px] lg:items-center lg:gap-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <CompanyLogo company={application.company} size={36} />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-[13px] font-semibold text-ink">
                          {application.company.name}
                        </p>
                        <span
                          className="h-1.5 w-1.5 shrink-0 rounded-full"
                          style={{
                            background:
                              application.category === "on_campus"
                                ? "var(--blue)"
                                : "var(--violet)",
                          }}
                        />
                      </div>
                      <p className="truncate text-[10px] text-muted">
                        {application.role_title}
                        {application.location ? ` · ${application.location}` : ""}
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5 lg:hidden">
                        <Badge
                          tone={
                            application.category === "on_campus" ? "blue" : "violet"
                          }
                        >
                          {application.source}
                        </Badge>
                        <Badge tone="neutral">{stageLabel(stage)}</Badge>
                      </div>
                    </div>
                  </div>

                  <div className="hidden min-w-0 lg:block">
                    <p className="truncate text-[11px] text-muted">{application.source}</p>
                    <p className="mt-0.5 truncate text-[10px] text-faint">
                      {application.category === "on_campus" ? "On-campus" : "Off-campus"}
                    </p>
                  </div>

                  <div className="hidden lg:block">
                    <p className="font-mono text-[10px] text-muted">
                      {formatDate(application.applied_on)}
                    </p>
                    <p className="mt-0.5 text-[9px] text-faint">
                      {formatRelativeDays(application.applied_on)}
                    </p>
                  </div>

                  <div className="hidden lg:block">
                    <Badge
                      tone={
                        stage >= 5
                          ? "emerald"
                          : stage >= 3
                            ? "amber"
                            : stage >= 1
                              ? "violet"
                              : "neutral"
                      }
                    >
                      {stageLabel(stage)}
                    </Badge>
                  </div>

                  <div className="mt-2 flex items-center justify-between gap-2 lg:mt-0 lg:justify-start">
                    <StatusBadge status={application.status} />
                    <ChevronRight
                      size={14}
                      className="text-faint transition group-hover:translate-x-0.5 group-hover:text-muted lg:hidden"
                    />
                  </div>

                  <ChevronRight
                    size={14}
                    className="hidden text-faint transition group-hover:translate-x-0.5 group-hover:text-muted lg:block"
                  />
                </Link>
              );
            })}
          </div>
        </Card>
      )}

      <div className="mt-4 flex items-center gap-2 text-[10px] text-faint">
        <SlidersHorizontal size={11} />
        Filters apply to this view. Your data stays in your workspace.
        <ArrowDownUp size={11} className="ml-auto" />
      </div>

      <ApplicationFormDialog
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onSaved={(id) => router.push(`/applications/${id}`)}
      />
    </div>
  );
}
