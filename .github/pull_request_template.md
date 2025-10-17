# Pull Request

## KR Title

<!-- Paste the KR title here -->

## Notes (optional)

<!-- Paste the Notes here (if any) -->

## Definition of Done

<!-- Paste the DoD here -->

## Best-practices Check
- [ ] Each knowledge item, logic flow, or code segment exists only in one place. (DRY - Do not Repeat Yourself)
- [ ] Change made is simple in design and implementation. (KISS - Keep It Simple, Stupid)
- [ ] Code follows composition pattern using loosely-coupled components.

If unsure if code follows best-practices, refer to this doc: [Software Engineering Guide for Interns](https://docs.google.com/document/d/1lp0Q4FKYUDVfetu8lNeaG_etGdmxuEM8sqhzU4O7xcw/edit?tab=t.0)

---

## Reviewer Checklist ✅

Before approving, please confirm that the following are satisfied:

### Code & Commit Quality

- [ ] Commits follow Conventional Commit format (type(scope): description)
- [ ] No linting or build errors
- [ ] Best-practices checks are checked and accurate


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
