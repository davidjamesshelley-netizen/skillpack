import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { findSkill, loadRegistry } from "../registry.js";
import { readLockFile, upsertInstalledSkill, writeLockFile } from "../lockfile.js";
import { skillsDir } from "../paths.js";
import type { SkillManifest } from "../types.js";

export interface InstallOptions {
  registryPath?: string;
  cwd?: string;
}

export interface InstallResult {
  message: string;
  installPath: string;
}

export async function installCommand(name: string, options: InstallOptions = {}): Promise<InstallResult> {
  const cwd = options.cwd ?? process.cwd();
  const registry = await loadRegistry(options.registryPath);
  const skill = findSkill(registry, name);
  if (!skill) {
    throw new Error(`Skill "${name}" not found in registry "${registry.registry}".`);
  }

  const target = path.join(skillsDir(cwd), skill.name);
  await mkdir(target, { recursive: true });

  const manifest: SkillManifest = {
    name: skill.name,
    version: skill.version,
    description: skill.description,
    author: skill.author,
    license: skill.license,
    main: skill.main,
    dependencies: skill.dependencies,
    compatibility: skill.compatibility,
    tags: skill.tags,
    inputs: skill.inputs,
    outputs: skill.outputs,
  };

  await writeFile(
    path.join(target, "skillpack.json"),
    `${JSON.stringify(manifest, null, 2)}\n`,
    "utf8",
  );
  await writeFile(path.join(target, skill.main), skill.content, "utf8");

  const lock = await readLockFile(cwd);
  const updated = upsertInstalledSkill(lock, {
    name: skill.name,
    version: skill.version,
    installedAt: new Date().toISOString(),
  });
  await writeLockFile(updated, cwd);

  return {
    message: `Installed ${skill.name}@${skill.version} -> ${path.relative(cwd, target)}`,
    installPath: target,
  };
}
