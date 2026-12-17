#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const lectures = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "src",
  "server",
  "data",
  "lectures"
);

const dirs = fs
  .readdirSync(lectures)
  .filter((d) => d.startsWith("m") && fs.statSync(path.join(lectures, d)).isDirectory());

let fixed = 0;
for (const dir of dirs) {
  const overview = path.join(lectures, dir, "00-overview-and-prior.md");
  if (!fs.existsSync(overview)) continue;
  const ov = fs.readFileSync(overview, "utf8");
  const hm = ov.match(/:::hook\{id="([^"]+)"/);
  if (!hm) {
    console.warn("no hook", dir);
    continue;
  }
  const hookId = hm[1];

  for (const file of fs.readdirSync(path.join(lectures, dir)).filter((f) => f.endsWith(".md"))) {
    const fp = path.join(lectures, dir, file);
    let c = fs.readFileSync(fp, "utf8");
    const next = c.replace(
      /:::concept\{id="([^"]+)"\s*\}/g,
      (full, id) => {
        if (full.includes("requiresPriorHookId")) return full;
        fixed++;
        return `:::concept{id="${id}" requiresPriorHookId="${hookId}"}`;
      }
    );
    // also concepts with only spaces before }
    const next2 = next.replace(
      /:::concept\{id="([^"]+)" \}/g,
      `:::concept{id="$1" requiresPriorHookId="${hookId}"}`
    );
    if (next2 !== c) fs.writeFileSync(fp, next2, "utf8");
  }
}
console.log("fixed concept attrs", fixed);
