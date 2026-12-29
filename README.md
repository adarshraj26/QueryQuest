<div align="center">

# QueryQuest

**Interactive Dual-Engine SQL Learning & Gamified Practice Platform**

Master **PostgreSQL** and **MySQL 8.0** by writing real queries, watching execution unfold step by step, cracking detective mysteries, and solving interview-grade analytical problems.

[![Next.js](https://img.shields.io/badge/Next.js-16.5-000000?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Prisma](https://img.shields.io/badge/Prisma-6.19-2D3748?style=for-the-badge&logo=prisma)](https://www.prisma.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-PGlite-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://pglite.dev/)
[![MySQL](https://img.shields.io/badge/MySQL-8.0+-4479A1?style=for-the-badge&logo=mysql&logoColor=white)](https://www.mysql.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

</div>

---

## Highlights

QueryQuest combines a modern coding IDE, visual query execution, and lightweight RPG progression into one cohesive workspace:

- **Dual-Engine SQL Execution:** Real in-browser **PostgreSQL** via WebAssembly (`PGlite`) plus isolated **MySQL 8.0+** sandbox execution — never simulated on SQLite.
- **9 Structured Modules / 72 Lessons (`/learn`):** From `SELECT` basics to Window Functions, Transactions, Query Optimization, and side-by-side **PostgreSQL vs MySQL** dialect comparisons.
- **Step-by-Step Animated Builders (72/72 Covered):** Every lesson defaults to an interactive progressive builder starting from an empty blueprint — featuring Quiz Mode (`Hide SQL`), live line-diff highlighting, click-to-inspect rows, Auto-Play, and a one-click toggle to the **`DATABASE → RESULT → APP` Flow Diagram** (plus a bespoke 6-step builder for `7.1 CREATE TABLE`!).
- **Top SQL 100 Study Plan (`/top-100`):** 100 curated coding challenges segregated by SQL command (`SELECT`, `WHERE`, `ORDER BY`, `JOIN`, `GROUP BY`, `EXISTS`, `WITH CTE`, `OVER ()`, `DATE / STR`, `CASE LAB`) with circular progress ring, difficulty breakdown, and instant Editorial Solution modals (PostgreSQL ↔ MySQL).
- **188 Verified Challenges (`/challenges`):** 6 question formats — *Write SQL*, *Predict Output*, *Debug SQL*, *Multiple Choice*, *Complete the Query*, and *Business Cases* — validated by actual result-set comparison against visible & hidden test datasets.
- **14 Interactive SQL Labs & AI Suite (`/labs`):**
  - *Visual Labs:* **JOIN Playground**, **NULL Universe**, **GROUP BY Visualizer**, **Window Function Studio**, **CTE Flow Builder**, **Index Visualizer**, **Transaction Timeline**, **Normalization Lab (0NF→3NF)**, **Constraint Playground**, and **SQL Memory Map**.
  - *Generators & Paths:* **AI Data Generator** (8 domain templates, edge-case toggles, CSV/JSON/PG/MySQL export), **Scenario → Database Architect** (prompt-to-schema synthesizer), **Personal SQL Curriculum** (auto-reordered by mastery), and **30-Day SQL Mission**.
- **Query Animator (`/animator`):** Logical execution stage visualizer (`FROM → JOIN → WHERE → GROUP BY → HAVING → SELECT → ORDER BY`) + animated bottom-up **`EXPLAIN` Query Plan Tree**.
- **SQL Detective Mode (`/mystery`):** 6 original investigative mystery cases with evidence boards, clues, progressive hints, and verdict submission.
- **Real-World Projects (`/projects`):** 6 realistic relational datasets (*E-Commerce*, *Banking*, *Food Delivery*, *HR*, *Social Media*, *OTT Streaming*) with guided analytical tasks.
- **Interview Prep (`/interview` & `/speedrun`):** 17 company-style SQL rounds, timed mock simulator, query comparator (`/compare`), bug bounties (`/bounties`), and 3-minute speedrun blitz.
- **QueryQuest Studio (`/studio`):** Connected workspace uniting SQL Autopsy, Optimization Arena, Career Journey, Simulators, and Query DNA.
- **Gamification & UX:** XP, 8 levels, streaks, achievements, spaced repetition review queue, **8 Dark & Light Themes** with View Transitions circular reveal, **Spotlight Walkthrough Tours** (`Tour` button in header), **Global Search (`Ctrl+K`)**, and interactive **ER Diagram** canvas.
- **Admin Console (`/admin`):** Server-authorized RBAC panel to create/manage modules, lessons, challenges, datasets, achievements, user-reported questions, and a live **Visual Story Builder**.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | Next.js 16 (App Router, Turbopack), React 19, TypeScript |
| **Styling & Motion** | Tailwind CSS v4, Radix UI primitives, Lucide React, Framer Motion, GSAP, `canvas-confetti` |
| **SQL IDE & Viz** | Monaco Editor (`@monaco-editor/react`), Recharts, custom SVG Flow & ER Diagram canvases |
| **PostgreSQL Sandbox** | `@electric-sql/pglite` (isolated browser WebAssembly PostgreSQL) |
| **MySQL Sandbox** | `mysql2` connecting to an isolated MySQL 8.0+ server with disposable `qq_sb_*` schemas |
| **Backend & ORM** | Next.js Route Handlers, Prisma ORM, PostgreSQL (application data), Zod validation |
| **Authentication** | Auth.js (`next-auth` v5 beta) with Prisma Adapter, JWT sessions, Email/Password (`bcryptjs`), and optional Google OAuth |
| **Testing** | Vitest |

---

## Routes Overview

| Route | Purpose |
| :--- | :--- |
| `/` | Public landing page with live SQL previews & scroll-linked animations |
| `/dashboard` | Personalized KPIs, XP level, streaks, daily challenge & recommended drills |
| `/learn` | 9-module curriculum with Step Builder & Flow Diagram modes |
| `/playground` | Dual-engine PostgreSQL / MySQL IDE, Schema Explorer, ER Diagram, CSV Import & Charts |
| `/top-100` | Command-segregated Top SQL 100 Study Plan with Editorial Solution modals |
| `/challenges` | Full 188-challenge library with 6 question formats & hidden test validation |
| `/labs` | 14 interactive visual SQL labs, synthetic data/schema generators & 30-day mission |
| `/animator` | Live execution pipeline visualizer & animated `EXPLAIN` plan tree |
| `/mystery` | 6 SQL Detective investigations with evidence board |
| `/projects` | 6 real-world multi-table analytics projects |
| `/interview` | Company-style SQL interview bank & timed mock simulator |
| `/studio` | Unified QueryQuest Studio (Autopsy, Optimization Arena, Query DNA, Simulators) |
| `/speedrun`, `/bounties`, `/compare` | Speedrun blitz, bug bounties & alternative-solution comparator |
| `/admin` | Protected admin console & Visual Story Builder |
| `/privacy`, `/terms` | Legal pages ready for Google OAuth verification |
| `/api/health` | Readiness health endpoint (PostgreSQL latency, MySQL sandbox status, uptime) |

---

## Project Structure

```text
├── prisma/
│   ├── schema.prisma          # Application database models & indexes
│   └── seed.ts                # Seeds 9 datasets, 9 modules, 72 lessons, 188 challenges, 6 mysteries, 6 projects, 10 achievements
├── scripts/
│   ├── copy-pglite.mjs        # Copies PGlite WASM assets to public/pglite (runs on postinstall)
│   └── init-local-dbs.ts      # Local database helper
├── src/
│   ├── app/                   # Next.js App Router pages & REST API route handlers
│   ├── components/
│   │   ├── admin/             # Admin Console & Visual Story Builder
│   │   ├── auth/              # Split-stage animated auth shell & Google OAuth button
│   │   ├── challenges/        # Challenge catalog, solver, Top SQL 100
│   │   ├── labs/              # 14 interactive visual labs, AI generators & Studio panels
│   │   ├── landing/           # Animated landing page showcase sections
│   │   ├── layout/            # AppShell, sidebar, Global Search, Learning Loop bar
│   │   ├── learn/             # Lesson workspace & roadmap
│   │   ├── onboarding/        # Spotlight GuidedTour engine
│   │   ├── sql/               # Monaco IDE, Schema Explorer, ER Diagram, Animator, EXPLAIN Viz
│   │   ├── theme/             # 8 dark/light themes + circular wave transition switcher
│   │   ├── vfx/               # GPU-friendly scroll effects & game-feel UI helpers
│   │   └── visual-studio/     # SqlFlowStudio, StepByStepBuilderStudio, CreateTableFlowStudio
│   ├── data/                  # Curriculum, challenges, datasets, mysteries, projects, visual stories
│   └── lib/
│       ├── auth.ts            # Auth.js configuration & fail-fast production secret guard
│       ├── cached-content.ts  # unstable_cache wrappers for public catalog queries
│       ├── email.ts           # Resend REST email helper for password resets
│       ├── rate-limit.ts      # Bounded in-memory + Upstash Redis REST distributed rate limiter
│       └── sql-engine/        # PostgreSQL/MySQL providers, validator, safety, autopsy, scenario generator
├── docker-compose.yml         # Optional local PostgreSQL + isolated MySQL 8.0 services
├── PRODUCTION_CHECKLIST.md    # Launch, hardening & load-testing checklist
└── .env.example               # Environment variable template
```

---

## Getting Started (Local Setup)

### 1. Prerequisites
- **Node.js 20+** and **npm**
- **PostgreSQL 15+** (for application data)
- **MySQL 8.0+** *(optional — required only for live MySQL sandbox execution; PostgreSQL works directly in-browser via PGlite)*

### 2. Install Dependencies
```bash
git clone https://github.com/adarshraj26/QueryQuest.git
cd QueryQuest
npm install
```
*(The `postinstall` script automatically copies PGlite WASM files into `public/pglite`.)*

### 3. Configure Environment Variables
Copy `.env.example` to `.env` and fill in your local values:

```bash
cp .env.example .env
```

Key variables (see [`.env.example`](.env.example) for the complete list):

```env
DATABASE_URL="postgresql://postgres:postgres@127.0.0.1:5433/queryquest?schema=public"
MYSQL_SANDBOX_HOST="127.0.0.1"
MYSQL_SANDBOX_PORT="3306"
MYSQL_SANDBOX_USER="qq_sandbox"
MYSQL_SANDBOX_PASSWORD="qq_sandbox_password"
MYSQL_SANDBOX_POOL_SIZE="25"

AUTH_SECRET="your-random-32-byte-secret"
AUTH_URL="http://localhost:3000"
ADMIN_EMAILS="admin@queryquest.dev"
```

Generate a strong `AUTH_SECRET`:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

### 4. Push Schema & Seed the Database
```bash
npm run db:push
npm run db:seed
```

### 5. Run the App

- **Development mode** *(hot reload while coding)*:
  ```bash
  npm run dev
  ```
- **Production mode** *(pre-compiled — recommended for instant navigation)*:
  ```bash
  npm run build
  npm run start
  ```

Open **`http://localhost:3000`**.

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Next.js dev server (Turbopack) |
| `npm run build` | Run `prisma generate && next build` |
| `npm run start` | Start production Next.js server |
| `npm run lint` | Run ESLint across the codebase |
| `npm run test` | Run Vitest unit tests (`tests/sql-engine.test.ts`) |
| `npm run db:generate` | Regenerate Prisma Client |
| `npm run db:push` | Sync Prisma schema to PostgreSQL |
| `npm run db:seed` | Seed all datasets, modules, lessons, challenges, mysteries & projects |

---

## Production Readiness & Security

QueryQuest includes built-in hardening for public deployments:
- **Rate Limiting:** Sliding/fixed-window rate limiting (`429` + `Retry-After`) on auth, challenge submissions, and MySQL execution — automatically upgrades to **Upstash Redis** when `UPSTASH_REDIS_REST_URL` & `UPSTASH_REDIS_REST_TOKEN` are configured.
- **Caching:** Shared `unstable_cache` (5-minute TTL) for public catalog routes (`/learn`, `/challenges`, `/top-100`) while keeping user progress live and isolated per session.
- **Security Headers:** `Strict-Transport-Security`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, and `Permissions-Policy` configured in `next.config.ts`.
- **Fail-Fast Auth:** Production builds refuse to start if `AUTH_SECRET` is missing or too short.
- **Sandbox Cleanup & Health:** `POST /api/admin/mysql-cleanup` prunes inactive `qq_sb_*` schemas (guarded by `ADMIN` role or `CRON_SECRET`), and `GET /api/health` exposes live DB readiness.

See **[`PRODUCTION_CHECKLIST.md`](PRODUCTION_CHECKLIST.md)** for full scaling, database hardening (`scram-sha-256`, PgBouncer), email (Resend), Google OAuth verification, and `k6` load-testing guidance.

---

## License

This project is open for learning and personal use. All datasets, mysteries, visual flows, and challenge statements are original content created for QueryQuest.
