import jwt from "jsonwebtoken";
import { scryptSync, randomBytes, timingSafeEqual } from "crypto";

export type AuthUser = {
  id: number;
  email: string;
  role: string;
  isAdmin: boolean;
};

const secret = process.env.JWT_SECRET || "garagehub-dev-secret-change-me";
if (!process.env.JWT_SECRET) {
  console.warn("[security] JWT_SECRET not set — using insecure default. Set JWT_SECRET in .env.");
}

export function signToken(user: AuthUser) {
  return jwt.sign(user, secret, { expiresIn: "1h" });
}

export function verifyToken(token: string) {
  return jwt.verify(token, secret) as AuthUser;
}

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const hashBuffer = Buffer.from(hash, "hex");
  const derivedHash = scryptSync(password, salt, 64);
  return timingSafeEqual(hashBuffer, derivedHash);
}
