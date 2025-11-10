import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema';

const { DATABASE_URL } = process.env;

if (!DATABASE_URL) {
  throw new Error('DATABASE_URL environment variable is required');
}

// Enable SSL for managed Postgres providers like Supabase/Neon
// - If the URL includes "sslmode=require" we let pg parse it
// - Otherwise, enable SSL automatically for common cloud hosts
const needsSSL = /supabase\.co|neon\.tech|render\.com/i.test(DATABASE_URL) &&
  !/sslmode=require/i.test(DATABASE_URL);

const pool = new Pool({
  connectionString: DATABASE_URL,
  ...(needsSSL ? { ssl: { rejectUnauthorized: false } } : {}),
});

export const db = drizzle(pool, { schema });
