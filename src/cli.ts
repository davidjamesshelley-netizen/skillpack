#!/usr/bin/env node
import { searchCommand } from "./commands/search.js";
import { infoCommand } from "./commands/info.js";
import { installCommand } from "./commands/install.js";
import { listCommand } from "./commands/list.js";
import { initCommand } from "./commands/init.js";

const VERSION = "0.1.0";

const HELP = `SkillPack ${VERSION} - package manager for AI agent skills

Usage:
  skillpack <command> [args]

Commands:
  init <name>        Scaffold a new skill in the current directory
  search [query]     Search the registry (lists all skills when query is empty)
  info <name>        Show details for a registry skill
  install <name>     Install a skill into ./skillpack_skills
  list               List skills installed in the current project
  help               Show this help
  version            Show the SkillPack version

Global flags:
  -h, --help         Show this help
  -v, --version      Show the SkillPack version
`;

export async function run(argv: string[]): Promise<number> {
  const args = argv.slice(2);

  if (args.length === 0 || args[0] === "help" || args[0] === "-h" || args[0] === "--help") {
    process.stdout.write(`${HELP}\n`);
    return 0;
  }

  if (args[0] === "version" || args[0] === "-v" || args[0] === "--version") {
    process.stdout.write(`${VERSION}\n`);
    return 0;
  }

  const [command, ...rest] = args;

  try {
    switch (command) {
      case "search": {
        const output = await searchCommand(rest.join(" "));
        process.stdout.write(`${output}\n`);
        return 0;
      }
      case "info": {
        const name = requireArg(rest[0], "info <name>");
        process.stdout.write(`${await infoCommand(name)}\n`);
        return 0;
      }
      case "install": {
        const name = requireArg(rest[0], "install <name>");
        const result = await installCommand(name);
        process.stdout.write(`${result.message}\n`);
        return 0;
      }
      case "list": {
        process.stdout.write(`${await listCommand()}\n`);
        return 0;
      }
      case "init": {
        const name = requireArg(rest[0], "init <name>");
        const result = await initCommand(name);
        process.stdout.write(`${result.message}\n`);
        return 0;
      }
      default: {
        process.stderr.write(`Unknown command: ${command}\n\nRun \`skillpack help\` for usage.\n`);
        return 1;
      }
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    process.stderr.write(`Error: ${message}\n`);
    return 1;
  }
}

function requireArg(value: string | undefined, usage: string): string {
  if (!value) {
    throw new Error(`Missing argument. Usage: skillpack ${usage}`);
  }
  return value;
}

run(process.argv).then((code) => {
  process.exitCode = code;
});
