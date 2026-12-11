# Testing & Quality Assurance

## Automated tests

Run the unit and component suite with:

```powershell
npm test
```

The current suite contains 11 test files and 35 tests covering resume parsing,
text preprocessing, TF-IDF matching, multi-parameter evaluation, authentication,
request validation, date helpers, and UI components.

The Playwright public-page smoke test is defined in
`tests/e2e/public-app.spec.ts`. Run it with:

```powershell
npm run test:e2e
```

This checks public landing-page rendering and navigation. Authenticated
candidate, HR, and admin workflows are not yet covered end-to-end.

## Synthetic seed data

The seed script creates synthetic accounts, resumes, jobs, and applications.
Set a unique `DEMO_PASSWORD` with at least 12 characters in your local
environment before running the seed script. Never use a production password or
commit `.env` files.

```powershell
npm run db:push
npm run db:generate
bun run src/scripts/seed.ts
```

## Test-data policy

Unit tests use controlled fixtures. The project does not use scraped applicant
records or third-party personal data. Keep test databases isolated from local
development databases; database files and uploaded resumes are excluded from
version control.
