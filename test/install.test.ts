import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { installCommand } from "../src/commands/install.js";
import { listCommand } from "../src/commands/list.js";

async function withTempDir(fn: (dir: string) => Promise<void>): Promise<void> {
  const dir = await mkdtemp(path.join(os.tmpdir(), "skillpack-test-"));
  try {
    await fn(dir);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

test("install materializes the skill and updates the lockfile", async () => {
  await withTempDir(async (dir) => {
    const result = await installCommand("web-search", { cwd: dir });
    assert.match(result.message, /Installed web-search@2\.1\.0/);

    const manifestPath = path.join(dir, "skillpack_skills", "web-search", "skillpack.json");
    const docPath = path.join(dir, "skillpack_skills", "web-search", "SKILL.md");
    assert.ok(existsSync(manifestPath));
    assert.ok(existsSync(docPath));

    const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
    assert.equal(manifest.name, "web-search");

    const lock = JSON.parse(await readFile(path.join(dir, "skillpack-lock.json"), "utf8"));
    assert.equal(lock.skills["web-search"].version, "2.1.0");
  });
});

test("install of an unknown skill throws", async () => {
  await withTempDir(async (dir) => {
    await assert.rejects(
      () => installCommand("does-not-exist", { cwd: dir }),
      /not found in registry/,
    );
  });
});

test("list reflects installed skills", async () => {
  await withTempDir(async (dir) => {
    assert.match(await listCommand({ cwd: dir }), /No skills installed/);
    await installCommand("web-search", { cwd: dir });
    await installCommand("data-analysis", { cwd: dir });
    const output = await listCommand({ cwd: dir });
    assert.match(output, /Installed skills \(2\)/);
    assert.match(output, /web-search/);
    assert.match(output, /data-analysis/);
  });
});
