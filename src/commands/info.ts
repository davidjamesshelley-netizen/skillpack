import { findSkill, loadRegistry } from "../registry.js";

export interface InfoOptions {
  registryPath?: string;
}

export async function infoCommand(name: string, options: InfoOptions = {}): Promise<string> {
  const registry = await loadRegistry(options.registryPath);
  const skill = findSkill(registry, name);
  if (!skill) {
    throw new Error(`Skill "${name}" not found in registry "${registry.registry}".`);
  }

  const rows: [string, string][] = [
    ["Name", skill.name],
    ["Version", skill.version],
    ["Description", skill.description],
    ["Author", skill.author],
    ["License", skill.license],
    ["Tags", (skill.tags ?? []).join(", ") || "-"],
    ["Inputs", (skill.inputs ?? []).join(", ") || "-"],
    ["Outputs", (skill.outputs ?? []).join(", ") || "-"],
    ["Dependencies", formatDeps(skill.dependencies)],
    ["Downloads", skill.downloads != null ? String(skill.downloads) : "-"],
    ["Rating", skill.rating != null ? `${skill.rating}/5` : "-"],
  ];

  return rows.map(([label, value]) => `${label.padEnd(14)}${value}`).join("\n");
}

function formatDeps(deps?: Record<string, string>): string {
  if (!deps || Object.keys(deps).length === 0) return "-";
  return Object.entries(deps)
    .map(([dep, range]) => `${dep}@${range}`)
    .join(", ");
}
