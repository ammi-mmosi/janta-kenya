# Janta Kenya

Janta is a mobile-first career development and job-matching platform for young people in Kenya. It combines practical learning, skills-gap feedback, mentorship, and verified employer opportunities.

## Features

- Kenyan phone-number registration and JWT authentication
- Profile, skills, career goals, and language preferences
- Course discovery and active enrollment limits
- Progress tracking and course completion
- Skills-based opportunity ranking
- Application management and monthly limits
- Responsive English/Swahili interface
- Mobile-first design for low-bandwidth use
- Supabase PostgreSQL data storage through Prisma

## Tech stack

- Frontend: React 19, TypeScript, Vite, Lucide React
- Backend: NestJS, TypeScript, class-validator
- Database: Prisma 6, Supabase/PostgreSQL
- Authentication: bcrypt password hashing and JWT
- Testing: Vitest and Supertest

## Repository structure

- `client/` - public React web application
- `api/` - NestJS REST API
- `api/prisma/schema.prisma` - database models
- `api/prisma/seed.ts` - demo data

## Local setup

### Requirements

- Node.js 20+
- pnpm
- A Supabase/PostgreSQL database

### API

```bash
cd api
pnpm install
cp .env.example .env
# Set DATABASE_URL, DIRECT_URL, JWT_SECRET, and CORS_ORIGIN
pnpm prisma generate
pnpm prisma migrate dev
pnpm prisma seed
pnpm start:dev
```

API: `http://localhost:3000/api`

### Client

```bash
cd client
pnpm install
cp .env.example .env
pnpm dev
```

Client: `http://localhost:5173`

For demo login use `+254700000001` and `Janta123!` after seeding.

## Screenshots

Add screenshots of the home, course, opportunity, dashboard, and login views to `docs/screenshots/` before final submission.

## Live deployment

- Live client: https://janta-kenya.ammiwabwoba.workers.dev/
- Live API: **Janta backend deployment URL required**
- GitHub repository: https://github.com/ammi-mmosi/janta-kenya

## Tests

```bash
cd api
pnpm test
pnpm test:e2e
```
