import type { NextAuthConfig } from "next-auth";

/**
 * Edge-safe half of the Auth.js config — no Prisma adapter, no Credentials
 * provider (both pull in Node-only code: pg, bcrypt). Next.js Middleware
 * runs on the Edge runtime by default, so it builds its own lightweight
 * `auth()` from just this config (see middleware.ts) purely to decode the
 * existing session JWT and read `role` off it — it never touches the
 * database. The full config with the adapter/provider lives in auth.ts and
 * is used everywhere else (Server Components, Route Handlers), which run
 * in the Node runtime.
 */
export const authConfig = {
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  providers: [],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.sub = user.id;
        token.role = user.role;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user && token.sub) session.user.id = token.sub;
      const role = token.role as typeof session.user.role | undefined;
      if (session.user && role) session.user.role = role;
      return session;
    },
  },
} satisfies NextAuthConfig;
