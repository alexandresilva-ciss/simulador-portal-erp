import { db } from "@/lib/db";
import { json, requireUser } from "@/lib/http";

export const dynamic = "force-dynamic";

/** Tudo o que a página compartilha: comentários, resultados salvos e anotações do admin. */
export async function GET() {
  const me = await requireUser();
  if (me instanceof Response) return me;
  const sql = await db();
  const [comments, results, notes] = await Promise.all([
    sql`SELECT id, dec, opt, kind, body, author_email, author_name, created_at, reply, reply_by, reply_at, resolved FROM comments ORDER BY created_at ASC LIMIT 2000`,
    sql`SELECT id, title, state, notes, created_by, created_at FROM results ORDER BY created_at DESC LIMIT 200`,
    sql`SELECT data, updated_at FROM notes WHERE id = 1`,
  ]) as any[];
  return json({
    me,
    comments: comments.map((c: any) => ({
      id: String(c.id), dec: c.dec, opt: c.opt, kind: c.kind, text: c.body, name: c.author_name,
      mine: c.author_email === me.email,
      email: me.admin ? c.author_email : undefined,
      at: c.created_at,
      reply: c.reply || "", replyBy: c.reply_by || "", replyAt: c.reply_at, resolved: !!c.resolved,
    })),
    results: results.map((r: any) => ({
      id: String(r.id), title: r.title, state: r.state, notes: r.notes, at: r.created_at,
    })),
    notes: notes[0]?.data || { dec: {}, geral: "" },
  });
}
