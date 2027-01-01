# Vertical slices

Delivery order for GestaTome. Each slice is a complete player loop, not a
layer: it has one acceptance sentence, a control case, and evidence on the
default path before the next slice starts. A slice is not done because
code exists — it is done when a player can complete the loop and recheck
the result.

## Slice 0 — Scaffold (this commit)

Empty, clean repository: README, license, agent/contributor rules,
founding ADR, and this roadmap. No product code yet.

*Exit:* a fresh clone explains what GestaTome is, what it refuses to be,
and how work must proceed — without any private predecessor material.

## Slice 1 — The seam

**Acceptance:** *With a fresh session, the player sends one intent; the
model returns a structured proposal; the engine accepts or refuses with a
receipt; the narration matches the receipt; a second turn reads the first
receipt from context.*

*Exit:* one real model run on the default generate path, recorded with the
actual prompt sent, proposal, receipt, narration, and before/after state.
Control case: a nonsense intent is refused readably and changes nothing.
Fixtures may accompany this, never replace the real run.

## Slice 2 — A playable session

**Acceptance:** *The player creates a session, plays several turns
(travel, act, ask), closes and reopens it, and finds identical state and
story with no duplicated receipts or double charges.*

*Exit:* persistence/reopen verified on the received build; idempotency
checked by resending a turn; branch/retry behavior stated explicitly.

## Slice 3 — Read surfaces from receipts

Surfaces are independent packages mounted into a thin host per
[ADR-0002](adr/0002-frontend-composition-contract-first.md) (stage 1:
packages + thin entrypoint; no federation machinery yet). Each surface
starts with a reuse survey of existing surfaces, shared primitives, the
engine contract, and host capabilities.

**Acceptance:** *The player opens the tome and HUD and reads exactly the
state the receipts describe — sheet, bag, journal — with no surface
keeping its own copy of truth.*

*Exit:* surfaces render only projections of engine state; a state change
made outside the UI is visible on reopen without manual refresh hacks.

## Slice 4 — The bound book

**Acceptance:** *The player finishes a session and exports/reads the bound
tome: a coherent book assembled from receipts that another person can
follow start to finish.*

*Exit:* exported tome verified against the receipt ledger by a reader who
did not play the session; refusals appear as refusals, gaps are visible
rather than silently narrated over.

## Slice 5 — World bridge (optional per title)

**Acceptance:** *A world-map action taken outside the chat (or by the
engine) writes back through a receipt and is reflected in narration and
HUD on the next turn.*

*Exit:* writeback proven in both directions with a control case; no
surface owns map state independently of the engine.

## Later — generic modding seams

Extension points for user-installed mods (new verbs/entities/rules as
external content) are designed only after Slice 2 works end-to-end. No
explicit content ships in this repository at any point; see AGENTS.md
rule 8 and ADR-0001.
