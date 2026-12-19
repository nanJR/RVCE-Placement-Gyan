// Creates the tables in the Postgres named by DATABASE_URL and loads the programme list.
//   npm run db:setup              -> tables + programmes + demo accounts + sample posts and drives
//   npm run db:setup -- --no-samples  -> tables + programmes + demo accounts only
import pg from "pg";
import { SCHEMA_SQL } from "../lib/schema.ts";
import { seedDatabase } from "../lib/seed.ts";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("Set DATABASE_URL first (Supabase dashboard > Connect > Transaction pooler).");
  process.exit(1);
}
const client = new pg.Client({ connectionString: url, ssl: /localhost|127\.0\.0\.1/.test(url) ? false : { rejectUnauthorized: false } });
await client.connect();
await client.query(SCHEMA_SQL);
await seedDatabase(async (text, params) => (await client.query(text, params)).rows, {
  samples: !process.argv.includes("--no-samples"),
});
console.log("Database ready.");
await client.end();
