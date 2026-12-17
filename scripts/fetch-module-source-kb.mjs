#!/usr/bin/env node
/**
 * Build lectures/_source-kb from seed.json:
 * - OA papers → papers/*.pdf
 * - official (public) → official/*.md (best-effort HTML→text)
 * - repos → repos/*.md README snapshots
 * - paywalled / commercial-book → links only (localPath null)
 *
 * Usage: node scripts/fetch-module-source-kb.mjs
 */
import {
  readFileSync,
  writeFileSync,
  mkdirSync,
  existsSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const kbRoot = join(root, "src", "server", "data", "lectures", "_source-kb");
const seedPath = join(kbRoot, "seed.json");
const manifestPath = join(kbRoot, "MANIFEST.json");
const logPath = join(kbRoot, "fetch-log.json");

const UA =
  "AICodingCourse-module-source-kb/1.0 (educational; OA+public docs cache)";

mkdirSync(kbRoot, { recursive: true });

const seed = JSON.parse(readFileSync(seedPath, "utf8"));
const log = existsSync(logPath)
  ? JSON.parse(readFileSync(logPath, "utf8"))
  : { runs: [], files: {} };

const MODULES = [
  "m1",
  "m2",
  "m3",
  "m4",
  "m5",
  "m6",
  "m7",
  "m8",
  "m9",
  "m10",
  "m11",
  "m12",
  "m13-gov",
  "m13-eng",
];

for (const m of MODULES) {
  for (const sub of ["official", "papers", "repos"]) {
    mkdirSync(join(kbRoot, m, sub), { recursive: true });
  }
}

function arxivPdf(url) {
  const m = String(url || "").match(/arxiv\.org\/(?:abs|pdf)\/([\w./-]+)/i);
  if (!m) return null;
  const id = m[1].replace(/\.pdf$/i, "");
  return `https://arxiv.org/pdf/${id}.pdf`;
}

function githubRawReadme(url) {
  const m = String(url || "").match(
    /^https?:\/\/github\.com\/([^/]+)\/([^/#?]+)/i
  );
  if (!m) return null;
  const owner = m[1];
  const repo = m[2].replace(/\.git$/, "");
  return {
    owner,
    repo,
    rawUrl: `https://raw.githubusercontent.com/${owner}/${repo}/HEAD/README.md`,
    fallback: `https://raw.githubusercontent.com/${owner}/${repo}/main/README.md`,
  };
}

function slug(id) {
  return String(id).replace(/[^a-zA-Z0-9._-]+/g, "_").slice(0, 80);
}

function htmlToRoughMd(html, sourceUrl) {
  let t = html
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "");
  t = t.replace(/<h([1-3])[^>]*>([\s\S]*?)<\/h\1>/gi, (_, n, c) => {
    const text = c.replace(/<[^>]+>/g, "").trim();
    return `\n${"#".repeat(Number(n))} ${text}\n\n`;
  });
  t = t.replace(/<p[^>]*>([\s\S]*?)<\/p>/gi, (_, c) => {
    return `${c.replace(/<[^>]+>/g, "").trim()}\n\n`;
  });
  t = t.replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, (_, c) => {
    return `- ${c.replace(/<[^>]+>/g, "").trim()}\n`;
  });
  t = t.replace(/<br\s*\/?>/gi, "\n");
  t = t.replace(/<[^>]+>/g, " ");
  t = t.replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
  return `# Snapshot\n\n> Source: ${sourceUrl}\n> Fetched for Coding Everything module KB (educational).\n\n${t.slice(0, 120000)}\n`;
}

async function fetchBuf(url) {
  const res = await fetch(url, {
    headers: { "User-Agent": UA },
    redirect: "follow",
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return Buffer.from(await res.arrayBuffer());
}

async function fetchText(url) {
  const buf = await fetchBuf(url);
  return buf.toString("utf8");
}

const run = {
  at: new Date().toISOString(),
  attempted: 0,
  ok: 0,
  skipped: 0,
  linkOnly: 0,
  failed: [],
};

const manifestEntries = [];

for (const entry of seed.entries) {
  const moduleIds = entry.moduleIds || [];
  const access = entry.access;
  const kind = entry.kind;
  const base = {
    id: entry.id,
    moduleIds,
    kind,
    title: entry.title,
    sourceUrl: entry.sourceUrl,
    localPath: null,
    access,
    fetchedAt: null,
    notes: entry.notes || "",
  };

  // Link-only: paywalled, commercial-book, or fetch:"link-only"
  if (
    access === "paywalled" ||
    access === "commercial-book" ||
    entry.fetch === "link-only"
  ) {
    run.linkOnly += 1;
    manifestEntries.push(base);
    continue;
  }

  // Pick primary module folder for file storage (first moduleId)
  const primary = moduleIds[0] || "m1";
  const primaryDir = join(kbRoot, primary);

  try {
    if (kind === "paper" && access === "oa") {
      const pdfUrl = arxivPdf(entry.sourceUrl) || entry.downloadUrl;
      if (!pdfUrl) {
        run.skipped += 1;
        manifestEntries.push(base);
        continue;
      }
      const file = `${slug(entry.id)}.pdf`;
      const dest = join(primaryDir, "papers", file);
      const rel = `${primary}/papers/${file}`;
      if (existsSync(dest) && log.files?.[entry.id]?.ok) {
        run.skipped += 1;
        manifestEntries.push({
          ...base,
          localPath: rel,
          fetchedAt: log.files[entry.id].at || null,
        });
        continue;
      }
      run.attempted += 1;
      const buf = await fetchBuf(pdfUrl);
      if (buf.length < 800) throw new Error("PDF too small");
      writeFileSync(dest, buf);
      log.files[entry.id] = {
        ok: true,
        file: rel,
        bytes: buf.length,
        url: pdfUrl,
        at: run.at,
      };
      run.ok += 1;
      console.log(`OK paper ${entry.id} → ${rel}`);
      // Mirror symlink-style copies metadata for other modules (links only; file stays in primary)
      manifestEntries.push({
        ...base,
        localPath: rel,
        fetchedAt: run.at,
      });
      continue;
    }

    if (kind === "repo" || (kind === "official" && /github\.com/i.test(entry.sourceUrl))) {
      const gh = githubRawReadme(entry.sourceUrl);
      if (!gh) {
        run.skipped += 1;
        manifestEntries.push(base);
        continue;
      }
      const file = `${gh.owner}_${gh.repo}.md`;
      const dest = join(primaryDir, "repos", file);
      const rel = `${primary}/repos/${file}`;
      if (existsSync(dest) && log.files?.[entry.id]?.ok) {
        run.skipped += 1;
        manifestEntries.push({
          ...base,
          localPath: rel,
          fetchedAt: log.files[entry.id].at || null,
        });
        continue;
      }
      run.attempted += 1;
      let text;
      const candidates = [
        gh.rawUrl,
        gh.fallback,
        `https://raw.githubusercontent.com/${gh.owner}/${gh.repo}/master/README.md`,
      ];
      let lastErr;
      for (const u of candidates) {
        try {
          text = await fetchText(u);
          lastErr = null;
          break;
        } catch (e) {
          lastErr = e;
        }
      }
      if (!text) throw lastErr || new Error("README fetch failed");
      if (text.length < 40) throw new Error("README too small");
      const md = `# ${entry.title}\n\n> Repo: ${entry.sourceUrl}\n> Snapshot of README for Coding Everything (${primary}).\n\n${text}\n`;
      writeFileSync(dest, md, "utf8");
      log.files[entry.id] = {
        ok: true,
        file: rel,
        bytes: Buffer.byteLength(md),
        url: entry.sourceUrl,
        at: run.at,
      };
      run.ok += 1;
      console.log(`OK repo ${entry.id} → ${rel}`);
      manifestEntries.push({
        ...base,
        localPath: rel,
        fetchedAt: run.at,
      });
      continue;
    }

    if (kind === "official" && access === "official") {
      const file = `${slug(entry.id)}.md`;
      const dest = join(primaryDir, "official", file);
      const rel = `${primary}/official/${file}`;
      if (existsSync(dest) && log.files?.[entry.id]?.ok) {
        run.skipped += 1;
        manifestEntries.push({
          ...base,
          localPath: rel,
          fetchedAt: log.files[entry.id].at || null,
        });
        continue;
      }
      run.attempted += 1;
      const html = await fetchText(entry.sourceUrl);
      const md = htmlToRoughMd(html, entry.sourceUrl);
      writeFileSync(dest, md, "utf8");
      log.files[entry.id] = {
        ok: true,
        file: rel,
        bytes: Buffer.byteLength(md),
        url: entry.sourceUrl,
        at: run.at,
      };
      run.ok += 1;
      console.log(`OK official ${entry.id} → ${rel}`);
      manifestEntries.push({
        ...base,
        localPath: rel,
        fetchedAt: run.at,
      });
      continue;
    }

    // Default: link only
    run.linkOnly += 1;
    manifestEntries.push(base);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    log.files[entry.id] = {
      ok: false,
      url: entry.sourceUrl,
      error: msg,
      at: run.at,
    };
    run.failed.push({ id: entry.id, error: msg });
    console.warn(`FAIL ${entry.id}: ${msg}`);
    // Keep link in manifest even on fetch failure
    manifestEntries.push(base);
  }
}

log.runs.push(run);
writeFileSync(logPath, JSON.stringify(log, null, 2), "utf8");

const byModule = {};
for (const m of MODULES) byModule[m] = [];
for (const e of manifestEntries) {
  for (const mid of e.moduleIds || []) {
    if (!byModule[mid]) byModule[mid] = [];
    byModule[mid].push(e);
  }
}

writeFileSync(
  manifestPath,
  JSON.stringify(
    {
      version: "2026.12",
      generatedAt: run.at,
      entryCount: manifestEntries.length,
      entries: manifestEntries,
      byModule,
    },
    null,
    2
  ),
  "utf8"
);

// Per-module links.md
for (const m of MODULES) {
  const rows = byModule[m] || [];
  const lines = [
    `# ${m.toUpperCase()} 源知识库链接索引`,
    ``,
    `> 路径：\`src/server/data/lectures/_source-kb/${m}/\`  · 付费论文与商业书仅登记外链，不落全文。`,
    ``,
    `| 类型 | 标题 | 访问 | URL | 本地 | 备注 |`,
    `|---|---|---|---|---|---|`,
  ];
  for (const e of rows) {
    const local = e.localPath ? `\`${e.localPath}\`` : "—";
    lines.push(
      `| ${e.kind} | ${e.title.replace(/\|/g, "/")} | ${e.access} | ${e.sourceUrl} | ${local} | ${(e.notes || "").replace(/\|/g, "/")} |`
    );
  }
  lines.push(``);
  writeFileSync(join(kbRoot, m, "links.md"), lines.join("\n"), "utf8");
}

writeFileSync(
  join(kbRoot, "README.md"),
  `# Coding Everything · 模块源知识库 (_source-kb)

按 14 个平台模块归档的 **官方白皮书 / OA 论文 / GitHub 快照 / 文章与商业书外链**。

## 规则

- **OA 论文**：下载 PDF 到 \`<mod>/papers/\`
- **公开官方文**：尽力抓取为 \`<mod>/official/*.md\`
- **GitHub**：仅 README 快照到 \`<mod>/repos/\`（不整仓 clone）
- **付费论文 / 商业书**：**只写入** \`links.md\` + \`MANIFEST.json\` 的 \`sourceUrl\`，\`localPath\` 恒为 null

本目录与 \`m01-*\` 并列；\`lectureMdService\` 不会把它拼进讲义 AST。

## 刷新

\`\`\`bash
node scripts/fetch-module-source-kb.mjs
\`\`\`

编辑 \`seed.json\` 后重跑即可；已成功落盘的条目默认跳过。
`,
  "utf8"
);

console.log(
  `\nDone. entries=${manifestEntries.length} ok=${run.ok} linkOnly=${run.linkOnly} skipped=${run.skipped} failed=${run.failed.length}`
);
