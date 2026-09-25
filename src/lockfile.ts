import { readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { lockFilePath } from "./paths.js";
import type { InstalledSkill, LockFile } from "./types.js";

const LOCKFILE_VERSION = 1;

export function emptyLockFile(): LockFile {
  return { lockfileVersion: LOCKFILE_VERSION, skills: {} };
}

export async function readLockFile(cwd: string = process.cwd()): Promise<LockFile> {
  const target = lockFilePath(cwd);
  if (!existsSync(target)) {
    return emptyLockFile();
  }
  const raw = await readFile(target, "utf8");
  const parsed = JSON.parse(raw) as LockFile;
  return {
    lockfileVersion: parsed.lockfileVersion ?? LOCKFILE_VERSION,
    skills: parsed.skills ?? {},
  };
}

export async function writeLockFile(lock: LockFile, cwd: string = process.cwd()): Promise<void> {
  const target = lockFilePath(cwd);
  await writeFile(target, `${JSON.stringify(lock, null, 2)}\n`, "utf8");
}

export function upsertInstalledSkill(lock: LockFile, skill: InstalledSkill): LockFile {
  return {
    ...lock,
    skills: { ...lock.skills, [skill.name]: skill },
  };
}
