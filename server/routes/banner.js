const express = require("express");
const router = express.Router();

let visible = true;

// GET /banner/
router.get("/", (req, res) => {
  res.json({ visible });
});

// POST /banner/toggle
router.post("/toggle", (req, res) => {
  visible = !visible;
  res.json({ visible });
});

module.exports = router;
