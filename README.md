# Janta Kenya

Janta is a mobile-first career development and job-matching platform for young people in Kenya. It combines practical learning, skills-gap feedback, mentorship, and verified employer opportunities.

## Features

- Kenyan phone-number registration and JWT authentication
- Profile, skills, career goals, and language preferences
- Four structured courses in digital marketing, AI engineering, data science, and cybersecurity
- Public course previews with full lessons and quizzes gated by enrollment
- Server-graded quizzes and automatic lesson/course progress tracking
- Skills-based opportunity ranking
- Verified public job postings with links to their original sources
- Links to public job boards and career communities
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
pnpm prisma:generate
pnpm prisma:migrate:dev
pnpm prisma:seed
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

For local development, the seed creates a demo login: `+254700000001` and `Janta123!`. Production-mode seeding does not create this account.

## Screenshots

### Home

![Janta homepage](docs/screenshots/home.png)

### Course catalog

![Course catalog](docs/screenshots/courses.png)

### Course preview

![Public course preview with enrollment-gated lessons](docs/screenshots/course-preview.png)

### Opportunities

![Public job opportunities and career resources](docs/screenshots/opportunities.png)

### Dashboard

![Signed-out dashboard prompting the learner to sign in](docs/screenshots/dashboard.png)

### Sign in

![Janta sign-in page](docs/screenshots/login.png)

## Live deployment

- Live client: https://janta-kenya.ammiwabwoba.workers.dev/
- Live API: https://janta-api.ammiwabwoba.workers.dev/api
- GitHub repository: https://github.com/ammi-mmosi/janta-kenya

## Tests

```bash
cd api
pnpm test
pnpm test:e2e
```
