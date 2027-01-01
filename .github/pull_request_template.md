## What this changes

<!-- One or two sentences: the result a player/reviewer can now observe. -->

## Slice / acceptance

<!-- Which vertical slice (docs/vertical-slices.md) this serves, and the
acceptance sentence it moves toward. Include the control case. -->

## Verification (what was actually run)

<!-- List exact commands/builds. If this touches prompts, context,
structured proposals, refusals, or the generate path, a real model run on
the default path is mandatory: record build, actual prompt sent, proposal,
receipt, narration, before/after state. Fixtures baseline: -->

- [ ] Tests/build run:
- [ ] Real model run (if prompt/context/generate path changed):
- [ ] Control case checked (valid behavior still works):

## Rules check

- [ ] No LLM arithmetic/state ownership introduced (engine holds truth)
- [ ] No regex over player text or model prose for intent/facts
- [ ] No explicit content in defaults, fixtures, examples, or screenshots
- [ ] No secrets, saves, session data, or private prompts committed
- [ ] New decision? ADR added in `docs/adr/`; new third-party import? `NOTICE.md` updated
- [ ] Docs/code tokens in English; player-facing text via locale keys

## Remaining / not checked

<!-- Anything deliberately out of scope, plus how to recheck it. -->
