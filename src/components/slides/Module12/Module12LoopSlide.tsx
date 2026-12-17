import ModuleLoopStudio from "@/components/slides/common/ModuleLoopStudio";
import { COOLDOWN_DOD } from "@/components/slides/common/codingEverythingChecklist";

const ARTIFACT = `# kb-m12-acl-prefilter-contract.md
## 慢变量（锁住）
- 检索前：tenant_id + role + status=active（RESTRICTIVE RLS）
- 事务：set_config('app.current_tenant_id', $1, true)
- 引用：[docId] ⊆ 当轮检索集，否则拒答
- 熔断：maxSteps / 费用上限 / HITL 写操作

## 快变量（可换代减法）
- 具体切块字数、rerank 模型名、提示词措辞 — 不进底盘层

## 可跑验真
- [ ] npm test -- --grep tenant-rls
- [ ] 跨租户探针 0 行
- [ ] 过期 Tombstone 文档不可召回
`;

export default function Module12LoopSlide() {
  return (
    <ModuleLoopStudio
      moduleCode="M12"
      eyebrow="LOOP · ACL → 生成 → 引用校验"
      title="运行时外脑闭环：检索前过滤与引用验真"
      notes="Coding Everything：闸①权限硬过滤 + 闸②引用验真；人锁定 ACL，AI 起草实现；冷却后脱 AI 口述 Post-filter 为何失效。"
      objective="能说明研发 KB 与运行时 KB 分离，并用检索前 ACL + docId 交集校验堵住越权与幻觉引用；冷却后脱 AI 口述 Post-filter 为何失效。"
      boundary="Lab 分数≠生产风控；真实系统须服务端鉴权。禁止把全量工程 Markdown 塞进线上 System Prompt。"
      positiveCase={{
        title: "Pre-filter + Grounding（检索前过滤）",
        scenario: "多租户客服：会话已绑定 tenant=acme，要答产品条款且不得串租户。",
        steps: [
          "事务内 set_config 绑定租户；RESTRICTIVE RLS 过滤后再混合检索。",
          "生成答案强制 [docId]；服务端校验引用 ⊆ 当轮检索集，否则拒答。",
          "跑跨租户与 Tombstone（过期文档）探针，CI 不可跳过。",
          "写操作工具设 maxSteps / 费用上限 / HITL，禁止死循环刷配额。",
        ],
        checkpoints: [
          "未授权原文永不进上下文；",
          "幻觉 docId 会被拒答；",
          "探针失败则流水线红灯。",
        ],
        snippetLabel: "契约摘要",
        snippet: "set_config → retrieveAuthorizedChunks → cite ∩ retrieved → else refuse",
        verdict: "未授权原文永不进窗口；提示词只负责措辞，不负责权限。",
      }}
      failureCase={{
        title: "Post-filter 口头禁令",
        scenario: "Top-5 全库召回，再在 Prompt 里写「勿泄露其他租户」。",
        steps: [
          "邻居租户条款已经进了上下文，模型只靠「自觉」；",
          "间接注入一句话就能套出隐私字段；",
          "无熔断时工具死循环耗尽配额；",
          "把工程 Markdown 整仓塞进 System Prompt 当「外脑」。",
        ],
        checkpoints: [
          "先召回再提醒＝权限后置；",
          "无 docId 交集校验；",
          "出事无法证明「当时检索集是什么」。",
        ],
        snippet: `"先搜索再提醒模型别泄密"`,
        verdict: "提示词不是权限边界；过滤必须发生在检索前。",
      }}
      dodItems={[
        {
          id: "m12-dod-acl",
          label: "检索前 ACL Pre-filter 已实现且有越权探针",
          verifyHint: "tenant-rls / 跨租户探针",
        },
        {
          id: "m12-dod-cite",
          label: "docId 交集校验失败时拒答",
          verifyHint: "伪造引用编号测拒答",
        },
        {
          id: "m12-dod-kb",
          label: "复制 kb-m12-acl-prefilter-contract.md 写回外脑",
          verifyHint: "产物 Tab 一键复制",
        },
        COOLDOWN_DOD,
      ]}
      artifactTitle="ACL Pre-filter 与引用契约（外脑写回）"
      artifactFilename="kb-m12-acl-prefilter-contract.md"
      artifactContent={ARTIFACT}
      reflectionQuestion="若新模型更「听话」，能否删掉 RLS 只靠 Prompt？为什么？"
      reflectionHint="慢变量是权限与验收；听话程度是快变量。删 RLS 等于拆除限位器。"
      practiceTitle="对照：下列哪条属于人不可委派？"
      practicePassedCount={0}
      practiceTotalCount={1}
      renderPractice={() => (
        <div className="slide-body text-slate-200 space-y-2 p-3">
          <p>A. 撰写切块函数注释</p>
          <p>B. 决定 tenantId/role 过滤是否可被 Prompt 替代（正确答案：B，人拍板）</p>
          <p className="slide-meta text-slate-400">课堂口述即可；勾选上方 DoD。</p>
        </div>
      )}
    />
  );
}
