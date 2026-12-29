import { useState } from "react";
import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

const DOCS = [
  { id: "d1", title: "产品使用手册 v3.md", roles: ["intern", "lead", "guest"] },
  { id: "d2", title: "Q4 投研标的备忘.md", roles: ["intern", "lead"] },
  { id: "d3", title: "核心客户底价与返佣.md", roles: ["lead"] },
  { id: "d4", title: "隔壁租户 B 财务报表.md", roles: [] },
] as const;

const ROLES = [
  { id: "lead", label: "本租户主管" },
  { id: "intern", label: "本租户实习生" },
  { id: "guest", label: "外部访客" },
] as const;

/**
 * M12 新增可视化页：切换当前用户身份，实时看到 Pre-filter 放行与拦截哪些文档。
 */
export default function AclSwitchSlide() {
  const [role, setRole] = useState<"lead" | "intern" | "guest">("intern");

  return (
    <Slide backgroundColor="#020205" notes="M12 新增图 2：切换用户身份，直观看到检索前拦截了哪些文档。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m12" activeEntityId="acl_prefilter" />
        <div className={`${slideType.eyebrow} font-mono text-cyan-300 tracking-[0.2em]`}>
          M12 图解 · 权限开关演示
        </div>
        <h2 className={slideType.title}>切换查询人身份：谁只能看哪几份文档，库表层就先拦住</h2>

        <div className="flex flex-wrap gap-2">
          {ROLES.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setRole(r.id)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                role === r.id ? "border-cyan-400/70 bg-cyan-500/20 text-cyan-100" : "border-white/15 bg-white/5 text-slate-300"
              }`}
            >
              当前身份：{r.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {DOCS.map((d) => {
            const allowed = (d.roles as readonly string[]).includes(role);
            return (
              <div
                key={d.id}
                className={`rounded-xl border p-3.5 flex items-center justify-between gap-2 ${
                  allowed ? "border-emerald-400/40 bg-emerald-500/10" : "border-rose-400/35 bg-rose-950/20 opacity-75"
                }`}
              >
                <span className="text-sm font-mono text-white">{d.title}</span>
                <span className={`text-xs font-mono font-bold ${allowed ? "text-emerald-300" : "text-rose-300"}`}>
                  {allowed ? "允许进检索集" : "RLS 拦截 (0 行)"}
                </span>
              </div>
            );
          })}
        </div>
      </SlideShell>
    </Slide>
  );
}
