"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  Activity,
  ArrowLeft,
  Banknote,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  Clock3,
  ExternalLink,
  Layers,
  ListChecks,
  MapPin,
  Pencil,
  Plus,
  Trash2,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { ApplicationFormDialog } from "@/components/application-form-dialog";
import { CompanyLogo } from "@/components/company-logo";
import { RoundFormDialog } from "@/components/round-form-dialog";
import { RoundTimeline } from "@/components/round-timeline";
import { StatusBadge } from "@/components/status-badge";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Modal,
  Segmented,
  Select,
} from "@/components/ui";
import {
  applicationDisplayStatus,
  applicationStage,
  canAddRounds,
  hasReachedInterview,
  stageLabel,
  STATUS_LABELS,
} from "@/lib/stages";
import { formatDate, formatInrPackage, formatRelativeDays } from "@/lib/format";
import { useData } from "@/lib/store";
import type { ApplicationStatus, Round } from "@/lib/types";

const STATUS_OPTIONS: Array<{ value: ApplicationStatus; label: string }> = [
  { value: "active", label: "In progress" },
  { value: "offer", label: "Offer received" },
  { value: "offer_accepted", label: "Offer accepted" },
  { value: "offer_declined", label: "Offer declined" },
  { value: "rejected", label: "Rejected" },
  { value: "withdrawn", label: "Withdrawn" },
  { value: "no_response", label: "No response" },
  { value: "not_shortlisted", label: "Not shortlisted" },
];

export default function ApplicationDetailPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const {
    applications,
    setShortlistOutcome,
    setStatus,
    deleteApplication,
    deleteRound,
  } = useData();

  const application = useMemo(
    () => applications.find((item) => item.id === id),
    [applications, id],
  );

  const [editOpen, setEditOpen] = useState(false);
  const [roundOpen, setRoundOpen] = useState(false);
  const [editingRound, setEditingRound] = useState<Round | null>(null);
  const [deleteAppOpen, setDeleteAppOpen] = useState(false);
  const [deleteRoundTarget, setDeleteRoundTarget] = useState<Round | null>(null);

  if (!application) {
    return (
      <div className="animate-fade">
        <Link
          href="/applications"
          className="mb-5 inline-flex items-center gap-1.5 text-[12.5px] font-medium text-muted transition hover:text-ink"
        >
          <ArrowLeft size={13} /> Back to applications
        </Link>
        <EmptyState
          icon={<BriefcaseBusiness size={18} />}
          title="Application not found"
          description="It may have been deleted, or it belongs to the other account."
          action={
            <Link href="/applications">
              <Button variant="primary">View applications</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const applicationId = application.id;
  const stage = applicationStage(application, application.rounds);
  const interview = hasReachedInterview(application.rounds);
  const gate = canAddRounds(application, application.rounds);
  const displayStatus = applicationDisplayStatus(application, application.rounds);
  const notShortlisted = application.status === "not_shortlisted";
  const hasStoppedRound = application.rounds.some(
    (round) =>
      round.type !== "shortlisting" &&
      (round.outcome === "failed" || round.outcome === "not_attended"),
  );
  const shortlist = application.rounds.find((round) => round.type === "shortlisting");
  const shortlistValue =
    shortlist?.outcome === "passed"
      ? "passed"
      : shortlist?.outcome === "failed"
        ? "failed"
        : "pending";
  const shortlistLocked =
    application.status !== "active" && application.status !== "not_shortlisted";

  const statusOptions = STATUS_OPTIONS.filter((option) => {
    if (application.category === "off_campus") return option.value !== "not_shortlisted";
    return option.value !== "no_response";
  });
  if (!statusOptions.some((option) => option.value === application.status)) {
    statusOptions.unshift({
      value: application.status,
      label: STATUS_LABELS[application.status],
    });
  }

  async function handleShortlist(next: "pending" | "passed" | "failed") {
    try {
      await setShortlistOutcome(applicationId, next);
      toast.success(
        next === "passed"
          ? "Shortlist passed — rounds are open."
          : next === "failed"
            ? "Marked as not shortlisted."
            : "Shortlist set back to awaiting.",
      );
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update shortlist.");
    }
  }

  async function handleStatus(next: ApplicationStatus) {
    try {
      await setStatus(applicationId, next);
      toast.success("Status updated.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update status.");
    }
  }

  async function markPlaced() {
    try {
      await setStatus(applicationId, "offer");
      toast.success("Marked as placed.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not mark as placed.");
    }
  }

  return (
    <div className="animate-fade">
      <Link
        href="/applications"
        scroll={false}
        className="mb-5 inline-flex items-center gap-1.5 text-[12.5px] font-medium text-muted transition hover:text-ink"
      >
        <ArrowLeft size={13} /> Back to applications
      </Link>

      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-4">
          <CompanyLogo company={application.company} size={56} className="rounded-2xl" />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-[27px] font-normal leading-tight tracking-[-0.035em] text-ink">
                {application.company.name}
              </h1>
              {notShortlisted ? null : (
                <Badge tone={displayStatus.tone} dot>
                  {displayStatus.label}
                </Badge>
              )}
            </div>
            <p className="mt-1 text-sm text-muted">{application.role_title}</p>
            <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
              <Badge
                tone={application.category === "on_campus" ? "blue" : "violet"}
                dot
              >
                {application.category === "on_campus" ? "On-campus" : "Off-campus"}
              </Badge>
              <Badge tone="neutral">{application.source}</Badge>
              <Badge tone="neutral">
                Applied {formatDate(application.applied_on)}
              </Badge>
              {application.location ? (
                <Badge tone="neutral">{application.location}</Badge>
              ) : null}
            </div>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <Button variant="secondary" onClick={() => setEditOpen(true)}>
            <Pencil size={14} /> Edit details
          </Button>
          {application.status === "active" && !displayStatus.failed ? (
            <Button
              variant="secondary"
              className="border-emerald/25 text-emerald hover:bg-emerald-soft/40"
              onClick={() => void markPlaced()}
            >
              <CheckCircle2 size={14} /> Mark as placed
            </Button>
          ) : null}
          {notShortlisted ? null : (
            <Button
              variant="primary"
              onClick={() => {
                setEditingRound(null);
                setRoundOpen(true);
              }}
              disabled={!gate.ok}
              title={!gate.ok ? gate.reason : undefined}
            >
              <Plus size={14} /> Add round
            </Button>
          )}
        </div>
      </div>

      <div
        className={
          notShortlisted
            ? "grid gap-5"
            : "grid gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(320px,0.8fr)]"
        }
      >
        <div className="space-y-4">
          {notShortlisted ? (
            <Card className="flex flex-wrap items-center justify-between gap-3 p-5">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-red-soft text-red">
                  <XCircle size={17} />
                </span>
                <p className="font-sans text-lg font-extrabold tracking-[-0.02em] text-ink">
                  Not shortlisted
                </p>
              </div>
              {shortlist?.completed_at ? (
                <p className="font-mono text-[11px] text-muted">
                  {formatDate(shortlist.completed_at)}
                </p>
              ) : null}
            </Card>
          ) : application.category === "on_campus" ? (
            <Card className="p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <ListChecks size={15} className="text-blue" />
                    <h2 className="font-sans text-lg font-extrabold tracking-[-0.02em] text-ink">
                      Shortlist gate
                    </h2>
                    {shortlist ? (
                      <Badge
                        tone={
                          shortlist.outcome === "passed"
                            ? "emerald"
                            : shortlist.outcome === "failed"
                              ? "red"
                              : "blue"
                        }
                      >
                        {shortlist.outcome === "passed"
                          ? "Passed"
                          : shortlist.outcome === "failed"
                            ? "Closed"
                            : "Awaiting"}
                      </Badge>
                    ) : null}
                  </div>
                </div>
                {shortlist?.completed_at ? (
                  <p className="font-mono text-[11px] text-muted">
                    {formatDate(shortlist.completed_at)}
                  </p>
                ) : null}
              </div>

              <div className="mt-4">
                <Segmented<"pending" | "passed" | "failed">
                  value={shortlistValue}
                  onChange={(value) => {
                    void handleShortlist(value);
                  }}
                  className={shortlistLocked ? "pointer-events-none opacity-60" : ""}
                  options={[
                    { value: "pending", label: "Awaiting" },
                    { value: "passed", label: "Shortlisted", dot: "var(--blue)" },
                    {
                      value: "failed",
                      label: "Not shortlisted",
                      dot: "var(--red)",
                    },
                  ]}
                />
                {shortlistLocked ? (
                  <p className="mt-2 text-[12px] text-amber">
                    Reopen this application to change the shortlist result.
                  </p>
                ) : null}
                {shortlistValue === "failed" ? (
                  <p className="mt-2 inline-flex items-center gap-1.5 text-[12px] text-red">
                    <XCircle size={12} /> Closed at the first gate. No later rounds can be added.
                  </p>
                ) : null}
              </div>
            </Card>
          ) : null}

          <Card className={notShortlisted ? "hidden" : "overflow-hidden"}>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-sans text-xl font-extrabold tracking-[-0.02em] text-ink">
                    Rounds
                  </h2>
                  <Badge tone="neutral">{application.rounds.length}</Badge>
                </div>
              </div>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setEditingRound(null);
                  setRoundOpen(true);
                }}
                disabled={!gate.ok}
                title={!gate.ok ? gate.reason : undefined}
              >
                <Plus size={13} /> Add round
              </Button>
            </div>

            <div className="p-6">
              {application.rounds.length === 0 ? (
                <EmptyState
                  icon={<Layers size={18} />}
                  title="No rounds yet"
                  description={
                    application.category === "on_campus"
                      ? "Pass the shortlist, then add your first OA or interview."
                      : "Wait for a response email, then log the OA, screening, or interview here."
                  }
                  action={
                    <Button
                      variant="primary"
                      onClick={() => {
                        setEditingRound(null);
                        setRoundOpen(true);
                      }}
                      disabled={!gate.ok}
                    >
                      <Plus size={14} /> Add the first round
                    </Button>
                  }
                />
              ) : (
                <RoundTimeline
                  application={application}
                  onEdit={(round) => {
                    setEditingRound(round);
                    setRoundOpen(true);
                  }}
                  onDelete={(round) => setDeleteRoundTarget(round)}
                />
              )}
              {!gate.ok && !notShortlisted ? (
                <p className="mt-5 rounded-xl border border-amber/15 bg-amber-soft/30 px-4 py-3 text-[12.5px] leading-relaxed text-amber">
                  {gate.reason}
                </p>
              ) : null}
            </div>
          </Card>
        </div>

        <div className="space-y-4">
          {notShortlisted ? null : (
            <Card className="p-6">
              <h2 className="font-sans text-lg font-extrabold tracking-[-0.02em] text-ink">
                Status
              </h2>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">
                Move the application to its current real-world state.
              </p>
              <div className="mt-3">
                <Select
                  value={application.status}
                  onChange={(event) => {
                    void handleStatus(event.target.value as ApplicationStatus);
                  }}
                  aria-label="Application status"
                >
                  {statusOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="mt-3">
                <StatusBadge status={application.status} />
              </div>
            </Card>
          )}

          <div
            className={
              notShortlisted ? "grid gap-5 lg:grid-cols-2" : "space-y-4"
            }
          >
            <Card className="p-6">
              <h2 className="font-sans text-lg font-extrabold tracking-[-0.02em] text-ink">
                Snapshot
            </h2>
            <div className="mt-3 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 text-[12.5px] text-muted">
                  <Activity size={13} className="text-faint" /> Current stage
                </span>
                <Badge tone={stage >= 3 ? "amber" : stage >= 1 ? "violet" : "neutral"}>
                  {stageLabel(stage)}
                </Badge>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 text-[12.5px] text-muted">
                  <CheckCircle2 size={13} className="text-faint" /> Interview call
                </span>
                <Badge tone={interview ? "blue" : "neutral"}>
                  {interview ? "Yes" : "Not yet"}
                </Badge>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 text-[12.5px] text-muted">
                  <Clock3 size={13} className="text-faint" /> Last update
                </span>
                <span className="text-[12.5px] text-muted">
                  {formatRelativeDays(application.updated_at)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 text-[12.5px] text-muted">
                  <CalendarDays size={13} className="text-faint" /> Applied
                </span>
                <span className="text-[12.5px] text-muted">
                  {formatDate(application.applied_on)}
                </span>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="font-sans text-lg font-extrabold tracking-[-0.02em] text-ink">
              Details
            </h2>
            <div className="mt-4 space-y-3 text-[12.5px]">
              <div className="flex items-start justify-between gap-3">
                <span className="text-muted">Source</span>
                <span className="text-right font-medium text-ink">
                  {application.source}
                </span>
              </div>
              {application.package ? (
                <div className="flex items-start justify-between gap-3">
                  <span className="inline-flex items-center gap-1.5 text-muted">
                    <Banknote size={12} className="text-faint" /> Package
                  </span>
                  <span className="text-right font-medium text-ink">
                    {formatInrPackage(application.package)}
                  </span>
                </div>
              ) : null}
              {application.location ? (
                <div className="flex items-start justify-between gap-3">
                  <span className="inline-flex items-center gap-1.5 text-muted">
                    <MapPin size={12} className="text-faint" /> Location
                  </span>
                  <span className="text-right font-medium text-ink">
                    {application.location}
                  </span>
                </div>
              ) : null}
              {application.employment_type ? (
                <div className="flex items-start justify-between gap-3">
                  <span className="text-muted">Type</span>
                  <span className="text-right font-medium text-ink">
                    {application.employment_type}
                    {application.work_mode ? ` · ${application.work_mode}` : ""}
                  </span>
                </div>
              ) : null}
              {application.source_url ? (
                <a
                  href={application.source_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-blue transition hover:underline"
                >
                  <ExternalLink size={12} /> Open job link
                </a>
              ) : null}
            </div>

            <div className="mt-5 border-t border-line pt-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-muted">
                Notes
              </p>
              <p className="mt-2 whitespace-pre-wrap text-[12.5px] leading-relaxed text-muted">
                {application.notes || "No notes yet."}
              </p>
            </div>
          </Card>
          </div>

          <Button
            variant="danger"
            className="w-full"
            onClick={() => setDeleteAppOpen(true)}
          >
            <Trash2 size={14} /> Delete application
          </Button>
          <p className="px-1 text-center text-[11px] text-muted">
            Deleting removes all rounds for this application.
          </p>
        </div>
      </div>

      <ApplicationFormDialog
        open={editOpen}
        onClose={() => setEditOpen(false)}
        initial={application}
      />

      <RoundFormDialog
        open={roundOpen}
        onClose={() => {
          setRoundOpen(false);
          setEditingRound(null);
        }}
        application={application}
        round={editingRound}
      />

      <Modal
        open={deleteAppOpen}
        onClose={() => setDeleteAppOpen(false)}
        title="Delete this application?"
        description={`${application.company.name} and all of its rounds will be removed. This cannot be undone.`}
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeleteAppOpen(false)}>
              Keep it
            </Button>
            <Button
              variant="danger"
              onClick={async () => {
                try {
                  await deleteApplication(application.id);
                  toast.success("Application deleted.");
                  router.push("/applications");
                } catch (error) {
                  toast.error(
                    error instanceof Error
                      ? error.message
                      : "Could not delete the application.",
                  );
                }
              }}
            >
              Delete application
            </Button>
          </>
        }
      >
        <div className="rounded-xl border border-red/15 bg-red-soft/40 px-4 py-4 text-[13px] leading-relaxed text-red">
          This is a hard delete. Export your CSV first if you want a record.
        </div>
      </Modal>

      <Modal
        open={Boolean(deleteRoundTarget)}
        onClose={() => setDeleteRoundTarget(null)}
        title="Delete this round?"
        description={
          deleteRoundTarget
            ? `${deleteRoundTarget.label} will be removed from the timeline.`
            : undefined
        }
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeleteRoundTarget(null)}>
              Keep it
            </Button>
            <Button
              variant="danger"
              onClick={async () => {
                if (!deleteRoundTarget) return;
                try {
                  await deleteRound(deleteRoundTarget.id);
                  toast.success("Round deleted.");
                  setDeleteRoundTarget(null);
                } catch (error) {
                  toast.error(
                    error instanceof Error ? error.message : "Could not delete the round.",
                  );
                }
              }}
            >
              Delete round
            </Button>
          </>
        }
      >
        <p className="text-[13px] leading-relaxed text-muted">
          Removing a round changes your stage and analytics. The shortlisting round
          cannot be deleted; use the shortlist control instead.
        </p>
      </Modal>
    </div>
  );
}
