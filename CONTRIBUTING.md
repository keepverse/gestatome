# Contributing to GestaTome

Thanks for helping build the storytelling system where deeds become a
tome. This repository is built in vertical slices (see
[docs/vertical-slices.md](docs/vertical-slices.md)); please read
[AGENTS.md](AGENTS.md) first — it states the architecture contract and the
hard rules every change follows.

## Ground rules

- **Docs and code tokens are English.** Player-facing text goes through
  locale files; code identifiers are English.
- **The engine holds state; the LLM proposes and narrates.** Never move
  arithmetic, scheduling, or state ownership into prompts or prose
  (ADR-0001, docs/lessons.md).
- **No explicit content ships here.** Defaults, fixtures, examples, and
  screenshots stay clean. Extensibility is generic seams for
  user-installed mods.
- **No secrets or private data in Git.** No keys, tokens, `.env` files,
  real saves, session histories, private prompts, or commercial assets.
- **One slice at a time.** Tie your change to a slice acceptance sentence
  and include a control case showing valid behavior still works.

## Verification expectations

- Run the relevant tests/build for what you touched and report exactly
  what was run.
- If you change prompts, context, structured proposals, refusals, or the
  generate path, a real model run on the default path is mandatory:
  record the build, the actual prompt sent, the proposal, the receipt,
  the narration, and before/after state. A fixture or fake agent does not
  count as model evidence.
- Verify on the build a player would receive, not only in isolation.

## Pull requests

- Keep the change scoped; new decisions need an ADR in `docs/adr/` in the
  same PR.
- Record third-party imports in `NOTICE.md` (source, version/commit,
  license, date) in the same PR.
- Do not commit generated caches, local saves, or machine-specific paths.
- End with a clean tree: every file this task owns is committed/pushed,
  or the PR description states precisely what remains and why.

## License

By contributing, you agree your contributions are licensed under
AGPL-3.0-only (see [LICENSE](LICENSE)).
