import "dotenv/config";
import mongoose from "mongoose";
import { connectDatabase } from "../src/config/db.js";
import { Product } from "../src/models/index.js";

const demonstrations = [
  {
    name: "Water purifier — add verified model",
    category: "Water purifier",
    description: "Demonstration listing. Replace with an approved product name, verified specifications and current price before launch.",
    specifications: [],
    price: null,
    offerPrice: null,
    stock: 0,
    enquiryOnly: true,
    active: true,
    demonstration: true
  },
  {
    name: "Replacement filter — add verified model",
    category: "Filter",
    description: "Demonstration listing. Confirm compatibility, product details and availability with the business.",
    specifications: [],
    price: null,
    offerPrice: null,
    stock: 0,
    enquiryOnly: true,
    active: true,
    demonstration: true
  }
];

try {
  await connectDatabase();
  for (const product of demonstrations) {
    await Product.updateOne(
      { name: product.name },
      { $setOnInsert: product },
      { upsert: true }
    );
  }
  console.info("Demonstration catalogue entries are ready. They contain no invented prices or specifications.");
} catch (error) {
  console.error("Unable to seed catalogue:", error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}

