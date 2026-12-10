"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { CompanyCombobox } from "@/components/company-combobox";
import {
  Button,
  Field,
  Input,
  Modal,
  Segmented,
  Select,
  Textarea,
} from "@/components/ui";
import { formatInrPackage, todayISO } from "@/lib/format";
import { useData } from "@/lib/store";
import type {
  ApplicationWithRounds,
  Category,
  ShortlistResult,
} from "@/lib/types";

const ON_CAMPUS_SOURCES = ["Neopat", "Other"];
const OFF_CAMPUS_SOURCES = [
  "LinkedIn",
  "Naukri",
  "Wellfound",
  "Y Combinator",
  "Referral",
  "Company site",
  "Other",
];

export function ApplicationFormDialog({
  open,
  onClose,
  initial,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  initial?: ApplicationWithRounds | null;
  onSaved?: (id: string) => void;
}) {
  const {
    companies,
    createApplication,
    updateApplication,
    createCompany,
    setShortlistOutcome,
  } = useData();
  const [category, setCategory] = useState<Category>("on_campus");
  const [companyId, setCompanyId] = useState<string | null>(null);
  const [roleTitle, setRoleTitle] = useState("");
  const [source, setSource] = useState("Neopat");
  const [sourceUrl, setSourceUrl] = useState("");
  const [appliedOn, setAppliedOn] = useState(todayISO());
  const [pkg, setPkg] = useState("");
  const [location, setLocation] = useState("");
  const [employmentType, setEmploymentType] = useState("Full-time");
  const [workMode, setWorkMode] = useState("Onsite");
  const [notes, setNotes] = useState("");
  const [shortlistResult, setShortlistResult] = useState<ShortlistResult>("awaiting");
  const [outcome, setOutcome] = useState<"active" | "offer">("active");
  const [saving, setSaving] = useState(false);

  const isEditing = Boolean(initial);
  const sourceOptions = useMemo(() => {
    const base = category === "on_campus" ? ON_CAMPUS_SOURCES : OFF_CAMPUS_SOURCES;
    return source && !base.includes(source) ? [source, ...base] : base;
  }, [category, source]);

  useEffect(() => {
    if (!open) return;
    if (initial) {
      setCategory(initial.category);
      setCompanyId(initial.company_id);
      setRoleTitle(initial.role_title);
      setSource(initial.source);
      setSourceUrl(initial.source_url ?? "");
      setAppliedOn(initial.applied_on);
      setPkg(formatInrPackage(initial.package));
      setLocation(initial.location ?? "");
      setEmploymentType(initial.employment_type ?? "Full-time");
      setWorkMode(initial.work_mode ?? "Onsite");
      setNotes(initial.notes ?? "");
      const shortlist = initial.rounds.find((round) => round.type === "shortlisting");
      setShortlistResult(
        shortlist?.outcome === "passed"
          ? "shortlisted"
          : shortlist?.outcome === "failed"
            ? "not_shortlisted"
            : "awaiting",
      );
      setOutcome(initial.status === "offer" || initial.status === "offer_accepted" ? "offer" : "active");
    } else {
      setCategory("on_campus");
      setCompanyId(null);
      setRoleTitle("");
      setSource("Neopat");
      setSourceUrl("");
      setAppliedOn(todayISO());
      setPkg("");
      setLocation("");
      setEmploymentType("Full-time");
      setWorkMode("Onsite");
      setNotes("");
      setShortlistResult("awaiting");
      setOutcome("active");
    }
  }, [open, initial]);

  function changeCategory(next: Category) {
    setCategory(next);
    if (!isEditing) {
      setSource(next === "on_campus" ? "Neopat" : "LinkedIn");
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!companyId) {
      toast.error("Choose or add a company first.");
      return;
    }
    if (!roleTitle.trim()) {
      toast.error("Add the role or job title.");
      return;
    }
    if (!appliedOn) {
      toast.error("Add the date you applied.");
      return;
    }

    setSaving(true);
    try {
      if (initial) {
        await updateApplication(initial.id, {
          company_id: companyId,
          role_title: roleTitle,
          source,
          source_url: sourceUrl || null,
          applied_on: appliedOn,
          package: pkg.trim() ? formatInrPackage(pkg) : null,
          location: location || null,
          employment_type: employmentType || null,
          work_mode: workMode || null,
          notes: notes || null,
        });
        if (category === "on_campus") {
          const current =
            initial.rounds.find((round) => round.type === "shortlisting")?.outcome ??
            "pending";
          const next =
            shortlistResult === "shortlisted"
              ? "passed"
              : shortlistResult === "not_shortlisted"
                ? "failed"
                : "pending";
          if (next !== current) {
            await setShortlistOutcome(initial.id, next);
          }
        }
        toast.success("Application updated.");
        onSaved?.(initial.id);
      } else {
        const id = await createApplication({
          category,
          company_id: companyId,
          role_title: roleTitle,
          source,
          source_url: sourceUrl || null,
          applied_on: appliedOn,
          package: pkg.trim() ? formatInrPackage(pkg) : null,
          location: location || null,
          employment_type: employmentType || null,
          work_mode: workMode || null,
          notes: notes || null,
          shortlist_result: category === "on_campus" ? shortlistResult : undefined,
          status: outcome,
        });
        toast.success("Application added.");
        onSaved?.(id);
      }
      onClose();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save the application.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? "Edit application" : "Add application"}
      description={
        isEditing
          ? "Update the company, role, source, or notes. Category stays fixed."
          : "Log a new opportunity. You can add rounds from its detail page."
      }
      size="lg"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="application-form"
            variant="primary"
            disabled={saving}
          >
            {saving ? "Saving…" : isEditing ? "Save changes" : "Add application"}
          </Button>
        </>
      }
    >
      <form id="application-form" onSubmit={submit} className="space-y-4">
        <div>
          <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.09em] text-muted">
            Pipeline
          </p>
          <Segmented<Category>
            value={category}
            onChange={changeCategory}
            options={[
              { value: "on_campus", label: "On-campus", dot: "var(--blue)" },
              { value: "off_campus", label: "Off-campus", dot: "var(--violet)" },
            ]}
            className={isEditing ? "pointer-events-none opacity-60" : ""}
          />
          {isEditing ? (
            <p className="mt-1.5 text-[11px] text-faint">
              Category cannot change after an application is created.
            </p>
          ) : null}
        </div>

        <Field label="Company">
          <CompanyCombobox
            companies={companies}
            value={companyId}
            onChange={(company) => setCompanyId(company?.id ?? null)}
            onCreate={createCompany}
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Role / title">
            <Input
              value={roleTitle}
              onChange={(event) => setRoleTitle(event.target.value)}
              placeholder="Software Engineer"
            />
          </Field>
          <Field label="Source">
            <Select value={source} onChange={(event) => setSource(event.target.value)}>
              {sourceOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Applied on">
            <Input
              type="date"
              value={appliedOn}
              onChange={(event) => setAppliedOn(event.target.value)}
            />
          </Field>
          <Field label="Package / stipend (INR)" hint="Just type 10 LPA or 50k/month — ₹ is added automatically.">
            <Input
              value={pkg}
              onChange={(event) => setPkg(event.target.value)}
              onBlur={() => setPkg(formatInrPackage(pkg))}
              placeholder="10 LPA"
            />
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Location">
            <Input
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              placeholder="Bengaluru"
            />
          </Field>
          <Field label="Type">
            <Select
              value={employmentType}
              onChange={(event) => setEmploymentType(event.target.value)}
            >
              <option>Full-time</option>
              <option>Internship</option>
              <option>PPO</option>
              <option>Other</option>
            </Select>
          </Field>
          <Field label="Mode">
            <Select
              value={workMode}
              onChange={(event) => setWorkMode(event.target.value)}
            >
              <option>Onsite</option>
              <option>Hybrid</option>
              <option>Remote</option>
            </Select>
          </Field>
        </div>

        <Field label="Job link" hint="Optional — the original posting or application link.">
          <Input
            type="url"
            value={sourceUrl}
            onChange={(event) => setSourceUrl(event.target.value)}
            placeholder="https://…"
          />
        </Field>

        {category === "on_campus" ? (
          <div>
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.09em] text-muted">
              Shortlist result
            </p>
            <Segmented<ShortlistResult>
              value={shortlistResult}
              onChange={(value) => {
                setShortlistResult(value);
                if (value === "not_shortlisted") setOutcome("active");
              }}
              options={[
                { value: "awaiting", label: "Awaiting" },
                { value: "shortlisted", label: "Shortlisted", dot: "var(--emerald)" },
                { value: "not_shortlisted", label: "Not shortlisted", dot: "var(--red)" },
              ]}
            />
            <p className="mt-1.5 text-[11px] leading-relaxed text-faint">
              If you are not shortlisted, the pipeline closes at the first gate.
              You can change this here or from the application.
            </p>
          </div>
        ) : null}

        {!isEditing && shortlistResult !== "not_shortlisted" ? (
          <div>
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.09em] text-muted">
              Got the offer?
            </p>
            <Segmented<"active" | "offer">
              value={outcome}
              onChange={setOutcome}
              options={[
                { value: "active", label: "Not yet" },
                { value: "offer", label: "Offer received", dot: "var(--emerald)" },
              ]}
            />
          </div>
        ) : null}

        <Field label="Notes">
          <Textarea
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="Anything worth remembering — contacts, prep notes, follow-ups…"
          />
        </Field>
      </form>
    </Modal>
  );
}
