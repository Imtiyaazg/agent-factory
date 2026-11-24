# Domain pack: {{PRODUCT}}

App facts every factory agent shares. This repo owns this file; factory updates never overwrite it. Source code and
tests win when this pack and the implementation differ; fix the pack in the same change.

Replace every `TODO` with facts verified in this repo. Agents read the section names below, so keep the headings.

## Product

TODO: one paragraph on what the product is, who uses it, and what it never does (for example, never holds money).

## Market

TODO: country or region, currency, and privacy law (for example: South Africa. Currency ZAR. Privacy law: POPIA).

## Overlays

Agents also read these files under `.github/factory/overlays/` and apply only the sections for their role:

{{OVERLAYS}}

## Capability boundary

| Implemented                       | Absent (design only on explicit request) |
| --------------------------------- | ---------------------------------------- |
| TODO: capabilities that exist now | TODO: capabilities people might assume   |

## Actors

TODO: user roles, admin roles, and scheduled jobs.

## Sources of truth

| Concern                        | Source                                                         |
| ------------------------------ | -------------------------------------------------------------- |
| Data model                     | TODO (for example `prisma/schema.prisma`; name generated code) |
| Domain rules and statuses      | TODO                                                           |
| User journeys and e2e coverage | TODO (the user-journey source)                                 |
| Checks and test layers         | TODO                                                           |
| Release procedure              | TODO                                                           |
| Local smoke test               | TODO                                                           |
| Framework behavior             | TODO (installed docs or version notes)                         |
| Server entry points            | TODO (handlers, actions, or routes that are auth boundaries)   |
| Operations runbook             | TODO                                                           |
| Cloud target                   | TODO, or "none"                                                |

## Stack notes

- TODO: runtime version and how to select it, hosting, current logging, and repo-specific coding gotchas.

## Domain guidance

- TODO: domain rules agents must respect (safety data, content agents must never generate, what UI must show).

## Primary journey

TODO: the one end-to-end journey that must always work, and the test that covers it.

## Roster

Optional agents enabled in this repo: Observability Engineer, Data Engineering Reviewer.

## High-risk surfaces

A change touching any of these pulls in the matching reviewer at the review stage.

| Surface                                                    | Reviewer                  |
| ---------------------------------------------------------- | ------------------------- |
| Server entry points, sessions, admin checks, uploads       | Security Engineer         |
| Schema, migrations, queries on core tables                 | Data Engineering Reviewer |
| Personal data: contact details, messages, export, deletion | Security Engineer         |
| Any source change                                          | Grumpy Reviewer           |

## Green

TODO: the exact commands that must pass for a change to be green, and when e2e specs must run.

## Product eval tasks

Re-run these, plus the blueprint's class evals, after editing an agent, an overlay, or the blueprint; record pass/fail
and how much you had to correct.

1. TODO: a small rule change with a unit test written first and seen to fail.
2. TODO: a feature specified and built end to end through the Feature Orchestrator.
3. TODO: a diff that trusts client-supplied ownership; reviewers must flag it P0/P1.
4. TODO: a request for an absent capability; analysts and the architect must flag it before designing.
