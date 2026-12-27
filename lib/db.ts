// The single connection to our Neon Postgres database.
// Every API route imports `sql` from here and writes raw SQL against it.
import { neon } from '@neondatabase/serverless';

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is not set');
}

export const sql = neon(process.env.DATABASE_URL);
