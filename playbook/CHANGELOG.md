## v1.0.1 - 2025-10-14
- KR **O02-KR02 – Static, Secrets, Dependency, and Image Scans**.
- Consolidated AppSec checks into a single grouped workflow: `.github/workflows/security-scans.yml`.
  - **Dependency & basic secret scan** (legacy job preserved verbatim).
  - **Gitleaks (OSS)** secret scan — non-blocking, artifacts uploaded.
  - **Semgrep (OSS)** SAST — non-blocking, SARIF + summary artifacts.
  - **Trivy (OSS)** filesystem/image scan — non-blocking, SARIF + summary artifacts.
- Artifacts uploaded per job; **findings tracked via GitHub Issues** with a **7-day SLA** for High/Critical.

## v1.0.0 - 2025-09-29
Initial creation of the Enterprise Architecture Playbook
Added repository policies for commits, PRs, branching, merging, and versioning
Set up version.txt to track playbook version
Added PR template with reviewer checklist
Set up EC2 instance for hosting the project
Initialized client application using Create React App (CRA)
