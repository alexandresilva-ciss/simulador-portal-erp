import type { NextAuthOptions } from "next-auth";
import { getServerSession } from "next-auth";
import GoogleProvider from "next-auth/providers/google";

const list = (v?: string) =>
  (v || "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);

export const ADMIN_EMAILS = list(process.env.ADMIN_EMAILS);
const ALLOWED_DOMAINS = list(process.env.ALLOWED_DOMAINS);
const ALLOWED_EMAILS = list(process.env.ALLOWED_EMAILS);

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
    }),
  ],
  session: { strategy: "jwt", maxAge: 60 * 60 * 12 },
  pages: { signIn: "/entrar", error: "/entrar" },
  callbacks: {
    async signIn({ profile }) {
      const p = profile as { email?: string; email_verified?: boolean } | undefined;
      const email = (p?.email || "").toLowerCase();
      if (!email || p?.email_verified !== true) return false;
      if (ADMIN_EMAILS.includes(email) || ALLOWED_EMAILS.includes(email)) return true;
      if (ALLOWED_DOMAINS.length === 0 && ALLOWED_EMAILS.length === 0) return true;
      const domain = email.split("@")[1];
      return ALLOWED_DOMAINS.includes(domain);
    },
  },
};

export type Me = { email: string; name: string; image: string; admin: boolean };

export async function currentUser(): Promise<Me | null> {
  const s = await getServerSession(authOptions);
  const email = s?.user?.email?.toLowerCase();
  if (!email) return null;
  return {
    email,
    name: s?.user?.name || email.split("@")[0],
    image: s?.user?.image || "",
    admin: ADMIN_EMAILS.includes(email),
  };
}
