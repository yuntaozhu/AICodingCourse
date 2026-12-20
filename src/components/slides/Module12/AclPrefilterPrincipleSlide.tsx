import NarrativeAnchorSlide from "@/components/slides/common/NarrativeAnchorSlide";
import { SlideLayerStack } from "@/components/slides/common/SlideVisuals";

/** lecture slideId: m12-acl-prefilter-rls */
export default function AclPrefilterPrincipleSlide() {
  return (
    <NarrativeAnchorSlide
      sourceKbModuleCode="M12"
      eyebrow="PRINCIPLE · 运行时外脑选型"
      title="LLM Wiki vs RLS 混合 RAG：按场景选库，不万物向量化"
      bullets={[
        "百篇级个人/小团队复利资产 → 持久化 LLM Wiki（raw/ 只读 → wiki/ 编译 → index.md + log.md）。",
        "万级文档 + 强多租户 → PostgreSQL RESTRICTIVE RLS + 混合检索；FORCE ROW LEVEL SECURITY。",
        "三层记忆一律带 tenant_id：文档库 / 短期草稿 / 跨会话记忆；Tombstone 废弃版立即阻断召回。",
        "不锁思考路径：检索策略可演进；慢变量是租户契约与权限沙箱。",
      ]}
      callout="研发工程 KB（.mdc / ADR）≠ 运行时领域 KB。混用会把内部规范泄漏给终端用户或让客服 Agent 读到未发布规则。"
      calloutTone="warn"
      visual={
        <SlideLayerStack
          title="运行时知识库双路线边界"
          layers={[
            {
              tag: "百篇级资产",
              title: "持久化 LLM Wiki（raw/ → wiki/INDEX.md）",
              description: "适合个人外脑与小团队，低延迟零向量库运维成本",
              rightBadge: "Wiki 路线",
              accent: "cyan",
            },
            {
              tag: "万级多租户",
              title: "PostgreSQL RLS + 混合检索 + Tombstone 淘汰",
              description: "检索前强制过滤 tenantId / role / status === active",
              rightBadge: "RLS 路线",
              accent: "purple",
            },
          ]}
        />
      }
      gates={["intent", "trace"]}
      verifyHint="对照表：本项目走 Wiki 还是 RLS"
      humanDecide="知识库路线与租户模型"
      footer="外脑写回：kb-m12-acl-prefilter-contract.md"
    />
  );
}
