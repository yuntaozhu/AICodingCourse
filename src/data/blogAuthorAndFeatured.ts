import type { AuthorProfileConfig } from "./blogPosts";

export interface FeaturedBlogPreview {
  slug: string;
  title: string;
  summary: string;
  series?: string;
  updatedAt: string;
  readingMinutes: number;
  tags: string[];
}

export const AUTHOR_PROFILE_CONFIG: AuthorProfileConfig = {
  displayName: "Immanuel",
  roleTitle: "CodingEverything课程主讲人 · 企业 AI 顾问 · 数学建模与人工智能导师",
  tagline:
    "Coding Everything：算力若无尺度，便只是盲目的概率；唯有人的理性先行立法——以代码为律、以规格为界、以知识为基，AI 才真正成为意志的延伸。",
  bioPlaceholderNote:
    "我长期专注于四件事：搭建可溯源的 AI 知识库、带企业把 AI 与 GEO 方案真正落地、用数学建模思维拆清复杂问题，以及在一线把这些方法教给学生。拥有香港大学金融工程与上海交大 MBA 背景，长期为各类企业与投研团队提供 AI 咨询与知识库构建服务，并在上海多所名校担任特聘 AI 教师、带队出征 HiMCM 并获奖。算力若无尺度，便只是盲目的概率；唯有人的理性先行立法——以代码为律、以规格为界、以知识为基，AI 才真正成为意志的延伸。",
  teachingPillars: [
    {
      title: "AI 知识库架构",
      detail: "从个人 Obsidian Vault 到企业级私有知识库，建立写入门禁、版本追踪与引用核验。",
    },
    {
      title: "企业 AI 咨询与 GEO 交付",
      detail: "带公司从 0 到 1 完成 AI 工作流改造与全站 SEO/AEO/GEO 落地，拒绝空泛演示。",
    },
    {
      title: "数学建模与量化思维",
      detail: "用概率统计与边界条件约束模型推理，不让“看起来像对的”混过验证。",
    },
    {
      title: "一线教学与实战带队",
      detail: "把复杂方法转化为交互沙盒与真实项目训练，让学习者直接练出可复现的交付能力。",
    },
  ],
  socialChannels: [
    {
      id: "wechat",
      label: "深度专栏长文",
      handle: "边界工程与 AI Coding 系列连载",
      statusLabel: "站内同步",
      href: "/blog?type=article",
    },
    {
      id: "video_channel",
      label: "实战视频讲解",
      handle: "沙盘实录与工程解析",
      statusLabel: "视频合集",
      href: "/blog?type=video",
    },
    {
      id: "bilibili",
      label: "Bilibili 工程实录",
      handle: "配套视频演示与架构走查",
      statusLabel: "课程实录",
      href: "/blog?type=video",
    },
    {
      id: "xiaohongshu",
      label: "案例图谱与卡片",
      handle: "代表项目分析与 7 步工程对照",
      statusLabel: "案例图谱",
      href: "/cases",
    },
    {
      id: "jike",
      label: "专题答疑集",
      handle: "实战营高频工程问题精选",
      statusLabel: "互动答疑",
      href: "/blog?type=qa",
    },
  ],
};

/** 首页轻量专栏摘要（避免首页首屏打包全量博客正文） */
export const FEATURED_HOME_POSTS: FeaturedBlogPreview[] = [
  {
    slug: "tiny-4b-big-harness-deep-research",
    title: "4B 小模型也能做深度研究？微调几乎没用，改写外围 Harness 才让它追平 30B",
    summary:
      "实测表明，在单卡 Qwen3.5-4B 上做 LoRA 微调几乎无效，而改写外围 Reading Harness 与仅追加 TokenPrompt 后，未做训练的 4B 模型直接追平 30B。",
    series: "本体与 Agent 工程系列",
    updatedAt: "2026-12-20",
    readingMinutes: 16,
    tags: ["Harness工程", "小模型", "深度研究Agent"],
  },
  {
    slug: "second-brain-markdown-git-china-course",
    title: "15 分钟用 Markdown、Git 和 AI Agent 搭起第二大脑",
    summary:
      "结合开源 COG 框架，梳理只靠 .md 文件、Git 与 AI Agent 就能跑通的个人外脑系统，告别人工分类与维护成本。",
    series: "知识库与 RAG 工程系列",
    updatedAt: "2026-12-20",
    readingMinutes: 18,
    tags: ["第二大脑", "Markdown", "Git"],
  },
];
