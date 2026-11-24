import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

const CLI = new URL("../bin/agent-factory.mjs", import.meta.url).pathname;
const CORE_AGENTS = readdirSync(new URL("../core/agents", import.meta.url)).filter((f) => f.endsWith(".agent.md"));

const run = (dir, ...args) => execFileSync("node", [CLI, ...args, "--dir", dir], { encoding: "utf8" });
const repo = () => mkdtempSync(join(tmpdir(), "agent-factory-"));
const readIn = (dir, rel) => readFileSync(join(dir, rel), "utf8");

test("init installs both targets, a pack template, and the AGENTS.md block", () => {
  const dir = repo();
  run(dir, "init", "--overlays", "ecommerce", "--product", "Shop");

  assert.equal(readdirSync(join(dir, ".github/agents")).length, CORE_AGENTS.length);
  assert.equal(readdirSync(join(dir, ".claude/agents")).length, CORE_AGENTS.length);
  assert.ok(existsSync(join(dir, ".github/factory/overlays/ecommerce.md")));
  assert.ok(!existsSync(join(dir, ".github/factory/overlays/market-za.md")));
  assert.match(readIn(dir, ".github/factory/pack.md"), /^# Domain pack: Shop/);
  assert.match(readIn(dir, ".github/factory/pack.md"), /- `ecommerce.md`/);
  assert.match(readIn(dir, "AGENTS.md"), /<!-- BEGIN:agent-factory -->[\s\S]*<!-- END:agent-factory -->/);
  assert.equal(readIn(dir, "CLAUDE.md"), "@AGENTS.md\n");
});

test("Claude agents use Claude names, tools, and repo-root links", () => {
  const dir = repo();
  run(dir, "init", "--targets", "claude");

  assert.ok(!existsSync(join(dir, ".github/agents")));
  const orchestrator = readIn(dir, ".claude/agents/feature-orchestrator.md");
  assert.match(orchestrator, /^---\nname: feature-orchestrator\ndescription: ".+"\ntools: Read, Edit, Write, Grep, Glob, Bash, TodoWrite, Agent\n---\n/);
  assert.match(orchestrator, /\]\(\.\.\/\.\.\/\.github\/factory\/pack\.md\)/);
  assert.match(orchestrator, /`ux-ui-designer` \(UX\/UI Designer\)/);
  assert.doesNotMatch(readIn(dir, ".claude/agents/ux-ui-designer.md"), /^tools:/m);
});

test("init appends the block to an existing AGENTS.md", () => {
  const dir = repo();
  writeFileSync(join(dir, "AGENTS.md"), "# Mine\n");
  run(dir, "init", "--targets", "vscode");
  assert.match(readIn(dir, "AGENTS.md"), /^# Mine\n\n<!-- BEGIN:agent-factory -->/);
});

test("init keeps differing files and existing packs unless forced", () => {
  const conflict = repo();
  run(conflict, "init", "--targets", "vscode");
  const agent = ".github/agents/sdet.agent.md";
  writeFileSync(join(conflict, agent), "local\n");
  writeFileSync(join(conflict, ".github/factory/pack.md"), "my pack\n");
  execFileSync("rm", [join(conflict, ".github/factory/manifest.json")]);
  const output = run(conflict, "init", "--targets", "vscode");
  assert.match(output, /Left unchanged[\s\S]*sdet\.agent\.md/);
  assert.equal(readIn(conflict, agent), "local\n");
  assert.equal(readIn(conflict, ".github/factory/pack.md"), "my pack\n");

  execFileSync("rm", [join(conflict, ".github/factory/manifest.json")]);
  run(conflict, "init", "--targets", "vscode", "--force");
  assert.notEqual(readIn(conflict, agent), "local\n");
  assert.equal(readIn(conflict, ".github/factory/pack.md"), "my pack\n");
});

test("update recreates missing files, keeps edited ones, and flags dropped edited ones", () => {
  const dir = repo();
  run(dir, "init", "--targets", "vscode");
  const edited = ".github/agents/sdet.agent.md";
  const deleted = ".github/agents/architect.agent.md";
  writeFileSync(join(dir, edited), "local edit\n");
  execFileSync("rm", [join(dir, deleted)]);

  const dropped = ".github/agents/retired.agent.md";
  writeFileSync(join(dir, dropped), "old\n");
  const manifestPath = join(dir, ".github/factory/manifest.json");
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  manifest.files[dropped] = "0".repeat(64);
  writeFileSync(manifestPath, JSON.stringify(manifest));

  const output = run(dir, "update");
  assert.match(output, /Created:\n {2}\.github\/agents\/architect\.agent\.md/);
  assert.match(output, /Kept because you edited them[\s\S]*sdet\.agent\.md/);
  assert.match(output, /retired\.agent\.md \(no longer shipped\)/);
  assert.equal(readIn(dir, edited), "local edit\n");
  assert.match(run(dir, "status"), /Edited locally:\n {2}\.github\/agents\/sdet\.agent\.md/);
});

test("update replaces a file the repo has not edited since the last install", () => {
  const dir = repo();
  run(dir, "init", "--targets", "vscode");
  const agent = ".github/agents/sdet.agent.md";
  const shipped = readIn(dir, agent);
  writeFileSync(join(dir, agent), "previous release\n");
  const manifestPath = join(dir, ".github/factory/manifest.json");
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  manifest.files[agent] = createHash("sha256").update("previous release\n").digest("hex");
  writeFileSync(manifestPath, JSON.stringify(manifest));

  assert.match(run(dir, "update"), /Updated:\n {2}\.github\/agents\/sdet\.agent\.md/);
  assert.equal(readIn(dir, agent), shipped);
});

test("update removes a dropped file whose content still matches the manifest", () => {
  const dir = repo();
  run(dir, "init", "--targets", "vscode");
  const dropped = ".github/agents/retired.agent.md";
  writeFileSync(join(dir, dropped), "old\n");
  const manifestPath = join(dir, ".github/factory/manifest.json");
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  manifest.files[dropped] = createHash("sha256").update("old\n").digest("hex");
  writeFileSync(manifestPath, JSON.stringify(manifest));

  assert.match(run(dir, "update"), /Removed:\n {2}\.github\/agents\/retired\.agent\.md/);
  assert.ok(!existsSync(join(dir, dropped)));
});

test("rejects unknown overlays and targets", () => {
  const dir = repo();
  assert.throws(() => run(dir, "init", "--overlays", "nope"), /Unknown overlays: nope/);
  assert.throws(() => run(dir, "init", "--targets", "cursor"), /--targets must be/);
});
