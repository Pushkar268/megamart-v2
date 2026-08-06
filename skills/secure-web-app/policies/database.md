# DB — Database Policies (20)

| ID | Policy |
|----|--------|
| DB-001 | Use parameterized queries / ORM bindings exclusively |
| DB-002 | Define PK, FK, unique, and check constraints for integrity |
| DB-003 | Add indexes for real query paths; avoid unused indexes |
| DB-004 | Prevent N+1 queries; eager/batch load deliberately |
| DB-005 | Use transactions for atomic multi-row changes |
| DB-006 | Choose isolation level consciously for concurrent writes |
| DB-007 | Store migrations in VCS; apply via controlled pipeline |
| DB-008 | Prefer reversible migrations; document forward-only ones |
| DB-009 | Never run ad-hoc destructive SQL in production without change control |
| DB-010 | Use least-privilege DB roles per service |
| DB-011 | Enforce tenant/owner predicates in repositories by default |
| DB-012 | Encrypt or hash sensitive columns as required |
| DB-013 | Avoid selecting `*`; project only needed columns |
| DB-014 | Cap result sets; no unbounded full-table reads in app paths |
| DB-015 | Plan backups, PITR, and restore drills for production data |
| DB-016 | Separate read replicas only when correctness and lag are understood |
| DB-017 | Soft deletes must not break uniqueness or authz checks |
| DB-018 | Migrate data safely (batched, observable, restartable) |
| DB-019 | Review slow queries; explain plans for hot paths |
| DB-020 | Test migrations and constraints in CI against a real engine when practical |
