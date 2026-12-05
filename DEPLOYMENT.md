# Deployment guide

## Supabase database

1. Create a project in Supabase.
2. Open **Project Settings > Database** and copy the PostgreSQL connection strings.
3. Set `DATABASE_URL` to the pooled/transaction connection string.
4. Set `DIRECT_URL` to the direct PostgreSQL connection string. If the direct endpoint is unreachable from your network, use the Supabase **Session pooler** connection string for `DIRECT_URL` when running Prisma migrations.
5. Deploy the Prisma schema:

```bash
cd api
pnpm prisma:generate
pnpm prisma:migrate
```

## API deployment on Cloudflare Workers

The API Worker uses the existing Supabase PostgreSQL database through Cloudflare Hyperdrive. Create a Hyperdrive configuration with Supabase's **direct connection string**; Hyperdrive provides connection pooling. The configuration ID is set in `api/wrangler.toml`.
The deployed API base URL is `https://janta-api.ammiwabwoba.workers.dev/api`.

Apply database migrations from `api/` using the production database URLs configured in the local, untracked `.env` file:

```bash
pnpm prisma:generate
pnpm prisma:migrate
```

The course-progress migration adds a separate structured-progress value, preserving existing video-based progress while the curated lessons start at zero.
Public postings are hidden after 30 days without a fresh source check. Update a listing's `sourceCheckedAt` only after confirming the original posting is still open; do not refresh it merely by rerunning the seed.

Seed the curated courses and checked public opportunities separately. The seed prefers `DIRECT_URL` (or `SEED_DATABASE_URL` when you need to override it) so it can use the reachable migration connection. In PowerShell, set production mode first so the demo account is not created in the live database:

```powershell
$env:NODE_ENV = 'production'
pnpm prisma:seed
Remove-Item Env:NODE_ENV
```

Authenticate Wrangler, add a Worker secret, then deploy:

```bash
pnpm exec wrangler login
pnpm exec wrangler secret put JWT_SECRET
pnpm worker:deploy
```

Wrangler prompts for the JWT secret; do not commit it or put it in `wrangler.toml`. The API health route is `/api` on the Worker URL shown after deployment. Hyperdrive's Free plan currently includes up to 100,000 database queries per day.

## Web client deployment

The client is deployed as a Cloudflare Worker with static assets. In PowerShell, build and deploy it from the repository root. Wrangler is installed with the API workspace, so use that CLI with the client configuration:

```powershell
$env:VITE_API_URL = 'https://janta-api.ammiwabwoba.workers.dev/api'
pnpm --dir client build
pnpm --dir api exec wrangler deploy --config '..\client\wrangler.toml'
```

`VITE_API_URL` is embedded during the build. The API's `CORS_ORIGIN` must match the deployed client origin exactly: `https://janta-kenya.ammiwabwoba.workers.dev`.

## Deployment checklist

- Supabase migrations completed; run the idempotent seed to add curated courses and verified public opportunities
- API health route responds successfully
- CORS allows the client origin
- JWT secret is not the development placeholder
- Client API URL points to HTTPS API
- Registration and login are smoke-tested
- Public courses and verified opportunities load
- Enrollment-gated lessons, quiz grading, and automatic progress tracking are smoke-tested
- Original public job-posting links and community resources open correctly
- Mobile and desktop layouts are checked

## Cloudflare deployment

The web client is publicly deployed through Cloudflare Workers at:

- https://janta-kenya.ammiwabwoba.workers.dev/

The API is a separate Worker. Set `VITE_API_URL` to the API Worker URL ending in `/api` in the client's build environment, then rebuild and redeploy the client. `VITE_API_URL` is embedded during the client build; changing a Worker runtime variable alone does not update the built application.

The previously supplied `reflex-uian.onrender.com` URL serves an unrelated Reflex application and is not the Janta API.
