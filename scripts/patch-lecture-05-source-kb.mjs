#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const lectures = path.join(root, "src", "server", "data", "lectures");
const MARKER = "CE_SOURCE_KB_LINKS";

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

let n = 0;
for (const [mid, folder] of Object.entries(folders)) {
  const fp = path.join(lectures, folder, "05-book-seminars-and-kb.md");
  let c = fs.readFileSync(fp, "utf8");
  if (c.includes(MARKER)) continue;
  const linksPath = path.join(
    root,
    "src/server/data/lectures/_source-kb",
    mid,
    "links.md"
  );
  let preview = "";
  if (fs.existsSync(linksPath)) {
    const lines = fs
      .readFileSync(linksPath, "utf8")
      .split("\n")
      .filter((l) => l.startsWith("| ") && !l.startsWith("| 类型") && !l.startsWith("|---"));
    preview = lines
      .slice(0, 8)
      .map((l) => {
        const cols = l.split("|").map((x) => x.trim()).filter(Boolean);
        // type, title, access, url
        if (cols.length >= 4) {
          return `- **${cols[1]}**（${cols[0]} / ${cols[2]}）：${cols[3]}`;
        }
        return null;
      })
      .filter(Boolean)
      .join("\n");
  }
  const block = `

:::concept{id="${mid.replace(/-/g, "")}-concept-source-kb" }
::::slot{type="narrative"}
### 本模块源知识库（${MARKER}）

路径：\`src/server/data/lectures/_source-kb/${mid}/\`

- \`links.md\`：文章/白皮书/GitHub/商业书 **外链总表**（付费论文与商业书只登记 URL，不落全文）
- \`official/\` · \`papers/\` · \`repos/\`：可本地打开的公开抓取件与 OA PDF
- 总索引：\`_source-kb/MANIFEST.json\`

#### 精选条目（摘自 links.md）

${preview || "- （运行 \`node scripts/fetch-module-source-kb.mjs\` 生成 links.md）"}

::::

::::slot{type="primer" audience="all"}
课堂用法：先打开 \`links.md\` 选 1 篇官方文或 OA 论文对照本节研讨；商业书用外链翻页码，勿要求仓库内嵌 PDF。
::::
:::
`;
  // append before end or after last :::
  c = c.trimEnd() + "\n" + block + "\n";
  fs.writeFileSync(fp, c, "utf8");
  n++;
}
console.log("patched 05 files", n);
