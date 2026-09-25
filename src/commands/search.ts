import { loadRegistry, searchRegistry } from "../registry.js";

export interface SearchOptions {
  registryPath?: string;
}

export async function searchCommand(query: string, options: SearchOptions = {}): Promise<string> {
  const registry = await loadRegistry(options.registryPath);
  const results = searchRegistry(registry, query);

  if (results.length === 0) {
    return `No skills found matching "${query}".`;
  }

  const lines = results.map((skill) => {
    const tags = (skill.tags ?? []).join(", ");
    return `  ${skill.name.padEnd(20)} ${skill.version.padEnd(8)} ${skill.description}${
      tags ? `\n  ${" ".repeat(29)}tags: ${tags}` : ""
    }`;
  });

  const header = query.trim()
    ? `Found ${results.length} skill(s) matching "${query}":`
    : `Available skills (${results.length}):`;
  return `${header}\n\n${lines.join("\n")}`;
}
