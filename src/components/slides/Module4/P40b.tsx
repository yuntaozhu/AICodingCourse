import Slide from "@/components/Slide";
import SlideBeforeAfterDiff from "@/components/slides/common/SlideBeforeAfterDiff";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

/**
 * M4 新增可视化页：同一提示词在无规则 vs 有目录级 .mdc 规则下的输出差异。
 */
export default function P40b() {
  return (
    <Slide backgroundColor="#020205" notes="M4 新增图 1：对比没有 .mdc 宪法与挂载 .mdc 后的代码输出差异。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m4" activeEntityId="mdc_rule_constitution" />
        <div className={`${slideType.eyebrow} font-mono text-cyan-300 tracking-[0.2em]`}>
          M4 图解 · 有规则 vs 无规则
        </div>
        <h2 className={slideType.title}>同一句提示词，有没有 .mdc 宪法是两套结果</h2>

        <SlideBeforeAfterDiff
          badTitle="无规则：AI 每次自由发挥"
          goodTitle="挂载 .mdc：自动遵守项目铁律"
          badCode={`// AI 顺手写死密钥，也没做入参校验
const key = "sk-live-hardcoded";
app.post("/brief", (req, res) => save(req.body));`}
          goodCode={`// 命中 .cursor/rules/10-api.mdc
const key = process.env.API_KEY;
app.post("/brief", validate(BriefSchema), (req, res) => save(req.body));`}
          terminalCommand="npm run audit:rules"
          terminalResult="有规则组 0 处硬编码密钥 · 100% 路由带 Zod 校验"
        />
      </SlideShell>
    </Slide>
  );
}
