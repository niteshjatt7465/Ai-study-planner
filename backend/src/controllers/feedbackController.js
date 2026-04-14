const { validationResult } = require("express-validator");
const Feedback = require("../models/Feedback");
const AdminNotification = require("../models/AdminNotification");

const submitFeedback = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { message, rating } = req.body;

    const feedback = await Feedback.create({
      userId: req.user.id,
      message,
      rating,
    });

    await AdminNotification.create({
      type: "feedback",
      title: "New feedback received",
      message: `User submitted feedback with rating ${rating || 5}.`,
      userId: req.user.id,
    });

    return res.status(201).json({
      message: "Feedback submitted successfully.",
      feedback,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = { submitFeedback };
