import { createPostgresPool } from './postgres.js';
import { POSTGRES_MIGRATION_BASELINE } from './contracts.js';

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) throw new Error('DATABASE_URL is required to run migrations');

const pool = await createPostgresPool(databaseUrl);
try {
  await pool.query('create extension if not exists pgcrypto');
  await pool.query(POSTGRES_MIGRATION_BASELINE);
  console.log(JSON.stringify({ event: 'migration_complete', database: 'postgres' }));
} finally {
  await pool.end();
}
