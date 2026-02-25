const mongoose = require("mongoose");

const FavoriteSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    plan: { type: mongoose.Schema.Types.ObjectId, ref: "Plan", required: true }
  },
  { timestamps: true }
);

FavoriteSchema.index({ user: 1, plan: 1 }, { unique: true });

module.exports = mongoose.model("Favorite", FavoriteSchema);