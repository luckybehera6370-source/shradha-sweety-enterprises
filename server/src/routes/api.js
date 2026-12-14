import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { randomUUID } from "node:crypto";
import { AdminUser, ContactEnquiry, Order, Product, Review, ServiceBooking } from "../models/index.js";
import { requireAdmin } from "../middleware/auth.js";
import { fail } from "../middleware/errors.js";

const router = Router();
const phonePattern = /^[0-9+()\s-]{8,20}$/;
const asyncRoute = handler => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 8, standardHeaders: "draft-7", legacyHeaders: false });
const cleanText = (value, max = 2000) => typeof value === "string" ? value.trim().slice(0, max) : "";
const reference = prefix => `${prefix}-${randomUUID().toUpperCase()}`;

router.post("/auth/login", loginLimiter, asyncRoute(async (req, res) => {
  const email = cleanText(req.body.email, 120).toLowerCase();
  const password = typeof req.body.password === "string" ? req.body.password : "";
  const admin = await AdminUser.findOne({ email });
  if (!admin || !(await bcrypt.compare(password, admin.passwordHash))) throw fail("Email or password is incorrect.", 401);
  const token = jwt.sign({ sub: admin.id }, process.env.JWT_SECRET, { expiresIn: "8h" });
  res.cookie("adminToken", token, {
    httpOnly: true, secure: process.env.COOKIE_SECURE === "true",
    sameSite: process.env.COOKIE_SAME_SITE || "lax", maxAge: 8 * 60 * 60 * 1000, path: "/"
  });
  res.json({ email: admin.email });
}));

router.post("/auth/logout", (req, res) => {
  res.clearCookie("adminToken", { httpOnly: true, secure: process.env.COOKIE_SECURE === "true", sameSite: process.env.COOKIE_SAME_SITE || "lax", path: "/" });
  res.status(204).end();
});

router.get("/auth/me", requireAdmin, (req, res) => res.json({ email: req.admin.email }));

router.get("/products", asyncRoute(async (req, res) => {
  const filter = { active: true };
  if (req.query.category) filter.category = cleanText(req.query.category, 50);
  if (req.query.availability === "in-stock") filter.stock = { $gt: 0 };
  if (req.query.q) filter.$text = { $search: cleanText(req.query.q, 80) };
  const products = await Product.find(filter).sort({ createdAt: -1 }).limit(100).lean();
  res.json(products);
}));

router.get("/products/:id", asyncRoute(async (req, res) => {
  const product = await Product.findOne({ _id: req.params.id, active: true }).lean();
  if (!product) throw fail("Product not found.", 404);
  res.json(product);
}));

router.post("/orders", asyncRoute(async (req, res) => {
  const { customerName, mobile, address, items } = req.body;
  if (!cleanText(customerName, 100) || !phonePattern.test(cleanText(mobile, 20)) || !cleanText(address, 500)) {
    throw fail("Enter your name, a valid phone number, and delivery address.");
  }
  if (!Array.isArray(items) || items.length === 0 || items.length > 30) throw fail("Your cart is empty or too large.");
  const quantities = new Map();
  for (const item of items) {
    if (!item || typeof item !== "object" || Array.isArray(item)) throw fail("A cart item is invalid.");
    if (typeof item.productId !== "string" || !/^[a-f\d]{24}$/i.test(item.productId)) throw fail("A cart item is invalid.");
    const quantity = Number(item.quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) throw fail("Each item quantity must be between 1 and 10.");
    const combined = (quantities.get(item.productId) || 0) + quantity;
    if (combined > 10) throw fail("Each product quantity must be between 1 and 10.");
    quantities.set(item.productId, combined);
  }
  const products = await Product.find({ _id: { $in: [...quantities.keys()] }, active: true });
  if (products.length !== quantities.size) throw fail("One or more cart items are unavailable.");
  const lines = products.map(product => {
    const quantity = quantities.get(product.id);
    if (product.enquiryOnly || product.price == null) throw fail(`${product.name} is available by enquiry only.`);
    if (product.stock < quantity) throw fail(`${product.name} does not have enough stock.`);
    return {
      product: product.id, name: product.name, quantity,
      unitPrice: product.offerPrice ?? product.price,
      listedPrice: product.price, listedOfferPrice: product.offerPrice
    };
  });
  const reserved = [];
  try {
    for (const line of lines) {
      const product = await Product.findOneAndUpdate(
        {
          _id: line.product, stock: { $gte: line.quantity }, active: true,
          enquiryOnly: false, price: line.listedPrice, offerPrice: line.listedOfferPrice
        },
        { $inc: { stock: -line.quantity } },
        { new: true }
      );
      if (!product) throw fail(`${line.name} changed or is no longer available. Please refresh your cart.`);
      reserved.push(line);
    }
    const order = await Order.create({
      reference: reference("ORD"), customerName: cleanText(customerName, 100),
      mobile: cleanText(mobile, 20), address: cleanText(address, 500),
      items: lines.map(({ product, name, quantity, unitPrice }) => ({ product, name, quantity, unitPrice })),
      total: lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0)
    });
    res.status(201).json({ reference: order.reference, status: order.status, total: order.total, customerName: order.customerName });
  } catch (error) {
    await Promise.all(reserved.map(line => Product.updateOne({ _id: line.product }, { $inc: { stock: line.quantity } })));
    throw error;
  }
}));

router.get("/orders/track/:reference", asyncRoute(async (req, res) => {
  const order = await Order.findOne({ reference: cleanText(req.params.reference, 40) }).select("reference status createdAt").lean();
  if (!order) throw fail("No order was found with that reference.", 404);
  res.json(order);
}));

router.post("/bookings", asyncRoute(async (req, res) => {
  const data = req.body;
  const allowedAppliances = ["Water purifier", "Air conditioner"];
  if (!cleanText(data.customerName, 100) || !phonePattern.test(cleanText(data.mobile, 20)) ||
      !cleanText(data.address, 500) || !cleanText(data.locality, 120) ||
      !allowedAppliances.includes(data.appliance) || !cleanText(data.serviceType, 100) ||
      data.consent !== true) throw fail("Complete the required fields and consent to be contacted.");
  if (data.preferredDate && Number.isNaN(Date.parse(data.preferredDate))) throw fail("Enter a valid preferred date.");
  const booking = await ServiceBooking.create({
    reference: reference("SRV"), customerName: cleanText(data.customerName, 100),
    mobile: cleanText(data.mobile, 20), whatsapp: cleanText(data.whatsapp, 20),
    address: cleanText(data.address, 500), locality: cleanText(data.locality, 120),
    appliance: data.appliance, brand: cleanText(data.brand, 80), model: cleanText(data.model, 80),
    serviceType: cleanText(data.serviceType, 100), problem: cleanText(data.problem, 2000),
    preferredDate: data.preferredDate || null, preferredTime: cleanText(data.preferredTime, 50), consent: true
  });
  res.status(201).json({ reference: booking.reference, status: booking.status, customerName: booking.customerName });
}));

router.get("/bookings/track/:reference", asyncRoute(async (req, res) => {
  const booking = await ServiceBooking.findOne({ reference: cleanText(req.params.reference, 40) }).select("reference status appliance serviceType createdAt").lean();
  if (!booking) throw fail("No booking was found with that reference.", 404);
  res.json(booking);
}));

router.post("/reviews", asyncRoute(async (req, res) => {
  const { customerName, rating, category, text } = req.body;
  if (!cleanText(customerName, 80) || !Number.isInteger(Number(rating)) || Number(rating) < 1 || Number(rating) > 5 ||
      !cleanText(category, 80) || cleanText(text, 1500).length < 10) throw fail("Please provide a name, 1–5 star rating, category, and review of at least 10 characters.");
  await Review.create({ customerName: cleanText(customerName, 80), rating: Number(rating), category: cleanText(category, 80), text: cleanText(text, 1500) });
  res.status(201).json({ message: "Thank you. Your feedback will be reviewed before it is published." });
}));

router.get("/reviews", asyncRoute(async (req, res) => {
  res.json(await Review.find({ status: "Approved" }).select("customerName rating category text createdAt").sort({ createdAt: -1 }).limit(20).lean());
}));

router.post("/enquiries", asyncRoute(async (req, res) => {
  const { name, mobile, subject, message } = req.body;
  if (!cleanText(name, 100) || !phonePattern.test(cleanText(mobile, 20)) || cleanText(message, 2000).length < 5) {
    throw fail("Enter your name, a valid phone number, and a message.");
  }
  await ContactEnquiry.create({ name: cleanText(name, 100), mobile: cleanText(mobile, 20), subject: cleanText(subject, 100), message: cleanText(message, 2000) });
  res.status(201).json({ message: "Your enquiry has been received. We will contact you using the number provided." });
}));

router.use("/admin", requireAdmin);

router.get("/admin/dashboard", asyncRoute(async (req, res) => {
  const [orders, bookings, products, pendingReviews, enquiries] = await Promise.all([
    Order.countDocuments(), ServiceBooking.countDocuments({ status: "Pending" }),
    Product.countDocuments({ active: true, stock: { $gt: 0 } }),
    Review.countDocuments({ status: "Pending" }), ContactEnquiry.countDocuments({ status: "New" })
  ]);
  res.json({ orders, pendingBookings: bookings, productsInStock: products, pendingReviews, newEnquiries: enquiries });
}));

router.route("/admin/products")
  .get(asyncRoute(async (req, res) => res.json(await Product.find().sort({ createdAt: -1 }).lean())))
  .post(asyncRoute(async (req, res) => {
    const input = productInput(req.body);
    res.status(201).json(await Product.create(input));
  }));

router.route("/admin/products/:id")
  .put(asyncRoute(async (req, res) => {
    const product = await Product.findByIdAndUpdate(req.params.id, productInput(req.body), { new: true, runValidators: true });
    if (!product) throw fail("Product not found.", 404);
    res.json(product);
  }))
  .delete(asyncRoute(async (req, res) => {
    const product = await Product.findByIdAndUpdate(req.params.id, { active: false }, { new: true });
    if (!product) throw fail("Product not found.", 404);
    res.json({ message: "Product archived." });
  }));

router.get("/admin/bookings", asyncRoute(async (req, res) => res.json(await ServiceBooking.find().sort({ createdAt: -1 }).limit(200).lean())));
router.patch("/admin/bookings/:id/status", asyncRoute(async (req, res) => {
  const statuses = ["Pending", "Confirmed", "Assigned", "In Progress", "Completed", "Cancelled"];
  if (!statuses.includes(req.body.status)) throw fail("Invalid booking status.");
  const booking = await ServiceBooking.findByIdAndUpdate(req.params.id, {
    status: req.body.status, internalNotes: cleanText(req.body.internalNotes, 2000)
  }, { new: true, runValidators: true });
  if (!booking) throw fail("Booking not found.", 404);
  res.json(booking);
}));

router.get("/admin/orders", asyncRoute(async (req, res) => res.json(await Order.find().sort({ createdAt: -1 }).limit(200).lean())));
router.patch("/admin/orders/:id/status", asyncRoute(async (req, res) => {
  const statuses = ["Request received", "Confirmed", "Completed", "Cancelled"];
  if (!statuses.includes(req.body.status)) throw fail("Invalid order status.");
  const current = await Order.findById(req.params.id);
  if (!current) throw fail("Order not found.", 404);
  if (current.status === "Cancelled") {
    if (req.body.status === "Cancelled") return res.json(current);
    throw fail("A cancelled order cannot be reopened.", 409);
  }
  const updated = await Order.findOneAndUpdate(
    { _id: current.id, status: current.status, inventoryRestored: false },
    { status: req.body.status, ...(req.body.status === "Cancelled" ? { inventoryRestored: true } : {}) },
    { new: true, runValidators: true }
  );
  if (!updated) {
    const latest = await Order.findById(current.id);
    if (latest?.status === "Cancelled" && req.body.status === "Cancelled") return res.json(latest);
    throw fail("The order changed. Refresh and try again.", 409);
  }
  if (req.body.status === "Cancelled") {
    const restored = [];
    try {
      for (const item of current.items) {
        await Product.updateOne({ _id: item.product }, { $inc: { stock: item.quantity } });
        restored.push(item);
      }
    } catch (error) {
      try {
        for (const item of restored) await Product.updateOne({ _id: item.product }, { $inc: { stock: -item.quantity } });
        await Order.updateOne(
          { _id: current.id, status: "Cancelled", inventoryRestored: true },
          { $set: { status: current.status, inventoryRestored: false } }
        );
      } catch (rollbackError) {
        console.error("Order cancellation inventory rollback failed:", rollbackError);
      }
      throw error;
    }
  }
  res.json(updated);
}));

router.get("/admin/reviews", asyncRoute(async (req, res) => res.json(await Review.find().sort({ createdAt: -1 }).limit(200).lean())));
router.patch("/admin/reviews/:id/moderate", asyncRoute(async (req, res) => {
  if (!["Approved", "Rejected"].includes(req.body.status)) throw fail("Review status must be Approved or Rejected.");
  const review = await Review.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
  if (!review) throw fail("Review not found.", 404);
  res.json(review);
}));
router.get("/admin/enquiries", asyncRoute(async (req, res) => res.json(await ContactEnquiry.find().sort({ createdAt: -1 }).limit(200).lean())));

function productInput(body) {
  const name = cleanText(body.name, 120);
  if (!name) throw fail("Product name is required.");
  const price = body.price === "" || body.price == null ? null : Number(body.price);
  const offerPrice = body.offerPrice === "" || body.offerPrice == null ? null : Number(body.offerPrice);
  if ((price !== null && (!Number.isFinite(price) || price < 0)) || (offerPrice !== null && (!Number.isFinite(offerPrice) || offerPrice < 0))) throw fail("Product prices must be non-negative numbers.");
  if (offerPrice !== null && price !== null && offerPrice > price) throw fail("An offer price cannot exceed the regular price.");
  const imageUrl = cleanText(body.imageUrl, 500);
  if (imageUrl) {
    let parsedImageUrl;
    try { parsedImageUrl = new URL(imageUrl); } catch { throw fail("Product image URL must be a valid HTTPS URL."); }
    if (parsedImageUrl.protocol !== "https:") throw fail("Product image URL must use HTTPS.");
  }
  const stock = Number(body.stock ?? 0);
  if (!Number.isInteger(stock) || stock < 0) throw fail("Stock must be a non-negative whole number.");
  return {
    name, category: cleanText(body.category, 50) || "Water purifier",
    description: cleanText(body.description, 3000), imageUrl,
    specifications: Array.isArray(body.specifications) ? body.specifications.slice(0, 20).map(value => cleanText(value, 120)) : [],
    price, offerPrice, stock,
    enquiryOnly: body.enquiryOnly !== false, active: body.active !== false,
    demonstration: body.demonstration !== false
  };
}

export default router;
