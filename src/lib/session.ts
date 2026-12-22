import { auth } from "./auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export async function requireRole(allowed: string[]) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");

  const user = session.user as any;
  if (user.isActive === false) redirect("/access-denied");
  if (!allowed.includes(user.role)) redirect("/unauthorized");

  return session;
}