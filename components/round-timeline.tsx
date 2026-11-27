"use client";

import {
  Code2,
  ListChecks,
  MessageCircle,
  Monitor,
  MoreHorizontal,
  Pencil,
  PhoneCall,
  Trash2,
  UserRound,
  Users,
  type LucideIcon,
} from "lucide-react";
import { Badge, Button } from "@/components/ui";
import { formatDateTime } from "@/lib/format";
import { ROUND_TYPE_LABELS, sortRounds } from "@/lib/stages";
import type { ApplicationWithRounds, Round, RoundOutcome, RoundType } from "@/lib/types";
import { cn } from "@/lib/utils";

const ICONS: Record<RoundType, LucideIcon> = {
  shortlisting: ListChecks,
  online_assessment: Monitor,
  screening_call: PhoneCall,
  technical_interview: Code2,
  hr_interview: MessageCircle,
  group_discussion: Users,
  managerial_interview: UserRound,
  other: MoreHorizontal,
};

const OUTCOME_TONE: Record<
  RoundOutcome,
  { badge: "neutral" | "emerald" | "amber" | "red" | "blue"; circle: string; label: string }
> = {
  passed: {
    badge: "emerald",
    circle: "bg-emerald-soft text-emerald border-emerald/20",
    label: "Passed",
  },
  failed: {
    badge: "red",
    circle: "bg-red-soft text-red border-red/20",
    label: "Failed",
  },
  pending: {
    badge: "blue",
    circle: "bg-blue-soft text-blue border-blue/20",
    label: "Pending",
  },
  not_attended: {
    badge: "amber",
    circle: "bg-amber-soft text-amber border-amber/20",
    label: "Not attended",
  },
  cancelled: {
    badge: "neutral",
    circle: "bg-surface-2 text-muted border-line",
    label: "Cancelled",
  },
};

export function RoundTimeline({
  application,
  onEdit,
  onDelete,
}: {
  application: ApplicationWithRounds;
  onEdit: (round: Round) => void;
  onDelete: (round: Round) => void;
}) {
  const rounds = sortRounds(application.rounds);

  return (
    <div className="relative space-y-2.5 before:absolute before:bottom-5 before:left-[17px] before:top-5 before:w-px before:bg-line">
      {rounds.map((round) => {
        const Icon = ICONS[round.type];
        const tone = OUTCOME_TONE[round.outcome];
        const date = round.completed_at ?? round.scheduled_at;
        const isShortlist = round.type === "shortlisting";

        return (
          <div key={round.id} className="relative flex gap-3.5">
            <span
              className={cn(
                "z-10 mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border",
                tone.circle,
              )}
            >
              <Icon size={14} strokeWidth={1.8} />
            </span>

            <div
              className={cn(
                "min-w-0 flex-1 rounded-xl border px-3.5 py-3",
                isShortlist
                  ? "border-line bg-surface-2/50"
                  : "border-line bg-surface",
              )}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-[13px] font-semibold text-ink">
                      {isShortlist ? "Shortlist gate" : round.label}
                    </p>
                    <Badge tone={tone.badge}>{tone.label}</Badge>
                    {!isShortlist && round.label !== ROUND_TYPE_LABELS[round.type] ? (
                      <span className="font-mono text-[9px] uppercase tracking-[0.08em] text-faint">
                        {ROUND_TYPE_LABELS[round.type]}
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1 text-[10px] text-muted">
                    {date
                      ? `${round.outcome === "pending" ? "Scheduled" : "Completed"} · ${formatDateTime(date)}`
                      : "No date recorded"}
                  </p>
                </div>

                {!isShortlist ? (
                  <div className="flex items-center gap-0.5">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      aria-label={`Edit ${round.label}`}
                      onClick={() => onEdit(round)}
                    >
                      <Pencil size={12} />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-faint hover:text-red"
                      aria-label={`Delete ${round.label}`}
                      onClick={() => onDelete(round)}
                    >
                      <Trash2 size={12} />
                    </Button>
                  </div>
                ) : null}
              </div>

              {round.notes ? (
                <p className="mt-2 border-t border-line pt-2 text-[11px] leading-relaxed text-muted">
                  {round.notes}
                </p>
              ) : null}
            </div>
          </div>
        );
      })}
    </div>
  );
}
