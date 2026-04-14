const express = require("express");
const { body } = require("express-validator");
const { chatWithGabbru, getChatHistory } = require("../controllers/aiController");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.post(
  "/chat",
  authMiddleware,
  [body("message").trim().isLength({ min: 1, max: 1200 }).withMessage("Message is required.")],
  chatWithGabbru
);

router.get("/history", authMiddleware, getChatHistory);

module.exports = router;
