import { cn } from "@/lib/utils";
import { slideLayout } from "@/components/slides/slideTypography";

type SlideShellProps = React.HTMLAttributes<HTMLDivElement> & {
  children: React.ReactNode;
};

/**
 * 幻灯片内容壳：垂直节奏 + 满高。
 * 不替代 Slide 的 <section>；在 section 内部包一层即可。
 */
export default function SlideShell({ children, className, ...rest }: SlideShellProps) {
  return (
    <div className={cn(slideLayout.shell, className)} {...rest}>
      {children}
    </div>
  );
}
