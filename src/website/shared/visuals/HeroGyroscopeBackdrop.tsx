import React from "react";

export type HeroControlMode = "control" | "chaos";

interface HeroGyroscopeBackdropProps {
  mode?: HeroControlMode;
}

const CONTROL_PARTICLES = [
  { cx: 342, cy: 238, r: 3.6, color: "#bef264" },
  { cx: 1098, cy: 262, r: 3.8, color: "#38bdf8" },
  { cx: 430, cy: 612, r: 3.2, color: "#a78bfa" },
  { cx: 1010, cy: 598, r: 3.6, color: "#bef264" },
  { cx: 256, cy: 416, r: 2.8, color: "#38bdf8" },
  { cx: 1188, cy: 434, r: 2.8, color: "#bef264" },
  { cx: 720, cy: 132, r: 3.4, color: "#38bdf8" },
  { cx: 720, cy: 716, r: 3.2, color: "#a78bfa" },
  { cx: 525, cy: 186, r: 2.4, color: "#bef264" },
  { cx: 924, cy: 662, r: 2.6, color: "#38bdf8" },
];

const CHAOS_PARTICLES = [
  { cx: 196, cy: 148, r: 4.0, dx: -34, dy: -24 },
  { cx: 1236, cy: 172, r: 3.8, dx: 42, dy: -18 },
  { cx: 224, cy: 690, r: 3.6, dx: -28, dy: 30 },
  { cx: 1192, cy: 668, r: 4.2, dx: 36, dy: 28 },
  { cx: 140, cy: 404, r: 3.2, dx: -38, dy: 12 },
  { cx: 1312, cy: 446, r: 3.4, dx: 40, dy: -14 },
  { cx: 582, cy: 108, r: 3.5, dx: -16, dy: -32 },
  { cx: 886, cy: 742, r: 3.4, dx: 22, dy: 34 },
  { cx: 364, cy: 274, r: 2.8, dx: -24, dy: -16 },
  { cx: 1068, cy: 554, r: 3.0, dx: 26, dy: 22 },
];

/**
 * 0ms 首屏瞬开 & 减弱动画降级专用高精度星环底图：
 * 与 3D WebGL 控制面保持一致的三环陀螺、地平线透视网与光纤构图，
 * 支持控制面锁定（control）与去尺度失控（chaos）双态切换。
 */
export default function HeroGyroscopeBackdrop({ mode = "control" }: HeroGyroscopeBackdropProps) {
  const isChaos = mode === "chaos";

  return (
    <svg
      viewBox="0 0 1440 840"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none select-none"
    >
      <defs>
        <radialGradient id="ceHeroAura" cx="50%" cy="46%" r="54%">
          <stop
            offset="0%"
            stopColor={isChaos ? "#ff6b00" : "#38bdf8"}
            stopOpacity={isChaos ? "0.18" : "0.14"}
          />
          <stop
            offset="48%"
            stopColor={isChaos ? "#ff6b00" : "#bef264"}
            stopOpacity={isChaos ? "0.08" : "0.07"}
          />
          <stop offset="100%" stopColor="#050507" stopOpacity="0" />
        </radialGradient>

        <linearGradient id="ceHorizonFade" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={isChaos ? "#ff6b00" : "#38bdf8"} stopOpacity="0" />
          <stop offset="45%" stopColor={isChaos ? "#ff6b00" : "#38bdf8"} stopOpacity="0.28" />
          <stop offset="100%" stopColor={isChaos ? "#ff6b00" : "#bef264"} stopOpacity="0.06" />
        </linearGradient>

        <linearGradient id="ceFiberLime" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={isChaos ? "#ff6b00" : "#38bdf8"} stopOpacity="0.1" />
          <stop offset="50%" stopColor={isChaos ? "#ff8c38" : "#bef264"} stopOpacity="0.55" />
          <stop offset="100%" stopColor={isChaos ? "#ff6b00" : "#38bdf8"} stopOpacity="0.1" />
        </linearGradient>
      </defs>

      {/* 背景体积光晕 */}
      <rect width="1440" height="840" fill="#050507" />
      <rect width="1440" height="840" fill="url(#ceHeroAura)" />

      {/* 底部透视地平线工程坐标网 */}
      <g opacity={isChaos ? 0.52 : 0.42} stroke="url(#ceHorizonFade)" strokeWidth="1" fill="none">
        {[-520, -360, -220, -100, 0, 100, 220, 360, 520].map((offset) => (
          <line
            key={`persp-${offset}`}
            x1={720 + offset * 0.42}
            y1="520"
            x2={720 + offset * 1.95 + (isChaos ? offset * 0.12 : 0)}
            y2="840"
          />
        ))}
        {[560, 608, 666, 738, 814].map((y, idx) =>
          isChaos ? (
            <path
              key={`h-${y}`}
              d={`M 80 ${y} Q 420 ${y + (idx % 2 === 0 ? -18 : 18)} 720 ${y} T 1360 ${y}`}
            />
          ) : (
            <line key={`h-${y}`} x1="80" y1={y} x2="1360" y2={y} />
          )
        )}
      </g>

      {/* 贯通画幅的三束宽幅光纤 */}
      <g fill="none" strokeLinecap="round">
        <path
          d={
            isChaos
              ? "M -40 210 Q 320 90 590 250 T 1110 140 T 1480 230"
              : "M -40 220 C 340 130, 580 310, 920 210 C 1180 135, 1340 190, 1480 225"
          }
          stroke="url(#ceFiberLime)"
          strokeWidth="1.6"
          strokeDasharray={isChaos ? "10 10" : undefined}
          opacity={isChaos ? 0.65 : 0.72}
        />
        <path
          d={
            isChaos
              ? "M -40 645 Q 340 735 660 570 T 1120 700 T 1480 615"
              : "M -40 620 C 320 700, 640 540, 960 630 C 1210 700, 1350 610, 1480 625"
          }
          stroke={isChaos ? "#ff6b00" : "#38bdf8"}
          strokeWidth="1.4"
          strokeDasharray={isChaos ? "8 12" : undefined}
          opacity={isChaos ? 0.55 : 0.45}
        />
      </g>

      {/* 三道立体陀螺尺度环（律 · 界 · 基） */}
      <g transform="translate(720 420)" fill="none">
        {/* 尺度环 01：代码为律 */}
        <ellipse
          cx="0"
          cy="0"
          rx={isChaos ? 360 : 275}
          ry={isChaos ? 132 : 108}
          transform={isChaos ? "rotate(-26)" : "rotate(-18)"}
          stroke={isChaos ? "#ff6b00" : "#bef264"}
          strokeWidth={isChaos ? "1.3" : "1.6"}
          strokeDasharray={isChaos ? "14 12" : undefined}
          opacity={isChaos ? 0.48 : 0.64}
        />
        {/* 尺度环 02：规格为界 */}
        <ellipse
          cx="0"
          cy="0"
          rx={isChaos ? 445 : 352}
          ry={isChaos ? 168 : 138}
          transform={isChaos ? "rotate(31)" : "rotate(22)"}
          stroke={isChaos ? "#ff8c38" : "#38bdf8"}
          strokeWidth="1.4"
          strokeDasharray={isChaos ? "8 14" : "2 6"}
          opacity={isChaos ? 0.42 : 0.56}
        />
        {/* 尺度环 03：知识为基 */}
        <ellipse
          cx="0"
          cy="0"
          rx={isChaos ? 520 : 428}
          ry={isChaos ? 210 : 172}
          transform={isChaos ? "rotate(-8)" : "rotate(-4)"}
          stroke={isChaos ? "#ff6b00" : "#818cf8"}
          strokeWidth="1.2"
          strokeDasharray={isChaos ? "6 18" : undefined}
          opacity={isChaos ? 0.34 : 0.45}
        />

        {/* 精密外环刻度准星 */}
        <circle
          cx="0"
          cy="0"
          r={isChaos ? 390 : 318}
          stroke={isChaos ? "rgba(255,107,0,0.18)" : "rgba(255,255,255,0.09)"}
          strokeWidth="1"
          strokeDasharray="2 10"
        />
      </g>

      {/* 光子脉冲节点（锁定态沿轨巡航，失控态带散逸尾迹） */}
      {isChaos ? (
        <g>
          {CHAOS_PARTICLES.map((p, idx) => (
            <g key={`chaos-pt-${idx}`}>
              <line
                x1={p.cx}
                y1={p.cy}
                x2={p.cx + p.dx}
                y2={p.cy + p.dy}
                stroke="#ff6b00"
                strokeWidth="1.2"
                strokeOpacity="0.55"
              />
              <circle cx={p.cx + p.dx} cy={p.cy + p.dy} r={p.r} fill="#ff8c38" opacity="0.9" />
              <circle cx={p.cx + p.dx} cy={p.cy + p.dy} r={p.r * 2.5} fill="#ff6b00" opacity="0.18" />
            </g>
          ))}
        </g>
      ) : (
        <g>
          {CONTROL_PARTICLES.map((p, idx) => (
            <g key={`ctrl-pt-${idx}`}>
              <circle cx={p.cx} cy={p.cy} r={p.r * 2.8} fill={p.color} opacity="0.16" />
              <circle cx={p.cx} cy={p.cy} r={p.r} fill={p.color} opacity="0.92" />
            </g>
          ))}
        </g>
      )}
    </svg>
  );
}
