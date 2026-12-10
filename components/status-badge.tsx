import { Badge } from "@/components/ui";
import { STATUS_LABELS } from "@/lib/stages";
import type { ApplicationStatus } from "@/lib/types";

const TONES: Record<
  ApplicationStatus,
  "neutral" | "emerald" | "violet" | "amber" | "red" | "blue"
> = {
  active: "amber",
  offer: "emerald",
  offer_accepted: "emerald",
  offer_declined: "neutral",
  rejected: "red",
  withdrawn: "neutral",
  no_response: "neutral",
  not_shortlisted: "red",
};

export function StatusBadge({ status }: { status: ApplicationStatus }) {
  return (
    <Badge tone={TONES[status]} dot>
      {STATUS_LABELS[status]}
    </Badge>
  );
}
