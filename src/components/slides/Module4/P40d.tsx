import { useState } from "react";
import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideRadarChart from "@/components/slides/common/SlideRadarChart";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

const PERMS = [
  { id: "read", label: "只读本地文档 (fs.read)", risk: 10, desc: "安全：只读不改" },
  { id: "write", label: "写入工作区代码 (fs.write)", risk: 30, desc: "中低：可由 Git 回滚" },
  { id: "net", label: "外部联网请求 (http.fetch)", risk: 65, desc: "中高：可能带出内部摘要" },
  { id: "exec", label: "执行本机 Shell (shell.exec)", risk: 90, desc: "高危：必须人工确认" },
] as const;

/**
 * M4 新增可视化页：交互勾选 MCP 工具权限，实时观察风险等级与能力雷达图。
 */
export default function P40d() {
  const [enabled, setEnabled] = useState<Record<string, boolean>>({
    read: true,
    write: true,
    net: false,
    exec: false,
  });

  const activeRisk = PERMS.reduce((m, p) => (enabled[p.id] ? Math.max(m, p.risk) : m), 10);
  const level = activeRisk >= 80 ? "高危：必须开启 HITL 审批门" : activeRisk >= 50 ? "中危：限定白名单域名" : "可控：本地最小权限";

  return (
    <Slide backgroundColor="#020205" notes="M4 新增图 3：勾选不同 MCP 权限，现场看风险等级怎么变化。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m4" activeEntityId="mcp_least_privilege" />
        <div className={`${slideType.eyebrow} font-mono text-amber-300 tracking-[0.2em]`}>
          M4 图解 · MCP 权限开关
        </div>
        <h2 className={slideType.title}>最小权限原则：开一项 MCP 权限，多一道风险闸门</h2>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          <div className="lg:col-span-6 space-y-2.5">
            {PERMS.map((p) => (
              <label
                key={p.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2.5 cursor-pointer hover:bg-white/[0.07]"
              >
                <div>
                  <div className="text-sm font-semibold text-white">{p.label}</div>
                  <div className="text-xs text-slate-400">{p.desc}</div>
                </div>
                <input
                  type="checkbox"
                  checked={Boolean(enabled[p.id])}
                  onChange={() => setEnabled((prev) => ({ ...prev, [p.id]: !prev[p.id] }))}
                  className="h-4 w-4 accent-amber-400"
                />
              </label>
            ))}
            <div className="rounded-lg border border-white/15 bg-[#060913] px-3.5 py-2 text-xs font-mono text-amber-300">
              当前最高风险分：{activeRisk} / 100 · {level}
            </div>
          </div>

          <div className="lg:col-span-6 flex justify-center">
            <SlideRadarChart
              title="当前 MCP 权限暴露面"
              primaryLabel="当前勾选暴露面"
              baselineLabel="最小权限基线"
              size={260}
              axes={[
                { label: "只读", primary: enabled.read ? 85 : 15, baseline: 85 },
                { label: "写代码", primary: enabled.write ? 80 : 15, baseline: 50 },
                { label: "外网泄露", primary: enabled.net ? 90 : 10, baseline: 10 },
                { label: "命令执行", primary: enabled.exec ? 95 : 10, baseline: 10 },
              ]}
            />
          </div>
        </div>
      </SlideShell>
    </Slide>
  );
}
