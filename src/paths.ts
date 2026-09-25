import { fileURLToPath } from "node:url";
import path from "node:path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Resolve a path inside the packaged bundle regardless of whether the code is
 * executed from `src/` (via tsx) or the compiled `dist/` directory. The bundled
 * `registry/` folder lives one level above either location.
 */
export function packageRoot(): string {
  return path.resolve(__dirname, "..");
}

export function bundledRegistryPath(): string {
  return path.join(packageRoot(), "registry", "registry.json");
}

/** Location of the per-project lockfile in the current working directory. */
export function lockFilePath(cwd: string = process.cwd()): string {
  return path.join(cwd, "skillpack-lock.json");
}

/** Directory where installed skills are materialized. */
export function skillsDir(cwd: string = process.cwd()): string {
  return path.join(cwd, "skillpack_skills");
}
