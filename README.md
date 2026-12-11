# HireSphere AI — Recruitment System

HireSphere AI is a full-stack recruitment application for candidate onboarding,
job management, resume parsing, explainable candidate-job matching, application
pipeline tracking, interview coordination, and recruitment reporting.

The system has three roles:

- **Candidate:** browse jobs, maintain a profile, upload a resume, apply, and
  follow application status.
- **HR:** manage job postings, review and rank applicants, inspect matching
  evidence, update pipeline status, and schedule interviews.
- **Administrator:** manage users, system settings, and audit records.

AI is decision support only. Recruiters retain control over shortlisting and
hiring; candidates are not automatically rejected by the scoring system.

## Features

- PDF and DOCX resume validation, text extraction, and profile parsing.
- Explainable skill matching with evidence snippets and missing-skill gaps.
- TF-IDF cosine similarity and a configurable 12-parameter evaluation rubric.
- Candidate ranking and an auditable application-status pipeline.
- Role-based authentication, notifications, interview scheduling, and reports.
- Synthetic seed data and isolated unit/component test fixtures.

## Technology

- Next.js, React, TypeScript, and Tailwind CSS.
- Prisma ORM with SQLite for local development.
- `unpdf` and `mammoth` for PDF and DOCX text extraction.
- Vitest for unit/component tests and Playwright for a public-page smoke test.

## Requirements

- Node.js 20 or newer.
- npm and Git.
- Bun is optional and used by the seed command shown below.

## Local setup

```powershell
npm install
Copy-Item .env.example .env
npm run db:generate
npm run db:push
npm run dev
```

Open `http://localhost:7000`.

Before creating demo accounts, set a unique `DEMO_PASSWORD` with at least 12
characters in your local `.env`. Never use a production password for demo data.
Then run:

```powershell
bun run src/scripts/seed.ts
```

The seed creates synthetic users, resumes, jobs, and applications. It writes
resume files and the local database under ignored runtime paths; do not commit
those files.

## Environment variables

See `.env.example` for local placeholders. Configure a strong `SESSION_SECRET`
for deployment. Keep `.env` files and all real credentials out of Git.

## Useful commands

```powershell
npm test                 # Unit and component tests
npm run test:e2e         # Playwright public-page smoke test
npm run lint             # ESLint
npm run build            # Production standalone build
npm start                # Run the production standalone server
```

## Project structure

```text
src/app/api/              Next.js API route handlers
src/components/spa/       Candidate, HR, and admin user interfaces
src/lib/ai/               Resume extraction and matching
src/scripts/seed.ts       Synthetic local demo-data generator
prisma/schema.prisma      Database schema
tests/                    Unit, component, and browser tests
docs/                     API, architecture, database, and testing guides
```

## Data policy

The project uses synthetic demonstration data and controlled test fixtures.
No proprietary or personally identifiable third-party applicant dataset was
scraped or used during development. Uploaded resumes, `.env` files, and local
database files are excluded from version control.

## License

MIT. See [LICENSE](LICENSE).
