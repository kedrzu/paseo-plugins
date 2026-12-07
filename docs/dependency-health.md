# Dependency Health

Last full review: 2026-12-07

Dependencies that were deprecated, renamed or abandoned, found by the registry `deprecated` check or
the monthly full review. The update run never migrates one; it raises each finding until the owner
decides. One `###` per package with the fields below. A decided finding is raised again only when
its situation changes; a `pending` one goes into every run report.

- **Found**: date, and whether by registry deprecation or full review
- **Used in**: workspaces
- **Evidence**: the deprecation message, archived repo or README notice, quoted or linked
- **Successor**: package, or none
- **Recommendation**: what and why
- **Decision**: pending, migrate (tracker issue), keep (reason) or remove

### @typescript/native-preview

- **Found**: 2026-12-07, full review
- **Used in**: the root (`tsgo`, the whole build and typecheck)
- **Evidence**: `microsoft/typescript-go` is archived, and the package has been frozen at
  `7.0.0-dev.20260707.2` since 2026-07-07. Checked on 2026-12-07:
  - `typescript` is now `latest` 7.0.2 and `rc` 7.1.1-rc;
  - typescript-eslint [#12803](https://github.com/typescript-eslint/typescript-eslint/pull/12803) has
    merged;
  - Volar [#6170](https://github.com/vuejs/language-tools/pull/6170) is still open.
- **Successor**: `typescript` 7.1, which ships the native compiler as `tsc` together with an API
- **Recommendation**: keep. nzyme owns this migration (`nzyme/docs/dependency-health.md`), and this
  root follows it.
- **Decision**: keep, the owner's decision recorded in nzyme on 2026-10-26. Revisit once 7.1 is
  stable and Volar ships.
