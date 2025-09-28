const express = require("express");
const router = express.Router();

// POST /auth/login
router.post("/login", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res
      .status(400)
      .json({ success: false, error: "Email and password are required." });
  }
  // Mock login response
  res.json({
    success: true,
    user: { email },
  });
});

// POST /auth/signup
router.post("/signup", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res
      .status(400)
      .json({ success: false, error: "Email and password are required." });
  }
  // Mock signup response
  res.json({
    success: true,
    user: { email },
  });
});

module.exports = router;
