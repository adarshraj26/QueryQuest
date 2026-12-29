import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { checkMysqlSandboxHealth } from "@/lib/sql-engine/mysql-server";

export const dynamic = "force-dynamic";

export async function GET() {
  const start = Date.now();
  let postgresOk = false;
  let postgresLatencyMs = 0;

  try {
    const pgStart = Date.now();
    await db.$queryRaw`SELECT 1`;
    postgresLatencyMs = Date.now() - pgStart;
    postgresOk = true;
  } catch {
    postgresOk = false;
  }

  const mysql = await checkMysqlSandboxHealth();

  const payload = {
    status: postgresOk ? "ok" : "degraded",
    uptimeSeconds: Math.round(process.uptime()),
    totalCheckMs: Date.now() - start,
    services: {
      postgres: {
        ok: postgresOk,
        latencyMs: postgresLatencyMs,
      },
      mysqlSandbox: {
        ok: mysql.available,
        version: mysql.version ?? null,
      },
    },
    timestamp: new Date().toISOString(),
  };

  return NextResponse.json(payload, { status: postgresOk ? 200 : 503 });
}
