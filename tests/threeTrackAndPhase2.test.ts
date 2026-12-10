import test from "node:test";
import assert from "node:assert/strict";
import {
  getAllPublicTrackSyllabi,
  resolveCertificationState,
  serializePublicTrackSyllabus,
} from "../src/lib/contracts/trackSyllabus.ts";
import { loadInternalInstructorDocs } from "../src/server/services/internalDocsService.ts";
import { runMultiModelCompareSandbox } from "../src/server/services/multiModelSandboxService.ts";
import { runU09BombDisposalDyno } from "../src/server/services/u09DynoService.ts";
import { runWithCircuitBreaker } from "../src/server/services/chassis/circuitBreaker.ts";
import { getRouteProfile } from "../src/server/config/routing.config.ts";

test("Track 01 & Track 02 public serialization strips internalMotherUnits and hides U06-U09", () => {
  const youth = serializePublicTrackSyllabus("track_01_youth_stem");
  const expert = serializePublicTrackSyllabus("track_02_expert_creator");
  const pro = serializePublicTrackSyllabus("track_03_pro_enterprise");

  assert.equal(youth.modules.every((m) => m.internalMotherUnits === undefined), true);
  assert.equal(expert.modules.every((m) => m.internalMotherUnits === undefined), true);
  assert.equal(pro.modules.some((m) => Array.isArray(m.internalMotherUnits)), true);

  const youthSerialized = JSON.stringify(youth.modules);
  assert.equal(/U06|U07|U08|U09/.test(youthSerialized), false);

  const allTracks = getAllPublicTrackSyllabi();
  assert.equal(allTracks.length, 3);
});

test("Assessment gate certification state machine transitions accurately", () => {
  assert.equal(
    resolveCertificationState({
      processArtifactSubmitted: false,
      inClassGatePassed: false,
      delayedMasteryPassed: false,
    }),
    "pending"
  );
  assert.equal(
    resolveCertificationState({
      processArtifactSubmitted: false,
      inClassGatePassed: true,
      delayedMasteryPassed: false,
    }),
    "provisional_in_class"
  );
  assert.equal(
    resolveCertificationState({
      processArtifactSubmitted: true,
      inClassGatePassed: true,
      delayedMasteryPassed: true,
    }),
    "steady_mastery"
  );
});

test("Internal instructor docs load both control architecture and curriculum index from disk", () => {
  const docs = loadInternalInstructorDocs();
  assert.equal(docs.length, 2);
  assert.equal(docs.every((d) => d.loadedFromDisk && d.contentMarkdown.length > 200), true);
});

test("Chassis circuit breaker returns degraded result on budget exceeded without throwing", async () => {
  const fastProfile = getRouteProfile("compare_fast");
  const res = await runWithCircuitBreaker({
    profile: fastProfile,
    inputChars: 200_000, // exceeds maxCostCnyPerCall
    task: async () => ({ payload: "unreachable", outputChars: 10 }),
  });
  assert.equal(res.ok, false);
  assert.equal(res.degraded, true);
  assert.equal(res.errorCode, "BUDGET_EXCEEDED");
});

test("Track 02 multi-model compare sandbox gracefully degrades timed-out branch while keeping others", async () => {
  const result = await runMultiModelCompareSandbox({
    scenarioTitle: "医疗合规科普改写测试",
    businessInput: "请整理门诊复查注意事项，不得改动临床诊断结论。",
    forbiddenWords: ["保证排名", "绝对治愈"],
    requiredFields: ["核心结论", "人工审批点"],
    routeNodes: ["compare_fast", "compare_balanced", "compare_reasoning"],
    simulateTimeoutNode: "compare_reasoning",
  });

  assert.equal(result.candidates.length, 3);
  const degradedCards = result.candidates.filter((c) => c.degraded);
  const okCards = result.candidates.filter((c) => c.ok);
  assert.equal(degradedCards.length, 1);
  assert.equal(okCards.length, 2);
  assert.ok(degradedCards[0].degradedReason?.includes("超时熔断"));
  assert.ok(result.reviewManifestMarkdown.includes("《业务红线契约与人工断点审查单》"));
});

test("Track 03 U09 Dyno Pack A proves pass-rate lift, latency drop, and cost drop when removing crutches", () => {
  const res = runU09BombDisposalDyno({
    packId: "pack_a_extract_crutches",
    packACrutches: {
      forced_5step_chain: false,
      scare_prompt_300: false,
      fragile_regex_12: false,
    },
    packBRouting: {
      dateExtractNode: "u09_judge_strong",
      textCleanNode: "u09_judge_strong",
      triageNode: "u09_judge_strong",
      complexJudgeNode: "u09_judge_strong",
    },
  });

  assert.equal(res.sampleCount, 30);
  assert.equal(res.delta.removedCrutchCount, 3);
  assert.ok(res.delta.passRateDeltaPct > 0);
  assert.ok(res.delta.p95LatencyDeltaMs < 0);
  assert.ok(res.delta.costReductionPct > 50);
  assert.equal(res.currentMetrics.baselineRegressions, 0);
  assert.ok(res.reportMarkdown.includes("《三层隔离与换代拆弹对比报告》"));
});

test("Track 03 U09 Dyno Pack B proves bidirectional routing cuts cost with zero quality loss", () => {
  const goodRouting = runU09BombDisposalDyno({
    packId: "pack_b_monolith_routing",
    packACrutches: {
      forced_5step_chain: true,
      scare_prompt_300: true,
      fragile_regex_12: true,
    },
    packBRouting: {
      dateExtractNode: "u09_extract_fast",
      textCleanNode: "u09_extract_fast",
      triageNode: "u09_extract_fast",
      complexJudgeNode: "u09_judge_strong",
    },
  });

  assert.equal(goodRouting.currentMetrics.passRatePct, 100);
  assert.equal(goodRouting.currentMetrics.baselineRegressions, 0);
  assert.ok(goodRouting.delta.costReductionPct > 50);
  assert.ok(goodRouting.delta.p95LatencyDeltaMs < 0);

  // 若把高难研判也错误降级为轻模型，必须检出质量退化
  const badRouting = runU09BombDisposalDyno({
    packId: "pack_b_monolith_routing",
    packACrutches: {
      forced_5step_chain: true,
      scare_prompt_300: true,
      fragile_regex_12: true,
    },
    packBRouting: {
      dateExtractNode: "u09_extract_fast",
      textCleanNode: "u09_extract_fast",
      triageNode: "u09_extract_fast",
      complexJudgeNode: "u09_extract_fast",
    },
  });
  assert.ok(badRouting.currentMetrics.passRatePct < 100);
  assert.ok(badRouting.currentMetrics.baselineRegressions > 0);
});
