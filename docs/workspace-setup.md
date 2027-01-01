# Workspace setup — clone correctly, work on the right branch

This is the single operational guide for the GestaTome multi-repository
workspace. If you are setting up or working in this workspace, follow this
page and do not improvise layouts. Architecture rationale lives in
[ADR-0005](adr/0005-sibling-workspace-not-submodules.md); this page is the
how-to.

## The shape (non-negotiable)

```text
gestatome-workspace/                 coordinator repo (docs only, no code)
  gestatome/                       product layer — you edit here most days
  gk-workflow/                     Keepverse coordinator (its own repo)
    gk-core/                       deterministic engine
    gk-web/                        browser client
    gk-forge/                      generators / seedsmith
    gk-fusion/                     optional bridge (PvZ Fusion profile)
    gk-data/                       private content pack
    gk-content/                    private content
    gk-assets/                     art pipeline
    gk-tests/                      cross-repo suites
    gk-vcmi/                       Keepverse VCMI bridge
  marinara-engine/                 clean LLM frontend fork
  vcmi/                            VCMI fork (optional world bridge)
```

Rules that follow from the shape:

- Keepverse is **nested**: its nine `gk-*` repos live inside
  `gk-workflow/`, never flattened to the workspace root. `gk-core` alone
  is never shorthand for Keepverse.
- No submodules anywhere. No coordinator pin manifest, no bootstrap
  framework. Each repo resolves, builds, tests, and releases itself.
- The coordinator root tracks only docs (README/AGENTS/.gitignore/
  .gitattributes). Sibling source is never committed into it.

## Clone it (fresh machine)

```powershell
git clone https://github.com/keepverse/gestatome-workspace.git
cd gestatome-workspace

git clone https://github.com/keepverse/gestatome.git gestatome
git clone https://github.com/keepverse/gk-workflow.git gk-workflow

git clone https://github.com/keepverse/gk-core.git gk-workflow/gk-core
git clone https://github.com/keepverse/gk-web.git gk-workflow/gk-web
git clone https://github.com/keepverse/gk-forge.git gk-workflow/gk-forge
git clone https://github.com/keepverse/gk-fusion.git gk-fusion
git clone https://github.com/keepverse/gk-data.git gk-workflow/gk-data
git clone https://github.com/keepverse/gk-content.git gk-workflow/gk-content
git clone https://github.com/keepverse/gk-assets.git gk-workflow/gk-assets
git clone https://github.com/keepverse/gk-tests.git gk-workflow/gk-tests
git clone https://github.com/keepverse/gk-vcmi.git gk-workflow/gk-vcmi

git clone https://github.com/keepverse/marinara-engine.git marinara-engine
git clone -b story-teller-direct-load https://github.com/keepverse/vcmi.git vcmi
```

Private siblings (`gk-data`, `gk-content`) need your normal credentials
for those repos and fail by name without them — that refusal is intended.
`marinara-engine` is public. `vcmi` is a public fork; the default-branch
clone trap is avoided by the explicit `-b` above.

## Which branch you work on (read before editing anything)

| Repository | Work on | Never commit directly to | Notes |
|---|---|---|---|
| `gestatome` | `main` | — | Product layer. Small, docs-first repo; CI guards run here. |
| `gk-workflow` | `main` | — | Keepverse coordinator root (docs/tooling only). |
| `gk-core` | its active dev branch (`main` today) | — | Engine. Check its own `AGENTS.md` for the exact rules. |
| `gk-web`, `gk-forge`, `gk-fusion`, `gk-assets`, `gk-tests`, `gk-vcmi` | their `main` | — | Each owns its CI and releases. |
| `gk-data`, `gk-content` | their `main` | — | Private. Content rules live in those repos. |
| `marinara-engine` | **`keepverse/dev`** | `main` | `main` = clean upstream v2.5.4 release line. Promote `keepverse/dev` → `main` deliberately; merge upstream into `keepverse/dev` via the `upstream` remote. |
| `vcmi` | **`keepverse/dev`** | upstream branches | Full upstream fork (default `develop`). StoryTeller layer lives on `keepverse/dev`; `story-teller-direct-load` is its predecessor tip. |

If you are unsure which branch a repo wants, stop and check that repo's
own `AGENTS.md`/README before editing. Fork rule: code in fork-owned
files, thin marked hooks in upstream files, merge upstream early while
deltas are small (AGENTS.md, "Workspace & forks").

## Daily operations

- **Status across siblings:** there is one command:
  `git -C <sibling> status` per repo you touched. Commit in the owning
  repo first; never stage sibling source into a coordinator or parent.
- **Update a sibling:** `git -C <sibling> pull` in that sibling only.
  There is no workspace-wide pin to bump.
- **Absorb upstream (forks):** fetch from the `upstream` remote into
  `keepverse/dev`, resolve at the hook layer, run that repo's build +
  regression suite, then promote to its release branch.
- **Verify this repo:** `node scripts/check-submodules.mjs` and
  `node scripts/check-locales.mjs` (both also run in CI).
- **Before concluding a task:** say what you ran, what you did not run,
  and which siblings you touched. A claim without that line is unfinished.

## What must never happen

- Sibling source appearing in the coordinator's `git ls-files`.
- A `gk-*` folder at the workspace root (they belong in `gk-workflow/`).
- Commits to `marinara-engine/main` or to upstream branches of `vcmi`.
- A second copy of a sibling kept "just in case" — one source per repo,
  inside this workspace, edited there.
