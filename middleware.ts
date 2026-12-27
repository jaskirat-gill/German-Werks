import { AFFILIATE_COOKIE, normalizeAffiliateCode } from "lib/commerce/affiliate-code";
import { NextResponse, type NextRequest } from "next/server";

/** Remembers the affiliate from a ?ref=CODE link for 30 days. The code is checked when it is used. */
export function middleware(request: NextRequest) {
  const response = NextResponse.next();
  const code = normalizeAffiliateCode(request.nextUrl.searchParams.get("ref"));
  if (/^[A-Z0-9_-]{3,30}$/.test(code)) {
    response.cookies.set(AFFILIATE_COOKIE, code, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
  }
  return response;
}

export const config = {
  matcher: [{ source: "/((?!api|admin|_next|stripe).*)", has: [{ type: "query", key: "ref" }] }],
};
