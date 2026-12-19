import { BookOpenCheck, Scale, Shield, Sparkles } from "lucide-react";

/** 站点级写作方法与溯源声明页——替代逐篇「AI 辅助」角标。 */
export default function ColophonPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-slate-500">Colophon</p>
      <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
        造物台专栏 · 方法与溯源
      </h1>
      <p className="mt-4 text-base leading-relaxed text-slate-600">
        本页说明我们如何写作、如何核验、以及 AI 在编辑流程中的边界。单篇文章不展示「AI
        辅助」角标——信任来自可核验的证据链与修订日志，而不是披露贴纸。
      </p>

      <section className="mt-10 space-y-8">
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="inline-flex items-center gap-2 text-lg font-bold text-slate-900">
            <BookOpenCheck className="h-5 w-5 text-emerald-700" />
            我们写什么
          </h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-700">
            <li>
              <strong>一手实证</strong>：带数据、截图、仓库链接或失败记录的实验复盘。
            </li>
            <li>
              <strong>工程笔记</strong>：带鲜明立场的高频实战短笔记，可升格并入常青专题。
            </li>
            <li>
              <strong>不写</strong>：纯科普「是什么 / 入门教程」百科——搜索与 AI
              摘要已使这类内容失去外链价值。
            </li>
          </ul>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="inline-flex items-center gap-2 text-lg font-bold text-slate-900">
            <Shield className="h-5 w-5 text-sky-700" />
            证据核验
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-700">
            每篇正文底部保留「作者在场 · 证据链」。发布实证文时，系统强制要求独立可引用结论（GEO
            Direct Answer）与至少一条证据，或可核验外部来源。版本修改日志公开可见。
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="inline-flex items-center gap-2 text-lg font-bold text-slate-900">
            <Sparkles className="h-5 w-5 text-amber-600" />
            AI 边界（对抗审稿，不代写立意）
          </h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-700">
            <li>选题、初稿立意与发布权永久归属人类作者。</li>
            <li>
              编辑器内 AI 仅用于<strong>对抗性审稿</strong>：挑逻辑漏洞、反例、缺失证据与格式体检。
            </li>
            <li>不提供「AI 一键生成全文」，也不允许无人审核自动发布。</li>
          </ul>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="inline-flex items-center gap-2 text-lg font-bold text-slate-900">
            <Scale className="h-5 w-5 text-slate-700" />
            许可与引用
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-700">
            专栏正文默认允许个人学习与非商业引用，引用时请附原文链接与版本号。课程课件与付费材料以各自许可为准。研发证据书目见仓库{" "}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">docs/blog-research-kb/</code>
            。
          </p>
        </div>
      </section>

      <section className="mt-10 rounded-xl border border-slate-200 bg-slate-50 p-5 text-sm text-slate-700">
        <h2 className="font-bold text-slate-900">机器可读出口</h2>
        <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 font-mono text-xs">
          <li>
            <a className="text-sky-700 hover:underline" href="/rss.xml">
              /rss.xml
            </a>
          </li>
          <li>
            <a className="text-sky-700 hover:underline" href="/rss/empirical.xml">
              /rss/empirical.xml
            </a>
          </li>
          <li>
            <a className="text-sky-700 hover:underline" href="/rss/evergreen_synthesis.xml">
              /rss/evergreen_synthesis.xml
            </a>
          </li>
          <li>
            <a className="text-sky-700 hover:underline" href="/feed.json">
              /feed.json
            </a>
          </li>
          <li>
            <a className="text-sky-700 hover:underline" href="/llms.txt">
              /llms.txt
            </a>
          </li>
          <li>
            <a className="text-sky-700 hover:underline" href="/api/ap/actor">
              /api/ap/actor
            </a>
          </li>
          <li>
            <a className="text-sky-700 hover:underline" href="/sitemap.xml">
              /sitemap.xml
            </a>
          </li>
          <li>
            <a className="text-sky-700 hover:underline" href="/r/index.json">
              /r/index.json
            </a>
          </li>
          <li>
            <a className="text-sky-700 hover:underline" href="/api/blog/mcp/tools">
              /api/blog/mcp/tools
            </a>
          </li>
        </ul>
      </section>

      <p className="mt-10 text-center text-sm text-slate-500">
        <a
          href="/blog"
          className="font-medium text-sky-700 hover:underline"
          onClick={(e) => {
            e.preventDefault();
            window.dispatchEvent(
              new CustomEvent("app:navigate-page", { detail: { page: "blog" } })
            );
          }}
        >
          ← 返回专栏
        </a>
      </p>
    </article>
  );
}
