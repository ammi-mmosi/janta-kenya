# Deployment guide

## Supabase database

1. Create a project in Supabase.
2. Open **Project Settings > Database** and copy the PostgreSQL connection strings.
3. Set `DATABASE_URL` to the pooled/transaction connection string.
4. Set `DIRECT_URL` to the direct PostgreSQL connection string.
5. Deploy the Prisma schema:

```bash
cd api
pnpm prisma generate
pnpm prisma migrate deploy
pnpm prisma seed
```

## API deployment

Deploy `api/` to Render, Railway, Azure, or another Node host.

Environment variables:

- `DATABASE_URL`
- `DIRECT_URL`
- `JWT_SECRET` - a strong random secret
- `CORS_ORIGIN` - exact deployed client origin
- `PORT` - platform-provided or `3000`

Build command:

```bash
pnpm install && pnpm prisma generate && pnpm build
```

Start command:

```bash
pnpm start:prod
```

The API health route is `/api`, and the service listens on `PORT`.

## Web client deployment

Deploy `client/` to Vercel or Netlify.

Build command:

```bash
pnpm install && pnpm build
```

Publish directory:

```text
dist
```

Environment variable:

```text
VITE_API_URL=https://<deployed-api-host>/api
```

Configure the API `CORS_ORIGIN` with the exact deployed client URL.

## Deployment checklist

- Supabase migration completed and demo seed loaded
- API health route responds successfully
- CORS allows the client origin
- JWT secret is not the development placeholder
- Client API URL points to HTTPS API
- Registration, login, courses, and applications are smoke-tested
- Mobile and desktop layouts are checked

## Cloudflare deployment

The web client is publicly deployed through Cloudflare Workers at:

- https://janta-kenya.ammiwabwoba.workers.dev/

The Cloudflare deployment currently serves the client application. The NestJS API must be deployed separately or exposed through a Cloudflare route, and `VITE_API_URL` must point to that API before live login, course, application, and enrollment operations can access Supabase.

The previously supplied `reflex-uian.onrender.com` URL serves an unrelated Reflex application and is not the Janta API.
