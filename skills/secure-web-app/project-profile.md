# Project Profile Template

Paste a filled profile at the top of a project's `AGENTS.md` or keep a copy in
`.cursor/project-profile.yaml`. The **secure-web-app** skill reads stack cues
from the repo when present.

Keep this short — only facts the agent must not guess.

```yaml
project:
  name: MegaMart
  version: 1.0.0
  architecture: Modular Monolith
  domain: Retail / E-Commerce

technology:
  backend:
    framework: ASP.NET Core 9
    language: C# 13
    runtime: .NET 9
  frontend:
    framework: Angular 20
    language: TypeScript
    ui: Angular Material
    css: SCSS
  database:
    primary: PostgreSQL 17
    cache: Redis
    migrations: EF Core
  messaging:
    broker: RabbitMQ
  authentication:
    provider: Keycloak
    protocol: OpenID Connect
    token: JWT
  deployment:
    hosting: AWS EC2
    reverse_proxy: Nginx
    container: Docker
  cloud:
    provider: AWS
    region: ap-south-1

engineering:
  architecture:
    - Clean Architecture
    - SOLID
    - CQRS where beneficial
    - Repository Pattern
    - Dependency Injection
  security:
    - OWASP ASVS
    - OWASP Top 10
    - NIST SSDF
    - Least Privilege
    - Zero Trust
  coding:
    - DRY
    - KISS
    - YAGNI
    - Fail Fast
    - Explicit Error Handling
  testing:
    unit: xUnit
    integration: Required
    ui: Playwright
  documentation:
    api: OpenAPI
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
  never:
    - Invent APIs
    - Invent Framework Features
    - Ignore Security
    - Skip Error Handling
```

## How to use in a project

1. Copy the YAML into `AGENTS.md` (or `.cursor/rules/`) for that repo.
2. Invoke the **secure-web-app** skill when building features.
3. Change only the profile fields that differ per project — keep SEC/TEST rules in the skill.
