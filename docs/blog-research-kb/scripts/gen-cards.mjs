import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const bib = JSON.parse(readFileSync(join(root, "BIBLIOGRAPHY.json"), "utf8"));

let md = "# Bibliography\n\n| id | year | venue | access | title |\n|---|---|---|---|---|\n";
for (const e of bib) {
  const title = String(e.title || "").replace(/\|/g, "/");
  md += `| \`${e.id}\` | ${e.year} | ${e.venue || ""} | ${e.access} | [${title}](${e.url || "#"}) |\n`;
}
writeFileSync(join(root, "BIBLIOGRAPHY.md"), md);

mkdirSync(join(root, "cards"), { recursive: true });
for (const e of bib) {
  const claims = (e.keyClaims || []).map((c) => `- ${c}`).join("\n") || "- (see paper)";
  const anti = (e.antiPatterns || []).map((c) => `- ${c}`).join("\n") || "- (none listed)";
  const body = `# ${e.title}

- **id**: \`${e.id}\`
- **authors**: ${(e.authors || []).join(", ") || "n/a"}
- **year**: ${e.year}
- **venue**: ${e.venue || "n/a"}
- **url**: ${e.url || "n/a"}
- **access**: ${e.access}
- **localPath**: ${e.localPath || "(fetch when OA)"}

## 核心发现

${claims}

## 对造物台 Blog 的工程含义

- 将该文献的关键主张映射到六条架构铁律之一，并在发布门禁 / AX / 可探索层 / colophon 中落地。
- 引用本卡 id：\`${e.id}\`。

## 反模式（我们不做什么）

${anti}
`;
  writeFileSync(join(root, "cards", `${e.id}.md`), body);
}
console.log(`generated ${bib.length} cards + BIBLIOGRAPHY.md`);
