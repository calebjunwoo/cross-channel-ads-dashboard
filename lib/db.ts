import { Pool } from "pg";

const globalForDb = globalThis as typeof globalThis & { adsDashboardPool?: Pool };

export const pool = globalForDb.adsDashboardPool ?? new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 5,
});

if (process.env.NODE_ENV !== "production") globalForDb.adsDashboardPool = pool;
