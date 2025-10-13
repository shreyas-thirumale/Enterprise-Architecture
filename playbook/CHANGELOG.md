v1.1.0 - 2025-10-13
Grouped security scans into a unified GitHub Actions workflow (.github/workflows/security-scans.yml)
Preserved the legacy dependency & basic secret scan job exactly as-is
Added non-blocking jobs: Gitleaks (secret scan), Semgrep (SAST), Trivy (filesystem scan), plus a PR summary comment
Removed old security.yml to prevent duplicate scans
KR: O02-KR02 – Static, Secrets, Dependency, and Image Scans (PR #10)
Artifacts: security-reports, gitleaks-report, semgrep-report, trivy-reports

v1.0.0 - 2025-09-29
Initial creation of the Enterprise Architecture Playbook
Added repository policies for commits, PRs, branching, merging, and versioning
Set up version.txt to track playbook version
Added PR template with reviewer checklist
Set up EC2 instance for hosting the project
Initialized client application using Create React App (CRA)
