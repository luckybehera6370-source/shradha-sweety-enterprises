import mongoose from "mongoose";

const { Schema, model } = mongoose;

const adminSchema = new Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ["admin"], default: "admin" }
}, { timestamps: true });

const productSchema = new Schema({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  category: { type: String, enum: ["Water purifier", "Filter", "Accessory", "Other"], default: "Water purifier" },
  description: { type: String, default: "", maxlength: 3000 },
  imageUrl: { type: String, default: "" },
  specifications: { type: [String], default: [] },
  price: { type: Number, min: 0, default: null },
  offerPrice: { type: Number, min: 0, default: null },
  stock: { type: Number, min: 0, default: 0 },
  enquiryOnly: { type: Boolean, default: true },
  active: { type: Boolean, default: true },
  demonstration: { type: Boolean, default: true }
}, { timestamps: true });
productSchema.index({ name: "text", description: "text" });

const bookingSchema = new Schema({
  reference: { type: String, required: true, unique: true, index: true },
  customerName: { type: String, required: true, trim: true, maxlength: 100 },
  mobile: { type: String, required: true, trim: true },
  whatsapp: { type: String, trim: true, default: "" },
  address: { type: String, required: true, maxlength: 500 },
  locality: { type: String, required: true, maxlength: 120 },
  appliance: { type: String, enum: ["Water purifier", "Air conditioner"], required: true },
  brand: { type: String, trim: true, default: "" },
  model: { type: String, trim: true, default: "" },
  serviceType: { type: String, required: true, maxlength: 100 },
  problem: { type: String, default: "", maxlength: 2000 },
  preferredDate: { type: Date, default: null },
  preferredTime: { type: String, default: "" },
  consent: { type: Boolean, required: true, validate: value => value === true },
  status: { type: String, enum: ["Pending", "Confirmed", "Assigned", "In Progress", "Completed", "Cancelled"], default: "Pending" },
  internalNotes: { type: String, default: "" }
}, { timestamps: true });

const orderSchema = new Schema({
  reference: { type: String, required: true, unique: true, index: true },
  customerName: { type: String, required: true, maxlength: 100 },
  mobile: { type: String, required: true },
  address: { type: String, required: true, maxlength: 500 },
  items: [{
    product: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    name: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1 },
    unitPrice: { type: Number, required: true, min: 0 }
  }],
  total: { type: Number, required: true, min: 0 },
  status: { type: String, enum: ["Request received", "Confirmed", "Completed", "Cancelled"], default: "Request received" },
  paymentMethod: { type: String, enum: ["Enquiry", "Cash on Delivery"], default: "Enquiry" },
  inventoryRestored: { type: Boolean, default: false }
}, { timestamps: true });

const reviewSchema = new Schema({
  customerName: { type: String, required: true, maxlength: 80 },
  rating: { type: Number, min: 1, max: 5, required: true },
  category: { type: String, required: true, maxlength: 80 },
  text: { type: String, required: true, maxlength: 1500 },
  status: { type: String, enum: ["Pending", "Approved", "Rejected"], default: "Pending" }
}, { timestamps: true });

const enquirySchema = new Schema({
  name: { type: String, required: true, maxlength: 100 },
  mobile: { type: String, required: true },
  subject: { type: String, default: "General enquiry", maxlength: 100 },
  message: { type: String, required: true, maxlength: 2000 },
  status: { type: String, enum: ["New", "Contacted", "Closed"], default: "New" }
}, { timestamps: true });

export const AdminUser = model("AdminUser", adminSchema);
export const Product = model("Product", productSchema);
export const ServiceBooking = model("ServiceBooking", bookingSchema);
export const Order = model("Order", orderSchema);
export const Review = model("Review", reviewSchema);
export const ContactEnquiry = model("ContactEnquiry", enquirySchema);
