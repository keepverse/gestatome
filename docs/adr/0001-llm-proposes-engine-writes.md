# ADR-0001: The LLM proposes and narrates; the engine holds state

Status: Accepted, 01-01-2027. Founding decision for this repository.

## Context

The predecessor system placed deterministic simulation inside the
LLM-facing frontend: the model was effectively asked to track balances,
clocks, locations, and inventory, and to drive a state machine through
prose. In real play this failed structurally — narration completed
actions the world never recorded, prices and times drifted from the
model's arithmetic, and refusals were told as successes. Repairing that
seam in place meant rewriting the boundary anyway, while carrying the
coupling cost on every upstream merge. The deterministic core was
therefore rebuilt engine-side (Keepverse), and this repository starts
from that corrected boundary instead of migrating the old one.

## Decision

1. **The deterministic engine is the only writer of game state.** It
   validates proposals, computes all numbers, writes state once, and
   issues an immutable receipt per turn (acceptance or refusal with reason).
2. **The LLM proposes structured actions and narrates per receipt.** It
   reads projected state plus the previous receipt, proposes through
   declared schema/tools, and narrates only what the receipt says happened.
   It never computes currency, time, distance, or inventory on its own.
3. **Sim input is structure, never scraped prose.** Regex/keywords over
   player text or model prose are not an input channel. Fixed-pattern
   parsing is allowed only on machine-emitted artifacts (its own tags,
   schema-validated JSON, logs).
4. **Verification requires the real model.** Prompt, context, proposal, or
   generate-path changes are verified by a real model run on the default
   path, comparing the prompt actually sent — fixtures and fake agents
   prove only the pipe, never model understanding.
5. **The tome is built from receipts.** The readable story is assembled
   from the receipt ledger, so what a reader receives cannot diverge from
   the state that happened.

## Consequences

- The frontend layer stays thin: session flow, context projection,
  proposal plumbing, narration assembly, read surfaces. No second
  canonical store may grow here.
- Upstream churn in the LLM frontend is absorbed by thin hooks only;
  deterministic behavior changes land engine-side behind stable contracts.
- Every generation-path change carries a real-run evidence burden
  (see AGENTS.md). This is slower per change and prevents the far more
  expensive failure of shipping a loop that only worked in fixtures.
- Modding, when it arrives, extends the engine through generic seams
  (verbs/entities/rules as external content). This repository ships no
  explicit default content; mods are user-installed, never bundled.

## References

- [README](../../README.md) — the loop this ADR governs.
- [Lessons](../lessons.md) — failure modes this decision replaces.
- [Vertical slices](../vertical-slices.md) — delivery order under this boundary.
