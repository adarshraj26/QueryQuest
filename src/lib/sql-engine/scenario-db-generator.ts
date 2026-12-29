export interface GeneratedColumn {
  name: string;
  pgType: string;
  mysqlType: string;
  isPk?: boolean;
  fk?: { table: string; column: string };
  nullable?: boolean;
  kind:
    | "id"
    | "fk"
    | "name"
    | "email"
    | "company"
    | "city"
    | "category"
    | "status"
    | "amount"
    | "rating"
    | "quantity"
    | "date"
    | "text"
    | "bool";
}

export interface GeneratedTable {
  name: string;
  estimatedRows: number;
  columns: GeneratedColumn[];
  sampleRows: Array<Record<string, string | number | boolean | null>>;
}

export interface GeneratedDatabase {
  scenarioTitle: string;
  summary: string;
  tables: GeneratedTable[];
  pgDdl: string;
  mysqlDdl: string;
  pgSeedSql: string;
  mysqlSeedSql: string;
}

export interface DataGenOptions {
  rowCount: number; // preview/INSERT count per table (5..500)
  includeNulls: boolean;
  includeDuplicates: boolean;
  includeOutliers: boolean;
  includeSpecialChars: boolean;
  includeOldDates: boolean;
}

const FIRST_NAMES = [
  "Aria", "Liam", "Maya", "Noah", "Elena", "Samir", "Chloe", "Mateo",
  "Priya", "Ethan", "Zoe", "Lucas", "Aanya", "Devon", "Sora", "Owen",
];
const LAST_NAMES = [
  "Chen", "Brooks", "Patel", "Kim", "Rossi", "Rao", "Nair", "Gomez",
  "Singh", "Carter", "Lin", "Hughes", "Mehta", "Park", "Silva", "Reed",
];
const CITIES = ["San Francisco", "Austin", "New York", "London", "Bengaluru", "Toronto", "Berlin", "Singapore"];
const CATEGORIES = ["Electronics", "Home & Kitchen", "Apparel", "Wellness", "Books", "Grocery"];
const STATUSES = ["completed", "pending", "processing", "cancelled", "refunded"];
const DISH_WORDS = ["Masala", "Truffle", "Crispy", "Smoked", "Classic", "Spicy", "Herb", "Roasted"];
const DISH_NOUNS = ["Bowl", "Burger", "Pizza", "Taco", "Ramen", "Salad", "Wrap", "Pasta"];

function seededRand(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function sqlVal(v: string | number | boolean | null, dialect: "pg" | "mysql"): string {
  if (v === null || v === undefined) return "NULL";
  if (typeof v === "boolean") return dialect === "pg" ? (v ? "TRUE" : "FALSE") : v ? "1" : "0";
  if (typeof v === "number") return String(v);
  return `'${String(v).replace(/'/g, "''")}'`;
}

export function buildDdl(tables: GeneratedTable[], dialect: "pg" | "mysql"): string {
  return tables
    .map((t) => {
      const colLines = t.columns.map((c) => {
        const typ = dialect === "pg" ? c.pgType : c.mysqlType;
        const pk = c.isPk ? " PRIMARY KEY" : "";
        const nul = !c.isPk && c.nullable ? "" : c.isPk ? "" : " NOT NULL";
        return `  ${c.name} ${typ}${pk}${nul}`;
      });
      const fkLines = t.columns
        .filter((c) => c.fk)
        .map(
          (c) =>
            `  FOREIGN KEY (${c.name}) REFERENCES ${c.fk!.table}(${c.fk!.column})`
        );
      return `CREATE TABLE ${t.name} (\n${[...colLines, ...fkLines].join(",\n")}\n);`;
    })
    .join("\n\n");
}

export function buildInsertSql(tables: GeneratedTable[], dialect: "pg" | "mysql"): string {
  return tables
    .map((t) => {
      if (t.sampleRows.length === 0) return `-- No rows generated for ${t.name}`;
      const cols = t.columns.map((c) => c.name).join(", ");
      const values = t.sampleRows
        .map((r) => `(${t.columns.map((c) => sqlVal(r[c.name] ?? null, dialect)).join(", ")})`)
        .join(",\n");
      return `-- ${t.name} (preview: ${t.sampleRows.length} rows | target scale: ${t.estimatedRows.toLocaleString()})\nINSERT INTO ${t.name} (${cols}) VALUES\n${values};`;
    })
    .join("\n\n");
}

export function rowsToCsv(table: GeneratedTable): string {
  const header = table.columns.map((c) => c.name).join(",");
  const body = table.sampleRows.map((row) =>
    table.columns
      .map((c) => {
        const val = row[c.name];
        if (val === null || val === undefined) return "";
        const str = String(val);
        return str.includes(",") || str.includes('"')
          ? `"${str.replace(/"/g, '""')}"`
          : str;
      })
      .join(",")
  );
  return [header, ...body].join("\n");
}

function populateTableRows(
  tables: Array<Omit<GeneratedTable, "sampleRows">>,
  opts: DataGenOptions,
  seed = 42
): GeneratedTable[] {
  const rand = seededRand(seed);
  const pick = <T,>(arr: T[]): T => arr[Math.floor(rand() * arr.length)];
  const countMap = new Map<string, number>();

  return tables.map((tbl, tIdx) => {
    const n = Math.max(4, Math.min(opts.rowCount, tbl.estimatedRows < opts.rowCount ? tbl.estimatedRows : opts.rowCount));
    countMap.set(tbl.name, n);
    const rows: Array<Record<string, string | number | boolean | null>> = [];

    for (let i = 1; i <= n; i++) {
      const row: Record<string, string | number | boolean | null> = {};
      for (const col of tbl.columns) {
        if (col.kind === "id") {
          row[col.name] = i;
          continue;
        }
        // Optional NULL edge case
        if (col.nullable && opts.includeNulls && rand() < 0.22) {
          row[col.name] = null;
          continue;
        }
        switch (col.kind) {
          case "fk": {
            const parentMax = countMap.get(col.fk?.table ?? "") ?? n;
            row[col.name] = 1 + Math.floor(rand() * Math.max(1, parentMax));
            break;
          }
          case "name": {
            const base = `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`;
            row[col.name] =
              opts.includeSpecialChars && i % 5 === 0
                ? `${base.split(" ")[0]} O'Brien-Café`
                : opts.includeDuplicates && i % 4 === 0 && rows.length > 0
                  ? String(rows[rows.length - 1][col.name])
                  : base;
            break;
          }
          case "email": {
            const fn = pick(FIRST_NAMES).toLowerCase();
            const ln = pick(LAST_NAMES).toLowerCase();
            row[col.name] =
              opts.includeDuplicates && i === 3 && rows.length >= 2
                ? String(rows[0][col.name])
                : `${fn}.${ln}${i}@queryquest.io`;
            break;
          }
          case "company": {
            row[col.name] = `${pick(DISH_WORDS)} ${pick(["Kitchen", "Labs", "Express", "Hub", "Co.", "Works"])}`;
            break;
          }
          case "city":
            row[col.name] = pick(CITIES);
            break;
          case "category":
            row[col.name] = pick(CATEGORIES);
            break;
          case "status":
            row[col.name] = pick(STATUSES);
            break;
          case "amount": {
            const baseAmt = Math.round((12 + rand() * 320) * 100) / 100;
            row[col.name] =
              opts.includeOutliers && i === Math.max(2, Math.floor(n / 2))
                ? Math.round((12500 + tIdx * 3200) * 100) / 100
                : baseAmt;
            break;
          }
          case "rating":
            row[col.name] = Math.round((2.6 + rand() * 2.4) * 10) / 10;
            break;
          case "quantity":
            row[col.name] = opts.includeOutliers && i === n ? 250 : 1 + Math.floor(rand() * 8);
            break;
          case "date": {
            const yr = opts.includeOldDates && i % 4 === 0 ? 2019 + Math.floor(rand() * 3) : 2025 + Math.floor(rand() * 2);
            const mo = String(1 + Math.floor(rand() * 12)).padStart(2, "0");
            const dy = String(1 + Math.floor(rand() * 28)).padStart(2, "0");
            row[col.name] = `${yr}-${mo}-${dy}`;
            break;
          }
          case "bool":
            row[col.name] = rand() > 0.35;
            break;
          case "text":
            row[col.name] =
              opts.includeSpecialChars && i % 4 === 0
                ? `${pick(DISH_WORDS)} ${pick(DISH_NOUNS)} — 100% rated "great"!`
                : `${pick(DISH_WORDS)} ${pick(DISH_NOUNS)} delivered fast`;
            break;
        }
      }
      rows.push(row);
    }

    return { ...tbl, sampleRows: rows };
  });
}

function parseTargetCount(prompt: string, keywords: string[], fallback: number): number {
  const lowered = prompt.toLowerCase();
  for (const kw of keywords) {
    const regex = new RegExp(`([\\d,]+)\\s*${kw}`);
    const match = lowered.match(regex);
    if (match?.[1]) {
      const n = Number(match[1].replace(/,/g, ""));
      if (Number.isFinite(n) && n > 0) return n;
    }
  }
  return fallback;
}

export function generateDatabaseFromScenario(
  rawPrompt: string,
  opts: DataGenOptions = {
    rowCount: 10,
    includeNulls: true,
    includeDuplicates: false,
    includeOutliers: true,
    includeSpecialChars: false,
    includeOldDates: true,
  }
): GeneratedDatabase {
  const p = rawPrompt.trim() || "Create a food delivery database with 10,000 orders, 500 restaurants and customer reviews.";
  const lower = p.toLowerCase();

  let scenarioTitle = "Custom Relational Database";
  let rawTables: Array<Omit<GeneratedTable, "sampleRows">> = [];

  if (lower.includes("food") || lower.includes("restaurant") || lower.includes("delivery")) {
    scenarioTitle = "Food Delivery Marketplace";
    const restaurantCount = parseTargetCount(p, ["restaurants?", "stores?"], 500);
    const orderCount = parseTargetCount(p, ["orders?"], 10000);
    const customerCount = parseTargetCount(p, ["customers?", "users?"], 2500);
    const reviewCount = parseTargetCount(p, ["reviews?", "ratings?"], 4000);
    rawTables = [
      {
        name: "customers",
        estimatedRows: customerCount,
        columns: [
          { name: "id", pgType: "SERIAL", mysqlType: "INT AUTO_INCREMENT", isPk: true, kind: "id" },
          { name: "full_name", pgType: "VARCHAR(120)", mysqlType: "VARCHAR(120)", kind: "name" },
          { name: "email", pgType: "VARCHAR(160)", mysqlType: "VARCHAR(160)", kind: "email" },
          { name: "city", pgType: "VARCHAR(80)", mysqlType: "VARCHAR(80)", kind: "city" },
          { name: "joined_at", pgType: "DATE", mysqlType: "DATE", kind: "date" },
        ],
      },
      {
        name: "restaurants",
        estimatedRows: restaurantCount,
        columns: [
          { name: "id", pgType: "SERIAL", mysqlType: "INT AUTO_INCREMENT", isPk: true, kind: "id" },
          { name: "name", pgType: "VARCHAR(140)", mysqlType: "VARCHAR(140)", kind: "company" },
          { name: "cuisine", pgType: "VARCHAR(60)", mysqlType: "VARCHAR(60)", kind: "category" },
          { name: "city", pgType: "VARCHAR(80)", mysqlType: "VARCHAR(80)", kind: "city" },
          { name: "is_open", pgType: "BOOLEAN", mysqlType: "TINYINT(1)", kind: "bool" },
        ],
      },
      {
        name: "orders",
        estimatedRows: orderCount,
        columns: [
          { name: "id", pgType: "SERIAL", mysqlType: "INT AUTO_INCREMENT", isPk: true, kind: "id" },
          { name: "customer_id", pgType: "INT", mysqlType: "INT", fk: { table: "customers", column: "id" }, kind: "fk" },
          { name: "restaurant_id", pgType: "INT", mysqlType: "INT", fk: { table: "restaurants", column: "id" }, kind: "fk" },
          { name: "total_amount", pgType: "NUMERIC(10,2)", mysqlType: "DECIMAL(10,2)", kind: "amount" },
          { name: "status", pgType: "VARCHAR(40)", mysqlType: "VARCHAR(40)", kind: "status" },
          { name: "ordered_at", pgType: "DATE", mysqlType: "DATE", kind: "date" },
        ],
      },
      {
        name: "reviews",
        estimatedRows: reviewCount,
        columns: [
          { name: "id", pgType: "SERIAL", mysqlType: "INT AUTO_INCREMENT", isPk: true, kind: "id" },
          { name: "order_id", pgType: "INT", mysqlType: "INT", fk: { table: "orders", column: "id" }, kind: "fk" },
          { name: "rating", pgType: "NUMERIC(2,1)", mysqlType: "DECIMAL(2,1)", kind: "rating" },
          { name: "comment", pgType: "TEXT", mysqlType: "TEXT", nullable: true, kind: "text" },
          { name: "created_at", pgType: "DATE", mysqlType: "DATE", kind: "date" },
        ],
      },
    ];
  } else if (lower.includes("hospital") || lower.includes("clinic") || lower.includes("patient") || lower.includes("health")) {
    scenarioTitle = "Healthcare & Clinic Operations";
    rawTables = [
      {
        name: "patients",
        estimatedRows: parseTargetCount(p, ["patients?"], 5000),
        columns: [
          { name: "id", pgType: "SERIAL", mysqlType: "INT AUTO_INCREMENT", isPk: true, kind: "id" },
          { name: "full_name", pgType: "VARCHAR(120)", mysqlType: "VARCHAR(120)", kind: "name" },
          { name: "city", pgType: "VARCHAR(80)", mysqlType: "VARCHAR(80)", kind: "city" },
          { name: "registered_at", pgType: "DATE", mysqlType: "DATE", kind: "date" },
        ],
      },
      {
        name: "doctors",
        estimatedRows: parseTargetCount(p, ["doctors?"], 200),
        columns: [
          { name: "id", pgType: "SERIAL", mysqlType: "INT AUTO_INCREMENT", isPk: true, kind: "id" },
          { name: "full_name", pgType: "VARCHAR(120)", mysqlType: "VARCHAR(120)", kind: "name" },
          { name: "specialty", pgType: "VARCHAR(80)", mysqlType: "VARCHAR(80)", kind: "category" },
        ],
      },
      {
        name: "appointments",
        estimatedRows: parseTargetCount(p, ["appointments?", "visits?"], 18000),
        columns: [
          { name: "id", pgType: "SERIAL", mysqlType: "INT AUTO_INCREMENT", isPk: true, kind: "id" },
          { name: "patient_id", pgType: "INT", mysqlType: "INT", fk: { table: "patients", column: "id" }, kind: "fk" },
          { name: "doctor_id", pgType: "INT", mysqlType: "INT", fk: { table: "doctors", column: "id" }, kind: "fk" },
          { name: "fee", pgType: "NUMERIC(10,2)", mysqlType: "DECIMAL(10,2)", kind: "amount" },
          { name: "status", pgType: "VARCHAR(40)", mysqlType: "VARCHAR(40)", kind: "status" },
          { name: "visit_date", pgType: "DATE", mysqlType: "DATE", kind: "date" },
        ],
      },
    ];
  } else if (lower.includes("bank") || lower.includes("fintech") || lower.includes("wallet") || lower.includes("payment")) {
    scenarioTitle = "FinTech & Digital Banking";
    rawTables = [
      {
        name: "accounts",
        estimatedRows: parseTargetCount(p, ["accounts?", "users?"], 8000),
        columns: [
          { name: "id", pgType: "SERIAL", mysqlType: "INT AUTO_INCREMENT", isPk: true, kind: "id" },
          { name: "holder_name", pgType: "VARCHAR(120)", mysqlType: "VARCHAR(120)", kind: "name" },
          { name: "tier", pgType: "VARCHAR(40)", mysqlType: "VARCHAR(40)", kind: "category" },
          { name: "balance", pgType: "NUMERIC(12,2)", mysqlType: "DECIMAL(12,2)", kind: "amount" },
          { name: "opened_at", pgType: "DATE", mysqlType: "DATE", kind: "date" },
        ],
      },
      {
        name: "transactions",
        estimatedRows: parseTargetCount(p, ["transactions?", "transfers?"], 50000),
        columns: [
          { name: "id", pgType: "SERIAL", mysqlType: "INT AUTO_INCREMENT", isPk: true, kind: "id" },
          { name: "account_id", pgType: "INT", mysqlType: "INT", fk: { table: "accounts", column: "id" }, kind: "fk" },
          { name: "amount", pgType: "NUMERIC(12,2)", mysqlType: "DECIMAL(12,2)", kind: "amount" },
          { name: "status", pgType: "VARCHAR(40)", mysqlType: "VARCHAR(40)", kind: "status" },
          { name: "tx_date", pgType: "DATE", mysqlType: "DATE", kind: "date" },
          { name: "note", pgType: "TEXT", mysqlType: "TEXT", nullable: true, kind: "text" },
        ],
      },
    ];
  } else if (lower.includes("ride") || lower.includes("uber") || lower.includes("taxi") || lower.includes("cab") || lower.includes("driver")) {
    scenarioTitle = "Ride-Sharing Mobility Platform";
    rawTables = [
      {
        name: "riders",
        estimatedRows: parseTargetCount(p, ["riders?", "passengers?", "users?"], 12000),
        columns: [
          { name: "id", pgType: "SERIAL", mysqlType: "INT AUTO_INCREMENT", isPk: true, kind: "id" },
          { name: "full_name", pgType: "VARCHAR(120)", mysqlType: "VARCHAR(120)", kind: "name" },
          { name: "city", pgType: "VARCHAR(80)", mysqlType: "VARCHAR(80)", kind: "city" },
          { name: "joined_at", pgType: "DATE", mysqlType: "DATE", kind: "date" },
        ],
      },
      {
        name: "drivers",
        estimatedRows: parseTargetCount(p, ["drivers?"], 1500),
        columns: [
          { name: "id", pgType: "SERIAL", mysqlType: "INT AUTO_INCREMENT", isPk: true, kind: "id" },
          { name: "full_name", pgType: "VARCHAR(120)", mysqlType: "VARCHAR(120)", kind: "name" },
          { name: "city", pgType: "VARCHAR(80)", mysqlType: "VARCHAR(80)", kind: "city" },
          { name: "rating", pgType: "NUMERIC(2,1)", mysqlType: "DECIMAL(2,1)", kind: "rating" },
          { name: "is_active", pgType: "BOOLEAN", mysqlType: "TINYINT(1)", kind: "bool" },
        ],
      },
      {
        name: "trips",
        estimatedRows: parseTargetCount(p, ["trips?", "rides?"], 60000),
        columns: [
          { name: "id", pgType: "SERIAL", mysqlType: "INT AUTO_INCREMENT", isPk: true, kind: "id" },
          { name: "rider_id", pgType: "INT", mysqlType: "INT", fk: { table: "riders", column: "id" }, kind: "fk" },
          { name: "driver_id", pgType: "INT", mysqlType: "INT", fk: { table: "drivers", column: "id" }, kind: "fk" },
          { name: "fare", pgType: "NUMERIC(10,2)", mysqlType: "DECIMAL(10,2)", kind: "amount" },
          { name: "status", pgType: "VARCHAR(40)", mysqlType: "VARCHAR(40)", kind: "status" },
          { name: "trip_date", pgType: "DATE", mysqlType: "DATE", kind: "date" },
        ],
      },
    ];
  } else if (lower.includes("ott") || lower.includes("stream") || lower.includes("movie") || lower.includes("netflix") || lower.includes("video")) {
    scenarioTitle = "OTT Video Streaming Platform";
    rawTables = [
      {
        name: "subscribers",
        estimatedRows: parseTargetCount(p, ["subscribers?", "users?"], 25000),
        columns: [
          { name: "id", pgType: "SERIAL", mysqlType: "INT AUTO_INCREMENT", isPk: true, kind: "id" },
          { name: "full_name", pgType: "VARCHAR(120)", mysqlType: "VARCHAR(120)", kind: "name" },
          { name: "email", pgType: "VARCHAR(160)", mysqlType: "VARCHAR(160)", kind: "email" },
          { name: "plan_tier", pgType: "VARCHAR(40)", mysqlType: "VARCHAR(40)", kind: "category" },
          { name: "signup_date", pgType: "DATE", mysqlType: "DATE", kind: "date" },
        ],
      },
      {
        name: "titles",
        estimatedRows: parseTargetCount(p, ["movies?", "shows?", "titles?"], 2400),
        columns: [
          { name: "id", pgType: "SERIAL", mysqlType: "INT AUTO_INCREMENT", isPk: true, kind: "id" },
          { name: "title", pgType: "VARCHAR(140)", mysqlType: "VARCHAR(140)", kind: "company" },
          { name: "genre", pgType: "VARCHAR(60)", mysqlType: "VARCHAR(60)", kind: "category" },
          { name: "avg_rating", pgType: "NUMERIC(2,1)", mysqlType: "DECIMAL(2,1)", kind: "rating" },
        ],
      },
      {
        name: "watch_history",
        estimatedRows: parseTargetCount(p, ["views?", "streams?", "watches?"], 120000),
        columns: [
          { name: "id", pgType: "SERIAL", mysqlType: "INT AUTO_INCREMENT", isPk: true, kind: "id" },
          { name: "subscriber_id", pgType: "INT", mysqlType: "INT", fk: { table: "subscribers", column: "id" }, kind: "fk" },
          { name: "title_id", pgType: "INT", mysqlType: "INT", fk: { table: "titles", column: "id" }, kind: "fk" },
          { name: "watch_minutes", pgType: "INT", mysqlType: "INT", kind: "quantity" },
          { name: "watched_at", pgType: "DATE", mysqlType: "DATE", kind: "date" },
        ],
      },
    ];
  } else if (lower.includes("social") || lower.includes("post") || lower.includes("follower") || lower.includes("instagram") || lower.includes("twitter")) {
    scenarioTitle = "Social Media Graph";
    rawTables = [
      {
        name: "users",
        estimatedRows: parseTargetCount(p, ["users?", "creators?"], 18000),
        columns: [
          { name: "id", pgType: "SERIAL", mysqlType: "INT AUTO_INCREMENT", isPk: true, kind: "id" },
          { name: "full_name", pgType: "VARCHAR(120)", mysqlType: "VARCHAR(120)", kind: "name" },
          { name: "city", pgType: "VARCHAR(80)", mysqlType: "VARCHAR(80)", kind: "city" },
          { name: "verified", pgType: "BOOLEAN", mysqlType: "TINYINT(1)", kind: "bool" },
        ],
      },
      {
        name: "posts",
        estimatedRows: parseTargetCount(p, ["posts?"], 45000),
        columns: [
          { name: "id", pgType: "SERIAL", mysqlType: "INT AUTO_INCREMENT", isPk: true, kind: "id" },
          { name: "user_id", pgType: "INT", mysqlType: "INT", fk: { table: "users", column: "id" }, kind: "fk" },
          { name: "caption", pgType: "TEXT", mysqlType: "TEXT", nullable: true, kind: "text" },
          { name: "likes_count", pgType: "INT", mysqlType: "INT", kind: "quantity" },
          { name: "posted_at", pgType: "DATE", mysqlType: "DATE", kind: "date" },
        ],
      },
      {
        name: "comments",
        estimatedRows: parseTargetCount(p, ["comments?"], 90000),
        columns: [
          { name: "id", pgType: "SERIAL", mysqlType: "INT AUTO_INCREMENT", isPk: true, kind: "id" },
          { name: "post_id", pgType: "INT", mysqlType: "INT", fk: { table: "posts", column: "id" }, kind: "fk" },
          { name: "author_id", pgType: "INT", mysqlType: "INT", fk: { table: "users", column: "id" }, kind: "fk" },
          { name: "body", pgType: "TEXT", mysqlType: "TEXT", kind: "text" },
          { name: "created_at", pgType: "DATE", mysqlType: "DATE", kind: "date" },
        ],
      },
    ];
  } else if (lower.includes("school") || lower.includes("course") || lower.includes("student") || lower.includes("edtech") || lower.includes("university")) {
    scenarioTitle = "EdTech Learning Platform";
    rawTables = [
      {
        name: "students",
        estimatedRows: parseTargetCount(p, ["students?", "learners?"], 10000),
        columns: [
          { name: "id", pgType: "SERIAL", mysqlType: "INT AUTO_INCREMENT", isPk: true, kind: "id" },
          { name: "full_name", pgType: "VARCHAR(120)", mysqlType: "VARCHAR(120)", kind: "name" },
          { name: "email", pgType: "VARCHAR(160)", mysqlType: "VARCHAR(160)", kind: "email" },
          { name: "enrolled_at", pgType: "DATE", mysqlType: "DATE", kind: "date" },
        ],
      },
      {
        name: "courses",
        estimatedRows: parseTargetCount(p, ["courses?", "classes?"], 180),
        columns: [
          { name: "id", pgType: "SERIAL", mysqlType: "INT AUTO_INCREMENT", isPk: true, kind: "id" },
          { name: "title", pgType: "VARCHAR(140)", mysqlType: "VARCHAR(140)", kind: "company" },
          { name: "category", pgType: "VARCHAR(60)", mysqlType: "VARCHAR(60)", kind: "category" },
          { name: "price", pgType: "NUMERIC(10,2)", mysqlType: "DECIMAL(10,2)", kind: "amount" },
        ],
      },
      {
        name: "enrollments",
        estimatedRows: parseTargetCount(p, ["enrollments?"], 32000),
        columns: [
          { name: "id", pgType: "SERIAL", mysqlType: "INT AUTO_INCREMENT", isPk: true, kind: "id" },
          { name: "student_id", pgType: "INT", mysqlType: "INT", fk: { table: "students", column: "id" }, kind: "fk" },
          { name: "course_id", pgType: "INT", mysqlType: "INT", fk: { table: "courses", column: "id" }, kind: "fk" },
          { name: "score", pgType: "NUMERIC(4,1)", mysqlType: "DECIMAL(4,1)", nullable: true, kind: "rating" },
          { name: "status", pgType: "VARCHAR(40)", mysqlType: "VARCHAR(40)", kind: "status" },
        ],
      },
    ];
  } else {
    scenarioTitle = "E-Commerce & SaaS Analytics";
    rawTables = [
      {
        name: "customers",
        estimatedRows: parseTargetCount(p, ["customers?", "users?"], 3000),
        columns: [
          { name: "id", pgType: "SERIAL", mysqlType: "INT AUTO_INCREMENT", isPk: true, kind: "id" },
          { name: "full_name", pgType: "VARCHAR(120)", mysqlType: "VARCHAR(120)", kind: "name" },
          { name: "email", pgType: "VARCHAR(160)", mysqlType: "VARCHAR(160)", kind: "email" },
          { name: "city", pgType: "VARCHAR(80)", mysqlType: "VARCHAR(80)", kind: "city" },
          { name: "signup_date", pgType: "DATE", mysqlType: "DATE", kind: "date" },
        ],
      },
      {
        name: "products",
        estimatedRows: parseTargetCount(p, ["products?", "items?"], 450),
        columns: [
          { name: "id", pgType: "SERIAL", mysqlType: "INT AUTO_INCREMENT", isPk: true, kind: "id" },
          { name: "name", pgType: "VARCHAR(140)", mysqlType: "VARCHAR(140)", kind: "company" },
          { name: "category", pgType: "VARCHAR(60)", mysqlType: "VARCHAR(60)", kind: "category" },
          { name: "price", pgType: "NUMERIC(10,2)", mysqlType: "DECIMAL(10,2)", kind: "amount" },
          { name: "in_stock", pgType: "BOOLEAN", mysqlType: "TINYINT(1)", kind: "bool" },
        ],
      },
      {
        name: "orders",
        estimatedRows: parseTargetCount(p, ["orders?", "purchases?"], 10000),
        columns: [
          { name: "id", pgType: "SERIAL", mysqlType: "INT AUTO_INCREMENT", isPk: true, kind: "id" },
          { name: "customer_id", pgType: "INT", mysqlType: "INT", fk: { table: "customers", column: "id" }, kind: "fk" },
          { name: "product_id", pgType: "INT", mysqlType: "INT", fk: { table: "products", column: "id" }, kind: "fk" },
          { name: "quantity", pgType: "INT", mysqlType: "INT", kind: "quantity" },
          { name: "total_amount", pgType: "NUMERIC(10,2)", mysqlType: "DECIMAL(10,2)", kind: "amount" },
          { name: "status", pgType: "VARCHAR(40)", mysqlType: "VARCHAR(40)", kind: "status" },
          { name: "ordered_at", pgType: "DATE", mysqlType: "DATE", kind: "date" },
        ],
      },
    ];
  }

  const seed = Array.from(p).reduce((acc, ch) => acc + ch.charCodeAt(0), 7);
  const tables = populateTableRows(rawTables, opts, seed);

  return {
    scenarioTitle,
    summary: `Synthesized ${tables.length} normalized relational tables with PK/FK constraints targeting ${tables
      .reduce((acc, t) => acc + t.estimatedRows, 0)
      .toLocaleString()} total records from your prompt.`,
    tables,
    pgDdl: buildDdl(tables, "pg"),
    mysqlDdl: buildDdl(tables, "mysql"),
    pgSeedSql: buildInsertSql(tables, "pg"),
    mysqlSeedSql: buildInsertSql(tables, "mysql"),
  };
}

export const DATA_GEN_DOMAINS = [
  { id: "ecommerce", label: "E-Commerce", prompt: "Create an e-commerce store with 10,000 orders, 450 products and 3,000 customers." },
  { id: "food", label: "Food Delivery", prompt: "Create a food delivery database with 10,000 orders, 500 restaurants and customer reviews." },
  { id: "fintech", label: "FinTech Banking", prompt: "Create a banking ledger database with 8,000 accounts and 50,000 transactions." },
  { id: "healthcare", label: "Healthcare Clinic", prompt: "Create a hospital database with 5,000 patients, 200 doctors and 18,000 appointments." },
  { id: "rideshare", label: "Ride-Sharing", prompt: "Create a ride-sharing app with 60,000 trips, 1,500 drivers and 12,000 riders." },
  { id: "ott", label: "OTT Streaming", prompt: "Create a movie streaming platform with 25,000 subscribers, 2,400 movies and 120,000 views." },
  { id: "social", label: "Social Media", prompt: "Create a social media app with 18,000 users, 45,000 posts and 90,000 comments." },
  { id: "edtech", label: "EdTech Courses", prompt: "Create an online course platform with 10,000 students, 180 courses and 32,000 enrollments." },
];
