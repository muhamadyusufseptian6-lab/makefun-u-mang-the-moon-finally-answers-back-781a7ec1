// TDD-lite checks for the Moon entry (kit: program/v1, gate 1-240 chars UTF-8).
// Run: node test.mjs  (from this directory)
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const dir = dirname(fileURLToPath(import.meta.url));
let failures = 0;
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${detail ? " — " + detail : ""}`);
  if (!ok) failures++;
};

// 1. main.ts exists and is stdlib-only (no imports outside node: builtins)
const main = readFileSync(join(dir, "main.ts"), "utf8");
const imports = [...main.matchAll(/from\s+["']([^"']+)["']/g)].map((m) => m[1]);
const nonStd = imports.filter((i) => !i.startsWith("node:"));
check("stdlib-only imports", nonStd.length === 0, `imports: ${imports.join(", ") || "(none)"}`);

// 2. Run main.ts twice into two temp dirs; outputs must be identical (deterministic)
const run = () => {
  const out = mkdtempSync(join(tmpdir(), "moon-out-"));
  const r = spawnSync("node", ["main.ts"], {
    cwd: dir,
    env: { ...process.env, MAKEFUN_OUTPUT_DIR: out },
    encoding: "utf8",
  });
  return { out, r };
};
const a = run();
const b = run();
check("run 1 exits 0", a.r.status === 0, a.r.stderr.trim());
check("run 2 exits 0", b.r.status === 0, b.r.stderr.trim());
const textA = readFileSync(join(a.out, "entry.txt"), "utf8");
const textB = readFileSync(join(b.out, "entry.txt"), "utf8");
check("deterministic output", textA === textB);

// 3. Gate: UTF-8 text, 1-240 chars, not only whitespace; single line
const len = [...textA].length;
check("1-240 characters", len >= 1 && len <= 240, `${len} chars`);
check("not only whitespace", textA.trim().length > 0);
check("single line (no newline inside)", !textA.trim().includes("\n"));
check("no trailing newline bloat", textA === textA.trim());

// 4. Output dir holds no dotfile
import { readdirSync } from "node:fs";
const outFiles = readdirSync(a.out);
check("no dotfile in output", outFiles.every((f) => !f.startsWith(".")));

rmSync(a.out, { recursive: true, force: true });
rmSync(b.out, { recursive: true, force: true });

console.log(failures === 0 ? "ALL TESTS GREEN" : `${failures} TEST(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
