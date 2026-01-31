# Change Log

**Mirror Location**: This is a mirror of [playbook/CHANGELOG.md](../../playbook/CHANGELOG.md)

---

## RACI Matrix for Change Management

| Activity | Architecture Guild | Platform Security | Legal & Compliance | Engineering Teams |
|----------|-------------------|-------------------|-------------------|-------------------|
| Change Documentation | **R** (Responsible) | C (Consulted) | I (Informed) | **R** (Responsible) |
| Version Approval | **A** (Accountable) | C (Consulted) | C (Consulted) | I (Informed) |
| Release Tagging | **R** (Responsible) | C (Consulted) | I (Informed) | C (Consulted) |
| Change Communication | C (Consulted) | C (Consulted) | I (Informed) | **R** (Responsible) |

---

## v1.0.3 – 2025-01-30
- (O04-KR04) **API Versioning and Deprecation**: Implemented version headers, API version endpoint, and deprecation notices in server middleware
- (O07-KR01) **Architecture Decision Records**: Created comprehensive ADR structure with 4 initial ADRs documenting microservices, Kubernetes, OAuth2, and environment isolation decisions
- (O07-KR02) **Shared Libraries**: Implemented 3 shared libraries (validation, logging, utils) used across client and server applications
- (O07-KR03) **Event Bus Implementation**: Created event bus with idempotency, dead-letter queue, and comprehensive testing endpoints
- (O07-KR04) **Quarterly Architecture Reviews**: Established review process with Q1 2025 review completed, action items tracked
- (O07-KR05) **Composition Over Inheritance Guardrails**: Enhanced ESLint rules with complexity limits, inheritance restrictions, and bounded context enforcement
- (O09-KR01) **Policy Library Mirror**: Created /docs/policies directory mirroring playbook policies with cross-links
- (O09-KR08) **CODEOWNERS Implementation**: Added automated reviewer assignment for Architecture Guild and Platform Security teams
- (O09-KR14) **RACI Tables**: Added Responsibility, Accountability, Consulted, Informed matrices to all policy documents

---

## v1.0.2 – 2025-10-21
- (O02-KR01) Implemented repo-wide SBOM generation (CycloneDX) and keyless artifact signing with in-pipeline verification; SBOMs, signatures, and bundles uploaded as CI artifacts and attached to releases.
- (O09-KR09) **Readability and Accessibility Rules** Added vale accessibility checks (`.github/workflows/vale.yml`)
- (O02-KR04) Added License Compliance Gate CI workflow to block disallowed OSS licenses; generates JSON reports for client & server and fails on denylist violations.


---

## v1.0.1 - 2025-10-16
- (O02-KR02) **Static, Secrets, Dependency, and Image Scans:** Grouped all security and vulnerability scans into a single unified workflow (`.github/workflows/security-scans.yml`) combining dependency audits, secret scans, SAST (Semgrep), and Trivy (image/fs).  
- (O02-KR03) **Dynamic Application Security Testing (DAST):** Implemented OWASP ZAP DAST workflow (`.github/workflows/dast-scan-zap.yml`) targeting staging for automated dynamic testing.  
- (O09-KR11) **Client-Facing Addendum Pack:** Added Engineering Assurance Addendum (`playbook/addendums/Engineering-Assurance-Addendum.md`) summarizing key controls, compliance readiness, and buyer benefits.  
- (O08-KR05) **Intern Engineering Guide in Pull Requests** Added DRY, KISS, and composition best-practice checks to PR template for reviewers.

---

## v1.0.0 - 2025-09-29
Initial creation of the Enterprise Architecture Playbook  
Added repository policies for commits, PRs, branching, merging, and versioning  
Set up version.txt to track playbook version  
Added PR template with reviewer checklist  
Set up EC2 instance for hosting the project  
Initialized client application using Create React APP (CRA)

---

## Cross-References

- **Primary Location**: [playbook/CHANGELOG.md](../../playbook/CHANGELOG.md)
- **Core Policies**: [POLICIES.md](./POLICIES.md)
- **Engineering Assurance**: [Engineering-Assurance-Addendum.md](./Engineering-Assurance-Addendum.md)