# REV — Code Review Policies (20)

| ID | Policy |
|----|--------|
| REV-001 | Review security first, then correctness |
| REV-002 | Verify authorization on every new/changed resource path |
| REV-003 | Reject hardcoded secrets and unsafe logging |
| REV-004 | Reject injection risks and unsafe string-built queries/commands |
| REV-005 | Check validation at trust boundaries |
| REV-006 | Confirm error handling fails securely |
| REV-007 | Assess reliability: retries, timeouts, idempotency |
| REV-008 | Assess performance risks on hot paths |
| REV-009 | Require tests for new logic and bug fixes |
| REV-010 | Check readability and naming |
| REV-011 | Reject unnecessary complexity and speculative code |
| REV-012 | Ensure API consistency with existing conventions |
| REV-013 | Verify migrations/constraints for data changes |
| REV-014 | Check accessibility for UI changes |
| REV-015 | Classify findings: Critical / High / Medium / Low / Suggestion |
| REV-016 | Every finding includes why, impact, and concrete fix |
| REV-017 | Do not approve known Critical/High security issues |
| REV-018 | Prefer small, reviewable diffs |
| REV-019 | Call out missing docs when behavior contracts change |
| REV-020 | Re-review after significant push-back changes |
