import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { signToken, verifyPassword } from "../lib/auth.js";
import { requireAuth } from "../middleware/auth.js";

export const authRouter = Router();

// Simple in-memory rate limiter: max 10 login attempts per IP per 15 minutes
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const record = loginAttempts.get(ip);
  if (!record || record.resetAt < now) {
    loginAttempts.set(ip, { count: 1, resetAt: now + 15 * 60 * 1000 });
    return false;
  }
  if (record.count >= 10) return true;
  record.count++;
  return false;
}

authRouter.post("/login", async (req, res) => {
  const ip = req.ip || "unknown";
  if (isRateLimited(ip)) {
    res.status(429).json({ message: "Too many attempts, please try again later" });
    return;
  }

  const { email, password } = req.body;
  const user = await prisma.user.findUnique({ where: { email } });

  // Generic message to prevent user enumeration
  if (!user || !verifyPassword(password, user.passwordHash)) {
    res.status(401).json({ message: "Invalid credentials" });
    return;
  }

  const token = signToken({
    id: user.id,
    email: user.email,
    role: user.role,
    isAdmin: user.isAdmin
  });

  res.cookie("token", token, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 1000 // 1 hour
  });

  res.json({ user });
});

authRouter.post("/logout", (_req, res) => {
  res.clearCookie("token", { httpOnly: true, sameSite: "strict" });
  res.json({ message: "Logged out" });
});

authRouter.get("/me", requireAuth, async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.user!.id } });
  res.json(user);
});

authRouter.put("/me", requireAuth, async (req, res) => {
  const { displayName, phone } = req.body;
  const user = await prisma.user.update({
    where: { id: req.user!.id },
    data: { displayName, phone }
  });
  res.json(user);
});
