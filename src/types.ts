/**
 * Shared type definitions for SkillPack.
 */

export interface SkillManifest {
  name: string;
  version: string;
  description: string;
  author: string;
  license: string;
  main: string;
  dependencies?: Record<string, string>;
  compatibility?: Record<string, string>;
  tags?: string[];
  inputs?: string[];
  outputs?: string[];
}

export interface RegistryEntry extends SkillManifest {
  /** Markdown body distributed as the skill's `main` document. */
  content: string;
  downloads?: number;
  rating?: number;
}

export interface Registry {
  registry: string;
  updated: string;
  skills: RegistryEntry[];
}

export interface InstalledSkill {
  name: string;
  version: string;
  installedAt: string;
}

export interface LockFile {
  lockfileVersion: number;
  skills: Record<string, InstalledSkill>;
}
