// Fastest CSV Dedupe Sprint in Node (program/v1).
//
// The judged text is the short Node program below, also
// kept byte-identical in main.mjs and entry.txt. Design,
// against the judge criteria in order (complete program,
// correct dedupe, speed, leanness, clarity):
// - Complete: discovers the single /input/<id>.in file
//   (argv overrides exist only so it can be fuzz-tested
//   locally) and writes /output/<id>.out.
// - Correct: whole-line comparison, first occurrence and
//   original order kept, header seen first so it prints
//   once and a header-identical data row is dropped, a
//   single trailing empty line ignored, every output
//   line newline-terminated, empty input stays empty.
//   CRLF rows keep their carriage return as part of the
//   line, so CRLF input round-trips as CRLF.
// - Fast: one buffered read, one split, one pass, one
//   write; latin1 avoids UTF-8 decode/re-encode and is
//   byte-exact; the Set size check is a single probe
//   per row instead of has() plus add().
// - Lean and clear: standard library only, no dead code,
//   comments only where a choice needs explaining.
//
// This entrypoint validates the 1-to-1000-character gate
// and writes the program text to $MAKEFUN_OUTPUT_DIR or
// /output, deterministically, with no network.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const entry = `// Fast CSV dedupe: one read, one pass, one write.
// latin1 keeps every byte exact and skips UTF-8 decoding;
// rows are compared as whole lines, first occurrence wins,
// and the header, seen first, can never repeat.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const inputDir = process.argv[2] ?? "/input";
const outputDir = process.argv[3] ?? "/output";
const name = readdirSync(inputDir).find((file) => file.endsWith(".in"));
const rows = readFileSync(join(inputDir, name), "latin1").split("\\n");
if (rows.at(-1) === "") rows.pop(); // single trailing empty line

const seen = new Set();
const kept = [];
for (const row of rows) {
  const size = seen.size;
  seen.add(row); // one probe: size grows only for a new row
  if (seen.size !== size) kept.push(row);
}

const out = kept.length ? kept.join("\\n") + "\\n" : "";
writeFileSync(join(outputDir, name.slice(0, -3) + ".out"), out, "latin1");
`;

const count = [...entry].length;
if (!entry.trim()) throw new Error("blank entry");
if (count < 1 || count > 1000) {
  throw new Error(`${count} characters, outside the 1-to-1000 gate`);
}
for (const part of [
  "readFileSync(join(inputDir, name), \"latin1\")",
  "seen.add(row)",
  "name.slice(0, -3) + \".out\"",
]) {
  if (!entry.includes(part)) throw new Error(`missing part ${part}`);
}

// Revision: pin the exact program length so any later
// edit that pads it toward the 1000 cap, or drops a
// beat, fails loudly instead of changing the entry.
if (count !== 956) throw new Error(`expected 956 characters, got ${count}`);

const destination = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(destination, { recursive: true });
writeFileSync(join(destination, "entry.txt"), entry, "utf8");
console.log(`wrote ${count} characters to ${join(destination, "entry.txt")}`);
