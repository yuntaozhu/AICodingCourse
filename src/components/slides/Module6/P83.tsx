import Slide from "@/components/Slide";
import SlideBeforeAfterDiff from "@/components/slides/common/SlideBeforeAfterDiff";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

export default function P83() {
  return (
    <Slide backgroundColor="#020205" notes="M6 第 3 页：动手加固一，补齐 Zod 入参校验与 tenantId 硬隔离。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m6" activeEntityId="precision_review" />
        <div className={`${slideType.eyebrow} font-mono text-emerald-400 tracking-[0.2em]`}>
          Module 6 · 第 3 幕 · 动手加固一
        </div>
        <h2 className={slideType.title}>Zod 入参强契约 + 服务端 `tenantId` 硬隔离</h2>

        <SlideBeforeAfterDiff
          badTitle="漏洞：裸接参数且只按 id 查表"
          badCode={`const row = await db.query(
  "SELECT * FROM prompts WHERE id = ?",
  [req.params.id]
);`}
          goodTitle="加固：Zod 校验 + 会话租户硬锁定"
          goodCode={`const id = z.coerce.number().int().positive().parse(req.params.id);
const row = await db.query(
  "SELECT * FROM prompts WHERE id = ? AND tenant_id = ?",
  [id, req.session.tenantId]
);`}
          terminalCommand="npm test -- tests/tenantIsolation.test.ts"
          terminalResult="PASS · 跨租户访问稳定返回 403 / 404"
        />
      </SlideShell>
    </Slide>
  );
}
