# GestaTome

**Where deeds become a tome.**

GestaTome is a storytelling system for playing a story inside a simulated
world — and keeping it. You act in the world, the world answers with
consequences that really happened, and the whole session is written down as a
book you can hand to someone else and say: *this is what I did.*

- **Gesta** — Latin for "deeds done", the things that actually happened
  (as in *Gesta Romanorum*, the medieval collection of deed-stories).
- **Tome** — the book those deeds are bound into.

## How a session works

```
player intent
  -> the LLM reads the current state and proposes a structured action
  -> the deterministic engine validates it, writes the new state, or refuses
  -> the engine issues a receipt for this turn
  -> the LLM narrates what happened, per receipt
  -> you read the narration and check the HUD / story so far
```

The split is the whole design:

- **The engine holds truth.** Location, time, inventory, prices, health,
  money — computed and stored by deterministic code, never by the model.
- **The LLM proposes and narrates.** It reads the projected state, proposes
  structured actions through declared tools/schema, then tells the story of
  what the engine actually did. It never does arithmetic and never manages
  the state machine on its own.
- **Every turn leaves a receipt.** Accepted or refused, each turn produces
  an immutable record. The bound tome is assembled from receipts, so the
  story a reader receives always matches the state that really happened.

## What this repository is

This is the clean, public product layer: session flow, LLM interaction,
narration assembly, and the surfaces the player reads (story, HUD, journal).
Deterministic simulation lives in the Keepverse engine (`gk-core`), which
this repository calls through its contracts; the chat/LLM frontend is a
clean upstream fork that only carries thin LLM seams. Neither side depends
on this repository's internals beyond those contracts.

## Non-goals

- **No shipped explicit content.** This repository ships clean default
  content only. Adult or explicit material is never bundled here — it can
  only ever arrive later as user-installed mods through the generic
  extension seams, which are not part of the default build. Modding
  support is an architecture rule across this project and Keepverse
  ([ADR-0003](docs/adr/0003-modding-support-is-an-architecture-rule.md)):
  extensibility by declared contract seams, mods as external packages,
  legacy violations tracked in the [debt ledger](docs/tech-debt.md).
- **No second source of truth.** No duplicate save/state authority inside
  the frontend layer, and no LLM-invented state.
- **No regex over prose.** Player text and model narration are natural
  language; machine-readable input is produced as structured proposals by
  the model and validated by the engine, never scraped from prose.

## Status

Scaffold. The first vertical slice (one playable loop: create a session,
play turns, get receipts, read the bound story) is tracked in
[docs/vertical-slices.md](docs/vertical-slices.md). Architecture decisions
live in [docs/adr/](docs/adr/), rules for contributors and agents in
[AGENTS.md](AGENTS.md), and hard-won lessons in [docs/lessons.md](docs/lessons.md).

## License

AGPL-3.0-only. See [LICENSE](LICENSE). Third-party components, when added,
are recorded in [NOTICE.md](NOTICE.md) with source, version, and license.
