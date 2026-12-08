import { neon } from "@neondatabase/serverless";

type Sql = ReturnType<typeof neon>;
let client: Sql | null = null;
let ready: Promise<void> | null = null;

function sqlClient(): Sql {
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (!url) throw new Error("DATABASE_URL não configurada");
  if (!client) client = neon(url);
  return client;
}

async function ensureSchema(sql: Sql) {
  await sql`CREATE TABLE IF NOT EXISTS comments (
    id BIGSERIAL PRIMARY KEY,
    dec TEXT NOT NULL,
    opt TEXT NOT NULL DEFAULT '',
    body TEXT NOT NULL,
    author_email TEXT NOT NULL,
    author_name TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
  )`;
  await sql`ALTER TABLE comments ADD COLUMN IF NOT EXISTS kind TEXT NOT NULL DEFAULT 'comentario'`;
  await sql`ALTER TABLE comments ADD COLUMN IF NOT EXISTS reply TEXT NOT NULL DEFAULT ''`;
  await sql`ALTER TABLE comments ADD COLUMN IF NOT EXISTS reply_by TEXT NOT NULL DEFAULT ''`;
  await sql`ALTER TABLE comments ADD COLUMN IF NOT EXISTS reply_at TIMESTAMPTZ`;
  await sql`ALTER TABLE comments ADD COLUMN IF NOT EXISTS resolved BOOLEAN NOT NULL DEFAULT false`;
  await sql`CREATE TABLE IF NOT EXISTS results (
    id BIGSERIAL PRIMARY KEY,
    title TEXT NOT NULL DEFAULT '',
    state JSONB NOT NULL,
    notes JSONB NOT NULL,
    created_by TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
  )`;
  await sql`CREATE TABLE IF NOT EXISTS notes (
    id INT PRIMARY KEY,
    data JSONB NOT NULL,
    updated_by TEXT NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
  )`;
}

export async function db(): Promise<Sql> {
  const sql = sqlClient();
  if (!ready) ready = ensureSchema(sql).catch((e) => { ready = null; throw e; });
  await ready;
  return sql;
}
