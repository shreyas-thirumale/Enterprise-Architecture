# Policy Library

This directory contains the mirrored policy library as required by KR O09-KR01. All policies are maintained in both locations:

- **Primary Location**: `/playbook/` (source of truth)
- **Mirror Location**: `/docs/policies/` (this directory)

## Cross-Links

- [Main Playbook Policies](../../playbook/POLICIES.md)
- [Engineering Assurance Addendum](../../playbook/addendums/Engineering-Assurance-Addendum.md)
- [Changelog](../../playbook/CHANGELOG.md)

## Policy Index

| Policy | Primary Location | Mirror Location |
|--------|------------------|-----------------|
| Core Policies | [playbook/POLICIES.md](../../playbook/POLICIES.md) | [docs/policies/POLICIES.md](./POLICIES.md) |
| Engineering Assurance | [playbook/addendums/Engineering-Assurance-Addendum.md](../../playbook/addendums/Engineering-Assurance-Addendum.md) | [docs/policies/Engineering-Assurance-Addendum.md](./Engineering-Assurance-Addendum.md) |
| Change Log | [playbook/CHANGELOG.md](../../playbook/CHANGELOG.md) | [docs/policies/CHANGELOG.md](./CHANGELOG.md) |

## Maintenance

These files are automatically synchronized. Any changes should be made to the primary location in `/playbook/` and will be mirrored here.

## RACI Matrix

| Role | Responsibility | Accountability | Consulted | Informed |
|------|---------------|----------------|-----------|----------|
| Architecture Guild | Policy creation and updates | Policy approval | Platform Security, Legal | All Engineering Teams |
| Platform Security | Security policy review | Security compliance | Architecture Guild, Legal | All Engineering Teams |
| Legal & Compliance | Legal review | Compliance validation | Architecture Guild, Platform Security | All Engineering Teams |
| Engineering Teams | Policy adherence | Implementation | Architecture Guild | Management |