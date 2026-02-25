const mongoose = require("mongoose");

const PlanSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },

    title: { type: String, required: true, trim: true, minlength: 3 },
    summary: { type: String, required: true, trim: true, minlength: 10 },
    description: { type: String, required: true, trim: true, minlength: 20 },

    city: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },

    price: { type: Number, required: true, min: 0 },

    status: { type: String, enum: ["draft", "published", "archived"], default: "draft" },

    coverUrl: { type: String, default: "" },
    coverPublicId: { type: String, default: "" },

    capacity: { type: Number, default: 20, min: 1 },
    bookedCount: { type: Number, default: 0 },

    tags: [{ type: mongoose.Schema.Types.ObjectId, ref: "Tag" }],

    favoritesCount: { type: Number, default: 0 }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Plan", PlanSchema);