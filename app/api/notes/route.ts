import { db } from "@/lib/db";
import { cleanNotes, json, readJson, requireUser, sameOrigin } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function PUT(req: Request) {
  if (!sameOrigin(req)) return json({ error: "Origem inválida" }, 403);
  const me = await requireUser();
  if (me instanceof Response) return me;
  if (!me.admin) return json({ error: "Só o administrador edita as anotações" }, 403);
  const b = await readJson(req, 40000);
  if (!b) return json({ error: "Dados inválidos" }, 400);
  const data = cleanNotes(b);
  const sql = await db();
  await sql`INSERT INTO notes (id, data, updated_by) VALUES (1, ${JSON.stringify(data)}::jsonb, ${me.email})
    ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_by = EXCLUDED.updated_by, updated_at = now()`;
  return json({ ok: true });
}
