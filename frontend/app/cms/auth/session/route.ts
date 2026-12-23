import { NextResponse } from "next/server";
import { CMS_COOKIE, verifyCenterToken } from "@/lib/cms/cms-session";

/**
 * Called once by the callback page with the token from center-cms. Only a token that passes
 * verification becomes the httpOnly cookie that opens the panel. Anything else gets a 401.
 */
export async function POST(req: Request) {
  const { token } = (await req.json().catch(() => ({}))) as { token?: string };
  if (!token || !verifyCenterToken(token)) return NextResponse.json({ error: "Invalid sign-in" }, { status: 401 });

  const res = NextResponse.json({ ok: true });
  res.cookies.set(CMS_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.COOKIE_SECURE ? process.env.COOKIE_SECURE === "true" : process.env.NODE_ENV === "production",
    path: "/cms",
    maxAge: 8 * 3600,
  });
  return res;
}
