#!/usr/bin/env node
/**
 * Refresh CE_KB_LOCALS lines in each module 00-overview from MANIFEST
 * (module-local first, URL/title dedupe; cap 4).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const lectures = path.join(root, "src/server/data/lectures");
const manifest = JSON.parse(
  fs.readFileSync(
    path.join(root, "src/server/data/lectures/_source-kb/MANIFEST.json"),
    "utf8"
  )
);

const folders = {
  m1: "m01-intent-blueprint",
  m2: "m02-context-noise",
  m3: "m03-indie-product-ship",
  m4: "m04-rules-mcp-guardrails",
  m5: "m05-dod-self-healing",
  m6: "m06-async-pr-bugbot",
  m7: "m07-roi-architect-brain",
  m8: "m08-long-horizon-harness",
  m9: "m09-vibe-fullstack-map",
  m10: "m10-aesthetics-craft",
  m11: "m11-agent-blueprint-hitl",
  m12: "m12-runtime-rag-acl",
  "m13-gov": "m13-gov-trajectory-capstone",
  "m13-eng": "m13-eng-production-capstone",
};

const MARKER = "CE_KB_LOCALS";

function normUrl(u) {
  return String(u || "")
    .trim()
    .toLowerCase()
    .replace(/\/+$/, "")
    .replace(/^https?:\/\/(www\.)?/, "");
}

function normTitle(t) {
  return String(t || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fff]+/g, " ");
}

function pickLocals(mid, rows) {
  const scored = [...rows]
    .filter((e) => e.localPath)
    .sort((a, b) => {
      const localA = a.localPath || "";
      const localB = b.localPath || "";
      const sa = localA.startsWith(`${mid}/`) ? 0 : 1;
      const sb = localB.startsWith(`${mid}/`) ? 0 : 1;
      if (sa !== sb) return sa - sb;
      const kindRank = (k) =>
        k === "paper" ? 0 : k === "official" ? 1 : k === "repo" ? 2 : 3;
      return kindRank(a.kind) - kindRank(b.kind);
    });
  const out = [];
  const seenUrl = new Set();
  const seenTitle = new Set();
  const seenPath = new Set();
  for (const e of scored) {
    const u = normUrl(e.sourceUrl);
    const t = normTitle(e.title);
    if (seenPath.has(e.localPath)) continue;
    if (u && seenUrl.has(u)) continue;
    if (t && seenTitle.has(t)) continue;
    seenPath.add(e.localPath);
    if (u) seenUrl.add(u);
    if (t) seenTitle.add(t);
    out.push(e);
    if (out.length >= 4) break;
  }
  return out;
}

let n = 0;
for (const [mid, folder] of Object.entries(folders)) {
  const fp = path.join(lectures, folder, "00-overview-and-prior.md");
  let c = fs.readFileSync(fp, "utf8");
  if (!c.includes("源知识库链接索引")) continue;

  const locals = pickLocals(mid, manifest.byModule[mid] || []);
  if (locals.length === 0) continue;

  const line =
    `> - **本地源知识库精选（${MARKER}）**：` +
    locals.map((e) => `\`${e.localPath}\``).join(" · ") +
    `\n`;

  if (c.includes(MARKER)) {
    c = c.replace(
      /> - \*\*本地源知识库精选（CE_KB_LOCALS）\*\*[^\n]*\n/,
      line
    );
  } else {
    c = c.replace(/(源知识库链接索引：[^\n]+\n)/, `$1${line}`);
  }
  fs.writeFileSync(fp, c, "utf8");
  console.log("ok", mid, locals.map((e) => e.localPath).join(" | "));
  n++;
}
console.log("patched", n);
