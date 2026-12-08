import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { htmlPage } from "@/lib/page";

export const dynamic = "force-dynamic";

/** O simulador só abre para quem entrou com Google. */
export async function GET() {
  const me = await currentUser();
  if (!me) redirect("/entrar");
  return htmlPage("index.html");
}
