# multiformat-lsp — geode pen product

> **Pen**: geode (inference plane — serves IDE/agent inference tooling) · **Port**: none (stdio)

## Purpose

One launcher for multi-format language servers: JSON, JSONC, YAML, TOML, Markdown,
HTML, CSS. Maps a file extension to the right LS binary and spawns it over stdio.
Removes per-format LS wiring sprawl from every tau/kappa/zed consumer.

## Coverage

| Extension | Language server | Source |
|-----------|-----------------|--------|
| `.json` `.jsonc` | vscode-json-language-server | vscode-langservers-extracted |
| `.md` `.markdown` | vscode-markdown-language-server | vscode-langservers-extracted |
| `.html` | vscode-html-language-server | vscode-langservers-extracted |
| `.css` | vscode-css-language-server | vscode-langservers-extracted |
| `.yaml` `.yml` | yaml-language-server | Red Hat (npm) |
| `.toml` | tombi lsp | tombi-toml (npm, rust binary) |

## Usage

```bash
multiformat-lsp <file>          # spawn the right LS for <file> over stdio
multiformat-lsp --list         # show extension coverage
```

## Testing

```bash
bun test     # 7 coverage-mapping tests
```

Live handshake verified (2026-11-03): JSON LS + YAML LS answered `initialize`
over stdio with full capabilities. LSP stdio servers REQUIRE stdin held open —
a closed stdin exits the server silently with code 1.

## Manifest

`MANIFEST.json` (schema v2). Bin wired via estate-ops symlink manifest as
`~/.local/bin/multiformat-lsp`.

## Rules (refining pens/AGENTS.md)

- Standalone git repo — never a submodule.
- No per-format LS config in consumers — always route through this launcher.
- LSP consumers: hold stdin open (fifo or pipe), never redirect-and-close.
