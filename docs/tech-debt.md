# Technical debt ledger

Registered violations of project rules — including the modding-support
rule ([ADR-0003](adr/0003-modding-support-is-an-architecture-rule.md)) —
with location, violated clause, severity, and migration path. Debt is
recorded here instead of living in folklore. Paying down debt removes
the row (in the same commit that does the work); adding a row without
an ADR justification is a review-blocking defect.

Severity: **high** = blocks a slice, correctness, or publishability;
**medium** = will compound if untouched; **low** = cleanup when nearby.

| ID | Location | Violated rule | Severity | Migration path |
|---|---|---|---|---|
| TD-0001 | Predecessor tree (Dynamic Story Studio, frozen blueprint) — fork game services and generation path | ADR-0003 §1–2: sim logic closed inside the LLM frontend; extension required core surgery; LLM made to do arithmetic/state | high | Do not migrate. Rebuild clean under ADR-0001/0002/0003 (this repository + Keepverse); predecessor stays provenance only. |
| TD-0002 | Predecessor tree — TS Data Engine authority, TS cultivation core, PF2e default content | ADR-0001: second canonical store / second rules source beside the engine | high | Already superseded engine-side (Keepverse owns state + C# cultivation, parity-evidenced). In this repository: consume contracts only; never reintroduce a local store. |
| TD-0003 | Predecessor tree — explicit content woven into defaults, widgets, setup seeding, fixtures | ADR-0003 §5 + AGENTS.md rule 7: explicit material must never ship in the public tree or occupy schema slots | high | Content lives outside this repository permanently. Public defaults stay clean; any future mod is external user content behind the contract. |
| TD-0004 | This repository — no mod manifest/schema yet (no mods exist), and no flexible-data contract for mods | ADR-0003 §3–4: mod package format (manifest, contract version, declared capabilities, namespaced flexible-data tier with versioning/limits) is defined as a rule before the first mod, but not yet implemented as schema | medium | Land the manifest schema + capability registry + flexible-data contract (namespacing, versioning, size/retention limits) with Slice 2 (session), before any mod-loading code. Blocked-on is fine; silent absence is not. |
| TD-0005 | This repository — stage-1 surface boundaries are convention-only (no import-boundary check in CI yet) | ADR-0002 §5: boundaries should be mechanical where cheap | low | Add an import-boundary lint when the first real surface package lands (Slice 3); until then review enforces it. |

| TD-0006 | This repository + Keepverse — no loading phase model for content/mods | ADR-0004: proven systems load in phases with defined visibility (Factorio settings→data→control; RimWorld XML→XPath→C#). ADR-0003 §2 names registries but no phases or order semantics | medium | Define phases and ordering in the Slice-2 contract ADR: what is visible when (settings, data registration, runtime), and the total order mods are applied in. |
| TD-0007 | This repository + Keepverse — no conflict/override semantics for mods | ADR-0004: Bethesda/RimWorld resolve duplicate definitions by explicit load order/override; ours is undefined — two mods defining the same verb/entity/id would collide silently | high | Decide before the second mod can exist: identity ownership (mod-namespaced ids by default), override permission via declared dependency, and an error (never silent last-wins) on undeclared collisions. Land with TD-0006. |
| TD-0008 | This repository + Keepverse — mod isolation contract unstated | ADR-0004: Factorio isolates each mod's runtime state; ours namespaces data (ADR-0003 §3) but a faulty mod's blast radius is undefined | medium | Specify isolation in the contract ADR: per-mod fault containment (a crashing/erroring mod degrades to refused proposals for its verbs, never corrupts shared state or other mods' data), plus declared resource limits where applicable. |
| TD-0009 | This repository + Keepverse — mod species not tiered | ADR-0004: SMAPI splits data-only content packs from code mods; ours has one undifferentiated "mod" concept (ADR-0003 §3) | medium | Adopt the two-species split in the manifest schema (TD-0004): data packs (default, zero code execution) vs code mods (explicit opt-in capability, engine-side only). |

| TD-0010 | This repository — guard scripts legally named for removed concepts (`check-submodules.mjs` now guards ADR index/debt ledger/no-submodule reintroduction) | AGENTS.md anti-entropy: a misleading living name sends readers hunting for a submodule system that no longer exists | low | Rename to `check-governance.mjs` in a dedicated rename commit (update CI + coordinator README reference in the same change). |
| TD-0011 | Coordinator + this repository — `ubuntu-latest` runner label in gestatome CI is a floating label with no SHA-pin mechanism | AGENTS.md portability rule (pin everything exact): runner labels are the one unpinnable surface; currently accepted, documented here so it is a decision, not an oversight | low | Revisit when GitHub offers pinned runner images by digest; until then keep the label and this row. |

## Recording new debt

One row per violation: stable ID (`TD-NNNN`), precise location,
violated rule/ADR clause, severity, and the migration path (what
"fixed" looks like, not just "refactor someday"). Link the ADR that
justifies carrying it. If a violation is discovered during a slice,
register it in the same commit — debt found late is usually debt that
was visible early and not written down.
