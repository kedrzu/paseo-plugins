# Package Update Notes

Last updated: 2026-12-07

## General Rules

Persistent constraints that hold whatever the version: couplings ("update only together with Y",
"must match the version X bundles"), the reason behind each root `overrides` entry, and the
project's own procedures — how to collapse duplicate dependency trees, which bumps need a rebuild or
a restart. A version pinned outside the package manager and how to bump it goes in `UPDATES.md`,
not here. One `###` per package. Remove an entry only when its constraint is gone.

### react, react-native, zod, @tanstack/react-query, @getpaseo/\*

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

This covers the root and `packages/*` manifests; the ones under `nzyme/` follow nzyme's own notebook.

## Known Issues

Version-specific failures from past attempts. Never retry a listed version; delete the entry when a
newer version fixes it. One `###` per package and attempted version.
