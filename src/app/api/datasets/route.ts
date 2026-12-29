import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { ALL_DATASETS } from "@/data/datasets";

export async function GET() {
  try {
    const dbDatasets = await db.dataset
      .findMany({
        where: { isPublic: true },
        include: { tables: true },
        orderBy: { name: "asc" },
      })
      .catch(() => []);

    if (dbDatasets.length > 0) {
      return NextResponse.json({ datasets: dbDatasets });
    }

    return NextResponse.json({
      datasets: ALL_DATASETS.map((d) => ({
        id: d.slug,
        slug: d.slug,
        name: d.name,
        category: d.category,
        description: d.description,
        pgSchemaSql: d.pgSchemaSql,
        pgSeedSql: d.pgSeedSql,
        mysqlSchemaSql: d.mysqlSchemaSql,
        mysqlSeedSql: d.mysqlSeedSql,
        tables: d.tables,
      })),
    });
  } catch (err) {
    console.error("Datasets error:", err);
    return NextResponse.json({ datasets: ALL_DATASETS });
  }
}
