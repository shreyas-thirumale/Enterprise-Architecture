const express = require("express");
const cors = require("cors");
const { isFeatureEnabled, getAllFeatureFlags } = require("./featureFlags");
const { dataMaskingMiddleware } = require("./middleware/dataMasking");

const authRoutes = require("./routes/auth");
const notesRoutes = require("./routes/notes");
const bannerRoutes = require("./routes/banner");
const usersRoutes = require("./routes/users");
const eventsRoutes = require("./routes/events");

const app = express();

// API Versioning Middleware
const apiVersionMiddleware = (req, res, next) => {
  // Set default API version if not specified
  const apiVersion = req.headers['api-version'] || req.query.version || 'v1';
  req.apiVersion = apiVersion;
  
  // Set response headers for API versioning
  res.set({
    'API-Version': apiVersion,
    'API-Supported-Versions': 'v1',
    'API-Deprecation-Notice': apiVersion === 'v0' ? 'API v0 is deprecated. Please migrate to v1.' : undefined
  });
  
  // Log API version usage for analytics
  console.log(`API Request: ${req.method} ${req.path} [Version: ${apiVersion}]`);
  
  next();
};

// Middleware
app.use(cors());
app.use(express.json());

// API versioning middleware - must be before routes
app.use(apiVersionMiddleware);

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
app.use("/events", eventsRoutes);

// Health check endpoint for Kubernetes probes and Docker healthcheck
app.get("/health", (req, res) => {
  res.status(200).json({ 
    status: "healthy", 
    timestamp: new Date().toISOString(),
    apiVersion: req.apiVersion,
    supportedVersions: ['v1']
  });
});

// API Version Info Endpoint
app.get("/api/version", (req, res) => {
  res.status(200).json({
    currentVersion: req.apiVersion,
    supportedVersions: ['v1'],
    deprecatedVersions: ['v0'],
    latestVersion: 'v1',
    versioningStrategy: 'header-based',
    documentation: '/api/docs',
    timestamp: new Date().toISOString()
  });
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
