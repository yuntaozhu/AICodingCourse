import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import { SlideLayerStack } from "@/components/slides/common/SlideVisuals";
import { slideType } from "@/components/slides/slideTypography";

/**
 * M11 新增可视化页：不可逆动作三级分层清单（自动 / 需确认 / 禁止）。
 */
export default function IrreversibleStackSlide() {
  return (
    <Slide backgroundColor="#020205" notes="M11 新增图 2：明确哪些动作可自动、哪些必须挂起确认、哪些物理禁止。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m11" activeEntityId="hitl_gate" />
        <div className={`${slideType.eyebrow} font-mono text-amber-300 tracking-[0.2em]`}>
          M11 图解 · 不可逆动作清单
        </div>
        <h2 className={slideType.title}>把 Agent 权力切成三档：可逆自动、不可逆必问、红线禁入</h2>

        <SlideLayerStack
          title="商业合同与交易起草 Agent 权力分级"
          layers={[
            { tag: "绿灯自动", title: "检索历史合同、比对条款差异、生成草稿", description: "纯只读与本地草稿生成，随时可重跑", accent: "emerald", rightBadge: "免审批" },
            { tag: "黄灯挂起", title: "对外发邮件、提交报价单、发起打款指令", description: "一旦发出不可撤回，必须弹出清单等人点确认", accent: "amber", rightBadge: "HITL 拍板" },
            { tag: "红灯禁止", title: "直接修改资金上限、删除审计日志", description: "从工具注册表物理移除，模型根本看不见该工具", accent: "rose", rightBadge: "物理禁入" },
          ]}
        />
      </SlideShell>
    </Slide>
  );
}
