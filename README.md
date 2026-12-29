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

## Features

- **Overview:** status counts, a status chart, and the 10 most recently created requests.
- **Requests:** debounced search, status filter, sorting, and server-side pagination, with filters kept in the URL.
- **Request details:** coordinates, provider, status, and timestamps.
- **Cancellation:** admins only, pending requests only, with confirmation. The request list refreshes after success.
- **Live Map:** provider positions, statuses, last update times, marker clustering, and map controls.
- **Extras:** CSV export of all matching requests, notifications, and a light and dark theme.

## Architecture

Next.js App Router, strict TypeScript, Tailwind CSS 4, shadcn/ui components configured with the shadcn CLI in `components.json`, React Hook Form with Zod, TanStack Query, TanStack Table, React Leaflet, Vitest, React Testing Library, and Playwright.

```
src/
  app/          pages and API route handlers
  features/     auth, requests, providers, realtime
  components/   shared UI, forms, layout
  server/       seed data, store, sessions, simulator
  lib/          API client, query keys, shared types
```

Request and provider data are managed by TanStack Query. Live connection state is shared through a React context provider, so Zustand is not needed.

Seed data is deterministic: 36 requests across all four statuses and 6 providers, using synthetic locations in an inland Lagos corridor. It lives in a `globalThis` in-memory store shared by the route handlers and the simulator. The store resets on restart and requires a single server process.

The production build uses webpack because Turbopack could not start its helper process in the build environment used.

## API

All endpoints are under `/api`.

| Method | Endpoint               | Purpose                                        |
| ------ | ---------------------- | ---------------------------------------------- |
| POST   | `/auth/login`          | Start a session                                |
| GET    | `/auth/me`             | Current user and role                          |
| POST   | `/auth/logout`         | End the session                                |
| GET    | `/requests`            | List with search, status, sort, and pagination |
| GET    | `/requests/:id`        | Request details                                |
| POST   | `/requests/:id/cancel` | Cancel a pending request (admin)               |
| GET    | `/providers`           | Provider status and latest coordinates         |
| GET    | `/events`              | Authenticated Server-Sent Events stream        |
| POST   | `/events/inject`       | Inject test events, only when `E2E=true`       |

## Real-time synchronization

- Updates are delivered over Server-Sent Events from a simulator. Set `SIMULATOR_ENABLED=false` to disable it.
- The simulator moves providers every four seconds and accepts a pending request every third tick when a provider is available.
- An event is applied only once per event ID, and only if its entity version is newer than the cached one.
- Status changes invalidate the request list queries.
- After reconnecting, requests and providers are refetched before queued events are applied.
- The UI shows Connected, Reconnecting, and Disconnected states.
- A provider is marked stale after 15 seconds without a location update. `PRV-205` reports less often to demonstrate this.
- The notification bell records up to 20 recent status changes and resets on reload.

## Security

- Sessions use random opaque IDs in HttpOnly, SameSite=Lax cookies, with Secure enabled in production.
- `SESSION_TTL_SECONDS` sets the lifetime: 28800 by default, from 60 to 2592000.
- On a 401 response, the client clears its cache and redirects to sign-in.
- Sign-in, sign-out, and cancellation require a same-origin `Origin` header.
- Pages and API routes check the session on the server, and the cancellation API enforces the admin role.

In production, store passwords as salted hashes and sessions in a shared durable store. Keep the cookie protections, protect state-changing requests with a synchronizer token or strict Origin and Fetch Metadata checks, and enforce roles in the backend on every protected operation.

## Testing

Vitest covers query validation, filtering and pagination, status counts, request details, provider data, cancellation outcomes, duplicate and older event rejection, event route access, navigation state, and list retry recovery.

Playwright covers admin sign-in, cancelling a pending request, the updated status, and sign-out. It also checks keyboard navigation and horizontal overflow at 360px.

## Assumptions and known limitations

- Sessions, data, and the event bus are in memory and limited to one server process. A scaled deployment needs a durable store and a shared event broker.
- Test accounts are seeded; there is no registration.
- Map tiles come from OpenStreetMap and need browser network access. Automated tests do not check tile loading or map rendering.
- A manual screen-reader review has not been performed.

## AI tools

Codex was used to scaffold the application and assist with implementation and verification. Claude was used for planning, UI mockups, README editing, and reorganising the source structure.
