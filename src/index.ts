#!/usr/bin/env bun
/**
 * multiformat-lsp — one launcher for JSON/YAML/TOML/MD/HTML/CSS language servers.
 *
 * Usage:
 *   multiformat-lsp <file>        # spawn the right LS for <file> over stdio
 *   multiformat-lsp --list       # show extension coverage
 */

import { resolve } from "node:path";

const NODE = process.execPath;

/** extension -> [command, ...args] */
const COVERAGE: Record<string, { bin: string; args: string[]; language: string }> = {
  json:  { bin: "vscode-json-language-server", args: ["--stdio"], language: "json" },
  jsonc: { bin: "vscode-json-language-server", args: ["--stdio"], language: "jsonc" },
  md:    { bin: "vscode-markdown-language-server", args: ["--stdio"], language: "markdown" },
  markdown: { bin: "vscode-markdown-language-server", args: ["--stdio"], language: "markdown" },
  html:  { bin: "vscode-html-language-server", args: ["--stdio"], language: "html" },
  css:   { bin: "vscode-css-language-server", args: ["--stdio"], language: "css" },
  yaml:  { bin: "yaml-language-server", args: ["--stdio"], language: "yaml" },
  yml:   { bin: "yaml-language-server", args: ["--stdio"], language: "yaml" },
  toml:  { bin: "tombi", args: ["lsp"], language: "toml" },
};

function binPath(name: string): string {
  // node_modules/.bin resolution (bun install puts bins here)
  return resolve(import.meta.dir, "..", "node_modules", ".bin", name);
}

export function languageFor(file: string): { language: string; spawn: [string, string[]] } | null {
  const ext = file.split(".").pop()?.toLowerCase() ?? "";
  const entry = COVERAGE[ext];
  if (!entry) return null;
  return { language: entry.language, spawn: [binPath(entry.bin), entry.args] };
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  if (args.includes("--list")) {
    for (const [ext, e] of Object.entries(COVERAGE)) {
      console.log(`  .${ext}\t-> ${e.bin} (${e.language})`);
    }
    process.exit(0);
  }
  const file = args[0];
  if (!file) {
    console.error("usage: multiformat-lsp <file> | --list");
    process.exit(1);
  }
  const match = languageFor(file);
  if (!match) {
    console.error(`multiformat-lsp: no LS for ${file}`);
    process.exit(1);
  }
  const [bin, lsArgs] = match.spawn;
  const proc = Bun.spawn([bin, ...lsArgs], { stdin: "inherit", stdout: "inherit", stderr: "inherit" });
  process.exit(await proc.exited);
}

if (import.meta.main) main().catch((e) => { console.error(e); process.exit(1); });
