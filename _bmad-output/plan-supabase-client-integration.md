---
title: 'Supabase client integration'
type: feature
ticket: ''
created: '2026-12-14'
status: built
baseline_revision: NO_VCS
route: oneshot
route_source: auto
risk: low
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
context:
  - package.json
  - next.config.ts
  - src/app/page.tsx
  - src/app/layout.tsx
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** The Next.js App Router starter has no Supabase client configuration, so the supplied project cannot yet be used from application code.

**Approach:** Add the official Supabase SSR packages and request-scoped server/browser client helpers, wire cookie refresh through the Next.js 16 Proxy, and configure the supplied project URL with an environment variable for its publishable key. Do not add a particular data model, authentication UI, or service-role key.

**Success signal:** The app has separate browser and server Supabase factories that load the project's URL and publishable key from local environment variables, with refreshed auth cookies handled by the Proxy.

</frozen-after-approval>

## Code Map

- `package.json` and `package-lock.json` — npm manifest and lockfile; add the official `@supabase/ssr` and `@supabase/supabase-js` packages.
- `src/app/` — App Router location; the starter page and layout have no database/auth behavior and need no UI changes for a reusable client integration.
- `src/lib/supabase/client.ts` and `server.ts` — new browser and request-scoped server client factories; the server helper will use the async `cookies()` API.
- `src/lib/supabase/proxy.ts` and `src/proxy.ts` — new session-refresh helper and Next.js 16 Proxy entry point, colocated with `src/app`.
- `.env.local` and `.env.example` — local project values and a shareable variable template; `.gitignore` already ignores `.env*`, so it must explicitly allow `.env.example`.
- `.gitignore` — keep local environment values ignored while allowing the example template to be shared.
- `next.config.ts` — Cache Components are enabled; this integration will not cache user-specific Supabase data or add such reads to the current page.

## Implementation Notes

Oneshot is appropriate: the integration is conventional wiring with fewer than 100 lines of application code. The publishable key was not present during the initial implementation, so the Proxy returns the request unchanged until both variables exist and client factories report a clear configuration error. The user subsequently supplied the publishable key; it is now populated only in ignored `.env.local`. Never use a Supabase service-role/secret key in browser code.

Installed `@supabase/ssr` and `@supabase/supabase-js`. Added separate browser/server factories, a session-refresh helper and Next.js 16 `src/proxy.ts`; added the supplied project URL and subsequently supplied publishable key to ignored `.env.local`, plus a shareable `.env.example`. The existing starter page remains unchanged because no data or auth UI flow was requested. `npx tsc --noEmit` passed. `npm run lint` passed with elevated file-read access after the sandbox could not traverse the generated BMAD render directory.

Quick code review found no issues. No live table query was attempted because the project has no schema or requested data flow yet.

## Verification

**Commands:**
- `npx tsc --noEmit` — expected: no TypeScript errors.
- `npm run lint` — expected: no ESLint errors.
