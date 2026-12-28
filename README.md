# Service Request Operations Dashboard

An operations dashboard for monitoring service requests, provider locations, and pending request cancellations.

## Getting started

Requirements: Node.js 22 or newer and npm.

```bash
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Commands

```bash
npm run lint
npm run format:check
npm run typecheck
npm test
npm run test:e2e
npm run build
```

## Architecture

The application uses the Next.js App Router with strict TypeScript, Tailwind CSS 4, Zod, Vitest, React Testing Library, and Playwright. Seeded request and provider data are deterministic: 36 requests across all four statuses and 6 providers. They live in a `globalThis` in-memory store shared by route handlers. The store resets when the process restarts and requires a single server process. Current read APIs provide request search, status filtering, sorting, pagination, status counts, request details, and provider inventory. The production build uses Next.js webpack because Turbopack cannot start its helper process in the constrained build environment.

The dashboard shell will follow the Cointrivio admin reference: a collapsible sidebar, sticky top bar, centered content, and a user-controlled light/dark theme. Request and provider data will remain server data managed through TanStack Query; shared client state will be limited to live connection status.

## Assumptions and known gaps

- The implementation follows the seven phases in the project instructions, completing and checking one phase at a time.
- Dashboard pages, sign-in/session protection, cancellation, the event simulator, map, and end-to-end tests are still pending in later phases.
- Read API routes are not session-protected yet; authentication and role checks are scheduled for Phase 3.
- Current Vitest coverage checks query validation, request list filtering and pagination, status counts, details responses, and provider inventory.
- Test accounts, session security, CSRF handling, synchronization details, and production limitations will be documented with their implementation phases.

## AI tools

Codex is used to inspect the supplied reference dashboard and assessment, scaffold the application, and assist with implementation and verification. The submitted implementation should be reviewed and understood by its maintainer.
