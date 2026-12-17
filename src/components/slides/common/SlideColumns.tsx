import { cn } from "@/lib/utils";
import { slideLayout } from "@/components/slides/slideTypography";

type ColumnRatio = "1-1" | "2-1" | "1-2" | "40-60" | "60-40";

interface SlideColumnsProps {
  children: React.ReactNode;
  columns?: 2 | 3;
  ratio?: ColumnRatio;
  className?: string;
}

function gridClass(columns: 2 | 3, ratio?: ColumnRatio): string {
  if (columns === 3) return slideLayout.grid3;
  switch (ratio) {
    case "2-1":
      return slideLayout.wideLeft;
    case "1-2":
      return slideLayout.wideRight;
    case "40-60":
      return slideLayout.col40;
    case "60-40":
      return slideLayout.col60;
    default:
      return slideLayout.grid2;
  }
}

/**
 * 两/三栏栅格。ratio 仅对两栏生效。
 */
export default function SlideColumns({
  children,
  columns = 2,
  ratio = "1-1",
  className,
}: SlideColumnsProps) {
  return <div className={cn(gridClass(columns, ratio), className)}>{children}</div>;
}
