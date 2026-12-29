import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import SlideSpotTheBug from "@/components/slides/common/SlideSpotTheBug";
import { slideType } from "@/components/slides/slideTypography";

export default function P91() {
  return (
    <Slide backgroundColor="#020205" notes="M7 第 1 页：盲猜诊断 1000 行多模型控制台为何接入第 4 个模型时崩溃。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m7" activeEntityId="seventy_percent_wall" />
        <div className={`${slideType.eyebrow} font-mono text-rose-400 tracking-[0.2em]`}>
          Module 7 · 第 1 幕 · 70% 崩溃魔咒
        </div>
        <h2 className={slideType.title}>
          接入第 4 个大模型后，为什么计费和历史记录全崩了？
        </h2>

        <SlideSpotTheBug
          topic="1000 行单文件多模型比价控制台"
          code={`// App.tsx 第 840 行：界面、计费、存储全混在一个文件
async function runCompare(modelId: string, prompt: string) {
  const cost = tokens * PRICE_PER_M[modelId]; // 单位误按元/千Token混算
  localStorage.setItem("eval_v2", JSON.stringify(results)); // 改了键名清空旧记录
  renderTable();
}`}
          choices={[
            { id: "A", label: "第 3–4 行计费与存储耦合在 UI 文件里，改一处牵连全局", isBug: true },
            { id: "B", label: "async 函数不能调用 renderTable", isBug: false },
            { id: "C", label: "localStorage 不能存 JSON 字符串", isBug: false },
          ]}
          explanation="单文件膨胀到 1000 行后，AI 每次改新模型渠道都会顺手改坏邻近的计费单位或存储键名，造成“修一坏二”。"
          fixHint="停下继续叠功能，立即执行四层拆分并补齐 5 条回归测试！"
        />
      </SlideShell>
    </Slide>
  );
}
