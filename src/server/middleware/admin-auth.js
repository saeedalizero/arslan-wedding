const encoder = new TextEncoder();
const SESSION_LIFETIME_SECONDS = 8 * 60 * 60;

function toBase64Url(value) {
  const bytes = typeof value === "string" ? encoder.encode(value) : value;
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}

function fromBase64Url(value) {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
  const binary = atob(padded);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

function getSigningKey(secret) {
  return crypto.subtle.importKey("raw", encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}

export function getServerEnv(context, name) {
  if (context.env && context.env[name] !== undefined) return context.env[name];
  if (typeof process !== "undefined" && process.env) return process.env[name];
  return undefined;
}

export async function verifyAdminPassword(input, expected) {
  const [leftDigest, rightDigest] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(input)),
    crypto.subtle.digest("SHA-256", encoder.encode(expected)),
  ]);
  const left = new Uint8Array(leftDigest);
  const right = new Uint8Array(rightDigest);
  let difference = 0;
  for (let index = 0; index < left.length; index += 1) {
    difference |= left[index] ^ right[index];
  }
  return difference === 0;
}

export async function createAdminSessionToken(secret) {
  const now = Math.floor(Date.now() / 1000);
  const payload = toBase64Url(JSON.stringify({
    sub: "admin",
    scope: "wishes:moderate",
    iat: now,
    exp: now + SESSION_LIFETIME_SECONDS,
  }));
  const signature = await crypto.subtle.sign(
    "HMAC", await getSigningKey(secret), encoder.encode(payload),
  );
  return {
    token: `${payload}.${toBase64Url(new Uint8Array(signature))}`,
    expiresIn: SESSION_LIFETIME_SECONDS,
  };
}

export async function verifyAdminSessionToken(token, secret) {
  if (!token || !secret) return false;
  const [payloadPart, signaturePart, extraPart] = token.split(".");
  if (!payloadPart || !signaturePart || extraPart) return false;
  try {
    const validSignature = await crypto.subtle.verify(
      "HMAC", await getSigningKey(secret), fromBase64Url(signaturePart),
      encoder.encode(payloadPart),
    );
    if (!validSignature) return false;
    const payload = JSON.parse(
      new TextDecoder().decode(fromBase64Url(payloadPart)),
    );
    return payload.sub === "admin" &&
      payload.scope === "wishes:moderate" &&
      Number.isFinite(payload.exp) &&
      payload.exp > Math.floor(Date.now() / 1000);
  } catch {
    return false;
  }
}

export async function requireAdmin(context, next) {
  const secret = getServerEnv(context, "ADMIN_SESSION_SECRET");
  if (!secret || secret.length < 32) {
    return context.json({ success: false, error: "Admin authentication is not configured" }, 503);
  }
  const authorization = context.req.header("authorization") || "";
  const token = authorization.startsWith("Bearer ") ? authorization.slice(7).trim() : "";
  if (!(await verifyAdminSessionToken(token, secret))) {
    return context.json({ success: false, error: "Authentication required" }, 401);
  }
  return next();
}
