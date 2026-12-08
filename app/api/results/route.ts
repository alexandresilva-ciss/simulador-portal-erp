import { db } from "@/lib/db";
import { cleanNotes, cleanState, json, readJson, requireUser, sameOrigin, str } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return json({ error: "Origem inválida" }, 403);
  const me = await requireUser();
  if (me instanceof Response) return me;
  if (!me.admin) return json({ error: "Só o administrador gera resultados" }, 403);
  const b = await readJson(req, 40000);
  const state = cleanState(b?.state);
  if (!state) return json({ error: "Cenário inválido" }, 400);
  const notes = cleanNotes(b?.notes);
  const title = str(b?.title, 120).trim();
  const sql = await db();
  const rows = await sql`INSERT INTO results (title, state, notes, created_by)
    VALUES (${title}, ${JSON.stringify(state)}::jsonb, ${JSON.stringify(notes)}::jsonb, ${me.email}) RETURNING id` as any[];
  return json({ id: String(rows[0].id) }, 201);
}

export async function DELETE(req: Request) {
  if (!sameOrigin(req)) return json({ error: "Origem inválida" }, 403);
  const me = await requireUser();
  if (me instanceof Response) return me;
  if (!me.admin) return json({ error: "Só o administrador apaga resultados" }, 403);
  const id = new URL(req.url).searchParams.get("id") || "";
  if (!/^\d{1,18}$/.test(id)) return json({ error: "Id inválido" }, 400);
  const sql = await db();
  await sql`DELETE FROM results WHERE id = ${id}`;
  return json({ ok: true });
}
