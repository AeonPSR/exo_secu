import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../middleware/auth.js";

export const ordersRouter = Router();

ordersRouter.get("/", requireAuth, async (req, res) => {
  const orders = await prisma.repairOrder.findMany({
    where: req.user!.isAdmin ? undefined : { userId: req.user!.id },
    include: {
      user: true,
      vehicle: true,
      comments: { include: { user: true }, orderBy: { createdAt: "asc" } }
    },
    orderBy: { createdAt: "desc" }
  });
  res.json(orders);
});

ordersRouter.get("/:id", requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ message: "Invalid id" });
    return;
  }
  const order = await prisma.repairOrder.findFirst({
    where: {
      id,
      ...(req.user!.isAdmin ? {} : { userId: req.user!.id })
    },
    include: {
      user: true,
      vehicle: true,
      comments: { include: { user: true }, orderBy: { createdAt: "asc" } }
    }
  });
  if (!order) {
    res.status(404).json({ message: "Order not found" });
    return;
  }
  res.json(order);
});

ordersRouter.post("/:id/comments", requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ message: "Invalid id" });
    return;
  }
  const comment = await prisma.comment.create({
    data: {
      orderId: id,
      userId: req.user!.id,
      content: req.body.content
    },
    include: { user: true }
  });
  res.status(201).json(comment);
});
