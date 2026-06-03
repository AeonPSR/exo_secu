import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../middleware/auth.js";

export const usersRouter = Router();

usersRouter.get("/", requireAuth, async (req, res) => {
  if (!req.user!.isAdmin) {
    res.status(403).json({ message: "Forbidden" });
    return;
  }
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" }
  });
  res.json(users);
});

usersRouter.get("/:id", requireAuth, async (req, res) => {
  const requestedId = Number(req.params.id);
  if (!Number.isInteger(requestedId) || requestedId <= 0) {
    res.status(400).json({ message: "Invalid id" });
    return;
  }
  if (!req.user!.isAdmin && req.user!.id !== requestedId) {
    res.status(403).json({ message: "Forbidden" });
    return;
  }
  const user = await prisma.user.findUnique({
    where: { id: requestedId },
    include: {
      vehicles: true,
      orders: { include: { vehicle: true } }
    }
  });
  if (!user) {
    res.status(404).json({ message: "User not found" });
    return;
  }
  res.json(user);
});

usersRouter.put("/:id", requireAuth, async (req, res) => {
  const requestedId = Number(req.params.id);
  if (!Number.isInteger(requestedId) || requestedId <= 0) {
    res.status(400).json({ message: "Invalid id" });
    return;
  }
  if (!req.user!.isAdmin && req.user!.id !== requestedId) {
    res.status(403).json({ message: "Forbidden" });
    return;
  }
  const { displayName, phone } = req.body;
  const adminFields = req.user!.isAdmin
    ? { role: req.body.role, internalNote: req.body.internalNote }
    : {};
  const user = await prisma.user.update({
    where: { id: requestedId },
    data: { displayName, phone, ...adminFields }
  });
  res.json(user);
});
