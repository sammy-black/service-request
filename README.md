# Service Request Operations Dashboard

An operations dashboard for monitoring service requests, provider locations, and pending request cancellations.

## Getting started

Requirements: Node.js 22 or newer and npm.

```bash
npm ci
npx playwright install chromium
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Copy `.env.example` to `.env.local` to set the optional session lifetime or disable the simulator. Do not commit `.env.local`.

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

The application uses the Next.js App Router with strict TypeScript, Tailwind CSS 4, shadcn-style local UI primitives, React Hook Form with Zod validation, TanStack Query, TanStack Table v9, React Leaflet, Vitest, React Testing Library, and Playwright. Seeded request and provider data are deterministic: 36 requests across all four statuses and 6 providers. Synthetic pickup, destination, and provider locations use an inland Lagos service corridor to keep map points on land; simulated provider movement stays close to each seeded point. They live in a `globalThis` in-memory store shared by route handlers and the simulator. The store resets when the process restarts and requires a single server process. The Overview provides status counts and a 10-row latest requests preview sorted by creation time, with a link to the full Requests list. Requests provides debounced search, URL-based status filters, sorting, pagination, provider names, request detail pages, and CSV export of every request matching the current search and status filters. CSV cells are quoted and formula-like values are escaped. Admin cancellation is confirmed in a native accessible dialog, enforced again in the API, and refreshes the request list cache after success. API 401 responses clear the query cache and redirect to sign-in. The dashboard shell has a user-controlled light and dark theme and three primary routes: Overview, Requests, and Live Map. The production build uses Next.js webpack because Turbopack cannot start its helper process in the constrained build environment.

The dashboard shell follows the Cointrivio admin reference with a sidebar, sticky top bar, centered content, and a user-controlled light/dark theme. The Overview status chart uses the API's all-request status counts and is rendered as an accessible SVG without an additional chart dependency. Request and provider data are managed through TanStack Query; Zustand is not needed because the live connection state is local to the live page.

The dashboard header notification bell shares the authenticated Server-Sent Events stream. It records up to 20 recent request status and provider status changes, shows an unread count, and lets the user mark items read or open the related request or live map. Provider coordinate-only events do not create notifications. Notification read state is held in memory for the current page session and resets on reload.

The Live Map opens an authenticated Server-Sent Events stream. It shows a selected-provider summary, and selecting a provider in the list or on the map focuses that location. Recenter and zoom controls and a provider-status and cluster legend are overlaid on the map. Nearby provider markers cluster within 48 projected pixels at the current zoom; selecting a cluster zooms in, and its popup lists provider names and statuses. Its in-memory simulator updates provider coordinates every four seconds and advances a pending request to accepted every third tick when an available provider exists. PRV-205 only reports a location every fifth tick to demonstrate stale detection. Reconnection refreshes request and provider data before queued events are applied. Events are accepted only once by event ID and only when their entity version is newer than the cached version. Status changes invalidate request list queries. `SIMULATOR_ENABLED=false` disables the simulator, and the event injection route is only available when `E2E=true`. OpenStreetMap tiles require a network connection in the browser.

Sessions use random opaque IDs in HttpOnly, SameSite=Lax cookies, with Secure enabled in production. `SESSION_TTL_SECONDS` controls the lifetime and defaults to 28800 seconds; valid values are from 60 to 2592000 seconds. Sign-in, sign-out, and cancellation POSTs require a same-origin `Origin` header. Pages and API routes check the session on the server, and the cancellation API independently enforces the admin role. Session records and test accounts are in memory, so sessions reset on restart and require one server process.

For production, credentials should be stored as salted password hashes and session records should use a shared durable store. Keep cookie protections, validate requests with a synchronizer token or strict Origin/Fetch Metadata checks as appropriate, and enforce roles in the backend on every protected operation.

## Assumptions and known gaps

- Phases 1 through 7 are implemented. Phase 5 adds the simulator, authenticated event stream, guarded event application, and live provider map. Phase 6 includes semantic navigation state, visible keyboard focus, responsive layouts, and loading, empty, error, and retry states.
- Playwright covers admin sign-in, pending request cancellation, the updated status, and sign-out. It also checks keyboard navigation and horizontal overflow at a 360px viewport. Integration tests cover route-based active navigation and list retry recovery.
- Vitest covers query validation, request list filtering and pagination, status counts, details responses, provider inventory, cancellation outcomes, duplicate and older event rejection, and event route access/injection.
- A fresh local clone passed `npm ci`, lint, formatting, typecheck, all Vitest tests, Playwright, and the production build.
- The simulator and event bus are process-local and intended for this single-process assessment. A horizontally scaled deployment needs a shared event broker and durable provider/request store.
- The map uses external OpenStreetMap tiles, so map rendering needs browser network access. Automated tests do not assert tile availability or visual map rendering.
- A manual screen-reader review has not been performed.

## AI tools

Codex is used to inspect the supplied reference dashboard and assessment, scaffold the application, and assist with implementation and verification. The submitted implementation should be reviewed and understood by its maintainer.
