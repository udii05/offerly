# Supabase setup

The app runs in local preview and cloud modes:

- **Local preview** — no Supabase keys. Demo accounts and data are stored in the browser.
- **Cloud mode** — Supabase keys present. Real auth, Postgres, and RLS. The private database is shared securely across devices.

## 1. Create the project

1. Create a free account at [supabase.com](https://supabase.com).
2. Create a new project. Use the region closest to you (Mumbai or Singapore for India).
3. Save the database password somewhere safe.

## 2. Add the environment variables

In the project root, create `.env.local` from `.env.example`:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVICE_ROLE_KEY

# Optional. A JSON array of account objects, for example:
# ACCOUNTS_JSON=[{"email":"user@example.com","password":"a-strong-password","name":"Your Name","college":"Your College","branch":"Your Branch"}]
ACCOUNTS_JSON=
```

Get the URL and keys from **Project Settings → API**.

- `NEXT_PUBLIC_*` values are safe in the browser.
- `SUPABASE_SERVICE_ROLE_KEY` is a server-side secret. Use it only for the local setup scripts. Never commit `.env.local` and never expose it to the client.
- Leave the account password variables empty to let the provisioning script generate temporary passwords.
- Account values are optional if you prefer to create users in the Supabase dashboard.

The app automatically switches to cloud mode when both `NEXT_PUBLIC_*` values exist. Restart the dev server after changing them.

## 3. Create the database

Open **SQL Editor** in Supabase and run the contents of:

`supabase/migrations/0001_init.sql`

This creates:

- `profiles`, `companies`, `applications`, `rounds`
- the new-user profile trigger
- the on-campus shortlisting trigger
- updated-at triggers
- row-level security policies for each private account

## 4. Seed the company directory

```powershell
npm run seed:companies
```

Expected: `Company directory ready — 211 companies.`

## 5. Create the private accounts

```powershell
npm run provision:users
```

This creates (or finds) the configured accounts, confirms their emails, and sets their profiles. If an account has no password in `ACCOUNTS_JSON`, the script generates and prints a temporary password once.

Alternatively, add the users manually in **Authentication → Users**. The database trigger creates their profiles automatically.

After first login, use **Settings → Account** or Supabase’s password reset to set a permanent password.

## 6. Configure Auth

In **Authentication → Settings**:

- Disable new user signups. Only provisioned accounts should have access.
- Set the site URL to `http://localhost:3000` for local development.
- Add `http://localhost:3000` as a redirect URL.
- Set the minimum password length to at least 10.
- Check the password reset email template.

For production, add the Vercel URL and `https://YOUR-APP.vercel.app` to the redirect URLs.

## 7. Verify cloud mode

Restart the dev server:

```powershell
npm run dev
```

Open `http://localhost:3000`. The login screen should show “Invite-only workspace” instead of the local preview panel. Sign in with your account. The sidebar should say “Cloud sync”.

## 8. Verify RLS

```powershell
npm run verify:rls
```

Expected:

```text
PASS  B cannot read A's application
...
RLS PASS
```

This creates temporary users, proves cross-account access fails, and cleans up after itself. Run it after any RLS change.

## 9. Deploy to Vercel

1. Push the repository to GitHub.
2. Import it into Vercel.
3. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` to the Vercel project’s environment variables. Do not add the service-role key to the runtime app.
4. Deploy.
5. Add the Vercel domain to Supabase Auth’s site URL and redirect URLs.
6. Redeploy if you change environment variables (Next.js inlines `NEXT_PUBLIC_*` at build time).
7. Sign in on the live URL and verify each account.

## Local fallback

If the Supabase variables are missing, the app continues to run with local demo data. This is useful for design changes, but it does not sync across devices and is not the production setup.
