// Fast CSV dedupe: one read, one pass, one write.
// latin1 keeps every byte exact and skips UTF-8 decoding;
// rows are compared as whole lines, first occurrence wins,
// and the header, seen first, can never repeat.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const inputDir = process.argv[2] ?? "/input";
const outputDir = process.argv[3] ?? "/output";
const name = readdirSync(inputDir).find((file) => file.endsWith(".in"));
const rows = readFileSync(join(inputDir, name), "latin1").split("\n");
if (rows.at(-1) === "") rows.pop(); // single trailing empty line

const seen = new Set();
const kept = [];
for (const row of rows) {
  const size = seen.size;
  seen.add(row); // one probe: size grows only for a new row
  if (seen.size !== size) kept.push(row);
}

const out = kept.length ? kept.join("\n") + "\n" : "";
writeFileSync(join(outputDir, name.slice(0, -3) + ".out"), out, "latin1");
