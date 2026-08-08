/**
 * jwt.ts
 * Sign and verify JWTs using a symmetric HS256 key stored in Azure Key Vault.
 *
 * Secret name in Key Vault: "megamart-jwt-secret"
 * Override locally via env var JWT_SECRET (dev convenience — never in prod).
 */

import { SignJWT, jwtVerify, type JWTPayload } from "jose";
import { getSecret } from "./keyvault.js";

const SECRET_NAME = "megamart-jwt-secret";
const ISSUER = "megamart-api";
const AUDIENCE = "megamart-pos";
const EXPIRY = "8h"; // One cashier shift

export interface MegamartJwtPayload extends JWTPayload {
  sub: string;   // user.id
  role: "cashier" | "manager" | "admin";
}

async function getSigningKey(): Promise<Uint8Array> {
  // Local dev escape hatch — keep this out of production
  if (process.env.JWT_SECRET) {
    return new TextEncoder().encode(process.env.JWT_SECRET);
  }
  const secret = await getSecret(SECRET_NAME);
  return new TextEncoder().encode(secret);
}

export async function signToken(
  payload: Pick<MegamartJwtPayload, "sub" | "role">
): Promise<string> {
  const key = await getSigningKey();
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setIssuer(ISSUER)
    .setAudience(AUDIENCE)
    .setExpirationTime(EXPIRY)
    .sign(key);
}

export async function verifyToken(token: string): Promise<MegamartJwtPayload> {
  const key = await getSigningKey();
  const { payload } = await jwtVerify(token, key, {
    issuer: ISSUER,
    audience: AUDIENCE,
  });
  return payload as MegamartJwtPayload;
}
