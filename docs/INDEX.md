# Documentation index

One line per document. Read this first, then the ADR, then source.

| Document | Scope | Status |
|---|---|---|
| [workspace-setup.md](workspace-setup.md) | Operational standard: workspace shape, clone commands, work branch per repo, daily ops | Living |
| [vertical-slices.md](vertical-slices.md) | Delivery order: scaffold → seam → session → surfaces → bound book → bridge | Living |
| [lessons.md](lessons.md) | Failure modes from the predecessor project, distilled as rules | Living |
| [adr/0001-llm-proposes-engine-writes.md](adr/0001-llm-proposes-engine-writes.md) | Founding boundary: LLM proposes/narrates, engine holds state and receipts | Accepted |
| [adr/0005-sibling-workspace-not-submodules.md](adr/0005-sibling-workspace-not-submodules.md) | Workspace layout: thin coordinator + independent nested sibling repos; submodules and pin manifests rejected | Accepted |
| [adr/0002-frontend-composition-contract-first.md](adr/0002-frontend-composition-contract-first.md) | Frontend composition: contract-first surfaces in thin hosts, staged toward federation; reuse-survey rule | Accepted |
| [tech-debt.md](tech-debt.md) | Technical-debt ledger: registered rule violations with migration paths | Living |
| [adr/0003-modding-support-is-an-architecture-rule.md](adr/0003-modding-support-is-an-architecture-rule.md) | Modding-support awareness as architecture rule (both repos); violations recorded as debt | Accepted |
| [adr/0004-modding-architecture-audit.md](adr/0004-modding-architecture-audit.md) | Audit vs RimWorld/Factorio/Fabric/Bethesda/Paradox/SMAPI: five mechanisms adopted, four gaps registered as debt | Accepted |
