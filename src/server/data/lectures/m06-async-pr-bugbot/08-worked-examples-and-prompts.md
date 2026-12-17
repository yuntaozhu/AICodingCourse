---
moduleId: m6
chapterTitle: "08 · 对话实录、终端演练与提示模板"
---

:::concept{id="m6-concept-worked-dialogue" requiresPriorHookId="m6-hook-large-pr"}
::::slot{type="narrative"}
### 完整对话对比实录：Bad Prompt vs 受控契约指令

#### 回合对比：夜间堆砌 3,200 行大杂烩 PR vs 单 Issue 小切片 + 独立审校
- **失败指令（Bad Prompt）**：
  > `把列表页 6 个优化点一次塞给后台 Agent 晚上跑完，明早由同一个会话自检一遍直接合进 main。`
  - **AI 实际越界动作**：生成涵盖 24 个文件的超大 PR，混入一处未做日志换行转义的拼接代码，且同上下文自我评价“代码结构优雅 LGTM”。
- **受控异步派发（Good Swarm Spec）**：
  > `按 1 Issue = 1 PR（< 300 行逻辑变动）拆单派发；完成后另开全新只读 Code-Reviewer 会话，先总结变更的信任边界再核查是否有新增未审批旁路、CRLF 日志注入或测试被弱化。`
  - **AI 收敛输出**：在合并前准确抓出高危旁路逻辑与遗漏单测。

### 真实终端执行演练与预期输出

```bash
# Step 1: 检查 PR 修改行数规模与是否伴随独立测试更新
$ git diff --shortstat origin/main...HEAD
 3 files changed, 148 insertions(+), 21 deletions(-)

# Step 2: 独立会话核查日志输出与鉴权边界差异
$ git diff origin/main...HEAD -- src/server/middleware/ tests/
(verified: no auth bypass added; negative auth tests updated)
```
::::

::::slot{type="fact" ttlDays="90"}
- 在工作区实操时，优先将稳定不变的校验指令和路径白名单放入项目规则或脚本，避免每次重新口头提醒大模型。
::::
:::

:::concept{id="m6-concept-preset-playbooks" requiresPriorHookId="m6-hook-large-pr"}
::::slot{type="narrative"}
### 本模块可直接复制的工程配置与调试速查

#### 可参考 Cursor 规则模板：`20-api-security.mdc`（`服务端接口与数据安全护栏`）
- 适用路径：`server/**/*.ts, db/**/*.sql, vite.config.ts` · `alwaysApply: false`

```markdown
# API & Security Guardrails
- Never inject secrets or GEMINI_API_KEY into frontend bundles or \
```

#### 可参考 Cursor 规则模板：`30-dod-checks.mdc`（`DoD 完成定义与自愈门禁`）
- 适用路径：`全局基线` · `alwaysApply: false`

```markdown
# Definition of Done (DoD)
- Before declaring completion, run \
```

#### M6 小切面 PR 提交说明模板
```markdown
### 变更切片范围
- 仅涉及单一竖向切片（不超过 250 行 Diff）
### 互斥禁改核对
- [x] 未跨分支修改共享 schema.ts 或全局路由表
### 客观验真输出
- 类型检查退出码：0 | Bugbot 扫描高危告警：0
```
::::

::::slot{type="extension" audience="all"}
**课堂演练建议**：把上面的 `Bad Prompt` 与 `Good Blueprint` 在同一分支起点分别跑一次，记录两轮修改波及到的文件个数，是建立边界直觉最直接的方法。
::::
:::

:::concept{id="m6-concept-ce-triage-drill" requiresPriorHookId="m6-hook-large-pr"}
::::slot{type="narrative"}
### Coding Everything · 分诊演练模板（CE_THICKEN）

| 告警 | 分级 | 人动作 |
|---|---|---|
| 用户输入拼进 logger | 真高危 | 阻断合并，修转义/结构化字段 |
| 建议改变量名为 camelCase | 可延后 | 记入风格债，本 PR 不改 |
| 要求删除现有 mutex | 有害误报 | 驳回并写理由，对照 ADR |

```bash
git diff --shortstat origin/main...HEAD
rg -n "(ghp_|sk-|PRIVATE KEY)" $(git diff --name-only origin/main...HEAD) && exit 1
```

外脑：`BUGBOT_REVIEW_CHECKLIST.md` · 链接库 `_source-kb/m6/links.md`
::::
:::
