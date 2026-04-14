const express = require("express");
const { body } = require("express-validator");
const { generatePlan, getPlans, deletePlan } = require("../controllers/plannerController");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.post(
  "/generate",
  authMiddleware,
  [
    body("subjects").isArray({ min: 1 }).withMessage("At least one subject is required."),
    body("subjects.*.name").notEmpty().withMessage("Each subject needs a name."),
    body("subjects.*.difficulty")
      .optional()
      .isIn(["easy", "medium", "hard"])
      .withMessage("Difficulty must be easy, medium, or hard."),
    body("studyHoursPerDay")
      .isInt({ min: 1, max: 16 })
      .withMessage("Study hours per day must be between 1 and 16."),
    body("examDate").isISO8601().withMessage("Please provide a valid exam date."),
  ],
  generatePlan
);

router.get("/get", authMiddleware, getPlans);
router.delete("/:id", authMiddleware, deletePlan);

module.exports = router;
