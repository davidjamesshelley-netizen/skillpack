import { readLockFile } from "../lockfile.js";

export interface ListOptions {
  cwd?: string;
}

export async function listCommand(options: ListOptions = {}): Promise<string> {
  const cwd = options.cwd ?? process.cwd();
  const lock = await readLockFile(cwd);
  const installed = Object.values(lock.skills);

  if (installed.length === 0) {
    return "No skills installed. Run `skillpack install <skill>` to add one.";
  }

  const lines = installed
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((skill) => `  ${skill.name.padEnd(20)} ${skill.version}`);

  return `Installed skills (${installed.length}):\n\n${lines.join("\n")}`;
}
