import { useCallback, useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Download, Maximize2, Minimize2, Presentation } from "lucide-react";

interface SlideItem {
  title: string;
  bullets: string[];
}

function parseSlides(raw: string): SlideItem[] {
  return raw
    .split(/\n---\n/g)
    .map((chunk) => chunk.trim())
    .filter(Boolean)
    .map((chunk) => {
      const lines = chunk.split("\n").map((l) => l.trim()).filter(Boolean);
      const heading = lines.find((l) => l.startsWith("#"))?.replace(/^#+\s*/, "") || lines[0] || "幻灯片";
      const bullets = lines
        .filter((l) => l !== lines[0] || !l.startsWith("#"))
        .map((l) => l.replace(/^[-*]\s+/, ""))
        .filter((l) => l !== heading);
      return { title: heading, bullets };
    });
}

/** 兼容 Marp / Slidev / reveal.js 分页语法的文内幻灯片预览器（支持全屏演示与 PPTX 导出） */
export default function SlideDeckPreview({ markdown }: { markdown: string }) {
  const slides = useMemo(() => parseSlides(markdown), [markdown]);
  const [idx, setIdx] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const [exporting, setExporting] = useState(false);

  const prevSlide = useCallback(() => {
    setIdx((p) => (p - 1 + slides.length) % slides.length);
  }, [slides.length]);

  const nextSlide = useCallback(() => {
    setIdx((p) => (p + 1) % slides.length);
  }, [slides.length]);

  useEffect(() => {
    if (!fullscreen || typeof window === "undefined") return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFullscreen(false);
      else if (e.key === "ArrowLeft") prevSlide();
      else if (e.key === "ArrowRight") nextSlide();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [fullscreen, prevSlide, nextSlide]);

  if (slides.length === 0) return null;

  const current = slides[idx] || slides[0];

  const handleExportPptx = async () => {
    if (exporting) return;
    setExporting(true);
    try {
      const mod = await import("pptxgenjs");
      const PptxGenJS = mod.default;
      const pres = new PptxGenJS();
      pres.layout = "LAYOUT_16x9";
      for (const s of slides) {
        const slide = pres.addSlide();
        slide.background = { color: "0F172A" };
        slide.addText(s.title, {
          x: 0.7,
          y: 0.6,
          w: 8.6,
          h: 0.9,
          fontSize: 26,
          bold: true,
          color: "F8FAFC",
        });
        if (s.bullets.length > 0) {
          slide.addText(
            s.bullets.map((b) => ({ text: b, options: { bullet: true, breakLine: true } })),
            {
              x: 0.8,
              y: 1.7,
              w: 8.4,
              h: 3.4,
              fontSize: 16,
              color: "CBD5E1",
              valign: "top",
            }
          );
        }
      }
      await pres.writeFile({ fileName: "coding-everything-slides.pptx" });
    } catch {
      /* ignore export failure */
    } finally {
      setExporting(false);
    }
  };

  return (
    <section
      aria-label="幻灯片演示视图"
      className={
        fullscreen
          ? "fixed inset-0 z-50 flex flex-col justify-between bg-slate-950 text-slate-100"
          : "my-6 overflow-hidden rounded-xl border border-slate-200 bg-slate-900 text-slate-100 shadow-sm"
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-950/60 px-4 py-2 text-[11px] font-mono text-slate-400">
        <span className="inline-flex items-center gap-1.5 text-sky-300">
          <Presentation className="h-3.5 w-3.5" />
          SLIDES · 兼容 Marp / Slidev / reveal.js
        </span>
        <div className="flex items-center gap-2">
          <span>
            {idx + 1} / {slides.length}
          </span>
          <button
            type="button"
            onClick={() => void handleExportPptx()}
            disabled={exporting}
            className="inline-flex items-center gap-1 rounded border border-slate-700 px-2 py-0.5 text-[11px] text-slate-200 hover:bg-slate-800 cursor-pointer disabled:opacity-50"
          >
            <Download className="h-3 w-3" />
            {exporting ? "导出中..." : "导出 PPTX"}
          </button>
          <button
            type="button"
            onClick={() => setFullscreen((v) => !v)}
            className="inline-flex items-center gap-1 rounded border border-slate-700 px-2 py-0.5 text-[11px] text-slate-200 hover:bg-slate-800 cursor-pointer"
          >
            {fullscreen ? <Minimize2 className="h-3 w-3" /> : <Maximize2 className="h-3 w-3" />}
            {fullscreen ? "退出全屏" : "全屏演示"}
          </button>
        </div>
      </div>

      <div className={fullscreen ? "mx-auto w-full max-w-4xl px-8 py-12" : "min-h-[190px] px-6 py-6 sm:px-8"}>
        <h4 className={fullscreen ? "text-3xl font-bold tracking-tight text-white" : "text-lg font-bold tracking-tight text-white"}>
          {current.title}
        </h4>
        {current.bullets.length > 0 && (
          <ul className={fullscreen ? "mt-8 space-y-4 text-lg leading-relaxed text-slate-200" : "mt-4 space-y-2 text-sm leading-relaxed text-slate-300"}>
            {current.bullets.map((b, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-400" />
                <span>{b}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="flex items-center justify-between border-t border-slate-800 bg-slate-950/40 px-4 py-2.5">
        <button
          type="button"
          onClick={prevSlide}
          className="inline-flex items-center gap-1 rounded-md border border-slate-700 px-2.5 py-1 text-xs text-slate-200 hover:bg-slate-800 cursor-pointer"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          上一页
        </button>
        <div className="flex items-center gap-1.5">
          {slides.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setIdx(i)}
              aria-label={`跳转到第 ${i + 1} 页`}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                i === idx ? "w-5 bg-sky-400" : "w-2 bg-slate-600 hover:bg-slate-500"
              }`}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={nextSlide}
          className="inline-flex items-center gap-1 rounded-md border border-slate-700 px-2.5 py-1 text-xs text-slate-200 hover:bg-slate-800 cursor-pointer"
        >
          下一页
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </section>
  );
}
