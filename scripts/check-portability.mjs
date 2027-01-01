#!/usr/bin/env node
// Portability guard (AGENTS.md: no hard-coded values, no local bias).
//
// A clone of this repository anywhere must stand on its own: no machine
// paths, no user folders, no private URLs, no floating tool versions.
// This check scans tracked text/config files for those bias markers:
//
//   1. Absolute Windows paths               C:\... or D:\...
//   2. Home-directory paths                 /Users/<name>/, ~/... (bare)
//   3. UNC / machine-local shares           \\host\share
//   4. Floating CI action refs              uses: actions/<x>@v<N> (pin by SHA)
//   5. Floating dependency ranges           "latest", "*" in version fields
//
// Allowlist: lines inside code fences that EUGENE the guard are exempt only
// when the match is inside a comment explaining the rule itself (see
// PORTABILITY-ALLOW marker). Everything else fails. Historical narrative in
// ADRs/lessons may mention a removed path only when clearly framed as past
// and marked SUPERECEDED/removed — the check flags it anyway; fix by using
// repo-relative prose instead of a machine path.
//
// Usage: node scripts/check-portability.mjs
// Exit 0 = portable. Non-zero = bias found.
// No dependencies beyond Node's standard library.

import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(join(dirname(fileURLToPath(import.meta.url).replace(/\\/g, "/")), ".."));
const errors = [];

function walk(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    // Skip only true build/VCS dirs. Dot-directories such as .github/ are
    // tracked config and MUST be scanned — skipping them was the blind
    // spot that let a floating action ref pass its own guard (audit 2027-01-01).
    if (name === "node_modules" || name === ".git" || name === "dist") continue;
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}

const TEXT_EXT = new Set([".md", ".yml", ".yaml", ".mjs", ".js", ".ts", ".tsx", ".json", ".toml", ".cfg", ".txt"]);
// Extensionless tracked config (`.gitignore`, `.gitattributes`, `LICENSE`,
// `CODEOWNERS`) is scanned too — excluding it was the second blind spot
// (audit 2027-01-01 follow-up): a floating ref planted in `.gitignore`
// passed while the guard claimed full coverage.
const ALWAYS_SCAN = new Set([".gitignore", ".gitattributes", "LICENSE", "CODEOWNERS"]);
const patterns = [
  { re: /[A-Za-z]:\\(?!n\b|t\b|r\b)/, why: "absolute Windows path" },
  { re: /(^|[\s"'`(])-?~?\/Users\/[A-Za-z0-9_.-]+\//, why: "home-directory path" },
  { re: /\\\\[A-Za-z0-9_.-]+\\/, why: "UNC share path" },
  { re: /uses:\s*[A-Za-z0-9_./-]+@v\d+\b/, why: "floating CI action ref (pin by full SHA)" },
  { re: /"version"\s*:\s*"(\^|~|>=|latest|\*)/, why: "floating dependency range (pin exact)" },
  { re: /:\s*latest\b/, why: "floating :latest tag (pin exact)" },
];

const files = walk(root).filter((f) => {
  // Normalize first: on Windows `path.join` yields backslashes, so a raw
  // lastIndexOf("/") never matches and the basename is the whole path —
  // that silently excluded every ALWAYS_SCAN file (found by plant test).
  const norm = f.replace(/\\/g, "/");
  const base = norm.slice(norm.lastIndexOf("/") + 1);
  const dot = base.lastIndexOf(".");
  const ext = dot > 0 ? base.slice(dot) : "";
  return ALWAYS_SCAN.has(base) || TEXT_EXT.has(ext);
});
for (const file of files) {
  const rel = file.slice(root.length + 1).replace(/\\/g, "/");
  if (rel.startsWith("scripts/check-portability.mjs")) continue; // this file defines the patterns
  const text = readFileSync(file, "utf8");
  const lines = text.split(/\r?\n/);
  lines.forEach((line, i) => {
    if (line.includes("PORTABILITY-ALLOW")) return;
    for (const { re, why } of patterns) {
      if (re.test(line)) {
        errors.push(`${rel}:${i + 1}: ${why} — ${line.trim().slice(0, 110)}`);
        break;
      }
    }
  });
}

if (errors.length > 0) {
  for (const e of errors) console.error(`ERROR: ${e}`);
  console.error(`\n${errors.length} portability problem(s). A clone anywhere must stand alone: repo-relative paths, pinned versions, no machine bias.`);
  process.exit(1);
}
console.log("OK: no machine paths or floating versions in tracked text/config.");
