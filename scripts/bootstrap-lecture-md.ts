import fs from "node:fs";
import path from "node:path";
import { COURSE_MODULES } from "../src/data/courseCurriculum.ts";
import { M13_GOV_SIMULATION_DISCLAIMER } from "../src/data/courseWorkspaceStore.ts";
import { validateLectureModuleCompliance } from "../src/server/services/lectureMdCompiler.ts";

const LECTURES_DIR = path.resolve(process.cwd(), "src/server/data/lectures");

const MODULE_FILE_MAP: Record<string, string> = {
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

function runAudit() {
  let failures = 0;
  for (const mod of COURSE_MODULES) {
    const filename = MODULE_FILE_MAP[mod.id];
    const fullPath = path.join(LECTURES_DIR, filename || `${mod.id}.md`);
    if (!fs.existsSync(fullPath)) {
      console.error(`[MISSING] ${mod.code} -> ${fullPath}`);
      failures++;
      continue;
    }
    const raw = fs.readFileSync(fullPath, "utf8");
    const result = validateLectureModuleCompliance(raw, M13_GOV_SIMULATION_DISCLAIMER);
    if (!result.passed) {
      failures++;
      console.error(`[FAIL] ${mod.code} (${filename}):`);
      for (const g of result.gates.filter((x) => !x.passed)) {
        console.error(`  - ${g.id}: ${g.details.join("; ")}`);
      }
    } else {
      console.log(
        `[OK] ${mod.code} (${filename}) bundleHash=${result.compiled.lookup.studentAst.bundleHash.slice(0, 12)}`
      );
    }
  }
  if (failures > 0) {
    process.exit(1);
  }
}

runAudit();
