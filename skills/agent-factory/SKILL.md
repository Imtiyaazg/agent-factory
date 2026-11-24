---
name: agent-factory
description: Install, update, or check the agent factory (role agents, blueprint, overlays, domain pack) in the current repo for VS Code and Claude Code.
disable-model-invocation: true
---

The agent factory ships role agents that read a per-repo **domain pack** (`.github/factory/pack.md`) and the overlays it
lists. The CLI copies the shared files; your job is the judgement the CLI can't make: choosing overlays and writing a
pack grounded in this repo's evidence.

## Locate the CLI

Use the first that works, and call it `af` below:

1. `node <clone>/bin/agent-factory.mjs`, where `<clone>` is the agent-factory checkout this skill folder lives in
   (`../..` from this file when the skill is symlinked from a clone).
2. `npx --yes github:Imtiyaazg/agent-factory`.

`af --help` lists the commands and the overlays available.

## Install

1. Read the repo's README, package manifest, schema, test config, and docs. Pick targets (`vscode`, `claude`, or both)
   and overlays: a domain overlay only when the product matches it, a market overlay for the product's market, and a
   stack overlay only when its framework and ORM are actually installed. Confirm the choice with the human. Done when the
   human has agreed the targets and overlay list.
2. Run `af init --targets <t> --overlays <o> --product "<name>"`. Done when every file under "Left unchanged" has a
   decision from the human: keep theirs, or re-run with `--force`.
3. Fill in `.github/factory/pack.md`. Replace each `TODO` with a fact you verified in source, config, or docs, and link
   the source. Name absent capabilities people would plausibly ask for, so analysts catch them. Ask the human for
   anything the repo can't show (market, privacy law, release procedure, what must never be generated). Done when no
   `TODO` remains, or each remaining one is listed back to the human as an open question.
4. Verify: the agents appear in the picker (VS Code) or `/agents` (Claude Code), and the Senior Business Analyst, given
   one capability the pack lists as absent, returns it as an open question instead of writing requirements.

## Update

Run `af update`. It replaces files the repo hasn't edited, creates missing ones, removes ones the factory dropped, and
lists edited files it kept. For each kept file, show the human the diff against the factory version and ask whether to
keep the local edit or re-run with `--force`; if a local edit is a fact about this repo, move it into the pack instead.
Then re-run the pack's product evals.

## Status

`af status` reports the installed version and any managed files edited or missing.
