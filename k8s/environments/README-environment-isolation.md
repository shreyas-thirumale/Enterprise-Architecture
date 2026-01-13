# Environment Isolation Implementation

This directory contains configurations for proper environment isolation, per-environment secrets, and data masking as required for enterprise security.

## 🔒 **Environment Isolation**

### **Development Environment (Private Only)**
- **Namespace**: `enterprise-architect-dev`
- **Access**: ClusterIP services only (no public LoadBalancer)
- **Network**: Default-deny with explicit allowlists
- **Data**: Synthetic/masked data only

### **Test Environment (Private Only)**
- **Namespace**: `enterprise-architect-test`
- **Access**: ClusterIP services only (no public LoadBalancer)
- **Network**: Default-deny with explicit allowlists
- **Data**: Synthetic data for automated testing

### **Production Environment (Public)**
- **Namespace**: `enterprise-architect`
- **Access**: LoadBalancer with TLS, authentication, WAF
- **Network**: Default-deny with explicit allowlists
- **Data**: Real data with full security controls

## 🔑 **Per-Environment Secrets**

### **Separate Secret Management**
```yaml
# Development
oauth2-proxy-secrets-dev
configcat-secrets-dev
database-secrets-dev

# Test
oauth2-proxy-secrets-test
configcat-secrets-test
database-secrets-test

# Production
oauth2-proxy-secrets
configcat-secrets
database-secrets
```

### **OAuth2 Provider Separation**
- **Dev**: Separate GitHub/Google OAuth app with dev callback URLs
- **Test**: Separate OAuth app for automated testing
- **Prod**: Production OAuth app with production domains

### **ConfigCat Feature Flag Separation**
- **Dev**: Development ConfigCat project with dev-specific flags
- **Test**: Test ConfigCat project for testing scenarios
- **Prod**: Production ConfigCat project with production flags

## 🎭 **Data Masking Implementation**

### **Automatic PII Masking**
The `dataMasking.js` middleware automatically masks sensitive data in non-production environments:

```javascript
// Email masking
john.doe@example.com → j***@e***.com

// Name masking
John Doe → J**n D*e

// Phone masking
+1-555-123-4567 → +1-***-***-4567

// Credit card masking
4111-1111-1111-1111 → ****-****-****-1111
```

### **Synthetic Data Generation**
Test environment uses synthetic data:
```javascript
// Synthetic emails
test.user1@example.com
dev.tester@sample.org
qa.engineer@testing.net

// Synthetic names
Test User
Demo Account
QA Tester

// Synthetic phones
+1-555-TEST-001
+1-555-DEMO-002
```

## 🚀 **Deployment Guide**

### **1. Deploy Development Environment**
```bash
# Create dev namespace and network policies
kubectl apply -f k8s/environments/dev-namespace.yaml

# Deploy dev secrets (update with real dev credentials)
kubectl apply -f k8s/environments/secrets-dev.yaml

# Deploy dev applications (ClusterIP only)
kubectl apply -f k8s/environments/dev-deployment.yaml
```

### **2. Deploy Test Environment**
```bash
# Create test namespace
kubectl apply -f k8s/environments/test-namespace.yaml

# Deploy test secrets
kubectl apply -f k8s/environments/secrets-test.yaml

# Deploy test applications
kubectl apply -f k8s/environments/test-deployment.yaml
```

### **3. Access Non-Production Environments**

**Option 1: Port Forwarding (Development)**
```bash
# Forward dev client
kubectl port-forward -n enterprise-architect-dev service/client-service-dev 8080:80

# Access at http://localhost:8080
```

**Option 2: Bastion Host (Recommended)**
```bash
# Deploy bastion host in same cluster
kubectl apply -f k8s/environments/bastion-host.yaml

# SSH tunnel through bastion
ssh -L 8080:client-service-dev.enterprise-architect-dev.svc.cluster.local:80 user@bastion-host
```

**Option 3: VPN Access**
- Configure VPN server in cluster
- Route dev/test traffic through VPN
- Ensure no public internet access

## 🔍 **Verification**

### **Environment Isolation Check**
```bash
# Verify no LoadBalancer services in dev/test
kubectl get services -n enterprise-architect-dev
kubectl get services -n enterprise-architect-test

# Should only show ClusterIP services
```

### **Secret Separation Check**
```bash
# Verify separate secrets per environment
kubectl get secrets -n enterprise-architect-dev
kubectl get secrets -n enterprise-architect-test
kubectl get secrets -n enterprise-architect

# Each should have environment-specific secrets
```

### **Data Masking Check**
```bash
# Test data masking in dev environment
curl -X POST http://dev-api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"real.user@company.com","name":"Real User"}'

# Response should show masked data:
# {"email":"r***@c***.com","name":"R**l U**r"}
```

## 📋 **Security Checklist**

- [ ] **Dev environment has no public LoadBalancer**
- [ ] **Test environment has no public LoadBalancer**
- [ ] **Separate OAuth2 apps for each environment**
- [ ] **Separate ConfigCat projects for each environment**
- [ ] **Data masking middleware enabled in non-prod**
- [ ] **Synthetic data used in test environment**
- [ ] **Network policies isolate environments**
- [ ] **VPN or bastion host access configured**
- [ ] **No production secrets in dev/test**
- [ ] **No production data in dev/test**

## 🔧 **Configuration Updates Needed**

### **Update Server Code**
Add data masking middleware to `server/index.js`:
```javascript
const { dataMaskingMiddleware } = require('./middleware/dataMasking');

// Apply data masking in non-production
app.use(dataMaskingMiddleware({
  sensitiveFields: ['email', 'phone', 'firstName', 'lastName', 'address']
}));
```

### **Update Environment Variables**
```bash
# Development
NODE_ENV=development
CONFIGCAT_SDK_KEY=dev-sdk-key-here
DATABASE_URL=postgresql://dev_user:dev_pass@dev-db/enterprise_architect_dev

# Test
NODE_ENV=test
CONFIGCAT_SDK_KEY=test-sdk-key-here
DATABASE_URL=postgresql://test_user:test_pass@test-db/enterprise_architect_test

# Production
NODE_ENV=production
CONFIGCAT_SDK_KEY=prod-sdk-key-here
DATABASE_URL=postgresql://prod_user:prod_pass@prod-db/enterprise_architect
```

This implementation ensures complete environment isolation, proper secret separation, and comprehensive data masking for non-production environments.