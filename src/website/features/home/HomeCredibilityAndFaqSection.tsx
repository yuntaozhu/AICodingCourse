import { useMemo } from "react";
import { AUTHOR_PROFILE_CONFIG, getPublishedBlogPosts } from "@/data/blogPosts";
import { CORE_HOME_FAQS } from "@/website/data/homeLandingData";
import HomeInquiryForm from "@/website/features/home/HomeInquiryForm";
import FaqAccordion from "@/website/shared/ui/FaqAccordion";
import type { WebsitePageRoute } from "@/website/shell/routeRegistry";

interface HomeCredibilityAndFaqSectionProps {
  onNavigatePage: (page: WebsitePageRoute) => void;
  onOpenBlogPost?: (slug: string) => void;
}

/** Instructor credibility, latest blog posts, FAQs, and B2B/cohort inquiry form. */
export default function HomeCredibilityAndFaqSection({
  onNavigatePage,
  onOpenBlogPost,
}: HomeCredibilityAndFaqSectionProps) {
  const latestPosts = useMemo(() => getPublishedBlogPosts().slice(0, 2), []);

  return (
    <section id="inquiry" className="deferred-section max-w-7xl mx-auto px-4 sm:px-6 py-14 space-y-12">
      {/* Author Credibility & Latest Writing */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-sm">
          <div className="text-xs font-mono font-semibold text-sky-700">
            INSTRUCTOR &amp; AUTHOR · 主讲人与工程经验
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">{AUTHOR_PROFILE_CONFIG.displayName}</h2>
            <p className="text-xs font-mono text-slate-500 mt-0.5">
              {AUTHOR_PROFILE_CONFIG.roleTitle}
            </p>
            <div className="flex flex-wrap gap-1.5 mt-2.5">
              {["AI 知识库构建", "企业 AI 咨询", "金融工程与数学建模", "名校特聘 AI 导师"].map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-[11px] font-medium text-sky-800"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
          <p className="text-[14.5px] text-slate-700 leading-[1.7]">
            {AUTHOR_PROFILE_CONFIG.bioPlaceholderNote}
          </p>
          <div className="grid sm:grid-cols-2 gap-3 pt-1">
            {AUTHOR_PROFILE_CONFIG.teachingPillars.map((pillar) => (
              <div
                key={pillar.title}
                className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-1"
              >
                <div className="text-xs font-semibold text-slate-900">{pillar.title}</div>
                <p className="text-xs text-slate-600 leading-[1.6]">{pillar.detail}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="text-xs font-mono font-semibold text-emerald-700">
              RECENT WRITING · 专栏近作
            </div>
            <button
              type="button"
              onClick={() => onNavigatePage("blog")}
              className="text-xs text-sky-700 font-semibold hover:underline cursor-pointer"
            >
              全部专栏 →
            </button>
          </div>
          <div className="space-y-3">
            {latestPosts.map((post) => (
              <button
                key={post.slug}
                type="button"
                onClick={() =>
                  onOpenBlogPost ? onOpenBlogPost(post.slug) : onNavigatePage("blog")
                }
                className="w-full text-left rounded-xl border border-slate-200 bg-slate-50 p-4 hover:border-sky-400 hover:bg-white transition-colors cursor-pointer space-y-1"
              >
                <div className="text-[11px] font-mono text-slate-500">
                  {post.series || "专栏文章"} · {post.updatedAt}
                </div>
                <div className="text-sm font-semibold text-slate-900 leading-snug">{post.title}</div>
                <p className="text-xs text-slate-600 line-clamp-2 leading-[1.6]">{post.summary}</p>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 4 Core FAQs + Separate B2B/Cohort Inquiry Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-6 space-y-4">
          <div className="space-y-1">
            <div className="text-xs font-mono font-semibold text-sky-700">FAQ</div>
            <h2 className="text-xl font-bold text-slate-900">关键问题与透明边界</h2>
          </div>
          <FaqAccordion items={CORE_HOME_FAQS} groupName="home-faq" />
        </div>

        <HomeInquiryForm />
      </div>
    </section>
  );
}
