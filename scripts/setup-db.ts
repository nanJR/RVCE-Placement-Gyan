// Creates the tables in the Postgres named by DATABASE_URL and loads the programme list.
//   npm run db:setup              -> tables + programmes + demo accounts + sample posts and drives
//   npm run db:setup -- --no-samples  -> tables + programmes + demo accounts only
import postgres from "postgres";
import { SCHEMA_SQL } from "../lib/schema.ts";
import { seedDatabase } from "../lib/seed.ts";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("Set DATABASE_URL first (Supabase dashboard > Connect > Transaction pooler).");
  process.exit(1);
}
const sql = postgres(url, { max: 1, prepare: false, ssl: /localhost|127\.0\.0\.1/.test(url) ? false : "require" });
await sql.unsafe(SCHEMA_SQL);
await seedDatabase((text, params) => sql.unsafe(text, params as never[]) as unknown as Promise<unknown[]>, {
  samples: !process.argv.includes("--no-samples"),
});
console.log("Database ready.");
await sql.end();
