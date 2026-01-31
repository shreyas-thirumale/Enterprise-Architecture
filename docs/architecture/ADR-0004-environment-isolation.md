# ADR-0004: Environment Isolation Strategy

## Status
Accepted

## Context
We need to ensure proper isolation between development, test, and production environments to prevent data leaks, configuration errors, and security breaches. Each environment should have different access patterns and data protection levels.

## Decision
We will implement comprehensive environment isolation using:

- **Kubernetes Namespaces**: Separate namespaces for each environment
- **Network Policies**: Restrict inter-environment communication
- **Separate Secrets**: Environment-specific OAuth keys and credentials
- **Data Masking**: Automatic PII masking in non-production environments
- **Access Control**: Production is public, dev/test are private (ClusterIP only)

## Consequences

### Positive
- **Data Protection**: Real data only in production, masked/synthetic in dev/test
- **Security Isolation**: Network policies prevent cross-environment access
- **Configuration Safety**: Environment-specific secrets prevent credential mix-ups
- **Compliance**: Meets data protection requirements for PII handling
- **Development Safety**: Developers can't accidentally affect production

### Negative
- **Complexity**: More complex deployment and configuration management
- **Resource Usage**: Each environment requires separate resources
- **Maintenance**: Multiple environments to maintain and monitor
- **Testing Challenges**: Need to ensure parity between environments

## Alternatives Considered

### Single Environment with Feature Flags
- **Pros**: Simpler deployment, shared resources
- **Cons**: Risk of data leaks, configuration errors affecting production
- **Rejected**: Doesn't meet security and compliance requirements

### Separate Clusters
- **Pros**: Complete isolation, no shared resources
- **Cons**: Much higher cost, complex management, resource waste
- **Rejected**: Overkill for current scale, too expensive

### Branch-based Environments
- **Pros**: Dynamic environments per feature branch
- **Cons**: Complex automation, resource intensive, hard to manage
- **Rejected**: Adds unnecessary complexity for current needs

## Implementation Details

### Environment Structure
```
Production Environment:
├── Namespace: enterprise-architect
├── Access: LoadBalancer + TLS + Auth + WAF  
├── Data: Real data, no masking
└── Secrets: prod-specific OAuth/ConfigCat/DB

Development Environment:
├── Namespace: enterprise-architect-dev
├── Access: ClusterIP only (port-forward/bastion)
├── Data: Masked PII data
└── Secrets: dev-specific OAuth/ConfigCat/DB

Test Environment:
├── Namespace: enterprise-architect-test  
├── Access: ClusterIP only (port-forward/bastion)
├── Data: Synthetic test data
└── Secrets: test-specific OAuth/ConfigCat/DB
```

### Data Masking Strategy
```javascript
// Automatic PII masking in non-production
if (process.env.NODE_ENV !== 'production') {
  // Email: john.doe@example.com -> j***@e***.com
  // Phone: +1-555-123-4567 -> +1-***-***-4567  
  // Name: John Doe -> J**n D*e
}
```

### Network Isolation
- **Default Deny**: All inter-pod communication blocked by default
- **Explicit Allow**: Only necessary communication paths allowed
- **DNS Isolation**: Services can only resolve names within their namespace
- **Ingress Isolation**: Only production has external LoadBalancer

### Secret Management
```yaml
# Separate OAuth apps for each environment
Production: github-oauth-prod-app
Development: github-oauth-dev-app  
Test: github-oauth-test-app
```

### Access Patterns
- **Production**: Public internet via LoadBalancer and domain
- **Development**: `kubectl port-forward` or bastion host
- **Test**: `kubectl port-forward` or CI/CD pipeline access

## Security Benefits
- **PII Protection**: No real user data in non-production environments
- **Credential Isolation**: Separate OAuth apps prevent token reuse
- **Network Segmentation**: Network policies enforce boundaries
- **Audit Trail**: Clear separation for compliance auditing

## References
- [Kubernetes Namespaces](https://kubernetes.io/docs/concepts/overview/working-with-objects/namespaces/)
- [Network Policies](https://kubernetes.io/docs/concepts/services-networking/network-policies/)
- [Data Masking Best Practices](https://owasp.org/www-community/controls/Data_Masking)
- [Environment Isolation Patterns](https://12factor.net/dev-prod-parity)