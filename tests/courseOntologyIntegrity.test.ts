import assert from "node:assert/strict";
import test from "node:test";
import { BLOG_POSTS } from "../src/data/blogPosts";
import { COURSE_MODULES } from "../src/data/courseCurriculum";
import { CATALOG_COURSES } from "../src/data/coursesCatalogData";
import {
  compileOntologyToObsidianMarkdown,
  lintOntologyGraph,
} from "../src/data/ontology/compiler";
import {
  listScopedOntologySlugsInNode,
  loadScopedOntologyInNode,
} from "../src/data/ontology/nodeLoader";
import type { KnowledgeOntology } from "../src/data/ontology/schema";

function assertNoCyclesInCausalDag(ontology: KnowledgeOntology, label: string) {
  const adj = new Map<string, string[]>();
  for (const rel of ontology.relations) {
    if (rel.isFeedbackLoop) continue;
    const list = adj.get(rel.from) ?? [];
    list.push(rel.to);
    adj.set(rel.from, list);
  }
  const visiting = new Set<string>();
  const visited = new Set<string>();

  function dfs(nodeId: string) {
    if (visited.has(nodeId)) return;
    assert.equal(visiting.has(nodeId), false, `${label}: cycle detected at ${nodeId}`);
    visiting.add(nodeId);
    for (const next of adj.get(nodeId) ?? []) {
      dfs(next);
    }
    visiting.delete(nodeId);
    visited.add(nodeId);
  }

  for (const entity of ontology.entities) {
    dfs(entity.id);
  }
}

test("All 14 modules and 12 catalog courses have valid, acyclic, orphan-free Ontology specs with SHACL-style gates", () => {
  const moduleSlugs = listScopedOntologySlugsInNode("modules");
  const courseSlugs = listScopedOntologySlugsInNode("courses");

  const expectedModuleIds = new Set(COURSE_MODULES.map((m) => m.id));
  const expectedCourseSlugs = new Set(CATALOG_COURSES.map((c) => c.slug));
  const validBlogSlugs = new Set(BLOG_POSTS.map((p) => p.slug));

  for (const mId of expectedModuleIds) {
    assert.ok(moduleSlugs.includes(mId), `Missing module ontology YAML for ${mId}`);
  }
  for (const cSlug of expectedCourseSlugs) {
    assert.ok(courseSlugs.includes(cSlug), `Missing course ontology YAML for ${cSlug}`);
  }

  const allOntologies: Array<{ label: string; data: KnowledgeOntology }> = [];

  for (const slug of moduleSlugs) {
    const ont = loadScopedOntologyInNode("modules", slug);
    assert.ok(ont, `Failed to load module ontology ${slug}`);
    assert.equal(ont.scope, "module");
    allOntologies.push({ label: `module:${slug}`, data: ont });
  }

  for (const slug of courseSlugs) {
    const ont = loadScopedOntologyInNode("courses", slug);
    assert.ok(ont, `Failed to load course ontology ${slug}`);
    assert.equal(ont.scope, "course");
    allOntologies.push({ label: `course:${slug}`, data: ont });
  }

  for (const { label, data } of allOntologies) {
    // 1. SHACL-style boundary & scenario presence
    assert.ok(
      (data.boundaries?.stopsWorkingWhen?.length ?? 0) >= 1,
      `${label} must declare >= 1 stopsWorkingWhen boundary`
    );
    assert.ok(
      data.scenarios.length >= 1,
      `${label} must include >= 1 guess-first scenario`
    );

    // 2. Zero orphan entities when >= 2 entities
    const entityIds = new Set(data.entities.map((e) => e.id));
    if (data.entities.length >= 2) {
      const connected = new Set<string>();
      for (const rel of data.relations) {
        assert.ok(entityIds.has(rel.from), `${label} unknown rel.from ${rel.from}`);
        assert.ok(entityIds.has(rel.to), `${label} unknown rel.to ${rel.to}`);
        connected.add(rel.from);
        connected.add(rel.to);
      }
      for (const e of data.entities) {
        assert.ok(connected.has(e.id), `${label} orphan entity ${e.id}`);
      }
    }

    // 3. Zero cycles in non-feedback causal graph
    assertNoCyclesInCausalDag(data, label);

    // 3b. graphology static lint (0 error-level issues) & Obsidian export smoke check
    const lintIssues = lintOntologyGraph(data);
    const lintErrors = lintIssues.filter((i) => i.level === "error");
    assert.equal(
      lintErrors.length,
      0,
      `${label} lint errors: ${lintErrors.map((e) => e.message).join("; ")}`
    );
    const obsidianNote = compileOntologyToObsidianMarkdown(data, label);
    assert.ok(obsidianNote.includes("## 核心因果链"), `${label} obsidian export missing causal section`);

    // 4. 100% referential integrity across modules, courses, and blog posts
    for (const mId of data.relatedModuleIds ?? []) {
      assert.ok(expectedModuleIds.has(mId), `${label} invalid relatedModuleId ${mId}`);
    }
    for (const cSlug of data.relatedCourseSlugs ?? []) {
      assert.ok(expectedCourseSlugs.has(cSlug), `${label} invalid relatedCourseSlug ${cSlug}`);
    }
    for (const bSlug of data.relatedBlogSlugs ?? []) {
      assert.ok(validBlogSlugs.has(bSlug), `${label} invalid relatedBlogSlug ${bSlug}`);
    }
  }
});

test("Competency Questions (CQ): multi-hop concept paths connect modules, courses, and blog evidence", () => {
  const m12 = loadScopedOntologyInNode("modules", "m12");
  const runtimeKb = loadScopedOntologyInNode("courses", "runtime-kb-acl");
  assert.ok(m12 && runtimeKb);

  // CQ1: ACL pre-filter concept connects M12 -> runtime-kb-acl -> enterprise-knowledge-os-governed
  assert.ok(
    m12.entities.some((e) => e.canonicalConceptId === "acl-pre-filter") &&
      runtimeKb.entities.some((e) => e.canonicalConceptId === "acl-pre-filter") &&
      (runtimeKb.relatedBlogSlugs ?? []).includes("enterprise-knowledge-operating-system-governed-model")
  );

  // CQ2: Harness engineering concept connects M5 -> youth-stem-maker & alphaos-quant-architect (Logic & Will)
  const m5 = loadScopedOntologyInNode("modules", "m5");
  const stem = loadScopedOntologyInNode("courses", "youth-stem-maker");
  const quant = loadScopedOntologyInNode("courses", "alphaos-quant-architect");
  assert.ok(m5 && stem && quant);
  assert.ok(
    m5.entities.some((e) => e.canonicalConceptId === "harness-engineering") &&
      stem.entities.some((e) => e.canonicalConceptId === "harness-engineering") &&
      quant.entities.some((e) => e.canonicalConceptId === "harness-engineering")
  );

  // CQ3: Context engineering connects M2 -> second-brain-os (Core)
  const m2 = loadScopedOntologyInNode("modules", "m2");
  const sb = loadScopedOntologyInNode("courses", "second-brain-os");
  assert.ok(m2 && sb);
  assert.ok(
    m2.entities.some((e) => e.canonicalConceptId === "context-engineering") &&
      sb.entities.some((e) => e.canonicalConceptId === "context-engineering")
  );

  // CQ4: Cite-or-refuse connects M12 -> ai-research-decision & enterprise-seo-aeo-geo (Senses & Hands)
  const research = loadScopedOntologyInNode("courses", "ai-research-decision");
  const geo = loadScopedOntologyInNode("courses", "enterprise-seo-aeo-geo");
  assert.ok(research && geo);
  assert.ok(
    m12.entities.some((e) => e.canonicalConceptId === "cite-or-refuse") &&
      research.entities.some((e) => e.canonicalConceptId === "cite-or-refuse") &&
      geo.entities.some((e) => e.canonicalConceptId === "cite-or-refuse")
  );

  // CQ5: Body hub (ai-sports-coach & ai-fitness-coach) links back to M1/M3/M5/M10 & valid blogs
  const sports = loadScopedOntologyInNode("courses", "ai-sports-coach");
  const fitness = loadScopedOntologyInNode("courses", "ai-fitness-coach");
  assert.ok(sports && fitness);
  assert.ok(
    (sports.relatedModuleIds ?? []).includes("m1") &&
      (fitness.relatedModuleIds ?? []).includes("m5") &&
      (fitness.relatedCourseSlugs ?? []).includes("ai-sports-coach")
  );

  // CQ6: All 12 catalog courses plus core modules (m2, m5) provide interactive parameterSpec sandboxes
  for (const cSlug of CATALOG_COURSES.map((c) => c.slug)) {
    const ont = loadScopedOntologyInNode("courses", cSlug);
    assert.ok(ont?.entities.some((e) => Boolean(e.parameterSpec)), `courses:${cSlug} missing parameterSpec`);
  }
  for (const mSlug of ["m2", "m5"]) {
    const ont = loadScopedOntologyInNode("modules", mSlug);
    assert.ok(ont?.entities.some((e) => Boolean(e.parameterSpec)), `modules:${mSlug} missing parameterSpec`);
  }
});
