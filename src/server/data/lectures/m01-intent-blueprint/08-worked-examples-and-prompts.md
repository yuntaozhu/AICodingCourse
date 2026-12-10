---
moduleId: m1
chapterTitle: "08 · 对话实录、终端演练与提示模板"
---

:::concept{id="m1-concept-worked-dialogue" requiresPriorHookId="m1-hook-feedback-crash"}
::::slot{type="narrative"}
### 完整对话对比实录：Bad Prompt vs 受控契约指令

#### 回合对比：未设限的“许愿指令” vs 四段式受控蓝图
- **失败指令（Bad Prompt）**：
  > `给企业工单系统加个反馈弹窗并存库，做好报错处理。`
  - **AI 实际越界动作**：新建了未经授权的 ORM 工具包，把提交接口绕过登录校验直接放行，还顺手修改了全局表单按钮颜色。
- **受控蓝图（Good Blueprint）**：
  > `Context: 仅读取 @src/server/routes/tickets.ts @src/db/schema.ts；Intent: 新增反馈入参校验(正文>=10字)与 429 拦截；Guardrails: 严禁修改 src/server/middleware/auth.ts 与 package.json；DoD: npx tsc --noEmit 退出码为 0 且 git diff 仅含上述 2 文件。`
  - **AI 收敛输出**：只返回 2 个目标文件 Diff，清晰区分 400 与 429 状态，未引入任何第三方包。

### 真实终端执行演练与预期输出

```bash
# Step 1: Plan 审核后仅允许 AI 编辑白名单文件，检查影响清单
$ git diff --stat
 src/db/schema.ts             | 14 ++++++++++++++
 src/server/routes/tickets.ts | 28 +++++++++++++++++++++++++---
 2 files changed, 42 insertions(+), 3 deletions(-)

# Step 2: 客观门禁验收退出码
$ npx tsc --noEmit
(exit code 0)
```
::::

::::slot{type="fact" ttlDays="90"}
- 在工作区实操时，优先将稳定不变的校验指令和路径白名单放入项目规则或脚本，避免每次重新口头提醒大模型。
::::
:::

:::concept{id="m1-concept-preset-playbooks" requiresPriorHookId="m1-hook-feedback-crash"}
::::slot{type="narrative"}
### 本模块可直接复制的工程配置与调试速查

#### 可参考 Cursor 规则模板：`00-project-dna.mdc`（`全局架构与技术栈 DNA`）
- 适用路径：`**/*` · `alwaysApply: true`

```markdown
# Project DNA
- Use TypeScript strict mode; avoid \
```

#### 可参考 Cursor 规则模板：`10-ui-tailwind.mdc`（`UI 组件与 Tailwind 排版规范`）
- 适用路径：`src/components/**/*.tsx, src/styles/**/*.css` · `alwaysApply: false`

```markdown
# Frontend & Tailwind Guidelines
- Use Tailwind CSS utilities only; avoid inline styles or legacy CSS overrides.
- Ensure WCAG AA contrast, \
```

#### M1 四段式蓝图前置审查与防越界指令模板
```markdown
## Context (白名单 <= 3 文件)
- @src/server/routes/tickets.ts @src/db/schema.ts
## Intent (单切片目标与异常状态)
- 增加输入正文校验 (10..2000 字)，非法返回 400 JSON 错误
## Guardrails (禁改清单)
- 禁止修改 src/server/middleware/auth.ts 与 package.json
## DoD (客观退出码命令)
- npx tsc --noEmit && git diff --stat
```
::::

::::slot{type="extension" audience="all"}
**课堂演练建议**：把上面的 `Bad Prompt` 与 `Good Blueprint` 在同一分支起点分别跑一次，记录两轮修改波及到的文件个数，是建立边界直觉最直接的方法。
::::
:::
