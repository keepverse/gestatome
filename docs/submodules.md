# Submodule registry

GestaTome will consume a small number of external trees (forks we patch,
engines we build against). Without governance they multiply silently and
the tree rots. This registry is the single list of what is allowed in,
at which exact commit, and why. It is machine-checked by
`scripts/check-submodules.mjs` (run in CI): every row here, every entry
in `.gitmodules`, and every actual checkout must agree, and active pins
must be full commit SHAs with clean working trees.

## Policy

- **Register before adding.** A submodule that is not in this table does
  not get committed. Add the row in the same commit as `.gitmodules`.
- **Pin exact commits, never branches.** The Pinned commit column holds a
  full 40-char SHA. Bumping a pin = update the submodule, commit the new
  pointer *and* this row together, with the upstream milestone recorded.
- **Submodules are for trees we patch or must build from source** (our
  forks). Stable external dependencies are consumed as pinned
  packages/services behind a contract instead of vendoring a copy —
  vendoring is how entropy starts.
- **No loose changes inside a submodule.** Uncommitted edits inside a
  checkout fail the check. Commit inside the submodule's own repository
  first, then bump the pin here.
- **Fork discipline inside vendored trees:** product logic lives in
  fork-owned files with thin hooks in upstream files; merge upstream
  early while deltas are small; pin every absorbed milestone; never run
  formatter sweeps over a vendor tree. (Distilled predecessor lessons —
  see [lessons.md](lessons.md).)
- **Removal is a row change, not a quiet delete:** set Status to
  `removed`, keep the row for one release cycle documenting why, then
  delete the row.

## Registry

| Name | Path | Remote | Pinned commit | Mode | Purpose | Status |
|---|---|---|---|---|---|---|
| gk-core | `engines/gk-core` | https://github.com/keepverse/gk-core.git | — | external service / pinned package | Deterministic engine (Keepverse): game state, GM/FSM, receipts. Consumed through its contract; becomes a submodule only if a slice proves source build is required. | planned |
| marinara-engine | `forks/marinara` | https://github.com/keepverse/marinara-engine.git | — | submodule | Clean LLM frontend fork. Only thin LLM seams may be added (ADR-0001); no deterministic logic, no FSM, no bundled content packs. | planned |
| vcmi | `forks/vcmi` | https://github.com/keepverse/vcmi.git | — | submodule | Optional world-map bridge (Slice 5). Fork logic stays in `client/StoryTeller*`-style owned files with thin hooks. | planned |

## Commands

```bash
# Initialize everything (after a fresh clone)
git submodule update --init --recursive

# Verify registry, pins, and checkout cleanliness (also runs in CI)
node scripts/check-submodules.mjs

# Bump a pin: update inside the submodule first, then here, one commit
git -C forks/marinara fetch origin
git -C forks/marinara checkout <full-sha>
git add forks/marinara docs/submodules.md
git commit -m "Bump <name> pin to <short-sha> (<upstream milestone>)"
```
