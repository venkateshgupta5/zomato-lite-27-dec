// Applies schema.sql then seed.sql to the Neon database, then prints the rows.
// Run with: npm run db:setup
import { neon } from '@neondatabase/serverless';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import 'dotenv/config';

const __dirname = dirname(fileURLToPath(import.meta.url));
const sql = neon(process.env.DATABASE_URL);

async function runFile(name) {
  const raw = readFileSync(join(__dirname, name), 'utf8');
  // Strip full-line SQL comments, then split into statements; Neon's http
  // driver runs one statement at a time.
  const text = raw
    .split('\n')
    .filter((line) => !line.trim().startsWith('--'))
    .join('\n');
  const statements = text
    .split(';')
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
  for (const statement of statements) {
    await sql.query(statement);
  }
  console.log(`✓ applied ${name}`);
}

async function main() {
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL is not set. Check your .env file.');
  }
  await runFile('schema.sql');
  await runFile('seed.sql');

  const restaurants = await sql`SELECT * FROM restaurants`;
  const reviews = await sql`SELECT id, restaurant_id, rating, comment, created_at FROM reviews ORDER BY created_at`;
  console.log('\nrestaurants:');
  console.table(restaurants);
  console.log('\nreviews:');
  console.table(reviews);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
