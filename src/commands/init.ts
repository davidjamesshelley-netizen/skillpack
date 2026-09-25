import { mkdir, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import type { SkillManifest } from "../types.js";

export interface InitOptions {
  cwd?: string;
  author?: string;
}

export interface InitResult {
  message: string;
  skillPath: string;
}

const SKILL_NAME_PATTERN = /^[a-z0-9][a-z0-9-]*$/;

export async function initCommand(name: string, options: InitOptions = {}): Promise<InitResult> {
  if (!SKILL_NAME_PATTERN.test(name)) {
    throw new Error(
      `Invalid skill name "${name}". Use lowercase letters, digits, and hyphens (e.g. "my-skill").`,
    );
  }

  const cwd = options.cwd ?? process.cwd();
  const skillPath = path.join(cwd, name);
  if (existsSync(skillPath)) {
    throw new Error(`Directory "${name}" already exists.`);
  }

  await mkdir(skillPath, { recursive: true });

  const manifest: SkillManifest = {
    name,
    version: "0.1.0",
    description: `${name} skill`,
    author: options.author ?? "unknown",
    license: "MIT",
    main: "SKILL.md",
    dependencies: {},
    tags: [],
    inputs: [],
    outputs: [],
  };

  await writeFile(
    path.join(skillPath, "skillpack.json"),
    `${JSON.stringify(manifest, null, 2)}\n`,
    "utf8",
  );
  await writeFile(path.join(skillPath, "SKILL.md"), skillTemplate(name), "utf8");

  return {
    message: `Created skill "${name}" at ${path.relative(cwd, skillPath) || "."}`,
    skillPath,
  };
}

function skillTemplate(name: string): string {
  return `# ${name}

## Overview
Describe what this skill does.

## Usage
Explain how an agent should invoke this skill.

## Inputs
- List required inputs.

## Outputs
- List produced outputs.
`;
}
