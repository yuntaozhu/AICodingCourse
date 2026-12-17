#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const lectures = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "src/server/data/lectures"
);

const patches = [
  {
    file: "m05-dod-self-healing/08-worked-examples-and-prompts.md",
    marker: "CE_DYNO_HALF",
    hook: null,
    block: (hook) => `

:::concept{id="m5-concept-ce-dyno-half" requiresPriorHookId="${hook}"}
::::slot{type="narrative"}
### Coding Everything · 双半区测功机演练（${"CE_DYNO_HALF"}）

同题分别用「旧模型配置」与「新模型配置」跑冻结测试套件：

1. 半区 A：仅改 \`src/\`，\`tests/\` 只读，记录 exit code 与失败指纹
2. 半区 B：换代后重复；对比是否靠改断言「作弊过关」
3. 连续 2–3 轮同错 → 熔断，输出 Diff 摘要交人拍板

\`\`\`bash
npx tsc --noEmit && npm test
git diff --stat -- tests/ && test -z "$(git diff --name-only -- tests/)"
\`\`\`

外脑：\`kb-m5-dod-anti-cheat.md\` · \`_source-kb/m5/links.md\`（含 HumanEval / Let's Verify OA PDF）
::::
:::
`,
  },
  {
    file: "m07-roi-architect-brain/08-worked-examples-and-prompts.md",
    marker: "CE_ROUTING_TABLE",
    hook: null,
    block: (hook) => `

:::concept{id="m7-concept-ce-routing-table" requiresPriorHookId="${hook}"}
::::slot{type="narrative"}
### Coding Everything · 路由表与 ADR 最小模板（${"CE_ROUTING_TABLE"}）

| 任务类 | 模型层 | 前缀冻结 | 禁止 |
|---|---|---|---|
| 字段抽取 / 分类 | 轻量 | System+Schema 置顶 | 时间戳进前缀 |
| 跨文件架构审查 | 旗舰 | 仅 3 文件索引 | 整仓塞上下文 |
| 换代回归 | 双半区同题 | 固定评测集 | 用 LOC 当通过标准 |

\`\`\`markdown
# ADR-00X · 模块 X 解耦
- 背景：14 天返工热点
- 决策：抽出 Strategy 接口，AI 只改 adapter 文件
- 后果：换模型时只改路由表，不改业务
- 验真：tsc / test / 返工率周报
\`\`\`

外脑：\`ADR-ROI-BASELINE.md\` · \`_source-kb/m7/links.md\`
::::
:::
`,
  },
];

for (const p of patches) {
  const fp = path.join(lectures, p.file);
  let c = fs.readFileSync(fp, "utf8");
  if (c.includes(p.marker)) {
    console.log("skip", p.file);
    continue;
  }
  const folder = p.file.split("/")[0];
  const ov = fs.readFileSync(
    path.join(lectures, folder, "00-overview-and-prior.md"),
    "utf8"
  );
  const hook = ov.match(/:::hook\{id="([^"]+)"/)[1];
  fs.writeFileSync(fp, c.trimEnd() + p.block(hook) + "\n", "utf8");
  console.log("ok", p.file);
}
