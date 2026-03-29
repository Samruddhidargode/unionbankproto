# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: In-memory (mock data) — no PostgreSQL required for this prototype
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Structure

```text
artifacts-monorepo/
├── artifacts/              # Deployable applications
│   ├── api-server/         # Express API server
│   └── sampark-setu/       # React frontend (main app at /)
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/                # Utility scripts
├── pnpm-workspace.yaml     # pnpm workspace
├── tsconfig.base.json      # Shared TS options
├── tsconfig.json           # Root TS project references
└── package.json            # Root package
```

## Application: Sampark Setu

A banking complaint management system prototype for hackathon demonstration.

### Features

1. **Omni-Channel Complaint Ingestion Simulator** — generate complaints from Email, WhatsApp, Twitter, Branch, App channels. Supports auto-streaming every 5 seconds.
2. **Agent Workspace** — full complaint detail view with 360° customer profile, AI draft responses, SLA countdown timers (color-coded), escalation workflows.
3. **Analytics Dashboard** — real-time trend charts (recharts), Pareto root cause analysis, word cloud of issues, knowledge graph (SVG force simulation), fishbone diagram.
4. **Regulatory Reporting** — one-click download of RBI-compliant CSV.
5. **Audit Trail** — every action logged with timestamp + mock SHA-256 hash.

### Mock Data

Pre-loaded with 10 sample complaints covering UPI, Credit Card, Net Banking, Loans, and Demat products with realistic Hinglish text, sentiment scores, severity levels, and SLA deadlines.

### Screens

- `/` — Ingestion Simulator + Live Queue
- `/workspace` — Agent Workspace (click complaint to view detail)
- `/analytics` — Analytics & Root Cause Dashboard

## API Routes (Express)

All routes are at `/api` prefix:

- `GET /api/healthz`
- `GET /api/complaints` — list all (polls every 5s)
- `POST /api/complaints` — create complaint (with mock AI classification)
- `GET /api/complaints/:id` — detail + customer history
- `POST /api/complaints/:id/respond` — accept/edit AI draft
- `POST /api/complaints/:id/escalate` — escalate to team
- `GET /api/analytics/trends` — time series data (polls every 3s)
- `GET /api/analytics/rootcause` — Pareto + fishbone data
- `GET /api/analytics/wordcloud` — word cloud data
- `GET /api/analytics/knowledge-graph` — graph nodes/links
- `GET /api/reports/regulatory` — CSV download
- `GET /api/audit-log` — action log

## Frontend Libraries

- **recharts** — line, bar, composed charts
- **zustand** — global state (selected complaint, audit log, active tab)
- **framer-motion** — animations
- **date-fns** — SLA countdown formatting
- **clsx** + **tailwind-merge** — className utilities
- **wouter** — routing
- **@tanstack/react-query** — data fetching with polling

## TypeScript & Composite Projects

- **Always typecheck from the root** — `pnpm run typecheck`
- Run codegen: `pnpm --filter @workspace/api-spec run codegen`
- Dev server: `pnpm --filter @workspace/api-server run dev`
