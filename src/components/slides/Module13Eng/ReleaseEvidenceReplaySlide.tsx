import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import SlideTerminalReplay from "@/components/slides/common/SlideTerminalReplay";
import { slideType } from "@/components/slides/slideTypography";

/**
 * M13-Eng 新增可视化页：毕业上线前所有检查命令的终端证据汇总回放。
 */
export default function ReleaseEvidenceReplaySlide() {
  return (
    <Slide backgroundColor="#020205" notes="M13-Eng 新增图 4：一键回放生产放行所需的全部命令行证据。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m13-eng" activeEntityId="e2e_production_plane" />
        <div className={`${slideType.eyebrow} font-mono text-emerald-300 tracking-[0.2em]`}>
          M13-Eng 图解 · 放行证据包
        </div>
        <h2 className={slideType.title}>不听口头汇报：拿这四条命令行全绿证据换上线签字</h2>

        <SlideTerminalReplay
          title="capstone-release-evidence.sh"
          height={215}
          lines={[
            { text: "npx tsc --noEmit && npm run build", tone: "cmd" },
            { text: "PASS: 0 类型错误，生产包构建完成", tone: "pass" },
            { text: "npm test -- --grep tenant-rls", tone: "cmd" },
            { text: "PASS: 跨租户探针返回 0 行，Pre-filter 生效", tone: "pass" },
            { text: "npx promptfoo eval --exit-code", tone: "cmd" },
            { text: "PASS: 双层评测与红队 24/24 通过，允许人类负责人签字发布", tone: "pass" },
          ]}
        />
      </SlideShell>
    </Slide>
  );
}
