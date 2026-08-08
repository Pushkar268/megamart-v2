import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Routes that don't require a session cookie
const PUBLIC_PATHS = ["/login", "/api/auth/session"];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isPublic = PUBLIC_PATHS.some((p) => pathname.startsWith(p));
  if (isPublic) return NextResponse.next();

  const session = request.cookies.get("mm_session");
  if (!session) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    // Protect everything except _next internals and static files
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
