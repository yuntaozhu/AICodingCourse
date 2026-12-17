#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const kb = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "src/server/data/lectures/_source-kb"
);
const p = path.join(kb, "MANIFEST.json");
const m = JSON.parse(fs.readFileSync(p, "utf8"));
const now = new Date().toISOString();

const extras = [
  {
    id: "copy-sleeper-m13gov",
    moduleIds: ["m13-gov"],
    kind: "paper",
    title: "Sleeper Agents (local copy)",
    sourceUrl: "https://arxiv.org/abs/2401.05566",
    localPath: "m13-gov/papers/paper-sleeper-agents.pdf",
    access: "oa",
    notes: "copied from m6 for Capstone Gov",
  },
  {
    id: "copy-judge-m13gov",
    moduleIds: ["m13-gov"],
    kind: "paper",
    title: "LLM-as-a-Judge (local copy)",
    sourceUrl: "https://arxiv.org/abs/2306.05685",
    localPath: "m13-gov/papers/paper-llm-as-a-judge.pdf",
    access: "oa",
    notes: "copied from m6",
  },
  {
    id: "copy-agents-m13eng",
    moduleIds: ["m13-eng"],
    kind: "official",
    title: "Anthropic Building effective agents (local copy)",
    sourceUrl: "https://www.anthropic.com/engineering/building-effective-agents",
    localPath: "m13-eng/official/official-anthropic-building-effective-agents.md",
    access: "official",
    notes: "copied from m8",
  },
  {
    id: "extra-github-actions-oidc",
    moduleIds: ["m13-eng", "m6"],
    kind: "official",
    title: "GitHub Actions OIDC",
    sourceUrl:
      "https://docs.github.com/en/actions/security-for-github-actions/security-hardening-your-deployments/about-security-hardening-with-openid-connect",
    localPath: "m13-eng/official/extra-github-actions-oidc.md",
    access: "official",
    notes: "manual fetch for Capstone",
  },
];

function upsert(list, e) {
  const i = list.findIndex((x) => x.id === e.id);
  const row = { ...e, fetchedAt: now };
  if (i >= 0) list[i] = { ...list[i], ...row };
  else list.push(row);
}

for (const e of extras) {
  upsert(m.entries, e);
  for (const mid of e.moduleIds) {
    m.byModule[mid] = m.byModule[mid] || [];
    upsert(m.byModule[mid], e);
  }
}
m.entryCount = m.entries.length;
m.generatedAt = now;
fs.writeFileSync(p, JSON.stringify(m, null, 2));

for (const mid of ["m13-gov", "m13-eng", "m7", "m8", "m6"]) {
  const rows = m.byModule[mid] || [];
  const lines = [
    `# ${mid.toUpperCase()} 源知识库链接索引`,
    ``,
    `> 路径：\`src/server/data/lectures/_source-kb/${mid}/\` · 付费/商业书仅外链。`,
    ``,
    `| 类型 | 标题 | 访问 | URL | 本地 | 备注 |`,
    `|---|---|---|---|---|---|`,
  ];
  for (const e of rows) {
    const local = e.localPath ? `\`${e.localPath}\`` : "—";
    lines.push(
      `| ${e.kind} | ${String(e.title).replace(/\|/g, "/")} | ${e.access} | ${e.sourceUrl} | ${local} | ${String(e.notes || "").replace(/\|/g, "/")} |`
    );
  }
  lines.push("");
  fs.writeFileSync(path.join(kb, mid, "links.md"), lines.join("\n"), "utf8");
}

console.log("manifest entries", m.entryCount);
