const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },

    role: { type: String, enum: ["user", "admin"], default: "user" },

    isEmailVerified: { type: Boolean, default: false },
    emailVerifyToken: { type: String, default: "" },
    emailVerifyExpiresAt: { type: Date },

    resetToken: { type: String, default: "" },
    resetExpiresAt: { type: Date },

    avatarUrl: { type: String, default: "" },
    avatarPublicId: { type: String, default: "" }
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", UserSchema);