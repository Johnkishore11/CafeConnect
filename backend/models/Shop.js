import mongoose from "mongoose";

const menuItemSchema = new mongoose.Schema({
  name: String,
  description: String,
  price: Number,
  available: Boolean
});

const shopSchema = new mongoose.Schema({
  name: String,
  description: String,
  location: String,
  isOpen: Boolean,
  ownerId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  menu: [menuItemSchema]
});

export default mongoose.model("Shop", shopSchema);
