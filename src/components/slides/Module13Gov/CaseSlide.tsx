import Slide from "@/components/Slide";
import SlideCaseWalkthrough from "@/components/slides/common/SlideCaseWalkthrough";
import SlideEvidenceChart from "@/components/slides/common/SlideEvidenceChart";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

const M13_GOV_PACK = `# M13-Gov 实操启动包：主审医疗/投研 AI 助理轨迹与 Go/No-Go 审签
1. 审查 4 类高危轨迹：跨租户越权 / 过期制度召回 / 未审批写操作 / 无出处幻觉。
2. 编写 Promptfoo 红队评测集并输出 Go / Conditional / No-Go 审签单。
3. 声明边界：预制轨迹模拟治理评审，不替代生产系统工程实测。`;

export default function CaseSlide() {
  return (
    <Slide backgroundColor="#020205" notes="M13-Gov 实操案例：无代码主审高危 AI 助理轨迹并签发修复工单。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-3.5">
        <SlideOntologyBreadcrumb moduleId="m13-gov" />
        <h2 className={slideType.title}>M13-Gov 实操产出：模拟治理审签包与修复工单</h2>
        <SlideCaseWalkthrough
          moduleCode="M13-Gov"
          pillarLabel="综合协同"
          conceptId="cite-or-refuse"
          caseTitle="《无代码主审医疗/投研 AI 助理执行轨迹与 Go/No-Go 审签》"
          debateQuestion="不写一行代码，产品与业务负责人如何卡住高危 AI 产品的上线闸门？"
          pitfall="只看 3 条正向演示对话全对就签字上线，漏掉跨租户越权与未审批写操作轨迹。"
          steps={[
            "逐条审查执行轨迹中的越权、过期召回、未审批写动作与无出处幻觉。",
            "对照 Golden 评测集签发 Go / Conditional / No-Go 准出结论。",
            "向研发团队输出可执行修复工单并附带模拟评审责任边界声明。",
          ]}
          deliverable="模拟治理审签报告 + HITL 责任表 + 研发修复工单"
          verifyCommand="npx tsx --test tests/courseIntegrity.test.ts"
          starterPackMarkdown={M13_GOV_PACK}
          visual={
            <SlideEvidenceChart
              title="红队轨迹高危缺陷检出率对比（%）"
              unit="%"
              height={165}
              data={[
                { label: "仅看 3 条正向 Demo 放行", value: 12, group: "negative" },
                { label: "四维轨迹审查 + Golden 评测集", value: 98, group: "positive" },
              ]}
            />
          }
        />
      </SlideShell>
    </Slide>
  );
}
