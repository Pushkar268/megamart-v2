# DEV — DevSecOps Policies (20)

| ID | Policy |
|----|--------|
| DEV-001 | Keep a reproducible build with a lockfile |
| DEV-002 | Run unit/integration tests in CI on every PR |
| DEV-003 | Run secret scanning in CI (e.g. gitleaks) |
| DEV-004 | Run dependency/SCA scanning in CI |
| DEV-005 | Run SAST on supported languages when available |
| DEV-006 | Fail builds on critical/high findings unless explicitly waived |
| DEV-007 | Run DAST/baseline scans against staging for major releases |
| DEV-008 | Only test environments you are authorized to attack |
| DEV-009 | Use least-privilege CI/CD credentials and OIDC where possible |
| DEV-010 | Protect main branch; require review for production paths |
| DEV-011 | Inject secrets at runtime; never bake into images |
| DEV-012 | Prefer multi-stage, minimal container images |
| DEV-013 | Scan container images for CVEs before deploy |
| DEV-014 | Provide health/readiness endpoints for services |
| DEV-015 | Centralize structured logs and metrics; alert on auth spikes/5xx |
| DEV-016 | Separate dev/stage/prod accounts and data |
| DEV-017 | Infrastructure changes are reviewed and auditable |
| DEV-018 | Document rollback for every production deploy path |
| DEV-019 | Backup/restore verified periodically for critical data |
| DEV-020 | Track SSDL activities: threat model, review, scan, fix, retest |
