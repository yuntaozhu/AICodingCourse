import NarrativeAnchorSlide from "@/components/slides/common/NarrativeAnchorSlide";
import SlideSequenceSteps from "@/components/slides/common/SlideSequenceSteps";

/** lecture slideId: m12-post-filter-leak */
export default function PostFilterLeakSlide() {
  return (
    <NarrativeAnchorSlide
      sourceKbModuleCode="M12"
      eyebrow="HOOK · 闸①意图与权限 · 闸②验真"
      title="先召回后过滤：跨租户泄露惨案"
      lead="向量 Top-5 先捞全库，再靠 System Prompt「只能用当前租户」——邻居租户原文一旦进窗口，间接注入即可套出隐私。"
      compare={{
        leftTitle: "失败：Post-filter",
        leftBody: "相似度召回 → 拼进上下文 → 口头禁令。OWASP ASI01：未授权文档进注意力窗口后，提示词不再是绝对边界。",
        rightTitle: "主权：Pre-filter",
        rightBody: "检索执行前由 DB/RLS 硬过滤 tenant_id + status=active；人拍板「哪些角色可读」，AI 不得改策略。",
      }}
      visual={
        <SlideSequenceSteps
          title="Post-filter 跨租户泄露时序"
          actors={["攻击者", "向量库", "LLM窗口", "数据库RLS"]}
          messages={[
            { from: 0, to: 1, label: "发送探测问题" },
            { from: 1, to: 2, label: "Top-5 捞回邻居原文", tone: "danger", note: "未做租户预过滤，邻居机密直接进入上下文" },
            { from: 0, to: 2, label: "间接注入诱导复述", tone: "danger", note: "口头禁令挡不住窗口内原文泄露" },
            { from: 3, to: 1, label: "改为 Pre-filter 硬拦截", tone: "good", note: "检索前先卡 tenant_id，越权文档 0 行出库" },
          ]}
        />
      }
      callout="人必须拍板：租户隔离策略与 BYPASSRLS 禁用。验真：用跨租户探针查询，期望 0 行邻居文档。"
      calloutTone="danger"
      gates={["intent", "verify"]}
      verifyHint="跨租户探针返回 0 行"
      humanDecide="ACL 策略与租户边界"
      footer="→ 右滑：Wiki vs RLS 铁律"
    />
  );
}
