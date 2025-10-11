# Pull Request

## KR Title

<!-- Paste the KR title here -->

## Notes (optional)

<!-- Paste the Notes here (if any) -->

## Definition of Done

<!-- Paste the DoD here -->

---

## Reviewer Checklist ✅

Before approving, please confirm that the following are satisfied:

### Code & Commit Quality

- [ ] Commits follow Conventional Commit format (type(scope): description)
- [ ] No linting or build errors

### Tests

- [ ] Unit tests pass
- [ ] Integration / end-to-end tests pass (if applicable)
- [ ] Global code coverage meets the minimum threshold (e.g., 80%)

### CI / Workflows

- [ ] All GitHub Actions workflows pass
- [ ] Required approvals or reviews have been enforced
- [ ] `playbook/CHANGELOG.md` is updated with new changes from PR request
- [ ] `playbook/version.txt` is updated using **semantic versioning (x.y.z)**:
    - **x → Major:** Big, breaking changes (restructure, new framework, major policy overhaul)
    - **y → Minor:** Adds new features, sections, or policies (backward compatible)
    - **z → Patch:** Small fixes, clarifications, or KR-level updates (no breaking changes)
