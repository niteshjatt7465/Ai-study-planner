const express = require("express");
const { body } = require("express-validator");
const authMiddleware = require("../middleware/authMiddleware");
const { submitFeedback } = require("../controllers/feedbackController");

const router = express.Router();

router.post(
  "/submit",
  authMiddleware,
  [
    body("message").trim().isLength({ min: 5, max: 2000 }).withMessage("Feedback message is required."),
    body("rating").optional().isInt({ min: 1, max: 5 }).withMessage("Rating must be between 1 and 5."),
  ],
  submitFeedback
);

module.exports = router;
