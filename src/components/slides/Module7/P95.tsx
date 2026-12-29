import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import { SlideLayerStack } from "@/components/slides/common/SlideVisuals";
import { slideLayout, slideType } from "@/components/slides/slideTypography";

export default function P95() {
  return (
    <Slide backgroundColor="#020205" notes="M7 第 7 页：真刀真枪公网部署，前后端环境变量隔离。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m7" activeEntityId="rule_compounding" />
        <div className={`${slideType.eyebrow} font-mono text-emerald-400 tracking-[0.2em]`}>
          Module 7 · 第 7 幕 · 从本地到公网发布
        </div>
        <h2 className={slideType.title}>真刀真枪上线：构建排错、密钥隔离与公网链接</h2>

        <SlideLayerStack
          title="上线前安全发布拓扑"
          layers={[
            { tag: "浏览器前端", title: "只读静态产物 (dist/)", description: "严禁打包任何 VITE_API_SECRET 或明文模型 Key。", accent: "cyan", rightBadge: "0 密钥" },
            { tag: "服务端代理", title: "环境变量 process.env.MODEL_KEY", description: "统一在平台环境变量配置密钥并做单次超时熔断。", accent: "emerald", rightBadge: "安全隔离" },
            { tag: "上线门禁", title: "npm run build && 线上冒烟", description: "类型 0 错 + 线上可打开实测比价后发给别人使用。", accent: "purple", rightBadge: "HTTPS 预览" },
          ]}
        />

        <div className={`${slideLayout.card} border-cyan-500/30 p-3 text-xs font-mono text-cyan-200`}>
          $ npx tsc --noEmit && npm test && npm run build
        </div>
      </SlideShell>
    </Slide>
  );
}
