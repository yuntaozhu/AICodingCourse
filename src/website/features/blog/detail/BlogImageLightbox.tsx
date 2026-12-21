import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from "lucide-react";

export interface LightboxImageItem {
  src: string;
  alt: string;
}

interface BlogImageLightboxProps {
  images: LightboxImageItem[];
  initialIndex: number;
  onClose: () => void;
}

const ZOOM_STEPS = [1, 1.5, 2.25] as const;

export default function BlogImageLightbox({
  images,
  initialIndex,
  onClose,
}: BlogImageLightboxProps) {
  const [index, setIndex] = useState(
    Math.max(0, Math.min(initialIndex, Math.max(0, images.length - 1)))
  );
  const [zoomIdx, setZoomIdx] = useState(0);

  const current = images[index];
  const zoom = ZOOM_STEPS[zoomIdx];

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft" && images.length > 1) {
        setIndex((i) => (i - 1 + images.length) % images.length);
        setZoomIdx(0);
      }
      if (e.key === "ArrowRight" && images.length > 1) {
        setIndex((i) => (i + 1) % images.length);
        setZoomIdx(0);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [images.length, onClose]);

  if (!current) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={current.alt || "图片放大查看"}
      className="fixed inset-0 z-50 flex flex-col bg-slate-950/92 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="flex items-center justify-between border-b border-white/10 px-4 py-3 text-xs text-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="truncate font-medium">
          {current.alt || "专栏配图"}
          {images.length > 1 && (
            <span className="ml-2 text-slate-400">
              {index + 1} / {images.length}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setZoomIdx((z) => Math.max(0, z - 1))}
            disabled={zoomIdx === 0}
            className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 hover:bg-white/10 disabled:opacity-40 cursor-pointer"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <span className="w-12 text-center font-mono text-[11px]">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoomIdx((z) => Math.min(ZOOM_STEPS.length - 1, z + 1))}
            disabled={zoomIdx === ZOOM_STEPS.length - 1}
            className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 hover:bg-white/10 disabled:opacity-40 cursor-pointer"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/10 px-2.5 py-1.5 text-white hover:bg-white/20 cursor-pointer"
          >
            <X className="h-4 w-4" />
            关闭
          </button>
        </div>
      </div>

      <div
        className="relative flex flex-1 items-center justify-center overflow-auto p-4 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        {images.length > 1 && (
          <button
            type="button"
            onClick={() => {
              setIndex((i) => (i - 1 + images.length) % images.length);
              setZoomIdx(0);
            }}
            className="fixed left-3 top-1/2 z-10 -translate-y-1/2 rounded-full border border-white/15 bg-slate-900/80 p-2.5 text-white hover:bg-slate-800 cursor-pointer"
            aria-label="上一张"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        )}

        <img
          src={current.src}
          alt={current.alt}
          style={{ transform: `scale(${zoom})`, transformOrigin: "center center" }}
          className="max-h-[82vh] max-w-[92vw] rounded-xl bg-white object-contain shadow-2xl transition-transform duration-150"
        />

        {images.length > 1 && (
          <button
            type="button"
            onClick={() => {
              setIndex((i) => (i + 1) % images.length);
              setZoomIdx(0);
            }}
            className="fixed right-3 top-1/2 z-10 -translate-y-1/2 rounded-full border border-white/15 bg-slate-900/80 p-2.5 text-white hover:bg-slate-800 cursor-pointer"
            aria-label="下一张"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        )}
      </div>
    </div>
  );
}
