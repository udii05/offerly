import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { normalizeCompanyName } from "@/lib/companies";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !anonKey || !serviceKey) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, or SUPABASE_SERVICE_ROLE_KEY in .env.local",
  );
  process.exit(1);
}

const admin = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const suffix = Date.now().toString(36);
const emailA = `rls-a-${suffix}@example.com`;
const emailB = `rls-b-${suffix}@example.com`;
const password = "Offerly-RLS-check-2026!";

let failed = false;
let userAId = "";
let userBId = "";
let companyId = "";

function check(name: string, condition: boolean) {
  if (condition) {
    console.log(`PASS  ${name}`);
  } else {
    failed = true;
    console.error(`FAIL  ${name}`);
  }
}

function client() {
  return createClient(url as string, anonKey as string, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

async function signIn(email: string): Promise<SupabaseClient> {
  const supabase = client();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw new Error(`Sign in failed for ${email}: ${error.message}`);
  return supabase;
}

async function cleanup() {
  // Delete users first so their applications release the company FK,
  // then remove the custom company.
  if (userAId) await admin.auth.admin.deleteUser(userAId);
  if (userBId) await admin.auth.admin.deleteUser(userBId);
  if (companyId) {
    await admin.from("companies").delete().eq("id", companyId);
  }
}

try {
  const { data: createdA, error: errorA } = await admin.auth.admin.createUser({
    email: emailA,
    password,
    email_confirm: true,
    user_metadata: { full_name: "RLS User A" },
  });
  if (errorA || !createdA.user) throw new Error(errorA?.message ?? "Could not create user A");
  userAId = createdA.user.id;

  const { data: createdB, error: errorB } = await admin.auth.admin.createUser({
    email: emailB,
    password,
    email_confirm: true,
    user_metadata: { full_name: "RLS User B" },
  });
  if (errorB || !createdB.user) throw new Error(errorB?.message ?? "Could not create user B");
  userBId = createdB.user.id;

  const a = await signIn(emailA);
  const b = await signIn(emailB);

  const companyName = `RLS Company ${suffix}`;
  const { data: company, error: companyError } = await a
    .from("companies")
    .insert({
      name: companyName,
      normalized_name: normalizeCompanyName(companyName),
      domain: "example.com",
      created_by: userAId,
    })
    .select("*")
    .single();
  if (companyError || !company) throw new Error(companyError?.message ?? "Company insert failed");
  companyId = company.id;

  const { data: application, error: appError } = await a
    .from("applications")
    .insert({
      user_id: userAId,
      company_id: companyId,
      category: "off_campus",
      role_title: "RLS Test Engineer",
      source: "LinkedIn",
      applied_on: new Date().toISOString().slice(0, 10),
      status: "active",
      notes: "RLS verification row",
    })
    .select("*")
    .single();
  if (appError || !application) throw new Error(appError?.message ?? "Application insert failed");

  const { data: round, error: roundError } = await a
    .from("rounds")
    .insert({
      application_id: application.id,
      user_id: userAId,
      sequence: 1,
      type: "online_assessment",
      label: "OA 1",
      outcome: "pending",
    })
    .select("*")
    .single();
  if (roundError || !round) throw new Error(roundError?.message ?? "Round insert failed");

  const { data: bReadApp } = await b
    .from("applications")
    .select("*")
    .eq("id", application.id);
  check("B cannot read A's application", (bReadApp?.length ?? 0) === 0);

  const { data: bUpdateApp } = await b
    .from("applications")
    .update({ role_title: "Hacked" })
    .eq("id", application.id)
    .select("id");
  check("B cannot update A's application", (bUpdateApp?.length ?? 0) === 0);

  const { data: bDeleteApp } = await b
    .from("applications")
    .delete()
    .eq("id", application.id)
    .select("id");
  check("B cannot delete A's application", (bDeleteApp?.length ?? 0) === 0);

  const { data: bReadRound } = await b.from("rounds").select("*").eq("id", round.id);
  check("B cannot read A's round", (bReadRound?.length ?? 0) === 0);

  const { data: bUpdateRound } = await b
    .from("rounds")
    .update({ outcome: "passed" })
    .eq("id", round.id)
    .select("id");
  check("B cannot update A's round", (bUpdateRound?.length ?? 0) === 0);

  const { data: bDeleteRound } = await b
    .from("rounds")
    .delete()
    .eq("id", round.id)
    .select("id");
  check("B cannot delete A's round", (bDeleteRound?.length ?? 0) === 0);

  const { error: bAttachRoundError } = await b.from("rounds").insert({
    application_id: application.id,
    user_id: userBId,
    sequence: 2,
    type: "technical_interview",
    label: "Technical 1",
    outcome: "pending",
  });
  check("B cannot attach a round to A's application", Boolean(bAttachRoundError));

  const { data: bReadCompany } = await b
    .from("companies")
    .select("*")
    .eq("id", companyId);
  check("B can read the shared company directory", (bReadCompany?.length ?? 0) === 1);

  const { data: bUpdateCompany } = await b
    .from("companies")
    .update({ industry: "Hacked" })
    .eq("id", companyId)
    .select("id");
  check("B cannot update A's custom company", (bUpdateCompany?.length ?? 0) === 0);

  const { data: bDeleteCompany } = await b
    .from("companies")
    .delete()
    .eq("id", companyId)
    .select("id");
  check("B cannot delete A's custom company", (bDeleteCompany?.length ?? 0) === 0);

  const { error: bOwnAppError } = await b.from("applications").insert({
    user_id: userBId,
    company_id: companyId,
    category: "off_campus",
    role_title: "B's own application",
    source: "Naukri",
    applied_on: new Date().toISOString().slice(0, 10),
    status: "active",
  });
  check("B can create her own application", !bOwnAppError);

  const { data: aRecheckApp } = await a
    .from("applications")
    .select("*")
    .eq("id", application.id);
  check("A's application still exists after B's attempts", (aRecheckApp?.length ?? 0) === 1);

  const { data: aRecheckRound } = await a
    .from("rounds")
    .select("*")
    .eq("id", round.id);
  check("A's round still exists after B's attempts", (aRecheckRound?.length ?? 0) === 1);
} catch (error) {
  failed = true;
  console.error("RLS verification crashed:", error);
} finally {
  await cleanup();
}

if (failed) {
  console.error("\nRLS FAIL");
  process.exit(1);
}

console.log("\nRLS PASS");
