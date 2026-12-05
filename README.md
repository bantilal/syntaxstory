# QuickToolBox

Free online tools (calculators, image, PDF, text, student) with a custom admin panel.
Next.js 16, React 19, TypeScript, PostgreSQL. Design: `docs/design/ui-design.pdf`.

## Run on your computer

```powershell
npm install
```

```powershell
npx next dev -p 3100
```

- Site: http://localhost:3100/
- Admin: http://localhost:3100/admin/ (first visit creates the owner account)

Without `DATABASE_URL`, an embedded Postgres is stored in `.data/`.
With `DATABASE_URL` set (see `.env.local`), all data goes to that database.

## Checks

```powershell
npm run typecheck
```

```powershell
npm test
```

```powershell
npm run build
```

With the site running: `node tests/e2e/smoke.mjs http://localhost:3100`

## Database

Use **PostgreSQL** in production (Neon or Supabase both work). The data is relational
(categories, tools, guides, users, versions, redirects) and the code already uses it.
Set `DATABASE_URL`; tables and seed data are created on first run.
Local settings are in `.env.local` (not committed). Tables have row level security on, so the
Supabase web API cannot read them. The Supabase direct host is IPv6 only: on IPv4-only hosts
(for example Vercel) use the "Session pooler" or "Transaction pooler" string instead.

## Deploy

1. Set the variables from `.env.example` on the host: `SITE_URL`, `DATABASE_URL`,
   `SETUP_TOKEN` (needed to create the owner in production), `BOT_API_TOKEN` (optional).
2. `npm run build`, then `npm start`. `DATABASE_URL` is required on serverless hosts.
3. Open `/admin/setup/`, create the owner, then turn on 2-step login under Security.
4. In admin Settings set the contact email, analytics, AdSense and verification values.
5. Submit `/sitemap.xml` in Google Search Console.

## Before applying for AdSense

- Expand the guides and tool text to 500 to 800 words (the admin checklist shows counts).
- Read the policy pages and edit them to match how you really run the site.
- For visitors from the EEA and UK, AdSense needs a Google-certified consent tool.
- Replace the example exam photo presets with numbers from official notices.

## Limits to know

- Dashboard traffic is counted by the site itself. Search clicks, index status and ad
  earnings come from Google and are entered or checked by hand.
- Message reply opens your mail app; there is no email server.
- Content bot and AI text rewriter are not built yet (see `later/`).

## Ads

Paste the AdSense snippet in `src/config/ads.ts`, then commit and push.

## Netlify

1. Import the repository; build command `npm run build`, publish directory `.next`.
2. Environment variables: `DATABASE_URL` (Supabase Transaction pooler), `SITE_URL`,
   `SETUP_TOKEN`, `AD_DEBUG=false`, `NODE_VERSION=22`. Netlify does not read your local
   `.env` files.
3. Redeploy after changing a variable (Clear cache and deploy site).
4. Open `/api/health/`. `{"ok":true}` is good; otherwise `reason` says what is wrong
   (`28P01` wrong password, `DATABASE_URL_...` wrong value).

