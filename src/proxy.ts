import { NextRequest, NextResponse } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

export function proxy(req: NextRequest) {
  const cookie = getSessionCookie(req);
  const { pathname } = req.nextUrl;

  const isPrivate =
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/operator") ||
    pathname.startsWith("/admin");

  if (isPrivate && !cookie) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  if ((pathname === "/login" || pathname === "/register") && cookie) {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/operator/:path*",
    "/admin/:path*",
    "/login",
    "/register",
  ],
};