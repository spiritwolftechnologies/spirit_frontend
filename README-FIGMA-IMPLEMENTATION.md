# Spiritwolf — Next.js implementation

## Routes

- `/` — product landing page
- `/login`, `/signup`, `/forgot`, `/reset`, `/verify` — authentication flows
- `/onboarding` — four-step business onboarding
- `/analysis` — decision studio and API-powered analysis
- `/context` — business context editor
- `/history` — searchable analysis history with readable structured report details
- `/competitors` — competitor register
- `/opportunities` — opportunities and risks register
- `/about` — company information

## Run locally

```bash
npm ci
cp .env.example .env.local
npm run dev
```

Set `NEXT_PUBLIC_API_BASE_URL` in `.env.local` if the API is hosted elsewhere. Never commit `.env.local` or secrets.

## Data and persistence

Authentication, onboarding, analysis generation and analysis history use the configured backend API. The current project does not define backend endpoints for competitor or opportunity records, so those registers are stored in the current browser's local storage. They do not automatically synchronize across devices or users. The register screens now provide JSON export/import to support manual transfer and backup.

## Verification

All TypeScript/TSX files passed a TypeScript transpilation syntax check in the editing environment. A full `npm ci` did not complete because the package registry request timed out, so `npm run build` and a production build remain unverified. Run `npm ci && npm run build` in an environment with registry access before deployment.

## Design fidelity

The implementation retains the existing visual system. A pixel-accurate comparison against the source Figma frames has not been performed in this environment; compare the running app with the source frames before describing it as an exact Figma match.
