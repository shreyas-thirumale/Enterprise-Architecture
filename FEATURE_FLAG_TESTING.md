# Feature Flag Testing Guide

This guide explains how to set up, test, and manage feature flags in the Enterprise Architect Prototype application.

## Overview

Feature flags allow us to deploy code changes safely by controlling whether new features are active. This reduces deployment risk by enabling instant rollback without code changes.

**Current Feature Flag:**
- `risky_feature_flag` - Controls enhanced validation in the notes API endpoint

## Setup

### 1. Install Dependencies

```bash
cd server
npm install
```

This will install the `configcat-node` SDK.

### 2. Configure ConfigCat

#### Option A: Using ConfigCat Dashboard (Recommended)

1. Sign up for a free account at [https://app.configcat.com](https://app.configcat.com)
2. Create a new product/project
3. Create a feature flag named `risky_feature_flag`
4. Copy your SDK Key from the dashboard
5. Set it as an environment variable:

```bash
export CONFIGCAT_SDK_KEY="your-sdk-key-here"
```

#### Option B: Local Development (Without Real SDK Key)

For local testing, you can use a placeholder key. ConfigCat will use default values:

```bash
export CONFIGCAT_SDK_KEY="YOUR_SDK_KEY_HERE"
```

The application will still run, but feature flags will use their default values (false).

### 3. Start the Server

```bash
cd server
npm start
```

The server will start on port 4000 (or the port specified in the PORT environment variable).

## Testing Feature Flags

### Check Feature Flag Status

Use the test endpoint to check if the risky feature is enabled:

```bash
curl http://localhost:4000/feature-flags/test
```

**Response when flag is OFF:**
```json
{
  "timestamp": "2024-01-15T10:30:00.000Z",
  "flags": {
    "risky_feature_flag": false,
    "all": {}
  },
  "status": "OFF",
  "message": "Risky feature is DISABLED - using stable validation"
}
```

**Response when flag is ON:**
```json
{
  "timestamp": "2024-01-15T10:30:00.000Z",
  "flags": {
    "risky_feature_flag": true,
    "all": {}
  },
  "status": "ON",
  "message": "Risky feature is ENABLED - enhanced validation is active"
}
```

### Toggle Feature Flag in ConfigCat

1. Log into [ConfigCat Dashboard](https://app.configcat.com)
2. Navigate to your product/project
3. Find the `risky_feature_flag` feature flag
4. Toggle it ON or OFF
5. Wait up to 60 seconds (polling interval) for the change to take effect
6. Check the status again using the test endpoint

### Test the Risky Feature

The `risky_feature_flag` controls enhanced validation in the `/notes` POST endpoint.

#### When Flag is OFF (Stable Behavior):

```bash
# This will succeed - simple validation only
curl -X POST http://localhost:4000/notes/ \
  -H "Content-Type: application/json" \
  -d '{"text": "a"}'
```

Response: `201 Created` - Note is created successfully

#### When Flag is ON (Enhanced Validation):

```bash
# This will fail - text too short (< 3 characters)
curl -X POST http://localhost:4000/notes/ \
  -H "Content-Type: application/json" \
  -d '{"text": "a"}'
```

Response: `400 Bad Request` with error: "Text must be at least 3 characters long"

```bash
# This will succeed - meets all validation rules
curl -X POST http://localhost:4000/notes/ \
  -H "Content-Type: application/json" \
  -d '{"text": "This is a valid note"}'
```

Response: `201 Created` with `validationType: "enhanced"`

## How Code Path Changes

### Flag OFF (Default/Stable)

```javascript
// Simple validation - only checks if text exists
if (!text) {
  return res.status(400).json({ error: "Text is required" });
}
const note = { id: nextId++, text };
notes.push(note);
return res.status(201).json(note);
```

**Behavior:**
- Accepts any non-empty text
- No length restrictions
- No content filtering
- Maintains backward compatibility

### Flag ON (Risky Feature)

```javascript
// Enhanced validation with multiple checks
if (text.length < 3) { /* reject */ }
if (text.length > 500) { /* reject */ }
if (containsProfanity) { /* reject */ }
const trimmedText = text.trim();
const note = { id: nextId++, text: trimmedText };
return res.status(201).json({ ...note, validationType: "enhanced" });
```

**Behavior:**
- Requires 3-500 characters
- Filters profanity
- Trims whitespace
- Returns additional metadata

## Validation in Development

### Manual Testing Checklist

- [ ] Feature flag test endpoint returns correct status
- [ ] Notes API works with flag OFF (stable path)
- [ ] Notes API works with flag ON (enhanced validation)
- [ ] Short text (< 3 chars) rejected when flag ON
- [ ] Long text (> 500 chars) rejected when flag ON
- [ ] Normal text accepted in both cases
- [ ] Flag toggle takes effect within 60 seconds

### Automated Testing

You can add tests to verify feature flag behavior:

```javascript
// Example test
test('notes endpoint uses enhanced validation when flag is on', async () => {
  // Mock feature flag to return true
  // Test that short text is rejected
});
```

## Why Feature Flags Reduce Deployment Risk

1. **Instant Rollback**: Turn off a feature without deploying new code
2. **Gradual Rollout**: Enable for a percentage of users first
3. **A/B Testing**: Compare old vs new behavior
4. **Emergency Kill Switch**: Disable problematic features immediately
5. **Safe Deployments**: Deploy code with features disabled, enable later
6. **Reduced Downtime**: Fix issues by toggling flags, not redeploying

## Troubleshooting

### Feature Flag Not Updating

- Check that `CONFIGCAT_SDK_KEY` is set correctly
- Verify the flag name matches exactly: `risky_feature_flag`
- Wait up to 60 seconds for polling to refresh
- Check ConfigCat dashboard to ensure flag is toggled
- Review server logs for ConfigCat errors

### SDK Key Issues

- If you see "Using default value" in logs, the SDK key may be invalid
- For local development, you can use a placeholder key
- Ensure the key has read permissions in ConfigCat

### Feature Not Working as Expected

- Verify the flag status using `/feature-flags/test` endpoint
- Check that the code path matches the flag state
- Review server logs for any errors
- Test both ON and OFF states to ensure both paths work

## Additional Resources

- [ConfigCat Documentation](https://configcat.com/docs/)
- [ConfigCat Node.js SDK](https://github.com/configcat/node-sdk)
- [Feature Flag Best Practices](https://configcat.com/blog/feature-flag-best-practices/)

