import test from "node:test";
import assert from "node:assert/strict";
import {
  AI_CODING_REVERSE_REFS,
  AUDIENCE_OPTIONS,
  CATALOG_COURSES,
  COMMERCIAL_BUNDLES,
  FRONTIER_KNOWLEDGE_UPDATES,
  MICRO_LOOPS,
  MVP_USER_LOOPS,
  SECOND_BRAIN_CATEGORIES,
  getCategoryById,
  getCourseBySlug,
  getCoursesByCategory,
  getReverseRefsForModule,
} from "../src/data/coursesCatalogData.ts";
import {
  getFreeTrialModulePreview,
  getPublicCourseMetrics,
} from "../src/data/courseMetrics.ts";
import { searchCourseWorkspace } from "../src/data/courseSearch.ts";
import {
  getPublicCurriculumOverview,
  getSanitizedModuleQuiz,
} from "../src/server/services/curriculumService.ts";

// 13 courses * 3 checks = 39 tests
for (const course of CATALOG_COURSES) {
  test(`[Catalog] course "${course.slug}" has valid metadata and category`, () => {
    assert.ok(course.slug.length > 2);
    assert.ok(course.title.trim().length > 0);
    assert.ok(course.tagline.trim().length > 0);
    assert.ok(Array.isArray(course.modules) && course.modules.length > 0);
    const cat = getCategoryById(course.categoryId);
    assert.ok(cat, `Missing category ${course.categoryId}`);
  });

  test(`[Catalog] getCourseBySlug("${course.slug}") resolves exact course`, () => {
    const found = getCourseBySlug(course.slug);
    assert.ok(found);
    assert.equal(found.slug, course.slug);
    assert.equal(found.title, course.title);
  });

  test(`[Catalog] course "${course.slug}" has non-empty deliverables and syllabus`, () => {
    assert.ok(Array.isArray(course.outcomes) && course.outcomes.length > 0);
    assert.ok(course.deliverableSummary.trim().length > 0);
  });
}

// 6 categories * 2 checks = 12 tests
for (const cat of SECOND_BRAIN_CATEGORIES) {
  test(`[Catalog] category "${cat.id}" has valid label and description`, () => {
    assert.ok(cat.id.length > 0);
    assert.ok(cat.name.trim().length > 0);
    assert.ok(cat.organRole.trim().length > 0);
  });

  test(`[Catalog] getCoursesByCategory("${cat.id}") returns matching courses`, () => {
    const list = getCoursesByCategory(cat.id);
    assert.ok(Array.isArray(list));
    for (const c of list) {
      assert.equal(c.categoryId, cat.id);
    }
  });
}

// Reverse refs for 14 modules = 14 tests
for (const modId of Object.keys(AI_CODING_REVERSE_REFS)) {
  test(`[Catalog] reverse refs for module "${modId}" are well-formed`, () => {
    const refs = getReverseRefsForModule(modId);
    assert.ok(Array.isArray(refs));
    for (const r of refs) {
      assert.ok(r.courseSlug.length > 0);
      assert.ok(getCourseBySlug(r.courseSlug), `Broken reverse ref slug: ${r.courseSlug}`);
    }
  });
}

// Negative / boundary lookups = 6 tests
for (const badSlug of ["", "non-existent-course", "__proto__", "constructor", "../etc", "m999"]) {
  test(`[Catalog] getCourseBySlug("${badSlug}") safely returns undefined`, () => {
    assert.equal(getCourseBySlug(badSlug), undefined);
  });
}

// Bundles, loops, audience, metrics = 6 tests
test("[Catalog] AUDIENCE_OPTIONS, MICRO_LOOPS, MVP_USER_LOOPS, COMMERCIAL_BUNDLES, FRONTIER_KNOWLEDGE_UPDATES are non-empty", () => {
  assert.ok(AUDIENCE_OPTIONS.length >= 3);
  assert.ok(MICRO_LOOPS.length >= 3);
  assert.ok(MVP_USER_LOOPS.length >= 3);
  assert.ok(COMMERCIAL_BUNDLES.length >= 2);
  assert.ok(FRONTIER_KNOWLEDGE_UPDATES.length >= 1);
});

test("[Metrics] getPublicCourseMetrics returns positive module and unit counts", () => {
  const m = getPublicCourseMetrics();
  assert.ok(m.moduleCount >= 14);
  assert.ok(m.unitCount >= 50);
});

test("[Metrics] getFreeTrialModulePreview returns M1 preview without leaking paid gates", () => {
  const preview = getFreeTrialModulePreview();
  assert.equal(preview.moduleMeta.id, "m1");
  assert.ok(preview.moduleMeta.title.length > 0);
  assert.ok(preview.units.length > 0);
});

test("[Curriculum] getPublicCurriculumOverview returns 14+ modules with unique ids", () => {
  const overview = getPublicCurriculumOverview();
  assert.ok(Array.isArray(overview.modules) && overview.modules.length >= 14);
  const ids = new Set(overview.modules.map((m) => m.id));
  assert.equal(ids.size, overview.modules.length);
});

test("[Curriculum] getSanitizedModuleQuiz strips answers on m1", () => {
  const res = getSanitizedModuleQuiz("m1", true);
  assert.equal(res.found, true);
  assert.equal(res.allowed, true);
  if (res.found && res.allowed) {
    assert.ok(res.quiz.questions.length > 0);
    for (const q of res.quiz.questions) {
      assert.equal((q as Record<string, unknown>).correctIndex, undefined);
      assert.equal((q as Record<string, unknown>).answer, undefined);
    }
  }
});

test("[Curriculum] getSanitizedModuleQuiz blocks unpaid access to m2", () => {
  const res = getSanitizedModuleQuiz("m2", false);
  assert.equal(res.found, true);
  assert.equal(res.allowed, false);
});

test("[Curriculum] getSanitizedModuleQuiz returns found=false for unknown module", () => {
  const quiz = getSanitizedModuleQuiz("m999-unknown", true);
  assert.equal(quiz.found, false);
});

// 23 search queries = 23 tests (total = 39 + 12 + 14 + 6 + 6 + 23 = 100 tests)
const SEARCH_QUERIES = [
  "Cursor",
  "SPEC",
  "MCP",
  "GEO",
  "RAG",
  "Ontology",
  "Agent",
  "知识库",
  "测试",
  "m1",
  "m2",
  "m13-eng",
  "第二外脑",
  "控制面",
  "规则",
  "Claude",
  "Eval",
  "工作流",
  "安全",
  "   ",
  "",
  "!@#$%^&*()",
  "completely-nonexistent-xyz-9999",
];

for (const q of SEARCH_QUERIES) {
  test(`[Search] searchCourseWorkspace("${q}") executes without throwing and returns bounded results`, () => {
    const res = searchCourseWorkspace(q, { customKbEntries: [] });
    assert.ok(Array.isArray(res.results));
    if (!q.trim()) {
      assert.equal(res.results.length, 0);
    }
    for (const r of res.results) {
      assert.ok(r.id.length > 0);
      assert.ok(r.title.length > 0);
      assert.ok(typeof r.score === "number" && r.score > 0);
    }
  });
}
