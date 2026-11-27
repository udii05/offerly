import { format, parseISO, startOfISOWeek, subWeeks } from "date-fns";
import {
  hasReachedInterview,
  hasReachedNextRounds,
  isNotOffered,
  isOffered,
  isReached,
  ROUND_TYPES,
  ROUND_TYPE_LABELS,
} from "@/lib/stages";
import type {
  ApplicationWithRounds,
  Category,
  CategoryFilter,
  FlowCounts,
  FlowLane,
  Metrics,
  Round,
  RoundPerformance,
  SourcePerformance,
  WeeklyActivity,
} from "@/lib/types";

function emptyCounts(): FlowCounts {
  return {
    applied: 0,
    nextRounds: 0,
    interview: 0,
    offered: 0,
    notOffered: 0,
    inProgress: 0,
    withdrawn: 0,
    accepted: 0,
    declined: 0,
    offerPending: 0,
    notOfferedBreakdown: {
      rejected: 0,
      noResponse: 0,
      notShortlisted: 0,
    },
  };
}

export function filterApplications(
  applications: ApplicationWithRounds[],
  category: CategoryFilter,
) {
  if (category === "all") return applications;
  return applications.filter((application) => application.category === category);
}

export function computeFlowLanes(applications: ApplicationWithRounds[]): FlowLane[] {
  return (["on_campus", "off_campus"] as Category[]).map((category) => {
    const scoped = applications.filter((application) => application.category === category);
    const counts = emptyCounts();
    counts.applied = scoped.length;

    for (const application of scoped) {
      if (hasReachedNextRounds(application, application.rounds)) counts.nextRounds += 1;
      if (hasReachedInterview(application.rounds)) counts.interview += 1;

      if (isOffered(application.status)) counts.offered += 1;
      if (isNotOffered(application.status)) counts.notOffered += 1;
      if (application.status === "active") counts.inProgress += 1;
      if (application.status === "withdrawn") counts.withdrawn += 1;
      if (application.status === "offer_accepted") counts.accepted += 1;
      if (application.status === "offer_declined") counts.declined += 1;
      if (application.status === "offer") counts.offerPending += 1;

      if (application.status === "rejected") counts.notOfferedBreakdown.rejected += 1;
      if (application.status === "no_response") counts.notOfferedBreakdown.noResponse += 1;
      if (application.status === "not_shortlisted") {
        counts.notOfferedBreakdown.notShortlisted += 1;
      }
    }

    return { category, counts };
  });
}

export function computeMetrics(
  applications: ApplicationWithRounds[],
  category: CategoryFilter,
): Metrics {
  const scoped = filterApplications(applications, category);
  const total = scoped.length;
  const interviewed = scoped.filter((application) =>
    hasReachedInterview(application.rounds),
  ).length;
  const offeredApps = scoped.filter((application) => isOffered(application.status));
  const accepted = scoped.filter(
    (application) => application.status === "offer_accepted",
  ).length;
  const declined = scoped.filter(
    (application) => application.status === "offer_declined",
  ).length;

  const onCampus = applications.filter((application) => application.category === "on_campus");
  const offCampus = applications.filter(
    (application) =>
      application.category === "off_campus" && application.status !== "withdrawn",
  );

  const shortlisted = onCampus.filter((application) =>
    application.rounds.some(
      (round) => round.type === "shortlisting" && round.outcome === "passed",
    ),
  ).length;

  const heardBack = offCampus.filter((application) => {
    const hasRound = application.rounds.some(isReached);
    return hasRound || application.status === "rejected" || isOffered(application.status);
  }).length;

  return {
    applications: total,
    active: scoped.filter((application) => application.status === "active").length,
    interviewRate: total > 0 ? interviewed / total : null,
    offerRate: total > 0 ? offeredApps.length / total : null,
    offerAcceptanceRate:
      offeredApps.length > 0 ? accepted / offeredApps.length : null,
    shortlistRate:
      category === "off_campus" || onCampus.length === 0
        ? null
        : shortlisted / onCampus.length,
    heardBackRate:
      category === "on_campus" || offCampus.length === 0
        ? null
        : heardBack / offCampus.length,
    offered: offeredApps.length,
    accepted,
    declined,
  };
}

export function computeRoundPerformance(rounds: Round[]): RoundPerformance[] {
  const decided = rounds.filter(
    (round) =>
      round.type !== "shortlisting" &&
      (round.outcome === "passed" || round.outcome === "failed"),
  );

  return ROUND_TYPES.map((type) => {
    const scoped = decided.filter((round) => round.type === type);
    const passed = scoped.filter((round) => round.outcome === "passed").length;
    const failed = scoped.filter((round) => round.outcome === "failed").length;
    return {
      type,
      label: ROUND_TYPE_LABELS[type],
      passed,
      failed,
      rate: passed + failed > 0 ? passed / (passed + failed) : null,
    };
  }).filter((item) => item.passed + item.failed > 0);
}

export function computeWeeklyActivity(
  applications: ApplicationWithRounds[],
  weeksCount = 12,
): WeeklyActivity[] {
  const currentWeekStart = startOfISOWeek(new Date());
  const weekStarts = Array.from({ length: weeksCount }, (_, index) =>
    startOfISOWeek(subWeeks(currentWeekStart, weeksCount - 1 - index)),
  );

  const buckets = new Map(
    weekStarts.map((date) => [
      format(date, "yyyy-MM-dd"),
      { applications: 0, interviews: 0 },
    ]),
  );

  for (const application of applications) {
    const applied = parseISO(application.applied_on);
    if (Number.isNaN(applied.getTime())) continue;
    const key = format(startOfISOWeek(applied), "yyyy-MM-dd");
    const bucket = buckets.get(key);
    if (!bucket) continue;
    bucket.applications += 1;
    if (hasReachedInterview(application.rounds)) bucket.interviews += 1;
  }

  return weekStarts.map((date) => {
    const key = format(date, "yyyy-MM-dd");
    const bucket = buckets.get(key) ?? { applications: 0, interviews: 0 };
    return {
      weekStart: key,
      applications: bucket.applications,
      interviews: bucket.interviews,
      interviewRate:
        bucket.applications > 0 ? bucket.interviews / bucket.applications : null,
    };
  });
}

export function computeSourcePerformance(
  applications: ApplicationWithRounds[],
): SourcePerformance[] {
  const offCampus = applications.filter(
    (application) =>
      application.category === "off_campus" && application.status !== "withdrawn",
  );

  const groups = new Map<
    string,
    { applications: number; heardBack: number; interviews: number; offered: number }
  >();

  for (const application of offCampus) {
    const source = application.source || "Other";
    const group = groups.get(source) ?? {
      applications: 0,
      heardBack: 0,
      interviews: 0,
      offered: 0,
    };
    group.applications += 1;

    const hasRound = application.rounds.some(isReached);
    if (hasRound || application.status === "rejected" || isOffered(application.status)) {
      group.heardBack += 1;
    }
    if (hasReachedInterview(application.rounds)) group.interviews += 1;
    if (isOffered(application.status)) group.offered += 1;

    groups.set(source, group);
  }

  return [...groups.entries()]
    .map(([source, group]) => ({
      source,
      applications: group.applications,
      heardBack: group.heardBack,
      interviewRate:
        group.applications > 0 ? group.interviews / group.applications : null,
      offered: group.offered,
    }))
    .sort((a, b) => b.applications - a.applications);
}
