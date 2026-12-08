import { readFile } from "node:fs/promises";
import path from "node:path";

const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src https://fonts.gstatic.com",
  "img-src 'self' data: blob: https://*.googleusercontent.com",
  "connect-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'none'",
  "form-action 'self' https://accounts.google.com",
].join("; ");

export async function htmlPage(file: string): Promise<Response> {
  const html = await readFile(path.join(process.cwd(), "simulador", file), "utf8");
  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "Content-Security-Policy": CSP,
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "same-origin",
    },
  });
}

/** Na Vercel o login usa o endereço aberto; manda sempre para o domínio oficial (NEXTAUTH_URL). */
export function canonicalRedirect(req: Request, path: string): Response | null {
  const base = process.env.NEXTAUTH_URL;
  if (!base) return null;
  let want: URL;
  try { want = new URL(base); } catch { return null; }
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host") || "";
  if (!host || host === want.host || host.startsWith("localhost")) return null;
  return Response.redirect(new URL(path, want).toString(), 307);
}
