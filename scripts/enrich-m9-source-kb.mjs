#!/usr/bin/env node
/**
 * Enrich sparse m9/_source-kb: local copies + CS50 snapshot + handbook mirror.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const kb = path.join(root, "src/server/data/lectures/_source-kb");
const now = new Date().toISOString();
const UA =
  "AICodingCourse-module-source-kb/1.0 (educational; OA+public docs cache)";

for (const sub of ["official", "papers", "repos"]) {
  fs.mkdirSync(path.join(kb, "m9", sub), { recursive: true });
}

function copy(srcRel, destRel) {
  const src = path.join(kb, srcRel);
  const dest = path.join(kb, destRel);
  if (!fs.existsSync(src)) {
    console.warn("skip missing", srcRel);
    return false;
  }
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(src, dest);
  console.log("copied", srcRel, "→", destRel);
  return true;
}

function copyPublic(srcRel, destRel) {
  const src = path.join(root, srcRel);
  const dest = path.join(kb, destRel);
  if (!fs.existsSync(src)) {
    console.warn("skip missing public", srcRel);
    return false;
  }
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(src, dest);
  console.log("copied public", srcRel, "→", destRel);
  return true;
}

async function fetchOfficial(url, destRel, title) {
  const dest = path.join(kb, destRel);
  try {
    const res = await fetch(url, { headers: { "User-Agent": UA } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const html = await res.text();
    let t = html
      .replace(/<script[\s\S]*?<\/script>/gi, "")
      .replace(/<style[\s\S]*?<\/style>/gi, "")
      .replace(/<!--[\s\S]*?-->/g, "")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 12000);
    const body = `# ${title}\n\n> Source: ${url}\n> Fetched: ${now}\n\n${t}\n`;
    fs.writeFileSync(dest, body, "utf8");
    console.log("fetched", destRel);
    return true;
  } catch (err) {
    console.warn("fetch failed", url, String(err));
    if (!fs.existsSync(dest)) {
      fs.writeFileSync(
        dest,
        `# ${title}\n\n> Source: ${url}\n> Fetch failed at ${now}: ${String(err)}\n`,
        "utf8"
      );
    }
    return false;
  }
}

copy(
  "m1/repos/datawhalechina_easy-vibe.md",
  "m9/repos/datawhalechina_easy-vibe.md"
);
copy(
  "m5/repos/Lling0000_Vibe_coding_guide.md",
  "m9/repos/Lling0000_Vibe_coding_guide.md"
);
copy(
  "m10/papers/paper-google-kaggle-prompt-pdf.pdf",
  "m9/papers/paper-google-kaggle-prompt-pdf.pdf"
);
copy(
  "m10/repos/openai_openai-cookbook.md",
  "m9/repos/openai_openai-cookbook.md"
);
copyPublic(
  "public/assets/aistudio/TheVibeCodersHandbook_cd703cf8.pdf",
  "m9/papers/the-vibe-coders-handbook-2026.pdf"
);

await fetchOfficial(
  "https://cs50.ai/",
  "m9/official/res-cs50-ai.md",
  "Harvard CS50's Introduction to Artificial Intelligence with Python"
);

const manifestPath = path.join(kb, "MANIFEST.json");
const m = JSON.parse(fs.readFileSync(manifestPath, "utf8"));

const extras = [
  {
    id: "copy-easy-vibe-m9",
    moduleIds: ["m9"],
    kind: "repo",
    title: "datawhalechina/easy-vibe (m9 local copy)",
    sourceUrl: "https://github.com/datawhalechina/easy-vibe",
    localPath: "m9/repos/datawhalechina_easy-vibe.md",
    access: "repo",
    notes: "copied from m1 for Module 9 local browse",
  },
  {
    id: "copy-vibe-guide-m9",
    moduleIds: ["m9"],
    kind: "repo",
    title: "Lling0000/Vibe_coding_guide (m9 local copy)",
    sourceUrl: "https://github.com/Lling0000/Vibe_coding_guide",
    localPath: "m9/repos/Lling0000_Vibe_coding_guide.md",
    access: "repo",
    notes: "copied from m5",
  },
  {
    id: "copy-kaggle-prompt-m9",
    moduleIds: ["m9"],
    kind: "paper",
    title: "Google Prompt Engineering Whitepaper PDF v4 (m9 copy)",
    sourceUrl: "https://www.kaggle.com/whitepaper-prompt-engineering",
    localPath: "m9/papers/paper-google-kaggle-prompt-pdf.pdf",
    access: "oa",
    notes: "copied from m10; prompt craft for fullstack vibe map",
  },
  {
    id: "copy-openai-cookbook-m9",
    moduleIds: ["m9"],
    kind: "repo",
    title: "OpenAI Cookbook (m9 local copy)",
    sourceUrl: "https://github.com/openai/openai-cookbook",
    localPath: "m9/repos/openai_openai-cookbook.md",
    access: "repo",
    notes: "copied from m10",
  },
  {
    id: "mirror-vibe-handbook-m9",
    moduleIds: ["m9"],
    kind: "paper",
    title: "The Vibe Coder's Handbook (course asset mirror)",
    sourceUrl: "https://vibecodershandbook.pages.dev/chapters/introduction",
    localPath: "m9/papers/the-vibe-coders-handbook-2026.pdf",
    access: "oa",
    notes: "mirrored from public/assets/aistudio for /source-kb classroom link",
  },
  {
    id: "res-cs50-ai",
    moduleIds: ["m9"],
    kind: "official",
    title: "Harvard CS50's Introduction to Artificial Intelligence with Python",
    sourceUrl: "https://cs50.ai/",
    localPath: "m9/official/res-cs50-ai.md",
    access: "official",
    notes: "COURSE_RESOURCES:cs50-ai",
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

// Point handbook book entry at local mirror when present
const handbook = m.entries.find((e) => e.id === "the-vibe-coders-handbook-2026");
if (handbook && fs.existsSync(path.join(kb, "m9/papers/the-vibe-coders-handbook-2026.pdf"))) {
  handbook.localPath = "m9/papers/the-vibe-coders-handbook-2026.pdf";
  handbook.fetchedAt = now;
  handbook.notes = `${handbook.notes || ""} · local classroom mirror`.trim();
  upsert(m.byModule.m9, handbook);
  if (m.byModule.m10) upsert(m.byModule.m10, handbook);
}

m.entryCount = m.entries.length;
m.generatedAt = now;
fs.writeFileSync(manifestPath, JSON.stringify(m, null, 2));

const rows = m.byModule.m9 || [];
const lines = [
  `# M9 源知识库链接索引`,
  ``,
  `> 路径：\`src/server/data/lectures/_source-kb/m9/\`  · 付费论文与商业书仅登记外链，不落全文。`,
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
fs.writeFileSync(path.join(kb, "m9", "links.md"), lines.join("\n"), "utf8");
console.log("m9 entries", rows.length, "manifest", m.entryCount);
