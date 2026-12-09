"use client";

import { FormEvent, useEffect, useState } from "react";
import {
  Database,
  FileDown,
  KeyRound,
  LogOut,
  Moon,
  RotateCcw,
  ShieldCheck,
  Sun,
  Trash2,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import { useTheme } from "next-themes";
import {
  Badge,
  Button,
  Card,
  Field,
  Input,
  Modal,
  PageHeader,
  Select,
} from "@/components/ui";
import { applicationsToCsv } from "@/lib/csv";
import { useData } from "@/lib/store";
import { getSupabaseBrowserClient } from "@/lib/supabase-browser";
import { cn } from "@/lib/utils";

type ConfirmAction = "reset" | "clear" | null;

export default function SettingsPage() {
  const {
    currentUser,
    applications,
    updateProfile,
    resetDemoData,
    clearMyData,
    signOut,
    mode,
  } = useData();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [name, setName] = useState("");
  const [college, setCollege] = useState("");
  const [branch, setBranch] = useState("");
  const [year, setYear] = useState("");
  const [confirmAction, setConfirmAction] = useState<ConfirmAction>(null);
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!currentUser) return;
    setName(currentUser.profile.full_name);
    setCollege(currentUser.profile.college ?? "");
    setBranch(currentUser.profile.branch ?? "");
    setYear(currentUser.profile.graduation_year?.toString() ?? "");
  }, [currentUser]);

  const profile = currentUser?.profile;

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim()) {
      toast.error("Your name cannot be empty.");
      return;
    }
    try {
      await updateProfile({
        full_name: name,
        college: college || null,
        branch: branch || null,
        graduation_year: year ? Number(year) : null,
      });
      toast.success("Profile updated.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update profile.");
    }
  }

  function exportCsv() {
    if (applications.length === 0) {
      toast.error("There is nothing to export yet.");
      return;
    }
    const csv = applicationsToCsv(applications);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `offerly-export-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    toast.success("CSV exported.");
  }

  async function changePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (newPassword.length < 10) {
      toast.error("Use at least 10 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("The two passwords do not match.");
      return;
    }
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      toast.error("Cloud mode is not configured.");
      return;
    }
    setSavingPassword(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw new Error(error.message);
      toast.success("Password changed.");
      setPasswordOpen(false);
      setNewPassword("");
      setConfirmPassword("");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not change the password.",
      );
    } finally {
      setSavingPassword(false);
    }
  }

  async function runConfirm() {
    try {
      if (confirmAction === "reset") {
        await resetDemoData();
        toast.success("Preview data reloaded.");
      }
      if (confirmAction === "clear") {
        await clearMyData();
        toast.success("Your applications were cleared.");
      }
      setConfirmAction(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update your data.");
    }
  }

  return (
    <div className="animate-fade">
      <PageHeader
        eyebrow="Your corner"
        title="Settings"
        description="Profile and a few careful controls for your workspace."
      />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.75fr)]">
        <div className="space-y-5">
          <Card className="p-6 sm:p-7">
            <div className="mb-5 flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <UserRound size={16} className="text-blue" />
                  <h2 className="font-sans text-xl font-extrabold tracking-[-0.02em] text-ink">
                    Profile
                  </h2>
                </div>
                <p className="mt-2 text-[13px] leading-relaxed text-muted">
                  Used for the greeting and your workspace.
                </p>
              </div>
              <Badge tone="blue" dot>
                Admin
              </Badge>
            </div>

            <form onSubmit={saveProfile} className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Full name">
                  <Input
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Your name"
                  />
                </Field>
                <Field label="Email" hint="This is your login identity.">
                  <Input value={profile?.email ?? ""} readOnly className="opacity-70" />
                </Field>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="College">
                  <Input
                    value={college}
                    onChange={(event) => setCollege(event.target.value)}
                    placeholder="College name"
                  />
                </Field>
                <Field label="Branch">
                  <Input
                    value={branch}
                    onChange={(event) => setBranch(event.target.value)}
                    placeholder="AIML / CSE core"
                  />
                </Field>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Graduation year">
                  <Select value={year} onChange={(event) => setYear(event.target.value)}>
                    <option value="">Not set</option>
                    {[2026, 2027, 2028, 2029].map((value) => (
                      <option key={value} value={value}>
                        {value}
                      </option>
                    ))}
                  </Select>
                </Field>
                <div className="flex items-end">
                  <Button type="submit" variant="primary">
                    Save profile
                  </Button>
                </div>
              </div>
            </form>
          </Card>

          <Card className="p-6 sm:p-7">
            <div className="mb-5">
              <div className="flex items-center gap-2">
                <Sun size={16} className="text-sage" />
                <h2 className="font-sans text-xl font-extrabold tracking-[-0.02em] text-ink">
                  Appearance
                </h2>
              </div>
              <p className="mt-2 text-[13px] leading-relaxed text-muted">
                Choose light or dark. The same switch is available throughout the
                app.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                { value: "light", label: "Light", icon: Sun },
                { value: "dark", label: "Dark", icon: Moon },
              ].map((option) => {
                const Icon = option.icon;
                const active = mounted && theme === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setTheme(option.value)}
                    className={cn(
                      "flex items-center gap-3 rounded-xl border p-4 text-left transition",
                      active
                        ? "border-sage/30 bg-sage-soft/40"
                        : "border-line bg-surface hover:bg-surface-2",
                    )}
                  >
                    <span
                      className={cn(
                        "flex h-9 w-9 items-center justify-center rounded-xl",
                        active
                          ? "bg-sage-soft text-sage"
                          : "bg-surface-2 text-muted",
                      )}
                    >
                      <Icon size={16} />
                    </span>
                    <span>
                      <span className="block text-[13px] font-semibold text-ink">
                        {option.label}
                      </span>
                      <span className="mt-0.5 block text-[11px] text-muted">
                        {active ? "Current theme" : "Switch theme"}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </Card>

          <Card className="p-6 sm:p-7">
            <div className="mb-5">
              <div className="flex items-center gap-2">
                <Database size={16} className="text-violet" />
                <h2 className="font-sans text-xl font-extrabold tracking-[-0.02em] text-ink">
                  Data
                </h2>
              </div>
              <p className="mt-2 text-[13px] leading-relaxed text-muted">
                Export or manage the data stored in this browser.
              </p>
            </div>

            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line px-3.5 py-3">
                <div>
                  <p className="text-[13px] font-semibold text-ink">Export CSV</p>
                  <p className="mt-1 text-[11px] leading-relaxed text-muted">
                    One row per application, with a rounds summary.
                  </p>
                </div>
                <Button variant="secondary" size="sm" onClick={exportCsv}>
                  <FileDown size={13} /> Export
                </Button>
              </div>

              {mode === "local" ? (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line px-3.5 py-3">
                  <div>
                    <p className="text-[13px] font-semibold text-ink">Reload preview data</p>
                    <p className="mt-1 text-[11px] leading-relaxed text-muted">
                      Replaces this account’s applications with the sample set.
                    </p>
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setConfirmAction("reset")}
                  >
                    <RotateCcw size={13} /> Reload
                  </Button>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald/15 bg-emerald-soft/20 px-3.5 py-3">
                  <div>
                    <p className="text-[13px] font-semibold text-emerald">Cloud sync active</p>
                    <p className="mt-1 text-[11px] leading-relaxed text-muted">
                      Applications are stored in Supabase and available across your devices.
                    </p>
                  </div>
                  <Badge tone="emerald" dot>
                    Connected
                  </Badge>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red/15 bg-red-soft/20 px-3.5 py-3">
                <div>
                  <p className="text-[13px] font-semibold text-red">Clear my data</p>
                  <p className="mt-1 text-[11px] leading-relaxed text-muted">
                    Removes every application for this account. Companies stay.
                  </p>
                </div>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => setConfirmAction("clear")}
                >
                  <Trash2 size={13} /> Clear
                </Button>
              </div>
            </div>
          </Card>
        </div>

        <div className="space-y-5">
          <Card className="p-6">
            <div className="flex items-center gap-2">
              <ShieldCheck size={15} className="text-blue" />
              <h2 className="font-sans text-lg font-extrabold tracking-[-0.02em] text-ink">
                Account
              </h2>
            </div>
            <div className="mt-5 space-y-3 text-[12px]">
              <div>
                <p className="text-faint">Email</p>
                <p className="mt-0.5 break-all font-medium text-ink">
                  {profile?.email}
                </p>
              </div>
              <div>
                <p className="text-faint">Access</p>
                <p className="mt-0.5 font-medium text-ink">
                  Admin · only you can see this data
                </p>
              </div>
              <div>
                <p className="text-faint">Storage</p>
                <p className="mt-0.5 font-medium text-ink">
                  {mode === "cloud" ? "Supabase Postgres" : "Local browser preview"}
                </p>
              </div>
            </div>
            {mode === "cloud" ? (
              <Button
                variant="secondary"
                className="mt-4 w-full"
                onClick={() => setPasswordOpen(true)}
              >
                <KeyRound size={14} /> Change password
              </Button>
            ) : null}
            <Button
              variant="secondary"
              className="mt-2 w-full"
              onClick={() => signOut()}
            >
              <LogOut size={14} /> Sign out
            </Button>
          </Card>

          <Card className="p-6">
            <h2 className="font-sans text-lg font-extrabold tracking-[-0.02em] text-ink">
              {mode === "cloud" ? "About this workspace" : "About this preview"}
            </h2>
            <p className="mt-2 text-[12.5px] leading-relaxed text-muted">
              {mode === "cloud"
                ? "This workspace is connected to Supabase Auth and Postgres. Row-level security keeps every account’s applications private, even when accounts share the same database."
                : "This local preview stores its sample data in your browser. It is intentionally private and self-contained. Add Supabase environment variables to switch to cloud sync."}
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              <Badge tone={mode === "cloud" ? "blue" : "neutral"}>
                {mode === "cloud" ? "Supabase connected" : "Local preview"}
              </Badge>
              <Badge tone="neutral">Invite-only</Badge>
              <Badge tone="neutral">RLS protected</Badge>
              <Badge tone="neutral">No public signup</Badge>
            </div>
          </Card>

          {mode === "local" ? (
            <div className="rounded-2xl border border-dashed border-line-strong px-4 py-4 text-[11.5px] leading-relaxed text-muted">
              Tip: reload the preview data if you want to see the full analytics graph
              again after clearing.
            </div>
          ) : (
              <div className="rounded-2xl border border-emerald/15 bg-emerald-soft/20 px-4 py-4 text-[11.5px] leading-relaxed text-emerald">
              Cloud mode is active. Sign in from your devices, and each account
              only ever sees its own applications.
            </div>
          )}
        </div>
      </div>

      <Modal
        open={Boolean(confirmAction)}
        onClose={() => setConfirmAction(null)}
        title={confirmAction === "clear" ? "Clear all applications?" : "Reload preview data?"}
        description={
          confirmAction === "clear"
            ? "Every application and round for this account will be removed. This cannot be undone."
            : "This account’s applications will be replaced with the sample set. Your profile stays as it is."
        }
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirmAction(null)}>
              Cancel
            </Button>
            <Button
              variant={confirmAction === "clear" ? "danger" : "primary"}
              onClick={runConfirm}
            >
              {confirmAction === "clear" ? "Clear my data" : "Reload preview"}
            </Button>
          </>
        }
      >
        <p className="text-[13px] leading-relaxed text-muted">
          {confirmAction === "clear"
            ? "Consider exporting a CSV first if you want a record of the current data."
            : "This is useful for exploring the dashboard and analytics after a clean start."}
        </p>
      </Modal>

      <Modal
        open={passwordOpen}
        onClose={() => {
          setPasswordOpen(false);
          setNewPassword("");
          setConfirmPassword("");
        }}
        title="Change password"
        description="Use at least 10 characters. This updates the Supabase account for this email."
        size="sm"
        footer={
          <>
            <Button
              variant="ghost"
              onClick={() => {
                setPasswordOpen(false);
                setNewPassword("");
                setConfirmPassword("");
              }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              form="change-password-form"
              variant="primary"
              disabled={savingPassword}
            >
              {savingPassword ? "Saving…" : "Change password"}
            </Button>
          </>
        }
      >
        <form id="change-password-form" onSubmit={changePassword} className="space-y-5">
          <Field label="New password">
            <Input
              type="password"
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              autoComplete="new-password"
              placeholder="At least 10 characters"
            />
          </Field>
          <Field label="Confirm new password">
            <Input
              type="password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              autoComplete="new-password"
              placeholder="Repeat the password"
            />
          </Field>
        </form>
      </Modal>
    </div>
  );
}
