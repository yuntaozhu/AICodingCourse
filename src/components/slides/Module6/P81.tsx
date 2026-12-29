import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import SlideSpotTheBug from "@/components/slides/common/SlideSpotTheBug";
import { slideType } from "@/components/slides/slideTypography";

export default function P81() {
  return (
    <Slide backgroundColor="#020205" notes="M6 第 1 页：盲猜攻破单测全绿却上线泄密的多租户 AI 提示词资产库。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m6" activeEntityId="sync_waiting" />
        <div className={`${slideType.eyebrow} font-mono text-rose-400 tracking-[0.2em]`}>
          Module 6 · 第 1 幕 · 盲猜攻破
        </div>
        <h2 className={slideType.title}>
          单测全绿的“AI 提示词资产库”，为什么一上线就泄密？
        </h2>

        <SlideSpotTheBug
          topic="多租户提示词读取与保存接口"
          code={`app.get("/api/prompts/:id", async (req, res) => {
  // 漏洞 1：只按 id 查询，未核对当前用户的 tenantId
  const row = await db.query("SELECT * FROM prompts WHERE id = ?", [req.params.id]);
  // 漏洞 2：更新时未比对 version，两人同时保存静默互相覆盖
  return res.json(row);
});`}
          choices={[
            { id: "A", label: "第 3 行未在 SQL 锁定 tenant_id，且保存缺乐观锁版本号", isBug: true },
            { id: "B", label: "Express 路由不能用 async", isBug: false },
            { id: "C", label: "res.json 不能返回对象", isBug: false },
          ]}
          explanation="单元测试只测了“正常查到自己数据”，没测跨租户越权和双人并发覆盖，导致高危漏洞直接上线。"
          fixHint="开启独立审查上下文，补齐 Zod 校验 + tenant_id 硬隔离 + 乐观锁 version！"
        />
      </SlideShell>
    </Slide>
  );
}
