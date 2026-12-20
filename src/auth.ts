import "server-only";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { env } from "@/lib/env/server-env";
import { lifetime } from "@/features/auth/server/factor";
import { authorize, refresh, logout } from "@/features/auth/server/session";
// Credentials uses Auth.js encrypted cookies. Only the database grants access.
export const { handlers, auth } = NextAuth({
  secret: env.AUTH_SECRET,
  trustHost: true,
  useSecureCookies: env.NEXT_PUBLIC_SITE_URL.startsWith("https:"),
  session: { strategy: "jwt", maxAge: lifetime },
  pages: { signIn: "/admin/login" },
  providers: [
    Credentials({
      credentials: { username: {}, password: {}, code: {} },
      authorize,
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user && "sid" in user && "version" in user)
        return { sub: user.id, sid: user.sid, version: user.version };
      if (
        !token.sub ||
        typeof token.sid !== "string" ||
        typeof token.version !== "number"
      )
        return null;
      return (await refresh(token.sid, token.sub, token.version))
        ? token
        : null;
    },
    session({ session, token }) {
      session.user.id = token.sub!;
      return { ...session, version: token.version };
    },
    redirect({ url }) {
      const base = env.NEXT_PUBLIC_SITE_URL;
      return url === "/admin/login" || url === base + "/admin/login"
        ? base + "/admin/login"
        : base + "/admin";
    },
  },
  events: {
    async signOut(event) {
      if (!("token" in event)) return;
      const t = event.token;
      if (t?.sub && typeof t.sid === "string" && typeof t.version === "number")
        await logout(t.sid, t.sub, t.version);
    },
  },
  logger: {
    error(error) {
      console.warn("Authentication event", error.name);
    },
  },
});
