import React, { Suspense, lazy, useEffect, useRef, useState } from "react";
import { MotionConfig, motion, useScroll, useTransform } from "motion/react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { getPublicCourseMetrics } from "@/data/courseMetrics";
import { AUTHOR_PROFILE_CONFIG, FEATURED_HOME_POSTS } from "@/data/blogAuthorAndFeatured";
import { useWebsiteActions } from "@/website/shell/websiteActionsCore";
import CodingEverythingThesis from "@/website/shared/visuals/CodingEverythingThesis";
import CompoundingLongTermismCanvas from "@/website/shared/visuals/CompoundingLongTermismCanvas";
import GenerativeFieldCanvas from "@/website/shared/visuals/GenerativeFieldCanvas";
import HeroGyroscopeBackdrop from "@/website/shared/visuals/HeroGyroscopeBackdrop";
import SovereignLatticeCanvas from "@/website/shared/visuals/SovereignLatticeCanvas";
import SplitLegislativeStage from "@/website/shared/visuals/SplitLegislativeStage";

const HeroControlPlane3D = lazy(() => import("@/website/shared/visuals/HeroControlPlane3D"));

function Hero3DFallback() {
  return (
    <div className="relative w-full h-full min-h-[calc(100svh-64px)] bg-[#050507] overflow-hidden">
      <HeroGyroscopeBackdrop mode="control" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_44%,rgba(5,5,7,0.74)_0%,rgba(5,5,7,0.34)_48%,rgba(5,5,7,0.88)_100%)]"
      />
    </div>
  );
}

const STORY_CHAPTERS = [
  { id: "hero", num: "00", label: "失控临界" },
  { id: "copernican-turn", num: "01", label: "算力立法" },
  { id: "method-demo", num: "02", label: "律·界·基" },
  { id: "coding-everything", num: "03", label: "万物编码" },
  { id: "sovereign-brain", num: "04", label: "第二外脑" },
  { id: "long-termism", num: "05", label: "时间复利" },
  { id: "epilogue", num: "∞", label: "继续深入" },
] as const;

const MARQUEE_AXIOMS = [
  "[ code(intent) ] · 把模糊意图写成契约",
  "[ code(boundary) ] · 只锁底线不锁路径",
  "[ code(judgment) ] · 把领域直觉锻成规则",
  "[ code(memory) ] · 让新模型继承长期认知",
  "[ code(compounding) ] · 让每次换代放大秩序",
  "[ code(everything) ] · 万物皆可立法",
];

const THREE_PILLARS = [
  {
    index: "01",
    enRole: "CODE AS LAW",
    title: "代码为律",
    tag: "schema.parse(output)",
    desc: "把口头约定写成可自动核验的结构与断言。结果对不对不再靠人眼盯着聊天框猜，而由机器客观裁决。",
  },
  {
    index: "02",
    enRole: "SPEC AS BOUNDARY",
    title: "规格为界",
    tag: "SPEC.md · redlines",
    desc: "先写清目标、禁区与验收条件，再把执行权交给算力。边界之外寸步不让，边界之内充分自由。",
  },
  {
    index: "03",
    enRole: "VAULT AS MEMORY",
    title: "知识为基",
    tag: "vault.query(context)",
    desc: "模型每次开启新对话都会失忆。把一手资料、索引与判断规则保存在本地，算力才能继承你的长期认知。",
  },
];

const CODA_VARIATIONS = [
  { step: "01", code: "[ code(intent) ]", zh: "不靠聊天碰运气，先把意图立成契约" },
  { step: "02", code: "[ code(boundary) ]", zh: "锁住慢变量底线，放开快变量探索" },
  { step: "03", code: "[ code(everything) ]", zh: "超越狭义写软件，为一切脑力判断立法" },
  { step: "04", code: "[ code(memory) ]", zh: "规则与语料织网，长成会呼吸的外脑" },
  { step: "05", code: "[ code(compounding) ]", zh: "跨越三个月换代，让新算力放大旧秩序" },
];

interface ActHeaderProps {
  actNumber: string;
  bridgeNote: string;
  motifCode: string;
  refrainText: string;
  title: React.ReactNode;
  lead: string;
  theme?: "dark" | "light";
}

function ActHeader({
  actNumber,
  bridgeNote,
  motifCode,
  refrainText,
  title,
  lead,
  theme = "dark",
}: ActHeaderProps) {
  const isLight = theme === "light";

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className="max-w-6xl mx-auto px-5 sm:px-8 space-y-6"
    >
      {/* 叙事承接线索 + 统一 [ code(x) ] 哲学母题胶囊 */}
      <div
        className={`flex flex-wrap items-center justify-between gap-3 border-b pb-4 ${
          isLight ? "border-slate-900/15" : "border-white/10"
        }`}
      >
        <span
          className={`text-[11px] font-mono tracking-[0.14em] ${
            isLight ? "text-slate-600" : "text-white/45"
          }`}
        >
          {bridgeNote}
        </span>
        <div
          className={`inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-[11px] font-mono border ${
            isLight
              ? "border-emerald-700/35 bg-emerald-600/10 text-emerald-900"
              : "ce-refrain-pill text-white/90"
          }`}
        >
          <span className={isLight ? "text-emerald-700 font-bold" : "text-[#bef264] font-bold"}>
            {motifCode}
          </span>
          <span className={isLight ? "text-slate-400" : "text-white/30"}>/</span>
          <span>{refrainText}</span>
        </div>
      </div>

      {/* 紧凑建筑编号与标题一体化排布 */}
      <div className="flex items-start gap-4 sm:gap-6">
        <div className="shrink-0 pt-1 hidden sm:flex flex-col items-start">
          <span
            className={`font-[family-name:var(--font-display)] text-5xl lg:text-6xl leading-[0.82] tracking-wider select-none ${
              isLight ? "text-slate-900/18" : "text-white/18"
            }`}
          >
            {actNumber}
          </span>
          <span
            className={`mt-1.5 text-[10px] font-mono tracking-[0.2em] uppercase ${
              isLight ? "text-emerald-700 font-bold" : "text-[#bef264]"
            }`}
          >
            ACT {actNumber}
          </span>
        </div>

        <div className="space-y-4 flex-1 min-w-0">
          <div
            className={`sm:hidden text-[11px] font-mono tracking-[0.2em] uppercase ${
              isLight ? "text-emerald-700 font-bold" : "text-[#bef264]"
            }`}
          >
            ACT {actNumber}
          </div>
          <h2
            className={`text-3xl sm:text-5xl font-bold tracking-tight leading-[1.14] max-w-4xl ce-headline-balance ${
              isLight ? "text-slate-950" : "text-white"
            }`}
          >
            {title}
          </h2>
          <p
            className={`text-base sm:text-[17px] leading-relaxed max-w-[60ch] ce-body-pretty ${
              isLight ? "text-slate-700" : "text-white/74"
            }`}
          >
            {lead}
          </p>
        </div>
      </div>
    </motion.div>
  );
}

export default function OfficialHomePage() {
  const { navigatePage: onNavigatePage, openBlogPost } = useWebsiteActions();
  const metrics = getPublicCourseMetrics();
  const latestPreviews = FEATURED_HOME_POSTS.slice(0, 2);
  const [activeChapter, setActiveChapter] = useState<string>("hero");

  const methodRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: methodRef,
    offset: ["start end", "end start"],
  });
  const rulerScaleX = useTransform(scrollYProgress, [0.1, 0.75], [0.08, 1]);

  useEffect(() => {
    if (typeof window === "undefined" || typeof IntersectionObserver === "undefined") return;
    const elements = STORY_CHAPTERS.map((c) => document.getElementById(c.id)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    if (elements.length === 0) return;

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveChapter(visible[0].target.id);
        }
      },
      { rootMargin: "-28% 0px -48% 0px", threshold: [0.1, 0.35, 0.6] }
    );

    elements.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <MotionConfig reducedMotion="user">
    <div className="relative min-h-screen bg-[#050507] text-white selection:bg-[#bef264]/25 selection:text-white overflow-x-hidden">
      {/* 桌面端悬浮叙事章节导轨 */}
      <nav
        aria-label="首页故事章节导轨"
        className="hidden 2xl:flex fixed right-6 top-1/2 -translate-y-1/2 z-30 flex-col gap-2.5 px-2.5 py-3.5 rounded-2xl border border-white/12 bg-black/65 backdrop-blur-md"
      >
        {STORY_CHAPTERS.map((ch) => {
          const active = activeChapter === ch.id;
          return (
            <a
              key={ch.id}
              href={`#${ch.id}`}
              className={`group flex items-center justify-end gap-2.5 text-[11px] font-mono transition-colors ${
                active ? "text-[#bef264]" : "text-white/40 hover:text-white/80"
              }`}
            >
              <span
                className={`transition-opacity ${
                  active ? "opacity-100 font-semibold" : "opacity-0 group-hover:opacity-100"
                }`}
              >
                {ch.label}
              </span>
              <span
                className={`w-6 text-right tabular-nums ${
                  active ? "text-[#bef264] font-bold" : ""
                }`}
              >
                {ch.num}
              </span>
              <span
                className={`h-[2px] transition-all ${
                  active ? "w-4 bg-[#bef264]" : "w-1.5 bg-white/25 group-hover:w-3"
                }`}
              />
            </a>
          );
        })}
      </nav>

      {/* 序幕：精简纵深构图，把呼吸感还给 3D 陀螺尺度环 */}
      <section id="hero" className="relative min-h-[calc(100svh-100px)] lg:min-h-[calc(100svh-64px)] border-b border-white/12">
        <Suspense fallback={<Hero3DFallback />}>
          <HeroControlPlane3D />
        </Suspense>

        {/* 居中巨幕宣言层（pointer-events-none 确保底部 3D 尺度开关可顺畅点击） */}
        <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center px-4 sm:px-8 pb-20 pt-4 sm:pt-6 text-center">
          <div className="max-w-4xl mx-auto space-y-4 sm:space-y-5">
            <div className="space-y-2.5 sm:space-y-3">
              <div
                style={{ fontSize: "clamp(2.25rem, 1.4rem + 5vw, 6.2rem)" }}
                className="ce-display-wordmark select-none"
              >
                CODING EVERYTHING
              </div>
              <h1 className="text-xl sm:text-4xl lg:text-[44px] font-bold tracking-tight text-white leading-[1.18] ce-headline-balance">
                为什么强模型，总在第 70% 突然失控？
              </h1>
            </div>

            <p className="text-sm sm:text-base text-white/78 leading-relaxed max-w-[56ch] mx-auto ce-body-pretty">
              凌晨两点改第 42 个文件，修好导出却弄崩登录——问题不在模型不够强，而在算力若无尺度，便只是盲目的概率。
              <span className="text-[#bef264] font-medium">
                Coding Everything，就是把模糊意图写成可执行秩序。
              </span>
            </p>

            <div className="pt-2 pointer-events-auto">
              <a
                href="#copernican-turn"
                className="liquid-glass-pill inline-flex items-center gap-2 px-5 py-2.5 rounded-full font-mono text-xs tracking-wider uppercase text-white/95 active:scale-[0.97] transition-all"
              >
                <span>向下进入故事</span>
                <ArrowDown className="w-3.5 h-3.5 text-[#bef264]" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 幕间哲学宣言律动带：单轨滚动，减弱动画模式下自动隐藏副本 */}
      <div
        aria-label="Coding Everything 核心命题横幅"
        className="border-b border-white/12 bg-[#07090d] py-3.5 px-4 overflow-hidden select-none"
      >
        <div className="ce-marquee-track items-center gap-8 text-xs font-mono tracking-[0.16em] text-white/70">
          <div className="flex items-center gap-8 shrink-0">
            {MARQUEE_AXIOMS.map((axiom) => (
              <span key={axiom} className="inline-flex items-center gap-8 whitespace-nowrap">
                <span>{axiom}</span>
                <span className="text-[#bef264]" aria-hidden="true">
                  ✦
                </span>
              </span>
            ))}
          </div>
          <div className="ce-marquee-dup flex items-center gap-8 shrink-0" aria-hidden="true">
            {MARQUEE_AXIOMS.map((axiom) => (
              <span key={`dup-${axiom}`} className="inline-flex items-center gap-8 whitespace-nowrap">
                <span>{axiom}</span>
                <span className="text-[#bef264]">✦</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* 第一幕：50/50 全屏裂屏《不是向模型祈求，而是为算力立法》 */}
      <section id="copernican-turn" className="relative pt-24 sm:pt-32 space-y-12">
        <ActHeader
          actNumber="01"
          bridgeNote="PROLOGUE → ACT 01 // 既然聊天挡不住第 70% 的崩塌，人该站回哪个位置？"
          motifCode="[ code(intent) ]"
          refrainText="Coding Everything 第一重回响：把口头祈求改写为机器契约"
          title="不是向模型祈求，而是为算力立法"
          lead="康德曾提出认识论上的转向：不是认识围着对象打转，而是人先立下尺度，秩序才得以显现。面对大模型也是如此。自然语言擅长表达情绪与直觉，却扛不住多轮工程协作。把约定留在对话框里，你就在祈求概率垂青。把红线写进规格与代码里，算力才真正听命于你。"
        />

        <SplitLegislativeStage />
      </section>

      {/* 第二幕：通栏流场与三柱法典《只锁边界，不锁路径（律 · 界 · 基）》 */}
      <section
        id="method-demo"
        ref={methodRef}
        className="relative pt-24 sm:pt-32 pb-20 sm:pb-28 border-b border-white/12 space-y-12"
      >
        <ActHeader
          actNumber="02"
          bridgeNote="ACT 01 → ACT 02 // 为算力立法，难道要手把手写死模型的每一步推理吗？"
          motifCode="[ code(boundary) ]"
          refrainText="Coding Everything 第二重回响：人锁慢变量底线，算力跑快变量路径"
          title="只锁边界，不锁路径"
          lead="写死繁琐步骤，只会捆住下一代更聪明模型的手脚。稳固的控制面遵循快慢分离原则：把现实世界不变的数据契约、禁区红线与一手知识锁进三道护栏，把中间推演路径放手交给算力。穿过这道理性立法门，发散的概率流便会收束为并行不悖的轨道。"
        />

        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[11px] font-mono tracking-wider text-white/50">
              <span>01 混沌概率流（快变量探索）</span>
              <span className="text-[#bef264]">02 理性立法门（Coding Everything）</span>
              <span>03 确定性交付轨道（慢变量守门）</span>
            </div>
            <div className="h-[2px] w-full bg-white/10 overflow-hidden">
              <motion.div
                style={{ scaleX: rulerScaleX, transformOrigin: "left center" }}
                className="h-full w-full bg-gradient-to-r from-[#ff6b00] via-sky-400 to-[#bef264]"
              />
            </div>
          </div>
        </div>

        <GenerativeFieldCanvas />

        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="grid md:grid-cols-3 border-y border-white/12 divide-y md:divide-y-0 md:divide-x divide-white/12">
            {THREE_PILLARS.map((pillar) => (
              <div
                key={pillar.index}
                className="py-8 md:px-7 first:md:pl-0 last:md:pr-0 space-y-3 hover:bg-white/[0.02] transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="font-[family-name:var(--font-display)] text-4xl text-[#bef264]/85 leading-none">
                    {pillar.index}
                  </span>
                  <span className="text-[10px] font-mono tracking-[0.18em] text-white/45">
                    {pillar.enRole}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-white">{pillar.title}</h3>
                <p className="text-sm text-white/70 leading-relaxed ce-body-pretty">
                  {pillar.desc}
                </p>
                <div className="pt-1 font-mono text-[11px] tracking-wider text-sky-300/90">
                  {pillar.tag}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 第三幕：全篇高反差象牙白哲学高潮《为什么叫 Coding Everything，而不只是写软件？》 */}
      <section
        id="coding-everything"
        className="relative py-24 sm:py-32 border-b border-slate-900/15 bg-[#f4f3ef] text-slate-950 ce-architectural-grid-light"
      >
        <div className="space-y-14">
          <ActHeader
            theme="light"
            actNumber="03"
            bridgeNote="ACT 02 → ACT 03 // 我不是全职程序员，这套代码控制面与我的专业何干？"
            motifCode="[ code(everything) ]"
            refrainText="全篇核心母题：Code 是把人类隐性判断铸成外部秩序的通用母语"
            title={
              <>
                为什么叫 Coding Everything，
                <span className="inline-block">而不只是写软件？</span>
              </>
            }
            lead="在人类文明的认知链条中，语言将经验凝结为知识，数学将知识提炼为结构，Coding 则将结构编译为现实中的行动。当大语言模型第一次贯通整条符号转化链，Coding Everything 便成了驾驭这一非人类计算主体的核心行动范式。"
          />

          <div className="max-w-6xl mx-auto px-5 sm:px-8">
            <CodingEverythingThesis />
          </div>
        </div>
      </section>

      {/* 第四幕：空间生长《当规则连接成网，你的第二外脑开始呼吸》 */}
      <section id="sovereign-brain" className="relative pt-24 sm:pt-32 space-y-12">
        <ActHeader
          actNumber="04"
          bridgeNote="ACT 03 → ACT 04 // 当你在不同事务中写下一条条规则，它们如何超越单次任务？"
          motifCode="[ code(memory) ]"
          refrainText="Coding Everything 第三重回响：让零散判断织成可继承的第二外脑"
          title="当规则连接成网，你的第二外脑开始呼吸"
          lead="单条规则只能守住眼前的任务，散落的笔记也只是沉睡的文本。当你把规格边界、反例记录、原文索引与一致性校验连成双链星图，一处判断的修正便会沿网络传导至全局。Coding Everything 从此不再是一次性的指令，而长成了伴随你思考的外部器官。"
        />

        <SovereignLatticeCanvas />
      </section>

      {/* 第五幕：时间检验《模型每三个月换代，你的控制面会复利》 */}
      <section id="long-termism" className="relative pt-24 sm:pt-32 space-y-12">
        <ActHeader
          actNumber="05"
          bridgeNote="ACT 04 → ACT 05 // 大模型三个月一换代，今天搭的控制面明天会过时吗？"
          motifCode="[ code(compounding) ]"
          refrainText="Coding Everything 第四重回响：话术随换代归零，秩序随算力复利"
          title="模型每三个月换代，你的控制面会复利"
          lead="追逐最新提示词窍门的人，本质上在替旧模型的短板打补丁，每次新模型发布都要推倒重来。而 Coding Everything 积累的是领域契约、真伪标准与结构化外脑。这些慢变量非但不会随模型升级贬值，反而在每一次底层算力跃迁时被成倍放大。"
        />

        <CompoundingLongTermismCanvas />
      </section>

      {/* 终幕：五重母题收束 + 最新专栏直达 + 课程体系入口 */}
      <section id="epilogue" className="relative py-24 sm:py-32">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-14">
          {/* 五重哲学变奏总收束带 */}
          <div className="space-y-6 border-b border-white/12 pb-12">
            <div className="text-[11px] font-mono tracking-[0.22em] uppercase text-[#bef264]">
              EPILOGUE // CODING EVERYTHING 五重回响
            </div>

            <div className="space-y-3">
              <div className="font-[family-name:var(--font-display)] text-4xl sm:text-6xl lg:text-7xl tracking-[0.045em] leading-[0.95] text-white">
                STOP PROMPTING LUCK.{" "}
                <span className="text-[#bef264]">START CODING EVERYTHING.</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white/95 ce-headline-balance">
                别再向概率碰运气，开始为你的专业世界立法
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 pt-4">
              {CODA_VARIATIONS.map((item) => (
                <div
                  key={item.step}
                  className="border-l border-white/18 pl-3.5 py-1 space-y-1"
                >
                  <div className="text-[10px] font-mono tracking-wider text-[#bef264]">
                    {item.step} // {item.code}
                  </div>
                  <div className="text-xs text-white/75 leading-relaxed">{item.zh}</div>
                </div>
              ))}
            </div>
          </div>

          {/* 真实专栏近作预览（2 条具体阅读入口） */}
          {latestPreviews.length > 0 && (
            <div className="space-y-3">
              <div className="text-[11px] font-mono tracking-[0.2em] uppercase text-white/45">
                RECENT DISPATCHES // 专栏最新实战长文
              </div>
              <div className="divide-y divide-white/10 border-y border-white/10">
                {latestPreviews.map((post) => (
                  <button
                    key={post.slug}
                    type="button"
                    onClick={() => openBlogPost(post.slug)}
                    className="w-full py-4 px-2 -mx-2 flex items-center justify-between gap-4 text-left hover:bg-white/[0.025] transition-colors cursor-pointer group"
                  >
                    <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 min-w-0">
                      <span className="text-[11px] font-mono text-[#bef264] shrink-0">
                        {post.series || "专栏文章"}
                      </span>
                      <span className="text-sm sm:text-base font-medium text-white/90 group-hover:text-white truncate">
                        {post.title}
                      </span>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-white/40 group-hover:text-[#bef264] shrink-0 transition-colors" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 主讲人署名与克制双入口 */}
          <div className="space-y-8">
            <div className="space-y-2">
              <p className="text-base sm:text-lg text-white/85 font-medium">
                如果这套“以代码驾驭万物概率”的哲学让你产生共鸣，欢迎从这里继续深入：
              </p>
              <p className="text-xs sm:text-sm text-white/55 font-mono">
                {AUTHOR_PROFILE_CONFIG.displayName} · AI 知识库架构师与数理建模讲师 ·{" "}
                {metrics.moduleCount} 模块 / {metrics.unitCount} 讲系统化工程
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-5">
              <button
                type="button"
                onClick={() => onNavigatePage("blog")}
                className="liquid-glass-pill group text-left rounded-2xl p-6 sm:p-7 flex items-center justify-between gap-4 active:scale-[0.98] transition-all cursor-pointer"
              >
                <div className="space-y-2">
                  <div className="text-[11px] font-mono tracking-widest text-[#bef264]">
                    01 / JOURNAL &amp; ESSAYS
                  </div>
                  <div className="text-lg sm:text-xl font-semibold text-white">
                    阅读专栏与深度文章（Blog）
                  </div>
                  <div className="text-xs sm:text-sm text-white/65 leading-relaxed">
                    查阅关于控制面设计、知识工程与跨领域实战的一手长文
                  </div>
                </div>
                <ArrowUpRight className="w-5 h-5 text-[#bef264] shrink-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </button>

              <button
                type="button"
                onClick={() => onNavigatePage("courses")}
                className="liquid-glass-pill group text-left rounded-2xl p-6 sm:p-7 flex items-center justify-between gap-4 active:scale-[0.98] transition-all cursor-pointer"
              >
                <div className="space-y-2">
                  <div className="text-[11px] font-mono tracking-widest text-sky-300">
                    02 / SYSTEMATIC CURRICULUM
                  </div>
                  <div className="text-lg sm:text-xl font-semibold text-white">
                    查看完整课程体系
                  </div>
                  <div className="text-xs sm:text-sm text-white/65 leading-relaxed">
                    浏览从个人控制面、三层外脑到跨学科交付的完整训练路线
                  </div>
                </div>
                <ArrowUpRight className="w-5 h-5 text-[#bef264] shrink-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </button>
            </div>
          </div>

          <footer className="pt-8 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-white/45">
            <div className="font-mono">
              Coding Everything · 以代码、规格与知识库为算力立法
            </div>
            <div className="flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => onNavigatePage("teens")}
                className="hover:text-white transition-colors cursor-pointer"
              >
                青少年营
              </button>
              <button
                type="button"
                onClick={() => onNavigatePage("teams")}
                className="hover:text-white transition-colors cursor-pointer"
              >
                团队内训
              </button>
            </div>
          </footer>
        </div>
      </section>
    </div>
    </MotionConfig>
  );
}
