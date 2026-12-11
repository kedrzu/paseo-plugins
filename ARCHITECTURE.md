# paseo-plugins architecture

A collection of plugins for [Paseo](https://paseo.sh), each installed into the Paseo daemon on its
own. Nothing here is deployed: the daemon compiles a plugin from its source directory, either a local
checkout or a path in this GitHub repository.

## Stack

- **Runtime and package manager:** Bun, with Bun workspaces.
- **Language:** TypeScript, ESM.
- **Plugin host:** `@getpaseo/plugin`. Paseo provides `react`, `react-native`, `zod` and
  `@tanstack/react-query` at runtime; they are dev dependencies here for the types. The SDK pin is
  exact; each plugin declares the minimum Paseo version in `paseo-plugin.json`.
- **Framework packages:** `@nzyme/*`, built from source from the `nzyme/` git submodule. Today they
  supply the tooling (CLI, lint presets, tsconfig); no plugin imports them at runtime.
- **Build orchestration:** Nx, cache scoped to each worktree.

## Packages

- `@paseo-plugins/claude-accounts` (`packages/claude-accounts`) owns switching between saved Claude
  Code logins: the Keychain item, `oauthAccount` in `~/.claude.json`, the account store and the
  sidebar and Command Center UI.

- `@paseo-plugins/claude-trust` (`packages/claude-trust`) owns trusting Paseo worktrees in Claude
  Code: the `projects[<path>].hasTrustDialogAccepted` entries in `~/.claude.json`, written for each new
  worktree and, on load, for every existing one.

- `@paseo-plugins/keep-awake` (`packages/keep-awake`) owns keeping the daemon host awake: one `caffeinate`
  session on the server, extended or stopped from the sidebar footer and Command Center on any device.

- `@paseo-plugins/open-workspace` (`packages/open-workspace`) owns opening a workspace outside
  Paseo: in Finder, Fork and VS Code on the daemon host, its pull request or branch on GitHub, whose URL the
  daemon host resolves with `git` and `gh` and the client opens, and its `.pen` design files in the
  Pen app, with a picker screen when there are several.

- `@paseo-plugins/claude-launcher` (`packages/claude-launcher`) owns how Paseo starts Claude Code:
  holding an agent until its workspace setup has finished, and isolating every session from the user
  scope. It is a provider command wrapper (`bin/claude`), not a plugin: plugin
  hooks time out after 30 seconds and get no setup-finished event. It talks to the daemon through
  `@getpaseo/client`, the one runtime dependency in the repo, and runs on Bun from its own directory.

- `@paseo-plugins/local-speech` (`packages/local-speech`) owns local speech for dictation and voice
  mode: a Python server (uv, launchd agent) with OpenAI's `/v1/audio/transcriptions` and
  `/v1/audio/speech`. Not a plugin: Paseo's local speech catalog has no Polish TTS and no Whisper
  large-v3, while its `openai` provider takes any `baseUrl`. The repo's only Python; Bun and Nx ignore it.

Each new plugin is a package `@paseo-plugins/<name>` in `packages/<name>`.

Every plugin follows Paseo's layout rules (`README.md`): only its entries, `paseo-plugin.json` and
configuration in the root, and code under `client/`, `server/` and `shared/`.

## Tooling and workflow

- **Setup:** `zsh setup.sh` — submodule, install, generated files, build; run for every clone and
  worktree.
- **Checks:** `typecheck`, `lint:check`, `format:check` and `tests`, run by the `Build` workflow on
  every pull request. `Verify Submodules` checks that the nzyme pin is on nzyme `main` and never moves
  back.
- **Git:** Conventional Commits, pull requests squash-merged into `main`. The nzyme pin moves with a
  commit made by `bunx @nzyme/cli submodule bump --source origin/main`.
- **Package updates:** weekly, Fridays 09:00 (Europe/Warsaw). A Paseo schedule, created per machine,
  runs `/dev:update-packages` in a fresh worktree; the run lands its own pull request once CI is green.
  The repository's part of the run is `.claude/schedules/update-packages.md`.
- **Agents:** `CLAUDE.md`, the skills under `.claude/skills/`.

## Decisions

- **Each plugin has its own `tsconfig.esm.json` with `Bundler` resolution, no DOM lib and `noEmit`.**
  Paseo compiles plugins itself and forbids DOM types in them, so they do not extend the `@nzyme/tsconfig`
  presets. It keeps them out of `tsgo --build`; each plugin's `typecheck` script checks it.
- **The Nx guard test does not require a product task over an nzyme package.** No plugin depends on
  nzyme at runtime, so no such task exists. The assertion on those tasks stays and applies when one does.
- **No `bump-nzyme` workflow.** The pin moves by hand, for simplicity.
- **A plugin that uses `react-native` on the client and `fetch` on the server needs two TypeScript
  programs.** `react-native`'s global `AbortSignal` types clash with Node's. `claude-accounts` keeps
  `client/tsconfig.json` (React and Bun types) beside `tsconfig.esm.json` (server and shared, Node
  and Bun types), and its `typecheck` runs both. Its `fetch` is the
  [token owner check](docs/decisions/claude-accounts-token-owner-check.md).
