# QueryQuest — Interactive SQL Learning & Dual-Engine Practice Platform

QueryQuest is a full-stack SQL learning, practice, interview preparation, and forensic detective platform powered by **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Prisma + PostgreSQL**, **Auth.js**, **PGlite (PostgreSQL WebAssembly)**, and an isolated **MySQL 8.0+ sandbox**.

## Key Features

- **Dual SQL Engines (PostgreSQL + MySQL 8.0+)**:
  - **PostgreSQL** runs isolated in-browser via `@electric-sql/pglite` (WASM) and in isolated Node.js WASM sandboxes for server-side hidden test grading.
  - **MySQL 8.0+** runs against a genuine isolated MySQL 8.0 sandbox server (`MYSQL_SANDBOX_*`) with per-session scoped schemas (`qq_sb_*`), strict query timeouts, and safety checks.
- **9 Structured Modules / 72 Interactive Lessons**: Covers SQL Fundamentals through Query Optimization plus a dedicated **PostgreSQL vs MySQL** dialect comparison module.
- **188 Original Challenges Across 6 Formats**: `WRITE_SQL`, `BUSINESS_CASE`, `COMPLETE_QUERY`, `DEBUG_SQL`, `PREDICT_OUTPUT`, and `MULTIPLE_CHOICE`, evaluated via actual result-set comparison against visible and hidden test datasets.
- **Visual SQL Execution Animator**: Live query pipeline tracer illustrating `FROM -> JOIN -> WHERE -> GROUP BY -> HAVING -> WINDOW -> SELECT -> ORDER BY` on real dataset rows.
- **SQL Detective (Mystery Mode)**: 6 original forensic investigations with suspect dossiers, auto-unlocking clues, investigative journals, rank progression, and final verdict checking.
- **Real-World SQL Lab**: 6 domain analytics projects (E-Commerce, Banking, Food Delivery, HR, Social Media, OTT Streaming) with graded multi-ticket labs and final assessments.
- **Interview Prep, Topic Tests & Timed Assessments**: Company-style questions, post-solve query comparisons (e.g., `JOIN vs Subquery`, `RANK vs DENSE_RANK`), SQL Mistake Tracker, and timed interview rounds.
- **Gamification & Admin Console**: XP ledger, 8 levels, timezone-aware streaks, 10 configurable achievements, 16-week heatmap, and a server-authorized Admin Panel (`/admin`).

## Quick Start

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Start PostgreSQL & MySQL 8.0 (Docker Compose)**:
   ```bash
   docker compose up -d
   ```
   Copy `.env.example` to `.env` and configure `DATABASE_URL`, `MYSQL_SANDBOX_*`, and `AUTH_SECRET`.

3. **Push Prisma schema and seed content**:
   ```bash
   npm run db:push
   npm run db:seed
   ```

4. **Run development server or production build**:
   ```bash
   npm run dev
   ```

## Demo Accounts (Seeded)

- **Learner**: `alex@queryquest.dev` / `QueryQuest123!`
- **Admin**: `admin@queryquest.dev` / `AdminQuest123!`
