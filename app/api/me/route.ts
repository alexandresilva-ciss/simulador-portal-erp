import { json, requireUser } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function GET() {
  const me = await requireUser();
  if (me instanceof Response) return me;
  return json({ email: me.email, name: me.name, image: me.image, admin: me.admin });
}
