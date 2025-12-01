/**
 * Feature Flag Configuration using ConfigCat
 * 
 * This module initializes the ConfigCat client and provides a function
 * to check if feature flags are enabled.
 * 
 * Setup:
 * 1. Get your ConfigCat SDK key from https://app.configcat.com
 * 2. Set it as an environment variable: CONFIGCAT_SDK_KEY
 * 3. For local development, you can use a placeholder key or set it in .env
 * 
 * Usage:
 * const { isFeatureEnabled } = require('./featureFlags');
 * const enabled = await isFeatureEnabled('risky_feature_flag');
 */

const configcat = require("configcat-node");

// Initialize ConfigCat client
// SDK Key should be set via environment variable CONFIGCAT_SDK_KEY
// For local testing without a real key, ConfigCat will use default values
const SDK_KEY = process.env.CONFIGCAT_SDK_KEY || "YOUR_SDK_KEY_HERE";

// Create ConfigCat client with polling mode (checks for updates every 60 seconds)
// This ensures feature flags can be toggled remotely without restarting the app
const configCatClient = configcat.createClientWithAutoPoll(
  SDK_KEY,
  {
    pollIntervalSeconds: 60, // Check for updates every 60 seconds
    maxInitWaitTimeSeconds: 5, // Wait up to 5 seconds for initial config load
    requestTimeoutMs: 30000, // 30 second timeout for API requests
  }
);

/**
 * Check if a feature flag is enabled
 * 
 * @param {string} flagName - The name of the feature flag to check
 * @param {object} user - Optional user context for targeting (default: null)
 * @param {boolean} defaultValue - Default value if flag is not found (default: false)
 * @returns {Promise<boolean>} - True if feature is enabled, false otherwise
 * 
 * @example
 * // Simple check
 * const enabled = await isFeatureEnabled('risky_feature_flag');
 * 
 * @example
 * // With user context for targeting
 * const enabled = await isFeatureEnabled('risky_feature_flag', { identifier: 'user123' });
 */
async function isFeatureEnabled(flagName, user = null, defaultValue = false) {
  try {
    // Get feature flag value from ConfigCat
    // If user context is provided, ConfigCat can use it for targeting rules
    const value = await configCatClient.getValueAsync(flagName, defaultValue, user);
    return value;
  } catch (error) {
    // Log error but return default value to prevent app crashes
    console.error(`[FeatureFlags] Error checking flag "${flagName}":`, error.message);
    console.warn(`[FeatureFlags] Using default value: ${defaultValue} for flag "${flagName}"`);
    return defaultValue;
  }
}

/**
 * Get all feature flags as an object
 * Useful for debugging or admin endpoints
 * 
 * @returns {Promise<object>} - Object with all feature flag names and values
 */
async function getAllFeatureFlags() {
  try {
    const config = await configCatClient.getAllKeysAsync();
    const flags = {};
    
    for (const key of config) {
      flags[key] = await configCatClient.getValueAsync(key, false);
    }
    
    return flags;
  } catch (error) {
    console.error("[FeatureFlags] Error getting all flags:", error.message);
    return {};
  }
}

module.exports = {
  isFeatureEnabled,
  getAllFeatureFlags,
  configCatClient, // Export client for advanced usage if needed
};

