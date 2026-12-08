import { db } from "@/lib/db";
import { DECS, KINDS, json, readJson, requireUser, sameOrigin, str } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return json({ error: "Origem inválida" }, 403);
  const me = await requireUser();
  if (me instanceof Response) return me;
  const b = await readJson(req);
  const dec = str(b?.dec, 10);
  const opt = str(b?.opt, 12);
  const text = str(b?.text, 2000).trim();
  const kind = KINDS.includes(str(b?.kind, 12)) ? str(b?.kind, 12) : "comentario";
  if (!DECS.includes(dec) || !/^[a-z]{0,12}$/.test(opt) || !text) return json({ error: "Comentário inválido" }, 400);
  const sql = await db();
  const rows = await sql`INSERT INTO comments (dec, opt, kind, body, author_email, author_name)
    VALUES (${dec}, ${opt}, ${kind}, ${text}, ${me.email}, ${me.name}) RETURNING id` as any[];
  return json({ id: String(rows[0].id) }, 201);
}

/** Autor apaga o próprio; admin apaga qualquer um ou todos (?all=1). */
export async function DELETE(req: Request) {
  if (!sameOrigin(req)) return json({ error: "Origem inválida" }, 403);
  const me = await requireUser();
  if (me instanceof Response) return me;
  const url = new URL(req.url);
  const sql = await db();
  if (url.searchParams.get("all") === "1") {
    if (!me.admin) return json({ error: "Só o administrador pode fazer isso" }, 403);
    await sql`DELETE FROM comments`;
    return json({ ok: true });
  }
  const id = url.searchParams.get("id") || "";
  if (!/^\d{1,18}$/.test(id)) return json({ error: "Id inválido" }, 400);
  const rows = me.admin
    ? await sql`DELETE FROM comments WHERE id = ${id} RETURNING id` as any[]
    : await sql`DELETE FROM comments WHERE id = ${id} AND author_email = ${me.email} RETURNING id` as any[];
  if (!rows.length) return json({ error: "Comentário não encontrado ou sem permissão" }, 404);
  return json({ ok: true });
}

/** Admin responde e/ou marca como resolvido. */
export async function PATCH(req: Request) {
  if (!sameOrigin(req)) return json({ error: "Origem inválida" }, 403);
  const me = await requireUser();
  if (me instanceof Response) return me;
  if (!me.admin) return json({ error: "Só o administrador responde e resolve comentários" }, 403);
  const b = await readJson(req);
  const id = str(b?.id, 20);
  if (!/^\d{1,18}$/.test(id)) return json({ error: "Id inválido" }, 400);
  const sql = await db();
  let rows: any[];
  if (typeof b?.reply === "string") {
    const reply = str(b.reply, 2000).trim();
    const resolved = b?.resolved === true;
    rows = await sql`UPDATE comments SET reply = ${reply}, reply_by = ${reply ? me.name : ""},
      reply_at = ${reply ? new Date().toISOString() : null}, resolved = ${resolved}
      WHERE id = ${id} RETURNING id` as any[];
  } else if (typeof b?.resolved === "boolean") {
    rows = await sql`UPDATE comments SET resolved = ${b.resolved} WHERE id = ${id} RETURNING id` as any[];
  } else return json({ error: "Nada para alterar" }, 400);
  if (!rows.length) return json({ error: "Comentário não encontrado" }, 404);
  return json({ ok: true });
}
