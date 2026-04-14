const mongoose = require("mongoose");

const userMemorySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },
    profileSummary: {
      type: String,
      default: "",
    },
    preferences: [
      {
        type: String,
        trim: true,
      },
    ],
    goals: [
      {
        type: String,
        trim: true,
      },
    ],
    lastActiveAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("UserMemory", userMemorySchema);
