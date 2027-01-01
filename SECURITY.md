# Security policy

## Reporting a vulnerability

Please report suspected vulnerabilities privately through GitHub's
"Report a vulnerability" advisory flow on this repository (Security →
Advisories → New draft advisory), so maintainers can coordinate a fix
before disclosure. Do not open a public issue for security flaws, and do
not include secrets, tokens, real session data, or private prompts in any
report — describe the class of problem and a minimal reproduction instead.

## Scope notes

- This repository is the public product layer. It must never contain
  secrets, keys, `.env` files, real saves, or private session material;
  if you find such material committed, treat it as a security issue and
  report it privately — do not copy it elsewhere.
- Player data, user-installed mods, and locally supplied game data stay
  on the player's machine. Reports involving them should use synthetic
  reproductions only.
- Prompt/context disclosures (what the model was sent) should be reported
  with redacted, synthetic examples.

## Supported versions

Only the latest release/slice on the default branch is supported. Older
slices are not patched unless maintainers state otherwise.
