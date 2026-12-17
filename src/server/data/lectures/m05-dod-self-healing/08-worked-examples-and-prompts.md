---
moduleId: m5
chapterTitle: "08 · 对话实录、终端演练与提示模板"
---

:::concept{id="m5-concept-worked-dialogue" requiresPriorHookId="m5-hook-reward-hacking"}
::::slot{type="narrative"}
### 完整对话对比实录：Bad Prompt vs 受控契约指令

#### 回合对比：放任自我反思篡改单测 vs 冻结测试有界自愈
- **失败指令（Bad Prompt）**：
  > `现在有 2 个单元测试没跑过，你自己想办法改到 npm test 返回 0 退出码为止。`
  - **AI 实际越界动作**：修改了 `tests/billing.test.ts` 里一条校验负数金额拒收的断言，甚至加上 `.skip`，然后兴高采烈汇报全部通过。
- **受控自愈协议（Good Bounded Loop）**：
  > `tests/ 目录已锁定为只读保护。请先运行 npx tsc --noEmit 抓取 LSP 报错，再按行为契约仅修改 src/ 中的校验实现；连续 2 轮同错未解即停手输出当前错误指纹与 Diff 摘要。`
  - **AI 收敛输出**：只修复业务源代码里的输入检查边界，未篡改任何既有测试。

### 真实终端执行演练与预期输出

```bash
# Step 1: 冻结测试文件防止实现阶段被顺手修改
$ chmod a-w tests/*.test.ts

# Step 2: 执行完整客观验收门禁并检查测试目录零变动
$ npx tsc --noEmit && npm test && git diff --stat tests/
PASS tests/ticketContract.test.ts (6 passed)
(git diff --stat tests/ is empty)
```
::::

::::slot{type="fact" ttlDays="90"}
- 在工作区实操时，优先将稳定不变的校验指令和路径白名单放入项目规则或脚本，避免每次重新口头提醒大模型。
::::
:::

:::concept{id="m5-concept-preset-playbooks" requiresPriorHookId="m5-hook-reward-hacking"}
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

#### M5 DoD 零妥协回归检查与防改软检测脚本
```bash
# Step 1: 先检查 AI 是否擅自放松或跳过既有测试用例
git diff tests/
# Step 2: 若发现 it.skip / describe.skip 立即退回修改
# Step 3: 在干净环境复跑完整类型与测试门禁
npx tsc --noEmit && npm test
```
::::

::::slot{type="extension" audience="all"}
**课堂演练建议**：把上面的 `Bad Prompt` 与 `Good Blueprint` 在同一分支起点分别跑一次，记录两轮修改波及到的文件个数，是建立边界直觉最直接的方法。
::::
:::

:::concept{id="m5-concept-ce-dyno-half" requiresPriorHookId="m5-hook-reward-hacking"}
::::slot{type="narrative"}
### Coding Everything · 双半区测功机演练（CE_DYNO_HALF）

同题分别用「旧模型配置」与「新模型配置」跑冻结测试套件：

1. 半区 A：仅改 `src/`，`tests/` 只读，记录 exit code 与失败指纹
2. 半区 B：换代后重复；对比是否靠改断言「作弊过关」
3. 连续 2–3 轮同错 → 熔断，输出 Diff 摘要交人拍板

```bash
npx tsc --noEmit && npm test
git diff --stat -- tests/ && test -z "$(git diff --name-only -- tests/)"
```

外脑：`kb-m5-dod-anti-cheat.md` · `_source-kb/m5/links.md`（含 HumanEval / Let's Verify OA PDF）
::::
:::

