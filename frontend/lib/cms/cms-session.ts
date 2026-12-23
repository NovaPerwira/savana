import { createPublicKey, verify } from "node:crypto";

// Server only. Imported by the route handler and the panel layout, never by client components.

/** Cookie that proves to this site that the user came through center-cms. httpOnly, so scripts cannot read it. */
export const CMS_COOKIE = "savana_cms_session";

const BRAND = "savana";

/** Local-testing switch (`NEXT_PUBLIC_AUTH_DISABLED=true`): the panel opens without a center-cms sign-in. Never on in production. */
export const AUTH_DISABLED = process.env.NEXT_PUBLIC_AUTH_DISABLED === "true" && process.env.NODE_ENV !== "production";

/**
 * Checks a center-cms token the same way the Savana API does: RS256 signature with the center
 * public key, issuer `center-cms`, audience `savana`, not expired, and `savana` in the `brands` claim.
 */
export function verifyCenterToken(token: string): boolean {
  try {
    const [header, payload, signature] = token.split(".");
    if (!header || !payload || !signature) return false;

    const pem = Buffer.from(process.env.CENTER_CMS_PUBLIC_KEY_B64 ?? "", "base64").toString("utf8");
    if (!pem) return false;

    const alg = JSON.parse(Buffer.from(header, "base64url").toString()).alg;
    if (alg !== "RS256") return false;

    const valid = verify("sha256", Buffer.from(`${header}.${payload}`), createPublicKey(pem), Buffer.from(signature, "base64url"));
    if (!valid) return false;

    const claims = JSON.parse(Buffer.from(payload, "base64url").toString());
    const now = Math.floor(Date.now() / 1000);
    return (
      claims.iss === "center-cms" &&
      claims.aud === BRAND &&
      typeof claims.exp === "number" &&
      claims.exp > now &&
      Array.isArray(claims.brands) &&
      claims.brands.includes(BRAND)
    );
  } catch {
    return false;
  }
}
