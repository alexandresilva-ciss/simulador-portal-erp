import { db } from "@/lib/db";
import { json, requireUser } from "@/lib/http";

export const dynamic = "force-dynamic";

const DEC: Record<string, string> = {
  comp: "Composição", leg: "Módulos já prontos", ver: "Versão do Angular", cod: "Organização do código",
  ds: "Design System", car: "Carregamento de módulos", seg: "Segurança", geral: "Geral",
};
const KIND: Record<string, string> = { pergunta: "Pergunta", sugestao: "Sugestão", informacao: "Informação", comentario: "Comentário" };

const cell = (v: unknown) => {
  let t = v == null ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(t)) t = "'" + t; // evita fórmula ao abrir no Excel
  return '"' + t.replace(/"/g, '""') + '"';
};

/** Só o admin: tudo o que o time escreveu, para usar na documentação, ADRs e backlog. */
export async function GET(req: Request) {
  const me = await requireUser();
  if (me instanceof Response) return me;
  if (!me.admin) return json({ error: "Só o administrador exporta" }, 403);
  const format = new URL(req.url).searchParams.get("format") === "csv" ? "csv" : "json";
  const sql = await db();
  const [comments, results, notes] = await Promise.all([
    sql`SELECT * FROM comments ORDER BY created_at ASC`,
    sql`SELECT * FROM results ORDER BY created_at ASC`,
    sql`SELECT data, updated_at FROM notes WHERE id = 1`,
  ]) as any[];
  const stamp = new Date().toISOString().slice(0, 10);
  if (format === "csv") {
    const head = ["id", "data", "tipo", "decisao", "opcao_olhando", "autor", "email", "texto", "resposta", "respondido_em", "resolvido"];
    const lines = comments.map((c: any) => [
      c.id, new Date(c.created_at).toISOString(), KIND[c.kind] || c.kind, DEC[c.dec] || c.dec, c.opt,
      c.author_name, c.author_email, c.body, c.reply, c.reply_at ? new Date(c.reply_at).toISOString() : "", c.resolved ? "sim" : "não",
    ].map(cell).join(";"));
    return new Response("﻿" + [head.join(";"), ...lines].join("\r\n"), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="simulador-contribuicoes-${stamp}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  }
  const body = JSON.stringify({ exportado_em: new Date().toISOString(), comentarios: comments, resultados: results, anotacoes: notes[0] || null }, null, 2);
  return new Response(body, {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="simulador-dados-${stamp}.json"`,
      "Cache-Control": "no-store",
    },
  });
}
