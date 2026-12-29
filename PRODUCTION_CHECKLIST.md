# QueryQuest Production Launch Checklist

Use this checklist before opening QueryQuest to **1,000+ simultaneous users**.

## 1. Environment Variables
Set all required variables from `.env.example`:
- `DATABASE_URL` — Managed pooled PostgreSQL (Neon / Supabase / RDS + PgBouncer)
- `AUTH_SECRET` — Strong 32-byte secret (`node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`) — app **fails fast** in production if missing
- `AUTH_URL` — Exact public URL (`https://your-domain.com`)
- `GOOGLE_CLIENT_ID` & `GOOGLE_CLIENT_SECRET` — With live redirect URI `https://your-domain.com/api/auth/callback/google`
- `ADMIN_EMAILS` — Your real admin email(s)
- `MYSQL_SANDBOX_*` + `MYSQL_SANDBOX_POOL_SIZE` — Dedicated isolated MySQL 8.0+ server
- `CRON_SECRET` — Secret bearer token for stale-schema cleanup
- `RESEND_API_KEY` + `EMAIL_FROM` — Enables real password-reset email delivery
- `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN` — Upgrades rate limiting from local memory to multi-instance Redis automatically

## 2. Database Hardening
- Switch PostgreSQL `pg_hba.conf` from `trust` to `scram-sha-256` with strong passwords.
- Rotate or delete seeded demo passwords (`AdminQuest123!`, `QueryQuest123!`).
- Ensure `qq_sandbox` MySQL user ONLY has grants on `qq\_sb\_%` schemas.
- Schedule a daily cron calling:
  ```bash
  curl -X POST https://your-domain.com/api/admin/mysql-cleanup \
    -H "Authorization: Bearer $CRON_SECRET"
  ```

## 3. Google OAuth Verification
- Add live **Homepage** (`https://your-domain.com`), **Privacy Policy** (`https://your-domain.com/privacy`), and **Terms** (`https://your-domain.com/terms`).
- Ensure Publishing Status is **In production**.

## 4. Build, Start & Monitor
```bash
npm run build
npm run start
```
- Point uptime monitoring (Better Stack / UptimeRobot / Pingdom) at `GET /api/health` (returns `200` when Postgres is healthy, `503` when degraded).
- Add Sentry for production error capture.

## 5. Quick Load Test (`k6`)
```js
import http from 'k6/http';
import { check } from 'k6';

export const options = { vus: 50, duration: '30s' };
export default function () {
  const res = http.get('https://your-domain.com/api/health');
  check(res, { 'status 200': (r) => r.status === 200 });
}
```
