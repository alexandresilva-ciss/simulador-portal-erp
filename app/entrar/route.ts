import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { canonicalRedirect, htmlPage } from "@/lib/page";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const go = canonicalRedirect(req, "/entrar");
  if (go) return go;
  if (await currentUser()) redirect("/");
  return htmlPage("entrar.html");
}
