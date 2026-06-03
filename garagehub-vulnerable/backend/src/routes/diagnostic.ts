import { execFile } from "node:child_process";
import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";

export const diagnosticRouter = Router();

const VALID_HOST = /^[a-zA-Z0-9.\-]+$/;

diagnosticRouter.post("/ping", requireAuth, async (req, res) => {
  const host = String(req.body.host || "127.0.0.1");

  if (!VALID_HOST.test(host)) {
    res.status(400).json({ message: "Invalid host" });
    return;
  }

  const args = process.platform === "win32" ? ["-n", "1", host] : ["-c", "1", host];

  execFile("ping", args, { timeout: 5000 }, (error, stdout, stderr) => {
    res.json({
      output: stdout,
      error: error ? String(error) : "",
      stderr
    });
  });
});
