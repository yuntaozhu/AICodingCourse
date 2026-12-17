#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const lectures = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "src/server/data/lectures"
);

const MODS = {
  "m01-intent-blueprint": { mid: "m1", hook: "m1-hook-feedback-crash", next: "M2 上下文切片", kb: "PLAN_SPEC_TEMPLATE.md" },
  "m02-context-noise": { mid: "m2", hook: "m2-hook-context-rot", next: "M3 信任边界 / M4 Rules", kb: "CONTEXT_HANDOFF_SUMMARY.md" },
  "m03-indie-product-ship": { mid: "m3", hook: "m3-hook-70-cliff", next: "M4 MCP 与规则", kb: "WEBHOOK_LAUNCH_CHECKLIST.md" },
  "m04-rules-mcp-guardrails": { mid: "m4", hook: "m4-hook-always-apply", next: "M5 DoD 验真", kb: "SOCRATIC_PACK.md" },
  "m05-dod-self-healing": { mid: "m5", hook: "m5-hook-reward-hacking", next: "M6 独立评审", kb: "kb-m5-dod-anti-cheat.md" },
  "m06-async-pr-bugbot": { mid: "m6", hook: "m6-hook-large-pr", next: "M7 ROI 真指标", kb: "BUGBOT_REVIEW_CHECKLIST.md" },
  "m07-roi-architect-brain": { mid: "m7", hook: "m7-hook-loc-vanity", next: "M8 长程 Harness", kb: "ADR-ROI-BASELINE.md" },
  "m08-long-horizon-harness": { mid: "m8", hook: "m8-hook-round15", next: "M11 Agent 蓝图 / M13-Eng", kb: "feature_list.json" },
  "m09-vibe-fullstack-map": { mid: "m9", hook: "m9-hook-vanishing", next: "M3 产品切片 / M10 审美", kb: "WHITEBOX_ENV_PREFLIGHT.md" },
  "m10-aesthetics-craft": { mid: "m10", hook: "m10-hook-ai-slop", next: "M11 蓝图输入规格", kb: "anti-ai-slop.mdc" },
  "m11-agent-blueprint-hitl": { mid: "m11", hook: "m11-hook-over-agentic", next: "M12 运行时 KB", kb: "agent-blueprint-signoff.md" },
  "m12-runtime-rag-acl": { mid: "m12", hook: "m12-hook-post-filter", next: "M13-Gov / Eng Capstone", kb: "kb-m12-acl-prefilter-contract.md" },
  "m13-gov-trajectory-capstone": { mid: "m13-gov", hook: "m13-gov-hook-green-demo", next: "M13-Eng 生产结业", kb: "gov-signoff-boundary.md" },
  "m13-eng-production-capstone": { mid: "m13-eng", hook: "m13-eng-hook-avalanche", next: "结业外脑手册复用", kb: "capstone-eng-handoff.md" },
};

// Resolve real hook ids from overview
function realHook(folder) {
  const ov = fs.readFileSync(path.join(lectures, folder, "00-overview-and-prior.md"), "utf8");
  const m = ov.match(/:::hook\{id="([^"]+)"/);
  return m ? m[1] : null;
}

let n = 0;
for (const [folder, meta] of Object.entries(MODS)) {
  const fp = path.join(lectures, folder, "11-cross-module-synthesis-and-extensions.md");
  let c = fs.readFileSync(fp, "utf8");
  if (c.includes("CE_SYNTHESIS_KB")) continue;
  const hook = realHook(folder) || meta.hook;
  const block = `

:::concept{id="${meta.mid.replace(/-/g, "")}-concept-ce-synthesis" requiresPriorHookId="${hook}"}
::::slot{type="narrative"}
### Coding Everything · 串讲收口与源知识库（CE_SYNTHESIS_KB）

- **下游衔接**：${meta.next}
- **外脑 artefact**：\`${meta.kb}\`
- **源知识库**：\`src/server/data/lectures/_source-kb/${meta.mid}/links.md\`（付费论文/商业书仅 URL；OA/官方/GitHub 可本地打开）
- **冷却脱 AI**：合上提示词，口述本模块主攻闸门、一条可跑验真命令、一件必须人拍板事项

刷新知识库：\`node scripts/build-module-source-kb-seed.mjs && node scripts/fetch-module-source-kb.mjs\`
::::

::::slot{type="extension" audience="all"}
把本模块 \`links.md\` 里至少 1 条官方文或 OA 论文对照读完，在个人外脑记 3 条可迁移规则（禁止抄 CoT 进 \`.mdc\`）。
::::
:::
`;
  fs.writeFileSync(fp, c.trimEnd() + block + "\n", "utf8");
  n++;
}
console.log("patched 11 chapters", n);
