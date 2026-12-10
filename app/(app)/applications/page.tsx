"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BriefcaseBusiness,
  ChevronRight,
  Plus,
  Search,
} from "lucide-react";
import { ApplicationFormDialog } from "@/components/application-form-dialog";
import { CategorySwitcher } from "@/components/category-switcher";
import { CompanyLogo } from "@/components/company-logo";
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
import {
  applicationDisplayStatus,
  applicationStage,
  stageLabel,
  STATUS_LABELS,
} from "@/lib/stages";
import { useData } from "@/lib/store";
import { useCategory } from "@/components/category-provider";
import type { ApplicationStatus } from "@/lib/types";

type SortKey = "updated" | "applied" | "company" | "stage";

export default function ApplicationsPage() {
  const router = useRouter();
  const { applications, hydrated } = useData();
  const { category } = useCategory();
  const [addOpen, setAddOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<ApplicationStatus | "all">("all");
  const [source, setSource] = useState("all");
  const [sort, setSort] = useState<SortKey>("applied");
  const SCROLL_KEY = "offerly.applications.scroll";
  const navigatingAway = useRef(false);
  const restoring = useRef(false);

  useEffect(() => {
    let frame = 0;
    const saveScroll = () => {
      if (navigatingAway.current || restoring.current) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (navigatingAway.current || restoring.current) return;
        sessionStorage.setItem(SCROLL_KEY, String(window.scrollY));
      });
    };
    window.addEventListener("scroll", saveScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", saveScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const saved = sessionStorage.getItem(SCROLL_KEY);
    if (!saved) return;
    const top = Number(saved);
    if (!Number.isFinite(top)) return;
    restoring.current = true;
    const timer = window.setTimeout(() => {
      window.scrollTo({ top, left: 0, behavior: "instant" });
      requestAnimationFrame(() => {
        sessionStorage.removeItem(SCROLL_KEY);
        restoring.current = false;
      });
    }, 50);
    return () => {
      window.clearTimeout(timer);
      restoring.current = false;
    };
  }, [hydrated, applications.length]);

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
      if (sort === "applied") {
        return (
          b.applied_on.localeCompare(a.applied_on) ||
          b.updated_at.localeCompare(a.updated_at)
        );
      }
      if (sort === "stage") {
        return (
          applicationStage(b, b.rounds) - applicationStage(a, a.rounds) ||
          b.updated_at.localeCompare(a.updated_at)
        );
      }
      return b.updated_at.localeCompare(a.updated_at);
    });
  }, [query, scoped, sort, source, status]);

  function rememberScroll() {
    navigatingAway.current = true;
    sessionStorage.setItem(SCROLL_KEY, String(window.scrollY));
  }

  return (
    <div className="animate-fade">
      <PageHeader
        title="Applications"
        actions={
          <Button variant="primary" size="lg" onClick={() => setAddOpen(true)}>
            <Plus size={15} />
            Add application
          </Button>
        }
      />

      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <CategorySwitcher
          counts={{
            all: applications.length,
            on_campus: applications.filter((app) => app.category === "on_campus").length,
            off_campus: applications.filter((app) => app.category === "off_campus")
              .length,
          }}
        />
      </div>

      <Card className="mb-5 p-4">
        <div className="grid gap-3 md:grid-cols-[1fr_175px_165px_195px]">
          <div className="relative">
            <Search
              size={16}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-faint"
            />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search company, role, or source…"
              className="pl-11"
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
              <Button variant="primary" size="lg" onClick={() => setAddOpen(true)}>
                <Plus size={16} /> Add application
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
          <div className="hidden grid-cols-[minmax(250px,1.5fr)_minmax(160px,1fr)_140px_125px_190px_28px] items-center gap-4 border-b border-line px-6 py-4 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted lg:grid">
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
              const displayStatus = applicationDisplayStatus(
                application,
                application.rounds,
              );
              return (
                <Link
                  key={application.id}
                  href={`/applications/${application.id}`}
                  onClick={(event) => {
                    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
                      return;
                    }
                    rememberScroll();
                  }}
                  className="group block px-5 py-5 transition hover:bg-surface-2/60 sm:px-6 lg:grid lg:grid-cols-[minmax(250px,1.5fr)_minmax(160px,1fr)_140px_125px_190px_28px] lg:items-center lg:gap-4"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <CompanyLogo company={application.company} size={40} />
                    <div className="min-w-0">
                      <p className="truncate text-[15px] font-semibold text-ink">
                        {application.company.name}
                      </p>
                      <p className="mt-0.5 truncate text-[12px] text-muted">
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
                    <p className="truncate text-[12.5px] text-muted">{application.source}</p>
                    <p className="mt-1 truncate text-[11px] text-faint">
                      {application.category === "on_campus" ? "On-campus" : "Off-campus"}
                    </p>
                  </div>

                  <div className="hidden lg:block">
                    <p className="font-mono text-[11px] text-muted">
                      {formatDate(application.applied_on)}
                    </p>
                    <p className="mt-1 text-[10px] text-faint">
                      {formatRelativeDays(application.applied_on)}
                    </p>
                  </div>

                  <div className="hidden lg:block">
                    <Badge tone={stage >= 5 ? "emerald" : "neutral"}>
                      {stageLabel(stage)}
                    </Badge>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2 lg:mt-0 lg:justify-start">
                    <Badge tone={displayStatus.tone} dot>
                      {displayStatus.label}
                    </Badge>
                    <ChevronRight
                      size={16}
                      className="text-faint transition group-hover:translate-x-0.5 group-hover:text-muted lg:hidden"
                    />
                  </div>

                  <ChevronRight
                    size={16}
                    className="hidden text-faint transition group-hover:translate-x-0.5 group-hover:text-muted lg:block"
                  />
                </Link>
              );
            })}
          </div>
        </Card>
      )}

      <ApplicationFormDialog
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onSaved={(id) => router.push(`/applications/${id}`)}
      />
    </div>
  );
}
