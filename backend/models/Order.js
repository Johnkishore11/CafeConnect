import mongoose from "mongoose";

const cartItemSchema = new mongoose.Schema({
  name: String,
  price: Number,
  quantity: Number
});

const orderSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  studentName: String,
  shopId: { type: mongoose.Schema.Types.ObjectId, ref: "Shop" },
  shopName: String,
  items: [cartItemSchema],
  totalAmount: Number,
  status: { type: String, enum: ["pending", "accepted", "rejected", "completed"], default: "pending" },
  createdAt: { type: Date, default: Date.now },
  acceptedAt: Date,
  rejectedAt: Date
});

export default mongoose.model("Order", orderSchema);
