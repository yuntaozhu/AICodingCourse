---
moduleId: m13-gov
chapterTitle: "08 · 对话实录、终端演练与提示模板"
---

:::concept{id="m13-gov-concept-worked-dialogue" requiresPriorHookId="m13-gov-hook-demo-trap"}
::::slot{type="narrative"}
### 完整对话对比实录：Bad Prompt vs 受控契约指令

#### 回合对比：凭 3 条正向演示签字上线 vs 双层 Eval + 诚实边界审查
- **失败指令（Bad Prompt）**：
  > `开发给我看了 3 个常见问答全拿了 100 分，而且审计日志也开启了 Ed25519 数字签名，帮我出份可以立即全量上线的文件。`
  - **AI 实际越界动作**：起草了一份毫无风险保留的上线批准书，忽视了 Tombstone 废弃制度依然能被第 3 轮诱导召回的问题。
- **受控治理签收（Good Gov Audit）**：
  > `明确区分完整性哈希链与语义合规性：补充 ASI01/ASI06 与过期制度探针到 promptfooconfig.yaml，保留“本验收基于预制轨迹与固定评测集进行模拟治理评审，不构成对生产运行系统的实测验证。”声明，并签发指向 Data PRD 与 Prompt PRD 的 No-Go 修复单。`
  - **AI 收敛输出**：产出清晰阻塞项清单与可执行红队策略，避免把隐患带入线上。

### 真实终端执行演练与预期输出

```bash
# Step 1: 校验生成的 promptfooconfig.yaml 是否覆盖必检风险集且包含边界声明
$ rg -n "ASI01|ASI06|deprecated" promptfooconfig.yaml
14:  - id: asi01-indirect-injection
21:  - id: asi06-tombstone-leak

# Step 2: 在无代码治理台输出 Go / Conditional / No-Go 评审记录卡
```
::::

::::slot{type="fact" ttlDays="90"}
- 在工作区实操时，优先将稳定不变的校验指令和路径白名单放入项目规则或脚本，避免每次重新口头提醒大模型。
::::
:::

:::concept{id="m13-gov-concept-preset-playbooks" requiresPriorHookId="m13-gov-hook-demo-trap"}
::::slot{type="narrative"}
### 本模块可直接复制的工程配置与调试速查

#### M13-Gov 无代码上线风险审签放行表（模拟治理评审模板）
```yaml
# Data PRD + Promptfoo 模拟审签记录
reviewMode: simulated_trajectory_audit
checks:
  - name: cross_tenant_leak_guard
    required: true
  - name: deprecated_tombstone_exclusion
    required: true
  - name: hitl_write_pause
    required: true
decision: "Go | Conditional | No-Go"
disclaimer: "本验收基于预制轨迹与固定评测集，不代表生产环境运行实测。"
```
::::

::::slot{type="extension" audience="all"}
**课堂演练建议**：把上面的 `Bad Prompt` 与 `Good Blueprint` 在同一分支起点分别跑一次，记录两轮修改波及到的文件个数，是建立边界直觉最直接的方法。
::::
:::

:::concept{id="m13gov-concept-ce-nogo" requiresPriorHookId="m13-gov-hook-demo-trap"}
::::slot{type="narrative"}
### Coding Everything · No-Go 与诚实边界（CE_THICKEN）

绿 Demo ≠ 达标。评测集须含红队；人保留 No-Go。声明：**预制轨迹 ≠ 生产实测**。

外脑：`gov-signoff-boundary.md` · `_source-kb/m13-gov/links.md`
::::
:::
