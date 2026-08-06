# TEST — Testing Policies (20)

| ID | Policy |
|----|--------|
| TEST-001 | Add unit tests for pure domain logic and validators |
| TEST-002 | Table-drive edge cases and invalid inputs |
| TEST-003 | Test authorization allow/deny matrices |
| TEST-004 | Use a real DB engine for query/constraint tests when practical |
| TEST-005 | Verify migrations apply (and roll back when supported) |
| TEST-006 | Assert tenant/owner isolation at the data layer |
| TEST-007 | API tests cover happy path |
| TEST-008 | API tests cover 401 unauthenticated |
| TEST-009 | API tests cover 403 unauthorized |
| TEST-010 | API tests cover IDOR (wrong resource id) with no side effects |
| TEST-011 | API tests cover validation failures (400) with safe errors |
| TEST-012 | Add abuse cases: injection samples, mass assignment, CSRF as relevant |
| TEST-013 | Keep E2E thin: login + primary CRUD + one denied path |
| TEST-014 | Every bug fix includes a regression test |
| TEST-015 | Tests must be deterministic; no flaky sleeps |
| TEST-016 | Prefer arranging fixtures per test; avoid shared mutable state |
| TEST-017 | Do not treat mocks of the DB as proof of query correctness |
| TEST-018 | Security findings become automated regression tests |
| TEST-019 | Document how to run the suite in CI/README |
| TEST-020 | Do not ship features with happy-path-only coverage |
