# HTMX Starter

Minimal HTMX + Express + SQLite starter. Raw HTML/CSS/JS on the frontend, no templating.

## Install

```
npm install
cp .env.example .env
```

## Run

```
npm start
```

Open http://localhost:3000.

## Project requirements checklist

- [ ] 1. Frontend is raw HTML/CSS/JS — no templating engines, no frameworks.
- [ ] 2. Backend is Node.js with Express serving `public/` as static files.
- [ ] 3. SQLite connection via `better-sqlite3` with WAL mode enabled.
- [ ] 4. `schema.sql` defines the database schema.
- [ ] 5. HTMX library is loaded locally from `public/htmx.min.js`.
- [ ] 6. Visible focus styles for keyboard accessibility.
- [ ] 7. Environment configuration via `.env` (see `.env.example`).
