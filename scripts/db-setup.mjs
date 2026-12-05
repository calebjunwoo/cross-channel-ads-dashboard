import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import pg from "pg";

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required");
const { Pool } = pg;
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const sql = await readFile(path.join(root, "db", "schema.sql"), "utf8");
// TLS settings come from DATABASE_URL (for example ?sslmode=verify-full), so certificates are verified by default.
const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 1 });
try {
  await pool.query(sql);
  console.log("Ad connection table is ready.");
} finally {
  await pool.end();
}
