## v1.0.4 - 2025-10-15
**KR O09-KR11 – Client-Facing Engineering Assurance Addendum Pack**  
- Added a sanitized, client-ready **Engineering Assurance Addendum** summarizing governance, AppSec, PlatformSec, infrastructure, and compliance practices.  
- Document highlights structured controls, evidence examples, and buyer outcomes to demonstrate engineering maturity.  
- Added under `playbook/addendums/Engineering-Assurance-Addendum.md`.  
- Ready for **Legal & Compliance** review and PDF publishing.  
- Updated `version.txt` to **v1.0.4**.

---

## v1.0.2 - 2025-10-14
**KR O02-KR03 – Dynamic Application Security Testing (DAST)**  
- Implemented automated **OWASP ZAP baseline scan** workflow (`.github/workflows/dast-scan-zap.yml`).  
- Configured to target **https://staging.enterprise-architect.io**, with fallback to local (`http://localhost:3000`) if staging is unreachable.  
- Runs on every pull request; non-blocking by design to support iterative fixes.  
- Uploads **HTML, Markdown, and SARIF** artifacts and posts a summary comment on the PR.  
- Fulfills AppSec objective for continuous DAST coverage — all **High/Critical** vulnerabilities must be remediated within **7 days**, per security policy.  

---

## v1.0.1 - 2025-10-14
- KR **O02-KR02 – Static, Secrets, Dependency, and Image Scans**.  
- Consolidated AppSec checks into a single grouped workflow: `.github/workflows/security-scans.yml`.  
  - **Dependency & basic secret scan** (legacy job preserved verbatim).  
  - **Gitleaks (OSS)** secret scan — non-blocking, artifacts uploaded.  
  - **Semgrep (OSS)** SAST — non-blocking, SARIF + summary artifacts.  
  - **Trivy (OSS)** filesystem/image scan — non-blocking, SARIF + summary artifacts.  
- Artifacts uploaded per job; **findings tracked via GitHub Issues** with a **7-day SLA** for High/Critical.  

---

## v1.0.0 - 2025-09-29
Initial creation of the Enterprise Architecture Playbook  
Added repository policies for commits, PRs, branching, merging, and versioning  
Set up version.txt to track playbook version  
Added PR template with reviewer checklist  
Set up EC2 instance for hosting the project  
Initialized client application using Create React App (CRA)
