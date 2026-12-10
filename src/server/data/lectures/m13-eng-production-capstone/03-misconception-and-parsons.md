---
moduleId: m13-eng
chapterTitle: "03 · 高危反例与因果重排"
---

:::misconception{id="m13-eng-misc-self-attest" severity="critical" mcpGuardrail="M13-Eng 毕业验收必须依赖独立 GitHub Actions OIDC 执行背书，MCP 成功响应不得返回 error: null，且线上故障必须冻结进 Failure-to-Replay 回归集" antiPattern="禁止用本地自签 JSON 充当环境执行证明，禁止忽略 429 与空召回混沌降级测试"}
**自签回执代替第三方运行背书，及忽略混沌降级**：仅靠本地手跑并通过自签私钥认证无法向外界证明仓库在干净容器中也能编译通过。而忽视 Tombstone 清空全部召回时的拒答测试，上线后就会直接编造不存在条款。

```ts twoslash file=misconception.ts
// @errors: 2322
type CapstoneAttestationSource = "GITHUB_ACTIONS_OIDC_RUNNER";
const invalidAttestation: CapstoneAttestationSource = "LOCAL_SELF_SIGNED_LAPTOP";
void invalidAttestation;
```
:::

:::misconception{id="m13-eng-replay-and-self-attest" slideId="m13-eng-typst-handoff" severity="critical" mcpGuardrail="生产交付必须包含上游 429 降级回退、至少 1 条冻结 OOD 失败轨迹 Replay 用例、成功响应省略 error 键，以及独立 CI Actions OIDC 第三方背书" antiPattern="禁止使用本地私钥自签全绿 JSON 替代独立 CI Runner 执行背书，禁止发生线上偶发越权故障后只口头微调而不固化进 Replay 回归集"}
**「本地全绿自签」与「线上故障不冻结回放」**：本地测试全绿只代表开发者自己环境能过。如果遇到重复 Webhook、429 限流没有备用模型路由、或者每次修改 Prompt 后没用历史真实故障轨迹做 Replay 回归检验，极易出现修好一个点又把上个月已修复的漏洞放回来。

```ts twoslash file=misconception-2.ts
// @errors: 2322
interface ProductionGate { attestationSource: "github-actions-oidc"; errorFieldWhenOk: undefined }
const invalidRelease: ProductionGate = { attestationSource: "local-self-signed", errorFieldWhenOk: null };
void invalidRelease;
```
:::

:::concept{id="m13-eng-concept-triage-guide" requiresPriorHookId="m13-eng-hook-avalanche"}
::::slot{type="narrative"}
### 常见翻车模式与分诊规则

- **经典报错场景**：只挑 5 个管理员正向示例对话通过即宣称工程 Capstone 完工，上线第一天就被普通用户问出内部敏感条款。
- **看似正常实则危险**：总分报告好看，但偷偷把越权测试断言改成宽松匹配，或未测试工具失败重试上限。
- **上下文或工具失灵**：交付了 Agent 源码却没留下任何 AGENTS.md / 测试门禁，两周后后续修改直接搞崩原有的 ACL 过滤。
- **止损处置规则**：严格遵守 kb-m13-eng-dual-eval-suite 与 kb-m8-long-horizon-harness 交付规范。

**临床分诊三问（出现异常时依次核对）**：
1. 我的仓库里有一条独立命令能一键检验 ACL 零越权、Tombstone 生效、预算熔断和类型检查吗？
2. 如果明天再加一个新工具或新文档来源，现有的双层 Eval 和 Coding Harness 能在合并前拦住退化吗？

### 因果重排原理解析（为什么顺序错了就会失败）

- **为什么要先冻结测试与 Replay 故障轨迹，再跑 CI OIDC 背书？** Replay 用例把历史踩过的每一次真实坑都变成永久守卫，确保后续任何模型或规则更新都不退步。
- **为什么最后一步才生成 `Typst` 交付手册？** 只有全套混沌降级、红队测试与 CI 第三方签名回执全部落定，生成出来的交付手册才是带真实可核验指纹的权威文档。
::::

::::slot{type="fact" ttlDays="90"}
- 毕业答辩红线：任何仅在实验室 3 条快乐路径跑通、遇到重复 Webhook 重放或上游 429 立即崩盘的提交均判为不合格。
::::
:::

:::parsons{id="m13-eng-parsons-release" title="按生产级 Capstone 交付验收顺序排列以下关卡（含 2 个干扰项）"}
1. `冻结测试与静态审计检查退出码全为 0`
2. `验证检索 Recall@K、RESTRICTIVE RLS 零越权与 Tombstone 零过期`
3. `冻结至少 1 条 OOD 失败轨迹进 Replay 回归集并跑通 5 类混沌降级`
4. `确认 MCP 成功响应省略 error 键且 Promptfoo 红队测试全通过`
5. `触发 GitHub Actions OIDC 签发第三方执行背书并导出 Typst 手册`
#distractor `直接提交本地手签 JSON 作为最终第三方运行背书`
#distractor `在所有成功 MCP 响应中固定写入 error: null 字段`
:::

:::parsons{id="m13-eng-parsons-chaos-recovery" title="扩展练习：生成失败轨迹冻结回归与上线放行顺序（含 2 项干扰）"}
1. `抓取线上或红队暴露的越权/超时/幻觉完整 JSONL 故障轨迹`
2. `剥离敏感凭据后将输入与预期拦截断言固化为一条 Replay 回归用例`
3. `验证 5 类混沌降级开关与 Promptfoo 无 error: null 误判扫描`
4. `通过独立 CI Actions OIDC Runner 跑通全套检查并导出 Typst 运维手册`
#distractor `发现偶发线上故障无法一次复现后直接关掉报警等待观察`
#distractor `用本地开发机自己手动签名一段全绿 JSON 上传替代独立 CI 执行`
:::
