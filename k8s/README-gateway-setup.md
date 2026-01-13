# API Gateway Setup Guide

This directory contains a complete API gateway implementation with TLS, authentication, rate limiting, and WAF protection for the Enterprise Architect project.

## 🚀 Quick Start

### Prerequisites
- Kubernetes cluster (1.19+)
- kubectl configured
- Helm 3.x installed
- Domain name with DNS control

### 1. Deploy Infrastructure Components

```bash
# Deploy NGINX Ingress Controller with ModSecurity WAF
kubectl apply -f k8s/ingress-controller.yaml

# Deploy Cert-Manager for automatic TLS certificates
kubectl apply -f k8s/cert-manager.yaml

# Wait for cert-manager to be ready
kubectl wait --for=condition=ready pod -l app.kubernetes.io/name=cert-manager -n cert-manager --timeout=300s
```

### 2. Configure OAuth2 Authentication

Edit `k8s/oauth2-proxy.yaml` and update:

```yaml
# Replace these base64-encoded values:
data:
  client-id: "your-oauth-client-id-base64"
  client-secret: "your-oauth-client-secret-base64" 
  cookie-secret: "32-byte-random-secret-base64"
```

Generate secrets:
```bash
# GitHub OAuth App (create at https://github.com/settings/applications/new)
echo -n "your-github-client-id" | base64
echo -n "your-github-client-secret" | base64

# Cookie secret (32 bytes)
python3 -c 'import secrets,base64; print(base64.b64encode(secrets.token_bytes(32)).decode())'
```

Deploy OAuth2 Proxy:
```bash
kubectl apply -f k8s/oauth2-proxy.yaml
```

### 3. Update Domain Configuration

Edit `k8s/ingress.yaml` and replace:
- `enterprise-architect.example.com` → your domain
- `api.enterprise-architect.example.com` → your API subdomain
- Update email in `k8s/cert-manager.yaml`

### 4. Deploy Gateway and Policies

```bash
# Deploy main ingress with TLS, auth, rate limiting, WAF
kubectl apply -f k8s/ingress.yaml

# Deploy additional policies and monitoring
kubectl apply -f k8s/api-gateway-policies.yaml
kubectl apply -f k8s/monitoring-and-logging.yaml
```

### 5. Verify Deployment

```bash
# Check ingress controller
kubectl get pods -n ingress-nginx

# Check certificates
kubectl get certificates -n enterprise-architect

# Check ingress
kubectl get ingress -n enterprise-architect

# Test endpoints
curl -I https://your-domain.com
```

## 🔒 Security Features Implemented

### ✅ **Transport Layer Security (TLS)**
- **Automatic certificates**: Let's Encrypt via cert-manager
- **TLS 1.2/1.3 only**: Older protocols disabled
- **Strong ciphers**: ECDHE with AES-GCM
- **HSTS headers**: Strict-Transport-Security with preload
- **Certificate monitoring**: Alerts 7 days before expiry

### ✅ **Authentication**
- **OAuth2 Proxy**: GitHub, Google, Azure, OIDC support
- **Session management**: Secure cookies with HttpOnly, Secure, SameSite
- **User headers**: X-Auth-Request-User, X-Auth-Request-Email passed to backend
- **Bypass protection**: Auth endpoints properly excluded

### ✅ **Rate Limiting**
- **Per-IP limits**: 10 RPS, 300 RPM, 5 concurrent connections
- **Endpoint-specific**: Stricter limits on auth endpoints (5 RPS, 100 RPM)
- **Global zones**: Separate rate limit zones for different endpoint types
- **429 responses**: Proper HTTP status codes for rate limited requests

### ✅ **Web Application Firewall (WAF)**
- **ModSecurity**: OWASP Core Rule Set (CRS) enabled
- **SQL injection protection**: Automatic detection and blocking
- **XSS protection**: Cross-site scripting attack prevention
- **Custom rules**: Suspicious user agents, file extensions, parameter limits
- **Audit logging**: All blocked requests logged for analysis

### ✅ **Additional Security Headers**
- **X-Frame-Options**: DENY (clickjacking protection)
- **X-Content-Type-Options**: nosniff (MIME sniffing protection)
- **X-XSS-Protection**: 1; mode=block (XSS filter)
- **Content-Security-Policy**: Restrictive CSP policy
- **Referrer-Policy**: strict-origin-when-cross-origin
- **Permissions-Policy**: Disabled dangerous browser features

## 📊 Monitoring and Alerting

### Metrics Available
- Request rate and error rate by ingress
- Rate limiting triggers (429 responses)
- WAF blocks (403 responses)
- SSL certificate expiry times
- Response latency percentiles

### Alerts Configured
- High error rate (>5% for 5 minutes)
- Rate limiting triggered (>10 requests in 5 minutes)
- WAF blocking requests (>5 blocks in 5 minutes)
- SSL certificate expiring (<7 days)
- High latency (95th percentile >1s)

### Grafana Dashboard
- Real-time security metrics
- Request patterns and anomalies
- Geographic request distribution
- Authentication success/failure rates

## 🔧 Configuration Options

### OAuth Providers
Update `oauth2-proxy.yaml` environment variables:

```yaml
# GitHub
- name: OAUTH2_PROXY_PROVIDER
  value: "github"

# Google
- name: OAUTH2_PROXY_PROVIDER
  value: "google"

# Azure AD
- name: OAUTH2_PROXY_PROVIDER
  value: "azure"

# Generic OIDC
- name: OAUTH2_PROXY_PROVIDER
  value: "oidc"
- name: OAUTH2_PROXY_OIDC_ISSUER_URL
  value: "https://your-oidc-provider.com"
```

### Rate Limiting Adjustment
Modify annotations in `ingress.yaml`:

```yaml
# More restrictive
nginx.ingress.kubernetes.io/limit-rps: "5"
nginx.ingress.kubernetes.io/limit-rpm: "100"

# More permissive  
nginx.ingress.kubernetes.io/limit-rps: "20"
nginx.ingress.kubernetes.io/limit-rpm: "600"
```

### WAF Rule Customization
Edit `api-gateway-policies.yaml` ModSecurity rules:

```yaml
# Block specific countries
SecRule REMOTE_ADDR "@geoLookup" \
  "id:2008,phase:1,block,msg:'Blocked country: %{GEO.COUNTRY_CODE}',chain"
SecRule GEO:COUNTRY_CODE "@within CN RU KP"

# Custom application rules
SecRule REQUEST_URI "@beginsWith /admin" \
  "id:2009,phase:1,block,msg:'Admin access blocked'"
```

## 🚨 Troubleshooting

### Common Issues

**Certificate not issued:**
```bash
kubectl describe certificate enterprise-architect-tls -n enterprise-architect
kubectl logs -n cert-manager deployment/cert-manager
```

**OAuth2 authentication failing:**
```bash
kubectl logs -n enterprise-architect deployment/oauth2-proxy
# Check client ID/secret and redirect URL configuration
```

**Rate limiting too aggressive:**
```bash
# Check rate limit status
kubectl logs -n ingress-nginx deployment/ingress-nginx-controller | grep "limiting requests"

# Adjust limits in ingress.yaml annotations
```

**WAF blocking legitimate requests:**
```bash
# Check ModSecurity logs
kubectl exec -n ingress-nginx deployment/ingress-nginx-controller -- tail -f /var/log/modsec_audit.log

# Disable specific rules by ID
nginx.ingress.kubernetes.io/modsecurity-snippet: |
  SecRuleRemoveById 920100
```

### Health Checks

```bash
# Ingress controller health
kubectl get pods -n ingress-nginx
curl -k https://your-domain.com/healthz

# Certificate status
kubectl get certificates -n enterprise-architect
openssl s_client -connect your-domain.com:443 -servername your-domain.com

# OAuth2 proxy health
kubectl get pods -n enterprise-architect -l app=oauth2-proxy
curl -k https://your-domain.com/oauth2/ping
```

## 📋 Security Checklist

- [ ] Domain DNS configured and pointing to cluster
- [ ] OAuth2 provider configured (GitHub/Google/Azure)
- [ ] Client ID/secret properly base64 encoded
- [ ] Email address updated in cert-manager ClusterIssuer
- [ ] Rate limits appropriate for your traffic
- [ ] WAF rules tested and not blocking legitimate traffic
- [ ] Monitoring and alerting configured
- [ ] SSL certificates automatically renewing
- [ ] Security headers present in responses
- [ ] Authentication working for protected endpoints
- [ ] Rate limiting triggering for excessive requests

## 🔄 Maintenance

### Certificate Renewal
Certificates auto-renew via cert-manager. Monitor with:
```bash
kubectl get certificates -n enterprise-architect -w
```

### WAF Rule Updates
OWASP CRS updates automatically with ingress controller updates. Custom rules in `api-gateway-policies.yaml`.

### OAuth2 Secret Rotation
```bash
# Generate new cookie secret
kubectl patch secret oauth2-proxy-secrets -n enterprise-architect -p '{"data":{"cookie-secret":"'$(python3 -c 'import secrets,base64; print(base64.b64encode(secrets.token_bytes(32)).decode())')'"}}' 

# Restart OAuth2 proxy to pick up new secret
kubectl rollout restart deployment/oauth2-proxy -n enterprise-architect
```

This implementation provides enterprise-grade API gateway security meeting all requirements for TLS, authentication, rate limiting, and WAF protection.