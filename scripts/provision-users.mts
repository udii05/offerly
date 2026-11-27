import { randomBytes } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local",
  );
  process.exit(1);
}

const admin = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

type AccountSeed = {
  email?: string;
  password?: string;
  name?: string;
  college?: string;
  branch?: string;
};

let accounts: AccountSeed[] = [];
try {
  accounts = JSON.parse(process.env.ACCOUNTS_JSON || "[]") as AccountSeed[];
} catch {
  console.error("ACCOUNTS_JSON is not valid JSON.");
  process.exit(1);
}

accounts = accounts.filter((account) => Boolean(account.email?.trim()));
if (accounts.length === 0) {
  console.error(
    "No accounts configured. Set ACCOUNTS_JSON to a JSON array of account objects.",
  );
  process.exit(1);
}

function generatedPassword() {
  return randomBytes(15).toString("base64url");
}

async function findUserByEmail(email: string) {
  let page = 1;
  while (page < 20) {
    const { data, error } = await admin.auth.admin.listUsers({
      page,
      perPage: 100,
    });
    if (error) throw new Error(error.message);
    const found = data.users.find(
      (user) => user.email?.toLowerCase() === email.toLowerCase(),
    );
    if (found) return found;
    if (data.users.length < 100) return null;
    page += 1;
  }
  return null;
}

let failed = false;

for (const seed of accounts) {
  const email = seed.email!.trim();
  const password = seed.password || generatedPassword();
  const fullName = seed.name?.trim() || email.split("@")[0];
  let userId: string | null = null;

  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: fullName },
  });

  if (error) {
    const existing = await findUserByEmail(email);
    if (!existing) {
      console.error(`Could not create ${email}: ${error.message}`);
      failed = true;
      continue;
    }
    userId = existing.id;
    console.log(`${email} already exists — profile left as is.`);
  } else {
    userId = data.user?.id ?? null;
    console.log(`Created ${email}.`);
  }

  if (!userId) {
    console.error(`No user id for ${email}.`);
    failed = true;
    continue;
  }

  const { error: profileError } = await admin.from("profiles").upsert(
    {
      id: userId,
      email,
      full_name: fullName,
      college: seed.college?.trim() || null,
      branch: seed.branch?.trim() || null,
      graduation_year: 2027,
      role: "admin",
    },
    { onConflict: "id" },
  );

  if (profileError) {
    console.error(`Profile upsert failed for ${email}: ${profileError.message}`);
    failed = true;
    continue;
  }

  if (!seed.password) {
    console.log(
      `  Temporary password for ${email}: ${password}  (change it after first login)`,
    );
  } else {
    console.log(`  Password for ${email}: from ACCOUNTS_JSON.`);
  }
}

if (failed) process.exit(1);
console.log("Accounts and profiles ready.");
