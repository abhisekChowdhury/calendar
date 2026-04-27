# Chore App

A full-stack household chore scheduling app. Team members are assigned chores that can recur on a schedule; occurrences are displayed on a calendar and can be marked complete.

## Tech Stack

- **Frontend**: React 18 + TypeScript, Vite, TailwindCSS, FullCalendar 6, TanStack React Query 5
- **Backend**: Express 4 + TypeScript, Node.js built-in SQLite (`DatabaseSync`), rrule
- **Build**: npm workspaces — `client/` and `server/` are independent packages

## Getting Started

```bash
npm install
npm run dev
```

The client runs on `http://localhost:5173` and the API server on `http://localhost:3001`.

## Commands

```bash
# Development (client + server concurrently)
npm run dev

# Build for production
npm run build

# Start production server (requires prior build)
npm run start
```

## Project Structure

```
chore-app/
├── client/          # React frontend (Vite, port 5173)
│   └── src/
│       ├── components/  # CalendarView, ChoreModal, MemberPanel
│       ├── hooks/       # React Query hooks (useChores, useMembers)
│       ├── api.ts       # Fetch wrapper for all API calls
│       └── types.ts     # Shared TypeScript interfaces
└── server/          # Express backend (port 3001)
    └── src/
        ├── routes/      # chores.ts, members.ts
        └── db.ts        # SQLite schema + initialization
```

## Features

- **Calendar view** — day, week, and month views via FullCalendar
- **Recurring chores** — powered by RRule (RFC 5545); supports daily, weekly, monthly patterns
- **Scoped edits** — edit a single occurrence, all future occurrences, or the entire series
- **Team members** — assign chores to members with color-coded calendar events
- **Completion tracking** — mark individual occurrences complete without affecting the series

## How It Works

Recurring chores are stored once in the database with an RRule string. Occurrences are never persisted — the server expands them on every request and merges any per-occurrence overrides (edits, deletions, completions) before returning calendar events to the client.

Edits carry a `scope` field:
- `this` — creates an override for the single clicked occurrence
- `thisAndFuture` — truncates the existing series and creates a new one from that date
- `all` — updates the base chore record directly

## Deployment

`npm run build` produces `client/dist/` and `server/dist/`. The server serves the client assets statically, so only one process needs to run in production — no separate static hosting required.

The SQLite database file (`chores.db`) is created automatically on first run at the project root.
