#!/usr/bin/env node
// GestaTome product-repository governance check.
//
// ADR-0005 removed submodules: sibling repositories are independent and
// coordinated by docs only (keepverse/gestatome-workspace README); there
// is no pin manifest. This script guards only this repo's audit trail:
//   1. ADR files are numbered uniquely and indexed in docs/INDEX.md.
//   2. docs/tech-debt.md exists and every TD-NNNN row is well formed.
//   3. No .gitmodules or tracked submodule metadata reappears here.
//
// Usage: node scripts/check-submodules.mjs
// Exit code 0 = product-repo governance is clean. Non-zero = drift.
// No dependencies beyond Node's standard library.

import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// Normalize to forward slashes first: on Windows, fileURLToPath yields
// backslash paths, and dirname/join on a mixed form can silently resolve
// to the wrong parent (observed: temp-copy runs read the wrong tree).
const root = resolve(join(dirname(fileURLToPath(import.meta.url).replace(/\\/g, "/")), ".."));
const errors = [];
const warnings = [];

function git(args, cwd = root) {
  const res = spawnSync("git", args, { cwd, encoding: "utf8" });
  return res.status === 0 ? res.stdout.trim() : null;
}

// --- ADRs are numbered, unique, and indexed ----------------------------------
// Anti-entropy: decisions must be findable. A missing INDEX row or a
// duplicate ADR number means the audit trail is already rotting.
function checkAdrIndex() {
  const adrDir = join(root, "docs", "adr");
  const indexFile = join(root, "docs", "INDEX.md");
  if (!existsSync(adrDir)) { errors.push("docs/adr/ is missing — decisions have no home."); return; }
  const files = readdirSync(adrDir).filter((f) => /^\d{4}-.*\.md$/.test(f));
  const numbers = new Map();
  for (const f of files) {
    const n = f.slice(0, 4);
    if (numbers.has(n)) errors.push(`Duplicate ADR number ${n}: ${numbers.get(n)} and ${f} — renumber before committing.`);
    numbers.set(n, f);
  }
  if (!existsSync(indexFile)) { errors.push("docs/INDEX.md is missing."); return; }
  const index = readFileSync(indexFile, "utf8");
  for (const f of files) {
    if (!index.includes(f)) errors.push(`docs/adr/${f} is not listed in docs/INDEX.md — unindexed decisions will be lost.`);
  }
}

// Debt ledger must exist and carry well-formed rows (ADR-0003):
function checkDebtLedger(rootDir, errs) {
  // every TD-NNNN row needs severity and a migration path, else the
  // ledger rots into folklore again.
  const debtFile = join(root, "docs", "tech-debt.md");
  if (!existsSync(debtFile)) {
    errors.push("docs/tech-debt.md is missing — rule violations must be recorded, not rediscovered (ADR-0003).");
  } else {
    const debt = readFileSync(debtFile, "utf8");
    const ids = new Set();
    for (const line of debt.split(/\r?\n/)) {
      if (!line.trim().startsWith("|")) continue;
      const cells = line.split("|").slice(1, -1).map((s) => s.trim());
      if (cells.length < 5 || !/^TD-\d{4}$/.test(cells[0])) continue;
      const [id, loc, rule, sev, path] = cells;
      if (ids.has(id)) errors.push(`Duplicate debt id ${id} in docs/tech-debt.md.`);
      ids.add(id);
      if (!loc || !rule) errors.push(`${id}: missing location or violated rule in docs/tech-debt.md.`);
      if (!/^(high|medium|low)$/i.test(sev)) errors.push(`${id}: severity "${sev}" must be high, medium, or low.`);
      if (!path || path === "—" || path === "-") errors.push(`${id}: migration path is required — debt without an exit plan is abandonment.`);
    }
  }
}
checkAdrIndex();
checkDebtLedger(root, errors);

// ADR-0005: sibling repositories live in gestatome-workspace, not here.
if (existsSync(join(root, ".gitmodules"))) {
  errors.push(".gitmodules exists in the product repository — ADR-0005 forbids submodules here; composition is documented in keepverse/gestatome-workspace README.");
}
const tracked = git(["ls-files"], root);
if (tracked !== null) {
  for (const file of tracked.split(/\r?\n/).filter(Boolean)) {
    if (file.startsWith(".git/modules/")) {
      errors.push(`Tracked submodule metadata found: ${file}.`);
    }
  }
} else {
  warnings.push("git ls-files unavailable; tracked submodule metadata check skipped.");
}
if (existsSync(join(root, "docs", "submodules.md"))) {
  errors.push("docs/submodules.md still exists — remove it; the workspace model is ADR-0005 (docs-only coordinator).");
}

for (const w of warnings) console.warn(`WARN: ${w}`);
if (errors.length > 0) {
  for (const e of errors) console.error(`ERROR: ${e}`);
  console.error(`\n${errors.length} problem(s).`);
  process.exit(1);
}
console.log("OK: product-repository governance clean; no submodules (ADR-0005).");
