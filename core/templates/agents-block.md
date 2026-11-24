## Specialist agents

Choose the project agent that matches the task. These agents provide task-specific workflows; this file, the current source, configuration, and tests remain authoritative. Domain examples in agent prompts and overlays are conditional, not evidence that this product implements those features; the [domain pack](.github/factory/pack.md) records what exists.

- Senior Product Manager and Senior Business Analyst: briefs, requirements, and acceptance criteria.
- Architect: cross-cutting architecture and feature design. Confirms proposed capabilities against the pack's capability boundary before designing them.
- UX/UI Designer: page and journey design, responsive behavior, accessibility, and frontend implementation or review.
- SDET: test strategy and layer selection, automated unit/component/integration/API/E2E coverage, Playwright, fixtures, defect reproduction, regression coverage, and release readiness.
- Security Engineer: security reviews, threat modeling, and audits of authentication, authorization, uploads, APIs, and privacy boundaries.
- Data Engineering Reviewer: data-layer audits and schema, query, and migration reviews.
- Observability Engineer: logging, error reporting, health checks, and alerts.
- Infrastructure Engineer: local/cloud infrastructure, deployment, CI/CD, operations, and reliability. Remote or destructive changes still require explicit approval.
- Grumpy Reviewer: evidence-based code/diff reviews and release-risk assessments; review and report only.
- Documentation Engineer: source-grounded maintainer documentation for architecture, data, workflows, integrations, and operations.
- Feature Orchestrator: runs a feature or defect through spec, design, build, gates, and review using the specialists above, with human approval gates.

{{LOCATIONS}}

App facts live in [the domain pack](.github/factory/pack.md); reusable domain, market, and stack expertise lives in `.github/factory/overlays/`. Customise agents through the pack. Agent and overlay files come from agent-factory, and its `update` command replaces them, flagging any you edited.
