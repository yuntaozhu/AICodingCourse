import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { AI_BOOKS_KB, CURRICULUM_BOOK_BUNDLES } from "../src/data/aiBooksKnowledgeBase.ts";
import { COURSE_MODULES, COURSE_RESOURCES } from "../src/data/courseCurriculum.ts";
import { M13_GOV_SIMULATION_DISCLAIMER } from "../src/data/courseWorkspaceStore.ts";
import { SLIDE_ID_REGISTRY } from "../src/data/lectureTypes.ts";
import {
  buildMcpCoursewarePayload,
  buildSocraticCompanionPack,
  compileLectureMarkdown,
  gradeParsonsOrder,
  renderStudentMarkdownExport,
  renderTypstHandbookSource,
  validateLectureModuleCompliance,
} from "../src/server/services/lectureMdCompiler.ts";

const LECTURES_DIR = path.resolve(process.cwd(), "src/server/data/lectures");

const EXPECTED_LECTURE_FILES: Record<string, string> = {
  m1: "m01-intent-blueprint.md",
  m2: "m02-context-noise.md",
  m3: "m03-indie-product-ship.md",
  m4: "m04-rules-mcp-guardrails.md",
  m5: "m05-dod-self-healing.md",
  m6: "m06-async-pr-bugbot.md",
  m7: "m07-roi-architect-brain.md",
  m8: "m08-long-horizon-harness.md",
  m9: "m09-vibe-fullstack-map.md",
  m10: "m10-aesthetics-craft.md",
  m11: "m11-agent-blueprint-hitl.md",
  m12: "m12-runtime-rag-acl.md",
  "m13-gov": "m13-gov-trajectory-capstone.md",
  "m13-eng": "m13-eng-production-capstone.md",
};

test("all 14 LectureMD modules exist and pass all 6 v2.2 compliance gates", () => {
  for (const [moduleId, filename] of Object.entries(EXPECTED_LECTURE_FILES)) {
    const filePath = path.join(LECTURES_DIR, filename);
    assert.ok(fs.existsSync(filePath), `Missing LectureMD source file: ${filename}`);

    const rawMd = fs.readFileSync(filePath, "utf8");
    const report = validateLectureModuleCompliance(rawMd, M13_GOV_SIMULATION_DISCLAIMER);

    assert.equal(
      report.compiled.lookup.studentAst.moduleId.toLowerCase(),
      moduleId,
      `${filename} frontmatter moduleId mismatch`
    );
    assert.ok(
      report.compiled.lookup.studentAst.bundleHash.length >= 16,
      `${filename} missing deterministic bundleHash`
    );

    for (const gate of report.gates) {
      assert.equal(
        gate.passed,
        true,
        `${filename} failed ${gate.id} (${gate.label}): ${gate.details.join("; ")}`
      );
    }
    assert.equal(report.passed, true, `${filename} failed compliance validation`);
  }
});

test("student compilation and exports never leak teacher scripts, answers, distractors, or bboxCropId", () => {
  for (const [moduleId, filename] of Object.entries(EXPECTED_LECTURE_FILES)) {
    const rawMd = fs.readFileSync(path.join(LECTURES_DIR, filename), "utf8");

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
        `${filename} student AST leaked forbidden token: ${forbidden}`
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
    assert.ok(socratic.socraticPrompts.length >= 1, `${moduleId} missing Socratic prompts`);

    const studentMd = renderStudentMarkdownExport(paidStudent.lookup.studentAst);
    assert.ok(studentMd.includes(paidStudent.lookup.studentAst.moduleCode));

    const typst = renderTypstHandbookSource(paidStudent.lookup.studentAst);
    assert.ok(typst.includes(paidStudent.lookup.studentAst.moduleCode));
    assert.equal(typst.includes("bboxCropId"), false);
  }
});

test("locked non-trial modules truncate full content to L1 preview for unpaid learners", () => {
  const m2Raw = fs.readFileSync(
    path.join(LECTURES_DIR, EXPECTED_LECTURE_FILES.m2),
    "utf8"
  );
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
  const m1Raw = fs.readFileSync(
    path.join(LECTURES_DIR, EXPECTED_LECTURE_FILES.m1),
    "utf8"
  );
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
      SLIDE_ID_REGISTRY[mod.id],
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
