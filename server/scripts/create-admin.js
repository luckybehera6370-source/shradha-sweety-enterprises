import "dotenv/config";
import bcrypt from "bcryptjs";
import { connectDatabase } from "../src/config/db.js";
import { AdminUser } from "../src/models/index.js";

const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD;

if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  console.error("Set ADMIN_EMAIL to a valid administrator email address.");
  process.exitCode = 1;
} else if (!password || password.length < 14) {
  console.error("Set ADMIN_PASSWORD to a unique password of at least 14 characters.");
  process.exitCode = 1;
} else {
  try {
    await connectDatabase();
    if (await AdminUser.exists({ email })) {
      throw new Error("An administrator with that email already exists.");
    }
    const passwordHash = await bcrypt.hash(password, 12);
    await AdminUser.create({ email, passwordHash });
    console.info(`Administrator ${email} created.`);
  } catch (error) {
    console.error("Unable to create administrator:", error.message);
    process.exitCode = 1;
  } finally {
    const mongoose = await import("mongoose");
    await mongoose.default.disconnect();
  }
}

