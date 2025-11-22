# Enterprise-Architect-Prototype

Project to design QPC Enterprise architecture

## Container Security & Hardening

This repository implements hardened container builds and Kubernetes deployments following security best practices as part of the **KR (PE) Hardened Containers** initiative.

### Dockerfile Security Features

Both client and server Dockerfiles are hardened with:

- **Minimal Base Images**: Using `alpine` variants with pinned SHA256 digests for reproducibility
  - Client: `nginx:1.27-alpine` with digest pinning
  - Server: `node:20-alpine` with digest pinning
- **Non-Root Execution**: Containers run as dedicated non-root users (UID 1001)
- **Multi-Stage Builds**: Separate build and runtime stages to reduce attack surface
- **Minimal Packages**: Only production dependencies included in final images
- **Health Checks**: Built-in HEALTHCHECK directives for container orchestration
- **Security Hardening**:
  - No sudo access
  - Minimal package installation
  - Capabilities dropped (via Kubernetes securityContext)
  - Build tools removed from production images

### Kubernetes Security Hardening

All Kubernetes manifests in `k8s/` directory include:

- **Security Contexts**:
  - `runAsNonRoot: true` - Prevents root execution
  - `runAsUser: 1001` - Specific non-root user
  - `allowPrivilegeEscalation: false` - Blocks privilege escalation
  - `readOnlyRootFilesystem: false` - Configured per workload needs
  - `capabilities.drop: ALL` - Drops all Linux capabilities
- **Health Probes**:
  - `livenessProbe` - Detects and restarts unhealthy containers
  - `readinessProbe` - Ensures traffic only routed to ready pods
- **Resource Limits**: CPU and memory requests/limits defined for all containers
- **Pod Security**: Restricted Pod Security Standards enforced
- **Service Accounts**: Non-default service accounts with minimal permissions

### Container Image Scanning

#### Automated Scanning in CI/CD

The security scanning workflow (`.github/workflows/security-scans.yml`) includes:

1. **Trivy Filesystem Scan**: Scans source code and dependencies for vulnerabilities
2. **Trivy Docker Image Scan**: **FAILS on CRITICAL/HIGH vulnerabilities**
   - Builds Docker images during PR
   - Scans both client and server images
   - Workflow fails if CRITICAL or HIGH severity vulnerabilities detected
   - Generates SARIF reports for GitHub Security tab integration

#### Image Scanning Workflow

```yaml
- Builds hardened Docker images
- Scans with Trivy (vulnerability, secret, config scanning)
- Evaluates scan results
- FAILS if CRITICAL or HIGH vulnerabilities found
- Uploads SARIF reports as artifacts
```

**Failure Policy**: The workflow will **fail** if any CRITICAL or HIGH severity vulnerabilities are detected in container images. This ensures:
- No vulnerable images are merged
- Security vulnerabilities are addressed before deployment
- Compliance with KR (PE) Hardened Containers requirements

#### Viewing Scan Results

Scan results are available as:
- **Artifacts**: Uploaded to workflow runs (`trivy-image-reports`)
- **SARIF**: Available in GitHub Security tab (Code Scanning)
- **PR Comments**: Summary posted on pull requests

### Building Container Images Locally

```bash
# Build client image
docker build -t enterprise-architect/client:latest -f client/Dockerfile ./client

# Build server image
docker build -t enterprise-architect/server:latest -f server/Dockerfile ./server

# Scan images locally with Trivy
trivy image enterprise-architect/client:latest
trivy image enterprise-architect/server:latest
```

### Deploying to Kubernetes

```bash
# Apply Kubernetes manifests
kubectl apply -f k8s/

# Verify deployments
kubectl get pods -n enterprise-architect
kubectl get services -n enterprise-architect
```

### Security Scanning Best Practices

1. **Regular Updates**: Base images are pinned with digests; update regularly for security patches
2. **Review Scan Results**: Always review CRITICAL/HIGH findings before merging
3. **Dependency Updates**: Keep npm dependencies up-to-date to reduce vulnerability surface
4. **Image Pinning**: Production deployments should pin specific image versions/digests
5. **Continuous Monitoring**: Set up alerts for new vulnerabilities in deployed images

### Related Documentation

- [Engineering Assurance Addendum](./playbook/addendums/Engineering-Assurance-Addendum.md) - Security policies and procedures
- [POLICIES.md](./playbook/POLICIES.md) - Development policies and guidelines
