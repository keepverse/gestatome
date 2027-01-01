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

## 12. Fork plumbing that transforms data breaks silently

**Failed:** a passthrough/tracing wrapper in a fork subtly changed a
request signature and stream behavior; text-level merges all looked
clean, and only upstream's own test suite caught the semantic break.

**Rule:** passthrough layers only listen — never transform forwarded
data. Preserve upstream signatures byte-exactly (including odd arities).
After every upstream merge, run upstream's full test suite and one real
loop, not just builds: typecheck-green merges have shipped duplicate
routes and deadlocks that only a live server exposes.

## 13. Rights are three separate questions in a game

**Failed:** GM/LLM creation of people, objects, and plot points was
judged as one blob — either "the LLM invented a person, bug" or "the LLM
may do anything". Both readings produced false bug reports and false
passes.

**Rule:** check creation rights, knowledge rights, player decision
rights, and state-write conditions separately, per mode/package/session
rules. Seeing an extra person in an opening scene proves nothing; a
wrong inventory is proven by cross-checking narration, item commands,
and quantities before/after.

## 14. A fresh clone must be sufficient

**Failed:** deliverables lived in owner-local caches, sibling repos, and
unpushed submodule commits; a clean clone could not reproduce the system.

**Rule:** after finishing, another developer clones the workspace by the
coordinator README's commands (ADR-0005: sibling repos, no submodules),
builds, and plays — or follows a pinned URL/commit/digest/license fetch
command in-repo. (The workspace-wide commit+push discipline itself lives
in the coordinator AGENTS.md; this lesson records only the failure mode.)

## 15. Merge early or pay compound interest

**Failed:** upstream absorbed months of drift before a merge was
attempted; the fork's hot-file edits collided with upstream's refactor
at maximal scale.

**Rule:** small owned surface, thin hooks, frequent merges. A standing
"new upstream exists" reminder that stays red is accumulating debt —
clear it immediately in the merge commit that updates the pin.

## 16. Changing an LLM call path is a context change, not a code change

**Failed:** history mixing across knowledge/role/branch, prompt heads
churning, and pending jobs resubmitted against rewritten state produced
wrong-context turns that looked like model failures.

**Rule:** when changing the call path, split history by knowledge/role/
branch; test two jobs sharing a room key at send time and at receipt
rebuild; keep the head stable and append; distinguish save key, session,
request id, and KV cache; never resend over pending work; compare old
vs new path on separate test data before changing any default.

## 17. Words must mean what they say

**Failed:** "block" was used for both observation points and rejection,
sending later readers to fix measuring code as if it were filtering code.

**Rule:** a measurement hook observes; a block rejects. Name things after
what they do in the running system, in English tokens, with player-facing
labels coming from locale keys.
