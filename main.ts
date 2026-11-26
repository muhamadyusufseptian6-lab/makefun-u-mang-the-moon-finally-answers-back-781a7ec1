// The Moon Finally Answers Back — make.fun entry (program/v1).
// Writes one line, in the voice of the Moon, to $MAKEFUN_OUTPUT_DIR/entry.txt.
// Node 22+, stdlib-only, deterministic: the same line every run.
import { writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ENTRY =
  "Since 1969 I've heard every wish you people make, and the answer is still no: no refunds, your ex isn't coming back, and one more howl at 2 a.m. and I'm turning the tides off.";

const repoDir = dirname(fileURLToPath(import.meta.url));
void repoDir;

const inputDir = process.env.MAKEFUN_INPUT_DIR ?? "/input";
void inputDir;
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, "entry.txt"), ENTRY, "utf8");
