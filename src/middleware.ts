import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "./auth.config";

// Edge-safe auth instance built from the Prisma/bcrypt-free half of the
// config — see auth.config.ts. This only decodes the existing session JWT.
const { auth } = NextAuth(authConfig);

const ADMIN_ROLES = new Set(["SUPER_ADMIN", "ADMIN", "MANAGER", "SUPPORT"]);

export default auth((req) => {
  const { pathname } = req.nextUrl;
  if (!pathname.startsWith("/admin")) return NextResponse.next();

  const session = req.auth;

  if (!session?.user) {
    const url = new URL("/login", req.nextUrl.origin);
    url.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(url);
  }

  if (!ADMIN_ROLES.has(session.user.role)) {
    return NextResponse.redirect(new URL("/", req.nextUrl.origin));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/admin/:path*"],
};
