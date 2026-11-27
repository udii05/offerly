import { normalizeCompanyName } from "@/lib/companies";
import { dateAtDaysAgo, dateAtDaysFromNow, isoDateAtDaysAgo } from "@/lib/format";
import type {
  ApplicationStatus,
  ApplicationWithRounds,
  Category,
  Company,
  DB,
  Profile,
  Round,
  RoundOutcome,
  RoundType,
  UserData,
} from "@/lib/types";

type SeedCompany = {
  name: string;
  domain: string;
  industry: string;
};

const SEED_COMPANIES: SeedCompany[] = [
  { name: "TCS", domain: "tcs.com", industry: "IT services" },
  { name: "Infosys", domain: "infosys.com", industry: "IT services" },
  { name: "Wipro", domain: "wipro.com", industry: "IT services" },
  { name: "HCLTech", domain: "hcltech.com", industry: "IT services" },
  { name: "Tech Mahindra", domain: "techmahindra.com", industry: "IT services" },
  { name: "Cognizant", domain: "cognizant.com", industry: "IT services" },
  { name: "Capgemini", domain: "capgemini.com", industry: "IT services" },
  { name: "LTIMindtree", domain: "ltimindtree.com", industry: "IT services" },
  { name: "Accenture", domain: "accenture.com", industry: "Consulting" },
  { name: "Deloitte", domain: "deloitte.com", industry: "Consulting" },
  { name: "EY", domain: "ey.com", industry: "Consulting" },
  { name: "KPMG", domain: "kpmg.com", industry: "Consulting" },
  { name: "PwC", domain: "pwc.com", industry: "Consulting" },
  { name: "McKinsey & Company", domain: "mckinsey.com", industry: "Consulting" },
  { name: "BCG", domain: "bcg.com", industry: "Consulting" },
  { name: "Bain & Company", domain: "bain.com", industry: "Consulting" },
  { name: "ZS Associates", domain: "zs.com", industry: "Consulting" },
  { name: "IQVIA", domain: "iqvia.com", industry: "Healthcare" },
  { name: "Aon", domain: "aon.com", industry: "Consulting" },
  { name: "Mercer", domain: "mercer.com", industry: "Consulting" },
  { name: "Google", domain: "google.com", industry: "Product" },
  { name: "Microsoft", domain: "microsoft.com", industry: "Product" },
  { name: "Amazon", domain: "amazon.com", industry: "Product" },
  { name: "Apple", domain: "apple.com", industry: "Product" },
  { name: "Meta", domain: "meta.com", industry: "Product" },
  { name: "Netflix", domain: "netflix.com", industry: "Product" },
  { name: "Adobe", domain: "adobe.com", industry: "Product" },
  { name: "Oracle", domain: "oracle.com", industry: "Product" },
  { name: "Salesforce", domain: "salesforce.com", industry: "Product" },
  { name: "SAP", domain: "sap.com", industry: "Product" },
  { name: "Cisco", domain: "cisco.com", industry: "Product" },
  { name: "Nvidia", domain: "nvidia.com", industry: "Semiconductors" },
  { name: "Qualcomm", domain: "qualcomm.com", industry: "Semiconductors" },
  { name: "Intel", domain: "intel.com", industry: "Semiconductors" },
  { name: "AMD", domain: "amd.com", industry: "Semiconductors" },
  { name: "IBM", domain: "ibm.com", industry: "Product" },
  { name: "Samsung", domain: "samsung.com", industry: "Product" },
  { name: "Sony", domain: "sony.com", industry: "Product" },
  { name: "Uber", domain: "uber.com", industry: "Product" },
  { name: "Airbnb", domain: "airbnb.com", industry: "Product" },
  { name: "Atlassian", domain: "atlassian.com", industry: "Product" },
  { name: "Spotify", domain: "spotify.com", industry: "Product" },
  { name: "Stripe", domain: "stripe.com", industry: "Fintech" },
  { name: "PayPal", domain: "paypal.com", industry: "Fintech" },
  { name: "Visa", domain: "visa.com", industry: "Fintech" },
  { name: "Mastercard", domain: "mastercard.com", industry: "Fintech" },
  { name: "Goldman Sachs", domain: "goldmansachs.com", industry: "Finance" },
  { name: "JPMorgan", domain: "jpmorgan.com", industry: "Finance" },
  { name: "Morgan Stanley", domain: "morganstanley.com", industry: "Finance" },
  { name: "American Express", domain: "americanexpress.com", industry: "Finance" },
  { name: "DE Shaw", domain: "deshaw.com", industry: "Finance" },
  { name: "Optiver", domain: "optiver.com", industry: "Finance" },
  { name: "Jane Street", domain: "janestreet.com", industry: "Finance" },
  { name: "Citadel", domain: "citadel.com", industry: "Finance" },
  { name: "BlackRock", domain: "blackrock.com", industry: "Finance" },
  { name: "HSBC", domain: "hsbc.com", industry: "Finance" },
  { name: "Citi", domain: "citi.com", industry: "Finance" },
  { name: "Bank of America", domain: "bankofamerica.com", industry: "Finance" },
  { name: "Wells Fargo", domain: "wellsfargo.com", industry: "Finance" },
  { name: "Barclays", domain: "barclays.com", industry: "Finance" },
  { name: "Deutsche Bank", domain: "db.com", industry: "Finance" },
  { name: "UBS", domain: "ubs.com", industry: "Finance" },
  { name: "Nomura", domain: "nomura.com", industry: "Finance" },
  { name: "ICICI Bank", domain: "icicibank.com", industry: "Finance" },
  { name: "HDFC Bank", domain: "hdfcbank.com", industry: "Finance" },
  { name: "Axis Bank", domain: "axisbank.com", industry: "Finance" },
  { name: "Kotak Mahindra Bank", domain: "kotak.com", industry: "Finance" },
  { name: "State Bank of India", domain: "sbi.co.in", industry: "Finance" },
  { name: "Flipkart", domain: "flipkart.com", industry: "E-commerce" },
  { name: "Swiggy", domain: "swiggy.com", industry: "E-commerce" },
  { name: "Zomato", domain: "zomato.com", industry: "E-commerce" },
  { name: "Zepto", domain: "zepto.com", industry: "E-commerce" },
  { name: "Blinkit", domain: "blinkit.com", industry: "E-commerce" },
  { name: "Meesho", domain: "meesho.com", industry: "E-commerce" },
  { name: "PhonePe", domain: "phonepe.com", industry: "Fintech" },
  { name: "Paytm", domain: "paytm.com", industry: "Fintech" },
  { name: "Razorpay", domain: "razorpay.com", industry: "Fintech" },
  { name: "CRED", domain: "cred.club", industry: "Fintech" },
  { name: "Groww", domain: "groww.in", industry: "Fintech" },
  { name: "Zerodha", domain: "zerodha.com", industry: "Fintech" },
  { name: "Upstox", domain: "upstox.com", industry: "Fintech" },
  { name: "Angel One", domain: "angelone.in", industry: "Fintech" },
  { name: "PolicyBazaar", domain: "policybazaar.com", industry: "Fintech" },
  { name: "MakeMyTrip", domain: "makemytrip.com", industry: "Travel" },
  { name: "Ola", domain: "ola.com", industry: "Mobility" },
  { name: "OYO", domain: "oyorooms.com", industry: "Hospitality" },
  { name: "Urban Company", domain: "urbancompany.com", industry: "Services" },
  { name: "Nykaa", domain: "nykaa.com", industry: "E-commerce" },
  { name: "Myntra", domain: "myntra.com", industry: "E-commerce" },
  { name: "BigBasket", domain: "bigbasket.com", industry: "E-commerce" },
  { name: "Licious", domain: "licious.in", industry: "E-commerce" },
  { name: "Country Delight", domain: "countrydelight.in", industry: "E-commerce" },
  { name: "ShareChat", domain: "sharechat.com", industry: "Social" },
  { name: "InMobi", domain: "inmobi.com", industry: "AdTech" },
  { name: "Dream11", domain: "dream11.com", industry: "Gaming" },
  { name: "Unacademy", domain: "unacademy.com", industry: "EdTech" },
  { name: "PhysicsWallah", domain: "pw.live", industry: "EdTech" },
  { name: "UpGrad", domain: "upgrad.com", industry: "EdTech" },
  { name: "Scaler", domain: "scaler.com", industry: "EdTech" },
  { name: "Freshworks", domain: "freshworks.com", industry: "SaaS" },
  { name: "Zoho", domain: "zoho.com", industry: "SaaS" },
  { name: "Chargebee", domain: "chargebee.com", industry: "SaaS" },
  { name: "Zeta", domain: "zeta.tech", industry: "Fintech" },
  { name: "Juspay", domain: "juspay.in", industry: "Fintech" },
  { name: "MoEngage", domain: "moengage.com", industry: "SaaS" },
  { name: "CleverTap", domain: "clevertap.com", industry: "SaaS" },
  { name: "WebEngage", domain: "webengage.com", industry: "SaaS" },
  { name: "Hasura", domain: "hasura.io", industry: "Developer tools" },
  { name: "Postman", domain: "postman.com", industry: "Developer tools" },
  { name: "BrowserStack", domain: "browserstack.com", industry: "Developer tools" },
  { name: "LambdaTest", domain: "lambdatest.com", industry: "Developer tools" },
  { name: "Mindtickle", domain: "mindtickle.com", industry: "SaaS" },
  { name: "Whatfix", domain: "whatfix.com", industry: "SaaS" },
  { name: "LeadSquared", domain: "leadsquared.com", industry: "SaaS" },
  { name: "Darwinbox", domain: "darwinbox.com", industry: "SaaS" },
  { name: "Keka", domain: "keka.com", industry: "SaaS" },
  { name: "Innovaccer", domain: "innovaccer.com", industry: "HealthTech" },
  { name: "HealthifyMe", domain: "healthifyme.com", industry: "HealthTech" },
  { name: "Cult.fit", domain: "cult.fit", industry: "HealthTech" },
  { name: "Practo", domain: "practo.com", industry: "HealthTech" },
  { name: "1mg", domain: "1mg.com", industry: "HealthTech" },
  { name: "PharmEasy", domain: "pharmeasy.in", industry: "HealthTech" },
  { name: "Apollo 24|7", domain: "apollo247.com", industry: "HealthTech" },
  { name: "MediBuddy", domain: "medibuddy.in", industry: "HealthTech" },
  { name: "Lenskart", domain: "lenskart.com", industry: "E-commerce" },
  { name: "FirstCry", domain: "firstcry.com", industry: "E-commerce" },
  { name: "Mamaearth", domain: "mamaearth.in", industry: "D2C" },
  { name: "boAt", domain: "boat-lifestyle.com", industry: "D2C" },
  { name: "Noise", domain: "gonoise.com", industry: "D2C" },
  { name: "Wakefit", domain: "wakefit.co", industry: "D2C" },
  { name: "Pepperfry", domain: "pepperfry.com", industry: "E-commerce" },
  { name: "Reliance Retail", domain: "relianceretail.com", industry: "Retail" },
  { name: "Jio", domain: "jio.com", industry: "Telecom" },
  { name: "Airtel", domain: "airtel.in", industry: "Telecom" },
  { name: "BharatPe", domain: "bharatpe.com", industry: "Fintech" },
  { name: "Pine Labs", domain: "pinelabs.com", industry: "Fintech" },
  { name: "Cashfree", domain: "cashfree.com", industry: "Fintech" },
  { name: "PayU", domain: "payu.in", industry: "Fintech" },
  { name: "BillDesk", domain: "billdesk.com", industry: "Fintech" },
  { name: "Dropbox", domain: "dropbox.com", industry: "Product" },
  { name: "Slack", domain: "slack.com", industry: "Product" },
  { name: "Zoom", domain: "zoom.us", industry: "Product" },
  { name: "Notion", domain: "notion.so", industry: "Product" },
  { name: "Figma", domain: "figma.com", industry: "Product" },
  { name: "Canva", domain: "canva.com", industry: "Product" },
  { name: "Airtable", domain: "airtable.com", industry: "Product" },
  { name: "Asana", domain: "asana.com", industry: "Product" },
  { name: "Monday.com", domain: "monday.com", industry: "Product" },
  { name: "GitHub", domain: "github.com", industry: "Developer tools" },
  { name: "GitLab", domain: "gitlab.com", industry: "Developer tools" },
  { name: "Docker", domain: "docker.com", industry: "Developer tools" },
  { name: "MongoDB", domain: "mongodb.com", industry: "Developer tools" },
  { name: "Redis", domain: "redis.com", industry: "Developer tools" },
  { name: "Elastic", domain: "elastic.co", industry: "Developer tools" },
  { name: "Databricks", domain: "databricks.com", industry: "Data" },
  { name: "Snowflake", domain: "snowflake.com", industry: "Data" },
  { name: "Confluent", domain: "confluent.io", industry: "Data" },
  { name: "Twilio", domain: "twilio.com", industry: "Developer tools" },
  { name: "Cloudflare", domain: "cloudflare.com", industry: "Infrastructure" },
  { name: "DigitalOcean", domain: "digitalocean.com", industry: "Infrastructure" },
  { name: "Vercel", domain: "vercel.com", industry: "Developer tools" },
  { name: "Netlify", domain: "netlify.com", industry: "Developer tools" },
  { name: "Supabase", domain: "supabase.com", industry: "Developer tools" },
  { name: "Datadog", domain: "datadoghq.com", industry: "Observability" },
  { name: "New Relic", domain: "newrelic.com", industry: "Observability" },
  { name: "Grafana Labs", domain: "grafana.com", industry: "Observability" },
  { name: "Sentry", domain: "sentry.io", industry: "Observability" },
  { name: "PagerDuty", domain: "pagerduty.com", industry: "Observability" },
  { name: "JFrog", domain: "jfrog.com", industry: "Developer tools" },
  { name: "Snyk", domain: "snyk.io", industry: "Security" },
  { name: "Harness", domain: "harness.io", industry: "Developer tools" },
  { name: "CircleCI", domain: "circleci.com", industry: "Developer tools" },
  { name: "Synopsys", domain: "synopsys.com", industry: "Semiconductors" },
  { name: "Cadence", domain: "cadence.com", industry: "Semiconductors" },
  { name: "Texas Instruments", domain: "ti.com", industry: "Semiconductors" },
  { name: "Analog Devices", domain: "analog.com", industry: "Semiconductors" },
  { name: "Micron", domain: "micron.com", industry: "Semiconductors" },
  { name: "Western Digital", domain: "westerndigital.com", industry: "Storage" },
  { name: "Seagate", domain: "seagate.com", industry: "Storage" },
  { name: "Arm", domain: "arm.com", industry: "Semiconductors" },
  { name: "MediaTek", domain: "mediatek.com", industry: "Semiconductors" },
  { name: "Broadcom", domain: "broadcom.com", industry: "Semiconductors" },
  { name: "Marvell", domain: "marvell.com", industry: "Semiconductors" },
  { name: "Nokia", domain: "nokia.com", industry: "Telecom" },
  { name: "Ericsson", domain: "ericsson.com", industry: "Telecom" },
  { name: "Johnson & Johnson", domain: "jnj.com", industry: "Healthcare" },
  { name: "Pfizer", domain: "pfizer.com", industry: "Pharma" },
  { name: "Novartis", domain: "novartis.com", industry: "Pharma" },
  { name: "AstraZeneca", domain: "astrazeneca.com", industry: "Pharma" },
  { name: "GSK", domain: "gsk.com", industry: "Pharma" },
  { name: "Roche", domain: "roche.com", industry: "Pharma" },
  { name: "Sun Pharma", domain: "sunpharma.com", industry: "Pharma" },
  { name: "Dr Reddy's", domain: "drreddys.com", industry: "Pharma" },
  { name: "Cipla", domain: "cipla.com", industry: "Pharma" },
  { name: "Biocon", domain: "biocon.com", industry: "Biotech" },
  { name: "Tata Motors", domain: "tatamotors.com", industry: "Automotive" },
  { name: "Mahindra", domain: "mahindra.com", industry: "Automotive" },
  { name: "Maruti Suzuki", domain: "marutisuzuki.com", industry: "Automotive" },
  { name: "Hyundai", domain: "hyundai.com", industry: "Automotive" },
  { name: "Bosch", domain: "bosch.com", industry: "Engineering" },
  { name: "Siemens", domain: "siemens.com", industry: "Engineering" },
  { name: "ABB", domain: "abb.com", industry: "Engineering" },
  { name: "Honeywell", domain: "honeywell.com", industry: "Engineering" },
  { name: "GE", domain: "ge.com", industry: "Engineering" },
  { name: "Boeing", domain: "boeing.com", industry: "Aerospace" },
  { name: "Airbus", domain: "airbus.com", industry: "Aerospace" },
  { name: "Larsen & Toubro", domain: "larsentoubro.com", industry: "Engineering" },
  { name: "Tata Elxsi", domain: "tataelxsi.com", industry: "Engineering" },
  { name: "KPIT", domain: "kpit.com", industry: "Engineering" },
  { name: "Cyient", domain: "cyient.com", industry: "Engineering" },
  { name: "Quest Global", domain: "quest-global.com", industry: "Engineering" },
];

const nowIso = () => new Date().toISOString();

export function createSeedCompanies(): Company[] {
  const seen = new Set<string>();
  return SEED_COMPANIES.filter((company) => {
    const key = normalizeCompanyName(company.name);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).map((company) => ({
    id: `co-${normalizeCompanyName(company.name)}`,
    name: company.name,
    domain: company.domain,
    logo_url: null,
    industry: company.industry,
    careers_url: null,
    created_by: null,
    created_at: nowIso(),
  }));
}

type DemoRound = {
  type: RoundType;
  label: string;
  outcome: RoundOutcome;
  completedDaysAgo?: number;
  scheduledInDays?: number;
  notes?: string;
};

type DemoApplication = {
  company: string;
  category: Category;
  role: string;
  source: string;
  appliedDaysAgo: number;
  status: ApplicationStatus;
  location: string;
  package: string;
  employment_type?: string;
  notes?: string;
  rounds: DemoRound[];
};

const DEMO_APPS_ONE: DemoApplication[] = [
  {
    company: "TCS",
    category: "on_campus",
    role: "Software Engineer",
    source: "Neopat",
    appliedDaysAgo: 52,
    status: "active",
    location: "Mumbai",
    package: "₹9 LPA",
    employment_type: "Full-time",
    notes: "Campus drive. HR round coming up.",
    rounds: [
      { type: "shortlisting", label: "Shortlisting", outcome: "passed", completedDaysAgo: 50 },
      { type: "online_assessment", label: "OA 1", outcome: "passed", completedDaysAgo: 44 },
      { type: "technical_interview", label: "Technical 1", outcome: "passed", completedDaysAgo: 36 },
      { type: "hr_interview", label: "HR 1", outcome: "pending", scheduledInDays: 3 },
    ],
  },
  {
    company: "Infosys",
    category: "on_campus",
    role: "Systems Engineer",
    source: "Neopat",
    appliedDaysAgo: 60,
    status: "rejected",
    location: "Pune",
    package: "₹6.5 LPA",
    employment_type: "Full-time",
    notes: "OA did not go well.",
    rounds: [
      { type: "shortlisting", label: "Shortlisting", outcome: "passed", completedDaysAgo: 58 },
      { type: "online_assessment", label: "OA 1", outcome: "failed", completedDaysAgo: 51 },
    ],
  },
  {
    company: "Razorpay",
    category: "on_campus",
    role: "Software Engineer",
    source: "Neopat",
    appliedDaysAgo: 21,
    status: "active",
    location: "Bengaluru",
    package: "₹18 LPA",
    employment_type: "Full-time",
    notes: "Technical round scheduled.",
    rounds: [
      { type: "shortlisting", label: "Shortlisting", outcome: "passed", completedDaysAgo: 19 },
      { type: "online_assessment", label: "OA 1", outcome: "passed", completedDaysAgo: 14 },
      { type: "technical_interview", label: "Technical 1", outcome: "pending", scheduledInDays: 2 },
    ],
  },
  {
    company: "Google",
    category: "on_campus",
    role: "STEP Intern",
    source: "Neopat",
    appliedDaysAgo: 38,
    status: "not_shortlisted",
    location: "Bengaluru",
    package: "₹80k/month",
    employment_type: "Internship",
    notes: "Not shortlisted for the OA.",
    rounds: [
      { type: "shortlisting", label: "Shortlisting", outcome: "failed", completedDaysAgo: 35 },
    ],
  },
  {
    company: "Zoho",
    category: "off_campus",
    role: "Member Technical Staff",
    source: "LinkedIn",
    appliedDaysAgo: 70,
    status: "offer_accepted",
    location: "Chennai",
    package: "₹12 LPA",
    employment_type: "Full-time",
    notes: "Accepted. Joining after graduation.",
    rounds: [
      { type: "online_assessment", label: "OA 1", outcome: "passed", completedDaysAgo: 64 },
      { type: "technical_interview", label: "Technical 1", outcome: "passed", completedDaysAgo: 57 },
      { type: "technical_interview", label: "Technical 2", outcome: "passed", completedDaysAgo: 49 },
      { type: "hr_interview", label: "HR 1", outcome: "passed", completedDaysAgo: 41 },
    ],
  },
  {
    company: "Freshworks",
    category: "off_campus",
    role: "Software Engineer",
    source: "Naukri",
    appliedDaysAgo: 26,
    status: "no_response",
    location: "Chennai",
    package: "₹14 LPA",
    employment_type: "Full-time",
    notes: "No reply after applying.",
    rounds: [],
  },
  {
    company: "Atlassian",
    category: "off_campus",
    role: "Frontend Engineer",
    source: "LinkedIn",
    appliedDaysAgo: 10,
    status: "active",
    location: "Bengaluru",
    package: "₹22 LPA",
    employment_type: "Full-time",
    notes: "OA scheduled.",
    rounds: [
      { type: "online_assessment", label: "OA 1", outcome: "pending", scheduledInDays: 1 },
    ],
  },
  {
    company: "Groww",
    category: "off_campus",
    role: "Backend Engineer",
    source: "Wellfound",
    appliedDaysAgo: 42,
    status: "rejected",
    location: "Bengaluru",
    package: "₹16 LPA",
    employment_type: "Full-time",
    notes: "Technical round rejection.",
    rounds: [
      { type: "online_assessment", label: "OA 1", outcome: "passed", completedDaysAgo: 36 },
      { type: "technical_interview", label: "Technical 1", outcome: "failed", completedDaysAgo: 29 },
    ],
  },
  {
    company: "Meesho",
    category: "off_campus",
    role: "SDE Intern",
    source: "Wellfound",
    appliedDaysAgo: 16,
    status: "withdrawn",
    location: "Bengaluru",
    package: "₹60k/month",
    employment_type: "Internship",
    notes: "Withdrew after a better offer.",
    rounds: [],
  },
];

const DEMO_APPS_TWO: DemoApplication[] = [
  {
    company: "TCS",
    category: "on_campus",
    role: "Software Engineer",
    source: "Neopat",
    appliedDaysAgo: 52,
    status: "active",
    location: "Mumbai",
    package: "₹9 LPA",
    employment_type: "Full-time",
    notes: "OA scheduled.",
    rounds: [
      { type: "shortlisting", label: "Shortlisting", outcome: "passed", completedDaysAgo: 50 },
      { type: "online_assessment", label: "OA 1", outcome: "pending", scheduledInDays: 2 },
    ],
  },
  {
    company: "Wipro",
    category: "on_campus",
    role: "Project Engineer",
    source: "Neopat",
    appliedDaysAgo: 32,
    status: "not_shortlisted",
    location: "Hyderabad",
    package: "₹6 LPA",
    employment_type: "Full-time",
    notes: "Not shortlisted.",
    rounds: [
      { type: "shortlisting", label: "Shortlisting", outcome: "failed", completedDaysAgo: 30 },
    ],
  },
  {
    company: "Zoho",
    category: "off_campus",
    role: "QA Engineer",
    source: "LinkedIn",
    appliedDaysAgo: 58,
    status: "offer_declined",
    location: "Chennai",
    package: "₹10 LPA",
    employment_type: "Full-time",
    notes: "Declined the offer.",
    rounds: [
      { type: "online_assessment", label: "OA 1", outcome: "passed", completedDaysAgo: 52 },
      { type: "technical_interview", label: "Technical 1", outcome: "passed", completedDaysAgo: 46 },
      { type: "hr_interview", label: "HR 1", outcome: "passed", completedDaysAgo: 40 },
    ],
  },
  {
    company: "Meesho",
    category: "off_campus",
    role: "SDE 1",
    source: "Wellfound",
    appliedDaysAgo: 19,
    status: "active",
    location: "Bengaluru",
    package: "₹18 LPA",
    employment_type: "Full-time",
    notes: "Technical round scheduled.",
    rounds: [
      { type: "online_assessment", label: "OA 1", outcome: "passed", completedDaysAgo: 15 },
      { type: "technical_interview", label: "Technical 1", outcome: "pending", scheduledInDays: 4 },
    ],
  },
  {
    company: "PhonePe",
    category: "off_campus",
    role: "SDE",
    source: "Naukri",
    appliedDaysAgo: 23,
    status: "no_response",
    location: "Pune",
    package: "₹20 LPA",
    employment_type: "Full-time",
    notes: "No reply yet.",
    rounds: [],
  },
  {
    company: "Infosys",
    category: "on_campus",
    role: "Systems Engineer",
    source: "Neopat",
    appliedDaysAgo: 50,
    status: "active",
    location: "Pune",
    package: "₹6.5 LPA",
    employment_type: "Full-time",
    notes: "HR round scheduled.",
    rounds: [
      { type: "shortlisting", label: "Shortlisting", outcome: "passed", completedDaysAgo: 49 },
      { type: "online_assessment", label: "OA 1", outcome: "passed", completedDaysAgo: 43 },
      { type: "technical_interview", label: "Technical 1", outcome: "passed", completedDaysAgo: 36 },
      { type: "hr_interview", label: "HR 1", outcome: "pending", scheduledInDays: 5 },
    ],
  },
  {
    company: "Zomato",
    category: "off_campus",
    role: "Software Engineer",
    source: "LinkedIn",
    appliedDaysAgo: 13,
    status: "offer",
    location: "Gurugram",
    package: "₹24 LPA",
    employment_type: "Full-time",
    notes: "Offer received. Deciding.",
    rounds: [
      { type: "online_assessment", label: "OA 1", outcome: "passed", completedDaysAgo: 10 },
      { type: "technical_interview", label: "Technical 1", outcome: "passed", completedDaysAgo: 6 },
      { type: "hr_interview", label: "HR 1", outcome: "passed", completedDaysAgo: 3 },
    ],
  },
];

function buildRound(
  applicationId: string,
  sequence: number,
  demo: DemoRound,
): Round {
  const created = dateAtDaysAgo(
    demo.completedDaysAgo ?? (demo.scheduledInDays ? -demo.scheduledInDays : 1),
    10,
  );
  return {
    id: `${applicationId}-r${sequence}`,
    application_id: applicationId,
    sequence,
    type: demo.type,
    label: demo.label,
    outcome: demo.outcome,
    scheduled_at:
      demo.scheduledInDays !== undefined ? dateAtDaysFromNow(demo.scheduledInDays, 11) : null,
    completed_at:
      demo.completedDaysAgo !== undefined ? dateAtDaysAgo(demo.completedDaysAgo, 11) : null,
    notes: demo.notes ?? null,
    created_at: created,
    updated_at:
      demo.completedDaysAgo !== undefined
        ? dateAtDaysAgo(demo.completedDaysAgo, 11)
        : dateAtDaysFromNow(demo.scheduledInDays ?? 0, 11),
  };
}

function buildDemoApplications(
  email: string,
  demos: DemoApplication[],
  companies: Company[],
): ApplicationWithRounds[] {
  const companyMap = new Map(companies.map((company) => [company.name, company]));
  const prefix = email === DEMO_EMAILS[0] ? "one" : "two";

  return demos.map((demo, index) => {
    const company = companyMap.get(demo.company);
    if (!company) {
      throw new Error(`Demo company missing: ${demo.company}`);
    }
    const applicationId = `app-${prefix}-${index + 1}`;
    const rounds = demo.rounds.map((round, roundIndex) =>
      buildRound(applicationId, roundIndex + 1, round),
    );
    const latestUpdate = rounds.reduce(
      (latest, round) => (round.updated_at > latest ? round.updated_at : latest),
      dateAtDaysAgo(demo.appliedDaysAgo, 10),
    );

    return {
      id: applicationId,
      user_id: email,
      company_id: company.id,
      category: demo.category,
      role_title: demo.role,
      employment_type: demo.employment_type ?? null,
      location: demo.location,
      work_mode: demo.location.toLowerCase().includes("remote") ? "Remote" : "Onsite",
      source: demo.source,
      source_url: null,
      applied_on: isoDateAtDaysAgo(demo.appliedDaysAgo),
      status: demo.status,
      package: demo.package,
      notes: demo.notes ?? null,
      created_at: dateAtDaysAgo(demo.appliedDaysAgo, 10),
      updated_at: latestUpdate,
      company,
      rounds,
    };
  });
}

function buildProfile(email: string): Profile {
  const isOne = email === DEMO_EMAILS[0];
  return {
    id: email,
    email,
    full_name: isOne ? "Demo One" : "Demo Two",
    college: isOne ? "Demo College" : "Demo Institute",
    branch: isOne ? "Product track" : "Core track",
    graduation_year: 2027,
    role: "admin",
    created_at: nowIso(),
  };
}

export function createSeedDb(): DB {
  const companies = createSeedCompanies();
  const users: Record<string, UserData> = {
    "demo.one@offerly.local": {
      profile: buildProfile("demo.one@offerly.local"),
      applications: buildDemoApplications(
        "demo.one@offerly.local",
        DEMO_APPS_ONE,
        companies,
      ),
    },
    "demo.two@offerly.local": {
      profile: buildProfile("demo.two@offerly.local"),
      applications: buildDemoApplications(
        "demo.two@offerly.local",
        DEMO_APPS_TWO,
        companies,
      ),
    },
  };

  return { version: 1, companies, users };
}

export function demoApplicationsFor(email: string, companies: Company[]): ApplicationWithRounds[] {
  const demos = email === DEMO_EMAILS[0] ? DEMO_APPS_ONE : DEMO_APPS_TWO;
  return buildDemoApplications(email, demos, companies);
}

export const DEMO_EMAILS = [
  "demo.one@offerly.local",
  "demo.two@offerly.local",
] as const;

export const DEMO_PASSWORD = "offerly123";
