import Slide from "@/components/Slide";
import SlideRoughSketch from "@/components/slides/common/SlideRoughSketch";

export default function P13() {
  return (
    <section>
      {/* Main Slide */}
      <Slide notes="全量代码库理解让跨模块重构变得简单。AI 可以理解整个依赖链。">
        <div className="slide-shell max-w-6xl mx-auto">
          <h2 className="slide-title font-black italic tracking-tighter text-white">
            跨模块重构：AI 的全局视野
          </h2>
          <div className="slide-grid-2 flex-1 min-h-0">
            <div className="slide-stack justify-center">
              <div className="slide-card hover:bg-white/10 transition-all">
                <h3 className="slide-section text-gemini-cyan mb-2">Global Vision</h3>
                <p className="slide-body leading-relaxed">AI 不再是“管中窥豹”，而是拥有整个代码库的依赖关系图。它知道每一个函数被谁调用，每一个类型在哪里被引用。</p>
              </div>
              <div className="slide-card hover:bg-white/10 transition-all">
                <h3 className="slide-section text-gemini-purple mb-2">Deep Refactoring</h3>
                <p className="slide-body leading-relaxed">自动识别重构对下游模块的影响。当你修改一个核心接口时，AI 会自动找出所有需要同步修改的地方。</p>
              </div>
            </div>
            <div className="flex items-center justify-center relative">
              <SlideRoughSketch
                title="核心接口变更的下游依赖影响图"
                width={460}
                height={230}
                boxes={[
                  { x: 14, y: 80, w: 135, h: 66, label: "核心支付接口", sub: "修改入参/返回值", stroke: "#22d3ee", fill: "rgba(34,211,238,0.14)" },
                  { x: 245, y: 18, w: 195, h: 52, label: "订单结算路由", sub: "同步补齐字段", stroke: "#a855f7", fill: "rgba(168,85,247,0.12)" },
                  { x: 245, y: 88, w: 195, h: 52, label: "前端支付卡片", sub: "同步更新类型", stroke: "#34d399", fill: "rgba(52,211,153,0.12)" },
                  { x: 245, y: 158, w: 195, h: 52, label: "回归测试套件", sub: "tsc + 单测验真", stroke: "#fbbf24", fill: "rgba(251,191,36,0.12)" },
                ]}
                arrows={[
                  { x1: 149, y1: 100, x2: 245, y2: 44, stroke: "#a855f7" },
                  { x1: 149, y1: 113, x2: 245, y2: 114, stroke: "#34d399" },
                  { x1: 149, y1: 126, x2: 245, y2: 184, stroke: "#fbbf24" },
                ]}
              />
            </div>
          </div>
        </div>
      </Slide>

      {/* Sub Slide 1: Refactoring Scenario */}
      <Slide backgroundColor="#050505" notes="修改一个核心接口，在传统开发中是噩梦，在 AI Native 中是日常。">
        <div className="slide-shell max-w-6xl mx-auto">
          <div className="slide-eyebrow font-mono text-gemini-cyan">REFACTORING SCENARIO</div>
          <h3 className="slide-title font-bold text-white">场景：核心支付接口升级</h3>
          <div className="slide-grid-2 flex-1 min-h-0">
            <div className="slide-stack">
              <div className="slide-callout slide-callout-warn">
                <h4 className="slide-card-title text-red-400 mb-1">Before (Manual)</h4>
                <p className="slide-body leading-relaxed mb-0">
                  修改 <code className="text-white">PaymentService</code> 接口 → 编译报错 → 手动修改 20+ 个调用点 → 漏掉一个反射调用 → 线上事故。
                </p>
              </div>
              <div className="slide-callout">
                <h4 className="slide-card-title text-emerald-400 mb-1">After (AI-Led)</h4>
                <p className="slide-body leading-relaxed mb-0">
                  告知 AI: &quot;升级 PaymentService 接口，增加多币种支持，并同步修改所有调用方。&quot;
                </p>
              </div>
            </div>
            <div className="slide-card flex flex-col justify-center">
              <h4 className="slide-card-title mb-3">AI 的执行路径</h4>
              <ul className="slide-stack gap-3">
                <li className="flex items-center gap-3 slide-body">
                  <span className="w-6 h-6 rounded-full bg-gemini-cyan/20 text-gemini-cyan flex items-center justify-center slide-meta shrink-0">1</span>
                  <span>扫描全量代码，构建调用链拓扑。</span>
                </li>
                <li className="flex items-center gap-3 slide-body">
                  <span className="w-6 h-6 rounded-full bg-gemini-cyan/20 text-gemini-cyan flex items-center justify-center slide-meta shrink-0">2</span>
                  <span>自动修改接口定义及所有实现类。</span>
                </li>
                <li className="flex items-center gap-3 slide-body">
                  <span className="w-6 h-6 rounded-full bg-gemini-cyan/20 text-gemini-cyan flex items-center justify-center slide-meta shrink-0">3</span>
                  <span>更新单元测试，确保逻辑闭环。</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </Slide>

      {/* Sub Slide 2: The Ripple Effect */}
      <Slide backgroundColor="#050505" notes="AI 不仅修改代码，还理解修改带来的连锁反应。">
        <div className="slide-shell max-w-6xl mx-auto text-center justify-center">
          <div className="slide-eyebrow font-mono text-gemini-cyan">THE RIPPLE EFFECT</div>
          <h3 className="slide-title font-bold text-white">掌控连锁反应</h3>
          <div className="slide-card max-w-4xl mx-auto relative overflow-hidden bg-gradient-to-br from-gemini-cyan/10 to-gemini-purple/10">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-gemini-cyan to-transparent"></div>
            <p className="slide-body mb-6 italic leading-relaxed">
              &quot;AI 能够预判修改 A 模块会对 B 模块的性能或 C 模块的安全产生什么影响。&quot;
            </p>
            <div className="slide-grid-2 text-left">
              <div className="slide-stack gap-1">
                <h4 className="slide-card-title text-gemini-cyan mb-0">逻辑一致性检查</h4>
                <p className="slide-body leading-relaxed mb-0">确保重构后的业务逻辑在所有边界条件下依然保持一致。</p>
              </div>
              <div className="slide-stack gap-1">
                <h4 className="slide-card-title text-gemini-purple mb-0">性能回归预警</h4>
                <p className="slide-body leading-relaxed mb-0">如果重构引入了潜在的性能瓶颈（如 N+1 查询），AI 会主动提示。</p>
              </div>
            </div>
          </div>
        </div>
      </Slide>
    </section>
  );
}
