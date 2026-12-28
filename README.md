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

The application uses the Next.js App Router with strict TypeScript, Tailwind CSS 4, Vitest, React Testing Library, and Playwright. The current app is a minimal scaffold. Dashboard pages, route handlers, seeded data, authentication, and event synchronization will be added in later phases.

The dashboard shell will follow the Cointrivio admin reference: a collapsible sidebar, sticky top bar, centered content, and a user-controlled light/dark theme. Request and provider data will remain server data managed through TanStack Query; shared client state will be limited to live connection status.

## Assumptions and known gaps

- The implementation follows the seven phases in the project instructions, completing and checking one phase at a time.
- The initial scaffold does not include dashboard features or end-to-end tests yet.
- The in-memory API store and its single-process limitation will be documented when that store is implemented.
- Test accounts, session security, CSRF handling, synchronization details, and production limitations will be documented with their implementation phases.

## AI tools

Codex is used to inspect the supplied reference dashboard and assessment, scaffold the application, and assist with implementation and verification. The submitted implementation should be reviewed and understood by its maintainer.
