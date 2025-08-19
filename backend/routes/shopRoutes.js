import express from "express";
import Shop from "../models/Shop.js";
import { authMiddleware } from "../middleware/temp.js";

const router = express.Router();

// Get all shops
router.get("/", async (req, res) => {
  const shops = await Shop.find();
  res.json(shops);
});

// Get shop by ID
router.get("/:id", async (req, res) => {
  const shop = await Shop.findById(req.params.id);
  if (!shop) return res.status(404).json({ message: "Shop not found" });
  res.json(shop);
});

// Update shop (owner only)
router.put("/:id", authMiddleware, async (req, res) => {
  const shop = await Shop.findById(req.params.id);
  if (!shop) return res.status(404).json({ message: "Shop not found" });
  if (shop.ownerId.toString() !== req.user.id) {
    return res.status(403).json({ message: "Not authorized" });
  }
  Object.assign(shop, req.body);
  await shop.save();
  res.json(shop);
});

// Add menu item
router.post("/:id/menu", authMiddleware, async (req, res) => {
  const shop = await Shop.findById(req.params.id);
  if (!shop) return res.status(404).json({ message: "Shop not found" });
  if (shop.ownerId.toString() !== req.user.id) {
    return res.status(403).json({ message: "Not authorized" });
  }
  shop.menu.push(req.body);
  await shop.save();
  res.json(shop);
});

// Update menu item
router.put("/:id/menu/:itemId", authMiddleware, async (req, res) => {
  const shop = await Shop.findById(req.params.id);
  if (!shop) return res.status(404).json({ message: "Shop not found" });

  const item = shop.menu.id(req.params.itemId);
  if (!item) return res.status(404).json({ message: "Menu item not found" });

  Object.assign(item, req.body);
  await shop.save();
  res.json(shop);
});

// Delete menu item
router.delete("/:id/menu/:itemId", authMiddleware, async (req, res) => {
  const shop = await Shop.findById(req.params.id);
  if (!shop) return res.status(404).json({ message: "Shop not found" });

  shop.menu = shop.menu.filter(m => m._id.toString() !== req.params.itemId);
  await shop.save();
  res.json(shop);
});

export default router;
