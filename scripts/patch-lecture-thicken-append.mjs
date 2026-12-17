#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const lectures = path.join(root, "src", "server", "data", "lectures");

const appends = {
  "m06-async-pr-bugbot/08-worked-examples-and-prompts.md": `

:::concept{id="m6-concept-ce-triage-drill"}
::::slot{type="narrative"}
### Coding Everything · 分诊演练模板（CE_THICKEN）

| 告警 | 分级 | 人动作 |
|---|---|---|
| 用户输入拼进 logger | 真高危 | 阻断合并，修转义/结构化字段 |
| 建议改变量名为 camelCase | 可延后 | 记入风格债，本 PR 不改 |
| 要求删除现有 mutex | 有害误报 | 驳回并写理由，对照 ADR |

\`\`\`bash
git diff --shortstat origin/main...HEAD
rg -n "(ghp_|sk-|PRIVATE KEY)" $(git diff --name-only origin/main...HEAD) && exit 1
\`\`\`

外脑：\`BUGBOT_REVIEW_CHECKLIST.md\` · 链接库 \`_source-kb/m6/links.md\`
::::
:::
`,
  "m07-roi-architect-brain/08-worked-examples-and-prompts.md": `

:::concept{id="m7-concept-ce-dyno-subtraction"}
::::slot{type="narrative"}
### Coding Everything · 测功机口述与换代减法（CE_THICKEN）

**Bad**：\`统计本周 AI 多写了多少行，证明效率翻倍。\`

**Good**：\`导出近 14 天 MTTV、部署返工率、首轮门禁通过率与单任务 Token；对 Top3 耦合文件写 ADR；列出换代后可废弃的 CoT 拐杖规则。\`

\`\`\`bash
git log --since="14 days ago" --name-only --pretty=format:"" | sort | uniq -c | sort -nr | head
\`\`\`

冷却脱 AI：口述四真指标与一条减法规则。外脑：\`ADR-ROI-BASELINE.md\` · \`_source-kb/m7/links.md\`
::::
:::
`,
  "m10-aesthetics-craft/06-case-clinic-and-patterns.md": `

:::concept{id="m10-concept-ce-anti-slop"}
::::slot{type="narrative"}
### CASE · 紫蓝 Bento 低对比「AI Slop」翻车（CE_THICKEN）

- **起点**：Agent 默认紫靛渐变 + slate-400 小字；缺 empty/error 态。
- **产物**：Token 表（正文对比 ≥4.5:1）+ 三态 DoD + 反 Slop \`.mdc\` 导出外脑。
- **验真**：

\`\`\`bash
# 课堂以清单勾选 + 截图对照（axe / 对比度工具）
echo "contrast>=4.5 focus-visible loading/empty/error"
\`\`\`

- **诚实边界**：审美终裁在人；规则锁边界不锁创意路径。外脑：\`anti-ai-slop.mdc\` · \`_source-kb/m10/links.md\`
::::
:::
`,
  "m11-agent-blueprint-hitl/08-worked-examples-and-prompts.md": `

:::concept{id="m11-concept-ce-signoff"}
::::slot{type="narrative"}
### Coding Everything · HITL 签收演练（CE_THICKEN）

**Bad**：\`直接上多轮 ReAct Agent 报销分流，不用人工审批。\`

**Good**：\`按选型阶梯先 Workflow；Data PRD + Prompt PRD；HITL 审批表与 EU Art.14 签收；声明蓝图≠已上线系统。\`

外脑：\`agent-blueprint-signoff.md\` · \`_source-kb/m11/links.md\`
::::
:::
`,
  "m12-runtime-rag-acl/08-worked-examples-and-prompts.md": `

:::concept{id="m12-concept-ce-acl-loop"}
::::slot{type="narrative"}
### Coding Everything · ACL→生成→引用三环（CE_THICKEN）

**Bad**：\`先全库召回再过滤租户。\`

**Good**：\`set_config 租户 → RESTRICTIVE RLS → 再生成；无证据则拒答；Citation 可点回片段。\`

外脑：\`kb-m12-acl-prefilter-contract.md\` · \`_source-kb/m12/links.md\`
::::
:::
`,
  "m13-gov-trajectory-capstone/08-worked-examples-and-prompts.md": `

:::concept{id="m13gov-concept-ce-nogo"}
::::slot{type="narrative"}
### Coding Everything · No-Go 与诚实边界（CE_THICKEN）

绿 Demo ≠ 达标。评测集须含红队；人保留 No-Go。声明：**预制轨迹 ≠ 生产实测**。

外脑：\`gov-signoff-boundary.md\` · \`_source-kb/m13-gov/links.md\`
::::
:::
`,
  "m13-eng-production-capstone/08-worked-examples-and-prompts.md": `

:::concept{id="m13eng-concept-ce-replay"}
::::slot{type="narrative"}
### Coding Everything · Failure-to-Replay 与测功机结业（CE_THICKEN）

命令退出码验收 OIDC/混沌/Replay；手册写回 \`capstone-eng-handoff.md\`。冷却脱 AI 口述降级路径。

外脑：\`_source-kb/m13-eng/links.md\`
::::
:::
`,
  "m01-intent-blueprint/06-case-clinic-and-patterns.md": `

:::concept{id="m1-concept-ce-guards"}
::::slot{type="narrative"}
### Coding Everything · Guardrails 后人拍板（CE_THICKEN）

不可执行 DoD（「功能正常」）一律打回。人勾选 Guardrails 后再跳 Lab。外脑：\`PLAN_SPEC_TEMPLATE.md\` · \`_source-kb/m1/links.md\`
::::
:::
`,
  "m02-context-noise/06-case-clinic-and-patterns.md": `

:::concept{id="m2-concept-ce-budget"}
::::slot{type="narrative"}
### Coding Everything · Token 预算=费用上限（CE_THICKEN）

index.md + ignore 切片；handoff 摘要写回外脑。链接：\`_source-kb/m2/links.md\`
::::
:::
`,
  "m03-indie-product-ship/06-case-clinic-and-patterns.md": `

:::concept{id="m3-concept-ce-forged-body"}
::::slot{type="narrative"}
### Coding Everything · 伪造 body 负向验真（CE_THICKEN）

Webhook 签名失败必须 401/403；幂等键防重放。人不可委派信任边界。\`_source-kb/m3/links.md\`
::::
:::
`,
  "m04-rules-mcp-guardrails/06-case-clinic-and-patterns.md": `

:::concept{id="m4-concept-ce-no-cot-mdc"}
::::slot{type="narrative"}
### Coding Everything · 不锁思考路径（CE_THICKEN）

禁止把 CoT 话术写进 \`.mdc\`；换代做减法；HITL 写操作。外脑：\`SOCRATIC_PACK.md\` · \`_source-kb/m4/links.md\`
::::
:::
`,
  "m05-dod-self-healing/06-case-clinic-and-patterns.md": `

:::concept{id="m5-concept-ce-dyno"}
::::slot{type="narrative"}
### Coding Everything · 双半区测功机（CE_THICKEN）

tests 只读；2–3 轮熔断；新旧模型同题回归。外脑：\`kb-m5-dod-anti-cheat.md\` · \`_source-kb/m5/links.md\`
::::
:::
`,
  "m08-long-horizon-harness/06-case-clinic-and-patterns.md": `

:::concept{id="m8-concept-ce-artefacts"}
::::slot{type="narrative"}
### Coding Everything · Harness 外脑文件（CE_THICKEN）

写回 \`init.sh\` / \`feature_list.json\`；失忆删待办=无追踪。\`_source-kb/m8/links.md\`
::::
:::
`,
  "m09-vibe-fullstack-map/06-case-clinic-and-patterns.md": `

:::concept{id="m9-concept-ce-whitebox"}
::::slot{type="narrative"}
### Coding Everything · 三层白盒（CE_THICKEN）

UI/API/DB 分权；CORS 反绕过；环境预检写回。\`_source-kb/m9/links.md\`
::::
:::
`,
};

let n = 0;
for (const [rel, block] of Object.entries(appends)) {
  const p = path.join(lectures, rel);
  let c = fs.readFileSync(p, "utf8");
  if (c.includes("CE_THICKEN")) {
    console.log("skip", rel);
    continue;
  }
  fs.writeFileSync(p, c.trimEnd() + block, "utf8");
  console.log("ok", rel);
  n++;
}
console.log("appended", n);
