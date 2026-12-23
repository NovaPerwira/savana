import { useSyncExternalStore } from "react";

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3100";

/** Login lives in center-cms; this panel only keeps the token center-cms issues for Savana. */
export const CENTER_URL = process.env.NEXT_PUBLIC_CENTER_CMS_URL ?? "http://localhost:3200";

/** Local-testing switch (`NEXT_PUBLIC_AUTH_DISABLED=true`): no sign-in is asked for. Never on in production. */
export const AUTH_DISABLED = process.env.NEXT_PUBLIC_AUTH_DISABLED === "true" && process.env.NODE_ENV !== "production";

/** Sends the browser to the center-cms login; after signing in it comes straight back with a token. */
export function goToLogin() {
  // center-cms is a separate app on its own origin, so a full-page navigation is required (router.push can't leave the app).
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  window.location.assign(`${CENTER_URL}/login?brand=savana`);
}

const TOKEN_KEY = "savana_admin_token";

export const getToken = (): string | null => (typeof window === "undefined" ? null : localStorage.getItem(TOKEN_KEY));

export function setToken(token: string | null) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

const noopSubscribe = () => () => {};

/** False during server render and hydration, true once the browser can read the token. No effect or setState needed. */
export const useIsClient = () => useSyncExternalStore(noopSubscribe, () => true, () => false);

/** Name of the signed-in user, read from the token's claims (the token is already checked by the API). */
export function sessionName(): string {
  const token = getToken();
  if (!token) return "";
  try {
    const claims = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
    return String(claims.name || claims.email || "");
  } catch {
    return "";
  }
}

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

/** Photo path for previews. `/storage/...` is rewritten to the API by this site, so every path works as-is. */
export function fileUrl(path: string | null | undefined): string {
  return path ?? "";
}

async function request<T>(path: string, init: RequestInit): Promise<T> {
  const token = getToken();
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...init.headers },
  });

  if (res.status === 401) {
    setToken(null);
    goToLogin();
    throw new ApiError("Session expired", 401);
  }
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as { message?: string | string[] } | null;
    const message = Array.isArray(body?.message) ? body.message.join(", ") : (body?.message ?? `Request failed (${res.status})`);
    throw new ApiError(message, res.status);
  }
  return (await res.json()) as T;
}

export const api = {
  get: <T>(path: string) => request<T>(path, {}),
  send: <T>(method: "POST" | "PATCH" | "DELETE", path: string, body?: unknown) =>
    request<T>(path, {
      method,
      headers: body === undefined ? {} : { "content-type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    }),
  upload: <T>(file: File, fields: Record<string, string> = {}) => {
    const form = new FormData();
    form.append("file", file);
    for (const [key, value] of Object.entries(fields)) form.append(key, value);
    return request<T>("/admin/media-assets/upload", { method: "POST", body: form });
  },
};

export type MediaAsset = {
  id: number;
  file_path: string;
  alt_text: string | null;
  tag: string | null;
  show_in_gallery: boolean;
};
