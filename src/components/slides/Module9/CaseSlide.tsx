import Slide from "@/components/Slide";
import SlideCaseWalkthrough from "@/components/slides/common/SlideCaseWalkthrough";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideRoughSketch from "@/components/slides/common/SlideRoughSketch";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

const M9_PACK = `# M9 实操启动包：解剖全栈混合故障应用
1. 故障清单：前端白屏 / CORS 跨域 / 401 鉴权 / .env 环境变量缺失。
2. 五步定位：Browser Network → 服务端日志 → .env 核查 → 事务回滚校验。
3. 红线：严禁使用 origin: "*" 绕过 CORS。`;

export default function CaseSlide() {
  return (
    <Slide backgroundColor="#020205" notes="M9 实操案例：解剖前端白屏 + CORS + 401 + 缺环境变量混合故障。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-3.5">
        <SlideOntologyBreadcrumb moduleId="m9" />
        <h2 className={slideType.title}>M9 实操产出：全栈混合故障 X 光定位与修复</h2>
        <SlideCaseWalkthrough
          moduleCode="M9"
          pillarLabel="知识为基"
          conceptId="server-auth-boundary"
          caseTitle="《解剖“前端白屏 + CORS + 401 + 缺环境变量”混合故障》"
          debateQuestion="不会手写每行代码，如何靠白盒地图 5 分钟掌控全栈排错？"
          pitfall="把整屏报错贴给 AI，导致它用 origin: '*' 裸奔绕过安全限制糊弄过关。"
          steps={[
            "打开浏览器 Network 面板区分前端渲染错 vs 401/CORS 接口错。",
            "对照服务端日志与 .env 模板补齐缺失环境变量与白名单域。",
            "写出选型与排错架构决策记录（ADR）。",
          ]}
          deliverable="修好的全栈仓库 + 5 分钟分层排错记录 + ADR"
          verifyCommand="npx tsc --noEmit && npm test"
          starterPackMarkdown={M9_PACK}
          visual={
            <SlideRoughSketch
              title="全栈 X 光三层排错定位"
              width={420}
              height={220}
              boxes={[
                { x: 16, y: 18, w: 386, h: 52, label: "Browser UI 层", sub: "白屏 / Console / Network 状态码", stroke: "#38bdf8", fill: "rgba(56,189,248,0.14)" },
                { x: 16, y: 84, w: 386, h: 52, label: "API 网关层", sub: "CORS 白名单 / 401 鉴权 / .env 核查", stroke: "#fbbf24", fill: "rgba(251,191,36,0.15)" },
                { x: 16, y: 150, w: 386, h: 52, label: "DB 事务层", sub: "SET LOCAL / COMMIT vs ROLLBACK", stroke: "#34d399", fill: "rgba(52,211,153,0.15)" },
              ]}
            />
          }
        />
      </SlideShell>
    </Slide>
  );
}
