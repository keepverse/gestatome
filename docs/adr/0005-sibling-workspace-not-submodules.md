# ADR-0005: Sibling repositories in a workspace coordinator — no submodules

Status: Accepted, 01-01-2027. Supersedes the submodule model in the
former `docs/submodules.md` registry.

## Context

GestaTome initially registered `gk-core`, `marinara-engine`, and `vcmi`
as Git submodules of the product repository. That made the product repo
own the pin state and checkout cleanliness of independently evolving
systems, forced a light/full checkout split in CI (the Marinara fork is
private), and diverged from Keepverse's actual model.

Keepverse does not run as one repository. It is a coordinator workspace
(`keepverse/gk-workflow`) beside independent sibling repositories:
`gk-core`, `gk-web`, `gk-forge`, `gk-fusion`, `gk-data`, `gk-content`,
`gk-assets`, `gk-tests`, and `gk-vcmi`. Each sibling owns its history,
workflows, releases, and access rules. Cross-repository gates explicitly
checkout siblings beside one another; a clone that lacks a sibling
refuses by name instead of silently passing a subset. Representing
Keepverse by `gk-core` alone is explicitly wrong: `gk-core` is only the
engine repository inside that workspace.

This is also the established enterprise polyrepo pattern: one workspace
contains several independent repositories, while an integration manifest
records the reproducible composition. Ready-made tools such as
`git-nest` formalize that model without submodules. GestaTome needs the
same ownership boundary, but can keep the manifest and bootstrap logic
small and explicit.

## Decision

1. **The workspace coordinator is its own Git repository.** Today it is
   `gestatome-workspace`; it contains only the manifest, bootstrap/check
   scripts, and coordination documentation.
2. **Siblings are independent repositories placed beside the coordinator.**
   `gestatome`, `gk-core`, `marinara-engine`, and `vcmi` each keep their
   own history, branches, remotes, CI, and releases. The coordinator
   ignores sibling directories and never commits their source.
3. **No submodules.** Do not add sibling systems as submodules of either
   the coordinator or the product repository. A reproducible workspace is
   expressed in `gestatome-workspace/workspace.yaml`, with each sibling's
   remote, relative path, role, visibility, and exact commit SHA.
4. **Bootstrap is manifest-driven.** `scripts/bootstrap-workspace.mjs`
   clones or checks out siblings at manifested revisions. It refuses to
   move a dirty sibling checkout. Private siblings require credentials;
   public CI validates the manifest without cloning them.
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
  repositories; the coordinator only records a reproducible composition.
- Fresh workspace reconstruction is one manifest-driven bootstrap instead
  of nested submodule rituals.
- Public CI remains honest: it proves the manifest is well-formed, not
  that private sibling trees are clean.
- Any future proposal to use submodules must explain why the proven
  sibling workspace model is insufficient for that specific case.

## References

- Keepverse root `AGENTS.md` and `gk-core/AGENTS.md` (sibling repositories,
  root coordinator, refusal by name when siblings are absent).
- GitHub Well-Architected polyrepo guidance.
- `git-nest` multi-repository workspace model (manifest without submodules).
- [ADR-0002](0002-frontend-composition-contract-first.md) — host/surface
  composition remains inside the product layer.
