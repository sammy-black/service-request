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

## Test accounts

| Role   | Name          | Email                           | Password           |
| ------ | ------------- | ------------------------------- | ------------------ |
| Admin  | Kayode Okafor | `kayode.ops@dispatchdesk.test`  | `Dispatch#Admin26` |
| Viewer | Samuel Bakare | `samuel.view@dispatchdesk.test` | `Dispatch#View26`  |

These credentials are synthetic assessment fixtures and must not be reused outside this project.

## Architecture

The application uses the Next.js App Router with strict TypeScript, Tailwind CSS 4, shadcn-style local UI primitives, React Hook Form with Zod validation, Vitest, React Testing Library, and Playwright. Seeded request and provider data are deterministic: 36 requests across all four statuses and 6 providers. They live in a `globalThis` in-memory store shared by route handlers. The store resets when the process restarts and requires a single server process. Current read APIs provide request search, status filtering, sorting, pagination, status counts, request details, and provider inventory. The production build uses Next.js webpack because Turbopack cannot start its helper process in the constrained build environment.

The dashboard shell will follow the Cointrivio admin reference: a collapsible sidebar, sticky top bar, centered content, and a user-controlled light/dark theme. Request and provider data will remain server data managed through TanStack Query; shared client state will be limited to live connection status.

Sessions use random opaque IDs in HttpOnly, SameSite=Lax cookies, with Secure enabled in production. `SESSION_TTL_SECONDS` controls the lifetime and defaults to 28800 seconds; valid values are from 60 to 2592000 seconds. Sign-in, sign-out, and cancellation POSTs require a same-origin `Origin` header. Pages and API routes check the session on the server, and the cancellation API independently enforces the admin role. Session records and test accounts are in memory, so sessions reset on restart and require one server process.

For production, credentials should be stored as salted password hashes and session records should use a shared durable store. Keep cookie protections, validate requests with a synchronizer token or strict Origin/Fetch Metadata checks as appropriate, and enforce roles in the backend on every protected operation.

## Assumptions and known gaps

- The implementation follows the seven phases in the project instructions, completing and checking one phase at a time.
- Request monitoring views, the event simulator, map, and end-to-end tests are still pending in later phases.
- The request dashboard does not yet clear a TanStack Query cache and redirect on API 401 responses; that behavior will be added with the query client.
- Current Vitest coverage checks query validation, request list filtering and pagination, status counts, details responses, and provider inventory.
- Test accounts, session security, CSRF handling, synchronization details, and production limitations will be documented with their implementation phases.

## AI tools

Codex is used to inspect the supplied reference dashboard and assessment, scaffold the application, and assist with implementation and verification. The submitted implementation should be reviewed and understood by its maintainer.
