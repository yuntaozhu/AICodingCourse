import React, { useEffect, useRef, useState } from "react";

interface LatticeNode {
  id: string;
  label: string;
  sub: string;
  codeCall: string;
  impact: string;
  xPct: number;
  yPct: number;
  links: number[];
}

const LATTICE_NODES: LatticeNode[] = [
  {
    id: "spec",
    label: "SPEC 边界",
    sub: "先定目标与禁区",
    codeCall: "spec.lock(redlines)",
    impact: "一处边界更新，下游 Schema 契约、原始语料准入与控制核同步收紧。",
    xPct: 18,
    yPct: 24,
    links: [1, 2, 4],
  },
  {
    id: "schema",
    label: "Schema 契约",
    sub: "结构化输入输出",
    codeCall: "schema.contract(io)",
    impact: "字段定义一旦修订，关联门禁立即拦截所有旧口径输出，杜绝跨模块分裂。",
    xPct: 50,
    yPct: 14,
    links: [0, 3, 4],
  },
  {
    id: "vault",
    label: "原始语料",
    sub: "可回查真实出处",
    codeCall: "vault.ground(sources)",
    impact: "本地积累的一手资料与判断索引，让任何新模型一接入就继承你的长期记忆。",
    xPct: 16,
    yPct: 72,
    links: [0, 4, 5],
  },
  {
    id: "gate",
    label: "确定性门禁",
    sub: "越界自动拦截",
    codeCall: "gate.assert(invariants)",
    impact: "把人工盯屏改为机器客观核验，不符合规则的生成结果当场退回重算。",
    xPct: 82,
    yPct: 24,
    links: [1, 4, 7],
  },
  {
    id: "center",
    label: "主权控制核",
    sub: "人守最终裁决",
    codeCall: "human.legislate(order)",
    impact: "Coding Everything 的中枢：人负责定规则与拍板例外，AI 负责在轨道内高速执行。",
    xPct: 50,
    yPct: 50,
    links: [0, 1, 2, 3, 5, 6, 7],
  },
  {
    id: "counter",
    label: "反例边界",
    sub: "记录踩坑现场",
    codeCall: "counter.record(failure)",
    impact: "每一次错误不再白白流逝，写进反例库后永久免疫同类幻觉与偏差。",
    xPct: 33,
    yPct: 84,
    links: [2, 4, 6],
  },
  {
    id: "lint",
    label: "一致性体检",
    sub: "扫除断链与过期",
    codeCall: "kb.lint(consistency)",
    impact: "定期扫描过期判断、互相冲突的条目与失效引用，保持外脑高信噪比。",
    xPct: 68,
    yPct: 84,
    links: [4, 5, 7],
  },
  {
    id: "snapshot",
    label: "版本快照",
    sub: "跨项目直接复用",
    codeCall: "control.export(pack)",
    impact: "把验证成熟的控制面打包带入下一个课题，不必每次面对空白聊天框重来。",
    xPct: 84,
    yPct: 70,
    links: [3, 4, 6],
  },
];

function evalQuadBezier(
  p0: { x: number; y: number },
  cp: { x: number; y: number },
  p1: { x: number; y: number },
  t: number
) {
  const mt = 1 - t;
  return {
    x: mt * mt * p0.x + 2 * mt * t * cp.x + t * t * p1.x,
    y: mt * mt * p0.y + 2 * mt * t * cp.y + t * t * p1.y,
  };
}

/**
 * 第四幕：会呼吸的第二外脑双链星图（Canvas 柔光贝塞尔突触 + 玻璃态交互节点 + 节点立法公式回响）
 */
export default function SovereignLatticeCanvas() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [connected, setConnected] = useState(true);
  const [activeNodeIdx, setActiveNodeIdx] = useState<number>(4);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = stage.clientWidth || 880;
    let height = stage.clientHeight || 440;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      if (!stage || !canvas) return;
      width = stage.clientWidth || 880;
      height = stage.clientHeight || 440;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(stage);

    let isVisible = true;
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    io.observe(stage);

    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    let rafId = 0;
    let tick = 0;

    const render = () => {
      if (!reducedMotion) {
        rafId = requestAnimationFrame(render);
      }
      if (!isVisible) return;

      tick += 0.018;
      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.5;
      const cy = height * 0.5;

      // 1. 中心体积光晕与同心极坐标星盘
      const auraRadius = Math.min(width, height) * 0.54;
      const aura = ctx.createRadialGradient(cx, cy, 8, cx, cy, auraRadius);
      if (connected) {
        aura.addColorStop(0, "rgba(190, 242, 100, 0.17)");
        aura.addColorStop(0.45, "rgba(56, 189, 248, 0.08)");
        aura.addColorStop(1, "rgba(5, 5, 7, 0)");
      } else {
        aura.addColorStop(0, "rgba(255, 107, 0, 0.13)");
        aura.addColorStop(0.5, "rgba(255, 107, 0, 0.03)");
        aura.addColorStop(1, "rgba(5, 5, 7, 0)");
      }
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, width, height);

      // 十字准星暗线
      ctx.strokeStyle = "rgba(255, 255, 255, 0.04)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx, 16);
      ctx.lineTo(cx, height - 16);
      ctx.moveTo(24, cy);
      ctx.lineTo(width - 24, cy);
      ctx.stroke();

      const ringRadii = [auraRadius * 0.42, auraRadius * 0.72, auraRadius * 0.96];
      ringRadii.forEach((r, idx) => {
        ctx.save();
        ctx.strokeStyle = connected
          ? `rgba(56, 189, 248, ${0.16 - idx * 0.035})`
          : "rgba(255, 107, 0, 0.09)";
        ctx.lineWidth = 1;
        ctx.setLineDash(idx === 1 ? [4, 8] : [2, 10]);
        ctx.lineDashOffset = tick * (idx % 2 === 0 ? 18 : -14);
        ctx.beginPath();
        ctx.arc(cx, cy, r + Math.sin(tick + idx) * 3, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      });

      const pts = LATTICE_NODES.map((n) => ({
        x: (n.xPct / 100) * width,
        y: (n.yPct / 100) * height,
      }));

      // 2. 柔滑贝塞尔突触连线 + 双向彗尾光脉冲
      if (connected) {
        LATTICE_NODES.forEach((node, i) => {
          node.links.forEach((j) => {
            if (j <= i) return;
            const p0 = pts[i];
            const p1 = pts[j];
            const isHighlighted = i === activeNodeIdx || j === activeNodeIdx;

            const midX = (p0.x + p1.x) * 0.5;
            const midY = (p0.y + p1.y) * 0.5;
            const bend = (i + j) % 2 === 0 ? 0.14 : -0.14;
            const cp = {
              x: midX + (cy - midY) * bend,
              y: midY + (midX - cx) * bend,
            };

            const lineGrad = ctx.createLinearGradient(p0.x, p0.y, p1.x, p1.y);
            if (isHighlighted) {
              lineGrad.addColorStop(0, "rgba(56, 189, 248, 0.6)");
              lineGrad.addColorStop(0.5, "rgba(190, 242, 100, 0.95)");
              lineGrad.addColorStop(1, "rgba(56, 189, 248, 0.6)");
            } else {
              lineGrad.addColorStop(0, "rgba(56, 189, 248, 0.16)");
              lineGrad.addColorStop(0.5, "rgba(190, 242, 100, 0.25)");
              lineGrad.addColorStop(1, "rgba(56, 189, 248, 0.16)");
            }

            ctx.save();
            ctx.strokeStyle = lineGrad;
            ctx.lineWidth = isHighlighted ? 2.2 : 1.05;
            if (isHighlighted) {
              ctx.shadowColor = "rgba(190, 242, 100, 0.6)";
              ctx.shadowBlur = 12;
            }
            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.quadraticCurveTo(cp.x, cp.y, p1.x, p1.y);
            ctx.stroke();
            ctx.restore();

            if (isHighlighted && !reducedMotion) {
              const baseT = (tick * 0.44 + (i * 0.19 + j * 0.13)) % 1;
              for (let k = 0; k < 5; k++) {
                const tailT = Math.max(0, baseT - k * 0.022);
                const pt = evalQuadBezier(p0, cp, p1, tailT);
                const alpha = 0.96 - k * 0.18;
                const radius = 3.8 - k * 0.55;
                ctx.fillStyle = `rgba(190, 242, 100, ${alpha})`;
                ctx.beginPath();
                ctx.arc(pt.x, pt.y, radius, 0, Math.PI * 2);
                ctx.fill();
              }
            }
          });
        });
      }
    };

    render();
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
    };
  }, [connected, activeNodeIdx]);

  const activeNode = LATTICE_NODES[activeNodeIdx] ?? LATTICE_NODES[4];

  return (
    <div className="w-full border-y border-white/12 bg-[#050507] py-8">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs font-mono text-white/60">
            {connected
              ? "CODING MEMORY · 点击或悬停任意节点，查看一处规则如何联动整座第二外脑"
              : "ISOLATED FILES · 连线断开后，零散提示词与笔记退化为彼此失联的死文本"}
          </div>

          <button
            type="button"
            onClick={() => setConnected((prev) => !prev)}
            className="liquid-glass-pill px-4 py-1.5 rounded-full text-xs font-mono text-white/95 cursor-pointer active:scale-[0.97] transition-all"
          >
            {connected ? "打散成孤立文件看看" : "恢复双链控制网络"}
          </button>
        </div>

        {/* 桌面端星图画布 */}
        <div
          ref={stageRef}
          className="relative hidden md:block w-full h-[440px] overflow-hidden"
        >
          <canvas
            ref={canvasRef}
            className="absolute inset-0 w-full h-full block"
            aria-label="规则与知识节点连接成网的第二外脑星图"
          />

          {LATTICE_NODES.map((node, idx) => {
            const isActive = idx === activeNodeIdx;
            const isNeighbor = connected && LATTICE_NODES[activeNodeIdx]?.links.includes(idx);
            const isCenter = idx === 4;

            return (
              <button
                key={node.id}
                type="button"
                onClick={() => {
                  setConnected(true);
                  setActiveNodeIdx(idx);
                }}
                onMouseEnter={() => {
                  if (connected) setActiveNodeIdx(idx);
                }}
                style={{
                  left: `${node.xPct}%`,
                  top: `${node.yPct}%`,
                }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-2xl px-3.5 py-2.5 text-left backdrop-blur-md transition-all duration-300 cursor-pointer ${
                  !connected
                    ? "border border-[#ff6b00]/45 bg-[#0d0708]/90 text-white/80 hover:border-[#ff6b00]"
                    : isActive
                      ? "z-20 scale-105 border border-[#bef264] bg-[#0b120d]/95 shadow-[0_0_32px_rgba(190,242,100,0.32)]"
                      : isNeighbor
                        ? "z-10 border border-sky-400/60 bg-[#090e18]/92 shadow-[0_0_20px_rgba(56,189,248,0.18)]"
                        : "border border-white/15 bg-[#080a0f]/88 hover:border-white/35"
                } ${isCenter ? "min-w-[152px]" : "min-w-[136px]"}`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      !connected
                        ? "bg-[#ff6b00]"
                        : isActive
                          ? "bg-[#bef264]"
                          : isNeighbor
                            ? "bg-sky-400"
                            : "bg-white/45"
                    }`}
                  />
                  <span className="text-xs font-semibold text-white whitespace-nowrap">
                    {node.label}
                  </span>
                </div>
                <div className="mt-0.5 pl-4 text-[10px] font-mono text-white/55 whitespace-nowrap">
                  {node.sub}
                </div>
              </button>
            );
          })}
        </div>

        {/* 移动端双列节点网格 */}
        <div className="md:hidden grid grid-cols-2 gap-2.5">
          {LATTICE_NODES.map((node, idx) => {
            const isActive = idx === activeNodeIdx;
            return (
              <button
                key={node.id}
                type="button"
                onClick={() => {
                  setConnected(true);
                  setActiveNodeIdx(idx);
                }}
                className={`rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                  isActive && connected
                    ? "border-[#bef264] bg-[#bef264]/10"
                    : "border-white/12 bg-white/[0.03]"
                }`}
              >
                <div className="text-xs font-semibold text-white">{node.label}</div>
                <div className="mt-0.5 text-[10px] font-mono text-white/55">{node.sub}</div>
              </button>
            );
          })}
        </div>

        {/* 底部节点公式与传导效应回响栏 */}
        <div className="border-t border-white/10 pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          {connected ? (
            <>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-mono px-2.5 py-0.5 rounded-full bg-[#bef264]/12 border border-[#bef264]/40 text-[#bef264]">
                  {activeNode.codeCall}
                </span>
                <span className="font-semibold text-white">{activeNode.label}：</span>
                <span className="text-white/75">{activeNode.impact}</span>
              </div>
              <span className="font-mono text-[11px] text-sky-300/85 shrink-0">
                关联传导 {activeNode.links.length} 个相邻节点
              </span>
            </>
          ) : (
            <div className="font-mono text-[#ff8c38]">
              孤立状态：没有代码化索引与双链校验，每次开启新对话，人都要充当人工剪贴板重新搬运背景。
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
