import { formatInrPackage } from "@/lib/format";
import { applicationStage, stageLabel } from "@/lib/stages";
import type { ApplicationWithRounds } from "@/lib/types";

function escapeCsv(value: string | null | undefined) {
  const text = value ?? "";
  if (/[",\n\r]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

function roundsSummary(application: ApplicationWithRounds) {
  return [...application.rounds]
    .sort((a, b) => a.sequence - b.sequence)
    .map((round) => `${round.label}: ${round.outcome.replace("_", " ")}`)
    .join("; ");
}

export function applicationsToCsv(applications: ApplicationWithRounds[]) {
  const headers = [
    "Company",
    "Role",
    "Category",
    "Source",
    "Applied on",
    "Status",
    "Stage",
    "Rounds",
    "Location",
    "Package",
    "Notes",
  ];

  const rows = applications.map((application) => [
    application.company.name,
    application.role_title,
    application.category === "on_campus" ? "On-campus" : "Off-campus",
    application.source,
    application.applied_on,
    application.status.replaceAll("_", " "),
    stageLabel(applicationStage(application, application.rounds)),
    roundsSummary(application),
    application.location ?? "",
    formatInrPackage(application.package),
    application.notes ?? "",
  ]);

  return [headers, ...rows]
    .map((row) => row.map((cell) => escapeCsv(cell)).join(","))
    .join("\r\n");
}
