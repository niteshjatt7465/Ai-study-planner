const mongoose = require("mongoose");

const studyPlanSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    subjects: [
      {
        name: { type: String, required: true, trim: true },
        difficulty: {
          type: String,
          enum: ["easy", "medium", "hard"],
          default: "medium",
        },
      },
    ],
    studyHoursPerDay: { type: Number, required: true, min: 1, max: 16 },
    examDate: { type: Date, required: true },
    schedule: [
      {
        day: String,
        date: String,
        tasks: [String],
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model("StudyPlan", studyPlanSchema);
