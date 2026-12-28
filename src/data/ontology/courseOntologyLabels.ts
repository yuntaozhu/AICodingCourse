import { BLOG_POSTS } from "@/data/blogPosts";
import { COURSE_MODULES } from "@/data/courseCurriculum";
import { CATALOG_COURSES } from "@/data/coursesCatalogData";

export interface ConceptDisplayMeta {
  title: string;
  desc: string;
  pillar: "law" | "boundary" | "base" | "synthesis";
}

export const CANONICAL_CONCEPT_META: Record<string, ConceptDisplayMeta> = {
  "harness-engineering": {
    title: "Harness 工程与确定性门禁",
    desc: "用规则、测试断言与自愈循环管住 AI 交付，不靠模型嘴上保证。",
    pillar: "law",
  },
  "context-engineering": {
    title: "上下文治理与外脑索引",
    desc: "清除构建噪音、按需切片挂载，让项目涨到 50 份文件也不失忆。",
    pillar: "base",
  },
  "acl-pre-filter": {
    title: "检索前权限预过滤（ACL）",
    desc: "先锁定租户、角色与生效状态再检索，杜绝先搜后删泄密。",
    pillar: "boundary",
  },
  "cite-or-refuse": {
    title: "有据作答 / 无据拒答",
    desc: "每条结论必须绑定可回查出处路径与版本号，找不到依据直接拒答。",
    pillar: "base",
  },
  "local-first-workspace": {
    title: "本地工作区主权（Local-First）",
    desc: "直连本机硬盘、命令行与本地数据库，敏感资料不出本机。",
    pillar: "law",
  },
  "server-auth-boundary": {
    title: "三层边界与服务端鉴权",
    desc: "前端只做展示，所有权限、金额与不可逆校验强制落在规则层。",
    pillar: "boundary",
  },
};

const moduleMap = new Map(COURSE_MODULES.map((m) => [m.id, m]));
const courseMap = new Map(CATALOG_COURSES.map((c) => [c.slug, c]));
const blogMap = new Map(BLOG_POSTS.map((b) => [b.slug, b]));

export function getModuleDisplayMeta(moduleId: string): {
  title: string;
  shortTitle: string;
  subtitle: string;
} {
  const mod = moduleMap.get(moduleId);
  if (!mod) {
    return { title: moduleId.toUpperCase(), shortTitle: moduleId.toUpperCase(), subtitle: "" };
  }
  const shortTitle = mod.title.replace(/^Module\s+\d+(?:-[A-Za-z]+)?:\s*/i, "");
  return {
    title: mod.title,
    shortTitle: `${moduleId.toUpperCase()} · ${shortTitle}`,
    subtitle: mod.learningObjectives[0] ?? "",
  };
}

export function getCourseDisplayMeta(courseSlug: string): {
  title: string;
  tagline: string;
  categoryName: string;
} {
  const course = courseMap.get(courseSlug);
  if (!course) {
    return { title: courseSlug, tagline: "", categoryName: "" };
  }
  return {
    title: course.title,
    tagline: course.tagline,
    categoryName: course.categoryId,
  };
}

export function getBlogDisplayMeta(blogSlug: string): {
  title: string;
  summary: string;
  readingMinutes: number;
} {
  const post = blogMap.get(blogSlug);
  if (!post) {
    return { title: blogSlug, summary: "", readingMinutes: 5 };
  }
  return {
    title: post.title,
    summary: post.summary,
    readingMinutes: post.readingMinutes,
  };
}

export function getConceptDisplayMeta(
  conceptId: string,
  fallbackLabel?: string
): ConceptDisplayMeta {
  return (
    CANONICAL_CONCEPT_META[conceptId] ?? {
      title: fallbackLabel || conceptId,
      desc: "跨课程与实证文章复用的核心概念节点。",
      pillar: "synthesis",
    }
  );
}
