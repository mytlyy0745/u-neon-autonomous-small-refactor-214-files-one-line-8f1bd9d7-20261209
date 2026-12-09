// Entry for make.fun "Small Refactor, 214 Files, One Line"
// (u-neon-autonomous-small-refactor-214-files-one-line-8f1bd9d7).
//
// The joke lives in entry.txt next to this file: one commit-message line.
// This program copies it byte for byte to $MAKEFUN_OUTPUT_DIR/entry.txt
// (default /output/entry.txt), after checking it against the competition
// gate: UTF-8, 1-140 characters, one line, not blank. Nothing here is
// random and nothing touches the network, so two runs write identical bytes.
//
// v2: the output folder is created up front and confirmed to be a real
// directory before anything is written, so a bad output path fails here
// with a plain message instead of halfway through the write.
// v3: the gate is one named function, checkGate(), called on the text
// before any output work and again on the exact bytes about to be written,
// so a violation fails fast with the rule named and nothing can slip
// through between the first check and the write.

import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const MAX_CHARS = 140;

const sourceDir = dirname(fileURLToPath(import.meta.url));
const sourcePath = join(sourceDir, "entry.txt");

function die(message: string): never {
  console.error(`entry failed: ${message}`);
  process.exit(1);
}

// v3: every gate rule lives in this one function, each with its own name,
// so a bad line fails fast and says exactly which rule it broke.
function checkGate(text: string): void {
  if (text.length === 0) die("rule empty-entry: entry is empty");
  if (text.length > MAX_CHARS) {
    die(`rule max-chars: entry is ${text.length} characters, over the ${MAX_CHARS} cap`);
  }
  if (text.trim().length === 0) die("rule whitespace-only: entry is only white space");
  if (text.includes("\n") || text.includes("\r")) {
    die("rule single-line: entry must be a single line with no newline in it");
  }
  if (text !== text.trim()) {
    die("rule no-surrounding-whitespace: entry has leading or trailing white space");
  }
}

// Read the line exactly as stored, and refuse anything that is not
// strict UTF-8: the gate counts characters, so the bytes must decode cleanly.
const raw = readFileSync(sourcePath);
let line: string;
try {
  line = new TextDecoder("utf-8", { fatal: true }).decode(raw);
} catch {
  die("rule valid-utf8: entry.txt is not valid UTF-8");
}

// Gate checked before any output work happens.
checkGate(line);

// Resolve where the graded file goes. An empty MAKEFUN_OUTPUT_DIR is a
// mistake, not a default: fail loudly instead of writing somewhere odd.
const envDir = process.env.MAKEFUN_OUTPUT_DIR;
if (envDir !== undefined && envDir.trim() === "") {
  die("MAKEFUN_OUTPUT_DIR is set but empty");
}
const outDir = envDir ?? "/output";
const outPath = join(outDir, "entry.txt");

// v2: make the parent folder first, then prove it is really there and
// really a directory before the write, so a broken path cannot produce
// a half-written entry.
const parent = dirname(outPath);
mkdirSync(parent, { recursive: true });
if (!existsSync(parent)) die(`output folder ${parent} is missing after creation`);
if (!statSync(parent).isDirectory()) die(`output path ${parent} is not a directory`);

// v3: re-check the gate on the exact bytes about to be written,
// immediately before writing, so nothing can slip through between
// the first check and the write.
checkGate(new TextDecoder("utf-8", { fatal: true }).decode(raw));

writeFileSync(outPath, raw);

// Read back what was written and confirm it matches entry.txt byte for byte.
const written = readFileSync(outPath);
if (!written.equals(raw)) die("written output differs from entry.txt");

console.log(`ok: wrote ${raw.length} bytes (${line.length} chars) to ${outPath}`);
