import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";

export const debugRouter = Router();

debugRouter.get("/error", requireAuth, (req, res) => {
  if (!req.user?.isAdmin) {
    res.status(403).json({ message: "Forbidden" });
    return;
  }
  res.status(500).json({ message: "Debug error triggered" });
});
