export interface TranslationChange {
  rule: string;
  from: string;
  to: string;
  note: string;
}

export interface TranslationResult {
  sql: string;
  direction: "pg-to-mysql" | "mysql-to-pg";
  changes: TranslationChange[];
}

export function translateSqlDialect(
  rawSql: string,
  direction: "pg-to-mysql" | "mysql-to-pg"
): TranslationResult {
  let sql = rawSql;
  const changes: TranslationChange[] = [];

  const apply = (
    regex: RegExp,
    replacer: string | ((...args: string[]) => string),
    rule: string,
    from: string,
    to: string,
    note: string
  ) => {
    if (regex.test(sql)) {
      sql =
        typeof replacer === "string"
          ? sql.replace(regex, replacer)
          : sql.replace(regex, (...args) => replacer(...(args as string[])));
      changes.push({ rule, from, to, note });
    }
  };

  if (direction === "pg-to-mysql") {
    apply(
      /(\b[\w."`]+)\s+ILIKE\s+('[^']*')/gi,
      "LOWER($1) LIKE LOWER($2)",
      "Case-insensitive LIKE",
      "col ILIKE 'pat'",
      "LOWER(col) LIKE LOWER('pat')",
      "MySQL uses LIKE with collation or LOWER() instead of PostgreSQL's ILIKE."
    );
    apply(
      /\bSTRING_AGG\s*\(\s*([^,]+?)\s*,\s*('[^']*')\s*\)/gi,
      "GROUP_CONCAT($1 SEPARATOR $2)",
      "Group concatenation",
      "STRING_AGG(col, sep)",
      "GROUP_CONCAT(col SEPARATOR sep)",
      "MySQL replaces STRING_AGG with GROUP_CONCAT(... SEPARATOR ...)."
    );
    apply(
      /\bDATE_TRUNC\s*\(\s*'month'\s*,\s*([^)]+)\)/gi,
      "DATE_FORMAT($1, '%Y-%m-01')",
      "Month truncation",
      "DATE_TRUNC('month', col)",
      "DATE_FORMAT(col, '%Y-%m-01')",
      "MySQL truncates timestamps via DATE_FORMAT."
    );
    apply(
      /\bDATE_TRUNC\s*\(\s*'year'\s*,\s*([^)]+)\)/gi,
      "DATE_FORMAT($1, '%Y-01-01')",
      "Year truncation",
      "DATE_TRUNC('year', col)",
      "DATE_FORMAT(col, '%Y-01-01')",
      "Formats the date to January 1st of the same year."
    );
    apply(
      /\bTO_CHAR\s*\(\s*([^,]+?)\s*,\s*'YYYY-MM'\s*\)/gi,
      "DATE_FORMAT($1, '%Y-%m')",
      "Date formatting",
      "TO_CHAR(col, 'YYYY-MM')",
      "DATE_FORMAT(col, '%Y-%m')",
      "MySQL uses %Y-%m format tokens instead of YYYY-MM."
    );
    apply(
      /([\w.()"']+)\s*::\s*(numeric|decimal|int|integer|text|float|bigint)/gi,
      (_, expr: string, type: string) => {
        const mapped =
          /int|bigint/i.test(type)
            ? "SIGNED"
            : /text/i.test(type)
            ? "CHAR"
            : "DECIMAL(14,2)";
        return `CAST(${expr} AS ${mapped})`;
      },
      "Type cast syntax",
      "expr::type",
      "CAST(expr AS type)",
      "MySQL does not support PostgreSQL's :: shorthand cast operator."
    );
    apply(
      /\bSERIAL\s+PRIMARY\s+KEY\b/gi,
      "INT AUTO_INCREMENT PRIMARY KEY",
      "Auto-increment ID",
      "SERIAL PRIMARY KEY",
      "INT AUTO_INCREMENT PRIMARY KEY",
      "MySQL uses AUTO_INCREMENT rather than PostgreSQL SERIAL."
    );
    apply(
      /\bON\s+CONFLICT\s*\([^)]+\)\s*DO\s+UPDATE\s+SET\s+([^;]+)/gi,
      "ON DUPLICATE KEY UPDATE $1",
      "Upsert clause",
      "ON CONFLICT (...) DO UPDATE SET",
      "ON DUPLICATE KEY UPDATE",
      "MySQL uses ON DUPLICATE KEY UPDATE for upsert behavior."
    );
    apply(
      /\s+RETURNING\s+[^;]+/gi,
      "",
      "RETURNING removed",
      "RETURNING ...",
      "(removed)",
      "MySQL 8.0 does not support RETURNING on INSERT/UPDATE/DELETE."
    );
    apply(
      /\bNOW\s*\(\s*\)\s*-\s*INTERVAL\s*'(\d+)\s+days?'/gi,
      "DATE_SUB(NOW(), INTERVAL $1 DAY)",
      "Date subtraction",
      "NOW() - INTERVAL 'N days'",
      "DATE_SUB(NOW(), INTERVAL N DAY)",
      "MySQL expects unquoted singular unit keywords inside INTERVAL."
    );
  } else {
    apply(
      /\bGROUP_CONCAT\s*\(\s*([^)]+?)\s+SEPARATOR\s+('[^']*')\s*\)/gi,
      "STRING_AGG($1, $2)",
      "Group concatenation",
      "GROUP_CONCAT(col SEPARATOR sep)",
      "STRING_AGG(col, sep)",
      "PostgreSQL uses STRING_AGG(expr, delimiter)."
    );
    apply(
      /\bIFNULL\s*\(\s*([^,]+?)\s*,\s*([^)]+)\)/gi,
      "COALESCE($1, $2)",
      "NULL fallback",
      "IFNULL(a, b)",
      "COALESCE(a, b)",
      "PostgreSQL uses ANSI standard COALESCE(a, b)."
    );
    apply(
      /\bDATE_FORMAT\s*\(\s*([^,]+?)\s*,\s*'%Y-%m-01'\s*\)/gi,
      "DATE_TRUNC('month', $1)",
      "Month truncation",
      "DATE_FORMAT(col, '%Y-%m-01')",
      "DATE_TRUNC('month', col)",
      "PostgreSQL uses DATE_TRUNC('month', ts)."
    );
    apply(
      /\bDATE_FORMAT\s*\(\s*([^,]+?)\s*,\s*'%Y-%m'\s*\)/gi,
      "TO_CHAR($1, 'YYYY-MM')",
      "Date formatting",
      "DATE_FORMAT(col, '%Y-%m')",
      "TO_CHAR(col, 'YYYY-MM')",
      "PostgreSQL formats dates via TO_CHAR."
    );
    apply(
      /\bINT(?:EGER)?\s+AUTO_INCREMENT\s+PRIMARY\s+KEY\b/gi,
      "SERIAL PRIMARY KEY",
      "Auto-increment ID",
      "INT AUTO_INCREMENT PRIMARY KEY",
      "SERIAL PRIMARY KEY",
      "PostgreSQL uses SERIAL or GENERATED ALWAYS AS IDENTITY."
    );
    apply(
      /\bDATE_SUB\s*\(\s*NOW\(\)\s*,\s*INTERVAL\s+(\d+)\s+DAY\s*\)/gi,
      "NOW() - INTERVAL '$1 days'",
      "Date subtraction",
      "DATE_SUB(NOW(), INTERVAL N DAY)",
      "NOW() - INTERVAL 'N days'",
      "PostgreSQL quotes interval amounts and units."
    );
    apply(
      /`([^`]+)`/g,
      '"$1"',
      "Identifier quoting",
      "`column`",
      '"column"',
      "PostgreSQL uses double quotes instead of MySQL backticks."
    );
  }

  return { sql, direction, changes };
}
