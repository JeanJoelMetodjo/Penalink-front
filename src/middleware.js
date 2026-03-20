import { NextResponse } from "next/server";

export function middleware(request) {
  const { pathname } = request.nextUrl;
  const token        = request.cookies.get("access_token")?.value;
  const role         = request.cookies.get("user_role")?.value;

  // Rediriger les admins de /documentation et /cas-pratiques vers leurs pages admin
  if (role === "admin") {
    if (pathname === "/documentation") {
      return NextResponse.redirect(new URL("/admin/documents", request.url));
    }
    if (pathname === "/cas-pratiques") {
      return NextResponse.redirect(new URL("/admin/cas-pratiques", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/documentation", "/cas-pratiques"],
};