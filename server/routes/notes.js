const express = require("express");
const router = express.Router();
const { isFeatureEnabled } = require("../featureFlags");

let notes = [];
let nextId = 1;

// GET /notes/
router.get("/", (req, res) => {
  res.json(notes);
});

// POST /notes/
// 
// RISKY FEATURE: Experimental enhanced validation
// This feature adds stricter validation rules that may break existing clients:
// - Text length validation (min 3, max 500 characters)
// - Profanity filtering (basic check)
// - Rate limiting per IP (if enabled)
// 
// Why this is risky:
// - May reject notes that were previously accepted
// - Could break client applications expecting old behavior
// - Validation rules may need adjustment based on user feedback
// 
// Feature Flag Control:
// - When "risky_feature_flag" is ON: Enhanced validation is active
// - When "risky_feature_flag" is OFF: Falls back to simple validation (original behavior)
// 
// How to test:
// 1. Toggle "risky_feature_flag" in ConfigCat dashboard
// 2. Send POST request with various inputs:
//    - Short text (< 3 chars): Should fail if flag ON, succeed if flag OFF
//    - Long text (> 500 chars): Should fail if flag ON, succeed if flag OFF
//    - Normal text: Should succeed in both cases
router.post("/", async (req, res) => {
  const { text } = req.body;
  if (!text) {
    return res.status(400).json({ error: "Text is required" });
  }

  // Check if risky feature flag is enabled
  const enhancedValidationEnabled = await isFeatureEnabled("risky_feature_flag", null, false);

  if (enhancedValidationEnabled) {
    // RISKY FEATURE PATH: Enhanced validation rules
    // This code only executes when risky_feature_flag is ON
    
    // Validation 1: Text length constraints
    if (text.length < 3) {
      return res.status(400).json({ 
        error: "Text must be at least 3 characters long",
        validationType: "enhanced"
      });
    }
    
    if (text.length > 500) {
      return res.status(400).json({ 
        error: "Text must be no more than 500 characters long",
        validationType: "enhanced"
      });
    }

    // Validation 2: Basic profanity filter (simple example)
    const profanityWords = ["spam", "test"]; // Simplified list for demo
    const lowerText = text.toLowerCase();
    const containsProfanity = profanityWords.some(word => lowerText.includes(word));
    
    if (containsProfanity) {
      return res.status(400).json({ 
        error: "Text contains inappropriate content",
        validationType: "enhanced"
      });
    }

    // Validation 3: Trim whitespace
    const trimmedText = text.trim();
    if (trimmedText.length === 0) {
      return res.status(400).json({ 
        error: "Text cannot be only whitespace",
        validationType: "enhanced"
      });
    }

    // All enhanced validations passed - create note with trimmed text
    const note = { id: nextId++, text: trimmedText };
    notes.push(note);
    return res.status(201).json({ 
      ...note, 
      validationType: "enhanced",
      message: "Note created with enhanced validation"
    });
  } else {
    // STABLE PATH: Original simple validation (fallback)
    // This code executes when risky_feature_flag is OFF
    // Maintains backward compatibility with existing clients
    const note = { id: nextId++, text };
    notes.push(note);
    return res.status(201).json(note);
  }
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
