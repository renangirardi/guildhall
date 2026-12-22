#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");

const GUILDHALL_ROOT = path.resolve(__dirname, "..");
const GUILDS_DIR = path.join(GUILDHALL_ROOT, "guilds");
const STACKS_DIR = path.join(GUILDHALL_ROOT, "stacks");
const MANIFEST_PATH = path.join(GUILDS_DIR, "manifest.json");
const TEMPLATES_DIR = path.join(GUILDHALL_ROOT, "templates");
const AGENTS_DIR = path.join(TEMPLATES_DIR, "claude", "agents");
const SKILLS_DIR = path.join(TEMPLATES_DIR, "claude", "skills");
const AGENT_MANIFEST_PATH = path.join(TEMPLATES_DIR, "manifest.json");
const CLI_VERSION = require(path.join(GUILDHALL_ROOT, "package.json")).version;
const REPO = "github:renangirardi/guildhall";

// A Quest's CI runs the same CLI version that installed its Guilds, pinned
// to the matching git tag (Ops/Infra Guild, "CI/CD pipeline", step 4).
function ciCheckCommand(cliVersion) {
  return `npx --yes ${REPO}#v${cliVersion} check .`;
}

function loadManifest() {
  const raw = fs.readFileSync(MANIFEST_PATH, "utf-8");
  return JSON.parse(raw);
}

function loadAgentManifest() {
  const raw = fs.readFileSync(AGENT_MANIFEST_PATH, "utf-8");
  return JSON.parse(raw);
}

function parseArgs(argv) {
  const [command, ...rest] = argv;
  const positional = [];
  const flags = {};
  for (const arg of rest) {
    if (arg.startsWith("--")) {
      const [key, value] = arg.slice(2).split("=");
      flags[key] = value === undefined ? true : value;
    } else {
      positional.push(arg);
    }
  }
  return { command, positional, flags };
}

function selectGuilds(manifest, questType) {
  return manifest.guilds.filter((g) => g.appliesTo.includes(questType));
}

function selectAgents(agentManifest, questType) {
  return agentManifest.agents.filter((a) => a.appliesTo.includes(questType));
}

// Stack profiles (ADR 0015): the rules of one stack, installed as
// guilds/stack/ whatever the stack is, so agent templates name one path.
// With "custom" the Quest owns that folder and guildhall never writes to it.
const CUSTOM_STACK = "custom";

// Returns the requested stack, or the default for the Quest type when none
// was requested; undefined when the requested one doesn't exist.
function resolveStack(manifest, questType, requested) {
  if (requested === undefined) {
    const byDefault = manifest.stacks.find((s) => s.defaultFor.includes(questType));
    return byDefault ? byDefault.id : CUSTOM_STACK;
  }
  return knownStacks(manifest).find((id) => id === requested);
}

function knownStacks(manifest) {
  return [...manifest.stacks.map((s) => s.id), CUSTOM_STACK];
}

// Replaced wholesale, like a Guild's annex directory.
function installStack(stack, targetDir) {
  if (stack === CUSTOM_STACK) return;
  const dest = path.join(targetDir, "guilds", "stack");
  fs.rmSync(dest, { recursive: true, force: true });
  copyDirRecursive(path.join(STACKS_DIR, stack), dest);
}

function copyDirRecursive(srcDir, destDir) {
  fs.mkdirSync(destDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const src = path.join(srcDir, entry.name);
    const dest = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(src, dest);
    } else {
      fs.copyFileSync(src, dest);
    }
  }
}

// A Guild is its core file plus, optionally, an annex directory
// guilds/<id>/ (guilds/ai-agents.md, "Size limits for agent-read
// markdown"). The annex directory is replaced wholesale so an annex
// removed upstream doesn't linger in the Quest after an update.
function installGuild(guild, outGuildsDir) {
  fs.copyFileSync(path.join(GUILDS_DIR, guild.file), path.join(outGuildsDir, guild.file));
  const annexSrc = path.join(GUILDS_DIR, guild.id);
  const annexDest = path.join(outGuildsDir, guild.id);
  fs.rmSync(annexDest, { recursive: true, force: true });
  if (fs.existsSync(annexSrc)) copyDirRecursive(annexSrc, annexDest);
}

function listSkillDirs() {
  return fs
    .readdirSync(SKILLS_DIR, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => e.name);
}

const LOCK_FILE = ".guildhall-lock.json";

function lockPathOf(targetDir) {
  return path.join(targetDir, LOCK_FILE);
}

// Single lock file for the whole guildhall installation (guilds +
// agent-orchestration templates), at the Quest root rather than nested
// under guilds/ — it now tracks more than just guild content, so
// nesting it under guilds/ would misstate its own scope. guildhallVersion
// and agentTemplatesVersion are tracked as separate fields, not one: the
// two manifests (guilds/manifest.json, templates/manifest.json) version
// independently, and coupling them would force an agent-template refresh
// every time a guild's content changes, or vice versa, for no reason.
function writeLock(targetDir, lock) {
  fs.writeFileSync(lockPathOf(targetDir), JSON.stringify(lock, null, 2));
}

// `modelOverrides` in a Quest's quest-manifest.json is the developer's, not
// guildhall's: re-copying the manifest keeps it (AI/Agents Guild, "Agent
// model choice"; ADR 0011).
function installAgentsAndSkills(targetDir, agents, modelOverrides = {}) {
  const outClaudeDir = path.join(targetDir, ".claude");
  const outAgentsDir = path.join(outClaudeDir, "agents");
  fs.mkdirSync(outAgentsDir, { recursive: true });
  for (const agent of agents) {
    fs.copyFileSync(path.join(AGENTS_DIR, agent.file), path.join(outAgentsDir, agent.file));
  }
  copyDirRecursive(SKILLS_DIR, path.join(outClaudeDir, "skills"));
  const questManifest = loadAgentManifest();
  if (Object.keys(modelOverrides).length > 0) questManifest.modelOverrides = modelOverrides;
  fs.writeFileSync(
    path.join(outClaudeDir, "quest-manifest.json"),
    JSON.stringify(questManifest, null, 2) + "\n"
  );
}

// The YAML frontmatter block an agent file opens with; group 1 is its body.
const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---(\r?\n|$)/;

// A model name or id goes into YAML frontmatter, so only plain tokens
// (`opus`, `claude-sonnet-5-5`, `opus[1m]`) are accepted.
const MODEL_VALUE = /^[A-Za-z0-9][A-Za-z0-9._[\]-]*$/;

// Reads and validates `modelOverrides` from an installed quest-manifest.json.
// Returns { overrides, errors }; any error means nothing should be written.
function readModelOverrides(targetDir, agents) {
  const manifestPath = path.join(targetDir, ".claude", "quest-manifest.json");
  if (!fs.existsSync(manifestPath)) return { overrides: {}, errors: [] };
  let overrides;
  try {
    overrides = JSON.parse(fs.readFileSync(manifestPath, "utf-8")).modelOverrides;
  } catch (err) {
    return { overrides: {}, errors: [`.claude/quest-manifest.json is not valid JSON: ${err.message}`] };
  }
  if (overrides === undefined) return { overrides: {}, errors: [] };
  if (typeof overrides !== "object" || overrides === null || Array.isArray(overrides)) {
    return { overrides: {}, errors: ["modelOverrides must be an object of agent id -> model"] };
  }
  const agentIds = new Set(agents.map((a) => a.id));
  const errors = [];
  for (const [id, model] of Object.entries(overrides)) {
    if (!agentIds.has(id)) errors.push(`modelOverrides.${id}: no such agent in this Quest`);
    else if (typeof model !== "string" || !MODEL_VALUE.test(model)) {
      errors.push(`modelOverrides.${id}: "${model}" is not a model name or id`);
    }
  }
  return { overrides, errors };
}

function frontmatterModel(content) {
  const frontmatter = content.match(FRONTMATTER);
  const model = frontmatter && frontmatter[1].match(/^model:[ \t]*(\S+)/m);
  return model ? model[1] : undefined;
}

// Sets `model:` in each guildhall agent's frontmatter to its override, or
// back to the template's when the override was removed. Returns the
// files changed, as { id, model }.
function applyModelOverrides(targetDir, agents, overrides) {
  const changed = [];
  for (const agent of agents) {
    const model =
      overrides[agent.id] ??
      frontmatterModel(fs.readFileSync(path.join(AGENTS_DIR, agent.file), "utf-8"));
    const file = path.join(targetDir, ".claude", "agents", agent.file);
    if (model === undefined || !fs.existsSync(file)) continue;
    const content = fs.readFileSync(file, "utf-8");
    const updated = content.replace(FRONTMATTER, (frontmatter) =>
      frontmatter.replace(/^model:[^\r\n]*/m, `model: ${model}`)
    );
    if (updated === content) continue;
    fs.writeFileSync(file, updated);
    changed.push({ id: agent.id, model });
  }
  return changed;
}

// Everything `init` would overwrite. A guilds/<id>/ directory counts even
// for a Guild with no annexes, because installGuild replaces it wholesale.
function findInitCollisions(targetDir, guilds, agents, stack) {
  const candidates = [
    ...guilds.flatMap((g) => [`guilds/${g.file}`, `guilds/${g.id}`]),
    ...(stack === CUSTOM_STACK ? [] : ["guilds/stack"]),
    ...agents.map((a) => `.claude/agents/${a.file}`),
    ...listSkillDirs().map((s) => `.claude/skills/${s}`),
    ".claude/quest-manifest.json",
  ];
  return candidates.filter((c) => fs.existsSync(path.join(targetDir, c)));
}

// Names shipped once and later dropped, for locks that don't list them.
const RETIRED_SKILLS = ["quest-flow"];
const SAFE_NAME = /^[a-z0-9-]+$/;

// Removes agents and skills guildhall installed and no longer ships for
// this Quest. Only names in the lock or RETIRED_SKILLS are candidates, so
// the developer's own agents and skills are never touched. Lock names
// become paths to delete, hence SAFE_NAME.
function removeRetired(targetDir, lock, agents) {
  const agentIds = new Set(agents.map((a) => a.id));
  const skills = new Set(listSkillDirs());
  const stale = [
    ...(lock.installedAgents || [])
      .filter((id) => SAFE_NAME.test(id) && !agentIds.has(id))
      .map((id) => `.claude/agents/${id}.md`),
    ...[...new Set([...(lock.installedSkills || []), ...RETIRED_SKILLS])]
      .filter((id) => SAFE_NAME.test(id) && !skills.has(id))
      .map((id) => `.claude/skills/${id}`),
  ].filter((rel) => fs.existsSync(path.join(targetDir, rel)));
  stale.forEach((rel) => fs.rmSync(path.join(targetDir, rel), { recursive: true, force: true }));
  return stale;
}

// Living files: written once, when missing, by `init` and `update`; an
// existing one is never touched. Returns the paths created.
// guild-proposals/ and process-gaps/: one file per entry, a README.md index
// of open entries, resolved entries in archive/ (AI/Agents Guild, "How the
// two logs are stored"; ADR 0012). Each Quest owns its log once created —
// init/update never rewrite an existing README.md or entry.
const LOGS = [
  {
    dir: "guild-proposals",
    noun: "proposal",
    readme:
      "# Guild proposals\n\n" +
      "Candidate Guild rules found while building this Quest: a decision\n" +
      "that would apply the same way to five unrelated Quests. Rules:\n" +
      "`guilds/ai-agents/proposals-and-gaps.md`, \"How the two logs are\n" +
      "stored\" and \"Logging a `guild-proposals/` entry\".\n\n" +
      "- One file per entry, `YYYY-MM-DD-short-title.md`, at most 80 lines.\n" +
      "- Add its line under \"Open entries\" in the same step.\n" +
      "- Resolved entries move to `archive/` and leave the index.\n\n" +
      "Entry format:\n\n" +
      "    ## Proposal: <title>\n\n" +
      "    **Guild**: <affected Guild>\n" +
      "    **Context**: <what prompted it>\n" +
      "    **Proposed rule**: <the rule itself>\n" +
      "    **Evidence**: <Quest and date>\n" +
      "    **Generalization test**: <why it applies to other Quests>\n" +
      "    **Status**: open\n\n" +
      "## Open entries\n\n" +
      "Format: `- [Title](file.md) — <Guild> — <Quest, date>`\n\n",
  },
  {
    dir: "process-gaps",
    noun: "process gap",
    readme:
      "# Process gaps\n\n" +
      "Real findings an agent concluded were not its scope to act on, or\n" +
      "to propose as a Guild rule, right now. Rules:\n" +
      "`guilds/ai-agents/proposals-and-gaps.md`, \"How the two logs are\n" +
      "stored\" and \"Logging a `process-gaps/` entry\". No severity tag yet.\n\n" +
      "- One file per entry, `YYYY-MM-DD-short-title.md`, at most 80 lines.\n" +
      "- Add its line under \"Open entries\" in the same step.\n" +
      "- Resolved entries move to `archive/` and leave the index.\n\n" +
      "Entry format:\n\n" +
      "    ## Entry: <short title>\n\n" +
      "    - **Logged by**: <agent, step>\n" +
      "    - **What was observed**: <the finding>\n" +
      "    - **Why it wasn't escalated as a Guild proposal**: <reasoning>\n" +
      "    - **Suggested next step**: <fix now, maintenance Quest, etc.>\n" +
      "    - **Status**: logged, not yet reviewed.\n\n" +
      "## Open entries\n\n" +
      "Format: `- [Title](file.md) — <affected area> — <Quest, date>`\n\n",
  },
];

// Kebab-case slug of a title, at most 50 chars, cut at a word boundary.
function slugify(text) {
  const slug = text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  const head = slug.slice(0, 51);
  const cut = slug.length <= 50 ? slug : head.slice(0, head.lastIndexOf("-")) || head.slice(0, 50);
  return cut || "entry";
}

// Wraps a markdown list item at spaces to MAX_LINE_WIDTH, continuation
// lines indented two spaces; a link's "](target)" never contains a space,
// so it is never split.
function wrapListItem(text) {
  const lines = [];
  let line = "";
  for (const word of text.split(" ")) {
    const next = line ? `${line} ${word}` : word;
    if ([...next].length > MAX_LINE_WIDTH && line) {
      lines.push(line);
      line = `  ${word}`;
    } else {
      line = next;
    }
  }
  return [...lines, line].join("\n");
}

// Splits a pre-0.11 single-file log into one file per "## " entry plus an
// index, and moves its archive file to archive/legacy.md. Every new file is
// written before the old ones are removed, so a failure loses nothing.
function migrateLegacyLog(targetDir, log, today) {
  const legacyPath = path.join(targetDir, `${log.dir}.md`);
  const legacyArchivePath = path.join(targetDir, `${log.dir}-archive.md`);
  const logDir = path.join(targetDir, log.dir);
  // Only "## Proposal:" / "## Proposta:" / "## Entry:" sections are entries;
  // any other "## " section (e.g. a file's own "Active entries" note) is
  // kept verbatim in archive/legacy.md instead of becoming an entry.
  const sections = fs.readFileSync(legacyPath, "utf-8").split(/^## /m).slice(1);
  const isEntry = (raw) => /^(Proposal|Proposta|Entry)\b/i.test(raw);
  const entries = sections.filter(isEntry);
  // Trailing "---" separators between sections are dropped.
  const strip = (raw) => raw.replace(/(\s*\n---\s*)+$/, "").trim();
  const notes = sections.filter((raw) => !isEntry(raw)).map((raw) => `## ${strip(raw)}`);

  fs.mkdirSync(logDir, { recursive: true });
  const indexLines = [];
  const used = new Set();
  for (const raw of entries) {
    const body = `## ${strip(raw)}\n`;
    const title = raw.split(/\r?\n/)[0].replace(/^(Proposal|Proposta|Entry):\s*/i, "").trim();
    const date = (raw.match(/\b\d{4}-\d{2}-\d{2}\b/) || [today])[0];
    const base = `${date}-${slugify(title)}`;
    let name = `${base}.md`;
    for (let n = 2; used.has(name); n++) name = `${base}-${n}.md`;
    used.add(name);
    fs.writeFileSync(path.join(logDir, name), body);
    // The first Guild name only: the field may go on with " — <section>",
    // ", annex ..." or "; <other Guild>", even across lines.
    const guildField = (raw.match(/\*\*(?:Guild afetada|Affected Guild|Guild)\*\*:?\s*(.+)/i) || [])[1];
    const guild = guildField && guildField.split(/ — |[,;]/)[0];
    indexLines.push(wrapListItem(`- [${title}](${name})${guild ? ` — ${guild.trim()}` : ""}`));
  }
  fs.writeFileSync(path.join(logDir, "README.md"), log.readme + indexLines.join("\n") + "\n");
  const hasArchive = fs.existsSync(legacyArchivePath);
  if (hasArchive || notes.length > 0) {
    const parts = hasArchive ? [fs.readFileSync(legacyArchivePath, "utf-8").trimEnd()] : [];
    if (notes.length > 0) parts.push(`# Non-entry sections of ${log.dir}.md`, ...notes);
    fs.mkdirSync(path.join(logDir, "archive"), { recursive: true });
    fs.writeFileSync(path.join(logDir, "archive", "legacy.md"), parts.join("\n\n") + "\n");
  }
  if (hasArchive) fs.rmSync(legacyArchivePath);
  fs.rmSync(legacyPath);
  return entries.length;
}

// Creates each log's folder and README.md if missing; migrates a legacy
// single-file log when the folder doesn't exist yet.
function scaffoldLogs(targetDir, created) {
  const today = new Date().toISOString().slice(0, 10);
  for (const log of LOGS) {
    const logDir = path.join(targetDir, log.dir);
    const legacyPath = path.join(targetDir, `${log.dir}.md`);
    if (fs.existsSync(legacyPath) && !fs.existsSync(logDir)) {
      const count = migrateLegacyLog(targetDir, log, today);
      console.log(`Migrated ${count} ${log.noun}(s) from ${log.dir}.md to ${log.dir}/.`);
    } else if (!fs.existsSync(path.join(logDir, "README.md"))) {
      fs.mkdirSync(logDir, { recursive: true });
      fs.writeFileSync(path.join(logDir, "README.md"), log.readme);
      created.push(`${log.dir}/README.md`);
    }
    if (fs.existsSync(legacyPath) && fs.existsSync(logDir)) {
      console.log(`Warning: both ${log.dir}.md and ${log.dir}/ exist; move ${log.dir}.md's entries by hand.`);
    }
  }
}

function scaffoldLivingFiles(targetDir) {
  const created = [];
  const create = (filePath, content) => {
    fs.writeFileSync(filePath, content);
    created.push(path.relative(targetDir, filePath).split(path.sep).join("/"));
  };

  scaffoldLogs(targetDir, created);

  // Scaffold the feature backlog and the Feature Brief directory —
  // same distribution pattern as guild-proposals/ and process-gaps/
  // above (written once at init, never overwritten by update once a
  // Quest has its own content): docs/feature-backlog.md and
  // docs/features/ become living Quest documents the moment
  // /quest-embark's Herald (Vision Mode) and /quest-forge's Herald
  // (Feature Brief Mode) start writing to them — see the Product/
  // Ideation Guild, "Feature backlog format" and "Feature Brief format".
  const docsDir = path.join(targetDir, "docs");
  const featuresDir = path.join(docsDir, "features");
  fs.mkdirSync(featuresDir, { recursive: true });

  const featureBacklogPath = path.join(docsDir, "feature-backlog.md");
  if (!fs.existsSync(featureBacklogPath)) {
    create(
      featureBacklogPath,
      "# Feature backlog\n\n" +
        "Candidate features for this Quest, in loose one-to-two-sentence\n" +
        "form — not full specifications. Written by Herald in Vision Mode\n" +
        "during `/quest-embark`, and added to by Herald in Feature Brief\n" +
        "Mode whenever `/quest-forge <feature>` forges a feature that\n" +
        "wasn't already listed here. See the Product/Ideation Guild,\n" +
        "\"Feature backlog format,\" for the full rule this file follows.\n\n" +
        "Each entry: one to two sentences, tagged with a status.\n\n" +
        "- **Status values**: `planned` (not yet forged) | `in-progress`\n" +
        "  (a `/quest-forge` invocation is under way) | `done`\n" +
        "  (implemented, tested, and reviewed).\n\n" +
        "## Entries\n\n" +
        "(none yet — populated by `/quest-embark`)\n"
    );
  }

  // docs/codemap.md: Loremaster fills it at /quest-embark, Artificer keeps
  // it current (Architecture Guild, "Codebase map and module granularity").
  const codemapPath = path.join(docsDir, "codemap.md");
  if (!fs.existsSync(codemapPath)) {
    create(
      codemapPath,
      "# Codebase map\n\n" +
        "Index of this Quest's modules. Written by Loremaster during\n" +
        "`/quest-embark`, updated by Artificer in every change that adds,\n" +
        "moves or removes a module. Format: `guilds/architecture/codemap.md`.\n\n" +
        "## Modules\n\n" +
        "| Path | Responsibility | Depends on |\n" +
        "| --- | --- | --- |\n\n" +
        "## Entry points\n\n" +
        "(none yet — populated by `/quest-embark`)\n\n" +
        "## External boundaries\n\n" +
        "(none yet)\n"
    );
  }

  const featuresReadmePath = path.join(featuresDir, "README.md");
  if (!fs.existsSync(featuresReadmePath)) {
    create(
      featuresReadmePath,
      "# Feature Briefs\n\n" +
        "One file per forged feature, `<slug>.md`, written the first time\n" +
        "that feature's `/quest-forge <feature>` invocation runs — never\n" +
        "before. See the Product/Ideation Guild, \"Feature Brief format,\"\n" +
        "for the required sections (Title, Context, Scope, Out of scope,\n" +
        "Acceptance criteria, Edge cases, Open questions / assumptions),\n" +
        "and `docs/feature-backlog.md` for the loose, pre-detail list of\n" +
        "candidate features this directory expands on one at a time.\n\n" +
        "This directory has no Feature Briefs yet — nothing here until the\n" +
        "first `/quest-forge` invocation.\n"
    );
  }

  return created;
}

function cmdInit({ positional, flags }) {
  const targetDir = path.resolve(positional[0] || ".");
  const questType = flags.type || "web-app";

  const manifest = loadManifest();
  const validTypes = new Set(
    manifest.guilds.flatMap((g) => g.appliesTo)
  );
  if (!validTypes.has(questType)) {
    console.error(
      `Unknown quest type "${questType}". Known types: ${[...validTypes].join(", ")}`
    );
    process.exit(1);
  }

  const stack = resolveStack(manifest, questType, flags.stack);
  if (stack === undefined) {
    console.error(
      `Unknown stack "${flags.stack}". Use --stack=<id>, one of: ${knownStacks(manifest).join(", ")}`
    );
    process.exit(1);
  }

  if (fs.existsSync(lockPathOf(targetDir))) {
    console.error(`${targetDir} already has a ${LOCK_FILE}. Run "update" instead.`);
    process.exit(1);
  }

  const selected = selectGuilds(manifest, questType);
  const collisions = findInitCollisions(
    targetDir,
    selected,
    selectAgents(loadAgentManifest(), questType),
    stack
  );
  if (collisions.length > 0) {
    console.error("init would overwrite these paths; move or rename them first:");
    collisions.forEach((c) => console.error(`  - ${c}`));
    process.exit(1);
  }

  const outGuildsDir = path.join(targetDir, "guilds");
  fs.mkdirSync(outGuildsDir, { recursive: true });

  for (const guild of selected) installGuild(guild, outGuildsDir);
  installStack(stack, targetDir);

  // Agent-orchestration templates (spec section 5/11): subagents are
  // filtered by appliesTo the same way guilds are — quartermaster is the
  // one currently narrowed to types with a deploy target, so a cli/script Quest simply
  // never receives quartermaster.md rather than relying only on its own
  // internal "not applicable" check. The skills (AI/Agents Guild's
  // "Orchestration model") are copied
  // unconditionally, whole directories at a time, via copyDirRecursive
  // below: they're the orchestrators themselves, not a per-type Guild
  // consumer, so every Quest type needs all of them, and nothing here
  // hardcodes their names — this loop and copyDirRecursive just copy
  // whatever directories currently exist under templates/claude/skills/.
  // The agent manifest is copied in full (not filtered) so a skill can
  // read appliesTo at runtime, e.g. to decide whether to invoke
  // quartermaster at all.
  const agentManifest = loadAgentManifest();
  const selectedAgents = selectAgents(agentManifest, questType);
  installAgentsAndSkills(targetDir, selectedAgents);
  const installedSkills = listSkillDirs();

  writeLock(targetDir, {
    guildhallVersion: manifest.version,
    agentTemplatesVersion: agentManifest.version,
    cliVersion: CLI_VERSION,
    questType,
    stack,
    installedGuilds: selected.map((g) => g.id),
    installedAgents: selectedAgents.map((a) => a.id),
    installedSkills,
  });
  scaffoldLivingFiles(targetDir);

  console.log(`Initialized ${selected.length} guild(s) for quest type "${questType}" in ${outGuildsDir}`);
  selected.forEach((g) => console.log(`  - ${g.id} (${g.type})`));
  console.log(
    stack === CUSTOM_STACK
      ? "Stack: custom (this Quest writes and owns guilds/stack/)"
      : `Stack: ${stack} (guilds/stack/)`
  );
  console.log(`Installed ${selectedAgents.length} agent(s) in ${path.join(targetDir, ".claude", "agents")}`);
  selectedAgents.forEach((a) => console.log(`  - ${a.id}`));
  console.log(`Installed ${installedSkills.length} skill(s) in ${path.join(targetDir, ".claude", "skills")}`);
  installedSkills.forEach((s) => console.log(`  - ${s}`));
  console.log(`Wrote agent manifest to ${path.join(targetDir, ".claude", "quest-manifest.json")}`);
  console.log(`CI markdown check: ${ciCheckCommand(CLI_VERSION)}`);
}

function cmdUpdate({ positional }) {
  const targetDir = path.resolve(positional[0] || ".");

  if (!fs.existsSync(lockPathOf(targetDir))) {
    console.error(`No ${LOCK_FILE} found in ${targetDir}. Run "init" first.`);
    process.exit(1);
  }

  const lock = JSON.parse(fs.readFileSync(lockPathOf(targetDir), "utf-8"));
  const manifest = loadManifest();
  const agentManifest = loadAgentManifest();

  const guilds = selectGuilds(manifest, lock.questType);
  const agents = selectAgents(agentManifest, lock.questType);
  if (guilds.length === 0) {
    console.error(`Unknown questType "${lock.questType}" in ${LOCK_FILE}. Fix it and run again.`);
    process.exit(1);
  }
  const stack = resolveStack(manifest, lock.questType, lock.stack);
  if (stack === undefined) {
    console.error(
      `Unknown stack "${lock.stack}" in ${LOCK_FILE}. Use one of: ${knownStacks(manifest).join(", ")}`
    );
    process.exit(1);
  }
  const { overrides, errors } = readModelOverrides(targetDir, agents);
  if (errors.length > 0) {
    console.error("Fix .claude/quest-manifest.json and run again:");
    errors.forEach((e) => console.error(`  - ${e}`));
    process.exit(1);
  }

  if (lock.cliVersion !== CLI_VERSION) {
    console.log(`CLI v${lock.cliVersion || "(unrecorded)"} -> v${CLI_VERSION}. Update the CI step to:`);
    console.log(`  ${ciCheckCommand(CLI_VERSION)}`);
  }

  // Guilds and agent templates version independently, so each is refreshed
  // on its own: when outdated, or when something it ships is missing.
  const inTarget = (...parts) => fs.existsSync(path.join(targetDir, ...parts));
  const guildsOutdated =
    lock.guildhallVersion !== manifest.version || !guilds.every((g) => inTarget("guilds", g.file));
  const agentsOutdated =
    lock.agentTemplatesVersion !== agentManifest.version ||
    !agents.every((a) => inTarget(".claude", "agents", a.file)) ||
    !listSkillDirs().every((s) => inTarget(".claude", "skills", s, "SKILL.md"));

  if (guildsOutdated) {
    const outGuildsDir = path.join(targetDir, "guilds");
    fs.mkdirSync(outGuildsDir, { recursive: true });
    for (const guild of guilds) installGuild(guild, outGuildsDir);
    console.log(`Updated ${guilds.length} guild(s) from v${lock.guildhallVersion} to v${manifest.version}.`);
  }
  if (agentsOutdated) {
    installAgentsAndSkills(targetDir, agents, overrides);
    console.log(
      `Updated ${agents.length} agent(s) and ${listSkillDirs().length} skill(s) from v${lock.agentTemplatesVersion} to v${agentManifest.version}.`
    );
  }
  if (!guildsOutdated && !agentsOutdated) {
    console.log(
      `Already up to date (guilds v${manifest.version}, agent templates v${agentManifest.version}).`
    );
  }
  // Copied on every run, so changing "stack" in the lock takes effect on the
  // next `update` even when nothing else is outdated.
  installStack(stack, targetDir);
  if (lock.stack === undefined) {
    console.log(
      `Stack: ${stack} (default for ${lock.questType}). If this Quest uses another, set "stack" in ${LOCK_FILE}.`
    );
  }
  if (stack === CUSTOM_STACK && !inTarget("guilds", "stack", "build.md")) {
    console.log("Stack: custom, but guilds/stack/build.md is missing. Run /quest-adopt to write it.");
  }
  // Applied on every run, so adding or removing an override takes effect
  // on the next `update` even when nothing else is outdated.
  applyModelOverrides(targetDir, agents, overrides).forEach(({ id, model }) =>
    console.log(`Model: ${id} -> ${model}${overrides[id] ? " (override)" : ""}`)
  );

  removeRetired(targetDir, lock, agents).forEach((rel) => console.log(`Removed retired ${rel}`));
  scaffoldLivingFiles(targetDir).forEach((rel) => console.log(`Created missing ${rel}`));

  writeLock(targetDir, {
    ...lock,
    stack,
    guildhallVersion: manifest.version,
    agentTemplatesVersion: agentManifest.version,
    cliVersion: CLI_VERSION,
    installedGuilds: guilds.map((g) => g.id),
    installedAgents: agents.map((a) => a.id),
    installedSkills: listSkillDirs(),
  });

  // A report, not a gate: CI's own `check` step is what blocks.
  console.log("\nMarkdown check:");
  runCheck(targetDir);
}

// Open entries of one log across Quest directories: every .md in the log's
// folder except README.md, in name (date) order; archive/ is skipped.
function scanLog(targets, log) {
  const results = [];
  let total = 0;
  for (const dir of targets) {
    const root = path.resolve(dir);
    if (fs.existsSync(path.join(root, `${log.dir}.md`))) {
      console.log(`\n${dir}: ${log.dir}.md is the pre-0.11 format; run "update" to migrate it.`);
    }
    const logDir = path.join(root, log.dir);
    if (!fs.existsSync(logDir)) continue;
    const files = fs
      .readdirSync(logDir, { withFileTypes: true })
      .filter((f) => f.isFile() && f.name.endsWith(".md") && f.name !== "README.md")
      .map((f) => f.name)
      .sort();
    if (files.length === 0) continue;
    const entries = files.map((f) => ({ file: f, body: fs.readFileSync(path.join(logDir, f), "utf-8") }));
    results.push({ dir, entries });
    total += entries.length;
  }
  return { results, total };
}

function cmdReviewProposals({ positional }) {
  // Prints the open entries of guild-proposals/ and process-gaps/ from one
  // or more Quest directories, each log in its own section. They are
  // reviewed separately on purpose: a proposal is a candidate Guild rule
  // to accept, reject or defer (master spec, section 6); a process gap
  // has no rule to accept, only a decision on whether to follow up
  // (AI/Agents Guild, "Logging a `process-gaps/` entry"). Nothing here
  // writes to /guilds — promotion into a Guild stays manual.
  const targets = positional.length > 0 ? positional : ["."];
  LOGS.forEach((log, i) => {
    const title = log.readme.split("\n")[0].replace(/^# /, "");
    console.log(`${i > 0 ? "\n" : ""}=== ${title} ===`);
    const { results, total } = scanLog(targets, log);
    for (const { dir, entries } of results) {
      console.log(`\n${dir} (${entries.length} ${log.noun}(s)):`);
      entries.forEach(({ file, body }) => console.log(`[${log.dir}/${file}]\n${body.trim()}\n`));
    }
    if (total === 0) console.log(`No ${log.noun}s found.`);
  });
}

// AI/Agents Guild, "Size limits for agent-read markdown". Paths are
// relative to the checked directory, so the same table covers guildhall
// itself (templates/claude/...) and an installed Quest (.claude/...).
// Markdown files that match no pattern (archives, most READMEs) are unchecked.
// `requiresModel`: AI/Agents Guild, "Agent model choice" (ADR 0011).
const MARKDOWN_RULES = [
  { pattern: /^docs\/spec\.md$/, maxLines: 400 },
  { pattern: /^guilds\/[^/]+\.md$/, maxLines: 250 },
  { pattern: /^guilds\/[^/]+\/[^/]+\.md$/, maxLines: 200 }, // Guild annex
  { pattern: /^stacks\/[^/]+\/[^/]+\.md$/, maxLines: 200 }, // installed as guilds/stack/
  {
    pattern: /^(templates\/claude|\.claude)\/agents\/[^/]+\.md$/,
    maxLines: 120,
    requiresModel: true,
  },
  { pattern: /^(templates\/claude|\.claude)\/skills\/[^/]+\/SKILL\.md$/, maxLines: 200 },
  { pattern: /^(templates\/claude|\.claude)\/skills\/[^/]+\/references\/[^/]+\.md$/, maxLines: 200 },
  { pattern: /^docs\/adr\/[^/]+\.md$/, maxLines: 80 },
  { pattern: /^CHANGELOG\.md$/, maxLines: 300 },
  { pattern: /^(guild-proposals|process-gaps)\/README\.md$/, maxLines: 200 },
  { pattern: /^(guild-proposals|process-gaps)\/[^/]+\.md$/, maxLines: 80 }, // one entry
  { pattern: /^docs\/architecture\.md$/, maxLines: 300 },
  { pattern: /^docs\/integration-contract(\.md|\/[^/]+\.md)$/, maxLines: 200 },
  { pattern: /^docs\/(feature-backlog|codemap|conformance)\.md$/, maxLines: 150 },
];
const MAX_LINE_WIDTH = 100;
const CHECK_SKIP_DIRS = new Set([".git", "node_modules"]);

function listMarkdownFiles(rootDir, relDir = "") {
  const files = [];
  for (const entry of fs.readdirSync(path.join(rootDir, relDir), { withFileTypes: true })) {
    const rel = relDir ? `${relDir}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      if (!CHECK_SKIP_DIRS.has(entry.name)) files.push(...listMarkdownFiles(rootDir, rel));
    } else if (entry.name.endsWith(".md")) {
      files.push(rel);
    }
  }
  return files;
}

// True when the file opens with YAML frontmatter holding a non-empty `model:`.
function declaresModel(content) {
  return frontmatterModel(content) !== undefined;
}

function checkFile(rootDir, rel, { maxLines, requiresModel }) {
  const content = fs.readFileSync(path.join(rootDir, rel), "utf-8");
  const lines = content.replace(/\r?\n$/, "").split(/\r?\n/);
  const problems = [];
  if (lines.length > maxLines) {
    problems.push(`${lines.length} lines (limit ${maxLines})`);
  }
  // Count code points, not UTF-16 units, so accented text isn't over-counted.
  const wide = [];
  lines.forEach((line, i) => {
    if ([...line].length > MAX_LINE_WIDTH) wide.push(i + 1);
  });
  if (wide.length > 0) {
    const shown = wide.slice(0, 10).join(", ") + (wide.length > 10 ? ", ..." : "");
    problems.push(`${wide.length} line(s) over ${MAX_LINE_WIDTH} chars: ${shown}`);
  }
  if (requiresModel && !declaresModel(content)) {
    problems.push("no `model:` in frontmatter");
  }
  return problems;
}

// Prints the markdown report and returns the number of failing files.
function runCheck(rootDir) {
  let checked = 0;
  let failed = 0;
  for (const rel of listMarkdownFiles(rootDir).sort()) {
    const rule = MARKDOWN_RULES.find((r) => r.pattern.test(rel));
    if (!rule) continue;
    checked++;
    const problems = checkFile(rootDir, rel, rule);
    if (problems.length === 0) continue;
    failed++;
    console.log(`FAIL ${rel}`);
    problems.forEach((p) => console.log(`     ${p}`));
  }
  console.log(`\n${checked} file(s) checked, ${failed} failing.`);
  return failed;
}

function cmdCheck({ positional }) {
  if (runCheck(path.resolve(positional[0] || ".")) > 0) process.exit(1);
}

function main() {
  const { command, positional, flags } = parseArgs(process.argv.slice(2));

  switch (command) {
    case "init":
      cmdInit({ positional, flags });
      break;
    case "update":
      cmdUpdate({ positional, flags });
      break;
    case "review-proposals":
      cmdReviewProposals({ positional, flags });
      break;
    case "check":
      cmdCheck({ positional, flags });
      break;
    default:
      console.log(
        [
          "guildhall — usage:",
          "  guildhall init [target-dir] [--type=web-app|api|mobile|cli|script] [--stack=<id>]",
          "    installs Guild docs (guilds/) and the agent-orchestration",
          "    templates (.claude/agents/, .claude/skills/ — quest-embark,",
          "    quest-forge, quest-ship — .claude/quest-manifest.json), and",
          "    scaffolds guild-proposals/, process-gaps/,",
          "    docs/feature-backlog.md, docs/codemap.md and docs/features/;",
          "    refuses to overwrite existing files; --stack picks the profile",
          "    installed as guilds/stack/ (default: by type; \"custom\": the",
          "    Quest writes its own, and update never touches it)",
          "  guildhall update [target-dir]",
          "    refreshes Guilds, agents and skills, removes retired ones,",
          "    creates missing living files, migrates single-file logs to",
          "    folders, applies modelOverrides from",
          "    .claude/quest-manifest.json, and prints the markdown check",
          "  guildhall review-proposals [quest-dir...]",
          "    prints open guild-proposals/ and process-gaps/ entries per Quest,",
          "    in separate sections",
          "  guildhall check [dir]",
          "    fails if any agent-read markdown file exceeds its size limit",
          "    (guilds/ai-agents.md, \"Size limits for agent-read markdown\"),",
          "    or an agent file declares no `model:` (\"Agent model choice\")",
        ].join("\n")
      );
      process.exit(command ? 1 : 0);
  }
}

main();
