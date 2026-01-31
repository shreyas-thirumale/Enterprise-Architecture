# ADR-0003: OAuth2 Proxy for Authentication

## Status
Accepted

## Context
The application needs secure authentication that supports multiple identity providers (GitHub, Google, Azure) without implementing custom authentication logic in the application code. We need a solution that works with our Kubernetes ingress setup.

## Decision
We will use OAuth2 Proxy as a reverse proxy for authentication with the following setup:

- **OAuth2 Proxy**: Handles authentication flow and session management
- **Identity Providers**: Support for GitHub, Google, Azure, OIDC
- **Session Storage**: Secure HTTP-only cookies with encryption
- **Integration**: NGINX Ingress annotations for seamless integration

## Consequences

### Positive
- **Security**: No authentication logic in application code
- **Flexibility**: Support for multiple identity providers
- **Standards Compliance**: Uses standard OAuth2/OIDC protocols
- **Session Management**: Secure cookie-based sessions
- **User Context**: User information passed to backend via headers
- **Centralized Auth**: Single authentication point for all services

### Negative
- **Additional Component**: Another service to maintain and monitor
- **Single Point of Failure**: If OAuth2 proxy fails, entire app is inaccessible
- **Provider Dependency**: Relies on external identity providers
- **Configuration Complexity**: Requires proper setup of OAuth apps

## Alternatives Considered

### Application-Level Authentication
- **Pros**: Full control, no additional components
- **Cons**: Complex implementation, security risks, maintenance burden
- **Rejected**: Increases development complexity and security risk

### API Gateway Authentication
- **Pros**: Centralized, feature-rich, enterprise-grade
- **Cons**: Vendor lock-in, cost, complexity for simple use case
- **Rejected**: Overkill for current requirements

### Basic Authentication
- **Pros**: Simple, built into HTTP
- **Cons**: Not secure, poor user experience, no SSO
- **Rejected**: Doesn't meet security requirements

## Implementation Details

### OAuth2 Proxy Configuration
```yaml
# Key environment variables
OAUTH2_PROXY_PROVIDER: "github"  # or google, azure, oidc
OAUTH2_PROXY_CLIENT_ID: "from-oauth-app"
OAUTH2_PROXY_CLIENT_SECRET: "from-oauth-app"  
OAUTH2_PROXY_COOKIE_SECRET: "32-byte-random-key"
OAUTH2_PROXY_COOKIE_SECURE: "true"
OAUTH2_PROXY_COOKIE_HTTPONLY: "true"
```

### NGINX Ingress Integration
```yaml
annotations:
  nginx.ingress.kubernetes.io/auth-url: "https://$host/oauth2/auth"
  nginx.ingress.kubernetes.io/auth-signin: "https://$host/oauth2/start"
  nginx.ingress.kubernetes.io/auth-response-headers: "X-Auth-Request-User,X-Auth-Request-Email"
```

### Security Features
- **HTTPS Only**: All authentication flows over TLS
- **Secure Cookies**: HttpOnly, Secure, SameSite attributes
- **CSRF Protection**: Built-in CSRF token validation
- **Session Timeout**: Configurable session expiration

### User Context
The backend receives user information via headers:
- `X-Auth-Request-User`: Username/ID from provider
- `X-Auth-Request-Email`: User's email address
- `X-Auth-Request-Access-Token`: OAuth access token (if enabled)

## References
- [OAuth2 Proxy Documentation](https://oauth2-proxy.github.io/oauth2-proxy/)
- [OAuth 2.0 RFC](https://tools.ietf.org/html/rfc6749)
- [OpenID Connect Specification](https://openid.net/connect/)
- [NGINX Ingress Auth Annotations](https://kubernetes.github.io/ingress-nginx/examples/auth/oauth-external-auth/)