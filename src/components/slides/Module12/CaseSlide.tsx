import Slide from "@/components/Slide";
import SlideCaseWalkthrough from "@/components/slides/common/SlideCaseWalkthrough";
import SlideEvidenceChart from "@/components/slides/common/SlideEvidenceChart";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

const M12_PACK = `# M12 实操启动包：防泄密企业/投研知识问答引擎
1. 检索前强过滤：WHERE tenant_id = ? AND role_allowed = true AND status = 'active'。
2. 过期淘汰：旧制度标 deprecated，召回率必须为 0%。
3. 出处拒答：无原文锚点直接拒答，严禁靠提示词遮掩。`;

export default function CaseSlide() {
  return (
    <Slide backgroundColor="#020205" notes="M12 实操案例：企业/投研级防泄密知识问答引擎。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-3.5">
        <SlideOntologyBreadcrumb moduleId="m12" activeEntityId="cite_or_refuse" />
        <h2 className={slideType.title}>M12 实操产出：防泄密 ACL + 溯源拒答引擎</h2>
        <SlideCaseWalkthrough
          moduleCode="M12"
          pillarLabel="知识为基"
          conceptId="acl-pre-filter"
          caseTitle="《企业/投研级防泄密知识问答引擎（ACL 预过滤 + 溯源拒答）》"
          debateQuestion="为什么让 AI 学会说“我不知道”比滔滔不绝难 10 倍？"
          pitfall="先全库向量检索再靠提示词过滤权限，导致跨租户泄密与答出已废止旧规。"
          steps={[
            "在检索 SQL/向量查询前置锁定 tenantId、role 与 status='active'。",
            "为废止文档打 Tombstone 标记，强制召回率为 0%。",
            "实现 Citation Grounding 校验：无出处锚点直接拒答。",
          ]}
          deliverable="ACL 预过滤 + Tombstone 淘汰 + 预算熔断检索服务"
          verifyCommand="npx tsx --test tests/courseIntegrity.test.ts"
          starterPackMarkdown={M12_PACK}
          visual={
            <SlideEvidenceChart
              title="越权与过期文档召回率对比（越低越好）"
              unit="%"
              height={165}
              data={[
                { label: "先全库召回再提示词过滤", value: 38, group: "negative" },
                { label: "检索前 ACL + Tombstone 硬过滤", value: 0, group: "positive" },
              ]}
            />
          }
        />
      </SlideShell>
    </Slide>
  );
}
