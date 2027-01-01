# ADR-0005: Sibling repositories in a workspace coordinator — no submodules

Status: Accepted, 01-01-2027. Supersedes the submodule model in the
former `docs/submodules.md` registry.

## Context

GestaTome initially registered `gk-core`, `marinara-engine`, and `vcmi`
as Git submodules of the product repository. That made the product repo
own the pin state and checkout cleanliness of independently evolving
systems, forced a light/full checkout split in CI (the Marinara fork
was private at the time), and diverged from Keepverse's actual model.

Keepverse does not run as one repository. It is a coordinator workspace
(`keepverse/gk-workflow`) **containing** the independent sibling
repositories `gk-core`, `gk-web`, `gk-forge`, `gk-fusion`, `gk-data`,
`gk-content`, `gk-assets`, `gk-tests`, and `gk-vcmi` inside it. Each
sibling owns its history,
workflows, releases, and access rules. Cross-repository gates explicitly
checkout siblings beside one another; a clone that lacks a sibling
refuses by name instead of silently passing a subset. Representing
Keepverse by `gk-core` alone is explicitly wrong: `gk-core` is only the
engine repository inside that workspace.

This is also the established enterprise polyrepo pattern: one workspace
contains several independent repositories. A first implementation added
a coordinator-owned manifest (`workspace.yaml`) plus Node bootstrap/check
scripts to pin every sibling. The owner rejected that layer: it invents
a second composition system beside the real repositories, duplicates
knowledge the siblings already own, and diverges from Keepverse's actual
root model. The coordinator is therefore kept deliberately thin.

## Decision

1. **The workspace coordinator is its own Git repository.** Today it is
   `gestatome-workspace`; it contains only coordination documentation
   (README/AGENTS), `.gitignore`, and `.gitattributes` — the same thin
   shape as the Keepverse root.
2. **Siblings are independent repositories; Keepverse is nested.**
   `gestatome`, `marinara-engine`, and `vcmi` sit beside the coordinator.
   Keepverse itself is nested: `gk-workflow` is a sibling directory, and
   the nine `gk-*` repositories live **inside** it, exactly as in the real
   Keepverse tree. Each keeps its own history, branches, remotes, CI, and
   releases. The coordinator ignores sibling directories and never commits
   their source.
3. **No submodules and no coordinator pin manifest.** Do not add sibling
   systems as submodules of either repository, and do not record every
   sibling's SHA in the coordinator. Each sibling resolves and releases
   itself; reproducibility of a *specific composition* is expressed by
   that slice's own lockfiles/manifests inside the owning repositories,
   never by a workspace-wide pin table.
4. **No coordinator bootstrap/check framework.** Setup is ordinary `git
   clone` of each sibling (listed in the coordinator README; Keepverse
   siblings clone into `gk-workflow/`). Private siblings require their
   normal credentials and fail by name; there is no light/full CI split
   to maintain.
5. **Integration is explicit.** A cross-repository gate is justified only
   by a real integrated slice. It checks out the required siblings beside
   one another and runs the owning repositories' commands; it does not
   copy another repository's workflow or gate list into GestaTome.
6. **The product repository checks its own contract.** GestaTome CI guards
   its docs/ADR index, debt ledger, and locales. It does not claim sibling
   checkout cleanliness from a public runner that cannot access private
   siblings.

## Consequences

- Keepverse and Marinara changes are made and released in their owning
  repositories; the coordinator records only where they live, not their pins.
- Fresh workspace reconstruction is plain sibling clones instead of
  nested submodule rituals or a bespoke bootstrap framework.
- Public CI stays honest and small: each repository proves its own
  contract; no repository claims another's checkout is clean.
- Any future proposal to use submodules must explain why the proven
  sibling workspace model is insufficient for that specific case.

## References

- Keepverse root `AGENTS.md` and `gk-core/AGENTS.md` (sibling repositories,
  root coordinator, refusal by name when siblings are absent).
- GitHub Well-Architected polyrepo guidance.
- `git-nest` multi-repository workspace model (manifest without submodules).
- [ADR-0002](0002-frontend-composition-contract-first.md) — host/surface
  composition remains inside the product layer.
