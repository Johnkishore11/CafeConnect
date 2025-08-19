import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
  role: { type: String, enum: ["student", "shopkeeper"] },
  shopId: { type: mongoose.Schema.Types.ObjectId, ref: "Shop" }
});

export default mongoose.model("User", userSchema);
