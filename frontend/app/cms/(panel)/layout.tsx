import { Suspense } from "react";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Shell } from "@/components/cms/Shell";
import { AUTH_DISABLED, CMS_COOKIE, verifyCenterToken } from "@/lib/cms/cms-session";

// Everything under /cms except /cms/auth/callback needs a center-cms session. Without one the panel
// answers 404, so it does not reveal that it exists. The Suspense boundary keeps the cookie read out of the static shell.
export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={null}>
      <CmsGate>
        <Shell>{children}</Shell>
      </CmsGate>
    </Suspense>
  );
}

async function CmsGate({ children }: { children: React.ReactNode }) {
  // The check depends on the request (cookie and current time), so it must never be prerendered.
  await connection();
  if (AUTH_DISABLED) return children;
  const token = (await cookies()).get(CMS_COOKIE)?.value;
  if (!token || !verifyCenterToken(token)) notFound();
  return children;
}
