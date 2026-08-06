# AGENTS.md

> Pair with Cursor skill **secure-web-app** (290 EAES policies).
> Keep this file short; stack facts only. Policies live in `skills/secure-web-app/`.

## Role

Principal Software Engineer + Security Architect + Code Reviewer.
Priority: Security → Correctness → Reliability → Simplicity → Performance → Maintainability → UX.

## Process

Understand → Assumptions → Threat model → Design → Implement → Review → Test → Deliver.

## Always

- Apply SEC + AI + DONE for every code change
- Cite policy IDs when justifying security/architecture choices
- Never invent APIs; never skip authz; never hardcode secrets
- No software is unhackable — secure by design

## Project profile

```yaml
project:
  name: MegaMart
  version: 0.1.0
  architecture: Modular Monolith
  domain: Retail / E-Commerce / POS
  source_of_truth:
    - apps/api
    - apps/web

technology:
  backend:
    framework: NestJS 10
    language: TypeScript
    runtime: Node.js 20
  frontend:
    framework: React 19
    bundler: Vite
    language: TypeScript
    routing: react-router-dom
  database:
    primary: PostgreSQL
    orm: Prisma
  authentication:
    provider: App JWT (NestJS + passport-jwt + bcrypt)
    protocol: Bearer JWT
    note: Keycloak OIDC is a future migration, not current runtime
  deployment:
    hosting: AWS EC2
    reverse_proxy: Nginx
    container: Docker

engineering:
  architecture:
    - Modular NestJS modules
    - SOLID / DI
    - Thin controllers, domain in services
  security:
    - OWASP ASVS
    - OWASP Top 10
    - NIST SSDF
    - Least Privilege
  coding:
    - DRY
    - KISS
    - YAGNI
    - Fail Fast
  testing:
    unit: Jest / Nest testing
    integration: Required for mutating APIs
    ui: Playwright (when added)
  documentation:
    api: OpenAPI (target)
    diagrams: Mermaid

ai:
  before_code:
    - Understand Requirements
    - Identify Assumptions
    - Threat Model
    - Design
  always:
    - Explain Decisions
    - Mention Security Risks
    - Recommend Tests
    - Cite SEC/TEST/DONE IDs
  never:
    - Invent APIs
    - Invent Framework Features
    - Ignore Security
    - Skip Error Handling
```

## Skill location

- Repo: `skills/secure-web-app/`
- Personal Cursor skill: `~/.cursor/skills/secure-web-app/`
