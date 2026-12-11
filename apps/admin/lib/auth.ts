// Minimal signed-cookie session for the single-password admin gate.
// Uses the Web Crypto API so it runs in both the edge runtime (middleware)
// and the Node.js runtime (server actions).

export const COOKIE_NAME = "mel_admin_session";
export const SESSION_MAX_AGE_SECONDS = 7 * 24 * 60 * 60; // 7 days

export function getAdminPassword(): string {
  return process.env.ADMIN_PASSWORD || "mel-admin";
}

function getSecret(): string {
  // Derived from the admin password so rotating the password invalidates
  // existing sessions. No separate secret to manage.
  return `${getAdminPassword()}::mel-admin-cookie-v1`;
}

async function hmacHex(payload: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(getSecret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(payload));
  return Array.from(new Uint8Array(signature))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/** Token format: "<expiresAtMs>.<hmac-sha256-hex>" */
export async function createSessionToken(): Promise<string> {
  const expiresAt = Date.now() + SESSION_MAX_AGE_SECONDS * 1000;
  const sig = await hmacHex(String(expiresAt));
  return `${expiresAt}.${sig}`;
}

export async function verifySessionToken(token: string | undefined): Promise<boolean> {
  if (!token) return false;
  const dot = token.indexOf(".");
  if (dot === -1) return false;
  const expiresAt = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  if (!/^\d+$/.test(expiresAt) || Number(expiresAt) < Date.now()) return false;
  const expected = await hmacHex(expiresAt);
  if (sig.length !== expected.length) return false;
  // Constant-time comparison.
  let diff = 0;
  for (let i = 0; i < expected.length; i++) {
    diff |= sig.charCodeAt(i) ^ expected.charCodeAt(i);
  }
  return diff === 0;
}
