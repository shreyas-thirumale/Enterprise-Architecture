# Enterprise Architecture Project Playbook — Policies

**Mirror Location**: This is a mirror of [playbook/POLICIES.md](../../playbook/POLICIES.md)

This document outlines standard guidelines for committing code, branching, creating pull requests, merging changes, and maintaining versioned documentation. These policies apply to all projects in the Enterprise Architecture portfolio.

---

## RACI Matrix for Policy Management

| Activity | Architecture Guild | Platform Security | Legal & Compliance | Engineering Teams |
|----------|-------------------|-------------------|-------------------|-------------------|
| Policy Creation | **R** (Responsible) | C (Consulted) | C (Consulted) | I (Informed) |
| Policy Approval | **A** (Accountable) | C (Consulted) | C (Consulted) | I (Informed) |
| Security Policy Review | C (Consulted) | **R** (Responsible) | C (Consulted) | I (Informed) |
| Legal Compliance Review | C (Consulted) | C (Consulted) | **A** (Accountable) | I (Informed) |
| Policy Implementation | C (Consulted) | C (Consulted) | I (Informed) | **R** (Responsible) |
| Policy Updates | **R** (Responsible) | C (Consulted) | C (Consulted) | I (Informed) |

**Review SLA**: Policy updates are reviewed within 5 business days as per KR O09-KR08.

---

## 1. Commit Guidelines

- Use **Conventional Commits** for all changes:

  ```
  <type>(<scope>): <short description>
  ```

  Example: `chore(playbook): add version tracking for policies`

- Commit types
  - `feat` — new feature or capability
  - `fix` — bug fix or correction
  - `chore` — tooling, configuration, or documentation
  - `docs` — documentation changes
  - `ci` — workflow or CI/CD updates
  - `test` — adding or updating automated tests

- Best practices
  - Keep the subject concise (≈72 characters)
  - Use imperative tense (e.g., "Add feature" not "Added feature")
  - Run linters and tests before committing
  - Commit logical changes separately; avoid bundling unrelated changes

---

## 2. Branching & Pushing

- Create a feature branch from the main development branch (`main` or `develop`):

  ```bash
  git checkout -b feature/<short-description>
  ```

- Push the branch to remote:

  ```bash
  git push -u origin feature/<short-description>
  ```

- Do not push directly to `main`.
- Use descriptive, lowercase branch names separated by dashes (`-`).

---

## 3. Pull Request (PR) Guidelines

- Open PRs from feature branches to the main development branch.
- Complete the PR template with:
  - KR / Task Title
  - Notes (optional)
  - Definition of Done
  - Reviewer Checklist
- Reviewers should confirm:
  - Commits follow Conventional Commits
  - Automated tests pass
  - Global code coverage meets thresholds
  - CI/CD workflows succeed
  - Documentation versioning is consistent (e.g., `version.txt` updated when required)

---

## 4. Merging Guidelines

- PRs can be merged only after:
  - Required approvals/reviews are obtained
  - All CI/CD checks pass
- Prefer "Squash and merge" to keep a clean history
- Delete feature branches after merge to reduce clutter

---

## 5. CHANGELOG.md Update Guidelines

- Every task or policy change must have an entry in `CHANGELOG.md`.
- Entry format:

  ```markdown
  ## v<version> - YYYY-MM-DD

  - Brief description of change or enhancement
  ```

- Examples:

  ```markdown
  ## v2.3.0 - 2025-09-29

  - Added standardized PR template and reviewer checklist

  ## v2.2.1 - 2025-09-22

  - Updated automated test coverage requirements to 80%
  ```

- Update `version.txt` only when a new release version is published.
- Keep entries concise but descriptive.

---

## 6. Versioning & Tagging

- Follow Semantic Versioning: `MAJOR.MINOR.PATCH`.
- When releasing:
  - Update `version.txt` with the new version
  - Tag the repository:

    ```bash
    git tag -a v2.3.0 -m "Update: PR template and reviewer checklist"
    git push origin v2.3.0
    ```

- Tags allow referencing specific releases across projects.

---

## 7. General Workflow Tips

- Keep your branch up-to-date with the main development branch:

  ```bash
  git fetch origin
  git rebase origin/main
  ```

- Coordinate with other contributors when working on related changes.
- Use PR descriptions and reviewer checklists for clarity and consistency.
- Maintain a clear separation between policy/documentation changes and functional code changes.

---

## Cross-References

- **Primary Location**: [playbook/POLICIES.md](../../playbook/POLICIES.md)
- **Engineering Assurance**: [Engineering-Assurance-Addendum.md](./Engineering-Assurance-Addendum.md)
- **Change History**: [CHANGELOG.md](./CHANGELOG.md)