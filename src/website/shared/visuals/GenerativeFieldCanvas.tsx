import React, { useEffect, useRef, useState } from "react";

interface FlowStream {
  label: string;
  codeTag: string;
  color: string;
  trackYRatio: number;
}

const FLOW_STREAMS: FlowStream[] = [
  { label: "数理推演", codeTag: "invariant.assert()", color: "#38bdf8", trackYRatio: 0.22 },
  { label: "商业决策", codeTag: "redline.check()", color: "#bef264", trackYRatio: 0.41 },
  { label: "文献考据", codeTag: "source.ground()", color: "#a78bfa", trackYRatio: 0.6 },
  { label: "系统工程", codeTag: "schema.parse()", color: "#fbbf24", trackYRatio: 0.79 },
];

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  streamIndex: number;
  phase: number;
  speed: number;
  size: number;
  crossedFlash: number;
}

/**
 * 第二幕通栏算法流场：
 * 左侧为发散摇摆的四类脑力工作概率流，穿过中央“理性立法门”后收束为四条平行确定性轨道，
 * 直观演绎 Coding Everything“只锁慢变量边界，不锁快变量路径”。
 */
export default function GenerativeFieldCanvas() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false
  );
  const [gateActive, setGateActive] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = container.clientWidth || 720;
    let height = container.clientHeight || 380;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      if (!container || !canvas) return;
      width = container.clientWidth || 720;
      height = container.clientHeight || 380;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const particleCount = 175;
    const particles: Particle[] = Array.from({ length: particleCount }, (_, idx) => {
      const streamIndex = idx % FLOW_STREAMS.length;
      return {
        x: Math.random() * width,
        y: height * (0.12 + Math.random() * 0.76),
        vx: 1.3 + Math.random() * 0.85,
        vy: 0,
        streamIndex,
        phase: Math.random() * Math.PI * 2,
        speed: 1.55 + (idx % 6) * 0.24,
        size: 1.65 + (idx % 3) * 0.65,
        crossedFlash: 0,
      };
    });

    let isVisible = true;
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    io.observe(container);

    let animId = 0;
    let tick = 0;

    const drawStaticFrame = () => {
      ctx.fillStyle = "#05070e";
      ctx.fillRect(0, 0, width, height);

      const gateX = width * 0.46;

      ctx.strokeStyle = "rgba(148, 163, 184, 0.07)";
      ctx.lineWidth = 1;
      for (let gx = 48; gx < width; gx += 56) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, height);
        ctx.stroke();
      }

      FLOW_STREAMS.forEach((stream, idx) => {
        const targetY = height * stream.trackYRatio;
        ctx.strokeStyle = stream.color;
        ctx.globalAlpha = 0.72;
        ctx.lineWidth = 1.8;

        ctx.beginPath();
        for (let x = 20; x <= gateX; x += 10) {
          const chaos = Math.sin(x * 0.036 + idx * 1.7) * 34 + Math.cos(x * 0.021 - idx) * 16;
          const y =
            height * 0.5 +
            chaos * (1 - x / gateX) +
            (targetY - height * 0.5) * (x / gateX);
          if (x === 20) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(gateX, targetY);
        ctx.lineTo(width - 28, targetY);
        ctx.stroke();

        ctx.globalAlpha = 0.92;
        ctx.fillStyle = stream.color;
        ctx.font = "600 12px ui-monospace, SFMono-Regular, Menlo, monospace";
        ctx.fillText(`→ ${stream.label} · ${stream.codeTag}`, Math.max(gateX + 18, width - 230), targetY - 9);
      });

      ctx.globalAlpha = 1;
      const grad = ctx.createLinearGradient(gateX, 18, gateX, height - 18);
      grad.addColorStop(0, "rgba(56, 189, 248, 0.08)");
      grad.addColorStop(0.5, "rgba(190, 242, 100, 0.96)");
      grad.addColorStop(1, "rgba(56, 189, 248, 0.08)");
      ctx.strokeStyle = grad;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(gateX, 18);
      ctx.lineTo(gateX, height - 18);
      ctx.stroke();
    };

    if (reducedMotion) {
      drawStaticFrame();
      return () => {
        ro.disconnect();
        io.disconnect();
      };
    }

    const render = () => {
      animId = requestAnimationFrame(render);
      if (!isVisible) return;

      tick += 0.024;
      const gateX = width * 0.46;

      // 丝滑流场拖尾
      ctx.fillStyle = "rgba(5, 7, 14, 0.24)";
      ctx.fillRect(0, 0, width, height);

      // 右侧确定性轨道导引线与左侧混沌区提示
      if (gateActive) {
        FLOW_STREAMS.forEach((stream) => {
          const ty = height * stream.trackYRatio;
          ctx.strokeStyle = "rgba(190, 242, 100, 0.11)";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(gateX, ty);
          ctx.lineTo(width - 24, ty);
          ctx.stroke();

          // 立法门卡口靶点
          ctx.fillStyle = stream.color;
          ctx.globalAlpha = 0.75;
          ctx.beginPath();
          ctx.arc(gateX, ty, 3.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
        });
      }

      // 更新粒子运动与跨门闪光校准
      for (const p of particles) {
        const stream = FLOW_STREAMS[p.streamIndex];
        const targetY = height * stream.trackYRatio;
        const prevX = p.x;

        if (!gateActive || p.x < gateX) {
          const curl =
            Math.sin(p.x * 0.019 + tick + p.phase) * 1.75 +
            Math.cos(p.y * 0.026 - tick * 1.25) * 1.35;
          p.vx = p.speed * (gateActive ? 1.0 : 0.94);
          p.vy = curl;
        } else {
          const dy = targetY - p.y;
          p.vx = p.speed * 1.48;
          p.vy = dy * 0.19;
        }

        p.x += p.vx;
        p.y += p.vy;

        if (gateActive && prevX < gateX && p.x >= gateX) {
          p.crossedFlash = 1;
        }
        if (p.crossedFlash > 0) {
          p.crossedFlash = Math.max(0, p.crossedFlash - 0.06);
        }

        if (p.x > width - 14) {
          p.x = 10;
          p.y = height * (0.12 + Math.random() * 0.76);
          p.crossedFlash = 0;
        }
        if (p.y < 14) p.y = 14;
        if (p.y > height - 14) p.y = height - 14;

        ctx.fillStyle = p.crossedFlash > 0.35 ? "#ffffff" : stream.color;
        ctx.globalAlpha = gateActive && p.x >= gateX ? 0.95 : 0.68;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size + p.crossedFlash * 1.6, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;

      // 中央双重光束“理性立法门”
      if (gateActive) {
        const pulse = 0.78 + Math.sin(tick * 2.4) * 0.2;

        // 光晕柱
        const glowGrad = ctx.createLinearGradient(gateX - 18, 0, gateX + 18, 0);
        glowGrad.addColorStop(0, "rgba(190, 242, 100, 0)");
        glowGrad.addColorStop(0.5, "rgba(190, 242, 100, 0.12)");
        glowGrad.addColorStop(1, "rgba(56, 189, 248, 0)");
        ctx.fillStyle = glowGrad;
        ctx.fillRect(gateX - 18, 16, 36, height - 32);

        const gateGrad = ctx.createLinearGradient(gateX, 16, gateX, height - 16);
        gateGrad.addColorStop(0, "rgba(56, 189, 248, 0.12)");
        gateGrad.addColorStop(0.5, `rgba(190, 242, 100, ${pulse})`);
        gateGrad.addColorStop(1, "rgba(56, 189, 248, 0.12)");
        ctx.strokeStyle = gateGrad;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(gateX, 16);
        ctx.lineTo(gateX, height - 16);
        ctx.stroke();

        const pillW = 138;
        const pillH = 26;
        ctx.fillStyle = "rgba(8, 13, 22, 0.92)";
        ctx.strokeStyle = "rgba(190, 242, 100, 0.65)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(gateX - pillW / 2, 14, pillW, pillH, 13);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#bef264";
        ctx.font = "600 11px ui-monospace, SFMono-Regular, Menlo, monospace";
        ctx.textAlign = "center";
        ctx.fillText("理性立法门 · GATE", gateX, 31);
        ctx.textAlign = "left";
      }

      // 左右分区顶标与右侧轨道读数
      ctx.fillStyle = "rgba(255, 255, 255, 0.32)";
      ctx.font = "500 10px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.fillText("FAST VARIABLES // 自由探索路径", 22, 28);
      if (width > 640) {
        ctx.fillStyle = gateActive ? "rgba(190, 242, 100, 0.68)" : "rgba(255, 107, 0, 0.65)";
        ctx.fillText(
          gateActive ? "SLOW VARIABLES // 确定性边界轨道" : "UNBOUNDED // 失去边界后持续发散",
          gateX + 86,
          28
        );
      }

      FLOW_STREAMS.forEach((stream) => {
        const ty = height * stream.trackYRatio;
        ctx.fillStyle = gateActive ? stream.color : "rgba(248, 113, 113, 0.55)";
        ctx.font = "600 11px ui-monospace, SFMono-Regular, Menlo, monospace";
        const labelText =
          width > 560
            ? gateActive
              ? `→ ${stream.label} · ${stream.codeTag}`
              : `~ ${stream.label} (drift)`
            : gateActive
              ? `→ ${stream.label}`
              : `~ ${stream.label}`;
        ctx.fillText(labelText, Math.max(gateX + 14, width - (width > 560 ? 226 : 100)), ty - 8);
      });
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
      ro.disconnect();
      io.disconnect();
    };
  }, [reducedMotion, gateActive]);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-[360px] sm:h-[420px] border-y border-white/12 bg-[#05070e] overflow-hidden"
    >
      {/* 建筑级半透明背景水印字：强化 Coding Everything 哲学印记 */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-0 flex items-center justify-between px-6 sm:px-14 opacity-[0.045] font-[family-name:var(--font-display)] text-[64px] sm:text-[128px] tracking-[0.08em] text-white leading-none"
      >
        <span>EXPLORE</span>
        <span>VERIFY</span>
      </div>

      <canvas
        ref={canvasRef}
        className="relative z-10 w-full h-full block"
        aria-label="混沌概率流经过理性立法门收束为有序轨道的算法流场演示"
      />

      <div className="max-w-6xl mx-auto absolute bottom-4 left-0 right-0 z-20 px-5 sm:px-8 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="flex items-center gap-2 text-[11px] font-mono text-white/85 bg-black/75 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/15">
          <span
            className={`inline-block w-2 h-2 rounded-full ${
              gateActive ? "bg-[#bef264]" : "bg-[#ff6b00]"
            }`}
          />
          <span>
            {gateActive
              ? "CODING BOUNDARIES · 四类跨界工作流沿代码边界稳定并行"
              : "NO GATE · 撤去边界后，四路脑力工作在噪声中持续漂移"}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setGateActive((prev) => !prev)}
          className="pointer-events-auto liquid-glass-pill text-xs font-mono px-4 py-1.5 rounded-full text-white/95 transition-all active:scale-[0.97] cursor-pointer"
        >
          {gateActive ? "撤去立法门看看" : "恢复理性立法门"}
        </button>
      </div>
    </div>
  );
}
