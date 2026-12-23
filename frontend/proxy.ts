import { NextResponse, type NextRequest } from "next/server";
import { AUTH_DISABLED, CMS_COOKIE, verifyCenterToken } from "@/lib/cms/cms-session";

// Without a valid center-cms session the panel answers 404 before any of its HTML is sent.
// Only the callback and the session route stay open, so a user coming from center-cms can get in.
const OPEN_PATHS = ["/cms/auth/callback", "/cms/auth/session"];

export async function proxy(req: NextRequest) {
  if (req.nextUrl.pathname.startsWith("/blog/")) return articleGate(req);
  if (AUTH_DISABLED || OPEN_PATHS.includes(req.nextUrl.pathname)) return NextResponse.next();

  const token = req.cookies.get(CMS_COOKIE)?.value;
  if (token && verifyCenterToken(token)) return NextResponse.next();

  return new NextResponse("Not Found", { status: 404 });
}

/**
 * An article page for a slug the API does not know (or that is still a draft) answers 404 before the page
 * starts streaming, so the status code is right. If the API cannot be reached, the page decides.
 */
async function articleGate(req: NextRequest) {
  const slug = req.nextUrl.pathname.slice("/blog/".length);
  if (!slug || slug.includes("/")) return NextResponse.next();
  try {
    const api = (process.env.SAVANA_API_URL ?? "http://localhost:3100").replace(/\/$/, "");
    const res = await fetch(`${api}/blog/articles/slug/${encodeURIComponent(slug)}`, { cache: "no-store" });
    if (res.status === 404) return new NextResponse("Not Found", { status: 404 });
  } catch {
    // API down: fall through, the page shows its own error.
  }
  return NextResponse.next();
}

export const config = { matcher: ["/cms/:path*", "/blog/:slug"] };
