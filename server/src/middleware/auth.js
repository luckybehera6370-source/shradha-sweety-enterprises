import jwt from "jsonwebtoken";
import { AdminUser } from "../models/index.js";

export async function requireAdmin(req, res, next) {
  try {
    const token = req.cookies.adminToken;
    if (!token) return res.status(401).json({ message: "Administrator sign-in required." });
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const admin = await AdminUser.findById(payload.sub).select("_id role email");
    if (!admin || admin.role !== "admin") return res.status(401).json({ message: "Administrator session is invalid." });
    if (!["GET", "HEAD", "OPTIONS"].includes(req.method) && req.get("origin") !== process.env.CLIENT_ORIGIN) {
      return res.status(403).json({ message: "This administrator request did not come from the configured website." });
    }
    req.admin = admin;
    next();
  } catch (error) {
    if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
      return res.status(401).json({ message: "Administrator session has expired." });
    }
    next(error);
  }
}
