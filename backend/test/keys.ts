import { createSign, generateKeyPairSync } from 'node:crypto';

/** A throwaway key pair stands in for center-cms: the app under test trusts only the public half. */
const pair = generateKeyPairSync('rsa', { modulusLength: 2048 });

export const publicKeyB64 = Buffer.from(pair.publicKey.export({ type: 'spki', format: 'pem' })).toString('base64');

const b64url = (value: object | Buffer) => Buffer.from(Buffer.isBuffer(value) ? value : JSON.stringify(value)).toString('base64url');

type MintOptions = { aud?: string; iss?: string; brands?: string[]; expiresInSeconds?: number };

/** A token shaped like the ones center-cms signs (see center-cms/lib/session.ts). */
export function mintToken({ aud = 'savana', iss = 'center-cms', brands = ['savana'], expiresInSeconds = 3600 }: MintOptions = {}): string {
  const now = Math.floor(Date.now() / 1000);
  const signingInput = `${b64url({ alg: 'RS256', typ: 'JWT' })}.${b64url({ sub: '1', email: 'tester@example.com', name: 'Tester', brands, iss, aud, iat: now, exp: now + expiresInSeconds })}`;
  const signature = createSign('RSA-SHA256').update(signingInput).sign(pair.privateKey);
  return `${signingInput}.${b64url(signature)}`;
}
