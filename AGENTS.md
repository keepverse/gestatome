# Working in GestaTome

The public product layer: the player plays inside a simulated world, the
deterministic Keepverse engine holds state, and the session is bound into
a readable tome.

```
intent -> LLM structured proposal -> engine validates/writes or refuses
-> receipt -> narration per receipt -> story/HUD -> next turn
```

Rationale behind every rule: [docs/lessons.md](docs/lessons.md) and
[docs/adr/](docs/adr/). Delivery order: [docs/vertical-slices.md](docs/vertical-slices.md).

## How work starts — explore, reason, plan, then act

No implementation begins from the request wording alone. Every task —
even a small fix — starts with these four steps, in order. The plan may
be a paragraph in chat; it does not need a document. Spending the effort
to think is mandatory; writing a file about it is not.

1. **Explore first.** Read the involved code, docs, tests, history, and
   owning-repo guides before deciding. For workspace/layout/integration
   goals, read the existing workspace's own setup docs (e.g. Keepverse
   `AGENTS.md`, `docs/contributing/dev-setup.md`,
   `docs/contributing/architecture-map.md`) — never infer its model from
   one folder or one file. State what exists, what is missing, and what
   is already being done elsewhere (reuse survey, ADR-0002).
2. **Reason explicitly.** Name the goal in operational terms, the
   constraints, the alternatives considered, and why the chosen shape
   wins. If evidence contradicts the request's implicit assumption (a
   named repo is not the whole system; a remembered layout is wrong),
   correct the assumption before acting — do not build on it.
3. **Plan before acting.** Break the goal into ordered tasks with
   dependencies, entry/exit checks, and the repositories each task
   touches. Large or unclear work is agreed in chat first; work that
   outlives one session keeps one short durable plan in the repo and
   reconciles against it. Ad-hoc edits with no task order are a defect.
4. **Execute in plan order, verify each step.** One logical change per
   commit (no `git add -A` across owners). Report what was run, what was
   not run, and any step where reality broke the plan — then re-plan
   instead of patching forward blindly. Re-exploration is required
   whenever a step contradicts the survey.

## Non-negotiables

1. **Engine holds truth; LLM proposes and narrates.** No model arithmetic
   (money, time, distance, inventory), no model-managed state machine.
   → ADR-0001.
2. **Regex only on fixed, machine-defined patterns.** Never recover
   intent/facts from player or model prose. Sim input is structure
   (schema/tool call), validated by the engine.
3. **Prompt/context/generate-path changes need a real model run** on the
   default path, comparing the prompt actually sent. A fixture proves the
   pipe, never the prompt. No real run → no claim it works.
4. **Verify the whole default loop** on the build the player receives,
   with a control case. One green gate proves one gate.
5. **Narration matches the receipt.** Refusals narrated as done are bugs;
   refused narration must not linger in later context as fact. Keep the
   prompt head stable; append at the end; carry the receipt forward.
6. **One implementation per decision.** One store, one rules source, one
   schema per concept. Call the owner's contract; never copy logic
   "for convenience".
7. **Ship clean by construction.** No explicit content in this repo —
   defaults, fixtures, examples, screenshots, or dormant schema slots.
   Modding = generic engine seams + external user content, never bundled.
   NSFW is judged by content, not labels: rating guidelines,
   classification text, and opt-in toggles are mechanism, not content.
   The test is whether the artifact itself contains or renders explicit
   scenes — if it only describes what is allowed, it is not content.
8. **Knowledge/role/branch separation in LLM context.** Never let one
   role's private context leak into another's prompt; served history,
   receipts, and cache keys must distinguish turn/save/session/request.
9. **Evidence before conclusions.** Bug = expected (source: requirement,
   approved design, existing test) vs observed, traced on the real path.
   Separate reproduced bug / hypothesis / experience note / proposal.
   One run is not a product rule; never write a test that forces your own
   expectation, then cite it as evidence.
10. **Design written ≠ design running.** A doc describing a loop is an
    open hole until the loop is evidenced on the received build.

## Working rules

- **Language & tokens:** all docs — incl. this file — in English; code
  identifiers/ids/refusals are English tokens. Vietnamese concept names
  appear only as player-facing labels via locale keys, never as code
  tokens (no `TuVi`; use `CultivationProgress`), and internal ids are
  contracts rendered through keys, never shown raw.
- **GUI must support i18n — no hard-coded strings:** every player-facing
  string (buttons, labels, empty states, toasts, errors, tooltips,
  `aria-label`, window titles) is a stable locale key; English source in
  `locales/en.json`, other locales are subsets with matching interpolation
  variables, missing keys fall back to English. New GUI never hard-codes
  English or Vietnamese; when touching a file, migrate the strings that
  edit touches. Lore/GM prose and player text keep the session language —
  they are not GUI chrome. Enforced by `scripts/check-locales.mjs` (CI).
- **License:** AGPL-3.0-only. Never relicense a vendored tree (each keeps
  its own license); any third-party import updates `NOTICE.md` in the
  same commit (source, version/commit, license, dated change note).
- **No hard-coded values, no local bias:** a clone anywhere must stand
  alone. Repo-relative paths only — never absolute machine paths,
  home folders, or machine-local shares in code, docs, or config. Pin
  everything exact (full SHA / exact version); no floating tags or
  ranges. Ports, hosts, tool paths, and machine locations are
  configuration or documented env vars, never literals that hold only
  on one machine. Enforced by `scripts/check-portability.mjs` (CI).
- **Secrets/private data never in Git:** no keys, `.env`, tokens, real
  saves, session histories, private prompts, commercial assets. Players
  point to data they own. Public docs skip personal paths/profiles.
- **Words mean what they say:** a measurement hook observes; a "block"
  rejects. Never conflate them.
- **No god files:** split before adding responsibility (~600-line file /
  ~150-line function forces review; 3+ independent responsibilities too).
  New commands → registry/handler; new routes → route module. Composition
  roots wire, never hold business conditions. Refactor verbatim, then
  behavior, in separate waves — tests green each wave.
- **Content is a deliverable:** scratch may die; authored/generated data
  with design decisions is version-controlled (manifest/license), never
  abandoned in caches. Completion = generate → validate → integrate →
  verify on the committed artifact → commit (code+data+manifest+license)
  → reconcile (`git status` clean, pointers matching).
- **Vertical slices, not layers:** one acceptance sentence + control case
  per slice (`with [state], player finds [entry], does [action], receives
  [result], verifies by [next action]`). Settle the user capability before
  splitting work; record what was run and what is unchecked.
- **Scope discipline:** assigned to implement → resolve missing links in
  scope; asked to explain/plan/review → stop at that scope. No silent
  requirement drops, no indefinitely-disabled features to dodge errors,
  no default changes to make a test pass when intent is unclear (record
  the open point instead).
- **Long/multi-wave work:** durable state in project files, not chat
  memory; decompose just-in-time; reconcile each wave against the goal;
  record scope/goal changes, never silent drift.

## Modding-support awareness (ADR-0003) — whole project, incl. Keepverse

- **Every architecture decision answers the modding question:** can a
  mod extend this through a declared seam (new verb/entity/rule/data via
  contract), or only by editing core? "Core edit" needs ADR justification
  and a debt-ledger row ([docs/tech-debt.md](docs/tech-debt.md)).
- **Choose patterns for extensibility:** data-driven registries,
  handler/verb tables, schema'd content packs, versioned contract
  extension points. No hard-coded switch/if chains for completable
  features; new commands join the registry, new content enters as data.
- **Mods are external packages, never bundled code or content:** manifest
  (id, version, contract compatibility, declared capabilities, license).
  Data is **tiered, not banned**: shared canonical state is engine-owned
  (changes only via validate → write → receipt); mod-owned state goes in
  the engine's flexible data layer, namespaced by mod id — never a second
  database (that wrecks save/load/backup/migration); disposable scratch
  stays outside the save and must be regenerable. No ambient capabilities:
  undeclared capability = contract proposal (ADR), not a workaround.
- **Adopt the proven mechanisms** (ADR-0004): stable data identities;
  phased, ordered loading; explicit conflict semantics (namespaced ids,
  declared overrides, errors — never silent last-wins); per-mod fault
  isolation; versioned save compatibility. Two species: **data packs**
  (default, zero code execution) vs **code mods** (opt-in capability,
  engine-side only). Arbitrary code patching of other code is rejected
  as an extension mechanism — unmet needs become contract proposals.
- **Surfaces stay mod-neutral:** mod-added data renders generically via
  the contract + the mod's own locale keys; zero per-mod frontend code.
  Explicit capability belongs entirely to a user-installed mod package —
  never shipped here, never given dedicated slots (rule 7).
- **Violations are debt, registered where they live:** existing trees
  that predate this rule get ledger rows (location, clause, severity,
  migration path). New violations need an ADR; paying debt deletes the row.

## Frontend composition (ADR-0002)

- **Surfaces are independent packages, hosts are thin.** Each surface
  (story/tome, HUD, chat, map, setup) owns its code and exposes one
  entrypoint. It depends only on the engine contract and shared
  primitives — never on another surface's internals or host internals.
- **Contract is the only seam:** surfaces render receipt projections
  and submit proposals; cross-surface traffic goes through the shell as
  typed, versioned events. No surface touches host DOM/storage/state.
- **Stage the machinery:** packages + thin mount (now) → web-component
  lifecycle when a surface needs a second host (stage 2) → runtime
  federation only when a second real host proves it pays (stage 3).
  SOLID here is mechanical: one responsibility per surface, surfaces
  depend on the contract, each consumes only the slice it renders.
- **Reuse survey before building:** before creating any component,
  abstraction, or dependency, record what exists — this repo's surfaces
  and primitives, the engine contract, host capabilities, pinned
  fork/upstream trees. Prefer reuse; put the survey in the PR. A new
  duplicate surface/store/host hack is a review-blocking defect.

## Maintenance discipline (entropy is regression)

- **Determinism is a feature:** all randomness comes from seeded RNGs;
  replaying a session's receipts reproduces its outcomes exactly. No
  `Date.now`/`Math.random` in simulation paths — inject clock and seed.
- **Pin everything:** dependencies, toolchains, CI actions, and upstream
  trees by exact version/commit. Floating ranges (`latest`, `^`) are
  drift debt; a bump is one explicit, tested commit.
- **One slice, one commit story:** complete the slice end-to-end before
  opening the next; never mix a behavior change with a refactor, a pin
  bump with a feature, or a formatting sweep into a logic commit.
- **CI green is the bar for "done":** a check that is allowed to stay red
  trains everyone to ignore checks. Fix or delete it; never loosen a
  check merely to make a change pass.
- **Deprecate, don't abandon:** superseded paths stay readable or get a
  migration note (ADR + version); silent breakage of saved sessions is
  a data-loss bug, not a cleanup.

## Workspace & forks — entropy control

**Before cloning, branching, or editing any sibling, read the coordinator
README at `keepverse/gestatome-workspace`**
(https://github.com/keepverse/gestatome-workspace). It is the operational
standard for layout, clone commands, and the work branch per repo; this
section is the principle behind it.

Follow [ADR-0005](docs/adr/0005-sibling-workspace-not-submodules.md):
`gestatome-workspace` is a thin coordinator repo (docs only, no pin
manifest, no bootstrap framework). Keepverse is a **nested** workspace:
its coordinator `gk-workflow` contains `gk-core`, `gk-web`, `gk-forge`,
`gk-fusion`, `gk-data`, `gk-content`, `gk-assets`, `gk-tests`, and
`gk-vcmi` inside it — beside `gestatome`, `marinara-engine`, and `vcmi`
at the outer level. `gk-core` alone is never shorthand for Keepverse.
**No submodules** in this repo or the coordinator.

- This repo's CI guards its own ADR index, debt ledger, and locales; it
  never claims sibling cleanliness and never copies another repo's gates.
- Change a sibling in its own repo only. Stable deps are consumed as
  pinned contracts, not vendored copies.
- Fork logic lives in fork-owned files; upstream files get thin, marked
  hooks only — never handler bodies. Small hunks, no rewrites/reorders,
  no formatter/`--fix` sweeps over vendor trees; format only touched lines.
- Merge upstream early while deltas are small. Pin every milestone
  (ref + commit in the owning repo); check drift before editing fork
  files. After a merge: conflict-marker scan, full build, upstream
  regression suite, plus one real playthrough.
- Shared logic belongs in the upstream/shared service layer, not the fork
  route module, or paths diverge. Follow upstream moves; fix imports in
  the same commit.
- Passthrough layers only listen; they never transform data. Byte-exact
  upstream signatures (e.g. fetch wrappers) are preserved.

## ADRs & docs

New decision → short ADR in `docs/adr/NNNN-slug.md` (Context/Decision/
Consequences/References) in the same commit; otherwise only fix docs
that are now wrong. Lean: long-term memory only (decision + why +
constraints + where source lives) — no copied code/logs/session data.
`docs/INDEX.md`: one line per doc; superseded docs link forward.
Unfamiliar area: INDEX → ADRs → source.

## Delivery

- Commit + push in **every touched repo** when a task is done; every
  touched repo ends clean and pushed (verified against its own remote).
  This is a workspace-wide rule owned by the coordinator
  (`keepverse/gestatome-workspace` AGENTS.md) — follow it there; this
  repo does not restate it.
- Fresh clone must suffice per repo: clone each sibling by its own
  remote per the coordinator README; no reliance on local caches or
  owner-only sibling checkouts beyond documented access requirements.
- Before first public push of a new surface: docs English, GUI
  EN/VI-switchable, CONTRIBUTING/SECURITY present, secret/commercial scan
  clean, corresponding source available. Owner opens publish rounds;
  agents never publish on their own.
- Background execution on Windows: one reused hidden session, capture
  exit codes, `windowsHide`, no interactive windows unless asked, hidden
  browser for automated tests.
