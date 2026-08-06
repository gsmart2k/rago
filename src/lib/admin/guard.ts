import "server-only";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import type { Session } from "next-auth";

export const ADMIN_ROLES = ["SUPER_ADMIN", "ADMIN", "MANAGER", "SUPPORT"] as const;
export type AdminRole = (typeof ADMIN_ROLES)[number];

export function isAdminRole(role: string | undefined): role is AdminRole {
  return !!role && (ADMIN_ROLES as readonly string[]).includes(role);
}

export function isSuperAdmin(role: string | undefined): boolean {
  return role === "SUPER_ADMIN";
}

/**
 * Server Component / Route Handler guard. Middleware (src/middleware.ts)
 * already blocks unauthorized requests to /admin, but every admin page and
 * mutation calls this too — defense in depth, since middleware alone can't
 * be trusted for authorization in a Server Actions / route-handler world.
 */
export async function requireAdmin(): Promise<Session> {
  const session = await auth();
  if (!session?.user || !isAdminRole(session.user.role)) {
    redirect("/login");
  }
  return session;
}

export async function requireSuperAdmin(): Promise<Session> {
  const session = await requireAdmin();
  if (!isSuperAdmin(session.user.role)) {
    redirect("/admin");
  }
  return session;
}
