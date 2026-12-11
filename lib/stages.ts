import type {
  Application,
  ApplicationStatus,
  Round,
  RoundOutcome,
  RoundType,
} from "@/lib/types";

export const ROUND_RANK: Record<RoundType, number | null> = {
  shortlisting: 1,
  online_assessment: 2,
  screening_call: 2,
  technical_interview: 3,
  group_discussion: 4,
  managerial_interview: 4,
  hr_interview: 4,
  other: null,
};

export const INTERVIEW_ROUND_TYPES: RoundType[] = [
  "screening_call",
  "technical_interview",
  "managerial_interview",
  "hr_interview",
];

export const ROUND_TYPES: RoundType[] = [
  "online_assessment",
  "screening_call",
  "technical_interview",
  "hr_interview",
  "group_discussion",
  "managerial_interview",
  "other",
];

export const ROUND_TYPE_LABELS: Record<RoundType, string> = {
  shortlisting: "Shortlisting",
  online_assessment: "Online assessment",
  screening_call: "Screening call",
  technical_interview: "Technical interview",
  hr_interview: "HR interview",
  group_discussion: "Group discussion",
  managerial_interview: "Managerial interview",
  other: "Other",
};

export const ROUND_TYPE_SHORT: Record<RoundType, string> = {
  shortlisting: "Shortlist",
  online_assessment: "OA",
  screening_call: "Screening",
  technical_interview: "Technical",
  hr_interview: "HR",
  group_discussion: "GD",
  managerial_interview: "Managerial",
  other: "Other",
};

export const STATUS_LABELS: Record<ApplicationStatus, string> = {
  active: "In progress",
  offer: "Offer received",
  offer_accepted: "Offer accepted",
  offer_declined: "Offer declined",
  rejected: "Rejected",
  withdrawn: "Withdrawn",
  no_response: "No response",
  not_shortlisted: "Not shortlisted",
};

export const STAGE_LABELS = [
  "Applied",
  "Shortlisted",
  "OA",
  "Technical",
  "Final",
  "Offer",
] as const;

export const REACHED_OUTCOMES: RoundOutcome[] = ["pending", "passed", "failed"];

export function isReached(round: Pick<Round, "outcome">) {
  return REACHED_OUTCOMES.includes(round.outcome);
}

export function isOffered(status: ApplicationStatus) {
  return status === "offer" || status === "offer_accepted" || status === "offer_declined";
}

export function isNotOffered(status: ApplicationStatus) {
  return status === "rejected" || status === "no_response" || status === "not_shortlisted";
}

export function isTerminalStatus(status: ApplicationStatus) {
  return status !== "active";
}

export function hasReachedInterview(rounds: Round[]) {
  return rounds.some(
    (round) => isReached(round) && INTERVIEW_ROUND_TYPES.includes(round.type),
  );
}

export function hasReachedNextRounds(
  application: Pick<Application, "category">,
  rounds: Round[],
) {
  const reached = rounds.filter(isReached);
  if (application.category === "on_campus") {
    const shortlistPassed = reached.some(
      (round) => round.type === "shortlisting" && round.outcome === "passed",
    );
    const laterRound = reached.some((round) => round.type !== "shortlisting");
    return shortlistPassed || laterRound;
  }
  return reached.length > 0;
}

export function applicationStage(
  application: Pick<Application, "category" | "status">,
  rounds: Round[],
) {
  if (application.status === "not_shortlisted") return 0;

  let stage = 0;
  const shortlistPassed = rounds.some(
    (round) => round.type === "shortlisting" && round.outcome === "passed",
  );
  if (application.category === "on_campus" && shortlistPassed) {
    stage = 1;
  }

  for (const round of rounds) {
    if (!isReached(round)) continue;
    if (round.type === "shortlisting") continue;
    const rank = ROUND_RANK[round.type];
    if (rank !== null) stage = Math.max(stage, rank);
  }

  if (isOffered(application.status)) stage = 5;
  return stage;
}

export type ApplicationDisplayTone = "neutral" | "emerald" | "amber" | "red";

export function failedRoundLabel(round: Pick<Round, "type">) {
  switch (round.type) {
    case "online_assessment":
      return "Online assessment failed";
    case "screening_call":
      return "Screening failed";
    case "technical_interview":
    case "hr_interview":
    case "managerial_interview":
      return "Interview failed";
    case "group_discussion":
      return "Group discussion failed";
    default:
      return "Round failed";
  }
}

export function notAttendedLabel(round: Pick<Round, "type">) {
  switch (round.type) {
    case "online_assessment":
      return "OA not attended";
    case "screening_call":
    case "technical_interview":
    case "hr_interview":
    case "managerial_interview":
      return "Interview not attended";
    case "group_discussion":
      return "GD not attended";
    default:
      return "Round not attended";
  }
}

export function applicationDisplayStatus(
  application: Pick<Application, "status">,
  rounds: Round[],
): { label: string; tone: ApplicationDisplayTone; failed: boolean } {
  const shortlist = rounds.find((round) => round.type === "shortlisting");
  if (application.status === "not_shortlisted" || shortlist?.outcome === "failed") {
    return { label: "Not shortlisted", tone: "red", failed: true };
  }

  if (application.status === "offer" || application.status === "offer_accepted") {
    return { label: STATUS_LABELS[application.status], tone: "emerald", failed: false };
  }

  if (application.status === "offer_declined") {
    return { label: "Offer declined", tone: "neutral", failed: false };
  }

  const stopped = rounds
    .filter(
      (round) =>
        round.type !== "shortlisting" &&
        (round.outcome === "failed" || round.outcome === "not_attended"),
    )
    .sort((a, b) => a.sequence - b.sequence)[0];

  if (stopped) {
    return {
      label:
        stopped.outcome === "not_attended"
          ? notAttendedLabel(stopped)
          : failedRoundLabel(stopped),
      tone: "red",
      failed: true,
    };
  }

  if (application.status === "rejected") {
    return { label: "Rejected", tone: "red", failed: true };
  }
  if (application.status === "withdrawn") {
    return { label: "Withdrawn", tone: "neutral", failed: true };
  }
  if (application.status === "no_response") {
    return { label: "No response", tone: "neutral", failed: true };
  }

  return { label: "In progress", tone: "amber", failed: false };
}
export function stageLabel(stage: number) {
  return STAGE_LABELS[Math.max(0, Math.min(5, stage))];
}

export function canAddRounds(
  application: Pick<Application, "category" | "status">,
  rounds: Round[] = [],
) {
  if (application.status !== "active") {
    return { ok: false, reason: "Reopen this application to add another round." };
  }
  if (
    application.category === "on_campus" &&
    !rounds.some((round) => round.type === "shortlisting" && round.outcome === "passed")
  ) {
    return { ok: false, reason: "Pass the shortlist before adding rounds." };
  }
  const stopped = rounds.find(
    (round) =>
      round.type !== "shortlisting" &&
      (round.outcome === "failed" || round.outcome === "not_attended"),
  );
  if (stopped) {
    return {
      ok: false,
      reason: `${
        stopped.outcome === "not_attended"
          ? notAttendedLabel(stopped)
          : failedRoundLabel(stopped)
      } — no further rounds can be added.`,
    };
  }
  return { ok: true };
}

export function canChangeShortlist(
  application: Pick<Application, "category" | "status">,
  rounds: Round[],
  next: "pending" | "passed" | "failed",
) {
  if (application.category !== "on_campus") {
    return { ok: false, reason: "Shortlisting only applies to on-campus applications." };
  }
  if (application.status !== "active" && application.status !== "not_shortlisted") {
    return { ok: false, reason: "Reopen this application before changing the shortlist." };
  }

  const shortlist = rounds.find((round) => round.type === "shortlisting");
  if (!shortlist) {
    return { ok: false, reason: "The shortlisting round is missing." };
  }

  const laterRounds = rounds.filter(
    (round) => round.type !== "shortlisting" && round.sequence > shortlist.sequence,
  );

  if (shortlist.outcome === "passed" && next !== "passed" && laterRounds.length > 0) {
    return {
      ok: false,
      reason: "Remove the later rounds before marking this as not shortlisted.",
    };
  }

  return { ok: true };
}

const LABEL_PREFIX: Record<RoundType, string> = {
  shortlisting: "Shortlisting",
  online_assessment: "OA",
  screening_call: "Screening",
  technical_interview: "Technical",
  hr_interview: "HR",
  group_discussion: "GD",
  managerial_interview: "Managerial",
  other: "Other",
};

export function roundPrefix(type: RoundType) {
  return LABEL_PREFIX[type];
}

export function nextRoundLabels(type: RoundType, existing: Round[], count: number) {
  const prefix = LABEL_PREFIX[type];
  const used = existing
    .filter((round) => round.type === type)
    .map((round) => {
      const match = round.label.match(new RegExp(`^${prefix.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s+(\\d+)$`, "i"));
      return match ? Number(match[1]) : null;
    })
    .filter((value): value is number => value !== null);

  const start = used.length > 0 ? Math.max(...used) + 1 : 1;
  return Array.from({ length: count }, (_, index) => `${prefix} ${start + index}`);
}

export function sortRounds(rounds: Round[]) {
  return [...rounds].sort((a, b) => a.sequence - b.sequence);
}
