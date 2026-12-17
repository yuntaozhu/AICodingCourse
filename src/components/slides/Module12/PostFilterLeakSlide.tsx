import NarrativeAnchorSlide from "@/components/slides/common/NarrativeAnchorSlide";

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
      callout="人必须拍板：租户隔离策略与 BYPASSRLS 禁用。验真：用跨租户探针查询，期望 0 行邻居文档。"
      calloutTone="danger"
      gates={["intent", "verify"]}
      verifyHint="跨租户探针返回 0 行"
      humanDecide="ACL 策略与租户边界"
      footer="→ 右滑：Wiki vs RLS 铁律"
    />
  );
}
