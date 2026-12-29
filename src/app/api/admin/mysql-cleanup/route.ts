import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { pruneStaleMysqlSchemas } from "@/lib/sql-engine/mysql-server";

export const dynamic = "force-dynamic";

/**
 * Drops orphaned `qq_sb_*` MySQL sandbox schemas to prevent unbounded schema
 * growth under high traffic. Protected by ADMIN session OR optional CRON_SECRET.
 */
export async function POST(req: Request) {
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = req.headers.get("authorization");
  const isValidCron =
    Boolean(cronSecret) && authHeader === `Bearer ${cronSecret}`;

  if (!isValidCron) {
    const session = await auth();
    if (!session?.user?.id || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
  }

  try {
    const result = await pruneStaleMysqlSchemas();
    return NextResponse.json({
      ok: true,
      ...result,
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Cleanup failed",
      },
      { status: 500 }
    );
  }
}
