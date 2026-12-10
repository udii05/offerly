"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { normalizeCompanyName } from "@/lib/companies";
import {
  createSeedDb,
  demoApplicationsFor,
  DEMO_PASSWORD,
} from "@/lib/demo-data";
import {
  canAddRounds,
  canChangeShortlist,
  nextRoundLabels,
} from "@/lib/stages";
import {
  getSupabaseBrowserClient,
  isSupabaseConfigured,
} from "@/lib/supabase-browser";
import { uid } from "@/lib/utils";
import type {
  Application,
  ApplicationCreateInput,
  ApplicationStatus,
  ApplicationUpdateInput,
  ApplicationWithRounds,
  Company,
  CompanyCreateInput,
  DB,
  Profile,
  ProfileUpdateInput,
  Round,
  RoundCreateInput,
  RoundUpdateInput,
  ShortlistResult,
  UserData,
} from "@/lib/types";

const DB_KEY = "offerly.db.v1";
const SESSION_KEY = "offerly.session.v1";
const CLOUD = isSupabaseConfigured();

export type DataMode = "local" | "cloud";

type DataContextValue = {
  mode: DataMode;
  hydrated: boolean;
  db: DB | null;
  sessionEmail: string | null;
  currentUser: UserData | null;
  applications: ApplicationWithRounds[];
  companies: Company[];
  signIn: (email: string, password: string) => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
  createApplication: (input: ApplicationCreateInput) => Promise<string>;
  updateApplication: (id: string, input: ApplicationUpdateInput) => Promise<void>;
  deleteApplication: (id: string) => Promise<void>;
  addRounds: (applicationId: string, input: RoundCreateInput) => Promise<void>;
  updateRound: (roundId: string, input: RoundUpdateInput) => Promise<void>;
  deleteRound: (roundId: string) => Promise<void>;
  setShortlistOutcome: (
    applicationId: string,
    outcome: "pending" | "passed" | "failed",
  ) => Promise<void>;
  setStatus: (applicationId: string, status: ApplicationStatus) => Promise<void>;
  updateProfile: (input: ProfileUpdateInput) => Promise<void>;
  createCompany: (input: CompanyCreateInput) => Promise<Company>;
  resetDemoData: () => Promise<void>;
  clearMyData: () => Promise<void>;
  getApplication: (id: string) => ApplicationWithRounds | undefined;
};

const DataContext = createContext<DataContextValue | null>(null);

function mergeDb(stored: DB | null): DB {
  const seed = createSeedDb();
  if (!stored || stored.version !== 1) return seed;

  const companies = [...stored.companies];
  for (const company of seed.companies) {
    if (
      !companies.some(
        (existing) =>
          normalizeCompanyName(existing.name) === normalizeCompanyName(company.name),
      )
    ) {
      companies.push(company);
    }
  }

  const users = { ...stored.users };
  for (const [email, user] of Object.entries(seed.users)) {
    if (!users[email]) users[email] = user;
  }

  return { version: 1, companies, users };
}

type CloudApplicationRow = Application & {
  company: Company | null;
  rounds: Round[] | null;
};

function fallbackCompany(companyId: string): Company {
  return {
    id: companyId,
    name: "Unknown company",
    domain: null,
    logo_url: null,
    industry: null,
    careers_url: null,
    created_by: null,
    created_at: new Date().toISOString(),
  };
}

export function DataProvider({ children }: { children: ReactNode }) {
  const [db, setDb] = useState<DB | null>(null);
  const [sessionEmail, setSessionEmail] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  const loadCloudData = useCallback(async () => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setHydrated(true);
      return;
    }

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      const user = session?.user;

      if (!user) {
        setSessionEmail(null);
        setDb(null);
        setHydrated(true);
        return;
      }

      const email = user.email ?? user.id;
      const [profileResult, companiesResult, applicationsResult] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
        supabase.from("companies").select("*").order("name"),
        supabase
          .from("applications")
          .select("*, company:companies(*), rounds(*)")
          .order("updated_at", { ascending: false }),
      ]);

      const profile: Profile =
        (profileResult.data as Profile | null) ?? {
          id: user.id,
          email,
          full_name:
            (user.user_metadata?.full_name as string | undefined) ??
            email.split("@")[0],
          college: null,
          branch: null,
          graduation_year: null,
          role: "admin",
          created_at: new Date().toISOString(),
        };

      const companies = (companiesResult.data ?? []) as Company[];
      const rows = (applicationsResult.data ?? []) as unknown as CloudApplicationRow[];
      const applications = rows.map((row) => ({
        ...row,
        company:
          row.company ??
          companies.find((company) => company.id === row.company_id) ??
          fallbackCompany(row.company_id),
        rounds: [...(row.rounds ?? [])].sort((a, b) => a.sequence - b.sequence),
      }));

      setDb({
        version: 1,
        companies,
        users: {
          [email]: { profile, applications },
        },
      });
      setSessionEmail(email);
    } catch (error) {
      console.error("Supabase load failed", error);
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (CLOUD) return;
    let loaded: DB | null = null;
    try {
      const raw = window.localStorage.getItem(DB_KEY);
      if (raw) loaded = JSON.parse(raw) as DB;
    } catch {
      loaded = null;
    }

    const nextDb = mergeDb(loaded);
    setDb(nextDb);

    try {
      const storedSession = window.localStorage.getItem(SESSION_KEY);
      if (storedSession && nextDb.users[storedSession]) {
        setSessionEmail(storedSession);
      }
    } catch {
      // ignore storage failures in private mode
    }

    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!CLOUD) return;
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setHydrated(true);
      return;
    }

    let cancelled = false;
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (cancelled) return;
      if (event === "SIGNED_OUT") {
        setSessionEmail(null);
        setDb(null);
        setHydrated(true);
        return;
      }
      void loadCloudData();
    });

    void loadCloudData();

    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, [loadCloudData]);

  useEffect(() => {
    if (CLOUD || !hydrated || !db) return;
    try {
      window.localStorage.setItem(DB_KEY, JSON.stringify(db));
    } catch {
      // storage can be unavailable; the app remains usable for this session
    }
  }, [db, hydrated]);

  useEffect(() => {
    if (CLOUD || !hydrated) return;
    try {
      if (sessionEmail) {
        window.localStorage.setItem(SESSION_KEY, sessionEmail);
      } else {
        window.localStorage.removeItem(SESSION_KEY);
      }
    } catch {
      // ignore
    }
  }, [sessionEmail, hydrated]);

  const currentUser = useMemo(() => {
    if (!db || !sessionEmail) return null;
    return db.users[sessionEmail] ?? null;
  }, [db, sessionEmail]);

  const applications = useMemo(() => {
    if (!currentUser) return [];
    return [...currentUser.applications].sort((a, b) =>
      b.updated_at.localeCompare(a.updated_at),
    );
  }, [currentUser]);

  const companies = useMemo(() => {
    if (!db) return [];
    return [...db.companies].sort((a, b) => a.name.localeCompare(b.name));
  }, [db]);

  const mutateDb = useCallback((mutator: (draft: DB) => void) => {
    setDb((previous) => {
      if (!previous) return previous;
      const next = structuredClone(previous);
      mutator(next);
      return next;
    });
  }, []);

  const currentEmail = sessionEmail;

  async function cloudContext() {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) throw new Error("Supabase is not configured.");
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error("Sign in first.");
    return { supabase, user };
  }

  const signIn = useCallback(
    async (email: string, password: string) => {
      const normalized = email.trim().toLowerCase();

      if (CLOUD) {
        const supabase = getSupabaseBrowserClient();
        if (!supabase) return { error: "Supabase is not configured." };
        const { error } = await supabase.auth.signInWithPassword({
          email: normalized,
          password,
        });
        if (error) return { error: error.message };
        await loadCloudData();
        return {};
      }

      if (!db) return { error: "The local database is still loading. Try again." };
      if (!db.users[normalized]) {
        return { error: "No account found for that email." };
      }
      if (password !== DEMO_PASSWORD) {
        return { error: "That password is not correct." };
      }
      setSessionEmail(normalized);
      return {};
    },
    [db, loadCloudData],
  );

  const signOut = useCallback(async () => {
    if (CLOUD) {
      const supabase = getSupabaseBrowserClient();
      await supabase?.auth.signOut();
      setSessionEmail(null);
      setDb(null);
      return;
    }
    setSessionEmail(null);
  }, []);

  const createApplication = useCallback(
    async (input: ApplicationCreateInput) => {
      const shortlistResult: ShortlistResult = input.shortlist_result ?? "awaiting";
      const isOnCampus = input.category === "on_campus";

      if (CLOUD) {
        const { supabase, user } = await cloudContext();
        const { data, error } = await supabase
          .from("applications")
          .insert({
            user_id: user.id,
            company_id: input.company_id,
            category: input.category,
            role_title: input.role_title.trim(),
            employment_type: input.employment_type ?? null,
            location: input.location ?? null,
            work_mode: input.work_mode ?? null,
            source: input.source,
            source_url: input.source_url ?? null,
            applied_on: input.applied_on,
            package: input.package ?? null,
            notes: input.notes ?? null,
            status: input.status ?? "active",
          })
          .select("id")
          .single();

        if (error) throw new Error(error.message);
        if (!data?.id) throw new Error("The application could not be created.");

        if (isOnCampus) {
          const outcome =
            shortlistResult === "shortlisted"
              ? "passed"
              : shortlistResult === "not_shortlisted"
                ? "failed"
                : "pending";
          const { error: roundError } = await supabase
            .from("rounds")
            .update({
              outcome,
              completed_at: outcome === "pending" ? null : new Date().toISOString(),
            })
            .eq("application_id", data.id)
            .eq("type", "shortlisting");

          if (roundError) {
            await supabase.from("applications").delete().eq("id", data.id);
            throw new Error(roundError.message);
          }

          if (outcome === "failed") {
            await supabase
              .from("applications")
              .update({ status: "not_shortlisted" })
              .eq("id", data.id);
          }
        }

        await loadCloudData();
        return data.id as string;
      }

      if (!db || !currentEmail) throw new Error("Sign in first.");
      const company = db.companies.find((item) => item.id === input.company_id);
      if (!company) throw new Error("Choose a company first.");

      const now = new Date().toISOString();
      const applicationId = uid("app-");
      let status: ApplicationStatus = input.status ?? "active";
      const rounds: Round[] = [];

      if (isOnCampus) {
        const outcome =
          shortlistResult === "shortlisted"
            ? "passed"
            : shortlistResult === "not_shortlisted"
              ? "failed"
              : "pending";
        if (outcome === "failed") status = "not_shortlisted";
        rounds.push({
          id: uid("round-"),
          application_id: applicationId,
          sequence: 1,
          type: "shortlisting",
          label: "Shortlisting",
          outcome,
          scheduled_at: null,
          completed_at: outcome === "pending" ? null : now,
          notes: null,
          created_at: now,
          updated_at: now,
        });
      }

      const application: ApplicationWithRounds = {
        id: applicationId,
        user_id: currentEmail,
        company_id: company.id,
        category: input.category,
        role_title: input.role_title.trim(),
        employment_type: input.employment_type ?? null,
        location: input.location ?? null,
        work_mode: input.work_mode ?? null,
        source: input.source,
        source_url: input.source_url ?? null,
        applied_on: input.applied_on,
        status,
        package: input.package ?? null,
        notes: input.notes ?? null,
        created_at: now,
        updated_at: now,
        company,
        rounds,
      };

      mutateDb((draft) => {
        draft.users[currentEmail].applications.push(application);
      });

      return applicationId;
    },
    [currentEmail, db, loadCloudData, mutateDb],
  );

  const updateApplication = useCallback(
    async (id: string, input: ApplicationUpdateInput) => {
      if (CLOUD) {
        const { supabase } = await cloudContext();
        const { error } = await supabase
          .from("applications")
          .update({
            company_id: input.company_id,
            role_title: input.role_title.trim(),
            employment_type: input.employment_type ?? null,
            location: input.location ?? null,
            work_mode: input.work_mode ?? null,
            source: input.source,
            source_url: input.source_url ?? null,
            applied_on: input.applied_on,
            package: input.package ?? null,
            notes: input.notes ?? null,
          })
          .eq("id", id);
        if (error) throw new Error(error.message);
        await loadCloudData();
        return;
      }

      if (!currentEmail) throw new Error("Sign in first.");
      mutateDb((draft) => {
        const application = draft.users[currentEmail].applications.find(
          (item) => item.id === id,
        );
        if (!application) throw new Error("Application not found.");
        application.company_id = input.company_id;
        application.company =
          draft.companies.find((item) => item.id === input.company_id) ??
          application.company;
        application.role_title = input.role_title.trim();
        application.employment_type = input.employment_type ?? null;
        application.location = input.location ?? null;
        application.work_mode = input.work_mode ?? null;
        application.source = input.source;
        application.source_url = input.source_url ?? null;
        application.applied_on = input.applied_on;
        application.package = input.package ?? null;
        application.notes = input.notes ?? null;
        application.updated_at = new Date().toISOString();
      });
    },
    [currentEmail, loadCloudData, mutateDb],
  );

  const deleteApplication = useCallback(
    async (id: string) => {
      if (CLOUD) {
        const { supabase } = await cloudContext();
        const { error } = await supabase.from("applications").delete().eq("id", id);
        if (error) throw new Error(error.message);
        await loadCloudData();
        return;
      }

      if (!currentEmail) throw new Error("Sign in first.");
      mutateDb((draft) => {
        const user = draft.users[currentEmail];
        user.applications = user.applications.filter((item) => item.id !== id);
      });
    },
    [currentEmail, loadCloudData, mutateDb],
  );

  const addRounds = useCallback(
    async (applicationId: string, input: RoundCreateInput) => {
      const count = Math.max(1, Math.min(5, Math.round(input.count || 1)));
      const date = input.date ? new Date(input.date).toISOString() : null;

      if (CLOUD) {
        const { supabase, user } = await cloudContext();
        const application = currentUser?.applications.find(
          (item) => item.id === applicationId,
        );
        if (!application) throw new Error("Application not found.");
        const gate = canAddRounds(application, application.rounds);
        if (!gate.ok) throw new Error(gate.reason);

        const labels =
          input.label && count === 1
            ? [input.label.trim()]
            : nextRoundLabels(input.type, application.rounds, count);
        let sequence =
          application.rounds.reduce((max, round) => Math.max(max, round.sequence), 0) + 1;
        const now = new Date().toISOString();

        const rows = labels.map((label) => {
          const row = {
            application_id: application.id,
            user_id: user.id,
            sequence,
            type: input.type,
            label,
            outcome: input.outcome,
            scheduled_at: input.outcome === "pending" ? date : null,
            completed_at: input.outcome === "pending" ? null : date ?? now,
            notes: input.notes?.trim() || null,
          };
          sequence += 1;
          return row;
        });

        const { error } = await supabase.from("rounds").insert(rows);
        if (error) throw new Error(error.message);
        await loadCloudData();
        return;
      }

      if (!currentEmail) throw new Error("Sign in first.");
      mutateDb((draft) => {
        const application = draft.users[currentEmail].applications.find(
          (item) => item.id === applicationId,
        );
        if (!application) throw new Error("Application not found.");

        const gate = canAddRounds(application, application.rounds);
        if (!gate.ok) throw new Error(gate.reason);

        const labels =
          input.label && count === 1
            ? [input.label.trim()]
            : nextRoundLabels(input.type, application.rounds, count);

        const now = new Date().toISOString();
        let sequence =
          application.rounds.reduce((max, round) => Math.max(max, round.sequence), 0) + 1;

        for (const label of labels) {
          application.rounds.push({
            id: uid("round-"),
            application_id: application.id,
            sequence,
            type: input.type,
            label,
            outcome: input.outcome,
            scheduled_at: input.outcome === "pending" ? date : null,
            completed_at: input.outcome === "pending" ? null : date ?? now,
            notes: input.notes?.trim() || null,
            created_at: now,
            updated_at: now,
          });
          sequence += 1;
        }

        application.updated_at = now;
      });
    },
    [currentEmail, currentUser, loadCloudData, mutateDb],
  );

  const updateRound = useCallback(
    async (roundId: string, input: RoundUpdateInput) => {
      if (CLOUD) {
        const { supabase } = await cloudContext();
        const application = currentUser?.applications.find((item) =>
          item.rounds.some((round) => round.id === roundId),
        );
        const round = application?.rounds.find((item) => item.id === roundId);
        if (round?.type === "shortlisting") {
          throw new Error("Edit the shortlist from the shortlist control.");
        }
        const { error } = await supabase
          .from("rounds")
          .update({
            ...(input.label !== undefined ? { label: input.label.trim() } : {}),
            ...(input.outcome !== undefined ? { outcome: input.outcome } : {}),
            ...(input.scheduled_at !== undefined
              ? { scheduled_at: input.scheduled_at }
              : {}),
            ...(input.completed_at !== undefined
              ? { completed_at: input.completed_at }
              : {}),
            ...(input.notes !== undefined ? { notes: input.notes?.trim() || null } : {}),
          })
          .eq("id", roundId);
        if (error) throw new Error(error.message);
        await loadCloudData();
        return;
      }

      if (!currentEmail) throw new Error("Sign in first.");
      mutateDb((draft) => {
        const application = draft.users[currentEmail].applications.find((item) =>
          item.rounds.some((round) => round.id === roundId),
        );
        if (!application) throw new Error("Round not found.");
        const round = application.rounds.find((item) => item.id === roundId);
        if (!round) throw new Error("Round not found.");
        if (round.type === "shortlisting") {
          throw new Error("Edit the shortlist from the shortlist control.");
        }

        if (input.label !== undefined) round.label = input.label.trim() || round.label;
        if (input.outcome !== undefined) {
          round.outcome = input.outcome;
          if (input.outcome === "pending") {
            round.completed_at = null;
          } else if (!round.completed_at) {
            round.completed_at = new Date().toISOString();
          }
        }
        if (input.scheduled_at !== undefined) round.scheduled_at = input.scheduled_at;
        if (input.completed_at !== undefined) round.completed_at = input.completed_at;
        if (input.notes !== undefined) round.notes = input.notes?.trim() || null;
        round.updated_at = new Date().toISOString();
        application.updated_at = round.updated_at;
      });
    },
    [currentEmail, currentUser, loadCloudData, mutateDb],
  );

  const deleteRound = useCallback(
    async (roundId: string) => {
      if (CLOUD) {
        const { supabase } = await cloudContext();
        const application = currentUser?.applications.find((item) =>
          item.rounds.some((round) => round.id === roundId),
        );
        const round = application?.rounds.find((item) => item.id === roundId);
        if (round?.type === "shortlisting") {
          throw new Error("The shortlisting round cannot be deleted.");
        }
        const { error } = await supabase.from("rounds").delete().eq("id", roundId);
        if (error) throw new Error(error.message);
        await loadCloudData();
        return;
      }

      if (!currentEmail) throw new Error("Sign in first.");
      mutateDb((draft) => {
        const application = draft.users[currentEmail].applications.find((item) =>
          item.rounds.some((round) => round.id === roundId),
        );
        if (!application) throw new Error("Round not found.");
        const round = application.rounds.find((item) => item.id === roundId);
        if (round?.type === "shortlisting") {
          throw new Error("The shortlisting round cannot be deleted.");
        }
        application.rounds = application.rounds.filter((item) => item.id !== roundId);
        application.updated_at = new Date().toISOString();
      });
    },
    [currentEmail, currentUser, loadCloudData, mutateDb],
  );

  const setShortlistOutcome = useCallback(
    async (applicationId: string, outcome: "pending" | "passed" | "failed") => {
      if (CLOUD) {
        const { supabase } = await cloudContext();
        const application = currentUser?.applications.find(
          (item) => item.id === applicationId,
        );
        if (!application) throw new Error("Application not found.");
        const gate = canChangeShortlist(application, application.rounds, outcome);
        if (!gate.ok) throw new Error(gate.reason);

        const { error: roundError } = await supabase
          .from("rounds")
          .update({
            outcome,
            completed_at: outcome === "pending" ? null : new Date().toISOString(),
          })
          .eq("application_id", applicationId)
          .eq("type", "shortlisting");
        if (roundError) throw new Error(roundError.message);

        const nextStatus =
          outcome === "failed"
            ? "not_shortlisted"
            : application.status === "not_shortlisted"
              ? "active"
              : application.status;
        const { error } = await supabase
          .from("applications")
          .update({ status: nextStatus })
          .eq("id", applicationId);
        if (error) throw new Error(error.message);
        await loadCloudData();
        return;
      }

      if (!currentEmail) throw new Error("Sign in first.");
      mutateDb((draft) => {
        const application = draft.users[currentEmail].applications.find(
          (item) => item.id === applicationId,
        );
        if (!application) throw new Error("Application not found.");
        const gate = canChangeShortlist(application, application.rounds, outcome);
        if (!gate.ok) throw new Error(gate.reason);

        const shortlist = application.rounds.find(
          (round) => round.type === "shortlisting",
        );
        if (!shortlist) throw new Error("Shortlisting round not found.");

        const now = new Date().toISOString();
        shortlist.outcome = outcome;
        shortlist.completed_at = outcome === "pending" ? null : now;
        shortlist.updated_at = now;

        if (outcome === "failed") {
          application.status = "not_shortlisted";
        } else if (application.status === "not_shortlisted") {
          application.status = "active";
        }
        application.updated_at = now;
      });
    },
    [currentEmail, currentUser, loadCloudData, mutateDb],
  );

  const setStatus = useCallback(
    async (applicationId: string, status: ApplicationStatus) => {
      if (CLOUD) {
        const { supabase } = await cloudContext();
        const application = currentUser?.applications.find(
          (item) => item.id === applicationId,
        );
        if (!application) throw new Error("Application not found.");

        if (status === "not_shortlisted") {
          if (application.category !== "on_campus") {
            throw new Error("Only on-campus applications can be not shortlisted.");
          }
          const later = application.rounds.filter(
            (round) => round.type !== "shortlisting",
          );
          if (later.length > 0) throw new Error("Remove the later rounds first.");
          await supabase
            .from("rounds")
            .update({
              outcome: "failed",
              completed_at: new Date().toISOString(),
            })
            .eq("application_id", applicationId)
            .eq("type", "shortlisting");
        }

        if (status === "active" && application.status === "not_shortlisted") {
          await supabase
            .from("rounds")
            .update({ outcome: "pending", completed_at: null })
            .eq("application_id", applicationId)
            .eq("type", "shortlisting");
        }

        const { error } = await supabase
          .from("applications")
          .update({ status })
          .eq("id", applicationId);
        if (error) throw new Error(error.message);
        await loadCloudData();
        return;
      }

      if (!currentEmail) throw new Error("Sign in first.");
      mutateDb((draft) => {
        const application = draft.users[currentEmail].applications.find(
          (item) => item.id === applicationId,
        );
        if (!application) throw new Error("Application not found.");

        if (status === "not_shortlisted") {
          if (application.category !== "on_campus") {
            throw new Error("Only on-campus applications can be not shortlisted.");
          }
          const shortlist = application.rounds.find(
            (round) => round.type === "shortlisting",
          );
          const later = application.rounds.filter(
            (round) => round.type !== "shortlisting",
          );
          if (shortlist && later.length > 0) {
            throw new Error("Remove the later rounds first.");
          }
          if (shortlist) {
            shortlist.outcome = "failed";
            shortlist.completed_at = new Date().toISOString();
            shortlist.updated_at = new Date().toISOString();
          }
        }

        if (status === "active" && application.status === "not_shortlisted") {
          const shortlist = application.rounds.find(
            (round) => round.type === "shortlisting",
          );
          if (shortlist && shortlist.outcome === "failed") {
            shortlist.outcome = "pending";
            shortlist.completed_at = null;
            shortlist.updated_at = new Date().toISOString();
          }
        }

        application.status = status;
        application.updated_at = new Date().toISOString();
      });
    },
    [currentEmail, currentUser, loadCloudData, mutateDb],
  );

  const updateProfile = useCallback(
    async (input: ProfileUpdateInput) => {
      if (CLOUD) {
        const { supabase, user } = await cloudContext();
        const { error } = await supabase
          .from("profiles")
          .update({
            full_name: input.full_name.trim(),
            college: input.college?.trim() || null,
            branch: input.branch?.trim() || null,
            graduation_year: input.graduation_year ?? null,
          })
          .eq("id", user.id);
        if (error) throw new Error(error.message);
        await loadCloudData();
        return;
      }

      if (!currentEmail) throw new Error("Sign in first.");
      mutateDb((draft) => {
        const profile = draft.users[currentEmail].profile;
        profile.full_name = input.full_name.trim() || profile.full_name;
        profile.college = input.college?.trim() || null;
        profile.branch = input.branch?.trim() || null;
        profile.graduation_year = input.graduation_year ?? null;
      });
    },
    [currentEmail, loadCloudData, mutateDb],
  );

  const createCompany = useCallback(
    async (input: CompanyCreateInput) => {
      const normalized = normalizeCompanyName(input.name);
      if (!normalized) throw new Error("Company name is required.");

      if (CLOUD) {
        const { supabase, user } = await cloudContext();
        const existing = db?.companies.find(
          (company) => normalizeCompanyName(company.name) === normalized,
        );
        if (existing) return existing;

        const { data, error } = await supabase
          .from("companies")
          .insert({
            name: input.name.trim(),
            normalized_name: normalized,
            domain: input.domain?.trim() || null,
            logo_url: null,
            industry: input.industry?.trim() || null,
            careers_url: input.careers_url?.trim() || null,
            created_by: user.id,
          })
          .select("*")
          .single();
        if (error) throw new Error(error.message);
        await loadCloudData();
        return data as Company;
      }

      if (!db || !currentEmail) throw new Error("Sign in first.");
      const existing = db.companies.find(
        (company) => normalizeCompanyName(company.name) === normalized,
      );
      if (existing) return existing;

      const company: Company = {
        id: uid("co-"),
        name: input.name.trim(),
        domain: input.domain?.trim() || null,
        logo_url: null,
        industry: input.industry?.trim() || null,
        careers_url: input.careers_url?.trim() || null,
        created_by: currentEmail,
        created_at: new Date().toISOString(),
      };

      mutateDb((draft) => {
        draft.companies.push(company);
      });

      return company;
    },
    [currentEmail, db, loadCloudData, mutateDb],
  );

  const resetDemoData = useCallback(async () => {
    if (CLOUD) {
      throw new Error("Preview data is only available in local mode.");
    }
    if (!db || !currentEmail) throw new Error("Sign in first.");
    const demo = demoApplicationsFor(currentEmail, db.companies);
    mutateDb((draft) => {
      draft.users[currentEmail].applications = demo;
    });
  }, [currentEmail, db, mutateDb]);

  const clearMyData = useCallback(async () => {
    if (CLOUD) {
      const { supabase, user } = await cloudContext();
      const { error } = await supabase
        .from("applications")
        .delete()
        .eq("user_id", user.id);
      if (error) throw new Error(error.message);
      await loadCloudData();
      return;
    }
    if (!currentEmail) throw new Error("Sign in first.");
    mutateDb((draft) => {
      draft.users[currentEmail].applications = [];
    });
  }, [currentEmail, loadCloudData, mutateDb]);

  const getApplication = useCallback(
    (id: string) =>
      currentUser?.applications.find((application) => application.id === id),
    [currentUser],
  );

  const value: DataContextValue = {
    mode: CLOUD ? "cloud" : "local",
    hydrated,
    db,
    sessionEmail,
    currentUser,
    applications,
    companies,
    signIn,
    signOut,
    createApplication,
    updateApplication,
    deleteApplication,
    addRounds,
    updateRound,
    deleteRound,
    setShortlistOutcome,
    setStatus,
    updateProfile,
    createCompany,
    resetDemoData,
    clearMyData,
    getApplication,
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const context = useContext(DataContext);
  if (!context) throw new Error("useData must be used inside DataProvider");
  return context;
}
