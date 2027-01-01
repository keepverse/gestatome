# Lessons carried over

Hard-won failure modes from the predecessor project, distilled into rules
so they are not paid for twice. Each item: what failed, why, and the rule
that replaces it. (No session data, prompts, or private material is copied
here — only the transferable lessons.)

## 1. The LLM must not do arithmetic or hold state

**Failed:** the frontend asked the model to track balances, clocks, travel
time, and locations, and to emit state changes as prose/tags that the
frontend then applied. Narration routinely completed actions the world
never recorded; refusals were narrated as successes.

**Rule:** the deterministic engine holds all state and computes all numbers.
The model receives projected state + the previous receipt, proposes
structured actions, and narrates per receipt. Refusals come back as
receipts (`ENGINE REFUSED` style) and are narrated as refusals. → ADR-0001.

## 2. Regex over natural language is invalid

**Failed:** intent and facts were recovered from player text and model
prose with regex/keywords. It broke on every new phrasing and silently
misread the model.

**Rule:** regex is allowed only on fixed, machine-defined patterns (tags
the engine itself emitted, JSON under schema, logs). Sim input is produced
as structure by the model and validated by the engine. Prose is read like
a player reads it — never graded or parsed as intent.

## 3. A fixture passing is not evidence the prompt works

**Failed:** long stretches of "prompt fixes" were verified with fake
agents and hand-injected structured answers. The real model then failed
on the default path anyway.

**Rule:** any change to prompt, context, proposal schema, refusal handling,
or the generate path requires a real model run on the default path. Compare
the prompt actually sent, not the prompt in source. Grade the outcome:
proposal or readable refusal, engine write/refusal with receipt, narration
matching state, HUD agreeing — plus a control case.

## 4. Green gates do not close the loop

**Failed:** audits kept concluding "architecture is correct" because
individual gates (a recorded refusal tag, a UI marker moving, a stub
returning ok) passed, while real playthroughs still produced narration
with no world change.

**Rule:** the unit of correctness is the full default loop the player
completes. Local rules locate a break; they never refute a player-visible
failure. Keep the original question in audits; do not narrow it to the
last symptom.

## 5. Fork logic in hot upstream files compounds merge debt

**Failed:** product logic was written inside upstream handler bodies that
upstream later hollowed out, producing conflict-heavy merges and a fork
that could barely absorb updates.

**Rule:** product code lives in product-owned files/modules; upstream
files receive only thin, marked hooks. Prefer new files over editing hot
files. Pin upstream milestones, check fork drift before editing vendored
trees, merge upstream early, and never run a repo-wide formatter sweep.

## 6. One decision, one implementation

**Failed:** the same lifecycle/authority/validation rules were copied into
several hosts, so fixes landed in one place and drifted in the others.

**Rule:** the owner of a decision exposes it through its contract
(engine API, schema, service). Consumers call it; they do not reimplement
it. Schema/enum/validator for one concept has one source of truth.

## 7. God files hide the seam

**Failed:** route + lifecycle + transport + storage + rules grew in single
files/closures until no change could be tested without the whole system.

**Rule:** split by responsibility before adding a new one. Composition
roots may wire long, but business conditions live in named modules that
can be tested independently. Refactor verbatim first, behavior second,
tests green at each step.

## 8. Content is a deliverable

**Failed:** canonical content and generated data with authored decisions
lived in caches and temp folders outside version control, then were
lost or had to be rebuilt.

**Rule:** distinguish scratch (deletable), reproducible build artifacts
(outside Git only with a pinned source + rebuild command), and canonical
content (version-controlled with manifest/license, reviewed like code).
"Generated" does not mean disposable when it contains design decisions.

## 9. Public means clean by construction

**Failed:** explicit content was woven into defaults, widgets, setup
seeding, schemas, and fixtures, making the tree unpublishable and the
coupling invisible until extraction was attempted.

**Rule:** this repository ships clean default content only. No explicit
material in defaults, examples, fixtures, screenshots, or dormant schema
slots. Extensibility is generic seams for user-installed mods, owned by
the engine side — never bundled content here.

## 10. Design written is not design running

**Failed:** approved documents described refusal loops and receipt flow
that had no code path on the default build; the documents were then cited
as proof the system worked.

**Rule:** a design section marked "not yet installed" is an open hole.
Status claims require evidence on the build users receive: real action →
processing → observable consequence → recheck, with limits recorded.

## 11. Words must mean what they say

**Failed:** "block" was used for both observation points and rejection,
sending later readers to fix measuring code as if it were filtering code.

**Rule:** a measurement hook observes; a block rejects. Name things after
what they do in the running system, in English tokens, with player-facing
labels coming from locale keys.
