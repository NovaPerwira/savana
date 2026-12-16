/**
 * Application settings, read from the environment in one place (Notion: `src/config/`).
 * Environment variables are loaded by `env.ts`, which main.ts imports first.
 */
export const BRAND = 'savana';

export function appConfig() {
  return {
    brand: BRAND,
    port: Number(process.env.PORT ?? 3100),
    corsOrigins: (process.env.CORS_ORIGINS ?? '').split(',').map((o) => o.trim()).filter(Boolean),
    uploadsDir: process.env.UPLOADS_DIR ?? './uploads',
    /** Private files (the Google service account key and the traffic settings). Never served over HTTP. */
    dataDir: process.env.DATA_DIR ?? './data',
    /** Where logins and the user list come from. */
    centerCmsUrl: (process.env.CENTER_CMS_URL ?? 'http://localhost:3200').replace(/\/$/, ''),
    /** Public key of center-cms: the only thing needed to verify its tokens. */
    centerPublicKey(): string {
      const b64 = process.env.CENTER_CMS_PUBLIC_KEY_B64;
      if (!b64) throw new Error('CENTER_CMS_PUBLIC_KEY_B64 is not set: put the public key of center-cms in .env');
      return Buffer.from(b64, 'base64').toString('utf8');
    },
  };
}
