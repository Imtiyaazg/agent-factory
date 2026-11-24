# agent-factory

A portable team of AI agents for software delivery: product, analysis, architecture, design, testing, security, data,
observability, infrastructure, documentation, review, and an orchestrator that runs a feature from spec to release with
human approval gates. One source installs into any repo for **VS Code** (`.github/agents/`) and **Claude Code**
(`.claude/agents/`).

## How it fits together

| Layer        | Where it lands                                | Owner                                       |
| ------------ | --------------------------------------------- | ------------------------------------------- |
| Agents       | `.github/agents/`, `.claude/agents/`          | agent-factory; `update` replaces them       |
| Blueprint    | `.github/factory/blueprint.md`, `handoffs.md` | agent-factory; `update` replaces them       |
| Overlays     | `.github/factory/overlays/*.md`               | agent-factory; installed only when chosen   |
| Domain pack  | `.github/factory/pack.md`                     | The target repo; never overwritten          |
| Instructions | Marked block in `AGENTS.md`; `CLAUDE.md`      | Block replaced on update; the rest is yours |

Agents hold no product facts. They read the pack (what the product is, what exists, sources of truth, the commands
that make a change green) and apply only the overlay sections for their role.

Overlays shipped today:

- `ecommerce`: payments, checkout, stock, and marketplace expertise.
- `market-za`: South Africa (ZAR, POPIA, VAT/CPA/ECTA, local couriers and payment providers).
- `nextjs-prisma`: Next.js, Prisma, and PostgreSQL conventions.

## Install into a repo

```sh
git clone git@github.com:Imtiyaazg/agent-factory.git ~/code/agent-factory
node ~/code/agent-factory/bin/agent-factory.mjs init --dir path/to/repo \
  --targets vscode,claude --overlays nextjs-prisma --product "My App"
```

Then fill in the TODOs in `.github/factory/pack.md`. The `agent-factory` skill walks an agent through choosing overlays
and writing the pack from repo evidence; link it into your skills folder:

```sh
ln -s ~/code/agent-factory/skills/agent-factory ~/.claude/skills/agent-factory
ln -s ~/code/agent-factory/skills/agent-factory ~/.copilot/skills/agent-factory
```

## Update

```sh
git -C ~/code/agent-factory pull
node ~/code/agent-factory/bin/agent-factory.mjs update --dir path/to/repo
```

`update` compares each managed file with the hash in `.github/factory/manifest.json`. Files you haven't touched are
replaced, missing ones are recreated, ones the factory dropped are removed, and anything you edited is kept and
listed. `--force` replaces edited files too. `status` shows what has drifted.

VS Code also reads `.claude/agents/`, so with both targets installed it can list each agent twice. Install `--targets
vscode` or `--targets claude` if you only use one tool.

## Develop

`npm test` runs the CLI tests. Agent changes follow `core/factory/blueprint.md`: role shape in the agent, reusable
expertise in an overlay, product facts in the pack.
