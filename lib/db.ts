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
    const { default: postgres } = await import("postgres");
    const sql = postgres(url, { max: 3, prepare: false, idle_timeout: 20, ssl: sslFor(url) });
    return (text, params) => sql.unsafe(text, params as never[]) as unknown as Promise<Row[]>;
  }
  const { PGlite } = await import("@electric-sql/pglite");
  const pg = new PGlite();
  await pg.exec(SCHEMA_SQL);
  const run: Runner = async (text, params) => (await pg.query<Row>(text, params)).rows;
  await seedDatabase(run);
  return run;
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
