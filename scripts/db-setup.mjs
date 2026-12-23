import { neon } from '@neondatabase/serverless'
import { readFile } from 'node:fs/promises'
import { splitStatements } from './sql-split.mjs'

/**
 * Runs before every build. On a live deploy it creates any missing tables, so
 * a new database needs nobody to run anything. Every statement in schema.sql
 * is "if not exists", so on a database that is already set up it does nothing.
 *
 * Live deploys only: a preview can share the live database, and an unmerged
 * branch has no business changing it.
 */
const url = process.env.DATABASE_URL
if (process.env.VERCEL_ENV !== 'production' || !url) {
  console.log('database setup: skipped, not a live deploy with a database')
  process.exit(0)
}

const sql = neon(url)
const [{ old }] = await sql`
  select to_regclass('public.sessions') is not null and not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'sessions' and column_name = 'group_id'
  ) as old
`
// Real notes in the older layout. Stop here, before touching anything; the
// failed build leaves the running site as it was.
if (old) {
  console.error('database setup: this database needs "npm run db:migrate -- 001" first')
  process.exit(1)
}

const schema = await readFile(new URL('../db/schema.sql', import.meta.url), 'utf8')
for (const statement of splitStatements(schema)) await sql.query(statement)
console.log('database setup: tables are ready')
