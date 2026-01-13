const express = require("express");
const cors = require("cors");
const { isFeatureEnabled, getAllFeatureFlags } = require("./featureFlags");
const { dataMaskingMiddleware } = require("./middleware/dataMasking");

const authRoutes = require("./routes/auth");
const notesRoutes = require("./routes/notes");
const bannerRoutes = require("./routes/banner");
const usersRoutes = require("./routes/users");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Data masking middleware for non-production environments
app.use(dataMaskingMiddleware({
  sensitiveFields: ['email', 'phone', 'firstName', 'lastName', 'fullName', 'name', 'address', 'zipCode', 'creditCard'],
  useSynthetic: process.env.USE_SYNTHETIC_DATA === 'true'
}));

// Routes
app.use("/auth", authRoutes);
app.use("/notes", notesRoutes);
app.use("/banner", bannerRoutes);
app.use("/users", usersRoutes);

// Health check endpoint for Kubernetes probes and Docker healthcheck
app.get("/health", (req, res) => {
  res.status(200).json({ status: "healthy", timestamp: new Date().toISOString() });
});

// Feature Flag Test Endpoint
// This endpoint allows you to check the status of feature flags
// Useful for validating feature toggles during testing
// GET /feature-flags/test
app.get("/feature-flags/test", async (req, res) => {
  try {
    const riskyFeatureEnabled = await isFeatureEnabled("risky_feature_flag", null, false);
    const allFlags = await getAllFeatureFlags();
    
    res.status(200).json({
      timestamp: new Date().toISOString(),
      flags: {
        risky_feature_flag: riskyFeatureEnabled,
        all: allFlags
      },
      status: riskyFeatureEnabled ? "ON" : "OFF",
      message: riskyFeatureEnabled 
        ? "Risky feature is ENABLED - enhanced validation is active"
        : "Risky feature is DISABLED - using stable validation"
    });
  } catch (error) {
    res.status(500).json({
      error: "Failed to check feature flags",
      message: error.message
    });
  }
});

// Start server
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
