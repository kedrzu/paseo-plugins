# Dependency Health

Last full review: never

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
