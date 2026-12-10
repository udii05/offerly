export type Category = "on_campus" | "off_campus";
export type CategoryFilter = Category | "all";

export type ApplicationStatus =
  | "active"
  | "offer"
  | "offer_accepted"
  | "offer_declined"
  | "rejected"
  | "withdrawn"
  | "no_response"
  | "not_shortlisted";

export type RoundType =
  | "shortlisting"
  | "online_assessment"
  | "screening_call"
  | "technical_interview"
  | "hr_interview"
  | "group_discussion"
  | "managerial_interview"
  | "other";

export type RoundOutcome = "pending" | "passed" | "failed" | "not_attended" | "cancelled";

export type Round = {
  id: string;
  application_id: string;
  sequence: number;
  type: RoundType;
  label: string;
  outcome: RoundOutcome;
  scheduled_at: string | null;
  completed_at: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type Company = {
  id: string;
  name: string;
  domain: string | null;
  logo_url: string | null;
  industry: string | null;
  careers_url: string | null;
  created_by: string | null;
  created_at: string;
};

export type Application = {
  id: string;
  user_id: string;
  company_id: string;
  category: Category;
  role_title: string;
  employment_type: string | null;
  location: string | null;
  work_mode: string | null;
  source: string;
  source_url: string | null;
  applied_on: string;
  status: ApplicationStatus;
  package: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type ApplicationWithRounds = Application & {
  company: Company;
  rounds: Round[];
};

export type Profile = {
  id: string;
  email: string;
  full_name: string;
  college: string | null;
  branch: string | null;
  graduation_year: number | null;
  role: "admin";
  created_at: string;
};

export type UserData = {
  profile: Profile;
  applications: ApplicationWithRounds[];
};

export type DB = {
  version: 1;
  companies: Company[];
  users: Record<string, UserData>;
};

export type ShortlistResult = "awaiting" | "shortlisted" | "not_shortlisted";

export type ApplicationCreateInput = {
  category: Category;
  company_id: string;
  role_title: string;
  employment_type?: string | null;
  location?: string | null;
  work_mode?: string | null;
  source: string;
  source_url?: string | null;
  applied_on: string;
  package?: string | null;
  notes?: string | null;
  shortlist_result?: ShortlistResult;
  status?: ApplicationStatus;
};

export type ApplicationUpdateInput = Omit<
  ApplicationCreateInput,
  "category" | "shortlist_result" | "status"
>;

export type CompanyCreateInput = {
  name: string;
  domain?: string | null;
  industry?: string | null;
  careers_url?: string | null;
};

export type RoundCreateInput = {
  type: Exclude<RoundType, "shortlisting">;
  count: number;
  label?: string;
  date?: string | null;
  outcome: RoundOutcome;
  notes?: string | null;
};

export type RoundUpdateInput = {
  label?: string;
  scheduled_at?: string | null;
  completed_at?: string | null;
  outcome?: RoundOutcome;
  notes?: string | null;
};

export type ProfileUpdateInput = {
  full_name: string;
  college?: string | null;
  branch?: string | null;
  graduation_year?: number | null;
};

export type FlowCounts = {
  applied: number;
  nextRounds: number;
  interview: number;
  offered: number;
  notOffered: number;
  inProgress: number;
  withdrawn: number;
  accepted: number;
  declined: number;
  offerPending: number;
  notOfferedBreakdown: {
    rejected: number;
    noResponse: number;
    notShortlisted: number;
  };
};

export type FlowLane = {
  category: Category;
  counts: FlowCounts;
};

export type Metrics = {
  applications: number;
  active: number;
  interviewRate: number | null;
  offerRate: number | null;
  offerAcceptanceRate: number | null;
  shortlistRate: number | null;
  heardBackRate: number | null;
  offered: number;
  accepted: number;
  declined: number;
};

export type RoundPerformance = {
  type: RoundType;
  label: string;
  passed: number;
  failed: number;
  rate: number | null;
};

export type WeeklyActivity = {
  weekStart: string;
  applications: number;
  interviews: number;
  interviewRate: number | null;
};

export type SourcePerformance = {
  source: string;
  applications: number;
  heardBack: number;
  interviewRate: number | null;
  offered: number;
};

export type UpcomingRound = {
  round: Round;
  application: ApplicationWithRounds;
};

export type AttentionItem = {
  application: ApplicationWithRounds;
  reason: string;
};
