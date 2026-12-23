"use client";

import { useEffect } from "react";

/**
 * Tells the API an article was read (the "Reads" column in the CMS). Once per article per browser session,
 * and failures are ignored: reading must never break because of the counter.
 */
export function ViewCounter({ slug }: { slug: string }) {
  useEffect(() => {
    const key = `viewed:${slug}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {
      // Storage blocked: count it anyway.
    }
    fetch(`/api/blog/articles/slug/${encodeURIComponent(slug)}/view`, { method: "POST", keepalive: true }).catch(() => {});
  }, [slug]);

  return null;
}
