import express from "express";
import Order from "../models/Order.js";
import Shop from "../models/Shop.js";
import { authMiddleware } from "../middleware/temp.js";

const router = express.Router();

// Place order
router.post("/", authMiddleware, async (req, res) => {
  const { shopId, items } = req.body;

  const shop = await Shop.findById(shopId);
  if (!shop) return res.status(404).json({ message: "Shop not found" });

  const totalAmount = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const order = await Order.create({
    studentId: req.user.id,
    studentName: req.user.name,
    shopId,
    shopName: shop.name,
    items,
    totalAmount
  });

  res.status(201).json(order);
});

// Accept order (shop owner only)
router.put("/:orderId/accept", authMiddleware, async (req, res) => {
  const order = await Order.findById(req.params.orderId);
  if (!order) return res.status(404).json({ message: "Order not found" });

  const shop = await Shop.findById(order.shopId);
  if (shop.ownerId.toString() !== req.user.id) {
    return res.status(403).json({ message: "Not authorized" });
  }

  order.status = "accepted";
  order.acceptedAt = new Date();
  await order.save();
  res.json(order);
});

// Reject order (shop owner only)
router.put("/:orderId/reject", authMiddleware, async (req, res) => {
  const order = await Order.findById(req.params.orderId);
  if (!order) return res.status(404).json({ message: "Order not found" });

  const shop = await Shop.findById(order.shopId);
  if (shop.ownerId.toString() !== req.user.id) {
    return res.status(403).json({ message: "Not authorized" });
  }

  order.status = "rejected";
  order.rejectedAt = new Date();
  await order.save();
  res.json(order);
});

// Get orders for a shop
router.get("/shop/:shopId", authMiddleware, async (req, res) => {
  const shop = await Shop.findById(req.params.shopId);
  if (!shop) return res.status(404).json({ message: "Shop not found" });
  if (shop.ownerId.toString() !== req.user.id) {
    return res.status(403).json({ message: "Not authorized" });
  }

  const orders = await Order.find({ shopId: req.params.shopId }).sort({ createdAt: -1 });
  res.json(orders);
});

// Get orders for a student
router.get("/student/:studentId", authMiddleware, async (req, res) => {
  if (req.user.id !== req.params.studentId) {
    return res.status(403).json({ message: "Not authorized" });
  }
  const orders = await Order.find({ studentId: req.params.studentId }).sort({ createdAt: -1 });
  res.json(orders);
});

export default router;
