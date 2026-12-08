import { NextResponse } from "next/server";
import { currentUser, type Me } from "./auth";

export const KINDS = ["pergunta", "sugestao", "informacao", "comentario"];

export const DECS = ["comp", "leg", "ver", "cod", "ds", "car", "seg", "geral"];

export const json = (data: unknown, status = 200) =>
  NextResponse.json(data, { status, headers: { "Cache-Control": "no-store" } });

export async function requireUser(): Promise<Me | Response> {
  const me = await currentUser();
  if (!me) return json({ error: "Entre com sua conta Google." }, 401);
  return me;
}

/** Bloqueia chamadas de outros sites e exige JSON nas alterações. */
export function sameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
  if (!origin || !host) return false;
  try { return new URL(origin).host === host; } catch { return false; }
}

export async function readJson(req: Request, max = 20000): Promise<any | null> {
  if (!(req.headers.get("content-type") || "").includes("application/json")) return null;
  const text = await req.text();
  if (text.length > max) return null;
  try { return JSON.parse(text); } catch { return null; }
}

export const str = (v: unknown, max: number) =>
  typeof v === "string" ? v.slice(0, max) : "";

/** Estado do simulador: só ids curtos de decisão e opção. */
export function cleanState(v: unknown): Record<string, string> | null {
  if (!v || typeof v !== "object") return null;
  const out: Record<string, string> = {};
  for (const k of DECS) {
    if (k === "geral") continue;
    const x = (v as Record<string, unknown>)[k];
    if (typeof x !== "string" || !/^[a-z]{1,12}$/.test(x)) return null;
    out[k] = x;
  }
  return out;
}

export function cleanNotes(v: unknown): { dec: Record<string, string>; geral: string } {
  const src = (v && typeof v === "object" ? v : {}) as { dec?: Record<string, unknown>; geral?: unknown };
  const dec: Record<string, string> = {};
  for (const k of DECS) {
    if (k === "geral") continue;
    const t = str(src.dec?.[k], 2000);
    if (t.trim()) dec[k] = t;
  }
  return { dec, geral: str(src.geral, 4000) };
}
