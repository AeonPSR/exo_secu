import express from "express";
import cors from "cors";
import { authRouter } from "./routes/auth.js";
import { usersRouter } from "./routes/users.js";
import { vehiclesRouter } from "./routes/vehicles.js";
import { ordersRouter } from "./routes/orders.js";
import { searchRouter } from "./routes/search.js";
import { diagnosticRouter } from "./routes/diagnostic.js";
import { debugRouter } from "./routes/debug.js";
import { configRouter } from "./routes/config.js";

export const app = express();

const allowedOrigin = process.env.FRONTEND_URL || "http://localhost:3000";
app.use(cors({ origin: allowedOrigin, credentials: true }));
app.use(express.json());

// Security headers (replaces Helmet for this project)
app.use((_req, res, next) => {
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Content-Security-Policy", "default-src 'self'");
  next();
});

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "garagehub-api" });
});

app.use("/api/auth", authRouter);
app.use("/api/users", usersRouter);
app.use("/api/vehicles", vehiclesRouter);
app.use("/api/orders", ordersRouter);
app.use("/api/search", searchRouter);
app.use("/api/diagnostic", diagnosticRouter);
app.use("/api/debug", debugRouter);
app.use("/api/config", configRouter);

// Global error handler — never expose stack traces to the client
app.use((_err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  res.status(500).json({ message: "An internal error occurred" });
});
