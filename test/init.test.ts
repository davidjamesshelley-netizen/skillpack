import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { initCommand } from "../src/commands/init.js";

async function withTempDir(fn: (dir: string) => Promise<void>): Promise<void> {
  const dir = await mkdtemp(path.join(os.tmpdir(), "skillpack-init-"));
  try {
    await fn(dir);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

test("init scaffolds a skill directory with manifest and SKILL.md", async () => {
  await withTempDir(async (dir) => {
    const result = await initCommand("my-skill", { cwd: dir, author: "tester" });
    assert.match(result.message, /Created skill "my-skill"/);

    const manifestPath = path.join(dir, "my-skill", "skillpack.json");
    assert.ok(existsSync(manifestPath));
    assert.ok(existsSync(path.join(dir, "my-skill", "SKILL.md")));

    const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
    assert.equal(manifest.name, "my-skill");
    assert.equal(manifest.version, "0.1.0");
    assert.equal(manifest.author, "tester");
  });
});

test("init rejects invalid skill names", async () => {
  await withTempDir(async (dir) => {
    await assert.rejects(() => initCommand("Invalid Name", { cwd: dir }), /Invalid skill name/);
  });
});

test("init refuses to overwrite an existing directory", async () => {
  await withTempDir(async (dir) => {
    await initCommand("dup", { cwd: dir });
    await assert.rejects(() => initCommand("dup", { cwd: dir }), /already exists/);
  });
});
