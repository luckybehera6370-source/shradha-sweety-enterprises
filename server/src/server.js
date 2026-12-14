import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { rateLimit } from "express-rate-limit";
import { connectDatabase } from "./config/db.js";
import api from "./routes/api.js";
import { errorHandler, notFound } from "./middleware/errors.js";

const app = express();
app.disable("x-powered-by");
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5173", credentials: true }));
app.use(express.json({ limit: "100kb" }));
app.use((req, res, next) => {
  if (Array.isArray(req.body) || (req.body !== undefined && (req.body === null || typeof req.body !== "object"))) {
    return res.status(400).json({ message: "Request body must be a JSON object." });
  }
  if (req.body === undefined) req.body = {};
  next();
});
app.use(cookieParser());
app.use("/api", rateLimit({ windowMs: 15 * 60 * 1000, limit: 180, standardHeaders: "draft-7", legacyHeaders: false }));
app.get("/api/health", (req, res) => res.json({ status: "ok" }));
app.use("/api", api);
app.use(notFound);
app.use(errorHandler);

const port = Number(process.env.PORT) || 5000;
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.error("JWT_SECRET must be configured with at least 32 characters.");
  process.exit(1);
}
connectDatabase().then(() => {
  app.listen(port, () => console.info(`API listening on port ${port}.`));
}).catch(error => {
  console.error("Unable to start API:", error.message);
  process.exitCode = 1;
});
