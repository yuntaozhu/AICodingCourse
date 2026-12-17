import type { CategoryAccentColor, CourseMaturity } from "@/data/coursesCatalogData";

export interface CourseAccentStyle {
  badge: string;
  pillActive: string;
  dot: string;
  cardHover: string;
  labelText: string;
}

export const COURSE_ACCENT_STYLES: Record<CategoryAccentColor, CourseAccentStyle> = {
  sky: {
    badge: "bg-sky-50 text-sky-700 border-sky-200",
    pillActive: "bg-sky-700 text-white border-sky-700",
    dot: "bg-sky-600",
    cardHover: "hover:border-sky-300",
    labelText: "text-sky-700",
  },
  indigo: {
    badge: "bg-indigo-50 text-indigo-700 border-indigo-200",
    pillActive: "bg-indigo-700 text-white border-indigo-700",
    dot: "bg-indigo-600",
    cardHover: "hover:border-indigo-300",
    labelText: "text-indigo-700",
  },
  amber: {
    badge: "bg-amber-50 text-amber-800 border-amber-200",
    pillActive: "bg-amber-700 text-white border-amber-700",
    dot: "bg-amber-600",
    cardHover: "hover:border-amber-300",
    labelText: "text-amber-700",
  },
  emerald: {
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
    pillActive: "bg-emerald-700 text-white border-emerald-700",
    dot: "bg-emerald-600",
    cardHover: "hover:border-emerald-300",
    labelText: "text-emerald-700",
  },
  cyan: {
    badge: "bg-cyan-50 text-cyan-800 border-cyan-200",
    pillActive: "bg-cyan-700 text-white border-cyan-700",
    dot: "bg-cyan-600",
    cardHover: "hover:border-cyan-300",
    labelText: "text-cyan-700",
  },
  slate: {
    badge: "bg-slate-100 text-slate-700 border-slate-300",
    pillActive: "bg-slate-800 text-white border-slate-800",
    dot: "bg-slate-600",
    cardHover: "hover:border-slate-400",
    labelText: "text-slate-700",
  },
};

export const COURSE_MATURITY_META: Record<
  CourseMaturity,
  { badgeClass: string; summary: string }
> = {
  live: {
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    summary: "对应工程模块与互动沙盘已在工作台上线，可立即进入实操。",
  },
  partial: {
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
    summary: "已有真实案例剖析与关联沙盘，可先看案例再进工作台演练。",
  },
  planned: {
    badgeClass: "bg-slate-100 text-slate-700 border-slate-300",
    summary: "完整教学大纲已定型，支持预约开班或企业/个人定制咨询。",
  },
};
