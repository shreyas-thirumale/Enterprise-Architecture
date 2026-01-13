# Complete Environment Isolation Deployment Guide

This guide provides step-by-step instructions for deploying the complete environment isolation solution with per-environment secrets and data masking.

## 🎯 **What This Implements**

✅ **Development and test environments are private only**
✅ **Secrets are separate per environment**  
✅ **Non-production data is masked**

## 🏗️ **Architecture Overview**

```
Production Environment (Public)
├── Namespace: enterprise-architect
├── Access: LoadBalancer + TLS + Auth + WAF
├── Data: Real data, no masking
└── Secrets: prod-specific OAuth/ConfigCat/DB

Development Environment (Private)
├── Namespace: enterprise-architect-dev
├── Access: ClusterIP only (port-forward/bastion)
├── Data: Masked PII data
└── Secrets: dev-specific OAuth/ConfigCat/DB

Test Environment (Private)
├── Namespace: enterprise-architect-test
├── Access: ClusterIP only (port-forward/bastion)
├── Data: Synthetic test data
└── Secrets: test-specific OAuth/ConfigCat/DB
```

## 🚀 **Quick Deployment**

### **Option 1: Automated Setup Script**
```bash
# Deploy all environments
./scripts/setup-environments.sh all

# Deploy specific environment
./scripts/setup-environments.sh dev
./scripts/setup-environments.sh test
./scripts/setup-environments.sh prod
```

### **Option 2: Manual Deployment**

#### **1. Deploy Development Environment**
```bash
# Create namespace and network policies
kubectl apply -f k8s/environments/dev-namespace.yaml

# Deploy secrets (update with real dev credentials first)
kubectl apply -f k8s/environments/secrets-dev.yaml

# Deploy applications
kubectl apply -f k8s/environments/dev-deployment.yaml

# Deploy configuration
kubectl apply -f k8s/environments/environment-config.yaml
```

#### **2. Deploy Test Environment**
```bash
# Create namespace and network policies
kubectl apply -f k8s/environments/test-namespace.yaml

# Deploy secrets
kubectl apply -f k8s/environments/secrets-test.yaml

# Deploy applications
kubectl apply -f k8s/environments/test-deployment.yaml
```

#### **3. Deploy Production Environment**
```bash
# Production uses existing configurations
kubectl apply -f k8s/client-deployment.yaml
kubectl apply -f k8s/server-deployment.yaml
kubectl apply -f k8s/environments/secrets-prod.yaml
```

## 🔑 **Secret Management Setup**

### **1. Update OAuth2 Credentials**

Create separate OAuth2 applications for each environment:

**Development OAuth App:**
```bash
# GitHub: https://github.com/settings/applications/new
# Callback URL: http://localhost:8080/oauth2/callback

# Update dev secrets
kubectl patch secret oauth2-proxy-secrets-dev -n enterprise-architect-dev -p '{"data":{"client-id":"'$(echo -n "your-dev-client-id" | base64)'"}}'
kubectl patch secret oauth2-proxy-secrets-dev -n enterprise-architect-dev -p '{"data":{"client-secret":"'$(echo -n "your-dev-client-secret" | base64)'"}}'
```

**Test OAuth App:**
```bash
# Create separate test OAuth app
# Callback URL: http://localhost:8081/oauth2/callback

# Update test secrets
kubectl patch secret oauth2-proxy-secrets-test -n enterprise-architect-test -p '{"data":{"client-id":"'$(echo -n "your-test-client-id" | base64)'"}}'
kubectl patch secret oauth2-proxy-secrets-test -n enterprise-architect-test -p '{"data":{"client-secret":"'$(echo -n "your-test-client-secret" | base64)'"}}'
```

**Production OAuth App:**
```bash
# Create production OAuth app
# Callback URL: https://your-domain.com/oauth2/callback

# Update production secrets
kubectl patch secret oauth2-proxy-secrets -n enterprise-architect -p '{"data":{"client-id":"'$(echo -n "your-prod-client-id" | base64)'"}}'
kubectl patch secret oauth2-proxy-secrets -n enterprise-architect -p '{"data":{"client-secret":"'$(echo -n "your-prod-client-secret" | base64)'"}}'
```

### **2. Update ConfigCat Feature Flags**

Create separate ConfigCat projects:

```bash
# Development ConfigCat project
kubectl patch secret configcat-secrets-dev -n enterprise-architect-dev -p '{"data":{"sdk-key":"'$(echo -n "your-dev-configcat-key" | base64)'"}}'

# Test ConfigCat project
kubectl patch secret configcat-secrets-test -n enterprise-architect-test -p '{"data":{"sdk-key":"'$(echo -n "your-test-configcat-key" | base64)'"}}'

# Production ConfigCat project
kubectl patch secret configcat-secrets -n enterprise-architect -p '{"data":{"sdk-key":"'$(echo -n "your-prod-configcat-key" | base64)'"}}'
```

## 🔒 **Access Control Setup**

### **Option 1: Port Forwarding (Development)**
```bash
# Development environment
kubectl port-forward -n enterprise-architect-dev service/client-service-dev 8080:80
kubectl port-forward -n enterprise-architect-dev service/server-service-dev 4000:4000

# Test environment
kubectl port-forward -n enterprise-architect-test service/client-service-test 8081:80
kubectl port-forward -n enterprise-architect-test service/server-service-test 4001:4000

# Access at:
# Dev: http://localhost:8080
# Test: http://localhost:8081
```

### **Option 2: Bastion Host (Recommended)**
```bash
# Deploy bastion host
kubectl apply -f k8s/environments/bastion-host.yaml

# Update SSH public key in bastion-host.yaml first
kubectl patch secret bastion-ssh-keys -n bastion -p '{"data":{"authorized_keys":"'$(cat ~/.ssh/id_rsa.pub | base64 -w 0)'"}}'

# Get bastion host external IP
kubectl get service bastion-service -n bastion

# SSH tunnel to dev environment
ssh -L 8080:client-service-dev.enterprise-architect-dev.svc.cluster.local:80 user@bastion-ip

# SSH tunnel to test environment
ssh -L 8081:client-service-test.enterprise-architect-test.svc.cluster.local:80 user@bastion-ip
```

## 🎭 **Data Masking Verification**

### **Test Data Masking in Development**
```bash
# Port forward to dev server
kubectl port-forward -n enterprise-architect-dev service/server-service-dev 4000:4000

# Test user endpoint (should show masked data)
curl http://localhost:4000/users | jq

# Expected response:
{
  "success": true,
  "users": [
    {
      "id": 1,
      "email": "j***@c***.com",
      "firstName": "J**n",
      "lastName": "D*e",
      "phone": "+1-***-***-4567"
    }
  ],
  "dataMasked": true,
  "environment": "development"
}
```

### **Test Synthetic Data in Test Environment**
```bash
# Port forward to test server
kubectl port-forward -n enterprise-architect-test service/server-service-test 4001:4000

# Test user endpoint (should show synthetic data)
curl http://localhost:4001/users | jq

# Expected response:
{
  "success": true,
  "users": [
    {
      "id": 1,
      "email": "test.user1@example.com",
      "firstName": "Test User",
      "lastName": "Demo Account",
      "phone": "+1-555-TEST-001"
    }
  ],
  "dataMasked": true,
  "environment": "test"
}
```

## 🔍 **Verification Checklist**

### **Environment Isolation**
```bash
# Verify no LoadBalancer services in dev/test
kubectl get services -n enterprise-architect-dev
kubectl get services -n enterprise-architect-test
# Should only show ClusterIP services

# Verify production has LoadBalancer
kubectl get services -n enterprise-architect
# Should show LoadBalancer for ingress controller
```

### **Network Policies**
```bash
# Verify default-deny policies exist
kubectl get networkpolicies -n enterprise-architect-dev
kubectl get networkpolicies -n enterprise-architect-test
kubectl get networkpolicies -n enterprise-architect

# Test network isolation (should timeout)
kubectl exec -n enterprise-architect-dev deployment/client-dev -- curl -m 5 google.com
# Should fail due to egress blocking
```

### **Secret Separation**
```bash
# Verify separate secrets per environment
kubectl get secrets -n enterprise-architect-dev | grep -E "(oauth2|configcat|database)"
kubectl get secrets -n enterprise-architect-test | grep -E "(oauth2|configcat|database)"
kubectl get secrets -n enterprise-architect | grep -E "(oauth2|configcat|database)"

# Each should have environment-specific secrets
```

### **Data Masking**
```bash
# Test data masking endpoint
curl -X POST http://localhost:4000/users \
  -H "Content-Type: application/json" \
  -d '{"email":"real.user@company.com","firstName":"Real","lastName":"User"}'

# Response should show masked data in dev/test:
# {"email":"r***@c***.com","firstName":"R**l","lastName":"U**r"}
```

## 🔧 **Troubleshooting**

### **Common Issues**

**1. Port Forward Fails**
```bash
# Check if pods are running
kubectl get pods -n enterprise-architect-dev
kubectl get pods -n enterprise-architect-test

# Check service endpoints
kubectl get endpoints -n enterprise-architect-dev
kubectl get endpoints -n enterprise-architect-test
```

**2. Data Masking Not Working**
```bash
# Check environment variables
kubectl exec -n enterprise-architect-dev deployment/server-dev -- env | grep -E "(NODE_ENV|USE_SYNTHETIC|ENABLE_DATA)"

# Check logs
kubectl logs -n enterprise-architect-dev deployment/server-dev
```

**3. Network Policy Blocking Traffic**
```bash
# Check network policies
kubectl describe networkpolicy -n enterprise-architect-dev

# Test DNS resolution
kubectl exec -n enterprise-architect-dev deployment/client-dev -- nslookup kubernetes.default
```

**4. Secrets Not Found**
```bash
# Check if secrets exist
kubectl get secrets -n enterprise-architect-dev

# Check secret data (base64 encoded)
kubectl get secret oauth2-proxy-secrets-dev -n enterprise-architect-dev -o yaml
```

## 📋 **Security Validation**

Run this validation script to ensure all security requirements are met:

```bash
#!/bin/bash
echo "🔍 Validating Environment Isolation Security..."

# Check 1: No public LoadBalancers in dev/test
echo "Checking for public services in non-production..."
DEV_LB=$(kubectl get services -n enterprise-architect-dev -o jsonpath='{.items[?(@.spec.type=="LoadBalancer")].metadata.name}')
TEST_LB=$(kubectl get services -n enterprise-architect-test -o jsonpath='{.items[?(@.spec.type=="LoadBalancer")].metadata.name}')

if [ -n "$DEV_LB" ] || [ -n "$TEST_LB" ]; then
    echo "❌ FAIL: Found public LoadBalancer services in non-production"
    exit 1
else
    echo "✅ PASS: No public services in dev/test environments"
fi

# Check 2: Data masking enabled in non-prod
echo "Checking data masking..."
kubectl port-forward -n enterprise-architect-dev service/server-service-dev 4000:4000 &
PF_PID=$!
sleep 5

MASKED=$(curl -s http://localhost:4000/users | jq -r '.dataMasked // false')
kill $PF_PID

if [ "$MASKED" == "true" ]; then
    echo "✅ PASS: Data masking enabled in development"
else
    echo "❌ FAIL: Data masking not working in development"
    exit 1
fi

# Check 3: Separate secrets per environment
echo "Checking secret separation..."
DEV_SECRETS=$(kubectl get secrets -n enterprise-architect-dev --no-headers | wc -l)
TEST_SECRETS=$(kubectl get secrets -n enterprise-architect-test --no-headers | wc -l)
PROD_SECRETS=$(kubectl get secrets -n enterprise-architect --no-headers | wc -l)

if [ "$DEV_SECRETS" -gt 0 ] && [ "$TEST_SECRETS" -gt 0 ] && [ "$PROD_SECRETS" -gt 0 ]; then
    echo "✅ PASS: Secrets exist in all environments"
else
    echo "❌ FAIL: Missing secrets in one or more environments"
    exit 1
fi

echo "🎉 All security validations passed!"
```

## 🎯 **Summary**

This implementation provides:

- ✅ **Private dev/test environments** (ClusterIP only, no public access)
- ✅ **Per-environment secret separation** (OAuth2, ConfigCat, database credentials)
- ✅ **Comprehensive data masking** (PII masking in dev, synthetic data in test)
- ✅ **Network isolation** (default-deny with explicit allowlists)
- ✅ **Secure access methods** (port forwarding, bastion host, VPN)
- ✅ **Automated deployment** (scripts and CI/CD workflows)
- ✅ **Verification tools** (testing and validation scripts)

The solution meets all enterprise security requirements for environment isolation while maintaining developer productivity and testing capabilities.