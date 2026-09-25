import { readFile } from "node:fs/promises";
import { bundledRegistryPath } from "./paths.js";
import type { Registry, RegistryEntry } from "./types.js";

/**
 * Load the local registry. A custom path may be supplied (used by tests and for
 * private registries); otherwise the bundled registry is used.
 */
export async function loadRegistry(registryPath?: string): Promise<Registry> {
  const target = registryPath ?? bundledRegistryPath();
  const raw = await readFile(target, "utf8");
  const parsed = JSON.parse(raw) as Registry;
  if (!Array.isArray(parsed.skills)) {
    throw new Error(`Malformed registry at ${target}: missing "skills" array`);
  }
  return parsed;
}

/**
 * Case-insensitive search across a skill's name, description, and tags. Results
 * are ranked so that name matches surface before tag/description matches.
 */
export function searchRegistry(registry: Registry, query: string): RegistryEntry[] {
  const q = query.trim().toLowerCase();
  if (q === "") {
    return [...registry.skills];
  }

  const scored = registry.skills
    .map((skill) => ({ skill, score: scoreMatch(skill, q) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.skill.name.localeCompare(b.skill.name));

  return scored.map((entry) => entry.skill);
}

function scoreMatch(skill: RegistryEntry, q: string): number {
  const name = skill.name.toLowerCase();
  if (name === q) return 100;
  let score = 0;
  if (name.includes(q)) score += 50;
  if (skill.description.toLowerCase().includes(q)) score += 20;
  if ((skill.tags ?? []).some((tag) => tag.toLowerCase().includes(q))) score += 10;
  return score;
}

export function findSkill(registry: Registry, name: string): RegistryEntry | undefined {
  return registry.skills.find((skill) => skill.name.toLowerCase() === name.toLowerCase());
}
