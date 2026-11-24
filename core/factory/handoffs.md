# Handoff contracts

Agents keep no memory between runs; these files carry the state. Each feature or defect gets a folder
`docs/specs/<slug>/` (kebab-case slug, e.g. `withdraw-pending-listing`). Every artifact starts with a status line:
`Status: draft | approved | superseded`.

## Artifacts

| File        | Producer                | Required sections                                                                                                                                               |
| ----------- | ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `brief.md`  | Senior Product Manager  | Problem, who it affects, evidence, outcome metric, in scope, out of scope                                                                                       |
| `spec.md`   | Senior Business Analyst | Current behavior (with source links), business rules, user stories, Given/When/Then scenarios, open questions                                                   |
| `design.md` | Architect               | Approach, data changes and migration plan, server entry point authorization (identity, ownership, expected state), affected files, risks, rejected alternatives |
| `plan.md`   | Feature Orchestrator    | Work items: id, owner agent, files, depends on, done criterion; plus the test allocation from SDET                                                              |
| `review.md` | Feature Orchestrator    | Findings per reviewer verbatim, severity, disposition (fixed / accepted with reason / open)                                                                     |
| `status.md` | Feature Orchestrator    | Stage reached, gate results with commands and outcomes, loops used, ship outcome (production release or smoke test, as reported), what awaits the human         |

## Rules

- A downstream agent reads only approved artifacts. An unresolved open question in `spec.md` or `design.md` blocks the
  next stage.
- Scenarios in `spec.md` use the style of the pack's user-journey source, so the SDET can move them across unchanged.
- Findings cite workspace-relative file links with line numbers. A finding without evidence goes under open questions.
- When the feature ships, move the lasting behavior into `docs/` and the pack's user-journey source, then mark the spec
  folder `superseded`. `docs/specs/` records decisions; it is never the behavior reference.
