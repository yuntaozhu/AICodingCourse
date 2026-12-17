import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  AI_BOOKS_KNOWLEDGE_BASE as AI_BOOKS_KB,
  CURRICULUM_BOOK_BUNDLES,
} from "../src/data/aiBooksKnowledgeBase.ts";
import { COURSE_MODULES, COURSE_RESOURCES } from "../src/data/courseCurriculum.ts";
import { M13_GOV_SIMULATION_DISCLAIMER } from "../src/data/courseWorkspaceStore.ts";
import { SLIDE_ID_REGISTRY } from "../src/data/lectureTypes.ts";
import {
  assembleModuleLectureFolder,
  buildMcpCoursewarePayload,
  buildSocraticCompanionPack,
  compileLectureMarkdown,
  gradeParsonsOrder,
  renderStudentMarkdownExport,
  renderTypstHandbookSource,
  validateLectureModuleCompliance,
} from "../src/server/services/lectureMdCompiler.ts";

const LECTURES_DIR = path.resolve(process.cwd(), "src/server/data/lectures");

const EXPECTED_LECTURE_DIRS: Record<string, string> = {
  m1: "m01-intent-blueprint",
  m2: "m02-context-noise",
  m3: "m03-indie-product-ship",
  m4: "m04-rules-mcp-guardrails",
  m5: "m05-dod-self-healing",
  m6: "m06-async-pr-bugbot",
  m7: "m07-roi-architect-brain",
  m8: "m08-long-horizon-harness",
  m9: "m09-vibe-fullstack-map",
  m10: "m10-aesthetics-craft",
  m11: "m11-agent-blueprint-hitl",
  m12: "m12-runtime-rag-acl",
  "m13-gov": "m13-gov-trajectory-capstone",
  "m13-eng": "m13-eng-production-capstone",
};

function loadModuleFolderRaw(dirName: string): { rawMd: string; fileNames: string[] } {
  const folderPath = path.join(LECTURES_DIR, dirName);
  assert.ok(
    fs.existsSync(folderPath) && fs.statSync(folderPath).isDirectory(),
    `Missing LectureMD folder: ${dirName}`
  );
  const fileNames = fs
    .readdirSync(folderPath)
    .filter((f) => f.toLowerCase().endsWith(".md"))
    .sort((a, b) => a.localeCompare(b));
  assert.ok(
    fileNames.length >= 12,
    `${dirName} expected at least 12 markdown subfiles, found ${fileNames.length}`
  );
  const rawMd = assembleModuleLectureFolder(
    fileNames.map((filename) => ({
      filename,
      content: fs.readFileSync(path.join(folderPath, filename), "utf8"),
    }))
  );
  return { rawMd, fileNames };
}

test("all 14 LectureMD module folders exist with >=6 subfiles and pass all 6 v2.2 compliance gates", () => {
  for (const [moduleId, dirName] of Object.entries(EXPECTED_LECTURE_DIRS)) {
    const { rawMd, fileNames } = loadModuleFolderRaw(dirName);
    const report = validateLectureModuleCompliance(rawMd, M13_GOV_SIMULATION_DISCLAIMER);

    assert.equal(
      report.compiled.lookup.studentAst.moduleId.toLowerCase(),
      moduleId,
      `${dirName} frontmatter moduleId mismatch`
    );
    assert.ok(
      report.compiled.lookup.studentAst.bundleHash.length >= 16,
      `${dirName} missing deterministic bundleHash`
    );
    assert.equal(
      report.compiled.lookup.studentAst.sourceFiles?.length,
      fileNames.length,
      `${dirName} sourceFiles metadata count mismatch`
    );

    for (const gate of report.gates) {
      assert.equal(
        gate.passed,
        true,
        `${dirName} failed ${gate.id} (${gate.label}): ${gate.details.join("; ")}`
      );
    }
    assert.equal(report.passed, true, `${dirName} failed compliance validation`);
  }
});

test("student compilation and exports never leak teacher scripts, answers, distractors, or bboxCropId", () => {
  for (const [moduleId, dirName] of Object.entries(EXPECTED_LECTURE_DIRS)) {
    const { rawMd } = loadModuleFolderRaw(dirName);

    const paidStudent = compileLectureMarkdown(rawMd, {
      role: "student",
      hasPaidAccess: true,
    });
    const serializedStudent = JSON.stringify(paidStudent.lookup.studentAst);

    for (const forbidden of [
      '"kind":"teacher"',
      '"kind":"answer"',
      "bboxCropId",
      "isDistractor",
      "expectedIndents",
    ]) {
      assert.equal(
        serializedStudent.includes(forbidden),
        false,
        `${dirName} student AST leaked forbidden token: ${forbidden}`
      );
    }

    const mcp = buildMcpCoursewarePayload(paidStudent.lookup.studentAst);
    for (const g of mcp.sanitizedGuardrails) {
      assert.ok(
        g.wrappedDirective.includes('<courseware_reference type="non-executable">'),
        `${moduleId} MCP guardrail missing anti-injection boundary`
      );
    }

    const socratic = buildSocraticCompanionPack(paidStudent.lookup.studentAst);
    const socraticPromptCount =
      (socratic as { socraticPrompts?: unknown[] }).socraticPrompts?.length ??
      (typeof (socratic as { socraticSkillMd?: string }).socraticSkillMd === "string"
        ? (socratic as { socraticSkillMd: string }).socraticSkillMd.length
        : 0);
    assert.ok(socraticPromptCount >= 1, `${moduleId} missing Socratic companion payload`);

    const studentMd = renderStudentMarkdownExport(paidStudent.lookup.studentAst);
    assert.ok(studentMd.includes(paidStudent.lookup.studentAst.moduleCode));
    assert.ok(studentMd.includes("## 06 · 实战案例诊所与设计模式"));

    const typst = renderTypstHandbookSource(paidStudent.lookup.studentAst);
    assert.ok(typst.includes(paidStudent.lookup.studentAst.moduleCode));
    assert.ok(typst.includes("= 06 · 实战案例诊所与设计模式"));
    assert.equal(typst.includes("bboxCropId"), false);
  }
});

test("locked non-trial modules truncate full content to L1 preview for unpaid learners", () => {
  const { rawMd: m2Raw } = loadModuleFolderRaw(EXPECTED_LECTURE_DIRS.m2);
  const lockedCompile = compileLectureMarkdown(m2Raw, {
    role: "student",
    hasPaidAccess: false,
  });

  assert.equal(lockedCompile.lookup.studentAst.previewOnly, true);
  assert.ok(lockedCompile.lookup.studentAst.lockedSlotIds.length >= 1);
  assert.equal(
    lockedCompile.lookup.studentAst.blocks.some((b) => b.kind === "parsons"),
    false,
    "Paid :::parsons interactive block should be locked behind paid access"
  );
});

test("Parsons causal grader rejects distractors and wrong order while passing canonical sequence", () => {
  const { rawMd: m1Raw } = loadModuleFolderRaw(EXPECTED_LECTURE_DIRS.m1);
  const compiled = compileLectureMarkdown(m1Raw, {
    role: "instructor",
    hasPaidAccess: true,
  });
  const parsonsBlockIds = Object.keys(compiled.parsonsTopologies);
  assert.ok(parsonsBlockIds.length >= 1, "M1 must include at least one Parsons block");

  const topology = compiled.parsonsTopologies[parsonsBlockIds[0]];
  const canonical = topology.causalChains[0];
  assert.ok(canonical.length >= 2, "Canonical causal chain should have >= 2 steps");

  const passRes = gradeParsonsOrder(canonical, topology);
  assert.equal(passRes.passed, true);
  assert.equal(passRes.scorePct, 100);
  assert.equal(passRes.distractorHits.length, 0);

  const distractorIds = Object.keys(topology.distractorReasons);
  assert.ok(distractorIds.length >= 1, "Parsons block should declare at least one distractor");

  const failDistractor = gradeParsonsOrder([...canonical, distractorIds[0]], topology);
  assert.equal(failDistractor.passed, false);
  assert.ok(failDistractor.distractorHits.length >= 1);

  const reversed = [...canonical].reverse();
  const failOrder = gradeParsonsOrder(reversed, topology);
  assert.equal(failOrder.passed, false);
});

test("SLIDE_ID_REGISTRY, AI_BOOKS_KB (>=3 books per module M1..M13-Eng), and GitHub repos are aligned", () => {
  for (const mod of COURSE_MODULES) {
    assert.ok(
      Object.values(SLIDE_ID_REGISTRY).some((entry) => entry.moduleId === mod.id),
      `SLIDE_ID_REGISTRY missing entries for module ${mod.id}`
    );

    const mappedBooks = AI_BOOKS_KB.filter((book) =>
      book.targetModules.includes(mod.code)
    );
    assert.ok(
      mappedBooks.length >= 3,
      `Module ${mod.code} only mapped ${mappedBooks.length} books in AI_BOOKS_KB (expected >= 3)`
    );
  }

  for (const capstoneOrAgentCode of ["M11", "M12", "M13-Gov", "M13-Eng"] as const) {
    assert.ok(
      CURRICULUM_BOOK_BUNDLES.some((b) => b.targetModule === capstoneOrAgentCode),
      `CURRICULUM_BOOK_BUNDLES missing bundle for ${capstoneOrAgentCode}`
    );
  }

  const resourceIds = new Set(COURSE_RESOURCES.map((r) => r.id));
  for (const requiredRepoId of [
    "ms-ai-agents",
    "rohitg00-ai-eng-scratch",
    "decodingai-llm-wiki",
    "decodingai-coding-agent",
    "genearnold-ai-agent-eng",
  ]) {
    assert.ok(
      resourceIds.has(requiredRepoId),
      `COURSE_RESOURCES missing ${requiredRepoId}`
    );
  }
});

test("each module body attributes cover all 5 SLIDE_ID_REGISTRY anchors", () => {
  for (const [moduleId, dirName] of Object.entries(EXPECTED_LECTURE_DIRS)) {
    const { rawMd } = loadModuleFolderRaw(dirName);
    const inAttrs = new Set(
      [...rawMd.matchAll(/slideId="([^"]+)"/g)].map((m) => m[1])
    );
    const needed = Object.values(SLIDE_ID_REGISTRY)
      .filter((e) => e.moduleId === moduleId)
      .map((e) => e.slideId);
    assert.equal(needed.length, 5, `${moduleId} should have 5 registry anchors`);
    for (const sid of needed) {
      assert.ok(
        inAttrs.has(sid),
        `${dirName} missing slideId="${sid}" in lecture body directives`
      );
    }
  }
});

test("module source KB MANIFEST covers all 14 modules with links", () => {
  const manifestPath = path.resolve(
    process.cwd(),
    "src/server/data/lectures/_source-kb/MANIFEST.json"
  );
  assert.ok(fs.existsSync(manifestPath), "missing _source-kb/MANIFEST.json");
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8")) as {
    byModule: Record<string, unknown[]>;
    entries: { sourceUrl?: string; access?: string }[];
  };
  for (const moduleId of Object.keys(EXPECTED_LECTURE_DIRS)) {
    const rows = manifest.byModule[moduleId] || [];
    assert.ok(
      rows.length >= 3,
      `_source-kb missing >=3 entries for ${moduleId} (got ${rows.length})`
    );
    const linksMd = path.resolve(
      process.cwd(),
      `src/server/data/lectures/_source-kb/${moduleId}/links.md`
    );
    assert.ok(fs.existsSync(linksMd), `missing links.md for ${moduleId}`);
  }
  assert.ok(
    manifest.entries.some((e) => e.access === "commercial-book"),
    "MANIFEST should register commercial-book link-only entries"
  );
  assert.ok(
    manifest.entries.some((e) => e.access === "oa"),
    "MANIFEST should include OA paper entries"
  );

  const highlightsSrc = fs.readFileSync(
    path.resolve(process.cwd(), "src/data/moduleSourceKbHighlights.ts"),
    "utf8"
  );
  assert.ok(
    highlightsSrc.includes("sourceKbPublicUrl"),
    "highlights helper should expose sourceKbPublicUrl for /source-kb/*"
  );
  const appSrc = fs.readFileSync(
    path.resolve(process.cwd(), "src/server/app.ts"),
    "utf8"
  );
  assert.ok(
    appSrc.includes('"/source-kb"') || appSrc.includes("'/source-kb'"),
    "Express should mount /source-kb for OA PDF mirrors"
  );
});

test("UI surfaces wire LectureMdReaderStage, BroadcastChannel slide sync, and InstructorCockpit evidence patches", () => {
  const moduleLearningSrc = fs.readFileSync(
    path.resolve(process.cwd(), "src/components/course/ModuleLearningPage.tsx"),
    "utf8"
  );
  assert.ok(moduleLearningSrc.includes("LectureMdReaderStage"));

  const presentationSrc = fs.readFileSync(
    path.resolve(process.cwd(), "src/components/Presentation.tsx"),
    "utf8"
  );
  assert.ok(presentationSrc.includes("ce-presenter-sync"));

  const cockpitSrc = fs.readFileSync(
    path.resolve(process.cwd(), "src/components/lms/InstructorCockpit.tsx"),
    "utf8"
  );
  assert.ok(cockpitSrc.includes("lecture-patches"));
  assert.ok(cockpitSrc.includes("fetchStaffModuleEvidencePatchesApi"));
  assert.ok(cockpitSrc.includes("upgradeCohortLecturePinApi"));
});
