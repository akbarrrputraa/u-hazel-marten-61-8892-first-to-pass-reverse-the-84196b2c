// Reverse the lines of a file, byte for byte.
// Only LF (byte 10) ends a line; every other byte, CR included, is
// part of its line and is copied back exactly as it stood.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";

const inDir = process.env.MAKEFUN_INPUT_DIR ?? "/input";
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const entry = readdirSync(inDir).find((name) => name.endsWith(".in"));
if (!entry) throw new Error("no .in file in the input directory");
const buf = readFileSync(`${inDir}/${entry}`);

// Where each line starts. A newline at the very end of the file ends
// its last line and starts no new one, so a start is only recorded
// when a byte follows the newline.
const starts: number[] = buf.length === 0 ? [] : [0];
let pos = 0;
while ((pos = buf.indexOf(10, pos)) !== -1) {
  if (pos + 1 < buf.length) starts.push(pos + 1);
  pos++;
}

// The answer holds every input byte once, plus one LF when the last
// line had no newline of its own. Copy each line, last first, into a
// single pre-sized buffer, each followed by one LF.
const extra = buf.length > 0 && buf[buf.length - 1] !== 10 ? 1 : 0;
const out = Buffer.alloc(buf.length + extra);
// The last line ends at the file's end, less its own newline when it
// has one; every earlier line ends just before the newline that the
// next line's start sits behind.
const lastEnd = buf.length - (extra === 1 ? 0 : 1);
let at = 0;
for (let i = starts.length - 1; i >= 0; i--) {
  const start = starts[i];
  const end = i + 1 < starts.length ? starts[i + 1] - 1 : lastEnd;
  buf.copy(out, at, start, end);
  at += end - start;
  out[at++] = 10;
}

writeFileSync(`${outDir}/${entry.slice(0, -3)}.out`, out);
