# Architecture Decision Records (ADRs)

This directory contains Architecture Decision Records for key architectural choices in the Enterprise Architect project.

## What are ADRs?

Architecture Decision Records (ADRs) are documents that capture important architectural decisions made along with their context and consequences. They help teams understand why certain decisions were made and provide a historical record of architectural evolution.

## ADR Format

We use the following format for ADRs:

```markdown
# ADR-XXXX: [Title]

## Status
[Proposed | Accepted | Deprecated | Superseded]

## Context
[What is the issue that we're seeing that is motivating this decision or change?]

## Decision
[What is the change that we're proposing and/or doing?]

## Consequences
[What becomes easier or more difficult to do because of this change?]

## Alternatives Considered
[What other options were considered?]

## References
[Links to relevant documentation, discussions, or external resources]
```

## Current ADRs

| ADR | Title | Status | Date |
|-----|-------|--------|------|
| [ADR-0001](./ADR-0001-microservices-architecture.md) | Microservices Architecture with Client-Server Separation | Accepted | 2025-01-30 |
| [ADR-0002](./ADR-0002-kubernetes-deployment.md) | Kubernetes-based Deployment Strategy | Accepted | 2025-01-30 |
| [ADR-0003](./ADR-0003-oauth2-authentication.md) | OAuth2 Proxy for Authentication | Accepted | 2025-01-30 |
| [ADR-0004](./ADR-0004-environment-isolation.md) | Environment Isolation Strategy | Accepted | 2025-01-30 |

## Bounded Contexts

The following bounded contexts have been identified:

### 1. Client Application Context
- **Responsibility**: User interface and user experience
- **Technology**: React.js, Create React App
- **Boundaries**: No direct database access, communicates only via API
- **Location**: `/client/`

### 2. Server API Context  
- **Responsibility**: Business logic, data processing, API endpoints
- **Technology**: Node.js, Express.js
- **Boundaries**: No direct UI concerns, provides RESTful API
- **Location**: `/server/`

### 3. Infrastructure Context
- **Responsibility**: Deployment, scaling, security, monitoring
- **Technology**: Kubernetes, Docker, NGINX Ingress
- **Boundaries**: No application logic, focuses on platform concerns
- **Location**: `/k8s/`

### 4. Security Context
- **Responsibility**: Authentication, authorization, data protection
- **Technology**: OAuth2 Proxy, TLS, WAF, Network Policies
- **Boundaries**: Cross-cutting security concerns
- **Location**: `/k8s/oauth2-proxy.yaml`, `/k8s/ingress.yaml`

## Continuous Integration Boundary Rules

The following CI rules enforce bounded context boundaries:

```yaml
# Example ESLint rule to prevent cross-context imports
rules:
  "no-restricted-imports": [
    "error",
    {
      "patterns": [
        {
          "group": ["../server/*"],
          "message": "Client code cannot import from server context"
        },
        {
          "group": ["../client/*"], 
          "message": "Server code cannot import from client context"
        }
      ]
    }
  ]
```

## Review Process

- ADRs must be reviewed by the Architecture Guild
- All ADRs require approval before implementation
- Deprecated ADRs should reference their replacement
- ADRs should be updated when decisions change