import { createClient } from "@supabase/supabase-js";
import { normalizeCompanyName } from "@/lib/companies";
import { createSeedCompanies } from "@/lib/demo-data";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local",
  );
  process.exit(1);
}

const supabase = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const rows = createSeedCompanies().map((company) => ({
  name: company.name,
  normalized_name: normalizeCompanyName(company.name),
  domain: company.domain,
  logo_url: company.logo_url,
  industry: company.industry,
  careers_url: company.careers_url,
  created_by: null,
}));

const { error } = await supabase
  .from("companies")
  .upsert(rows, { onConflict: "normalized_name", ignoreDuplicates: true });

if (error) {
  console.error("Company seed failed:", error.message);
  process.exit(1);
}

const { count, error: countError } = await supabase
  .from("companies")
  .select("*", { count: "exact", head: true });

if (countError) {
  console.error("Could not count companies:", countError.message);
  process.exit(1);
}

console.log(`Company directory ready — ${count ?? "?"} companies.`);
