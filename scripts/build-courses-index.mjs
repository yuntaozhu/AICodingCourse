#!/usr/bin/env node
/**
 * 零依赖课程目录编译脚本：
 * 读取 content/courses/_meta.md 与各课程子目录的 *.md，
 * 生成 src/data/coursesCatalogData.generated.ts（含正向目录与 AI_CODING_REVERSE_REFS 反向索引）。
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const CONTENT_DIR = path.join(ROOT, "content", "courses");
const OUT_FILE = path.join(ROOT, "src", "data", "coursesCatalogData.ts");

function parseFrontmatter(raw) {
  const normalized = raw.replace(/\r\n/g, "\n");
  if (!normalized.startsWith("---\n")) {
    return { data: {}, body: normalized.trim() };
  }
  const endIdx = normalized.indexOf("\n---\n", 4);
  if (endIdx === -1) {
    return { data: {}, body: normalized.trim() };
  }

  const fmBlock = normalized.slice(4, endIdx);
  const body = normalized.slice(endIdx + 5).trim();
  const data = {};

  for (const line of fmBlock.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const colonIdx = trimmed.indexOf(":");
    if (colonIdx === -1) continue;
    const key = trimmed.slice(0, colonIdx).trim();
    const valStr = trimmed.slice(colonIdx + 1).trim();
    try {
      data[key] = JSON.parse(valStr);
    } catch {
      if (
        (valStr.startsWith('"') && valStr.endsWith('"')) ||
        (valStr.startsWith("'") && valStr.endsWith("'"))
      ) {
        data[key] = valStr.slice(1, -1);
      } else if (valStr === "true") {
        data[key] = true;
      } else if (valStr === "false") {
        data[key] = false;
      } else if (!Number.isNaN(Number(valStr)) && valStr !== "") {
        data[key] = Number(valStr);
      } else {
        data[key] = valStr;
      }
    }
  }

  return { data, body };
}

function main() {
  if (!fs.existsSync(CONTENT_DIR)) {
    throw new Error(`Missing content/courses directory at ${CONTENT_DIR}`);
  }

  const metaRaw = fs.readFileSync(path.join(CONTENT_DIR, "_meta.md"), "utf8");
  const { data: meta } = parseFrontmatter(metaRaw);

  const courseDirs = fs
    .readdirSync(CONTENT_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();

  const courses = [];
  const reverseRefs = {};

  for (const dirName of courseDirs) {
    const dirPath = path.join(CONTENT_DIR, dirName);
    const courseFile = path.join(dirPath, "00-course.md");
    if (!fs.existsSync(courseFile)) {
      throw new Error(`Missing 00-course.md in ${dirPath}`);
    }

    const { data: courseData } = parseFrontmatter(
      fs.readFileSync(courseFile, "utf8")
    );

    const moduleFiles = fs
      .readdirSync(dirPath)
      .filter((f) => f.endsWith(".md") && f !== "00-course.md")
      .sort();

    const modules = moduleFiles.map((modFile) => {
      const { data: modData, body: detailMarkdown } = parseFrontmatter(
        fs.readFileSync(path.join(dirPath, modFile), "utf8")
      );

      for (const platformModId of modData.platformModuleIds ?? []) {
        if (!reverseRefs[platformModId]) reverseRefs[platformModId] = [];
        reverseRefs[platformModId].push({
          courseSlug: courseData.slug,
          courseTitle: courseData.title,
          categoryId: courseData.categoryId,
          moduleCode: modData.code,
          moduleTitle: modData.title,
        });
      }

      return {
        code: modData.code,
        title: modData.title,
        summary: modData.summary,
        failureToCatch: modData.failureToCatch,
        deliverable: modData.deliverable,
        acceptance: modData.acceptance,
        platformModuleIds: modData.platformModuleIds ?? [],
        platformLabIds: modData.platformLabIds ?? [],
        caseIds: modData.caseIds ?? [],
        ...(modData.plannedComponents?.length
          ? { plannedComponents: modData.plannedComponents }
          : {}),
        detailMarkdown,
      };
    });

    courses.push({
      slug: courseData.slug,
      order: courseData.order,
      categoryId: courseData.categoryId,
      title: courseData.title,
      tagline: courseData.tagline,
      intro: courseData.intro,
      audience: courseData.audience ?? [],
      audienceLabel: courseData.audienceLabel ?? "",
      cadence: courseData.cadence ?? "",
      maturity: courseData.maturity,
      maturityLabel: courseData.maturityLabel ?? "",
      ...(courseData.level ? { level: courseData.level } : {}),
      prerequisites: courseData.prerequisites ?? "",
      notFor: courseData.notFor ?? "",
      outcomes: courseData.outcomes ?? [],
      dualTrack: courseData.dualTrack ?? {},
      deliverableSummary: courseData.deliverableSummary ?? "",
      samplePreview: courseData.samplePreview ?? { label: "", snippet: "" },
      modules,
      faqs: courseData.faqs ?? [],
      nextCourseSlugs: courseData.nextCourseSlugs ?? [],
      externalRefs: courseData.externalRefs ?? [],
      ...(courseData.designNotes?.length
        ? { designNotes: courseData.designNotes }
        : {}),
    });
  }

  courses.sort((a, b) => a.order - b.order);

  const output = `// AUTO-GENERATED FILE — DO NOT EDIT DIRECTLY.
// Edit content/courses/**/*.md and run \`npm run build:courses\`.

export type SecondBrainCategoryId =
  | "core"
  | "logic"
  | "senses"
  | "body"
  | "hands"
  | "will";

export type CourseMaturity = "live" | "partial" | "planned";
export type AudienceSegment = "youth-stem" | "expert-creator" | "pro-team";

export type CategoryAccentColor =
  | "sky"
  | "indigo"
  | "amber"
  | "emerald"
  | "cyan"
  | "slate";

export interface SecondBrainCategory {
  id: SecondBrainCategoryId;
  code: string;
  name: string;
  englishName: string;
  accent: CategoryAccentColor;
  organRole: string;
  coreQuestion: string;
  theoryAnchor?: string;
  upstream?: string;
  downstream?: string;
  loopRole?: string;
}

export interface CourseOutlineModule {
  code: string;
  title: string;
  summary: string;
  failureToCatch: string;
  deliverable: string;
  acceptance: string;
  platformModuleIds: string[];
  platformLabIds: string[];
  caseIds: string[];
  plannedComponents?: string[];
  detailMarkdown?: string;
}

export interface CatalogCourse {
  slug: string;
  order: number;
  categoryId: SecondBrainCategoryId;
  title: string;
  tagline: string;
  intro: string;
  audience: AudienceSegment[];
  audienceLabel: string;
  cadence: string;
  maturity: CourseMaturity;
  maturityLabel: string;
  level?: string;
  prerequisites: string;
  notFor: string;
  outcomes: string[];
  dualTrack: {
    nocode?: string;
    coding?: string;
  };
  deliverableSummary: string;
  samplePreview: {
    label: string;
    snippet: string;
  };
  modules: CourseOutlineModule[];
  faqs: Array<{ q: string; a: string }>;
  nextCourseSlugs: string[];
  externalRefs: string[];
  designNotes?: string[];
}

export interface CommercialBundle {
  id: string;
  badge: string;
  title: string;
  priceLabel: string;
  description: string;
  includes: string[];
  ctaLabel: string;
  actionType: "app" | "billing" | "inquiry";
}

export interface FrontierKnowledgeUpdate {
  id: string;
  tag: string;
  title: string;
  summary: string;
  syncTarget: string;
}

export interface MicroLoopDefinition {
  id: string;
  name: string;
  summary: string;
  hubs: SecondBrainCategoryId[];
}

export interface MvpUserLoopDefinition {
  id: AudienceSegment;
  label: string;
  hubs: SecondBrainCategoryId[];
  courseSlugs: string[];
  summary: string;
}

export interface AiCodingReverseRef {
  courseSlug: string;
  courseTitle: string;
  categoryId: SecondBrainCategoryId;
  moduleCode: string;
  moduleTitle: string;
}

export const AUDIENCE_OPTIONS: Array<{
  id: AudienceSegment | "all";
  label: string;
  shortDesc: string;
}> = ${JSON.stringify(meta.audienceOptions, null, 2)};

export const SECOND_BRAIN_CATEGORIES: SecondBrainCategory[] = ${JSON.stringify(
    meta.categories,
    null,
    2
  )};

export const MICRO_LOOPS: MicroLoopDefinition[] = ${JSON.stringify(
    meta.microLoops,
    null,
    2
  )};

export const MVP_USER_LOOPS: MvpUserLoopDefinition[] = ${JSON.stringify(
    meta.mvpUserLoops,
    null,
    2
  )};

export const CATALOG_COURSES: CatalogCourse[] = ${JSON.stringify(
    courses,
    null,
    2
  )};

export const COMMERCIAL_BUNDLES: CommercialBundle[] = ${JSON.stringify(
    meta.commercialBundles,
    null,
    2
  )};

export const FRONTIER_KNOWLEDGE_UPDATES: FrontierKnowledgeUpdate[] = ${JSON.stringify(
    meta.frontierUpdates,
    null,
    2
  )};

export const AI_CODING_REVERSE_REFS: Record<string, AiCodingReverseRef[]> = ${JSON.stringify(
    reverseRefs,
    null,
    2
  )};

export function getCategoryById(
  id: SecondBrainCategoryId
): SecondBrainCategory | undefined {
  return SECOND_BRAIN_CATEGORIES.find((c) => c.id === id);
}

export function getCourseBySlug(slug: string): CatalogCourse | undefined {
  return CATALOG_COURSES.find((c) => c.slug === slug);
}

export function getCoursesByCategory(
  id: SecondBrainCategoryId
): CatalogCourse[] {
  return CATALOG_COURSES.filter((c) => c.categoryId === id);
}

export function getReverseRefsForModule(
  moduleId: string
): AiCodingReverseRef[] {
  return AI_CODING_REVERSE_REFS[moduleId] ?? [];
}
`;

  fs.writeFileSync(OUT_FILE, output, "utf8");
  console.log(
    `[build-courses-index] Generated ${OUT_FILE} (${courses.length} courses, ${Object.keys(reverseRefs).length} reverse-linked AI Coding modules)`
  );
}

main();
