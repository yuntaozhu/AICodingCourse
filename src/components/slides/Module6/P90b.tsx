import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideSequenceSteps from "@/components/slides/common/SlideSequenceSteps";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

/**
 * M6 新增可视化页：缺少 tenant_id 过滤导致的跨租户越权时序。
 */
export default function P90b() {
  return (
    <Slide backgroundColor="#020205" notes="M6 新增图 1：单步查看缺少 AND tenant_id = ? 时如何发生跨租户读取。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m6" activeEntityId="precision_review" />
        <div className={`${slideType.eyebrow} font-mono text-rose-300 tracking-[0.2em]`}>
          M6 图解 · 跨租户越权
        </div>
        <h2 className={slideType.title}>单测全绿，但 SQL 少写一个 tenant_id 就越权了</h2>

        <SlideSequenceSteps
          title="缺少 tenant_id 条件时的越权读取时序"
          actors={["租户 A", "Prompt 接口", "SQLite/PG", "审计门禁"]}
          messages={[
            { from: 0, to: 1, label: "请求 GET /prompts/42" },
            { from: 1, to: 2, label: "SELECT * WHERE id = 42", tone: "danger", note: "只按主键查询，未校验该条记录是否属于租户 A" },
            { from: 2, to: 0, label: "返回租户 B 的机密提示词", tone: "danger", note: "单测只测了租户 A 自己的数据，完全没发现" },
            { from: 3, to: 1, label: "强制补齐 AND tenant_id = ?", tone: "good", note: "独立上下文审查一眼抓出越权漏洞" },
          ]}
        />
      </SlideShell>
    </Slide>
  );
}
