const mongoose = require("mongoose");

const BookingSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    plan: { type: mongoose.Schema.Types.ObjectId, ref: "Plan", required: true },

    status: {
      type: String,
      enum: ["pending", "confirmed", "completed", "cancelled"],
      default: "pending"
    }
  },
  { timestamps: true }
);

// Regla: 1 reserva activa por usuario y plan (evita spam)
BookingSchema.index({ user: 1, plan: 1 }, { unique: true });

module.exports = mongoose.model("Booking", BookingSchema);