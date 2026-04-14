const { validationResult } = require("express-validator");
const StudyPlan = require("../models/StudyPlan");
const User = require("../models/User");
const { generateStudyPlanFromAI } = require("../services/aiService");
const { generateStudySchedule } = require("../utils/generatePlan");

const generatePlan = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { subjects, studyHoursPerDay, examDate } = req.body;
    const user = await User.findById(req.user.id).select("name");
    let schedule;
    let usedFallback = false;

    try {
      schedule = await generateStudyPlanFromAI({
        name: user?.name,
        subjects,
        studyHoursPerDay,
        examDate,
      });
    } catch (aiError) {
      usedFallback = true;
      schedule = generateStudySchedule({ subjects, studyHoursPerDay, examDate });
    }

    const plan = await StudyPlan.create({
      userId: req.user.id,
      subjects,
      studyHoursPerDay,
      examDate,
      schedule,
    });

    return res.status(201).json({
      message: usedFallback
        ? "AI temporary issue, fallback plan generated successfully."
        : "Study plan generated successfully.",
      plan,
      usedFallback,
    });
  } catch (error) {
    return next(error);
  }
};

const getPlans = async (req, res, next) => {
  try {
    const plans = await StudyPlan.find({ userId: req.user.id }).sort({ createdAt: -1 });
    return res.status(200).json({ plans });
  } catch (error) {
    return next(error);
  }
};

const deletePlan = async (req, res, next) => {
  try {
    const { id } = req.params;
    const deletedPlan = await StudyPlan.findOneAndDelete({ _id: id, userId: req.user.id });

    if (!deletedPlan) {
      return res.status(404).json({ message: "Study plan not found." });
    }

    return res.status(200).json({ message: "Study plan deleted successfully." });
  } catch (error) {
    return next(error);
  }
};

module.exports = { generatePlan, getPlans, deletePlan };
