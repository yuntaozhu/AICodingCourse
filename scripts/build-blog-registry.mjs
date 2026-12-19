import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const PACKS_TS = path.join(ROOT, "src", "data", "blogPacks.ts");
const OUT_DIR = path.join(ROOT, "public", "r");

fs.mkdirSync(OUT_DIR, { recursive: true });

function parseSkillFrontmatter(mdText) {
  const m = mdText.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) return null;
  const block = m[1];
  const nameMatch = block.match(/^name:\s*(.+)$/m);
  const descMatch = block.match(/^description:\s*(.+)$/m);
  const name = nameMatch ? nameMatch[1].trim().replace(/^["']|["']$/g, "") : "";
  const description = descMatch
    ? descMatch[1].trim().replace(/^["']|["']$/g, "")
    : "";
  return { name, description };
}

function collectSkillDirFiles(skillDirName) {
  const baseDir = path.join(ROOT, ".agent", "skills", skillDirName);
  if (!fs.existsSync(baseDir)) return [];
  const collected = [];
  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name.startsWith("__pycache__") || entry.name.endsWith(".pyc")) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else {
        const rel = path.relative(baseDir, full).replace(/\\/g, "/");
        collected.push({
          path: `${skillDirName}/${rel}`,
          target: `.agent/skills/${skillDirName}/${rel}`,
          type: "registry:file",
          content: fs.readFileSync(full, "utf8"),
        });
      }
    }
  }
  walk(baseDir);
  return collected;
}

const { BLOG_PACKS } = await import("../src/data/blogPacks.ts");

const indexItems = [];
for (const pack of BLOG_PACKS) {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(pack.slug) || pack.slug.length > 64) {
    throw new Error(`Invalid agentskills.io slug: ${pack.slug}`);
  }
  const files = pack.skillDirName
    ? collectSkillDirFiles(pack.skillDirName)
    : pack.inlineFiles || [];

  const skillFile = files.find((f) => f.path.endsWith("SKILL.md"));
  if (skillFile) {
    const fm = parseSkillFrontmatter(skillFile.content);
    if (fm && fm.name && fm.name !== pack.slug) {
      throw new Error(`SKILL.md name (${fm.name}) != pack slug (${pack.slug})`);
    }
  }

  const registryItem = {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: pack.slug,
    type: "registry:item",
    title: pack.title,
    description: pack.summary,
    version: pack.version,
    meta: {
      hosts: pack.hosts,
      nonGoals: pack.nonGoals,
      fixtureCheck: pack.fixtureCheck,
      linkedPostSlugs: pack.linkedPostSlugs,
    },
    files,
  };

  const outPath = path.join(OUT_DIR, `${pack.slug}.json`);
  fs.writeFileSync(outPath, JSON.stringify(registryItem, null, 2) + "\n", "utf8");
  indexItems.push({
    name: pack.slug,
    title: pack.title,
    version: pack.version,
    url: `/r/${pack.slug}.json`,
    fileCount: files.length,
  });
}

fs.writeFileSync(
  path.join(OUT_DIR, "index.json"),
  JSON.stringify({ items: indexItems }, null, 2) + "\n",
  "utf8"
);
console.log(
  `[build-blog-registry] Built ${indexItems.length} registry packs in public/r/`
);
