"use strict";

const { test } = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const CLI = path.join(__dirname, "..", "bin", "cli.js");
const LOCK = ".guildhall-lock.json";

function quest(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "guildhall-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return {
    dir,
    run: (command, ...args) =>
      spawnSync(process.execPath, [CLI, command, dir, ...args], { encoding: "utf8" }),
    has: (rel) => fs.existsSync(path.join(dir, rel)),
    read: (rel) => fs.readFileSync(path.join(dir, rel), "utf8"),
    write: (rel, content) => {
      fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true });
      fs.writeFileSync(path.join(dir, rel), content);
    },
    editLock(change) {
      const lock = JSON.parse(this.read(LOCK));
      change(lock);
      this.write(LOCK, JSON.stringify(lock));
    },
  };
}

for (const type of ["web-app", "api", "mobile", "cli", "script"]) {
  test(`init of a ${type} Quest passes check`, (t) => {
    const q = quest(t);
    assert.strictEqual(q.run("init", `--type=${type}`).status, 0);
    assert.strictEqual(q.run("check").status, 0);
    assert.ok(q.has("docs/codemap.md"));
  });
}

test("init installs the default stack profile for the type", (t) => {
  const web = quest(t);
  web.run("init", "--type=web-app");
  assert.strictEqual(JSON.parse(web.read(LOCK)).stack, "nextjs-vercel");
  for (const file of ["build", "test", "ship"]) assert.ok(web.has(`guilds/stack/${file}.md`));

  const cli = quest(t);
  cli.run("init", "--type=cli");
  assert.strictEqual(JSON.parse(cli.read(LOCK)).stack, "custom");
  assert.ok(!cli.has("guilds/stack"));
});

test("a mobile Quest gets the UI and deploy Guilds, Quartermaster and its own stack", (t) => {
  const q = quest(t);
  q.run("init", "--type=mobile");
  for (const g of ["ux-frontend", "ops-infra", "monitoring", "data"]) assert.ok(q.has(`guilds/${g}.md`));
  assert.ok(q.has(".claude/agents/quartermaster.md"));
  assert.strictEqual(JSON.parse(q.read(LOCK)).stack, "custom");
});

test("update reports a custom stack with no profile yet", (t) => {
  const q = quest(t);
  q.run("init", "--type=mobile");
  assert.match(q.run("update").stdout, /build\.md is missing/);
  q.write("guilds/stack/build.md", "mine");
  assert.doesNotMatch(q.run("update").stdout, /build\.md is missing/);
});

test("init rejects an unknown stack and writes nothing", (t) => {
  const q = quest(t);
  for (const flag of ["--stack=cobol", "--stack=../guilds", "--stack"]) {
    const result = q.run("init", flag);
    assert.strictEqual(result.status, 1);
    assert.match(result.stderr, /Unknown stack/);
    assert.deepStrictEqual(fs.readdirSync(q.dir), []);
  }
});

test("init refuses to replace an existing guilds/stack, except with custom", (t) => {
  const q = quest(t);
  q.write("guilds/stack/build.md", "mine");
  const result = q.run("init");
  assert.strictEqual(result.status, 1);
  assert.match(result.stderr, /guilds\/stack/);
  assert.strictEqual(q.run("init", "--stack=custom").status, 0);
  assert.strictEqual(q.read("guilds/stack/build.md"), "mine");
});

test("update never touches a custom stack profile", (t) => {
  const q = quest(t);
  q.run("init", "--stack=custom");
  q.write("guilds/stack/build.md", "mine");
  q.editLock((lock) => (lock.guildhallVersion = "0.0.0"));
  assert.strictEqual(q.run("update").status, 0);
  assert.strictEqual(q.read("guilds/stack/build.md"), "mine");
  assert.ok(!q.has("guilds/stack/ship.md"));
  assert.strictEqual(JSON.parse(q.read(LOCK)).stack, "custom");
});

test("update gives a lock with no stack the default for its type", (t) => {
  const q = quest(t);
  q.run("init");
  fs.rmSync(path.join(q.dir, "guilds/stack"), { recursive: true });
  q.editLock((lock) => delete lock.stack);
  const result = q.run("update");
  assert.strictEqual(result.status, 0);
  assert.match(result.stdout, /Stack: nextjs-vercel \(default for web-app\)/);
  assert.ok(q.has("guilds/stack/build.md"));
  assert.strictEqual(JSON.parse(q.read(LOCK)).stack, "nextjs-vercel");
  assert.doesNotMatch(q.run("update").stdout, /Stack:/);
});

test("update rejects an unknown stack before changing anything", (t) => {
  const q = quest(t);
  q.run("init");
  q.editLock((lock) => (lock.stack = "../../src"));
  const before = q.read(LOCK);
  const result = q.run("update");
  assert.strictEqual(result.status, 1);
  assert.match(result.stderr, /Unknown stack/);
  assert.strictEqual(q.read(LOCK), before);
  assert.ok(q.has("guilds/stack/build.md"));
});

test("check limits a stack profile file to 200 lines", (t) => {
  const q = quest(t);
  q.run("init", "--stack=custom");
  q.write("guilds/stack/build.md", "x\n".repeat(201));
  q.write("stacks/some-stack/build.md", "x\n".repeat(201));
  const result = q.run("check");
  assert.strictEqual(result.status, 1);
  assert.match(result.stdout, /FAIL guilds\/stack\/build\.md/);
  assert.match(result.stdout, /FAIL stacks\/some-stack\/build\.md/);
});

test("init refuses a Quest that already has a lock", (t) => {
  const q = quest(t);
  q.run("init");
  const before = q.read(LOCK);
  const result = q.run("init", "--type=cli");
  assert.strictEqual(result.status, 1);
  assert.match(result.stderr, /Run "update" instead/);
  assert.strictEqual(q.read(LOCK), before);
});

test("init lists collisions and writes nothing", (t) => {
  const q = quest(t);
  q.write(".claude/agents/scribe.md", "mine");
  q.write("guilds/security/notes.md", "mine");
  const result = q.run("init");
  assert.strictEqual(result.status, 1);
  assert.match(result.stderr, /\.claude\/agents\/scribe\.md/);
  assert.match(result.stderr, /guilds\/security/);
  assert.strictEqual(q.read(".claude/agents/scribe.md"), "mine");
  assert.ok(q.has("guilds/security/notes.md"));
  assert.ok(!q.has(LOCK));
  assert.ok(!q.has("guilds/data.md"));
});

test("init keeps unrelated files in an existing project", (t) => {
  const q = quest(t);
  q.write(".claude/agents/mine.md", "mine");
  q.write("docs/codemap.md", "my map");
  assert.strictEqual(q.run("init").status, 0);
  assert.strictEqual(q.read(".claude/agents/mine.md"), "mine");
  assert.strictEqual(q.read("docs/codemap.md"), "my map");
});

test("update needs a lock", (t) => {
  const q = quest(t);
  assert.strictEqual(q.run("update").status, 1);
});

test("update rejects an unknown questType before changing anything", (t) => {
  const q = quest(t);
  q.run("init");
  q.editLock((lock) => (lock.questType = "game"));
  const before = q.read(LOCK);
  assert.strictEqual(q.run("update").status, 1);
  assert.strictEqual(q.read(LOCK), before);
});

test("update creates missing living files at the same version, keeping others", (t) => {
  const q = quest(t);
  q.run("init");
  fs.rmSync(path.join(q.dir, "docs/codemap.md"));
  q.write("process-gaps/README.md", "my gaps");
  const result = q.run("update");
  assert.strictEqual(result.status, 0);
  assert.match(result.stdout, /Already up to date/);
  assert.match(result.stdout, /Created missing docs.codemap\.md/);
  assert.ok(q.has("docs/codemap.md"));
  assert.strictEqual(q.read("process-gaps/README.md"), "my gaps");
});

test("update installs agents and Guilds added since init", (t) => {
  const q = quest(t);
  q.run("init");
  fs.rmSync(path.join(q.dir, ".claude/agents/scribe.md"));
  fs.rmSync(path.join(q.dir, "guilds/data.md"));
  q.editLock((lock) => {
    lock.installedAgents = lock.installedAgents.filter((a) => a !== "scribe");
    lock.installedGuilds = lock.installedGuilds.filter((g) => g !== "data");
  });
  assert.strictEqual(q.run("update").status, 0);
  assert.ok(q.has(".claude/agents/scribe.md"));
  assert.ok(q.has("guilds/data.md"));
  assert.ok(JSON.parse(q.read(LOCK)).installedGuilds.includes("data"));
});

test("update removes only retired agents and skills guildhall installed", (t) => {
  const q = quest(t);
  q.run("init");
  q.write(".claude/agents/oldie.md", "retired");
  q.write(".claude/skills/old-skill/SKILL.md", "retired");
  q.write(".claude/skills/quest-flow/SKILL.md", "retired, not in the lock");
  q.write(".claude/agents/mine.md", "mine");
  q.write(".claude/skills/my-skill/SKILL.md", "mine");
  q.editLock((lock) => {
    lock.installedAgents.push("oldie");
    lock.installedSkills.push("old-skill");
  });
  assert.strictEqual(q.run("update").status, 0);
  assert.ok(!q.has(".claude/agents/oldie.md"));
  assert.ok(!q.has(".claude/skills/old-skill"));
  assert.ok(!q.has(".claude/skills/quest-flow"));
  assert.strictEqual(q.read(".claude/agents/mine.md"), "mine");
  assert.strictEqual(q.read(".claude/skills/my-skill/SKILL.md"), "mine");
});

test("update never follows a path written in the lock", (t) => {
  const q = quest(t);
  q.run("init");
  q.write("src/keep.md", "mine");
  q.editLock((lock) => {
    lock.installedAgents.push("../../src/keep");
    lock.installedSkills.push("../../src", "..", "");
  });
  assert.strictEqual(q.run("update").status, 0);
  assert.strictEqual(q.read("src/keep.md"), "mine");
  assert.ok(q.has(".claude/agents/herald.md"));
});

test("check limits docs/architecture.md to 300 lines", (t) => {
  const q = quest(t);
  q.run("init");
  q.write("docs/architecture.md", "line\n".repeat(300));
  assert.strictEqual(q.run("check").status, 0);
  q.write("docs/architecture.md", "line\n".repeat(301));
  const result = q.run("check");
  assert.strictEqual(result.status, 1);
  assert.match(result.stdout, /FAIL docs\/architecture\.md/);
});

test("update reports an oversized file without failing; check fails", (t) => {
  const q = quest(t);
  q.run("init");
  q.write("docs/adr/0001-long.md", "line\n".repeat(81));
  const result = q.run("update");
  assert.strictEqual(result.status, 0);
  assert.match(result.stdout, /FAIL docs\/adr\/0001-long\.md/);
  assert.strictEqual(q.run("check").status, 1);
});

test("check fails on an agent file that declares no model", (t) => {
  const q = quest(t);
  q.run("init");
  q.write(".claude/agents/custom.md", "---\nname: custom\nmodel: sonnet\n---\nBody.\n");
  assert.strictEqual(q.run("check").status, 0);
  q.write(".claude/agents/custom.md", "---\nname: custom\n---\nmodel: sonnet\n");
  const result = q.run("check");
  assert.strictEqual(result.status, 1);
  assert.match(result.stdout, /FAIL \.claude\/agents\/custom\.md\n\s+no `model:` in frontmatter/);
});

function setModelOverrides(q, overrides) {
  const manifest = JSON.parse(q.read(".claude/quest-manifest.json"));
  manifest.modelOverrides = overrides;
  q.write(".claude/quest-manifest.json", JSON.stringify(manifest));
}

test("update applies modelOverrides and keeps them across a template refresh", (t) => {
  const q = quest(t);
  q.run("init");
  setModelOverrides(q, { artificer: "opus" });
  let result = q.run("update");
  assert.strictEqual(result.status, 0);
  assert.match(result.stdout, /Model: artificer -> opus \(override\)/);
  assert.match(q.read(".claude/agents/artificer.md"), /^model: opus$/m);
  assert.match(q.read(".claude/agents/sentinel.md"), /^model: sonnet$/m);

  q.editLock((lock) => (lock.agentTemplatesVersion = "0.0.0"));
  result = q.run("update");
  assert.strictEqual(result.status, 0);
  assert.match(q.read(".claude/agents/artificer.md"), /^model: opus$/m);
  const manifest = JSON.parse(q.read(".claude/quest-manifest.json"));
  assert.deepStrictEqual(manifest.modelOverrides, { artificer: "opus" });
  assert.strictEqual(q.run("check").status, 0);
});

test("update rejects invalid modelOverrides before changing anything", (t) => {
  const q = quest(t);
  q.run("init");
  q.editLock((lock) => (lock.agentTemplatesVersion = "0.0.0"));
  const before = q.read(LOCK);
  for (const overrides of [{ nobody: "opus" }, { artificer: "opus\nevil: x" }, ["opus"]]) {
    setModelOverrides(q, overrides);
    const result = q.run("update");
    assert.strictEqual(result.status, 1);
    assert.match(result.stderr, /Fix \.claude\/quest-manifest\.json/);
    assert.strictEqual(q.read(LOCK), before);
  }
  assert.match(q.read(".claude/agents/artificer.md"), /^model: sonnet$/m);
});

test("update restores the template model when an override is removed", (t) => {
  const q = quest(t);
  q.run("init");
  setModelOverrides(q, { warden: "sonnet" });
  q.run("update");
  assert.match(q.read(".claude/agents/warden.md"), /^model: sonnet$/m);
  setModelOverrides(q, {});
  const result = q.run("update");
  assert.strictEqual(result.status, 0);
  assert.match(result.stdout, /Model: warden -> opus\n/);
  assert.match(q.read(".claude/agents/warden.md"), /^model: opus$/m);
});

test("init scaffolds both logs as folders with an index", (t) => {
  const q = quest(t);
  q.run("init");
  assert.match(q.read("guild-proposals/README.md"), /## Open entries/);
  assert.match(q.read("process-gaps/README.md"), /## Open entries/);
  assert.ok(!q.has("guild-proposals.md"));
});

test("update migrates a single-file log without losing entries", (t) => {
  const q = quest(t);
  q.run("init");
  fs.rmSync(path.join(q.dir, "guild-proposals"), { recursive: true });
  const first = "## Proposal: Ship it fast\n\n**Guild afetada**: Ops/Infra — \"Deploy\n**Evidence**: storva, 2026-12-02\n";
  const second = "## Proposal: Ship it fast\n\n- **Guild**: Security, \"Dependencies\n  and more\"; Ops\nNo date here.\n";
  q.write("guild-proposals.md", `# Guild proposals\n\nIntro.\n\n## Active entries\n\nA note.\n\n---\n\n${first}\n---\n\n${second}\n---\n`);
  q.write("guild-proposals-archive.md", "# Archive\n\n## Old one\n");

  const result = q.run("update");
  assert.strictEqual(result.status, 0, result.stderr);
  assert.match(result.stdout, /Migrated 2 proposal\(s\)/);
  assert.ok(!q.has("guild-proposals.md"));
  assert.ok(!q.has("guild-proposals-archive.md"));
  assert.strictEqual(
    q.read("guild-proposals/archive/legacy.md"),
    "# Archive\n\n## Old one\n\n# Non-entry sections of guild-proposals.md\n\n## Active entries\n\nA note.\n",
  );
  assert.doesNotMatch(q.read("guild-proposals/README.md"), /Active entries\]/);
  assert.strictEqual(q.read("guild-proposals/2026-12-02-ship-it-fast.md"), first);
  const today = new Date().toISOString().slice(0, 10);
  assert.strictEqual(q.read(`guild-proposals/${today}-ship-it-fast.md`), second);
  const index = q.read("guild-proposals/README.md");
  assert.match(index, /- \[Ship it fast\]\(2026-12-02-ship-it-fast\.md\) — Ops\/Infra$/m);
  assert.match(index, /- \[Ship it fast\]\(\d{4}-\d{2}-\d{2}-ship-it-fast\.md\) — Security$/m);

  const review = q.run("review-proposals");
  assert.match(review.stdout, /2 proposal\(s\)/);
  assert.match(review.stdout, /No process gaps found\./);
});

test("update leaves a single-file log alone when the folder already exists", (t) => {
  const q = quest(t);
  q.run("init");
  q.write("process-gaps.md", "## Entry: kept\n");
  const result = q.run("update");
  assert.match(result.stdout, /both process-gaps\.md and process-gaps\/ exist/);
  assert.strictEqual(q.read("process-gaps.md"), "## Entry: kept\n");
});

test("check limits one log entry to 80 lines", (t) => {
  const q = quest(t);
  q.run("init");
  q.write("guild-proposals/2026-12-14-long.md", "x\n".repeat(81));
  q.write("guild-proposals/archive/2026-12-01-old.md", "x\n".repeat(500));
  const result = q.run("check");
  assert.strictEqual(result.status, 1);
  assert.match(result.stdout, /FAIL guild-proposals\/2026-12-14-long\.md/);
  assert.doesNotMatch(result.stdout, /archive/);
});

test("check limits an integration-contract annex to 200 lines", (t) => {
  const q = quest(t);
  q.run("init");
  q.write("docs/integration-contract/fetch-usage.md", "x\n".repeat(201));
  const result = q.run("check");
  assert.strictEqual(result.status, 1);
  assert.match(result.stdout, /FAIL docs\/integration-contract\/fetch-usage\.md/);
});
