// Sets (or replaces) the password of an existing account in the Postgres named by DATABASE_URL.
//   npm run db:password -- demo.junior@rvce.edu.in 'a-long-password'
// Only the scrypt hash is stored.
import pg from "pg";
import { hashPassword } from "../lib/password.ts";

const [email, password] = process.argv.slice(2);
const url = process.env.DATABASE_URL;
if (!url || !email || !password) {
  console.error("Usage: DATABASE_URL=... npm run db:password -- <email> <password>");
  process.exit(1);
}
if (password.length < 10) {
  console.error("Use at least 10 characters.");
  process.exit(1);
}
const client = new pg.Client({ connectionString: url, ssl: /localhost|127\.0\.0\.1/.test(url) ? false : { rejectUnauthorized: false } });
await client.connect();
const r = await client.query("update users set password_hash = $2 where lower(email) = lower($1)", [email, await hashPassword(password)]);
console.log(r.rowCount ? `Password set for ${email}.` : `No account with email ${email}.`);
await client.end();
