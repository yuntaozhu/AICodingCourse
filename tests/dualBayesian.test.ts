import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  applyDualLayerMasking,
  computeDualTomKlDivergence,
  evaluateIaifGuardrails,
  M1_LIVING_COURSEWARE_PUBLIC,
  runM1KernelTddInvariants,
  simulateM1LivingKernel,
  updateBktPosterior,
} from "../src/data/livingCourseware.ts";
import {
  buildVaultMarkdownBundle,
  parseImportedVaultFile,
  type PersonalVaultItem,
} from "../src/data/personalVaultStore.ts";
import { evaluateFeynmanRuleSubmission } from "../src/server/data/livingCoursewareSeeds.ts";

test("M1 Pure Simulation Kernel and all 4 pedagogical TDD invariants hold", () => {
  const invariants = runM1KernelTddInvariants();
  assert.equal(invariants.length, 4);
  for (const inv of invariants) {
    assert.equal(inv.passed, true, `Invariant failed: ${inv.testName} (${inv.detail})`);
  }

  const cleanRun = simulateM1LivingKernel(
    {
      specBoundaryStrictness: 84,
      priorEvidenceAnchoring: 82,
      counterexampleFriction: 72,
      aiAutonomyDelegation: 58,
    },
    { injectAleatoricNoise: false }
  );
  const noisyRun = simulateM1LivingKernel(
    {
      specBoundaryStrictness: 84,
      priorEvidenceAnchoring: 82,
      counterexampleFriction: 72,
      aiAutonomyDelegation: 58,
    },
    { injectAleatoricNoise: true }
  );

  assert.equal(cleanRun.stabilityVerdict, "healthy_resonance");
  assert.ok(noisyRun.aleatoricNoiseBand > cleanRun.aleatoricNoiseBand);
  assert.equal(noisyRun.epistemicBlindspotPct, cleanRun.epistemicBlindspotPct);
  assert.ok(M1_LIVING_COURSEWARE_PUBLIC.layer1Sliders.length <= 4);
});

test("updateBktPosterior updates mastery monotonically on observations and clamps within bounds", () => {
  const afterCorrect = updateBktPosterior({
    pKnow: 0.35,
    pLearn: 0.18,
    pGuess: 0.2,
    pSlip: 0.08,
    correct: true,
  });
  assert.ok(afterCorrect > 0.35 && afterCorrect <= 0.99);

  const afterWrong = updateBktPosterior({
    pKnow: 0.65,
    pLearn: 0.15,
    pGuess: 0.2,
    pSlip: 0.08,
    correct: false,
  });
  assert.ok(afterWrong < 0.65 && afterWrong >= 0.01);
});

test("computeDualTomKlDivergence detects Ego/Alter misalignment accurately", () => {
  const zeroKl = computeDualTomKlDivergence([0.1, 0.2, 0.3, 0.4], [0.1, 0.2, 0.3, 0.4]);
  assert.equal(zeroKl, 0);

  const highKl = computeDualTomKlDivergence([0.82, 0.12, 0.04, 0.02], [0.05, 0.1, 0.25, 0.6]);
  assert.ok(highKl >= 0.42, `Expected divergence >= 0.42, got ${highKl}`);
});

test("evaluateIaifGuardrails enforces Deliberately Unaware, Cold-Start, Cooldown, and Probe states", () => {
  const baseTime = new Date("2026-12-03T12:00:00Z");

  const unaware = evaluateIaifGuardrails({
    deliberatelyUnaware: true,
    interactionCountSinceColdStart: 10,
    elapsedSecondsSinceFirstInteraction: 300,
    lastInterventionAt: null,
    actionsSinceLastIntervention: 10,
    klDivergence: 0.9,
    repairRate: 0.8,
    hitMisconceptionId: "m1-misconception-vibe-autopilot",
    now: baseTime,
  });
  assert.equal(unaware.decision, "SILENT_UNAWARE");

  const coldStartCount = evaluateIaifGuardrails({
    deliberatelyUnaware: false,
    interactionCountSinceColdStart: 2,
    elapsedSecondsSinceFirstInteraction: 120,
    lastInterventionAt: null,
    actionsSinceLastIntervention: 2,
    klDivergence: 0.9,
    repairRate: 0.8,
    hitMisconceptionId: "m1-misconception-vibe-autopilot",
    now: baseTime,
  });
  assert.equal(coldStartCount.decision, "COLD_START_SILENT");

  const coldStartTime = evaluateIaifGuardrails({
    deliberatelyUnaware: false,
    interactionCountSinceColdStart: 5,
    elapsedSecondsSinceFirstInteraction: 30,
    lastInterventionAt: null,
    actionsSinceLastIntervention: 5,
    klDivergence: 0.9,
    repairRate: 0.8,
    hitMisconceptionId: null,
    now: baseTime,
  });
  assert.equal(coldStartTime.decision, "COLD_START_SILENT");

  const cooldown = evaluateIaifGuardrails({
    deliberatelyUnaware: false,
    interactionCountSinceColdStart: 8,
    elapsedSecondsSinceFirstInteraction: 240,
    lastInterventionAt: new Date(baseTime.getTime() - 60 * 1000),
    actionsSinceLastIntervention: 5,
    klDivergence: 0.75,
    repairRate: 0.6,
    hitMisconceptionId: null,
    now: baseTime,
  });
  assert.equal(cooldown.decision, "COOLDOWN_SILENT");

  const ambient = evaluateIaifGuardrails({
    deliberatelyUnaware: false,
    interactionCountSinceColdStart: 12,
    elapsedSecondsSinceFirstInteraction: 400,
    lastInterventionAt: new Date(baseTime.getTime() - 200 * 1000),
    actionsSinceLastIntervention: 6,
    klDivergence: 0.12,
    repairRate: 0.1,
    hitMisconceptionId: null,
    now: baseTime,
  });
  assert.equal(ambient.decision, "AMBIENT_SILENT");

  const trigger = evaluateIaifGuardrails({
    deliberatelyUnaware: false,
    interactionCountSinceColdStart: 12,
    elapsedSecondsSinceFirstInteraction: 400,
    lastInterventionAt: new Date(baseTime.getTime() - 200 * 1000),
    actionsSinceLastIntervention: 6,
    klDivergence: 0.58,
    repairRate: 0.2,
    hitMisconceptionId: "m1-misconception-vibe-autopilot",
    now: baseTime,
  });
  assert.equal(trigger.decision, "TRIGGER_PROBE");
});

test("applyDualLayerMasking redacts code solution blocks, answer indices, and forbidden tokens", () => {
  const masked = applyDualLayerMasking({
    rawText:
      "先看边界，正确答案是B，不要泄露 correctIndex，完整写法如下：\n```ts\nconst answer = 42;\n```\n请选择第2项结束。",
    forbiddenTokens: ["选择第2项", "correctIndex"],
    forbidSolutionDisclosure: true,
  });

  assert.equal(masked.blockedByLayer1, true);
  assert.equal(masked.sanitizedText.includes("const answer = 42"), false);
  assert.equal(masked.sanitizedText.includes("correctIndex"), false);
  assert.equal(masked.sanitizedText.includes("选择第2项"), false);

  const clean = applyDualLayerMasking({
    rawText: "试着把一手材料与先验锚定调高，再对比认知债务曲线的变化。",
    forbiddenTokens: ["选择第2项", "correctIndex"],
    forbidSolutionDisclosure: true,
  });
  assert.equal(clean.blockedByLayer1, false);
});

test("evaluateFeynmanRuleSubmission rewards well-bounded rules and rejects autopilot fluff", () => {
  const strong = evaluateFeynmanRuleSubmission(
    "所有结论必须锁定一手原文依据与页码，找不到出处立刻停机；修改前先输出边界草案由人确认拍板，并列出反例检验，禁止空洞套话。"
  );
  assert.equal(strong.passed, true);
  assert.equal(strong.score, 100);
  assert.ok(strong.calibratedParams.specBoundaryStrictness >= 80);
  assert.ok(strong.calibratedParams.priorEvidenceAnchoring >= 80);

  const shortWeak = evaluateFeynmanRuleSubmission("快点直接帮我写完");
  assert.equal(shortWeak.passed, false);
  assert.ok(shortWeak.feedback.includes("过于简短"));

  const unanchored = evaluateFeynmanRuleSubmission(
    "请你用非常流利高级的学术语言帮我快速润色并直接完成整篇报告。"
  );
  assert.equal(unanchored.passed, false);
  assert.equal(unanchored.calibratedParams.aiAutonomyDelegation, 80);
});

test("buildVaultMarkdownBundle generates Mermaid + M1 sandbox snapshot URL and round-trips via parseImportedVaultFile", () => {
  const now = "2026-12-03T12:00:00.000Z";
  const sampleItems: PersonalVaultItem[] = [
    {
      id: "vault-m1-test-01",
      title: "双贝叶斯反例阻尼复盘",
      entryKind: "mistake",
      moduleCode: "M1",
      tags: ["M1", "IAIF"],
      wikilinks: ["先验锚定", "停机红线"],
      personalNotes: "委派超过 70% 时必须配齐 [[先验锚定]] 与 [[停机红线]]。",
      personalQuestions: "如何在长程项目中自动触发延迟 3 天无提示自检？",
      sourceType: "unit",
      sourceId: "m1-dual-bayesian-control",
      sourceTitle: "M1 活体认知课件",
      sourceUrl: "/app?module=m1",
      sourceVersion: "v4.1",
      sourceSnapshot: "当反例阻尼低于 25% 时，平滑拟合幻觉快速上升。",
      archived: false,
      syncState: "local_only",
      createdAt: now,
      updatedAt: now,
    },
  ];

  const bundle = buildVaultMarkdownBundle(sampleItems);
  assert.ok(bundle.includes("```mermaid"));
  assert.ok(bundle.includes("graph LR"));
  assert.ok(bundle.includes("/app?module=m1&spec=84&anchor=82&friction=72&delegation=58"));

  const parsed = parseImportedVaultFile("living-vault-export.md", bundle);
  assert.equal(parsed.length, 1);
  assert.equal(parsed[0].title, "双贝叶斯反例阻尼复盘");
  assert.equal(parsed[0].moduleCode, "M1");
  assert.ok(parsed[0].wikilinks.includes("先验锚定"));
  assert.ok(parsed[0].personalQuestions.includes("延迟 3 天"));
});

test("Client Living Courseware bundle isolates server answer keys", () => {
  const clientSrc = fs.readFileSync(
    path.resolve(process.cwd(), "src/data/livingCourseware.ts"),
    "utf8"
  );
  assert.equal(clientSrc.includes("M1_PROBE_ANSWER_KEYS"), false);
  assert.equal(clientSrc.includes("correctIndex:"), false);
});
