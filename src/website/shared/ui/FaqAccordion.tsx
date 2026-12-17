import { ChevronDown } from "lucide-react";

export interface FaqItem {
  q: string;
  a: string;
}

interface FaqAccordionProps {
  items: readonly FaqItem[];
  groupName: string;
  defaultOpenIndex?: number;
}

/**
 * 原生 <details name="..."> 互斥手风琴：全浏览器可搜索（Ctrl+F 可命中折叠文案），
 * 支持同组互斥展开的浏览器自动互斥，旧浏览器降级为独立折叠面板。
 */
export default function FaqAccordion({
  items,
  groupName,
  defaultOpenIndex = 0,
}: FaqAccordionProps) {
  return (
    <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white shadow-sm">
      {items.map((item, idx) => (
        <details
          key={item.q}
          name={groupName}
          open={idx === defaultOpenIndex}
          className="group px-5 py-4"
        >
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left text-sm font-semibold text-slate-900 [&::-webkit-details-marker]:hidden">
            <span>{item.q}</span>
            <ChevronDown className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-open:rotate-180 group-open:text-sky-700" />
          </summary>
          <p className="mt-2.5 pr-4 text-[13.5px] leading-[1.7] text-slate-600">
            {item.a}
          </p>
        </details>
      ))}
    </div>
  );
}
