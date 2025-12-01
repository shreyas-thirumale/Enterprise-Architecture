# Rollback Drill Guide

This guide provides step-by-step instructions for performing a rollback drill to verify that the application can recover from a bad deployment. This is a critical practice for ensuring deployment safety and meeting the KR "Feature Flags and Rollback Drill" requirement.

## Prerequisites

- Access to the application repository
- Access to GitHub Actions (or your CI/CD system)
- Access to ConfigCat dashboard (for feature flag rollback)
- Ability to deploy to a test/staging environment
- Access to application logs and monitoring

## Drill Overview

**Objective:** Verify that we can quickly rollback a problematic deployment and restore service.

**Success Criteria:**
- [ ] Bad release is deployed and validated as broken
- [ ] Rollback procedure is executed successfully
- [ ] Application recovers to previous working state
- [ ] Feature flag gate still prevents risky code from executing
- [ ] All steps are documented and completed within target time (15-30 minutes)

## Step-by-Step Rollback Drill

### Phase 1: Prepare and Deploy a "Bad" Release

#### Step 1.1: Create a Test Bad Release

For this drill, we'll simulate a bad release by introducing a breaking change:

1. **Create a test branch:**
   ```bash
   git checkout -b rollback-drill-bad-release
   ```

2. **Introduce a breaking change** (for testing purposes):
   ```bash
   # Edit server/index.js and add a breaking change
   # Example: Add a syntax error or crash the server on startup
   ```

   Example breaking change in `server/index.js`:
   ```javascript
   // Add this after app initialization to simulate a crash
   app.get("/test-crash", (req, res) => {
     throw new Error("Simulated crash for rollback drill");
   });
   ```

3. **Commit and push:**
   ```bash
   git add server/index.js
   git commit -m "ROLLBACK DRILL: Simulated bad release"
   git push origin rollback-drill-bad-release
   ```

#### Step 1.2: Deploy the Bad Release

**Option A: Via GitHub Actions (if automated deployment exists)**

1. Create a PR from `rollback-drill-bad-release` to main
2. Merge the PR (or manually trigger deployment workflow)
3. Wait for deployment to complete

**Option B: Manual Deployment (for local/staging)**

1. Build the application:
   ```bash
   cd server
   npm install
   npm start
   ```

2. Verify the bad release is deployed:
   ```bash
   # Test the breaking endpoint
   curl http://localhost:4000/test-crash
   # Should return an error or crash
   ```

#### Step 1.3: Validate Bad Behavior

1. **Check application health:**
   ```bash
   curl http://localhost:4000/health
   # Should still work (health endpoint unaffected)
   ```

2. **Test the breaking endpoint:**
   ```bash
   curl http://localhost:4000/test-crash
   # Should return 500 error or crash
   ```

3. **Check application logs:**
   ```bash
   # View logs to confirm error
   # Look for: "Simulated crash for rollback drill"
   ```

4. **Document the issue:**
   - Note the error message
   - Note the timestamp
   - Take a screenshot if possible

**Expected Output:**
- Application may still run but has a broken endpoint
- Error logs show the simulated crash
- Health endpoint may or may not be affected depending on implementation

---

### Phase 2: Execute Rollback

#### Step 2.1: Choose Rollback Method

**Method 1: Feature Flag Rollback (Fastest - Recommended First)**

If the issue is with a feature behind a flag:

1. **Access ConfigCat Dashboard:**
   - Go to https://app.configcat.com
   - Log in to your account
   - Navigate to your product/project

2. **Toggle Feature Flag OFF:**
   - Find `risky_feature_flag`
   - Toggle it to OFF
   - Save changes

3. **Wait for Propagation:**
   - Wait up to 60 seconds for the change to take effect
   - ConfigCat polls every 60 seconds by default

4. **Verify Rollback:**
   ```bash
   curl http://localhost:4000/feature-flags/test
   # Should show: "status": "OFF"
   ```

5. **Test Application:**
   ```bash
   # Test that the risky feature is disabled
   curl -X POST http://localhost:4000/notes/ \
     -H "Content-Type: application/json" \
     -d '{"text": "a"}'
   # Should succeed (using stable validation path)
   ```

**Method 2: GitHub Actions Rollback**

1. **Identify Last Good Release:**
   ```bash
   # List recent releases
   git tag -l "v*" | sort -V | tail -5
   ```

2. **Re-run Previous Successful Workflow:**
   - Go to GitHub: `https://github.com/YOUR_ORG/YOUR_REPO/actions`
   - Find the last successful "Playbook Release" workflow
   - Click on the workflow run
   - Click "Re-run jobs" (three dots menu)
   - Select "Re-run all jobs"

3. **Wait for Deployment:**
   - Monitor the workflow run
   - Wait for completion

4. **Verify Rollback:**
   ```bash
   # Test that the bad endpoint is gone
   curl http://localhost:4000/test-crash
   # Should return 404 (endpoint doesn't exist in previous version)
   ```

**Method 3: Git-based Rollback**

1. **Revert the Bad Commit:**
   ```bash
   git checkout main
   git revert HEAD  # Reverts the last commit
   git push origin main
   ```

2. **Or Checkout Previous Tag:**
   ```bash
   git checkout v1.0.0  # Use your last known good version
   # Update playbook/version.txt if needed
   git commit -m "Rollback to v1.0.0"
   git push origin main
   ```

**Method 4: Kubernetes Rollback (if deployed to K8s)**

1. **Check Deployment History:**
   ```bash
   kubectl rollout history deployment/server -n enterprise-architect
   kubectl rollout history deployment/client -n enterprise-architect
   ```

2. **Rollback to Previous Revision:**
   ```bash
   kubectl rollout undo deployment/server -n enterprise-architect
   kubectl rollout undo deployment/client -n enterprise-architect
   ```

3. **Verify Rollback:**
   ```bash
   kubectl rollout status deployment/server -n enterprise-architect
   kubectl rollout status deployment/client -n enterprise-architect
   ```

#### Step 2.2: Validate Recovery

1. **Check Application Health:**
   ```bash
   curl http://localhost:4000/health
   # Should return: {"status":"healthy",...}
   ```

2. **Test Core Functionality:**
   ```bash
   # Test notes endpoint
   curl -X POST http://localhost:4000/notes/ \
     -H "Content-Type: application/json" \
     -d '{"text": "Test note after rollback"}'
   # Should succeed
   ```

3. **Verify Bad Endpoint is Gone:**
   ```bash
   curl http://localhost:4000/test-crash
   # Should return 404 (endpoint removed in rollback)
   ```

4. **Check Feature Flag Status:**
   ```bash
   curl http://localhost:4000/feature-flags/test
   # Should show current flag status
   ```

5. **Review Application Logs:**
   - Check that no errors are present
   - Verify normal operation

**Expected Output:**
- Application returns to previous working state
- Health endpoint responds correctly
- Core features work as expected
- Bad endpoint/feature is no longer accessible
- No errors in logs

---

### Phase 3: Verify Feature Flag Gate

#### Step 3.1: Test Feature Flag Control

1. **Check Current Flag Status:**
   ```bash
   curl http://localhost:4000/feature-flags/test
   ```

2. **Test with Flag OFF:**
   - Ensure `risky_feature_flag` is OFF in ConfigCat
   - Wait 60 seconds
   - Test notes endpoint with short text:
     ```bash
     curl -X POST http://localhost:4000/notes/ \
       -H "Content-Type: application/json" \
       -d '{"text": "a"}'
     ```
   - Should succeed (stable validation path)

3. **Test with Flag ON:**
   - Toggle `risky_feature_flag` to ON in ConfigCat
   - Wait 60 seconds
   - Test notes endpoint with short text:
     ```bash
     curl -X POST http://localhost:4000/notes/ \
       -H "Content-Type: application/json" \
       -d '{"text": "a"}'
     ```
   - Should fail with validation error (enhanced validation path)

4. **Toggle Flag Back OFF:**
   - Set flag back to OFF
   - Verify stable path works again

**Expected Output:**
- Feature flag status endpoint shows correct state
- Flag OFF: Uses stable validation (accepts any non-empty text)
- Flag ON: Uses enhanced validation (rejects short/long text)
- Flag toggle takes effect within 60 seconds
- Both code paths work correctly

---

### Phase 4: Cleanup and Documentation

#### Step 4.1: Clean Up Test Changes

1. **Remove Test Branch:**
   ```bash
   git checkout main
   git branch -D rollback-drill-bad-release
   git push origin --delete rollback-drill-bad-release
   ```

2. **Remove Test Endpoint:**
   - Remove the `/test-crash` endpoint from code
   - Commit and push cleanup

#### Step 4.2: Document Results

Create a rollback drill report with:

- **Date/Time:** When the drill was performed
- **Duration:** How long the rollback took
- **Method Used:** Which rollback method was tested
- **Issues Found:** Any problems encountered
- **Success Criteria Met:** Checklist of completed items
- **Lessons Learned:** What could be improved

**Example Report:**
```
Rollback Drill Report
Date: 2024-01-15
Duration: 12 minutes
Method: Feature Flag Rollback + GitHub Actions Re-run

Issues Found:
- None

Success Criteria:
✅ Bad release deployed and validated
✅ Rollback executed successfully
✅ Application recovered
✅ Feature flag gate verified
✅ All steps completed within 15 minutes

Lessons Learned:
- Feature flag rollback is fastest (no deployment needed)
- GitHub Actions re-run is reliable for code rollbacks
- Documentation is clear and easy to follow
```

---

## Troubleshooting

### Rollback Takes Too Long

- **Issue:** Rollback procedure takes more than 30 minutes
- **Solution:** 
  - Use feature flag rollback first (fastest)
  - Have rollback procedures documented and practiced
  - Automate rollback steps where possible

### Feature Flag Not Updating

- **Issue:** Flag toggle doesn't take effect
- **Solution:**
  - Check ConfigCat SDK key is correct
  - Wait up to 60 seconds for polling interval
  - Check server logs for ConfigCat errors
  - Verify flag name matches exactly: `risky_feature_flag`

### Application Doesn't Recover

- **Issue:** After rollback, application still has issues
- **Solution:**
  - Verify you rolled back to the correct version
  - Check that all services were rolled back
  - Review logs for persistent errors
  - Consider database/state rollback if needed

### Can't Find Previous Good Release

- **Issue:** Don't know which version to rollback to
- **Solution:**
  - Check git tags: `git tag -l "v*"`
  - Review GitHub Releases page
  - Check CI/CD workflow history for last successful run
  - Use feature flags to disable problematic features instead

---

## Success Criteria Checklist

Before considering the drill complete, verify:

- [ ] Bad release was successfully deployed
- [ ] Bad behavior was validated and documented
- [ ] Rollback procedure was executed (at least one method)
- [ ] Application recovered to working state
- [ ] Health checks pass
- [ ] Core functionality works
- [ ] Feature flag gate prevents risky code when flag is OFF
- [ ] Feature flag gate allows risky code when flag is ON
- [ ] All test changes were cleaned up
- [ ] Drill results were documented

---

## Frequency

**Recommended:** Perform rollback drills at least once per quarter, or:
- Before major releases
- After significant infrastructure changes
- When new team members join
- After implementing new rollback procedures

---

## Additional Resources

- [Feature Flag Testing Guide](./FEATURE_FLAG_TESTING.md)
- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [ConfigCat Documentation](https://configcat.com/docs/)
- [Kubernetes Rollback Guide](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/#rolling-back-a-deployment)

---

## Notes

- This drill should be performed in a test/staging environment, not production
- Always have a rollback plan before deploying to production
- Feature flags provide the fastest rollback method (no deployment needed)
- Practice makes perfect - regular drills ensure team readiness

