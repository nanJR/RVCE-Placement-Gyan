// Database access. With DATABASE_URL set, queries go to that Postgres (Supabase in production;
// use its transaction-pooler connection string on Vercel).
// Without it, the portal runs on PGlite: a real Postgres compiled to WebAssembly that lives in
// memory and is seeded with sample data on first use. Handy for demos; changes vanish on restart.

import { SCHEMA_SQL } from "./schema.ts";
import { seedDatabase } from "./seed.ts";

type Row = Record<string, unknown>;
type Runner = (text: string, params: unknown[]) => Promise<Row[]>;

declare global {
  // Survives hot reloads in development
  var __gyanDb: Promise<Runner> | undefined;
}

/** Hosted databases need TLS; a local Postgres usually doesn't. */
export const sslFor = (url: string) => (/localhost|127\.0\.0\.1/.test(url) ? false : ("require" as const));

async function connect(): Promise<Runner> {
  const url = process.env.DATABASE_URL;
  if (url) {
    // node-postgres pool. On Vercel, an instance can be frozen between requests; the pooler then
    // drops the idle socket and a reused connection would hang. attachDatabasePool closes idle
    // connections before the instance is suspended, and short timeouts make any stale socket fail fast.
    const { Pool } = await import("pg");
    const ssl = sslFor(url) ? { rejectUnauthorized: false } : false;
    const pool = new Pool({ connectionString: url, ssl, max: 3, idleTimeoutMillis: 5000, connectionTimeoutMillis: 10000, query_timeout: 20000 });
    pool.on("error", () => {}); // a dropped idle client is removed from the pool; nothing else to do
    if (process.env.VERCEL) {
      const { attachDatabasePool } = await import("@vercel/functions");
      attachDatabasePool(pool);
    }
    const run: Runner = async (text, params) => (await pool.query(text, params)).rows;
    // One retry on a connection-level failure, with a fresh connection from the pool.
    return async (text, params) => {
      try {
        return await run(text, params);
      } catch (err) {
        if (!isConnectionError(err)) throw err;
        return run(text, params);
      }
    };
  }
  const { PGlite } = await import("@electric-sql/pglite");
  const pg = new PGlite();
  await pg.exec(SCHEMA_SQL);
  const run: Runner = async (text, params) => (await pg.query<Row>(text, params)).rows;
  await seedDatabase(run);
  return run;
}

function isConnectionError(err: unknown) {
  const msg = err instanceof Error ? err.message : String(err);
  return /trying to connect|connection timeout|terminated|ECONNRESET|EPIPE|Connection ended/i.test(msg);
}

export const isDemoDatabase = () => !process.env.DATABASE_URL;

export async function query<T = Row>(text: string, params: unknown[] = []): Promise<T[]> {
  globalThis.__gyanDb ??= connect().catch((err) => {
    globalThis.__gyanDb = undefined;
    throw err;
  });
  const run = await globalThis.__gyanDb;
  return (await run(text, params)) as T[];
}

export async function one<T = Row>(text: string, params: unknown[] = []): Promise<T | null> {
  return (await query<T>(text, params))[0] ?? null;
}
