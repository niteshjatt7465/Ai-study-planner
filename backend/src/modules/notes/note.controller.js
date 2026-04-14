const { validationResult } = require("express-validator");
const Note = require("./note.model");

const createNote = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const note = await Note.create({
      userId: req.user.id,
      title: req.body.title,
      content: req.body.content,
    });

    return res.status(201).json({ message: "Note created.", note });
  } catch (error) {
    return next(error);
  }
};

const getNotes = async (req, res, next) => {
  try {
    const notes = await Note.find({ userId: req.user.id }).sort({ updatedAt: -1 });
    return res.status(200).json({ notes });
  } catch (error) {
    return next(error);
  }
};

const updateNote = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id, title, content } = req.body;

    if (title === undefined && content === undefined) {
      return res.status(400).json({ message: "Nothing to update." });
    }

    const note = await Note.findOneAndUpdate(
      { _id: id, userId: req.user.id },
      {
        ...(title !== undefined ? { title } : {}),
        ...(content !== undefined ? { content } : {}),
      },
      { new: true }
    );

    if (!note) {
      return res.status(404).json({ message: "Note not found." });
    }

    return res.status(200).json({ message: "Note updated.", note });
  } catch (error) {
    return next(error);
  }
};

const deleteNote = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const deleted = await Note.findOneAndDelete({ _id: req.body.id, userId: req.user.id });
    if (!deleted) {
      return res.status(404).json({ message: "Note not found." });
    }

    return res.status(200).json({ message: "Note deleted." });
  } catch (error) {
    return next(error);
  }
};

module.exports = { createNote, getNotes, updateNote, deleteNote };
