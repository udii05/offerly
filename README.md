# Offerly

**A placement tracker for on-campus and off-campus applications.**

Offerly keeps on-campus and off-campus placement separate, records every shortlist and round, and turns the whole season into one clear, private view of what is converting.

**[Live app](https://offerly-app.vercel.app)** · **[Supabase setup](docs/supabase-setup.md)**

![Offerly landing page](docs/screenshots/landing.png)

## Why Offerly

Placement season creates a very specific kind of mess: a campus portal, a dozen job boards, shortlists that arrive as a list of student IDs, interviews that happen in different orders for different companies, and outcomes that live across email. A spreadsheet can hold the rows, but it cannot show the shape of the season.

Offerly is designed around the questions that actually matter:

- How many opportunities am I getting?
- How far did each one go?
- Did my applications turn into interview calls?
- Where are applications dying?
- Which platforms are worth the effort?

## Features

- **Public landing page, focused workspace.** A calm introduction at `/`, a sign-in at `/login`, and the tracker at `/dashboard`.
- **On-campus + off-campus pipelines.** Shortlist gates and campus rounds stay separate from LinkedIn, Naukri, Wellfound, YC, referrals, and company applications.
- **On-campus shortlist gate.** A passed shortlist unlocks later rounds; a failed shortlist closes the application at the first gate.
- **Flexible rounds.** Add any number of OAs, screening calls, technical interviews, HR interviews, group discussions, managerial rounds, or other rounds. Rounds auto-label by type and stay in the order you log them.
- **Off-campus outcomes.** Track silence, rejections, offers, withdrawals, and no-response applications.
- **Placement flow graph.** A live animated branching preview on the landing page, plus the full interactive graph in Analytics — Applied → Next rounds → Interview call → Offered / Not offered / In progress / Withdrawn → Accepted / Declined / Awaiting decision.
- **Analytics with definitions.** Interview call rate, offer rate, offer acceptance, shortlist rate, heard-back rate, round pass rates, weekly activity, and source performance.
- **Company directory.** 211 seeded companies with logos, plus custom companies with automatic logo lookup and monogram fallback.
- **CSV export.** A clean per-account export with a rounds summary.
- **Light and dark themes with a single sage accent.** Warm ivory and ink in light mode; black and charcoal in dark mode. The same sun/moon switch is available throughout.

## Screenshots

### Dark theme

![Offerly dashboard](docs/screenshots/dashboard.png)

![Live placement flow](docs/screenshots/live-flow.png)

| Applications | Application detail |
| --- | --- |
| ![Applications](docs/screenshots/applications.png) | ![Application detail](docs/screenshots/detail.png) |

![Offerly analytics](docs/screenshots/analytics.png)

### Sign-in

![Offerly sign-in](docs/screenshots/login.png)

### Light theme

| Landing | Dashboard |
| --- | --- |
| ![Offerly light landing](docs/screenshots/landing-light.png) | ![Offerly light dashboard](docs/screenshots/dashboard-light.png) |

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS 4, custom paper-and-ink design tokens |
| Typography | Instrument Serif, Manrope, JetBrains Mono |
| Auth + database | Supabase Auth, Postgres, Row-Level Security |
| Charts | Recharts |
| Placement flow | Custom SVG |
| Icons | Lucide |
| Hosting | Vercel |
| Tooling | ESLint, Playwright smoke checks, `tsx` setup scripts |

## Architecture

```text
Browser
  │
  ├── Public landing page
  ├── Sign-in
  └── Authenticated workspace
        ├── Dashboard
        ├── Applications + round timelines
        ├── Analytics + placement flow
        └── Settings + CSV export
  │
  ├── Supabase Auth
  │     └── invite-only accounts, signups disabled
  │
  └── Supabase Postgres
        ├── profiles
        ├── companies (global directory)
        ├── applications (row owner only)
        └── rounds (row owner only)
```

The app runs in local preview and cloud modes:

1. **Local preview** — no Supabase environment variables. Sample data is stored in the browser. Useful for design work and for seeing the interface immediately.
2. **Cloud mode** — Supabase URL and anon key present. Real auth, shared Postgres, and RLS. The login screen switches to a private cloud workspace automatically.

## Security model

- **RLS on every personal table.** Applications and rounds are readable and writable only by `auth.uid()`.
- **Composite ownership.** Rounds reference `(application_id, user_id)`, so a round cannot be attached to another account's application.
- **No public signup.** Accounts are provisioned with the service-role script and signups are disabled.
- **Service-role key stays server-side.** It is used only by local setup and verification scripts, never shipped to the browser.
- **RLS verification included.** `npm run verify:rls` creates temporary users, attempts cross-account reads, updates, deletes, and round attachment, and prints `RLS PASS` only when every attempt fails as expected.

## Getting started

### Local preview

Requirements: Node.js 20+ and npm.

```bash
git clone https://github.com/udii05/offerly.git
cd offerly
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the landing page, then sign in at `/login`. The authenticated tracker lives at `/dashboard`. Without Supabase environment variables, the app runs in local preview mode with sample data.

### Cloud mode

1. Create a Supabase project.
2. Copy `.env.example` to `.env.local` and add the project URL, anon key, and service-role key.
3. Run the migration in `supabase/migrations/0001_init.sql`.
4. Seed the directory: `npm run seed:companies`.
5. Configure `ACCOUNTS_JSON` in `.env.local`, then run: `npm run provision:users`.
6. Verify privacy: `npm run verify:rls`.
7. Restart `npm run dev`.

Full walkthrough: [docs/supabase-setup.md](docs/supabase-setup.md).

## Environment variables

| Variable | Where | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Browser + build | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Browser + build | Public anon key, protected by RLS |
| `SUPABASE_SERVICE_ROLE_KEY` | Local scripts only | Seeding, provisioning, RLS verification |
| `ACCOUNTS_JSON` | Local scripts only | Optional JSON array of account provisioning objects |

`NEXT_PUBLIC_*` values are inlined at build time. Restart the dev server or redeploy after changing them. Never commit `.env.local`.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the Next.js dev server |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run seed:companies` | Seed the 211-company directory |
| `npm run provision:users` | Create private accounts and profiles |
| `npm run verify:rls` | Prove cross-account access is blocked |

## Project structure

```text
app/
  page.tsx               public landing page
  (app)/                 authenticated workspace
    dashboard/page.tsx   dashboard
    applications/        list + detail
    analytics/           rates, charts, placement flow
    settings/            profile, export, password
  login/                 sign-in
components/
  landing-page.tsx       editorial landing page
  placement-flow.tsx     custom SVG flow
  application-form-dialog.tsx
  round-form-dialog.tsx
  round-timeline.tsx
  company-combobox.tsx
  ...
lib/
  store.tsx              local + cloud data provider
  stages.ts              round ranks and stage rules
  analytics.ts           flow, metrics, weekly cohorts
  supabase-browser.ts    Supabase client switch
  types.ts
scripts/
  seed-companies.mts
  provision-users.mts
  verify-rls.mts
supabase/
  migrations/0001_init.sql
  config.jsonc
docs/
  supabase-setup.md
  screenshots/
```

## Deployment

Offerly is deployed on Vercel with Supabase in Mumbai.

1. Import the repository into Vercel.
2. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` to the project.
3. Add the Vercel URL to Supabase Auth's site URL and redirect URLs.
4. Deploy.

Production: [https://offerly-app.vercel.app](https://offerly-app.vercel.app)

## Design notes

- Light mode: warm ivory paper, dark ink, deep sage, dot-grid background, hairline borders, and editorial serif headlines.
- Dark mode: black and charcoal surfaces, white text, bright sage, and the same layout and switch.
- A single sage accent is used sparingly in both themes: logo mark, hero emphasis, live-flow motion, offers, and positive states.
- Instrument Serif for display, Manrope for UI, JetBrains Mono for labels and metadata.
- The placement flow is a custom SVG. Stage counts are cumulative reach, not a strict funnel, so an application rejected at the first gate remains in Applied and Not offered without pretending it reached an interview.
- Interview call rate counts screening, technical, managerial, and HR rounds. OAs and group discussions do not count.
- Pending and scheduled rounds count as reached. Cancelled and not-attended rounds do not.

## Status

Live and invite-only. Signups are disabled. The app is private by design; this repository is the public source code.

---

Built with Next.js, Supabase, and a deliberate amount of whitespace.
