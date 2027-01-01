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
| gk-core | `engines/gk-core` | https://github.com/keepverse/gk-core.git | `575e2badff0b9878ee0d574cfc89fec396f4de99` | submodule | Deterministic engine (Keepverse): game state, GM/FSM, receipts. Owner-driven; consumed through its contract. Migrating upstream right now — bump pins only via this registry. | active |
| marinara-engine | `forks/marinara` | https://github.com/keepverse/marinara-engine.git | `552fc5cdd6556bff8addb4a79dfa208efd710fe6` | submodule | Clean LLM frontend fork (ADR-0064 re-wire on upstream v2.5.4; delta 773 → 14 files). Only thin LLM seams may be added (ADR-0001); no deterministic logic, no FSM, no bundled content packs. | active |
| vcmi | `forks/vcmi` | https://github.com/keepverse/vcmi.git | `4e340fc45811e1b6d4e92d47292c3586c4d64220` | submodule | Optional world-map bridge (Slice 5). Fork logic stays in fork-owned files with thin hooks. | active |

Explicitly **not** in this workspace: SillyTavern and Orca. Marinara
already covers their surfaces (chat, lorebook, agents, personas,
generation, image connections); carrying them would only add fork
merge surface and duplicated content. Re-entry requires a new ADR
proving a capability Marinara genuinely lacks.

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
