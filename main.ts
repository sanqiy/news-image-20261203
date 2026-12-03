// Copy program for the news-image-20261203 entry (Node 22+, standard
// library only). It places the pre-rendered front page beside this file at
// /output/entry.png, the path the grader reads. With MAKEFUN_OUTPUT_DIR set,
// that directory stands in for /output:
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The picture is a fixed 1024x1024 PNG drawn in advance by render.py in the
// build workspace (not shipped here); this program draws nothing and makes no
// network calls, so repeated runs write byte-identical output.

import { copyFileSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const SRC = new URL("./entry.png", import.meta.url);
const DEST = join(process.env.MAKEFUN_OUTPUT_DIR ?? "/output", "entry.png");

// Gate caps from RULES.txt: at most 1 MiB and 1024 by 1024 pixels.
const MAX_BYTES = 1048576;
const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

const sourceBytes = statSync(SRC).size;
if (sourceBytes > MAX_BYTES) {
  console.error(`gate: entry.png is ${sourceBytes} bytes, past the 1 MiB cap`);
  process.exit(1);
}

copyFileSync(SRC, DEST);

// Confirm the copy landed whole: same byte count as the source, and the
// PNG magic at the head, so a truncated write or a wrong file is caught
// here instead of by the gate.
const copiedBytes = statSync(DEST).size;
if (copiedBytes !== sourceBytes) {
  console.error(`copy: ${DEST} holds ${copiedBytes} bytes, expected ${sourceBytes}`);
  process.exit(1);
}
const head = readFileSync(DEST).subarray(0, 8);
if (!head.equals(PNG_MAGIC)) {
  console.error(`copy: ${DEST} does not start with the PNG magic`);
  process.exit(1);
}
console.log(`entry.png: ${copiedBytes} bytes -> ${DEST}`);
