#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const lectures = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "src/server/data/lectures"
);

const targets = [
  {
    folder: "m06-async-pr-bugbot",
    mid: "m6",
    chap01: `
:::concept{id="m6-concept-ce-arch-merge" requiresPriorHookId="HOOK"}
::::slot{type="narrative"}
### Coding Everything · 架构页收口（CE_ARCH_01）

- **闸门**：③ 合并权 · ④ 独立评审轨迹
- **对照 Diff 必问**：本切片是否单 Issue？Log 是否结构化？密钥扫描是否绿？
- **验真**：\`git diff --shortstat\` + 密钥 \`rg\`；外脑 \`BUGBOT_REVIEW_CHECKLIST.md\`
- **源知识库**：\`_source-kb/m6/\`（LLM-as-Judge / Sleeper Agents OA PDF）
::::
:::
`,
    chap09: `
:::concept{id="m6-concept-ce-drill-cooldown" requiresPriorHookId="HOOK09"}
::::slot{type="narrative"}
### Coding Everything · 冷却口述卡（CE_DRILL_09）

合上 AI，60 秒口述：
1. 为何自审自是黑盒？
2. 真高危 / 建议 / 有害误报各举一例
3. 一条禁止合入 main 的命令级检查

通过标准：能点名 \`ASYNC_AGENT_PR_HANDOFF.md\` 与 \`_source-kb/m6/links.md\` 各一处用途。
::::
:::
`,
  },
  {
    folder: "m07-roi-architect-brain",
    mid: "m7",
    chap01: `
:::concept{id="m7-concept-ce-arch-roi" requiresPriorHookId="HOOK"}
::::slot{type="narrative"}
### Coding Everything · Strategy 解耦收口（CE_ARCH_01）

- **闸门**：② 真指标验真 · ③ KPI/ADR 拍板
- **禁止**：用 LOC / 补全采纳率当 ROI
- **验真**：14 天耦合热点 \`git log\` + MTTV/返工率看板
- **换代减法**：列出可废弃 CoT 拐杖；外脑 \`ADR-ROI-BASELINE.md\` · \`_source-kb/m7/\`
::::
:::
`,
    chap09: `
:::concept{id="m7-concept-ce-drill-cooldown" requiresPriorHookId="HOOK09"}
::::slot{type="narrative"}
### Coding Everything · 冷却口述卡（CE_DRILL_09）

口述四真指标、一条换代减法规则、为何外脑/ADR 才是资产。对照 \`_source-kb/m7/links.md\` 与 DORA 条目。
::::
:::
`,
  },
  {
    folder: "m10-aesthetics-craft",
    mid: "m10",
    chap01: `
:::concept{id="m10-concept-ce-arch-tokens" requiresPriorHookId="HOOK"}
::::slot{type="narrative"}
### Coding Everything · 视觉契约收口（CE_ARCH_01）

- **闸门**：① 输入规格 · ② WCAG/三态验真
- **三态 DoD**：loading / empty / error 缺一不可
- **验真**：对比度 ≥4.5:1 + focus-visible；外脑 \`anti-ai-slop.mdc\`
- **源知识库**：Google 白皮书 PDF 在 \`_source-kb/m10/papers/\`
::::
:::
`,
    chap09: `
:::concept{id="m10-concept-ce-drill-cooldown" requiresPriorHookId="HOOK09"}
::::slot{type="narrative"}
### Coding Everything · 冷却口述卡（CE_DRILL_09）

脱 AI 口述：反 Slop 三条禁令、三态清单、审美终裁为何不能委派。打开 \`_source-kb/m10/links.md\` 点名白皮书用途一句。
::::
:::
`,
  },
];

function hookFrom(fileContent, preferSelfCheck = false) {
  if (preferSelfCheck) {
    const m = fileContent.match(/:::hook\{id="([^"]*self[^"]*)"/i);
    if (m) return m[1];
  }
  const m = fileContent.match(/:::hook\{id="([^"]+)"/);
  return m ? m[1] : null;
}

for (const t of targets) {
  const dir = path.join(lectures, t.folder);
  const ov = fs.readFileSync(path.join(dir, "00-overview-and-prior.md"), "utf8");
  const mainHook = hookFrom(ov);

  const f01 = path.join(dir, "01-architecture-and-diff.md");
  let c01 = fs.readFileSync(f01, "utf8");
  if (!c01.includes("CE_ARCH_01")) {
    fs.writeFileSync(
      f01,
      c01.trimEnd() + t.chap01.replace(/HOOK/g, mainHook) + "\n",
      "utf8"
    );
    console.log("01", t.folder);
  }

  const f09 = path.join(dir, "09-self-assessment-and-drills.md");
  let c09 = fs.readFileSync(f09, "utf8");
  const h09 = hookFrom(c09, true) || mainHook;
  if (!c09.includes("CE_DRILL_09")) {
    // chapter 09 often has its own hook — concepts must use that hook if present
    fs.writeFileSync(
      f09,
      c09.trimEnd() + t.chap09.replace(/HOOK09/g, h09).replace(/HOOK/g, h09) + "\n",
      "utf8"
    );
    console.log("09", t.folder);
  }
}
