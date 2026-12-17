import type { BlogPostRecord } from "@/data/blogPosts";
import { autoEnrichPostSeoAndGeo } from "@/data/blogSeoAndImport";

export type StudioTab = "file" | "url" | "editor";

export interface StagedBlogFile {
  filename: string;
  content: string;
  parsed: BlogPostRecord[];
}

export interface StudioStatusNotice {
  ok: boolean;
  text: string;
}

export function createBlankDraft(): BlogPostRecord {
  const today = new Date().toISOString().slice(0, 10);
  return autoEnrichPostSeoAndGeo({
    slug: `draft-${Date.now().toString(36)}`,
    title: "",
    subtitle: "",
    summary: "",
    contentType: "article",
    status: "published",
    version: "v1.0",
    publishedAt: today,
    updatedAt: today,
    readingMinutes: 5,
    series: "AI Coding 工程边界系列",
    changelog: [`v1.0 (${today})：新建并完成 SEO/GEO 结构化体检。`],
    tags: ["AI Coding", "工程实践"],
    relatedModuleIds: ["m1"],
    relatedCaseIds: [],
    seoTitle: "",
    seoDescription: "",
    seoKeywords: [],
    geoDirectAnswer: "",
    geoKeyTakeaways: [],
    faqItems: [],
    wikilinks: [],
    sourceOrigin: "manual",
    editorialKind: "empirical",
    maturityStage: "evergreen",
    evidenceChain: [],
    explorableModelId: undefined,
    bodyMarkdown: "",
  });
}

/** 实证复盘一键模板 */
export function applyEmpiricalTemplate(draft: BlogPostRecord): BlogPostRecord {
  const today = new Date().toISOString().slice(0, 10);
  return {
    ...draft,
    editorialKind: "empirical",
    maturityStage: draft.maturityStage || "growing",
    geoDirectAnswer:
      draft.geoDirectAnswer ||
      "（25–120 字）本次实验的可独立引用结论：在 X 条件下，Y 指标变化为 Z，关键失败点是…",
    bodyMarkdown:
      draft.bodyMarkdown.trim().length > 20
        ? draft.bodyMarkdown
        : `## 实验设定

- 假设：
- 环境 / 版本：
- 对照：

## 一手数据与截图

（粘贴表格、指标或仓库链接）

## 失败记录

1.

## 可复现步骤（非入门教程）

仅保留与结论相关的最小复现路径。

## 对课程模块的含义

关联模块见侧栏。

---
> 方法与溯源见 [/colophon](/colophon)
`,
    evidenceChain:
      draft.evidenceChain && draft.evidenceChain.length > 0
        ? draft.evidenceChain
        : [
            {
              type: "data",
              label: "实验原始指标 / 表格",
              note: `记录于 ${today}`,
            },
          ],
    changelog:
      draft.changelog.length > 0
        ? draft.changelog
        : [`v1.0 (${today})：实证复盘首版。`],
  };
}

/** 工程笔记一键模板 */
export function applyCuratedTilTemplate(draft: BlogPostRecord): BlogPostRecord {
  const today = new Date().toISOString().slice(0, 10);
  return {
    ...draft,
    editorialKind: "curated_til",
    maturityStage: "seedling",
    geoDirectAnswer:
      draft.geoDirectAnswer ||
      "（立场句）我认为：……，因此造物台选择……，而不是……。",
    bodyMarkdown:
      draft.bodyMarkdown.trim().length > 20
        ? draft.bodyMarkdown
        : `## 今天读到什么

来源：

## 我的立场

我认为：

## 为什么与主流说法不同

## 可能错在哪里（待证）

---
> 方法与溯源见 [/colophon](/colophon)
`,
    evidenceChain: draft.evidenceChain || [],
    changelog:
      draft.changelog.length > 0
        ? draft.changelog
        : [`v1.0 (${today})：工程笔记首版。`],
  };
}
