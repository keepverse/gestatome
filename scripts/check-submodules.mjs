#!/usr/bin/env node
// GestaTome submodule governance check.
//
// Verifies three things, so sub-"modules" cannot silently grow into entropy:
//   1. Every submodule in .gitmodules is registered in docs/submodules.md,
//      and every ACTIVE registry row exists in .gitmodules.
//   2. For each initialized submodule, its HEAD matches the pinned commit
//      recorded in the registry, and its working tree is clean.
//   3. No unregistered or stale rows hide in the registry.
//
// Usage: node scripts/check-submodules.mjs
// Exit code 0 = registry, .gitmodules and checkouts agree. Non-zero = drift.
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

// --- Parse .gitmodules (minimal, dependency-free) ---------------------------
function parseGitmodules() {
  const file = join(root, ".gitmodules");
  if (!existsSync(file)) return [];
  const text = readFileSync(file, "utf8");
  const entries = [];
  let current = null;
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    const header = line.match(/^\[submodule\s+"(.+)"\]$/);
    if (header) {
      current = { name: header[1], path: null, url: null };
      entries.push(current);
      continue;
    }
    if (!current) continue;
    const kv = line.match(/^([A-Za-z]+)\s*=\s*(.+)$/);
    if (kv && (kv[1] === "path" || kv[1] === "url")) current[kv[1]] = kv[2].trim();
  }
  return entries.filter((e) => e.path);
}

// --- Parse the registry table in docs/submodules.md --------------------------
function parseRegistry() {
  const file = join(root, "docs", "submodules.md");
  if (!existsSync(file)) {
    errors.push("docs/submodules.md is missing — the submodule registry must exist.");
    return [];
  }
  const lines = readFileSync(file, "utf8").split(/\r?\n/);
  const rows = [];
  let headerIdx = -1;
  let col = null;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line.startsWith("|")) continue;
    const cells = line.split("|").slice(1, -1).map((c) => c.trim());
    if (headerIdx === -1) {
      const lower = cells.map((c) => c.toLowerCase());
      const pathCol = lower.findIndex((c) => c.includes("path"));
      const pinCol = lower.findIndex((c) => c.includes("pinned"));
      const statusCol = lower.findIndex((c) => c.includes("status"));
      if (pathCol >= 0 && pinCol >= 0 && statusCol >= 0) {
        headerIdx = i;
        col = { path: pathCol, pin: pinCol, status: statusCol };
      }
      continue;
    }
    if (/^-+$/.test(cells[0].replace(/\s/g, "")) || cells.every((c) => /^[-: ]+$/.test(c))) continue;
    rows.push({
      path: cells[col.path].replace(/`/g, ""),
      pin: cells[col.pin].replace(/`/g, ""),
      status: cells[col.status].toLowerCase(),
    });
  }
  if (headerIdx === -1) {
    errors.push("docs/submodules.md: registry table header (Path / Pinned commit / Status) not found.");
  }
  return rows;
}

const subs = parseGitmodules();
const registry = parseRegistry();
const byPath = new Map(registry.map((r) => [r.path, r]));
const active = registry.filter((r) => r.status === "active");
const planned = registry.filter((r) => r.status === "planned");

for (const row of planned) {
  if (subs.some((s) => s.path === row.path)) {
    warnings.push(`"${row.path}" is registered as planned but already present in .gitmodules — promote it to active or remove the entry.`);
  }
}

if (subs.length === 0 && active.length === 0) {
  if (errors.length > 0) {
    for (const w of warnings) console.warn(`WARN: ${w}`);
    for (const e of errors) console.error(`ERROR: ${e}`);
    console.error(`\n${errors.length} problem(s). Fix the registry, .gitmodules, and checkouts so all three agree, in one commit.`);
    process.exit(1);
  }
  console.log(`OK: no submodules yet (${planned.length} planned). Registry and .gitmodules agree.`);
  process.exit(0);
}

for (const sub of subs) {
  const row = byPath.get(sub.path);
  if (!row) {
    errors.push(`Unregistered submodule "${sub.path}" (${sub.name}) — add a row to docs/submodules.md before committing .gitmodules changes.`);
    continue;
  }
  if (row.status !== "active") {
    errors.push(`Submodule "${sub.path}" exists in .gitmodules but registry status is "${row.status}" — set it to active.`);
    continue;
  }
  const checkout = join(root, sub.path);
  if (!existsSync(join(checkout, ".git"))) {
    errors.push(`Submodule "${sub.path}" is not initialized — run: git submodule update --init ${sub.path}`);
    continue;
  }
  const head = git(["rev-parse", "HEAD"], checkout);
  if (!head) {
    errors.push(`Submodule "${sub.path}": cannot read HEAD.`);
    continue;
  }
  const pin = row.pin.toLowerCase();
  if (!/^[0-9a-f]{40}$/.test(pin)) {
    errors.push(`Submodule "${sub.path}": pinned commit "${row.pin}" is not a full 40-char SHA — pins must be exact, never a branch name.`);
  } else if (head.toLowerCase() !== pin) {
    errors.push(`Submodule "${sub.path}": HEAD ${head.slice(0, 12)} != pinned ${pin.slice(0, 12)} — update the registry row and .gitmodules pointer in the same commit, or reset the checkout to the pin.`);
  }
  const dirty = git(["status", "--porcelain"], checkout);
  if (dirty) {
    errors.push(`Submodule "${sub.path}" has uncommitted changes — commit or stash inside the submodule first; do not carry loose changes across the parent repo.`);
  }
}

for (const row of active) {
  if (!subs.some((s) => s.path === row.path)) {
    errors.push(`Registry row "${row.path}" is active but missing from .gitmodules — either add the submodule or set the row to planned/removed.`);
  }
}

for (const w of warnings) console.warn(`WARN: ${w}`);
if (errors.length > 0) {
  for (const e of errors) console.error(`ERROR: ${e}`);
  console.error(`\n${errors.length} problem(s). Fix the registry, .gitmodules, and checkouts so all three agree, in one commit.`);
  process.exit(1);
}
console.log(`OK: ${subs.length} submodule(s) registered, pinned, and clean.`);
