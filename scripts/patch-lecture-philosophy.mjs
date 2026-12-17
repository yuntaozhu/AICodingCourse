#!/usr/bin/env node
/**
 * Inject Coding Everything control-console blocks into each module's 00/07/10.
 * Idempotent: skips if marker CE_CONTROL_CONSOLE already present.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const lectures = path.join(root, "src", "server", "data", "lectures");

const MARKER = "CE_CONTROL_CONSOLE";

/** @type {Record<string, { folder: string; gates: string; decide: string[]; verify: string[]; kbFiles: string[]; crosscut: string }>} */
const MODS = {
  m1: {
    folder: "m01-intent-blueprint",
    gates: "①意图与权限 · ③决策与审批",
    decide: ["Scope / Guardrails 终裁", "不可执行 DoD 一律打回", "合并前人工签收 Plan"],
    verify: ["npx tsc --noEmit", "npm test", "git diff --stat"],
    kbFiles: ["PLAN_SPEC_TEMPLATE.md", "_source-kb/m1/links.md"],
    crosscut: "规格=方向盘；只锁边界与验收，不锁思考路径。",
  },
  m2: {
    folder: "m02-context-noise",
    gates: "①意图与权限",
    decide: ["Token/费用预算上限", "index.md 与 ignore 切片边界", "handoff 摘要是否可写回外脑"],
    verify: ["统计 @ 文件总 Token 估算", "核对 .cursorignore 生效"],
    kbFiles: ["CONTEXT_HANDOFF_SUMMARY.md", "_source-kb/m2/links.md"],
    crosscut: "高信噪上下文=权限与意图输入，非塞越多越好。",
  },
  m3: {
    folder: "m03-indie-product-ship",
    gates: "①意图与权限 · ②反馈与验真",
    decide: ["信任边界（Webhook 签名）", "幂等键策略", "上线六项中人不可委派项"],
    verify: ["伪造 body 负向验真", "并发重试唯一锁", "npx tsc --noEmit"],
    kbFiles: ["WEBHOOK_LAUNCH_CHECKLIST.md", "_source-kb/m3/links.md"],
    crosscut: "人守信任边界；伪造请求必须红灯。",
  },
  m4: {
    folder: "m04-rules-mcp-guardrails",
    gates: "①意图与权限 · ③决策与审批",
    decide: ["alwaysApply 规则是否投毒", "MCP 写操作 HITL", "换代时可删的拐杖规则"],
    verify: ["规则冲突审计", "MCP 最小特权核对"],
    kbFiles: ["SOCRATIC_PACK.md", "_source-kb/m4/links.md"],
    crosscut: "换代减法：不把 CoT 话术写进 .mdc；经验固化为边界与验收。",
  },
  m5: {
    folder: "m05-dod-self-healing",
    gates: "②反馈与验真",
    decide: ["测试冻结只读", "2–3 轮熔断后停机", "双半区测功机是否换代回归"],
    verify: ["npm test（断言不可被改）", "独立 verify 脚本 exit code"],
    kbFiles: ["kb-m5-dod-anti-cheat.md", "_source-kb/m5/links.md"],
    crosscut: "双半区测功机：新旧模型同题回归；冷却后脱 AI 口述边界。",
  },
  m6: {
    folder: "m06-async-pr-bugbot",
    gates: "③决策与审批 · ④追踪与理解",
    decide: ["合并权", "真缺陷 vs 误报分诊", "禁止巨型无人 PR 入主线"],
    verify: ["git diff --shortstat", "密钥扫描 rg", "独立会话审查清单"],
    kbFiles: ["BUGBOT_REVIEW_CHECKLIST.md", "ASYNC_AGENT_PR_HANDOFF.md", "_source-kb/m6/links.md"],
    crosscut: "自审自=黑盒；独立评审上下文才是闸④证据。",
  },
  m7: {
    folder: "m07-roi-architect-brain",
    gates: "②反馈与验真 · ③决策与审批",
    decide: ["KPI 禁用虚荣 LOC", "ADR 是否立项", "换代减法保留/废弃规则"],
    verify: ["MTTV / 返工率看板查询", "git log 耦合热点"],
    kbFiles: ["ADR-ROI-BASELINE.md", "_source-kb/m7/links.md"],
    crosscut: "换代减法 / 快慢变量：外脑与 ADR 才是资产，非代码行数。",
  },
  m8: {
    folder: "m08-long-horizon-harness",
    gates: "④追踪与理解",
    decide: ["feature_list 单项推进", "worktree 隔离", "handoff 哈希链是否完整"],
    verify: ["feature_list.json 校验", "init.sh 可复跑", "worktree 冲突检查"],
    kbFiles: ["init.sh", "feature_list.json", "_source-kb/m8/links.md"],
    crosscut: "跨会话状态机；失忆删待办=无追踪。执行介质跃迁须声明边界。",
  },
  m9: {
    folder: "m09-vibe-fullstack-map",
    gates: "①意图与权限 · ④追踪与理解",
    decide: ["UI/API/DB 责任切分", "CORS 反绕过", "环境预检是否通过"],
    verify: ["SET LOCAL 事务回滚验证", "五步报错解码", "环境预检脚本"],
    kbFiles: ["WHITEBOX_ENV_PREFLIGHT.md", "_source-kb/m9/links.md"],
    crosscut: "盲修报错=让渡理解；白盒三层分权。",
  },
  m10: {
    folder: "m10-aesthetics-craft",
    gates: "①意图与权限 · ②反馈与验真",
    decide: ["视觉规格终裁", "反 AI Slop 规则是否入库", "三态 DoD 是否全绿"],
    verify: ["对比度/WCAG 检查命令", "三态 UI 对照"],
    kbFiles: ["anti-ai-slop.mdc", "kb-m10-anti-ai-slop-spec.md", "_source-kb/m10/links.md"],
    crosscut: "视觉规格=控制台输入契约。",
  },
  m11: {
    folder: "m11-agent-blueprint-hitl",
    gates: "③决策与审批",
    decide: ["选型阶梯（勿过度 Agent）", "HITL / EU Art.14 签收", "蓝图≠已上线系统"],
    verify: ["签收表字段齐全", "Pilot 决策树走通"],
    kbFiles: ["agent-blueprint-signoff.md", "_source-kb/m11/links.md"],
    crosscut: "无代码也守主权；预制蓝图诚实边界。",
  },
  m12: {
    folder: "m12-runtime-rag-acl",
    gates: "①意图与权限 · ②反馈与验真",
    decide: ["ACL 预过滤先于生成", "跨租户探针是否红灯", "Citation 是否可追溯"],
    verify: ["跨租户拒答 Eval", "RLS set_config 验证"],
    kbFiles: ["kb-m12-acl-prefilter-contract.md", "_source-kb/m12/links.md"],
    crosscut: "先过滤再生成；第二外脑生产面。",
  },
  "m13-gov": {
    folder: "m13-gov-trajectory-capstone",
    gates: "②反馈与验真 · ③决策与审批",
    decide: ["No-Go 驳回权", "评测集是否覆盖红队", "绿 Demo≠达标"],
    verify: ["promptfoo 退出码", "Signoff 清单"],
    kbFiles: ["gov-signoff-boundary.md", "_source-kb/m13-gov/links.md"],
    crosscut: "诚实边界：预制轨迹 ≠ 生产实测。",
  },
  "m13-eng": {
    folder: "m13-eng-production-capstone",
    gates: "②反馈与验真 · ④追踪与理解",
    decide: ["OIDC/混沌降级策略", "Failure-to-Replay 是否可复现", "结业手册是否写回外脑"],
    verify: ["混沌演练退出码", "Replay 哈希链", "Typst/手册导出"],
    kbFiles: ["capstone-eng-handoff.md", "_source-kb/m13-eng/links.md"],
    crosscut: "双半区测功机结业；Demo→生产雪崩防控；冷却脱 AI 复测。",
  },
};

function overviewBlock(mid, cfg) {
  return `
> <!-- ${MARKER} -->
> **Coding Everything 控制台**：主攻闸门 **${cfg.gates}**。${cfg.crosscut}
> - 人必须拍板：${cfg.decide.join("；")}
> - 可跑验真：\`${cfg.verify.join("` · `")}\`
> - 外脑写回：${cfg.kbFiles.map((f) => `\`${f}\``).join("、")}
> - 源知识库链接索引：\`src/server/data/lectures/_source-kb/${mid}/links.md\`（付费论文/商业书仅外链）
`;
}

function handoffBlock(mid, cfg) {
  return `

### Coding Everything · 外脑写回与人拍板（${MARKER}）

- **人不可委派**：${cfg.decide.map((d) => `\`${d}\``).join("、")}
- **本模块外脑/artefact 文件名**：${cfg.kbFiles.map((f) => `\`${f}\``).join("、")}
- **源知识库**：见 \`_source-kb/${mid}/links.md\` 与 \`MANIFEST.json\`（OA/官方可本地打开；商业书与付费论文仅 URL）
`;
}

function runbookBlock(mid, cfg) {
  return `

### Coding Everything · 验真与冷却复测（${MARKER}）

- **主攻闸门**：${cfg.gates}
- **可跑验真命令**（禁止「功能正常」空话）：
\`\`\`bash
${cfg.verify.map((c) => `# ${c}`).join("\n")}
\`\`\`
- **冷却后脱 AI**：合上提示词，60 秒口述本模块边界与至少一条 exit-code 命令。
- **横切**：${cfg.crosscut}
- **外脑**：${cfg.kbFiles.map((f) => `\`${f}\``).join("、")} · 链接库 \`_source-kb/${mid}/links.md\`
`;
}

let patched = 0;
for (const [mid, cfg] of Object.entries(MODS)) {
  const dir = path.join(lectures, cfg.folder);

  // 00 overview — insert after first H1 blockquote or after title line
  const f00 = path.join(dir, "00-overview-and-prior.md");
  let c00 = fs.readFileSync(f00, "utf8");
  if (!c00.includes(MARKER)) {
    const m = c00.match(/^# .+\n\n(> \*\*模块核心问题\*\*[^\n]*\n)/m);
    if (m) {
      c00 = c00.replace(m[0], m[0] + overviewBlock(mid, cfg) + "\n");
    } else {
      c00 = c00.replace(
        /^# .+$/m,
        (line) => `${line}\n${overviewBlock(mid, cfg)}`
      );
    }
    fs.writeFileSync(f00, c00, "utf8");
    patched++;
  }

  const f07 = path.join(dir, "07-instructor-and-handoff.md");
  let c07 = fs.readFileSync(f07, "utf8");
  if (!c07.includes(MARKER)) {
    // insert before closing :::: of first narrative or before ::::slot{type="fact"
    if (c07.includes('::::slot{type="fact"')) {
      c07 = c07.replace(
        '::::slot{type="fact"',
        handoffBlock(mid, cfg) + "\n::::slot{type=\"fact\""
      );
    } else {
      c07 += handoffBlock(mid, cfg);
    }
    fs.writeFileSync(f07, c07, "utf8");
    patched++;
  }

  const f10 = path.join(dir, "10-production-runbook-and-checklist.md");
  let c10 = fs.readFileSync(f10, "utf8");
  if (!c10.includes(MARKER)) {
    if (c10.includes('::::slot{type="fact"')) {
      c10 = c10.replace(
        '::::slot{type="fact"',
        runbookBlock(mid, cfg) + "\n::::slot{type=\"fact\""
      );
    } else {
      c10 += runbookBlock(mid, cfg);
    }
    fs.writeFileSync(f10, c10, "utf8");
    patched++;
  }
}

console.log("patched files", patched);
