import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { canonicalRedirect, htmlPage } from "@/lib/page";

export const dynamic = "force-dynamic";

/** O simulador só abre para quem entrou com Google. */
export async function GET(req: Request) {
  const go = canonicalRedirect(req, "/");
  if (go) return go;
  const me = await currentUser();
  if (!me) redirect("/entrar");
  return htmlPage("index.html");
}
