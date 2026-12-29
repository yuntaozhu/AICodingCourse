import Slide from "@/components/Slide";
import SlideRoughSketch from "@/components/slides/common/SlideRoughSketch";

export default function P22() {
  return (
    <section>
      {/* Main Slide */}
      <Slide notes="逆向工程是理解复杂系统的捷径。AI 可以辅助逆向工程。">
        <div className="flex flex-col justify-center h-full max-w-6xl mx-auto">
          <h2 className="slide-title mb-8 font-black italic tracking-tighter text-gemini-cyan glow-text">
            逆向工程：AI 的透视
          </h2>
          <div className="grid grid-cols-2 gap-8">
            <div className="space-y-6">
              <p className="text-xl leading-relaxed font-light opacity-80">
                逆向工程不再是少数专家的专利。AI 能够快速梳理复杂的二进制逻辑，将其转化为可读的架构图和伪代码。
              </p>
              <ul className="space-y-4 text-lg">
                <li className="flex items-start gap-3 group">
                  <span className="text-gemini-cyan group-hover:scale-125 transition-transform text-sm">▶</span>
                  <span className="font-bold text-sm">分析二进制文件和反汇编代码</span>
                </li>
                <li className="flex items-start gap-3 group">
                  <span className="text-gemini-cyan group-hover:scale-125 transition-transform text-sm">▶</span>
                  <span className="font-bold text-sm">还原系统架构和逻辑流程</span>
                </li>
                <li className="flex items-start gap-3 group">
                  <span className="text-gemini-cyan group-hover:scale-125 transition-transform text-sm">▶</span>
                  <span className="font-bold text-sm">识别关键算法和数据结构</span>
                </li>
              </ul>
            </div>
            <div className="flex items-center">
              <SlideRoughSketch
                title="AI 辅助逆向透视流程（Legacy_Module.bin）"
                width={480}
                height={210}
                boxes={[
                  { x: 14, y: 24, w: 132, h: 66, label: "二进制/混淆", sub: "反汇编输入", stroke: "#fb7185", fill: "rgba(251,113,133,0.12)" },
                  { x: 174, y: 24, w: 132, h: 66, label: "协议识别", sub: "AES / 封包头", stroke: "#22d3ee", fill: "rgba(34,211,238,0.12)" },
                  { x: 334, y: 24, w: 132, h: 66, label: "伪代码还原", sub: "85% 逻辑可读", stroke: "#34d399", fill: "rgba(52,211,153,0.12)" },
                  { x: 14, y: 120, w: 452, h: 62, label: "把黑盒老模块翻译成可编写测试的清晰接口", sub: "先读懂边界，再动手改造", stroke: "#a855f7", fill: "rgba(168,85,247,0.1)" },
                ]}
                arrows={[
                  { x1: 146, y1: 57, x2: 174, y2: 57, stroke: "#22d3ee" },
                  { x1: 306, y1: 57, x2: 334, y2: 57, stroke: "#34d399" },
                ]}
              />
            </div>
          </div>
        </div>
      </Slide>

      {/* Sub Slide 1: De-obfuscation */}
      <Slide backgroundColor="#050505" notes="AI 可以将难以阅读的代码还原为清晰的逻辑。">
        <div className="flex flex-col justify-center h-full max-w-6xl mx-auto">
          <div className="text-[10px] font-mono text-gemini-cyan mb-2">DE-OBFUSCATION</div>
          <h3 className="slide-section mb-8 font-bold text-white">代码去混淆：还原真相</h3>
          <div className="grid grid-cols-2 gap-8">
            <div className="p-6 bg-white/5 rounded-2xl border border-white/10">
              <h4 className="text-lg font-bold mb-3 text-gemini-cyan">语义化重命名</h4>
              <p className="text-xs opacity-60 leading-relaxed">
                AI 能够根据变量的用法 and 上下文，将混淆后的 `a`, `b`, `c` 自动重命名为 `userId`, `sessionToken`, `retryCount` 等具有语义的名称。
              </p>
            </div>
            <div className="p-6 bg-white/5 rounded-2xl border border-white/10">
              <h4 className="text-lg font-bold mb-3 text-gemini-purple">结构还原</h4>
              <p className="text-xs opacity-60 leading-relaxed">
                识别被展开的循环、被内联的函数以及被扭曲的控制流（Control Flow Flattening），将其还原为结构清晰的高级语言逻辑。
              </p>
            </div>
          </div>
        </div>
      </Slide>

      {/* Sub Slide 2: Protocol Analysis */}
      <Slide backgroundColor="#050505" notes="AI 能够快速推断出未公开的通信协议。">
        <div className="flex flex-col justify-center h-full text-center max-w-6xl mx-auto">
          <div className="text-[10px] font-mono text-gemini-cyan mb-2">PROTOCOL ANALYSIS</div>
          <h3 className="slide-section mb-10 font-bold text-white">协议推断：破解黑盒</h3>
          <div className="max-w-4xl mx-auto grid grid-cols-2 gap-10 text-left">
            <div className="p-6 bg-white/5 rounded-2xl border border-white/10">
              <h4 className="text-lg font-bold mb-3 text-gemini-cyan">报文结构识别</h4>
              <p className="text-xs opacity-60 leading-relaxed">
                通过分析处理网络数据的二进制代码，AI 能够推断出自定义协议的报文头、校验位、加密算法和负载格式。
              </p>
            </div>
            <div className="p-6 bg-white/5 rounded-2xl border border-white/10">
              <h4 className="text-lg font-bold mb-3 text-gemini-purple">状态机还原</h4>
              <p className="text-xs opacity-60 leading-relaxed">
                分析协议处理逻辑中的分支跳转，AI 能够还原出系统的通信状态机（FSM），帮助开发者理解复杂的交互流程。
              </p>
            </div>
          </div>
        </div>
      </Slide>
    </section>
  );
}
