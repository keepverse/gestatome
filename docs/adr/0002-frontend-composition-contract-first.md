# ADR-0002: Frontend composition — contract-first surfaces, staged federation

Status: Accepted, 01-01-2027. Owner decision the same day.

## Context

The predecessor frontend failed structurally: product logic grew inside
a forked host's handler bodies and generation path, so the host could
barely absorb upstream updates and every surface change propagated
through the whole tree. ADR-0001 already fixed the ownership boundary
(engine holds state; this repository is the thin product layer). The
open question is how the layers *within* the frontend compose: one
host application (e.g. the Marinara shell) with everything built in, or
many independently-owned surfaces mounted into a host ("super app")?

Production precedent exists for both ends: module-federation super-apps
(Callstack's Re.Pack showcase, Ionic Federated Capacitor, Swiggy's
incremental migration) prove runtime composition at scale, and embedded
web UI inside native game engines (CEF/WebView2 overlays in shipped
games) proves host-agnostic surfaces. But federation machinery —
shared-scope management, remote versioning, load fallbacks — is a real
operating cost for a single maintainer, and it buys nothing until there
is a second host or independently deployed remotes.

## Decision

1. **Surfaces are independently owned packages.** Each player-facing
   surface (story/tome reader, HUD, chat panel, map panel, setup) is a
   separate package with one public entrypoint. A surface may depend on
   the engine contract and shared presentation primitives only — never
   on another surface's internals, and never on host internals.
2. **The engine contract is the only seam.** Surfaces talk to the engine
   exclusively through commands and receipts (ADR-0001): they render
   projections of receipts and submit proposals. No surface reads or
   writes host DOM, host storage, or another surface's state directly.
   Cross-surface communication goes through the shell as typed events,
   versioned with the contract.
3. **Hosts are thin.** A host (Marinara fork shell, this repository's own
   shell, or a game engine embedding a webview such as VCMI) mounts
   surfaces and forwards contract calls. Hosts get minimal, marked
   hooks in product-owned files — the same discipline ADR-0064 imposed
   on the Marinara fork. No business logic, no state authority in hosts.
4. **Composition matures in three stages; do not skip ahead.**
   - **Stage 1 (now):** surfaces as packages in this repository, mounted
     by one shell via a thin entrypoint. Independence is by code
     boundary and contract, verified by review and CI checks.
   - **Stage 2:** surfaces mount as web components / custom elements
     with a standard lifecycle (`mount`/`unmount`, props = contract),
     when the same surface must run in more than one host.
   - **Stage 3:** true runtime federation (module federation or
     equivalent remote loading), only when a second real host or
     independently deployed remotes prove the operating cost is paid
     back. VCMI-class embedding is an explicit slice with its own
     webview integration, not an assumption.
5. **SOLID is enforced at boundaries, not preached.** Single
   responsibility per surface; dependency inversion through the engine
   contract (surfaces depend on the contract, hosts implement wiring);
   interface segregation (each surface consumes only the contract slice
   it renders). The heavy infrastructure is justified precisely because
   it makes these boundaries mechanical instead of voluntary.
6. **Build-vs-reuse survey before any new surface or module.** No agent
   builds a new component, abstraction, or dependency before recording
   what already exists that could serve: this repository's surfaces and
   shared primitives, the engine contract, the host's existing
   capabilities, and pinned upstream/fork trees. The survey result goes
   in the MR/PR description; "reuse X" is a valid and preferred outcome.

## Consequences

- Marinara stays nearly untouched: one thin mount hook per surface, so
  upstream merges stay cheap and the fork delta keeps collapsing toward
  the SillyTavern shape (small owned surface, thin hooks).
- The same HUD/tome surfaces can later run inside a game-engine host
  (webview overlay) without rewrites, because they never depended on
  the first host.
- Stage 1 deliberately accepts manual discipline where Stage 3 would
  enforce mechanically; the CI guards in this repository (registry,
  locale/import boundaries) are the interim enforcement. Skipping to
  federation before a second host exists is explicitly out of scope.
- Every new frontend unit begins with the reuse survey; entropy growth
  (duplicate surfaces, second state stores, ad-hoc host hacks) is a
  review-blocking defect, not a style preference.

## References

- [ADR-0001](0001-llm-proposes-engine-writes.md) — the ownership boundary these surfaces render.
- [Vertical slices](../vertical-slices.md) — Slice 3 (read surfaces) and Slice 5 (world bridge) land under this ADR.
- Workspace layout and clone standard: the coordinator README at
  `keepverse/gestatome-workspace` (see ADR-0005).
- [Lessons](../lessons.md) — fork-coupling failure this decision replaces.
