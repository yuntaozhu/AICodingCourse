import { useEffect, useRef } from "react";
import rough from "roughjs";

export interface RoughBoxSpec {
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  sub?: string;
  stroke: string;
  fill: string;
}

export interface RoughArrowSpec {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  stroke?: string;
}

interface SlideRoughSketchProps {
  title: string;
  boxes: RoughBoxSpec[];
  arrows?: RoughArrowSpec[];
  width?: number;
  height?: number;
  className?: string;
  /** 固定手绘随机种子；不传时按 title 计算，保证翻页回来线条不变形。 */
  seed?: number;
}

function hashSeed(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (Math.abs(h) % 2147483646) + 1;
}

/**
 * 复用 roughjs 绘制的手绘白板架构草图，打破机械方框感。
 */
export default function SlideRoughSketch({
  title,
  boxes,
  arrows = [],
  width = 540,
  height = 230,
  className = "",
  seed,
}: SlideRoughSketchProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const resolvedSeed = seed ?? hashSeed(title);
  // 调用方常传入内联数组，按内容而非引用决定是否重绘。
  const specKey = JSON.stringify({ boxes, arrows });

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    while (svg.firstChild) svg.removeChild(svg.firstChild);

    const rc = rough.svg(svg, { options: { seed: resolvedSeed } });

    for (const arr of arrows) {
      const line = rc.line(arr.x1, arr.y1, arr.x2, arr.y2, {
        stroke: arr.stroke ?? "#38bdf8",
        strokeWidth: 2,
        roughness: 1.4,
      });
      svg.appendChild(line);
      // 箭头头部
      const angle = Math.atan2(arr.y2 - arr.y1, arr.x2 - arr.x1);
      const len = 9;
      const head = rc.linearPath(
        [
          [arr.x2 - len * Math.cos(angle - 0.45), arr.y2 - len * Math.sin(angle - 0.45)],
          [arr.x2, arr.y2],
          [arr.x2 - len * Math.cos(angle + 0.45), arr.y2 - len * Math.sin(angle + 0.45)],
        ],
        { stroke: arr.stroke ?? "#38bdf8", strokeWidth: 2, roughness: 1.1 }
      );
      svg.appendChild(head);
    }

    for (const box of boxes) {
      const rect = rc.rectangle(box.x, box.y, box.w, box.h, {
        stroke: box.stroke,
        fill: box.fill,
        fillStyle: "hachure",
        hachureAngle: -41,
        hachureGap: 7,
        roughness: 1.5,
        strokeWidth: 1.8,
      });
      svg.appendChild(rect);

      const titleEl = document.createElementNS("http://www.w3.org/2000/svg", "text");
      titleEl.setAttribute("x", String(box.x + box.w / 2));
      titleEl.setAttribute("y", String(box.y + (box.sub ? box.h / 2 - 4 : box.h / 2 + 4)));
      titleEl.setAttribute("text-anchor", "middle");
      titleEl.setAttribute("fill", "#f8fafc");
      titleEl.setAttribute("font-size", "12");
      titleEl.setAttribute("font-weight", "700");
      titleEl.textContent = box.label;
      svg.appendChild(titleEl);

      if (box.sub) {
        const subEl = document.createElementNS("http://www.w3.org/2000/svg", "text");
        subEl.setAttribute("x", String(box.x + box.w / 2));
        subEl.setAttribute("y", String(box.y + box.h / 2 + 14));
        subEl.setAttribute("text-anchor", "middle");
        subEl.setAttribute("fill", "#cbd5e1");
        subEl.setAttribute("font-size", "10");
        subEl.textContent = box.sub;
        svg.appendChild(subEl);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [specKey, resolvedSeed]);

  return (
    <div
      className={`rounded-xl border border-white/15 bg-[#060913] p-3.5 space-y-2 ${className}`}
    >
      <div className="text-xs font-mono font-semibold text-amber-300">{title}</div>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto"
        role="img"
        aria-label={title}
      />
    </div>
  );
}
