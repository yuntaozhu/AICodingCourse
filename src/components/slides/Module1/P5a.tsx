import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import SlideSpotTheBug from "@/components/slides/common/SlideSpotTheBug";
import { slideType } from "@/components/slides/slideTypography";

export default function P5a() {
  return (
    <Slide backgroundColor="#020205" notes="案例 02 第 1 幕：用盲猜挑刺揭开大模型心算物理公式翻车。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m1" activeEntityId="web_chat_wall" />
        <div className={`${slideType.eyebrow} font-mono text-gemini-purple tracking-[0.2em]`}>
          案例 02 · 第 1 幕 · 编码认知
        </div>
        <h2 className={slideType.title}>《论文交互实验室》：为什么汽车会算成“-18 m/s 倒车”？</h2>

        <SlideSpotTheBug
          topic="网页 AI 写的刹车减速仿真"
          code={`export function velocityAt(v0: number, decel: number, t: number) {
  // 网页 AI 默认写法：直接套用直线公式
  return v0 - decel * t;
}
// 当初速度 30 m/s、减速度 6 m/s^2、时间拖到 8 秒时：
const v = velocityAt(30, 6, 8); // 结果 = -18 m/s !`}
          choices={[
            { id: "A", label: "第 1 行函数参数写反了", isBug: false },
            { id: "B", label: "第 3 行没做物理下界截断，刹停后速度变成负数倒车", isBug: true },
            { id: "C", label: "TypeScript 浮点数无法算减法", isBug: false },
          ]}
          explanation="当时间 t 超过刹停时间 (v0 / decel = 5s) 后，直线公式会继续往下减，动画里的汽车会原地高速倒车。"
          fixHint="用代码写死物理下界 Math.max(0, v0 - decel * t)，并跑 100 组边界测试拦截！"
        />
      </SlideShell>
    </Slide>
  );
}
