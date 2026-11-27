"use client";

import { FormEvent, useEffect, useState } from "react";
import { toast } from "sonner";
import {
  Button,
  Field,
  Input,
  Modal,
  Select,
  Textarea,
} from "@/components/ui";
import { ROUND_TYPES, ROUND_TYPE_LABELS } from "@/lib/stages";
import { useData } from "@/lib/store";
import type {
  ApplicationWithRounds,
  Round,
  RoundOutcome,
  RoundType,
} from "@/lib/types";

const OUTCOMES: Array<{ value: RoundOutcome; label: string }> = [
  { value: "pending", label: "Pending / scheduled" },
  { value: "passed", label: "Passed" },
  { value: "failed", label: "Failed" },
  { value: "not_attended", label: "Not attended" },
  { value: "cancelled", label: "Cancelled" },
];

function toLocalInput(value: string | null) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const offset = date.getTimezoneOffset();
  const local = new Date(date.getTime() - offset * 60_000);
  return local.toISOString().slice(0, 16);
}

export function RoundFormDialog({
  open,
  onClose,
  application,
  round,
}: {
  open: boolean;
  onClose: () => void;
  application: ApplicationWithRounds;
  round?: Round | null;
}) {
  const { addRounds, updateRound } = useData();
  const editing = Boolean(round);
  const [type, setType] = useState<Exclude<RoundType, "shortlisting">>(
    "online_assessment",
  );
  const [count, setCount] = useState(1);
  const [label, setLabel] = useState("");
  const [date, setDate] = useState("");
  const [outcome, setOutcome] = useState<RoundOutcome>("pending");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (round) {
      setType(round.type === "shortlisting" ? "online_assessment" : round.type);
      setCount(1);
      setLabel(round.label);
      setDate(toLocalInput(round.scheduled_at ?? round.completed_at));
      setOutcome(round.outcome);
      setNotes(round.notes ?? "");
    } else {
      setType("online_assessment");
      setCount(1);
      setLabel("");
      setDate("");
      setOutcome("pending");
      setNotes("");
    }
  }, [open, round]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    try {
      const isoDate = date ? new Date(date).toISOString() : null;
      if (round) {
        await updateRound(round.id, {
          label: label || round.label,
          outcome,
          notes: notes || null,
          scheduled_at: outcome === "pending" ? isoDate : null,
          completed_at:
            outcome === "pending"
              ? null
              : isoDate ?? round.completed_at ?? new Date().toISOString(),
        });
        toast.success("Round updated.");
      } else {
        await addRounds(application.id, {
          type,
          count,
          label: count === 1 ? label || undefined : undefined,
          date: isoDate,
          outcome,
          notes: notes || null,
        });
        toast.success(count > 1 ? `${count} rounds added.` : "Round added.");
      }
      onClose();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save the round.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? "Edit round" : "Add round"}
      description={
        editing
          ? "Correct the outcome, date, or notes for this round."
          : "Add one or more rounds. Pending rounds with a date appear in Upcoming rounds."
      }
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="round-form" variant="primary" disabled={saving}>
            {saving ? "Saving…" : editing ? "Save round" : "Add round"}
          </Button>
        </>
      }
    >
      <form id="round-form" onSubmit={submit} className="space-y-4">
        {!editing ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Round type">
              <Select
                value={type}
                onChange={(event) =>
                  setType(
                    event.target.value as Exclude<RoundType, "shortlisting">,
                  )
                }
              >
                {ROUND_TYPES.map((roundType) => (
                  <option key={roundType} value={roundType}>
                    {ROUND_TYPE_LABELS[roundType]}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="How many?" hint="Add 2 OAs or 3 technical rounds in one go.">
              <Select
                value={count}
                onChange={(event) => setCount(Number(event.target.value))}
              >
                {[1, 2, 3, 4, 5].map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
        ) : (
          <div className="rounded-xl border border-line bg-surface-2/60 px-3 py-2.5">
            <p className="text-[10px] uppercase tracking-[0.08em] text-faint">Round type</p>
            <p className="mt-0.5 text-xs font-semibold text-ink">
              {ROUND_TYPE_LABELS[type]}
            </p>
          </div>
        )}

        <Field
          label="Label"
          hint={
            !editing && count > 1
              ? "Labels are numbered automatically when adding multiple rounds."
              : "Optional — e.g. OA 1, Technical 2."
          }
        >
          <Input
            value={label}
            onChange={(event) => setLabel(event.target.value)}
            placeholder="Auto-labelled"
            disabled={!editing && count > 1}
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Date"
            hint={
              outcome === "pending"
                ? "The scheduled date. Leave empty if not scheduled yet."
                : "The date this round was completed."
            }
          >
            <Input
              type="datetime-local"
              value={date}
              onChange={(event) => setDate(event.target.value)}
            />
          </Field>
          <Field label="Outcome">
            <Select
              value={outcome}
              onChange={(event) => setOutcome(event.target.value as RoundOutcome)}
            >
              {OUTCOMES.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        <Field label="Notes">
          <Textarea
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="What was asked, how it felt, what to prep next…"
          />
        </Field>
      </form>
    </Modal>
  );
}
