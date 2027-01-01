# ADR-0003: Modding support is an architecture rule, not a feature

Status: Accepted, 01-01-2027. Applies to GestaTome **and** Keepverse.

## Context

Extensibility was historically an afterthought: systems were built
closed, then retrofitted with mod hooks where the pain showed — leaving
surfaces that could not be extended without core surgery, and old trees
that quietly violated the boundary nobody had written down. With
ADR-0002's contract-first composition, this repository can *host* mods
safely (surfaces render projections; the engine contract is the only
seam). But hosting is not support: support is a property of how the
engine, contracts, schemas, and surfaces are designed in the first
place. This ADR makes that property a rule with an audit trail, across
both repositories, so new architecture work cannot silently foreclose
modding — and existing violations are recorded instead of rediscovered.

## Decision — the modding-support awareness rule

1. **Every new architecture decision (ADR) must answer the modding
   question explicitly:** can a mod extend this area through a declared
   seam (new verb/entity/rule/data via the contract), or does extending
   it require editing core code? If the answer is "core edit", the ADR
   must justify why, and the gap is registered as technical debt (below).
2. **Design patterns are chosen for extensibility.** Prefer data-driven
   registries, handler/verb tables, content packs behind schemas, and
   contract-versioned extension points over hard-coded switch/if chains
   and per-feature special cases in core. New command types go through a
   registry; new content enters as data, not code.
3. **Mods are external content, never bundled code.** A mod is a package
   of data (and, engine-side, declared extensions) loaded through the
   contract with a manifest: id, version, engine-contract compatibility,
   declared capabilities, license. Mods cannot write state directly,
   cannot bypass proposal validation, and cannot introduce a second
   canonical store. What a mod may *propose* still flows through the
   same validate → write → receipt loop as first-party content.
4. **Capability gating is explicit.** Engine-facing mod capabilities
   (new verbs, new entities, economy hooks, world hooks) are declared in
   the contract and granted per mod manifest — never ambient. A mod
   that needs a capability the contract does not declare is a contract
   proposal (ADR), not a hack around it.
5. **Surfaces stay mod-neutral.** Frontend surfaces render whatever the
   contract projects; mod-added verbs/entities/data render through
   generic presentation (locale keys supplied by the mod package) with
   no per-mod code in the frontend tree. Explicit/adult capability, if a
   user ever installs such a mod, is entirely the mod's package and the
   user's choice — this repository ships no such content and no
   dedicated slots for it (see ADR-0001, AGENTS.md rule 7).
6. **Violations are debt, recorded where they live.** Existing trees
   that predate this rule and violate it are not silently grandfathered:
   each is registered in the technical-debt ledger
   ([docs/tech-debt.md](../tech-debt.md)) with location, violated clause,
   severity, and migration path. New work may not *add* to the ledger
   without an ADR justifying it; paying down debt removes the row.

## Consequences

- Frontend composition (ADR-0002) becomes genuinely mod-ready: a new
  surface or mod package is a new package behind the same contract,
  with no core edits — but only because decisions 1–2 keep the contract
  extensible by design rather than by accident.
- "Can mods extend this?" becomes a standard review question alongside
  the loop checks in AGENTS.md, in both repositories.
- The debt ledger gives the audit a memory: known violations are
  visible, owned, and scheduled — instead of folklore rediscovered at
  every migration.
- Mod packaging discipline (manifest, declared capabilities, contract
  version) is defined now, before any mod exists, so the first real mod
  arrives into a governed seam rather than inventing one.

## References

- [ADR-0001](0001-llm-proposes-engine-writes.md) — mods propose through the same validation loop; no direct state writes.
- [ADR-0002](0002-frontend-composition-contract-first.md) — contract-first surfaces are the host side of modding.
- [Technical debt ledger](../tech-debt.md) — registered violations and migration paths.
- [Lessons](../lessons.md) — content-as-deliverable and god-file failures this rule prevents recurring.
