const express = require("express");
const router = express.Router();

let notes = [];
let nextId = 1;

// GET /notes/
router.get("/", (req, res) => {
  res.json(notes);
});

// POST /notes/
router.post("/", (req, res) => {
  const { text } = req.body;
  if (!text) {
    return res.status(400).json({ error: "Text is required" });
  }
  const note = { id: nextId++, text };
  notes.push(note);
  res.status(201).json(note);
});

// DELETE /notes/:id
router.delete("/:id", (req, res) => {
  const id = parseInt(req.params.id, 10);
  const index = notes.findIndex((note) => note.id === id);
  if (index === -1) {
    return res.status(404).json({ error: "Note not found" });
  }
  const deleted = notes.splice(index, 1)[0];
  res.json(deleted);
});

module.exports = router;
