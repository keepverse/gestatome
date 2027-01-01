# ADR-0004: Modding architecture audit — what the strongest mod ecosystems teach

Status: Accepted, 01-01-2027. Companion to ADR-0003.

## Context

ADR-0003 stated the modding rule before any implementation exists.
This ADR audits that rule (and the current architecture it governs)
against the strongest production mod ecosystems, so the rule is
grounded in mechanisms that have survived millions of users rather
than invented in the abstract.

## What the proven systems do

- **RimWorld — data is code, patches are ordered.** Content is XML
  *defs* loaded in a fixed sequence (all XML, then XPath patches, then
  C#), with a hard load order (Core → expansions → mods). Mods are
  folders of defs + patches + optional assemblies; XPath patches are
  the compatibility mechanism. Save compatibility is explicit: changing
  def structure breaks saves, and the ecosystem treats that as contract.
- **Factorio — staged loading, isolated runtime.** Three stages with
  different visibility (settings → data prototypes → control runtime).
  Each mod's control script runs in its *own Lua state* — mods cannot
  see or corrupt each other's globals. Settings have scopes
  (startup / runtime-global / runtime-per-user). Save compatibility is
  a first-class, documented concern (mod change = save warning/migration).
- **Minecraft/Fabric — entrypoints + declared dependencies.** Every mod
  ships metadata (`fabric.mod.json`): id, version, `environment`
  (client/server/both), `depends`, and named *entrypoints* the loader
  invokes in a defined phase. Mods register into typed registries and
  hook events; no mod edits another mod's code.
- **Skyrim/Bethesda — plugins with masters.** `.esm` masters load first;
  `.esp` plugins declare master dependencies and a strict load order.
  Later plugins override earlier records by the same identity — the
  override is the feature, made predictable by explicit ordering and
  tooling (loot sorting, xEdit conflict views).
- **Paradox/Clausewitz — everything is text.** Nearly the whole game is
  script/data files; a mod folder overlays vanilla by path, with
  `replace_path` in the descriptor for wholesale folder takeover.
  Descriptor declares dependencies and supported version. This is why
  total conversions are possible at all.
- **Stardew/SMAPI — manifest + two mod species.** Every mod has
  `manifest.json` declaring either a code entry (`EntryDll`) or
  `ContentPackFor` (data-only farmers). Dependencies are declared and
  validated with friendly errors; content packs need zero code.

**Cross-cutting pattern:** (1) content is data with stable identities;
(2) loading is phased and ordered; (3) conflicts resolve by explicit
order, never by accident; (4) mods are isolated from each other;
(5) save compatibility is a versioned contract, not a hope.

## Audit against this architecture

| Proven mechanism | GestaTome/Keepverse today | Gap |
|---|---|---|
| Data-first content with stable ids (RimWorld defs, Clausewitz scripts) | Rules: data packs + schemas as deliverables (AGENTS.md). No content exists yet. | **Sound direction, unproven.** First content must enter as data with ids, never as engine code. |
| Phased, ordered loading (Factorio stages, RimWorld sequence) | ADR-0003 §2 names registries but no phase model. | **Missing.** No defined phases (settings → data → runtime) or order semantics. Register TD-0006. |
| Explicit conflict/override semantics (Bethesda load order, RimWorld XPath) | Not addressed anywhere. | **Missing.** Two mods defining the same verb/entity/id need a rule before it happens. Register TD-0007. |
| Mod isolation (Factorio per-mod Lua state, Fabric registries) | ADR-0003 tiers data by namespace; isolation beyond namespacing unstated. | **Partial.** Namespacing exists on paper; no isolation contract for mod faults (one bad mod must not corrupt the session). Register TD-0008. |
| Save compatibility as contract (Factorio, RimWorld) | Maintenance rule says deprecate-don't-abandon; flexible tier (ADR-0003 §3) is namespaced but has no versioning/migration contract yet. | **Partial.** TD-0004 already tracks the flexible-data contract; add migration-duty explicitly when landing it. |
| Manifest + declared deps (SMAPI, Fabric, Paradox descriptor) | ADR-0003 §3/§4 defines manifest fields. | **Sound on paper.** Schema lands with TD-0004. |
| Environment/side scoping (Fabric client/server, Factorio setting scopes) | Not addressed: which surfaces/verbs are engine-side vs presentation-side is implied by ADR-0002 but not a mod-facing rule. | **Missing.** A mod must declare its side/environment in the manifest. Fold into TD-0004 schema work. |
| Code mods as a governed, optional tier (SMAPI EntryDll vs content packs; Harmony patching) | ADR-0003 allows engine-side extensions but does not tier them. | **Missing tiering.** Adopt SMAPI's split: data-only packs (default, unprivileged) vs code mods (explicit capability, opt-in). Register TD-0009. |

Deliberately **not** adopted: RimWorld/Fabric-style arbitrary code
patching as the primary extension mechanism. Patching other code is
the mechanism that made the predecessor frontend unmaintainable
(ADR-0001 context); our extension surface is the contract + registries.
Mods that need behavior the contract cannot express file a contract
proposal (ADR-0003 §4) — that friction is intentional.

## Decision

1. Adopt the five cross-cutting mechanisms as requirements on the
   modding design: **stable data identities, phased/ordered loading,
   explicit conflict semantics, per-mod isolation, versioned save
   compatibility** — implemented via the TD-0004 contract work, not as
   new bureaucracy now.
2. Adopt SMAPI's two-species split: **data packs** (default; content +
   locale + flexible data only; no code execution) and **code mods**
   (opt-in capability in the manifest, engine-side).
3. Register the audit gaps in [docs/tech-debt.md](../tech-debt.md)
   (TD-0006…TD-0009) with migration paths; they close when the Slice-2
   contract lands, not before.

## Consequences

- Modding stops being a slogan: each proven mechanism has an owner row
  and a landing slice.
- The first mod ecosystem decision (phases + conflict rule) is forced
  to be explicit before the second mod ever exists — conflicts cannot
  be designed retroactively.
- The predecessor's extension-by-patching is formally rejected as a
  pattern, closing the loop with ADR-0001.

## References

- [ADR-0003](0003-modding-support-is-an-architecture-rule.md) — the rule this audit grounds.
- [Technical debt ledger](../tech-debt.md) — TD-0004, TD-0006…TD-0009.
- RimWorld wiki (modding tutorials, application startup); Factorio wiki
  (stages, mod settings); Fabric docs (loader, entrypoints); UESP/CK
  plugin guides; Paradox modding wikis (descriptor, replace_path);
  Stardew Valley wiki (SMAPI manifest, content packs).
