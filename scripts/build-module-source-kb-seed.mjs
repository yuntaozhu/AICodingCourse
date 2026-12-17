#!/usr/bin/env node
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createRequire } from "node:module";
import { spawnSync } from "node:child_process";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");

// Load TS data via tsx by spawning a small exporter
const exporter = `
import { writeFileSync } from 'fs';
import { COURSE_MODULES, COURSE_RESOURCES } from '../src/data/courseCurriculum.ts';
import { AI_BOOKS_KNOWLEDGE_BASE } from '../src/data/aiBooksKnowledgeBase.ts';
writeFileSync(new URL('./.kb-export.json', import.meta.url), JSON.stringify({
  modules: COURSE_MODULES.map(m => ({ id: m.id, resourceIds: m.resourceIds })),
  resources: COURSE_RESOURCES.map(r => ({ id: r.id, title: r.title, url: r.url, sourceType: r.sourceType })),
  books: AI_BOOKS_KNOWLEDGE_BASE.map(b => ({
    id: b.id, title: b.title, externalUrl: b.externalUrl, repoPath: b.repoPath,
    category: b.category, courseApplication: b.courseApplication, targetModules: b.targetModules
  }))
}));
`;

writeFileSync(join(root, "scripts", ".kb-export-runner.mts"), exporter);
const r = spawnSync(
  "npx",
  ["tsx", "scripts/.kb-export-runner.mts"],
  { cwd: root, encoding: "utf8", shell: true }
);
if (r.status !== 0) {
  console.error(r.stderr || r.stdout);
  process.exit(1);
}

const data = JSON.parse(
  await import("node:fs").then((fs) =>
    fs.readFileSync(join(root, "scripts", ".kb-export.json"), "utf8")
  )
);

const byId = Object.fromEntries(data.resources.map((r) => [r.id, r]));
const books = Object.fromEntries(data.books.map((b) => [b.id, b]));
const entries = [];

function add(e) {
  const existing = entries.find((x) => x.id === e.id);
  if (existing) {
    for (const m of e.moduleIds) {
      if (!existing.moduleIds.includes(m)) existing.moduleIds.push(m);
    }
    return;
  }
  entries.push(e);
}

function arxivFromBook(b) {
  const u = b.externalUrl || "";
  if (/arxiv\.org\/pdf\//i.test(u)) return u;
  if (/arxiv\.org\/abs\//i.test(u)) {
    return u.replace("/abs/", "/pdf/") + (u.endsWith(".pdf") ? "" : ".pdf");
  }
  const m =
    String(b.title || "").match(/arXiv:(\d{4}\.\d{4,5})/i) ||
    String(b.repoPath || "").match(/(\d{4}\.\d{4,5})/);
  if (m) return `https://arxiv.org/pdf/${m[1]}.pdf`;
  return null;
}

for (const mod of data.modules) {
  for (const rid of mod.resourceIds) {
    const r = byId[rid];
    if (!r) continue;
    const url = r.url || "";
    let kind = "official";
    let access = "official";
    let fetchMode;
    if (/github\.com/i.test(url)) {
      kind = "repo";
      access = "repo";
    } else if (
      r.sourceType === "official-course" ||
      /deeplearning\.ai|cs50\.ai|academy\.langchain|aistudio\.google/i.test(url)
    ) {
      fetchMode = "link-only";
    }
    add({
      id: `res-${rid}`,
      moduleIds: [mod.id],
      kind,
      title: r.title,
      sourceUrl: url,
      access,
      fetch: fetchMode,
      notes: `COURSE_RESOURCES:${rid}`,
    });
  }
}

const curated = [
  {
    id: "official-anthropic-building-effective-agents",
    moduleIds: ["m8", "m11", "m13-eng"],
    kind: "official",
    title: "Anthropic: Building effective agents",
    sourceUrl: "https://www.anthropic.com/engineering/building-effective-agents",
    access: "official",
    notes: "Workflow vs Agents",
  },
  {
    id: "official-anthropic-prompt-eng",
    moduleIds: ["m1", "m2"],
    kind: "official",
    title: "Anthropic Prompt Engineering Overview",
    sourceUrl:
      "https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview",
    access: "official",
    notes: "",
  },
  {
    id: "official-openai-prompt-eng",
    moduleIds: ["m2", "m10"],
    kind: "official",
    title: "OpenAI Prompt Engineering Guide",
    sourceUrl: "https://platform.openai.com/docs/guides/prompt-engineering",
    access: "official",
    notes: "",
  },
  {
    id: "official-mcp-spec",
    moduleIds: ["m4"],
    kind: "official",
    title: "Model Context Protocol Specification",
    sourceUrl: "https://modelcontextprotocol.io/",
    access: "official",
    notes: "",
  },
  {
    id: "official-google-kaggle-prompt",
    moduleIds: ["m10", "m1"],
    kind: "official",
    title: "Google/Kaggle Prompt Engineering Whitepaper",
    sourceUrl: "https://www.kaggle.com/whitepaper-prompt-engineering",
    access: "official",
    fetch: "link-only",
    notes: "Kaggle 白皮书入口；PDF 另见 paper-google-kaggle-prompt-pdf",
  },
  {
    id: "extra-dora-metrics",
    moduleIds: ["m7", "m6"],
    kind: "official",
    title: "DORA / DevOps Research metrics overview",
    sourceUrl: "https://dora.dev/research/",
    access: "official",
    notes: "MTTV/返工率等真指标对照",
  },
  {
    id: "extra-openai-agents-guide",
    moduleIds: ["m8", "m11", "m13-eng"],
    kind: "official",
    title: "OpenAI Agents / orchestration docs hub",
    sourceUrl: "https://platform.openai.com/docs/guides/agents",
    access: "official",
    notes: "长程 Agent 与编排对照",
  },
  {
    id: "extra-github-actions-oidc",
    moduleIds: ["m13-eng", "m6"],
    kind: "official",
    title: "GitHub Actions OIDC / security hardening",
    sourceUrl: "https://docs.github.com/en/actions/security-for-github-actions/security-hardening-your-deployments/about-security-hardening-with-openid-connect",
    access: "official",
    notes: "Capstone OIDC 背书",
  },
  {
    id: "extra-anthropic-skills-repo",
    moduleIds: ["m8", "m4"],
    kind: "repo",
    title: "anthropics/skills",
    sourceUrl: "https://github.com/anthropics/skills",
    access: "repo",
    notes: "Harness / Skills 快照（M8 本地副本）",
  },
  {
    id: "extra-ms-ai-agents-m13",
    moduleIds: ["m13-gov", "m13-eng"],
    kind: "repo",
    title: "microsoft/ai-agents-for-beginners",
    sourceUrl: "https://github.com/microsoft/ai-agents-for-beginners",
    access: "repo",
    notes: "Capstone 本地 README 快照",
  },
  {
    id: "extra-promptfoo-m13",
    moduleIds: ["m13-gov"],
    kind: "official",
    title: "Promptfoo Docs (Gov primary)",
    sourceUrl: "https://www.promptfoo.dev/docs/intro/",
    access: "official",
    notes: "评测集/红队入口，落 m13-gov/official",
  },
  {
    id: "extra-harness-m13eng",
    moduleIds: ["m13-eng"],
    kind: "repo",
    title: "walkinglabs/learn-harness-engineering",
    sourceUrl: "https://github.com/walkinglabs/learn-harness-engineering",
    access: "repo",
    notes: "生产 Harness 结业对照",
  },
  {
    id: "paper-google-kaggle-prompt-pdf",
    moduleIds: ["m10", "m1"],
    kind: "paper",
    title: "Google Prompt Engineering Whitepaper PDF v4",
    sourceUrl: "https://www.kaggle.com/whitepaper-prompt-engineering",
    downloadUrl:
      "https://www.leeboonstra.dev/images/TechAI-Goolge-whitepaper_Prompt%20Engineering_v4.pdf",
    access: "oa",
    notes: "Lee Boonstra OA PDF",
  },
  {
    id: "official-owasp-llm-top10",
    moduleIds: ["m3", "m11", "m13-gov"],
    kind: "official",
    title: "OWASP Top 10 for LLM Applications",
    sourceUrl:
      "https://owasp.org/www-project-top-10-for-large-language-model-applications/",
    access: "official",
    notes: "",
  },
  {
    id: "official-promptfoo-docs",
    moduleIds: ["m11", "m13-gov", "m13-eng"],
    kind: "official",
    title: "Promptfoo Docs",
    sourceUrl: "https://www.promptfoo.dev/docs/intro/",
    access: "official",
    notes: "",
  },
  {
    id: "official-ragas-docs",
    moduleIds: ["m12", "m13-gov", "m13-eng"],
    kind: "official",
    title: "Ragas Documentation",
    sourceUrl: "https://docs.ragas.io/",
    access: "official",
    notes: "",
  },
  {
    id: "official-eu-ai-act-art14",
    moduleIds: ["m11", "m13-gov"],
    kind: "official",
    title: "EU AI Act Art.14 human oversight",
    sourceUrl: "https://artificialintelligenceact.eu/article/14/",
    access: "official",
    fetch: "link-only",
    notes: "HITL 法规索引",
  },
];
for (const c of curated) add(c);

const lectureBooks = {
  m1: ["beyond-vibe-coding", "ai-engineering-chip-huyen", "paper-lets-verify-step-by-step"],
  m2: ["paper-opendev-terminal-agents", "paper-graph-rag-survey", "hands-on-llms"],
  m3: ["beyond-vibe-coding", "building-genai-fastapi", "database-internals"],
  m4: ["ai-agents-in-action", "building-apps-ai-agents", "generative-ai-design-patterns"],
  m5: ["sonarsource-7-habits-ai-coding", "iasalut-ai-code-good-practice", "paper-lets-verify-step-by-step"],
  m6: ["sonarsource-7-habits-ai-coding", "paper-llm-as-a-judge", "paper-sleeper-agents"],
  m7: ["beyond-vibe-coding", "designing-ml-systems", "ai-powered-bi"],
  m8: ["paper-opendev-terminal-agents", "building-apps-ai-agents", "ai-agents-in-action"],
  m9: ["the-vibe-coders-handbook-2026", "database-internals", "building-genai-fastapi"],
  m10: ["the-vibe-coders-handbook-2026", "beyond-vibe-coding", "storytelling-with-data"],
  m11: ["building-apps-ai-agents", "ai-agents-in-action", "ai-engineering-chip-huyen", "generative-ai-design-patterns"],
  m12: ["paper-graph-rag-survey", "database-internals", "building-apps-ai-agents", "hands-on-llms", "paper-lets-verify-step-by-step"],
  "m13-gov": ["iasalut-ai-code-good-practice", "paper-llm-as-a-judge", "paper-sleeper-agents", "paper-code-comprehension-auditing"],
  "m13-eng": ["ai-engineering-chip-huyen", "sonarsource-7-habits-ai-coding", "database-internals", "building-genai-fastapi", "paper-opendev-terminal-agents"],
};

for (const [mid, ids] of Object.entries(lectureBooks)) {
  for (const bid of ids) {
    const b = books[bid];
    if (!b) {
      add({
        id: `book-${bid}`,
        moduleIds: [mid],
        kind: "book",
        title: bid,
        sourceUrl: "https://github.com/MinhNguyenDS/AI-pdf-books",
        access: "commercial-book",
        fetch: "link-only",
        notes: "missing book meta",
      });
      continue;
    }
    const pdf = arxivFromBook(b);
    const isPaper = bid.startsWith("paper-") || b.category === "Papers & Lectures";
    if (isPaper && pdf) {
      const abs = pdf.replace("/pdf/", "/abs/").replace(/\.pdf$/, "");
      add({
        id: bid,
        moduleIds: [mid],
        kind: "paper",
        title: b.title,
        sourceUrl: abs,
        downloadUrl: pdf,
        access: "oa",
        notes: b.courseApplication || "",
      });
    } else if (
      b.externalUrl &&
      /\.pdf($|\?)/i.test(b.externalUrl) &&
      /sonarsource|iasalut|arxiv/i.test(b.externalUrl)
    ) {
      add({
        id: bid,
        moduleIds: [mid],
        kind: "paper",
        title: b.title,
        sourceUrl: b.externalUrl,
        downloadUrl: b.externalUrl,
        access: "oa",
        notes: "vendor OA PDF",
      });
    } else {
      const url =
        b.externalUrl ||
        (b.repoPath
          ? `https://github.com/MinhNguyenDS/AI-pdf-books/blob/main/${encodeURI(b.repoPath)}`
          : "https://github.com/MinhNguyenDS/AI-pdf-books");
      add({
        id: bid,
        moduleIds: [mid],
        kind: "book",
        title: b.title,
        sourceUrl: url,
        access: "commercial-book",
        fetch: "link-only",
        notes: b.courseApplication || "商业书外链",
      });
    }
  }
}

add({
  id: "paper-codex-humaneval",
  moduleIds: ["m1", "m5"],
  kind: "paper",
  title: "Evaluating LLMs Trained on Code (HumanEval)",
  sourceUrl: "https://arxiv.org/abs/2107.03374",
  downloadUrl: "https://arxiv.org/pdf/2107.03374.pdf",
  access: "oa",
  notes: "DoD / pass@k",
});
add({
  id: "paper-ai-coding-scientific-2410",
  moduleIds: ["m5", "m7"],
  kind: "paper",
  title: "AI for scientific coding (2410.02156)",
  sourceUrl: "https://arxiv.org/abs/2410.02156",
  downloadUrl: "https://arxiv.org/pdf/2410.02156.pdf",
  access: "oa",
  notes: "extra OA",
});

const kbRoot = join(root, "src", "server", "data", "lectures", "_source-kb");
mkdirSync(kbRoot, { recursive: true });
writeFileSync(
  join(kbRoot, "seed.json"),
  JSON.stringify({ version: "2026.12", entries }, null, 2)
);
console.log("Wrote seed.json entries=", entries.length);
