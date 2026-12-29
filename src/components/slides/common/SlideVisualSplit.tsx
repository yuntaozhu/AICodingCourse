import type { ReactNode } from "react";

interface SlideVisualSplitProps {
  imageSrc?: string;
  imageAlt?: string;
  visualFallback?: ReactNode;
  children: ReactNode;
  reverse?: boolean;
}

/**
 * 55% 主视觉 / 45% 精炼文字分栏布局，告别纯文字满屏卡片。
 */
export default function SlideVisualSplit({
  imageSrc,
  imageAlt = "课程工程蓝图示意",
  visualFallback,
  children,
  reverse = false,
}: SlideVisualSplitProps) {
  const visualPane = (
    <div className="lg:col-span-7 rounded-2xl border border-white/15 bg-[#05070F] overflow-hidden flex items-center justify-center p-2">
      {imageSrc ? (
        <img
          src={imageSrc}
          alt={imageAlt}
          className="w-full max-h-[340px] object-cover rounded-xl"
          loading="lazy"
        />
      ) : (
        visualFallback
      )}
    </div>
  );

  const textPane = <div className="lg:col-span-5 flex flex-col justify-center gap-3">{children}</div>;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
      {reverse ? (
        <>
          {textPane}
          {visualPane}
        </>
      ) : (
        <>
          {visualPane}
          {textPane}
        </>
      )}
    </div>
  );
}
