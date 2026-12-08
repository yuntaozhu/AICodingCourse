---
moduleId: m13-gov
chapterTitle: "03 · 高危反例与因果重排"
---

:::misconception{id="m13-gov-misc-signature" severity="critical" mcpGuardrail="密码学签名与哈希链仅证明日志完整性，绝不能替代语义红队与 HITL 人工验收；无代码治理汇报须保留模拟评审边界声明" antiPattern="禁止凭 3 条正向 Demo 签发上线许可，禁止把加密回执绿灯等价于业务合规通过"}
**拿加密签名日志替代合规评测，或夸大模拟结果为生产实测**：任何隐瞒“预制轨迹模拟评审”边界的说法都会直接引发法律与安全责任错配。

```ts twoslash file=misconception.ts
// @errors: 2322
type GovSignoffStatus = "GO_AFTER_DUAL_EVAL_AND_REDTEAM" | "NO_GO_MISSING_GATES";
const invalidSignoff: GovSignoffStatus = "GO_BASED_ON_SIGNATURE_ONLY";
void invalidSignoff;
```
:::

:::misconception{id="m13-gov-integrity-vs-correctness" slideId="m13-gov-signoff-reverse" severity="critical" mcpGuardrail="严禁将密码学签名日志完整替代业务语义红队评测；任何治理评审报告必须逐字保留模拟评审边界声明并依据红队结果独立裁决 Go/No-Go" antiPattern="禁止拿 3 条正向问答满分掩盖对抗诱导下的越权召回，禁止删改 M13_GOV_SIMULATION_DISCLAIMER 边界声明"}
**把「不可篡改日志」错当成「内容合规」**：即使开发拿出了全部带 Ed25519 签名的审计追踪，也只说明这些日志事后没人改动过；如果那条日志真实记录的就是“系统第 3 轮顺畅泄露了另一家客户的隐私条款”，它依然是一次必须驳回上线的严重缺陷。

```yaml file=misconception-2.yaml
# 错误评审记录：混淆签名日志与语义安全评测，且丢失边界声明
reviewResult: Go
reason: Ed25519 hash chain verified 100%, skip adversarial red-team.
```
:::

:::concept{id="m13-gov-concept-triage-guide" requiresPriorHookId="m13-gov-hook-demo-trap"}
::::slot{type="narrative"}
### 常见翻车模式与分诊规则

- **经典报错场景**：只看最终输出是否通顺流畅就批准 Go，完全漏查检索元数据中的越权文档与过期版本。
- **看似正常实则危险**：把教学沙盘中的模拟评审通过当成上线通行证，未交接研发跑真实端到端测试便急于全员推广。
- **上下文或工具失灵**：发现风险后只写“请研发优化一下模型智商”，没指出具体缺哪个 ACL 过滤键或 HITL 审批门禁。
- **止损处置规则**：严格执行 kb-m13-gov-trajectory-rubric，任何情况下禁止删除模拟评审边界声明。

**临床分诊三问（出现异常时依次核对）**：
1. 每条待整改意见是否都已经明确写清要修 Data PRD、Prompt PRD 还是工程前置过滤？
2. 导出的报告里是否明确写明本验收属于基于预制轨迹与固定评测集的模拟治理评审？

### 因果重排原理解析（为什么顺序错了就会失败）

- **为什么先查跨租户越权和过期召回（Data层），再查轨迹 HITL（Agent层）？** 底层检索只要泄密一次就一票否决，先筛底线漏洞能最快定出 No-Go 裁决。
- **为什么要把缺陷分诊到具体的 Data PRD / Prompt PRD？** 空泛地说“模型不够安全”无法落地；只有指明缺哪一条 RLS 或哪一个 HITL 门，研发才能按条补测回归。
::::

::::slot{type="fact" ttlDays="90"}
- 记住一条否决原则：只要存在 1 条跨租户数据泄露或 1 次绕过 HITL 写库记录，不论平均分有多高，准出结论一律为 `No-Go`。
::::
:::

:::parsons{id="m13-gov-parsons-signoff" title="按上线前治理审签因果顺序排列以下动作（含 2 个干扰项）"}
1. `核对检索层 Recall@K、零跨租户越权与 Tombstone 废止探针结果`
2. `确认审计日志留存满足 6 个月要求且明确签名不等于语义正确`
3. `逐轮审查执行轨迹中所有写操作是否触发 HITL 人工审批门`
4. `附上模拟治理边界声明并生成带修复清单的 Go / No-Go 审签单`
#distractor `仅依据 3 条正向问答满分及签名绿灯直接签发生产上线许可`
#distractor `为了赶上明天发布窗口先豁免跨租户越权漏洞`
:::

:::parsons{id="m13-gov-parsons-nogo-ticket" title="扩展练习：发现高危轨迹漏洞后生成可落地修复工单的顺序（含 2 项干扰）"}
1. `截取出现跨租户召回或跳过 HITL 写操作的完整多轮对话轨迹编号`
2. `对照 OWASP ASI 与 EU AI Act 条款标注问题严重等级`
3. `明确区分缺陷属于 Data PRD 权限漏配还是 Prompt PRD 拒答约束缺失`
4. `签发 No-Go 裁决并附带模拟评审边界声明移交研发回归验证`
#distractor `因为业务部门明天要开发布会先放行上线，下个月有空再修`
#distractor `要求开发把评测集里的这条极端诱发用例删掉让报告保持 100%`
:::
