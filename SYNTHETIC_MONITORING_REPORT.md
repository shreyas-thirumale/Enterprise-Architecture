# Synthetic Monitoring Report

## Overview

This document describes the synthetic monitoring implementation for the Enterprise Architect Prototype application, focusing on happy path validation for staging and production environments.

## Happy Path Definition

The **happy path** for the Enterprise Architect Prototype application is defined as:

1. **Health Check Endpoint Accessible**
   - The `/health` endpoint responds with HTTP 200
   - Response time is within acceptable limits (< 5 seconds)
   - Server is running and accepting connections

2. **Core Functionality Available**
   - Server can process requests
   - Database/backend services are accessible (if applicable)
   - No critical errors in application startup

3. **Expected Response Format**
   - Health endpoint returns JSON: `{"status": "healthy", "timestamp": "..."}`
   - Response indicates the server is operational

**Why this is the happy path:**
- The health endpoint is the minimal indicator that the application is running
- It's used by Kubernetes liveness/readiness probes
- If this fails, the application is not serving traffic correctly
- It's a lightweight check that doesn't impact application performance

## How the Synthetic Test Works

### Architecture

The synthetic monitoring system consists of:

1. **Monitoring Script** (`server/synthetic-monitor.js`)
   - Node.js script that performs HTTP health checks
   - Configurable via environment variables
   - 5-second timeout per check
   - Logs response times and status codes

2. **GitHub Actions Workflow** (`.github/workflows/synthetic-monitor.yml`)
   - Runs automatically every 5 minutes via cron schedule
   - Tests both staging and production environments
   - Uses Node.js 18
   - Fails workflow on health check failure

3. **Alerting** (Placeholder for future integration)
   - Slack notifications (commented out, ready for configuration)
   - PagerDuty integration (commented out, ready for configuration)

### Test Flow

```
1. GitHub Actions triggers workflow (every 5 minutes)
   ↓
2. Checkout repository and set up Node.js 18
   ↓
3. Run synthetic-monitor.js with environment variables:
   - STAGING_HEALTHCHECK_URL
   - PROD_HEALTHCHECK_URL
   ↓
4. For each URL:
   a. Make HTTP GET request
   b. Set 5-second timeout
   c. Check for HTTP 200 status
   d. Log response time
   e. Record success/failure
   ↓
5. If any check fails:
   - Exit with code 1 (workflow fails)
   - Log error details
   - (Future: Trigger Slack/PagerDuty alerts)
   ↓
6. If all checks pass:
   - Exit with code 0 (workflow succeeds)
   - Log success summary
```

### Success Criteria

- **HTTP Status Code:** 200 OK
- **Response Time:** < 5 seconds (timeout threshold)
- **Connectivity:** Server is reachable
- **Response Format:** Valid JSON (optional validation)

### Failure Criteria

- **Non-200 Status Code:** Any status other than 200
- **Timeout:** Request takes longer than 5 seconds
- **Connection Refused:** Server is not accepting connections
- **DNS Resolution Failure:** URL cannot be resolved
- **Network Errors:** Any other network-related failures

## Failure Simulation Instructions

To test the synthetic monitoring system and verify alerting works correctly, follow these steps:

### Method 1: Simulate Server Downtime

1. **Stop the server:**
   ```bash
   # If running locally
   # Kill the server process or stop the service
   
   # If running in Kubernetes
   kubectl scale deployment server --replicas=0 -n enterprise-architect
   ```

2. **Wait for next monitoring run** (or trigger manually):
   ```bash
   # Manual trigger via GitHub Actions UI
   # Go to Actions → Synthetic Monitoring → Run workflow
   ```

3. **Verify failure detection:**
   - Check GitHub Actions workflow run
   - Should show failure with "Connection refused" or timeout error
   - Workflow status should be red/failed

4. **Restore server:**
   ```bash
   # Restart server or scale back up
   kubectl scale deployment server --replicas=2 -n enterprise-architect
   ```

### Method 2: Simulate Non-200 Response

1. **Modify health endpoint temporarily:**
   ```javascript
   // In server/index.js, temporarily change:
   app.get("/health", (req, res) => {
     res.status(500).json({ status: "unhealthy", error: "Simulated failure" });
   });
   ```

2. **Deploy the change** (to staging only for testing)

3. **Wait for monitoring run** (or trigger manually)

4. **Verify failure detection:**
   - Should show "HTTP 500" error
   - Workflow should fail

5. **Revert the change:**
   ```javascript
   // Restore original health endpoint
   app.get("/health", (req, res) => {
     res.status(200).json({ status: "healthy", timestamp: new Date().toISOString() });
   });
   ```

### Method 3: Simulate Timeout

1. **Add delay to health endpoint:**
   ```javascript
   app.get("/health", async (req, res) => {
     await new Promise(resolve => setTimeout(resolve, 6000)); // 6 second delay
     res.status(200).json({ status: "healthy", timestamp: new Date().toISOString() });
   });
   ```

2. **Deploy to staging**

3. **Wait for monitoring run**

4. **Verify timeout detection:**
   - Should show "Timeout after 5 seconds"
   - Workflow should fail

5. **Remove the delay**

### Method 4: Test Locally

1. **Run monitoring script locally:**
   ```bash
   cd server
   STAGING_HEALTHCHECK_URL=http://localhost:4000/health \
   PROD_HEALTHCHECK_URL=http://localhost:4000/health \
   node synthetic-monitor.js
   ```

2. **Test with server running:**
   - Should show success

3. **Test with server stopped:**
   - Stop server
   - Run script again
   - Should show failure

## Step-by-Step Response Timeline

When a synthetic monitoring failure is detected, follow this response timeline:

### T+0 minutes: Detection
- **Event:** Synthetic monitoring workflow fails
- **Action:** GitHub Actions marks workflow as failed
- **Notification:** (Future) Slack/PagerDuty alert triggered
- **Owner:** On-call engineer or SRE team

### T+0-2 minutes: Initial Assessment
- **Action:** Engineer reviews workflow logs
- **Check:**
  - Which environment failed (staging/production)
  - Error type (timeout, connection refused, non-200 status)
  - Response time (if available)
- **Owner:** On-call engineer

### T+2-5 minutes: Verification
- **Action:** Manually verify the issue
  ```bash
  curl https://staging.example.com/health
  curl https://prod.example.com/health
  ```
- **Check:**
  - Is the server actually down?
  - Is it a transient network issue?
  - Is it a configuration problem?
- **Owner:** On-call engineer

### T+5-10 minutes: Escalation Decision
- **If Production Down:**
  - Escalate immediately to team lead
  - Notify stakeholders
  - Begin incident response
- **If Staging Down:**
  - Assess impact (blocking deployments?)
  - Determine if production is at risk
  - Decide on urgency
- **Owner:** On-call engineer + team lead

### T+10-30 minutes: Investigation
- **Actions:**
  - Check application logs
  - Check infrastructure status (Kubernetes, load balancer, etc.)
  - Review recent deployments
  - Check for related incidents
- **Owner:** Engineering team

### T+30-60 minutes: Resolution
- **Actions:**
  - Identify root cause
  - Apply fix (rollback, restart, configuration change)
  - Verify health checks pass
  - Monitor for stability
- **Owner:** Engineering team

### T+60+ minutes: Post-Mortem
- **Actions:**
  - Document incident
  - Identify bottlenecks (see below)
  - Assign fixes with deadlines
  - Update runbooks
- **Owner:** Engineering team + SRE

## Bottlenecks Identified

### Current Bottlenecks

1. **Manual Alert Review**
   - **Issue:** Engineers must manually check GitHub Actions to see failures
   - **Impact:** Delayed detection if not actively monitoring
   - **Severity:** Medium
   - **Fix:** Implement Slack/PagerDuty integration (see fixes below)

2. **No Automated Rollback**
   - **Issue:** Failures require manual intervention
   - **Impact:** Extended downtime if issue is deployment-related
   - **Severity:** High
   - **Fix:** Implement automated rollback on repeated failures (future enhancement)

3. **Limited Health Check Coverage**
   - **Issue:** Only checks `/health` endpoint
   - **Impact:** May miss issues with specific features
   - **Severity:** Low
   - **Fix:** Add additional synthetic tests for critical user flows (future enhancement)

4. **No Historical Trend Analysis**
   - **Issue:** No visibility into response time trends
   - **Impact:** Cannot detect gradual degradation
   - **Severity:** Medium
   - **Fix:** Integrate with monitoring dashboard (e.g., Grafana, Datadog)

5. **Single Point of Monitoring**
   - **Issue:** Only GitHub Actions runs the check
   - **Impact:** If GitHub Actions is down, monitoring stops
   - **Severity:** Low
   - **Fix:** Add redundant monitoring from external service (future enhancement)

## Fixes Assigned with Deadlines

### Fix 1: Slack Integration
- **Description:** Configure Slack webhook to receive alerts when synthetic monitoring fails
- **Owner:** SRE Team
- **Deadline:** 2 weeks from implementation
- **Steps:**
  1. Create Slack webhook URL
  2. Add as GitHub secret: `SLACK_WEBHOOK_URL`
  3. Uncomment Slack notification step in workflow
  4. Test with simulated failure
  5. Document in runbook

### Fix 2: PagerDuty Integration
- **Description:** Configure PagerDuty to create incidents on monitoring failures
- **Owner:** SRE Team
- **Deadline:** 3 weeks from implementation
- **Steps:**
  1. Create PagerDuty service
  2. Generate integration key
  3. Add as GitHub secret: `PAGERDUTY_INTEGRATION_KEY`
  4. Uncomment PagerDuty step in workflow
  5. Configure on-call rotation
  6. Test with simulated failure

### Fix 3: Enhanced Health Check Validation
- **Description:** Add JSON schema validation for health check response
- **Owner:** Backend Team
- **Deadline:** 1 month from implementation
- **Steps:**
  1. Define expected JSON schema
  2. Update `synthetic-monitor.js` to validate response
  3. Add validation error handling
  4. Test with invalid responses

### Fix 4: Response Time Alerting
- **Description:** Alert if response time exceeds threshold (e.g., > 2 seconds)
- **Owner:** SRE Team
- **Deadline:** 1 month from implementation
- **Steps:**
  1. Define response time thresholds
  2. Update monitoring script to check response times
  3. Add warning-level alerts for slow responses
  4. Configure thresholds in workflow

### Fix 5: Monitoring Dashboard Integration
- **Description:** Send metrics to monitoring dashboard (Grafana/Datadog)
- **Owner:** SRE Team
- **Deadline:** 2 months from implementation
- **Steps:**
  1. Choose monitoring platform
  2. Set up metrics collection
  3. Update monitoring script to send metrics
  4. Create dashboards for visualization
  5. Set up alerting rules

## DoD Checklist

### Implementation Complete ✓
- [x] Synthetic monitoring script created (`server/synthetic-monitor.js`)
- [x] Script performs HTTP health checks with 5-second timeout
- [x] Script exits with status 0 on success, 1 on failure
- [x] Script logs response times
- [x] GitHub Actions workflow created (`.github/workflows/synthetic-monitor.yml`)
- [x] Workflow runs every 5 minutes via cron
- [x] Workflow tests staging and production
- [x] Workflow uses Node.js 18
- [x] Workflow uses environment variables for URLs
- [x] Workflow fails on health check failure
- [x] Placeholder comments added for Slack/PagerDuty integration
- [x] Documentation created (`SYNTHETIC_MONITORING_REPORT.md`)

### Configuration Required (Manual Steps)
- [ ] Set `STAGING_HEALTHCHECK_URL` as GitHub secret
- [ ] Set `PROD_HEALTHCHECK_URL` as GitHub secret
- [ ] Verify URLs are accessible and return HTTP 200
- [ ] Test workflow manually via `workflow_dispatch`
- [ ] Verify cron schedule is active (check after 5 minutes)

### Future Enhancements (Not Required for DoD)
- [ ] Configure Slack webhook and uncomment notification step
- [ ] Configure PagerDuty integration and uncomment alert step
- [ ] Add response time threshold alerting
- [ ] Add JSON schema validation
- [ ] Integrate with monitoring dashboard
- [ ] Add additional synthetic tests for critical user flows

## Testing the Implementation

### Local Testing

1. **Test with server running:**
   ```bash
   cd server
   STAGING_HEALTHCHECK_URL=http://localhost:4000/health \
   node synthetic-monitor.js
   ```
   Expected: ✓ Success, exit code 0

2. **Test with server stopped:**
   ```bash
   # Stop server first
   STAGING_HEALTHCHECK_URL=http://localhost:4000/health \
   node synthetic-monitor.js
   ```
   Expected: ✗ Failure, exit code 1

3. **Test with invalid URL:**
   ```bash
   STAGING_HEALTHCHECK_URL=http://invalid-url-that-does-not-exist.com/health \
   node synthetic-monitor.js
   ```
   Expected: ✗ Failure, exit code 1

### GitHub Actions Testing

1. **Manual trigger:**
   - Go to GitHub Actions tab
   - Select "Synthetic Monitoring" workflow
   - Click "Run workflow"
   - Verify it runs successfully

2. **Wait for scheduled run:**
   - Wait up to 5 minutes for cron to trigger
   - Verify workflow runs automatically
   - Check logs for health check results

## Maintenance

### Regular Tasks

- **Weekly:** Review monitoring logs for trends
- **Monthly:** Verify URLs are still correct
- **Quarterly:** Review and update response time thresholds
- **As needed:** Update documentation when infrastructure changes

### When to Update

- Environment URLs change
- Health endpoint changes
- New environments are added
- Alerting thresholds need adjustment
- New synthetic tests are added

## Additional Resources

- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [Node.js HTTP/HTTPS Documentation](https://nodejs.org/api/http.html)
- [SRE Best Practices](https://sre.google/sre-book/table-of-contents/)

