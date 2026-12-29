import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import SlideTerminalReplay from "@/components/slides/common/SlideTerminalReplay";
import { slideType } from "@/components/slides/slideTypography";

/**
 * M9 新增可视化页：4 种典型混合故障在控制台里的真实报错原文回放。
 */
export default function V6d() {
  return (
    <Slide backgroundColor="#020205" notes="M9 新增图 3：认清 4 种报错长什么样，以后不再整页截图盲问 AI。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m9" activeEntityId="error_decoding" />
        <div className={`${slideType.eyebrow} font-mono text-rose-300 tracking-[0.2em]`}>
          M9 图解 · 4 种报错原文
        </div>
        <h2 className={slideType.title}>认识这四行报错原文，排错不再靠猜</h2>

        <SlideTerminalReplay
          title="browser-and-server-errors.log"
          height={220}
          lines={[
            { text: "[白屏] TypeError: Cannot read properties of undefined (reading 'map')", tone: "fail" },
            { text: "[CORS] Access to fetch blocked by CORS policy: No 'Access-Control-Allow-Origin'", tone: "fail" },
            { text: "[401]  POST /api/orders 401 (Unauthorized) — missing Bearer token", tone: "warn" },
            { text: "[ENV]  Error: DATABASE_URL is not defined in process.env", tone: "fail" },
            { text: "逐条对号入座后，4 处故障 5 分钟全部转绿", tone: "pass" },
          ]}
        />
      </SlideShell>
    </Slide>
  );
}
