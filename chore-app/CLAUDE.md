# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A full-stack household chore scheduling app. Team members are assigned chores that can recur on a schedule; occurrences are displayed on a calendar and can be marked complete. The key complexity is recurrence: chores expand server-side from RRule strings, and edits carry a scope (`this`, `thisAndFuture`, `all`) that governs whether a single occurrence, a tail of the series, or the entire series is mutated.

## Tech Stack

- **Frontend**: React 18 + TypeScript, Vite, TailwindCSS, FullCalendar 6, TanStack React Query 5
- **Backend**: Express 4 + TypeScript, Node.js built-in `DatabaseSync` (SQLite), rrule library
- **Build**: npm workspaces — `client/` and `server/` are independent packages with a root orchestrator

## Key Directories

| Path | Purpose |
|------|---------|
| `client/src/components/` | React UI — CalendarView, ChoreModal, MemberPanel and sub-forms |
| `client/src/hooks/` | React Query wrappers — `useChores.ts`, `useMembers.ts` |
| `client/src/api.ts` | Thin fetch wrapper; all API calls go through here |
| `client/src/types.ts` | Shared TypeScript interfaces (`Member`, `Chore`, `CalendarEvent`, `EditScope`) |
| `server/src/routes/` | Express routers — `chores.ts` (complex), `members.ts` (simple CRUD) |
| `server/src/db.ts` | SQLite init, schema definition, WAL + FK pragma setup |

## Commands

```bash
# Development (runs both client :5173 and server :3001 concurrently)
npm run dev

# Build everything (client tsc+vite, then server tsc)
npm run build

# Production server (requires prior build)
npm run start

# Client only
npm run dev --prefix client

# Server only (tsx watch — live reload)
npm run dev --prefix server
```

No test runner is configured. To add one, vitest is the natural fit for the client.

## Data Flow

1. `App.tsx` renders `MemberPanel` (sidebar) + `CalendarView` (main)
2. `CalendarView` calls `GET /api/chores?start=&end=` whenever the visible date range changes; the server expands RRule occurrences and merges overrides before responding
3. Click on an event opens `ChoreModal`; save dispatches a mutation with a scope payload
4. `MemberPanel` does independent CRUD against `/api/members`

## API Contract

- All dates are `YYYY-MM-DD` ISO strings
- RRule values are partial RFC 5545 strings (e.g. `FREQ=WEEKLY;BYDAY=MO,WE`); `dtstart` and `until` are injected server-side from `start_date`/`end_date` columns
- PUT/DELETE `/api/chores/:id` require a `scope` field in the body (`chores.ts:166`, `chores.ts:219`)
- Completion state is stored as an override row, not on the base chore

## Production Deployment

`npm run build` outputs client assets to `client/dist/`. The server serves them statically and falls back to `index.html` for SPA routing. No separate static hosting needed.

## Additional Documentation

- [Architectural Patterns](.claude/docs/architectural_patterns.md) — recurrence/override model, React Query conventions, scope-based mutations, DB schema invariants
