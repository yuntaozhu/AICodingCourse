import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const exporter = `
import { writeFileSync } from 'fs';
import { SLIDE_ID_REGISTRY } from '../src/data/lectureTypes.ts';
import { MODULE_LECTURE_DIRS } from '../src/server/services/lectureMdService.ts';
writeFileSync(new URL('./.slide-audit-meta.json', import.meta.url), JSON.stringify({
  registry: SLIDE_ID_REGISTRY,
  dirs: MODULE_LECTURE_DIRS,
}));
`;
fs.writeFileSync(path.join(root, "scripts", ".slide-audit-runner.mts"), exporter);
const r = spawnSync("npx", ["tsx", "scripts/.slide-audit-runner.mts"], {
  cwd: root,
  encoding: "utf8",
  shell: true,
});
if (r.status !== 0) {
  console.error(r.stderr || r.stdout);
  process.exit(1);
}
const meta = JSON.parse(
  fs.readFileSync(path.join(root, "scripts", ".slide-audit-meta.json"), "utf8")
);
const lectures = path.join(root, "src", "server", "data", "lectures");
const missing = [];
for (const [mid, folder] of Object.entries(meta.dirs)) {
  const dir = path.join(lectures, folder);
  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".md"));
  const body = files.map((f) => fs.readFileSync(path.join(dir, f), "utf8")).join("\n");
  const inAttrs = new Set();
  for (const m of body.matchAll(/slideId="([^"]+)"/g)) inAttrs.add(m[1]);
  const needed = Object.values(meta.registry)
    .filter((e) => e.moduleId === mid)
    .map((e) => e.slideId);
  const miss = needed.filter((s) => !inAttrs.has(s));
  console.log(mid, "attrs", inAttrs.size, "needed", needed.length, "miss", miss.join(",") || "-");
  for (const sid of miss) missing.push({ mid, sid, folder });
}
console.log("TOTAL_MISSING", missing.length);
fs.writeFileSync(
  path.join(root, "scripts", ".slide-audit-missing.json"),
  JSON.stringify(missing, null, 2)
);
