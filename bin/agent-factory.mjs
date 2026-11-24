#!/usr/bin/env node
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const CORE = join(ROOT, "core");
const VERSION = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8")).version;
const MANIFEST = ".github/factory/manifest.json";
const PACK = ".github/factory/pack.md";
const BEGIN = "<!-- BEGIN:agent-factory -->";
const END = "<!-- END:agent-factory -->";
const TARGETS = ["vscode", "claude"];
const CLAUDE_TOOLS = {
  read: ["Read"],
  edit: ["Edit", "Write"],
  search: ["Grep", "Glob"],
  execute: ["Bash"],
  web: ["WebFetch", "WebSearch"],
  todo: ["TodoWrite"],
  agent: ["Agent"],
};

const USAGE = `agent-factory ${VERSION}

Usage:
  agent-factory init   [--dir <repo>] [--targets vscode,claude] [--overlays a,b] [--product <name>] [--force]
  agent-factory update [--dir <repo>] [--targets vscode,claude] [--overlays a,b] [--force]
  agent-factory status [--dir <repo>]

Overlays available: ${listOverlays().join(", ")}
init never overwrites a differing file unless --force; update replaces only files you have not edited.`;

const sha = (text) => createHash("sha256").update(text).digest("hex");
const read = (path) => readFileSync(path, "utf8");
const csv = (value) => (value ?? "").split(",").map((s) => s.trim()).filter(Boolean);

function listOverlays() {
  return readdirSync(join(CORE, "overlays"))
    .filter((f) => f.endsWith(".md"))
    .map((f) => basename(f, ".md"))
    .sort();
}

function parseArgs(argv) {
  const [command, ...rest] = argv;
  const opts = { dir: process.cwd(), force: false };
  for (let i = 0; i < rest.length; i++) {
    const flag = rest[i];
    const value = () => {
      if (rest[i + 1] === undefined) throw new Error(`${flag} needs a value`);
      return rest[++i];
    };
    if (flag === "--force") opts.force = true;
    else if (flag === "--dir") opts.dir = resolve(value());
    else if (flag === "--targets") opts.targets = csv(value());
    else if (flag === "--overlays") opts.overlays = csv(value());
    else if (flag === "--product") opts.product = value();
    else throw new Error(`Unknown option: ${flag}`);
  }
  return { command, opts };
}

function validate({ targets, overlays }) {
  const badTargets = targets.filter((t) => !TARGETS.includes(t));
  if (badTargets.length || targets.length === 0) {
    throw new Error(`--targets must be one or more of: ${TARGETS.join(", ")}`);
  }
  const available = listOverlays();
  const badOverlays = overlays.filter((o) => !available.includes(o));
  if (badOverlays.length) {
    throw new Error(`Unknown overlays: ${badOverlays.join(", ")}. Available: ${available.join(", ")}`);
  }
}

function parseAgent(text) {
  const match = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) throw new Error("Agent file has no frontmatter");
  const [, front, body] = match;
  const field = (key) => front.match(new RegExp(`^${key}:\\s*"(.*)"\\s*$`, "m"))?.[1];
  const tools = front.match(/^tools:\s*\[([^\]]*)\]/m)?.[1];
  return {
    name: field("name"),
    description: field("description"),
    tools: tools === undefined ? undefined : csv(tools),
    body,
  };
}

const claudeName = (name) =>
  name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function coreAgents() {
  return readdirSync(join(CORE, "agents"))
    .filter((f) => f.endsWith(".agent.md"))
    .sort()
    .map((file) => ({ file, text: read(join(CORE, "agents", file)) }));
}

function toClaude(agent, roster) {
  const { name, description, tools, body } = parseAgent(agent.text);
  const lines = ["---", `name: ${claudeName(name)}`, `description: ${JSON.stringify(description)}`];
  if (tools) {
    const mapped = [...new Set(tools.flatMap((t) => CLAUDE_TOOLS[t] ?? []))];
    lines.push(`tools: ${mapped.join(", ")}`);
  }
  lines.push("---");
  let claudeBody = body.replaceAll("](../factory/", "](../../.github/factory/");
  if (tools?.includes("agent")) {
    const names = roster.map((n) => `\`${claudeName(n)}\` (${n})`).join(", ");
    claudeBody += `\n\n## Subagent names\n\nIn Claude Code, invoke specialists by these subagent names: ${names}.\n`;
  }
  return `${lines.join("\n")}\n${claudeBody}`;
}

function desiredFiles({ targets, overlays }) {
  const files = new Map();
  for (const doc of ["blueprint.md", "handoffs.md"]) {
    files.set(`.github/factory/${doc}`, read(join(CORE, "factory", doc)));
  }
  for (const overlay of overlays) {
    files.set(`.github/factory/overlays/${overlay}.md`, read(join(CORE, "overlays", `${overlay}.md`)));
  }
  const agents = coreAgents();
  const roster = agents.map((a) => parseAgent(a.text).name);
  for (const agent of agents) {
    if (targets.includes("vscode")) files.set(`.github/agents/${agent.file}`, agent.text);
    if (targets.includes("claude")) {
      const name = parseAgent(agent.text).name;
      files.set(`.claude/agents/${claudeName(name)}.md`, toClaude(agent, roster));
    }
  }
  return files;
}

function agentsBlock(targets) {
  const where = [];
  if (targets.includes("vscode")) where.push("`.github/agents/` (VS Code)");
  if (targets.includes("claude")) where.push("`.claude/agents/` (Claude Code)");
  const locations = `Agent definitions live in ${where.join(" and ")}, generated from one source by [agent-factory](https://github.com/Imtiyaazg/agent-factory).`;
  const block = read(join(CORE, "templates", "agents-block.md")).replace("{{LOCATIONS}}", locations);
  return `${BEGIN}\n\n${block.trimEnd()}\n\n${END}`;
}

function writeAgentsMd(dir, targets) {
  const path = join(dir, "AGENTS.md");
  const block = agentsBlock(targets);
  if (!existsSync(path)) {
    writeFileSync(path, `# Agent instructions\n\n${block}\n`);
    return "created";
  }
  const text = read(path);
  const start = text.indexOf(BEGIN);
  const end = text.indexOf(END);
  if (start !== -1 && end > start) {
    const next = text.slice(0, start) + block + text.slice(end + END.length);
    if (next === text) return "unchanged";
    writeFileSync(path, next);
    return "updated";
  }
  writeFileSync(path, `${text.trimEnd()}\n\n${block}\n`);
  return "appended";
}

function writeFile(dir, rel, content) {
  const path = join(dir, rel);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, content);
}

function loadManifest(dir) {
  const path = join(dir, MANIFEST);
  return existsSync(path) ? JSON.parse(read(path)) : undefined;
}

function saveManifest(dir, { targets, overlays }, files) {
  const hashes = Object.fromEntries([...files].map(([rel, content]) => [rel, sha(content)]).sort());
  const manifest = { version: VERSION, targets, overlays, files: hashes };
  writeFile(dir, MANIFEST, `${JSON.stringify(manifest, null, 2)}\n`);
}

function report(title, items) {
  if (items.length) console.log(`${title}:\n${items.map((i) => `  ${i}`).join("\n")}`);
}

function init(opts) {
  if (loadManifest(opts.dir)) throw new Error(`${MANIFEST} exists; run "agent-factory update" instead.`);
  const config = { targets: opts.targets ?? TARGETS, overlays: opts.overlays ?? [] };
  validate(config);
  const files = desiredFiles(config);
  const result = { written: [], adopted: [], conflicts: [] };
  for (const [rel, content] of files) {
    const path = join(opts.dir, rel);
    if (!existsSync(path)) {
      writeFile(opts.dir, rel, content);
      result.written.push(rel);
    } else if (read(path) === content) {
      result.adopted.push(rel);
    } else if (opts.force) {
      writeFile(opts.dir, rel, content);
      result.written.push(`${rel} (overwritten)`);
    } else {
      result.conflicts.push(rel);
    }
  }
  if (!existsSync(join(opts.dir, PACK))) {
    const overlayList = config.overlays.length
      ? config.overlays.map((o) => `- \`${o}.md\``).join("\n")
      : "- none";
    const pack = read(join(CORE, "templates", "pack.md"))
      .replace("{{PRODUCT}}", opts.product ?? basename(opts.dir))
      .replace("{{OVERLAYS}}", overlayList);
    writeFile(opts.dir, PACK, pack);
    result.written.push(`${PACK} (template: fill in the TODOs)`);
  }
  if (config.targets.includes("claude") && !existsSync(join(opts.dir, "CLAUDE.md"))) {
    writeFile(opts.dir, "CLAUDE.md", "@AGENTS.md\n");
    result.written.push("CLAUDE.md");
  }
  saveManifest(opts.dir, config, files);
  console.log(`agent-factory ${VERSION} installed in ${opts.dir}`);
  report("Written", result.written);
  report("Already identical", result.adopted);
  report("Left unchanged because they differ (re-run with --force to replace)", result.conflicts);
  console.log(`AGENTS.md: ${writeAgentsMd(opts.dir, config.targets)}`);
}

function update(opts) {
  const manifest = loadManifest(opts.dir);
  if (!manifest) throw new Error(`No ${MANIFEST}; run "agent-factory init" first.`);
  const config = {
    targets: opts.targets ?? manifest.targets,
    overlays: opts.overlays ?? manifest.overlays,
  };
  validate(config);
  const files = desiredFiles(config);
  const result = { created: [], updated: [], kept: [], removed: [] };
  for (const [rel, content] of files) {
    const path = join(opts.dir, rel);
    if (!existsSync(path)) {
      writeFile(opts.dir, rel, content);
      result.created.push(rel);
      continue;
    }
    const current = read(path);
    if (current === content) continue;
    if (opts.force || sha(current) === manifest.files[rel]) {
      writeFile(opts.dir, rel, content);
      result.updated.push(rel);
    } else {
      result.kept.push(rel);
    }
  }
  for (const [rel, hash] of Object.entries(manifest.files)) {
    if (files.has(rel)) continue;
    const path = join(opts.dir, rel);
    if (!existsSync(path)) continue;
    if (opts.force || sha(read(path)) === hash) {
      rmSync(path);
      result.removed.push(rel);
    } else {
      result.kept.push(`${rel} (no longer shipped)`);
    }
  }
  saveManifest(opts.dir, config, files);
  console.log(`agent-factory ${manifest.version} -> ${VERSION} in ${opts.dir}`);
  report("Created", result.created);
  report("Updated", result.updated);
  report("Removed", result.removed);
  report("Kept because you edited them (re-run with --force to replace)", result.kept);
  console.log(`AGENTS.md: ${writeAgentsMd(opts.dir, config.targets)}`);
}

function status(opts) {
  const manifest = loadManifest(opts.dir);
  if (!manifest) throw new Error(`No ${MANIFEST}; run "agent-factory init" first.`);
  console.log(`Installed ${manifest.version}; this checkout of agent-factory is ${VERSION}.`);
  console.log(`Targets: ${manifest.targets.join(", ")}. Overlays: ${manifest.overlays.join(", ") || "none"}.`);
  const edited = [];
  const missing = [];
  for (const [rel, hash] of Object.entries(manifest.files)) {
    const path = join(opts.dir, rel);
    if (!existsSync(path)) missing.push(rel);
    else if (sha(read(path)) !== hash) edited.push(rel);
  }
  report("Edited locally", edited);
  report("Missing", missing);
  if (!edited.length && !missing.length) console.log("All managed files match the manifest.");
}

const COMMANDS = { init, update, status };

try {
  const { command, opts } = parseArgs(process.argv.slice(2));
  if (!COMMANDS[command]) {
    console.log(USAGE);
    process.exit(command && !["help", "--help", "-h"].includes(command) ? 1 : 0);
  }
  COMMANDS[command](opts);
} catch (error) {
  console.error(`agent-factory: ${error.message}`);
  process.exit(1);
}
