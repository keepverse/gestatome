# Working in GestaTome

GestaTome is the public storytelling product layer: the player plays inside
a simulated world, the deterministic Keepverse engine holds state, and the
session is bound into a readable tome. This file is the contract every
agent and contributor works under. Read it before changing anything.

## The architecture in one loop

Architecture means the loop the player completes on the default path:

```
player intent -> LLM structured proposal -> engine validates/writes or refuses
-> receipt -> narration per receipt -> HUD/story the player reads -> next turn
```

- **The engine holds truth** — location, time, bag, prices, minutes, HP,
  money, receipts. The engine computes; it never asks the model to sum,
  schedule, or invent state.
- **The LLM proposes and narrates.** It reads projected context, proposes
  actions through declared schema/tools, then narrates what the engine did.
- If a turn breaks, find the broken seam (missing data, no reader, wrong
  context, narration ahead of the receipt). Do not blame the model by
  default, and do not fix one gate and call the loop closed.

## Hard rules (learned the expensive way)

Full rationale in [docs/lessons.md](docs/lessons.md). These are not optional.

1. **Never make the LLM do math or manage state.** No wallet sums, clocks,
   travel minutes, or "Here" invented in prose. The model proposes; the
   engine validates, writes once, and issues the receipt. See ADR-0001.
2. **Regex is only for fixed patterns.** Never parse player text or model
   prose with regex/keywords/heuristics to recover intent or facts.
   Machine-readable input must be produced as structure (schema/tool call)
   by the model and validated by the engine.
3. **A fixture is not an LLM run.** Changing prompts, context, structured
   proposals, refusals, or the generate path requires a real model call on
   the default path, and the actual prompt sent must be compared — the
   prompt in source is not the prompt that was sent. No real run, no claim
   that prompt/context is correct.
4. **One gate passing proves one gate.** A green stub, a recorded refusal,
   or a moving UI element does not prove the loop. Verify the full default
   loop on the build the player receives, with a control case showing valid
   behavior still works.
5. **Narration must match the receipt.** If the engine refused, the story
   must not tell it as done. Refused narration must not sit in later context
   as if it happened. Keep the prompt head stable; append new context at
   the end; carry the previous receipt into the next turn.
6. **One implementation per decision.** One canonical store, one rules
   source, one schema per concept. If Keepverse owns a decision, call it —
   do not copy its logic into this layer "for convenience".
7. **Content is a deliverable, not an artifact.** Canonical content, data,
   schemas, and configs are version-controlled with manifest/license like
   code. Scratch may be deleted; authored/generated content with design
   decisions may not be silently abandoned outside the repo.
8. **Ship clean by construction.** No explicit content ships in this
   repository, ever — not as defaults, fixtures, examples, screenshots, or
   dormant schema slots. Future modding support is generic extension seams
   in the engine; mods are external user content, never bundled here.
9. **Thin hooks in vendored/forked trees.** Logic that belongs to this
   product lives in product-owned files; upstream files get minimal hooks,
   marked and kept small. Never grow handler bodies in a fork, never run a
   formatter sweep over a vendor tree, and merge upstream early while the
   delta is small. Pin every upstream milestone in docs.
10. **No god files.** A file mixing routing, lifecycle, transport, storage,
    and computation must be split before it gains a new responsibility
    (~600 lines in a file or ~150 lines in a function forces review).
    New command types go through a registry/handler, new routes through a
    route module — not another case in a giant switch.
11. **Docs and code tokens are English.** Documentation is written in
    English. Code identifiers (classes, variables, fields, ids, refusals)
    are English tokens; player-facing words come from locale keys, never
    hard-coded strings in logic. GUI text — buttons, toasts, errors,
    `aria-label`, titles — reads from locale files (English source,
    fallback to English when a translation is missing).
12. **Secrets and private data never enter Git.** No keys, tokens, `.env`,
    real saves, session histories, private prompts, or commercial assets.
    A measurement hook is an observation point; "block" means rejecting
    data. Use words with their exact meaning.
13. **Evidence before conclusions.** Before calling something a bug, state
    expected behavior, its source (owner requirement, approved design,
    existing test), and what was observed. One playthrough or one timeout
    is not a product rule. Keep the original question when auditing —
    do not shrink an architecture question to the last gate that hurt.
14. **Commit and push when done.** Every touched repository must end clean
    (`git status` clean for owned files) with pointers/manifests matching.
    If push fails, report the commit and the error; do not report done.

## Working in vertical slices

Build by complete player loop, not by layer. Each slice has one acceptance
sentence — *"With [role/initial state], the player finds [entry point],
does [action], receives [observable result], and verifies by [next
action]"* — plus a control case. Record what was actually run (build,
configuration, real model where relevant) and what remains unchecked.

Before concluding a cause or proposing "do not rewrite", re-read the loop
above and check all six questions:

1. Am I answering the question that was asked?
2. Is the object the player loop, or the last gate that hurt?
3. Does my evidence run the whole loop on the default path?
4. Is this running in code on the received build, or only written in a doc?
5. Am I pushing responsibility onto the model, the player, or test data?
6. Has contrary evidence reopened my conclusion?

## Submodules and vendored trees

External trees enter this repository only through the registry in
[docs/submodules.md](docs/submodules.md) — one row per tree: path, remote,
exact pinned commit (full SHA, never a branch), mode, purpose, status.

- Register before adding; an unregistered submodule must never be
  committed. `node scripts/check-submodules.mjs` (also in CI) fails if
  `.gitmodules`, the registry, and the checkouts disagree, if a pin is
  not an exact SHA, or if a submodule checkout has loose uncommitted
  changes.
- Submodules are for forks we patch or must build from source. Stable
  external dependencies are consumed as pinned packages/services behind
  contracts — vendoring a copy "just in case" is how entropy starts.
- Bumping a pin: commit inside the submodule's own repository first,
  then bump pointer + registry row in one commit here, recording the
  upstream milestone. Before editing any vendored file, check the drift
  between the pin and current upstream; keep fork hooks thin and in
  fork-owned files, and merge upstream early while deltas are small.
- Removal: set the row to `removed` with a reason for one cycle before
  deleting it from the registry.

## Decisions

Architecture and behavior decisions get a short ADR in
`docs/adr/NNNN-slug.md` (Context / Decision / Consequences / References)
in the same commit. Lean docs only: what must be remembered long-term,
why, and where the source lives — never copied code, logs, or session data.
