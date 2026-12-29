import { Client } from "pg";
import mysql from "mysql2/promise";

async function main() {
  const pgUrl = process.env.DATABASE_URL || "postgresql://postgres:postgres@127.0.0.1:5433/queryquest?schema=public";
  const parsedPg = new URL(pgUrl);
  const targetDb = parsedPg.pathname.replace(/^\//, "") || "queryquest";
  parsedPg.pathname = "/postgres";
  parsedPg.search = "";

  const pgClient = new Client({ connectionString: parsedPg.toString() });
  await pgClient.connect();
  const exists = await pgClient.query(
    "SELECT 1 FROM pg_database WHERE datname = $1",
    [targetDb]
  );
  if (exists.rowCount === 0) {
    await pgClient.query(`CREATE DATABASE "${targetDb}"`);
    console.log(`Created PostgreSQL database: ${targetDb}`);
  } else {
    console.log(`PostgreSQL database already exists: ${targetDb}`);
  }
  await pgClient.end();

  const myHost = process.env.MYSQL_SANDBOX_HOST || "127.0.0.1";
  const myPort = Number(process.env.MYSQL_SANDBOX_PORT || 3307);
  const myUser = process.env.MYSQL_SANDBOX_USER || "qq_sandbox";
  const myPass = process.env.MYSQL_SANDBOX_PASSWORD || "qq_sandbox_password";

  const myConn = await mysql.createConnection({
    host: myHost,
    port: myPort,
    user: "root",
    password: process.env.MYSQL_ROOT_PASSWORD || "",
    multipleStatements: true,
  });

  await myConn.query(`
    CREATE USER IF NOT EXISTS '${myUser}'@'127.0.0.1' IDENTIFIED WITH mysql_native_password BY '${myPass}';
    CREATE USER IF NOT EXISTS '${myUser}'@'localhost' IDENTIFIED WITH mysql_native_password BY '${myPass}';
    GRANT ALL PRIVILEGES ON \`qq_sb_%\`.* TO '${myUser}'@'127.0.0.1';
    GRANT ALL PRIVILEGES ON \`qq_sb_%\`.* TO '${myUser}'@'localhost';
    FLUSH PRIVILEGES;
  `);

  const [rows] = await myConn.query("SELECT VERSION() AS version");
  console.log("MySQL sandbox ready:", rows);
  await myConn.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
