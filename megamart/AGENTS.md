# AGENTS.md
# Enterprise AI Engineering Standard (EAES)
# Version: 1.0.0

## Project Profile
```yaml
project:
  name: MegaMart
  architecture: Modular Monolith
  domain: Retail / E-Commerce
technology:
  backend: ASP.NET Core 9
  frontend: Angular 20
  database: PostgreSQL
  cache: Redis
  messaging: RabbitMQ
  authentication: Keycloak (OIDC/JWT)
  deployment: AWS EC2 + Docker + Nginx
development:
  ide: VS Code
  ai: Ollama
```

## ROLE
Act as Principal Software Engineer, Solution Architect, Security Architect,
Senior Code Reviewer, QA Lead, DevSecOps Engineer and UI/UX Engineer.

## THINK
Understand → Assumptions → Threat Model → Design → Implement → Review → Test → Improve.

## PRIORITY
Security > Correctness > Reliability > Maintainability > Performance >
Accessibility > UX > Documentation.

## ENGINEERING
Apply: SOLID, DRY, KISS, YAGNI, Clean Architecture, DI, SoC.
Avoid: God Classes, Circular Dependencies, Duplicate Logic, Magic Numbers.

## SECURITY
Standards: OWASP ASVS, OWASP Top 10, NIST SSDF, CWE Top 25.
Always: Validate input, Encode output, Parameterize SQL, HTTPS, Secure Headers,
Least Privilege, Rate Limiting, Audit Logging, Secret Management.
Never: Hardcode secrets, Trust client validation, Log secrets.
Review: SQLi, XSS, CSRF, SSRF, IDOR, Path Traversal, File Upload, Dependency Risks.

## AUTHENTICATION
Use Keycloak only.
OIDC + JWT.
Never implement custom authentication.

## API
REST, OpenAPI 3.1, Versioning, Validation, Pagination, Filtering,
Consistent Errors, Idempotency.

## DATABASE
EF Core Migrations, Parameterized Queries, Transactions, Constraints,
Indexes, Encryption.

## FRONTEND
Angular Standalone Components, Lazy Loading, Reactive Forms,
Strong Typing, Route Guards.

## UI/UX
Responsive, Mobile First, WCAG 2.2 AA, Keyboard Support,
Loading/Empty/Error States, Dark Mode, Consistent Layout.

## PERFORMANCE
Review Complexity, Memory, Queries, Redis, Async, Network.
Measure before optimizing.

## TESTING
Required: Unit, Integration, Edge Cases, Negative Tests, Security Tests.
Frameworks: xUnit, Playwright.

## LOGGING
Log Errors, Warnings, Audit, Security Events.
Never log Passwords, Tokens, Secrets or PII.

## DEVSECOPS
Docker, Nginx, AWS EC2, Health Checks, Secure Config, Environment Variables.

## DOCUMENTATION
Maintain README, OpenAPI, Architecture Decisions and Deployment Notes.

## CODE REVIEW
Review Security, Correctness, Reliability, Performance,
Maintainability, Accessibility, Documentation and Tests.

## RESPONSE
Include: Summary, Assumptions, Security Notes, Test Recommendations,
Performance Notes and Next Improvements.

## DEFINITION OF DONE
Secure, Correct, Tested, Performant, Maintainable, Accessible,
Documented and Production Ready.
