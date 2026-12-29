import { NextResponse } from "next/server";
import { checkMysqlSandboxHealth } from "@/lib/sql-engine/mysql-server";

export async function GET() {
  const health = await checkMysqlSandboxHealth();
  return NextResponse.json(health);
}
