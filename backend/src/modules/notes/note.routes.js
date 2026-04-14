const express = require("express");
const { body } = require("express-validator");
const authMiddleware = require("../../middleware/authMiddleware");
const { createNote, getNotes, updateNote, deleteNote } = require("./note.controller");

const router = express.Router();

router.post(
  "/create",
  authMiddleware,
  [
    body("title").trim().isLength({ min: 1, max: 120 }).withMessage("Title is required."),
    body("content").trim().isLength({ min: 1, max: 20000 }).withMessage("Content is required."),
  ],
  createNote
);

router.get("/get", authMiddleware, getNotes);

router.put(
  "/update",
  authMiddleware,
  [
    body("id").isMongoId().withMessage("Valid note id is required."),
    body("title").optional().trim().isLength({ min: 1, max: 120 }),
    body("content").optional().trim().isLength({ min: 1, max: 20000 }),
  ],
  updateNote
);

router.delete(
  "/delete",
  authMiddleware,
  [body("id").isMongoId().withMessage("Valid note id is required.")],
  deleteNote
);

module.exports = router;
