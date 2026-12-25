# Package Update Notes

Last updated: 2026-12-25

## General Rules

Persistent constraints that hold whatever the version: couplings ("update only together with Y",
"must match the version X bundles"), the reason behind each root `overrides` entry, and the
project's own procedures — how to collapse duplicate dependency trees, which bumps need a rebuild or
a restart. A version pinned outside the package manager and how to bump it goes in `UPDATES.md`,
not here. One `###` per package. Remove an entry only when its constraint is gone.

### react, react-native, zod, @tanstack/react-query, @getpaseo/*

These must match the versions the Paseo host provides, and **are never bumped beyond them**, whatever
`bun outdated` shows. The checks do not compile a plugin the way Paseo does, so a green CI does not
prove a newer version works.

The host to match is the oldest one the plugins support: the lowest `requirements.paseo` in
`packages/*/paseo-plugin.json`. Its versions are in the Paseo app's manifest at that release tag:

```bash
min=$(jq -r '.requirements.paseo | ltrimstr(">=")' packages/*/paseo-plugin.json | sort -V | head -1)
gh api "repos/getpaseo/paseo/contents/packages/app/package.json?ref=v$min" \
    -H 'Accept: application/vnd.github.raw' \
    | jq '(.dependencies + .devDependencies) | {react, "react-native", zod, "@tanstack/react-query"}'
```

- `react`, `react-native`: pinned exactly, at most the host's version.
- `zod`, `@tanstack/react-query`: the range in `package.json` is at most the host's range, copied as
  written. The lockfile may move within it.
- `@getpaseo/*` (the root's SDK and `claude-launcher`'s client and protocol): at most `$min` itself.
- Raising `requirements.paseo` drops older hosts, so the run never does it. A newer version that
  needs it goes under **Needs your decision**.
- If the command fails, leave all of these as they are and say so in the run report.
- `@types/react` follows the pinned `react` minor (`~19.2.0` while `react` is 19.2.x), not `latest`.

This covers the root and `packages/*` manifests; the ones under `nzyme/` follow nzyme's own notebook.

### oxlint, oxlint-tsgolint, oxfmt, @types/node — at nzyme's versions

The update run never edits `nzyme/`, but the root's copies still reach it:

- `bun run lint:nzyme` runs nzyme's own lint and format scripts in place, with the binaries the root
  hoists. A newer `oxlint` or `oxlint-tsgolint` brings rules that nzyme's code does not pass yet, and
  that is not this repository's code to fix. Keep both at the versions in `nzyme/package.json`.
- Every nzyme package pins `oxfmt` and `@types/node` exactly. A different root version installs a
  second copy, and for `@types/node` that means two sets of global types.

Move each of these only once nzyme has moved and the submodule pin includes the change.

### @types/bun, bun-types, packageManager — together, with the patch

The same arrangement as nzyme's root: one version in `packageManager`, the `@types/bun` override and
devDependency, and `patches/bun-types@<version>.patch`. Follow `nzyme/docs/package_update.md` →
"@types/bun / bun-types / `packageManager` — one version, three places" for the patch procedure.
With the isolated linker, `bun patch` prints the path to edit
(`node_modules/.bun/bun-types@<version>/node_modules/bun-types`). Apply the old patch there with
`patch -p1`, then run `bun patch --commit` on that path.

### nx — through `nx migrate`

Follow `nzyme/docs/package_update.md` → "nx — through `nx migrate`, and keep `nx.json`'s comments".
Run it non-interactively with `CI=true NX_NO_CLOUD=true bun nx migrate <version> </dev/null`, then put
back the `^` that it strips from the range.

### The lockfile — never a bare `bun update`

The root `bun.lock` also resolves every nzyme workspace. A bare `bun update` moves hundreds of
nzyme's transitive dependencies (AWS SDK, Babel, …) and rewrites the root's ranges to the newest
versions, including the host-capped `zod` and `@types/react`. To move one root package within its
range, run `bun update <pkg>`, restore its range in `package.json` with `git checkout`, then
`bun install`: the lockfile keeps the new resolution.

## Known Issues

Version-specific failures from past attempts. Never retry a listed version; delete the entry when a
newer version fixes it. One `###` per package and attempted version.

### oxlint 1.97.0 / oxlint-tsgolint 7.0.2009

- **Status**: `blocked-by-nzyme`
- **Error**: `bun run lint:nzyme` fails on nzyme's code:
  - `unicorn(no-useless-length-check)` in `packages/github-cli/src/utils/selectPrToOpen.ts`;
  - `typescript(no-unsafe-class-instance-assignment)` in two `github-cli` tests that pass an object
    literal for `Octokit`;
  - `typescript(no-meaningless-void-operator)` in `packages/dom-utils/src/animateOnce.ts`.
    This repository's own lint passes.
- **Notes**: nzyme's `main` is on oxlint 1.98.0, oxlint-tsgolint 7.1.2000 and oxfmt 0.83.0 (checked
  2026-12-25); the pin (`755b27a3`) is not yet. Retry once the submodule pin includes that change.
