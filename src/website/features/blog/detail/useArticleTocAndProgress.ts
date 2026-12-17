import { useEffect, useState } from "react";
import type { BlogHeadingTocItem } from "@/data/blogSeoAndImport";

export function useArticleTocAndProgress(toc: BlogHeadingTocItem[]) {
  const [readingProgress, setReadingProgress] = useState(0);
  const [activeHeadingId, setActiveHeadingId] = useState<string>("");

  useEffect(() => {
    if (typeof window === "undefined") return;

    const onScroll = () => {
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const pct = Math.min(100, Math.max(0, Math.round((window.scrollY / maxScroll) * 100)));
      setReadingProgress(pct);

      if (toc.length > 0) {
        let current = toc[0].id;
        for (const item of toc) {
          const el = document.getElementById(item.id);
          if (el && el.getBoundingClientRect().top <= 140) {
            current = item.id;
          }
        }
        setActiveHeadingId(current);
      }
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [toc]);

  return { readingProgress, activeHeadingId };
}
