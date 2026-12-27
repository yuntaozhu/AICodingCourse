import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const OUT_DIR = path.resolve(__dirname, "../sources/ontology-v3-kb");

const GITHUB_REPOS = [
  { slug: "a2ui", repo: "a2ui-project/a2ui" },
  { slug: "ag-ui", repo: "ag-ui-protocol/ag-ui" },
  { slug: "copilotkit", repo: "CopilotKit/CopilotKit" },
  { slug: "assistant-ui", repo: "assistant-ui/assistant-ui" },
  { slug: "maic-ui", repo: "THU-MAIC/MAIC-UI" },
  { slug: "cognee", repo: "topoteretes/cognee" },
  { slug: "graphiti", repo: "getzep/graphiti" },
  { slug: "trustgraph", repo: "trustgraph-ai/trustgraph" },
  { slug: "living-papers", repo: "uwdata/living-papers" },
  { slug: "evidence", repo: "evidence-dev/evidence" },
  { slug: "codehike", repo: "code-hike/codehike" },
  { slug: "leaflet", repo: "hyperlink-academy/leaflet" },
  { slug: "graphologue", repo: "foundation-interface/graphologue" },
  { slug: "discourse-graphs", repo: "DiscourseGraphs/discourse-graph" },
  { slug: "mystmd", repo: "jupyter-book/mystmd" },
  { slug: "observable-framework", repo: "observablehq/framework" },
  { slug: "quarto-cli", repo: "quarto-dev/quarto-cli" },
  { slug: "hypothesis-client", repo: "hypothesis/client" },
  { slug: "salt-genui", repo: "SALT-NLP/GenUI" },
  { slug: "nonlinear-chat", repo: "yule1048596-art/nonlinear-chat" },
  { slug: "obsidian-canvas-llm", repo: "farlenkov/obsidian-canvas-llm" },
  { slug: "easydistill", repo: "modelscope/easydistill" },
  { slug: "human-ai-teams", repo: "riedlc/HumanAITeamsAndCI" },
  { slug: "collaborative-gym", repo: "SALT-NLP/collaborative-gym" },
  { slug: "llms-txt", repo: "AnswerDotAI/llms-txt" },
  { slug: "mcp-ts-sdk", repo: "modelcontextprotocol/typescript-sdk" },
  { slug: "penrose", repo: "penrose/penrose" },
  { slug: "orbit", repo: "andymatuschak/orbit" },
  { slug: "distill-template", repo: "distillpub/template" },
  { slug: "tufte-css", repo: "edwardtufte/tufte-css" },
  { slug: "idyll", repo: "idyll-lang/idyll" },
  { slug: "whitewind-blog", repo: "whtwnd/whitewind-blog" },
  { slug: "automerge", repo: "automerge/automerge" },
];

const ARXIV_IDS = [
  "2605.29675",
  "2609.23642",
  "2606.06388",
  "2604.25806",
  "2503.04084",
  "2410.04253",
  "2506.08872",
  "2604.04721",
  "2603.01912",
  "2305.11473",
  "2305.11483",
  "2310.02161",
  "2510.22922",
  "2502.09083",
  "2203.00130",
  "2603.00452",
  "2310.07581",
  "2601.17975",
  "2610.30893",
  "2605.15848",
  "2508.19227",
  "2501.13145",
  "2009.14237",
  "2308.07517",
];

async function fetchText(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const resp = await fetch(url, {
      headers: { "User-Agent": "AICodingCourse-KB-Fetcher/1.0" },
      signal: controller.signal,
    });
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    return await resp.text();
  } finally {
    clearTimeout(timer);
  }
}

async function fetchGitHubReadme(item) {
  for (const branch of ["main", "master"]) {
    for (const file of ["README.md", "readme.md", "Readme.md", "nbs/index.qmd", "docs/README.md"]) {
      const url = `https://raw.githubusercontent.com/${item.repo}/${branch}/${file}`;
      try {
        const text = await fetchText(url);
        if (text && text.length > 80) {
          const out = path.join(OUT_DIR, `gh-${item.slug}.md`);
          const header = `<!-- Source: https://github.com/${item.repo} (${branch}/${file}) -->\n\n`;
          fs.writeFileSync(out, header + text, "utf8");
          return { ok: true, slug: item.slug, bytes: text.length };
        }
      } catch {
        /* try next */
      }
    }
  }
  return { ok: false, slug: item.slug };
}

function extractXmlTag(xml, tag) {
  const m = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, "i").exec(xml);
  return m ? m[1].replace(/\s+/g, " ").trim() : "";
}

async function fetchArxivMetadata(id) {
  const url = `https://export.arxiv.org/api/query?id_list=${encodeURIComponent(id)}`;
  try {
    const xml = await fetchText(url);
    const entry = /<entry>([\s\S]*?)<\/entry>/i.exec(xml)?.[1];
    if (!entry) return { ok: false, id };
    const title = extractXmlTag(entry, "title");
    const summary = extractXmlTag(entry, "summary");
    const published = extractXmlTag(entry, "published");
    const authors = [...entry.matchAll(/<name>([\s\S]*?)<\/name>/gi)].map((m) =>
      m[1].trim()
    );
    const md = [
      `# ${title || `arXiv:${id}`}`,
      "",
      `- **arXiv ID**: \`${id}\``,
      `- **URL**: https://arxiv.org/abs/${id}`,
      `- **PDF**: https://arxiv.org/pdf/${id}`,
      published ? `- **Published**: ${published}` : "",
      authors.length ? `- **Authors**: ${authors.join(", ")}` : "",
      "",
      "## Abstract",
      "",
      summary || "(Abstract unavailable)",
      "",
    ]
      .filter(Boolean)
      .join("\n");
    const out = path.join(OUT_DIR, `arxiv-${id}.md`);
    fs.writeFileSync(out, md, "utf8");
    return { ok: true, id, title };
  } catch (err) {
    return { ok: false, id, err: err instanceof Error ? err.message : String(err) };
  }
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const ghResults = await Promise.all(GITHUB_REPOS.map(fetchGitHubReadme));
  const arxivResults = await Promise.all(ARXIV_IDS.map(fetchArxivMetadata));
  console.log("GitHub results:", JSON.stringify(ghResults));
  console.log("arXiv results:", JSON.stringify(arxivResults));
}

main();
