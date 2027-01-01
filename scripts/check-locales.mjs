#!/usr/bin/env node
// GestaTome i18n guard.
//
// Enforces AGENTS.md rule "all player-facing text via locale keys":
//   1. Every locale file is valid JSON with unique keys (en is the source).
//   2. Every other locale is a subset of en keys; vars in interpolation
//      placeholders {{name}} must match the en entry.
//   3. UI source files must not contain raw user-visible sentences:
//      multi-word string literals appearing in JSX/render positions, or
//      assigned to label/title/tooltip/aria properties, are flagged.
//      (Heuristic lint — explicit, small, and documented: false positives
//      are fixed by moving the text to a locale key or by an allowlisted
//      rationale next to the literal; there is no silent bypass.)
//
// Usage: node scripts/check-locales.mjs
// Exit code 0 = clean. Non-zero = violations found.
// No dependencies beyond Node's standard library.

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(fileURLToPath(new URL("..", import.meta.url)));
const LOCALES_DIR = join(root, "locales");
const SRC_DIRS = ["src", "packages"].map((d) => join(root, d)).filter(existsSync);
const errors = [];
const warnings = [];

function walk(dir, exts) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) {
      if (name === "node_modules" || name.startsWith(".")) continue;
      out.push(...walk(p, exts));
    } else if (exts.some((e) => name.endsWith(e))) {
      out.push(p);
    }
  }
  return out;
}

// --- 1+2. Locale files -------------------------------------------------------
function flatten(obj, prefix = "", out = new Map()) {
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object" && !Array.isArray(v)) flatten(v, key, out);
    else out.set(key, { value: v, raw: String(v) });
  }
  return out;
}

function readLocale(file) {
  const text = readFileSync(file, "utf8");
  // Duplicate-key detection: JSON.parse silently overwrites; count keys raw.
  const keyRe = /"([^"]+)"\s*:/g;
  const seen = new Set();
  let m;
  while ((m = keyRe.exec(text)) !== null) {
    if (seen.has(m[1])) errors.push(`${relative(root, file)}: duplicate key "${m[1]}".`);
    seen.add(m[1]);
  }
  try {
    return flatten(JSON.parse(text));
  } catch (e) {
    errors.push(`${relative(root, file)}: invalid JSON (${e.message}).`);
    return new Map();
  }
}

const enPath = join(LOCALES_DIR, "en.json");
if (!existsSync(enPath)) {
  errors.push("locales/en.json is missing — English is the source locale and must exist.");
} else {
  const en = readLocale(enPath);
  const files = readdirSync(LOCALES_DIR).filter((f) => f.endsWith(".json") && f !== "en.json");
  const vars = (s) => [...s.matchAll(/\{\{\s*([A-Za-z0-9_]+)\s*\}\}/g)].map((x) => x[1]).sort().join(",");
  for (const f of files) {
    const loc = readLocale(join(LOCALES_DIR, f));
    for (const [key, entry] of loc) {
      const base = en.get(key);
      if (!base) {
        errors.push(`locales/${f}: key "${key}" has no en source — add it to en.json first (fallback is English).`);
      } else if (vars(entry.raw) !== vars(base.raw)) {
        errors.push(`locales/${f}: key "${key}" interpolation vars (${vars(entry.raw) || "none"}) do not match en (${vars(base.raw) || "none"}).`);
      }
    }
  }
  if (en.size === 0) warnings.push("locales/en.json has no keys yet — first UI surface must add its strings here, never inline.");
}

// --- 3. Hard-coded user-visible strings in UI source -------------------------
// Flag string literals of >= 3 words used in JSX text or label-ish props.
// Test files, this script, and locale data are excluded by directory.
const SKIP_DIRS = new Set(["__tests__", "tests", "fixtures", "locales"]);
const LABEL_PROP = /\b(label|title|tooltip|aria-label|placeholder|message|heading|text|alt)\s*[:=]\s*(["'`])((?:(?!\2).)+)\2/g;
const JSX_TEXT = />([^<>{}]{12,})</g;

for (const dir of SRC_DIRS) {
  for (const file of walk(dir, [".ts", ".tsx", ".js", ".jsx"])) {
    const rel = relative(root, file);
    if (rel.split(/[\\/]/).some((seg) => SKIP_DIRS.has(seg))) continue;
    const text = readFileSync(file, "utf8");
    const lines = text.split(/\r?\n/);
    lines.forEach((line, i) => {
      if (/^\s*(\/\/|#|\*)/.test(line)) return;
      for (const m of line.matchAll(LABEL_PROP)) {
        const s = m[3].trim();
        if (s.split(/\s+/).length >= 3 && /[A-Za-z]{3,}/.test(s)) {
          errors.push(`${rel}:${i + 1}: hard-coded UI string "${s.slice(0, 60)}" — move to locales/en.json and render via locale key.`);
        }
      }
      for (const m of line.matchAll(JSX_TEXT)) {
        const s = m[1].trim();
        if (s.split(/\s+/).length >= 3 && /[A-Za-z]{3,}/.test(s) && !/^\s*(\/\/|#)/.test(s)) {
          errors.push(`${rel}:${i + 1}: hard-coded JSX text "${s.slice(0, 60)}" — move to locales/en.json and render via locale key.`);
        }
      }
    });
  }
}

for (const w of warnings) console.warn(`WARN: ${w}`);
if (errors.length > 0) {
  for (const e of errors) console.error(`ERROR: ${e}`);
  console.error(`\n${errors.length} i18n problem(s). Every player-facing string lives in locales, referenced by key.`);
  process.exit(1);
}
console.log("OK: locales consistent; no hard-coded UI strings found in source.");
