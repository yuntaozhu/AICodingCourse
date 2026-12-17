import { cn } from "@/lib/utils";

interface SlideProps {
  children: React.ReactNode;
  backgroundColor?: string;
  className?: string;
  notes?: string;
}

/**
 * Reveal <section> 包装。
 * 字号/版面请用 slideTypography（slide-title / slide-body / slide-card 等），
 * 内容壳可用 SlideShell / SlideColumns。勿在内容页使用 r-fit-text。
 */
export default function Slide({ children, backgroundColor, className, notes }: SlideProps) {
  return (
    <section data-background-color={backgroundColor} className={cn("text-left", className)}>
      {children}
      {notes && <aside className="notes">{notes}</aside>}
    </section>
  );
}
