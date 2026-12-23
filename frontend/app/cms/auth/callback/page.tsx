"use client";

import { useEffect, useState } from "react";
import { goToLogin, setToken } from "@/lib/cms/session";

/** How long the session request may take before the page stops waiting and says so. */
const EXCHANGE_TIMEOUT_MS = 10_000;

/**
 * center-cms sends the browser here as /cms/auth/callback#token=<jwt> after the user picked this CMS.
 * The token is kept for this panel only; every API call is then checked against center-cms's public key.
 */
export default function AuthCallback() {
  const [failure, setFailure] = useState<string | null>(null);

  useEffect(() => {
    const token = new URLSearchParams(window.location.hash.slice(1)).get("token");
    if (!token) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-off result of reading the address bar
      setFailure("No token in the address");
      return;
    }

    const controller = new AbortController();
    let cleanedUp = false;
    const timer = window.setTimeout(() => controller.abort(), EXCHANGE_TIMEOUT_MS);
    // The server checks the token and sets the httpOnly session cookie that opens /cms.
    fetch("/cms/auth/session", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token }),
      signal: controller.signal,
    })
      .then((res) => {
        if (!res.ok) throw new Error(res.status === 401 ? "The server rejected the token (401)" : `The server answered ${res.status}`);
        setToken(token);
        // Drop the token from the address bar and history before entering the panel.
        window.location.replace("/cms");
      })
      .catch((err: unknown) => {
        if (cleanedUp) return; // React re-ran the effect (Strict Mode); the newer run reports for itself
        const timedOut = err instanceof DOMException && err.name === "AbortError";
        setFailure(timedOut ? `No answer from ${window.location.origin} after ${EXCHANGE_TIMEOUT_MS / 1000} s` : err instanceof Error ? err.message : "Unknown error");
      })
      .finally(() => window.clearTimeout(timer));

    return () => {
      cleanedUp = true;
      window.clearTimeout(timer);
      controller.abort();
    };
  }, []);

  if (failure === null) return <p className="p-8 text-stone-600">Signing you in…</p>;
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-3 p-8 text-center">
      <p className="text-stone-700">Sign-in could not be completed.</p>
      <p className="max-w-md text-sm text-stone-500">{failure}</p>
      <button type="button" onClick={goToLogin} className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-medium text-white hover:bg-amber-600">
        Sign in via Center CMS
      </button>
    </main>
  );
}
