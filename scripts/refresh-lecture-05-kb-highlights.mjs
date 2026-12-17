#!/usr/bin/env node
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

/** Align with gen-module-source-kb-highlights.mjs; cap 6 for lecture MD. */
function pick(mid, rows) {
  const scored = [...rows].sort((a, b) => {
    const localA = a.localPath || "";
    const localB = b.localPath || "";
    const sa =
      localA.startsWith(`${mid}/`) ? 0 : localA ? 1 : a.access === "oa" ? 2 : 3;
    const sb =
      localB.startsWith(`${mid}/`) ? 0 : localB ? 1 : b.access === "oa" ? 2 : 3;
    if (sa !== sb) return sa - sb;
    const kindRank = (k) =>
      k === "paper" ? 0 : k === "official" ? 1 : k === "repo" ? 2 : 3;
    return kindRank(a.kind) - kindRank(b.kind);
  });
  const out = [];
  const seenId = new Set();
  const seenUrl = new Set();
  const seenTitle = new Set();
  for (const e of scored) {
    if (seenId.has(e.id)) continue;
    const u = normUrl(e.sourceUrl);
    const t = normTitle(e.title);
    if (u && seenUrl.has(u)) continue;
    if (t && seenTitle.has(t)) continue;
    seenId.add(e.id);
    if (u) seenUrl.add(u);
    if (t) seenTitle.add(t);
    out.push(e);
    if (out.length >= 6) break;
  }
  return out;
}

let n = 0;
for (const [mid, folder] of Object.entries(folders)) {
  const fp = path.join(lectures, folder, "05-book-seminars-and-kb.md");
  let c = fs.readFileSync(fp, "utf8");
  const rows = pick(mid, manifest.byModule[mid] || []);
  const bullets = rows
    .map((e) => {
      const loc = e.localPath ? `\`${e.localPath}\`` : "外链（不落全文）";
      return `- **${e.title}**（${e.kind}/${e.access}）：${loc} · ${e.sourceUrl}`;
    })
    .join("\n");

  const block = `#### 精选条目（摘自 MANIFEST / links.md）

${bullets || "- （暂无条目，运行 fetch 脚本）"}
`;

  if (c.includes("#### 精选条目")) {
    c = c.replace(
      /#### 精选条目[\s\S]*?(?=\n::::|\n:::concept|\n:::teacher|$)/,
      block + "\n"
    );
  } else if (c.includes("CE_SOURCE_KB")) {
    c = c.replace(
      /(路径：`src\/server\/data\/lectures\/_source-kb\/[^`]+\/`\n)/,
      `$1\n${block}\n`
    );
  } else {
    continue;
  }
  fs.writeFileSync(fp, c, "utf8");
  console.log("ok", mid, rows.length);
  n++;
}
console.log("refreshed", n);
