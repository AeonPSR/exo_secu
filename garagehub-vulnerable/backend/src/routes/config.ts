import { Router } from "express";

export const configRouter = Router();

configRouter.get("/public", (_req, res) => {
  res.json({
    appName: "GarageHub",
    version: "1.0.0"
  });
});
