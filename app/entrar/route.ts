import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { htmlPage } from "@/lib/page";

export const dynamic = "force-dynamic";

export async function GET() {
  if (await currentUser()) redirect("/");
  return htmlPage("entrar.html");
}
