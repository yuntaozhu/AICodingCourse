import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideSequenceSteps from "@/components/slides/common/SlideSequenceSteps";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

/**
 * M12 新增可视化页：先查后过滤 vs 检索前强过滤的数据流对比。
 */
export default function PreVsPostSeqSlide() {
  return (
    <Slide backgroundColor="#020205" notes="M12 新增图 1：为什么权限过滤必须放在向量/全文检索之前。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m12" activeEntityId="acl_prefilter" />
        <div className={`${slideType.eyebrow} font-mono text-rose-300 tracking-[0.2em]`}>
          M12 图解 · 检索前过滤铁律
        </div>
        <h2 className={slideType.title}>先查后过滤 = 把机密先摆在桌面，再让 AI 假装没看见</h2>

        <SlideSequenceSteps
          title="Post-filter 泄露路径 vs Pre-filter 拦截路径"
          actors={["用户查询", "数据库RLS", "向量Top5", "模型回答"]}
          messages={[
            { from: 0, to: 2, label: "Post-filter：先按相似度捞全库", tone: "danger", note: "高管薪酬表相似度高，直接进了 Top-5" },
            { from: 2, to: 3, label: "口头提醒「只看本人权限」", tone: "danger", note: "机密已经进了模型上下文，诱导提问即可套出" },
            { from: 0, to: 1, label: "Pre-filter：事务内绑定 tenant_id", tone: "good", note: "检索执行前先物理剔除无权限行" },
            { from: 1, to: 3, label: "仅把授权片段送入模型", tone: "good", note: "无权文档根本不进内存，想套也套不出" },
          ]}
        />
      </SlideShell>
    </Slide>
  );
}
