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
