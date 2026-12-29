import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import SlideTerminalReplay from "@/components/slides/common/SlideTerminalReplay";
import { slideType } from "@/components/slides/slideTypography";

/**
 * M3 新增可视化页：上线前构建、测试、环境变量三项红绿灯回放。
 */
export default function P30e() {
  return (
    <Slide backgroundColor="#020205" notes="M3 新增图 4：点击回放上线前 3 项终端检查，确认全绿再部署。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m3" activeEntityId="ship_checklist" />
        <div className={`${slideType.eyebrow} font-mono text-emerald-300 tracking-[0.2em]`}>
          M3 图解 · 上线前检查
        </div>
        <h2 className={slideType.title}>上线前跑通这三盏绿灯，再对外发链接</h2>
        <p className={`${slideType.body} text-slate-300`}>
          点击“回放”或“单步”，看环境变量、幂等测试与生产构建如何依次亮绿灯。
        </p>

        <SlideTerminalReplay
          title="pre-deploy-check.sh"
          height={215}
          lines={[
            { text: "npm run check:env", tone: "cmd" },
            { text: "PASS: WEBHOOK_SECRET & DB_URL 已配置，无硬编码密钥", tone: "pass" },
            { text: "npm test -- --grep webhook-idempotency", tone: "cmd" },
            { text: "PASS: 同一 eventId 连发 5 次，额度仅增加 1 次", tone: "pass" },
            { text: "npm run build", tone: "cmd" },
            { text: "PASS: dist/ 产物构建成功，允许上线发布", tone: "pass" },
          ]}
        />
      </SlideShell>
    </Slide>
  );
}
