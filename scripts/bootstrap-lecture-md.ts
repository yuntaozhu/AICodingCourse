import fs from "node:fs";
import path from "node:path";
import { COURSE_MODULES } from "../src/data/courseCurriculum.ts";
import { M13_GOV_SIMULATION_DISCLAIMER } from "../src/data/courseWorkspaceStore.ts";
import {
  assembleModuleLectureFolder,
  validateLectureModuleCompliance,
} from "../src/server/services/lectureMdCompiler.ts";
import { MODULE_LECTURE_DIRS } from "../src/server/services/lectureMdService.ts";

const LECTURES_DIR = path.resolve(process.cwd(), "src/server/data/lectures");

function runAudit() {
  let failures = 0;
  for (const mod of COURSE_MODULES) {
    const dirName = MODULE_LECTURE_DIRS[mod.id];
    const folderPath = path.join(LECTURES_DIR, dirName || mod.id);
    if (!fs.existsSync(folderPath) || !fs.statSync(folderPath).isDirectory()) {
      console.error(`[MISSING_DIR] ${mod.code} -> ${folderPath}`);
      failures++;
      continue;
    }

    const mdFiles = fs
      .readdirSync(folderPath)
      .filter((name) => name.toLowerCase().endsWith(".md"))
      .sort((a, b) => a.localeCompare(b));

    if (mdFiles.length < 12) {
      console.error(`[TOO_FEW_FILES] ${mod.code} (${dirName}) has ${mdFiles.length} files (expected >= 12)`);
      failures++;
      continue;
    }

    const raw = assembleModuleLectureFolder(
      mdFiles.map((filename) => ({
        filename,
        content: fs.readFileSync(path.join(folderPath, filename), "utf8"),
      }))
    );

    const result = validateLectureModuleCompliance(raw, M13_GOV_SIMULATION_DISCLAIMER);
    if (!result.passed) {
      failures++;
      console.error(`[FAIL] ${mod.code} (${dirName}):`);
      for (const g of result.gates.filter((x) => !x.passed)) {
        console.error(`  - ${g.id}: ${g.details.join("; ")}`);
      }
    } else {
      console.log(
        `[OK] ${mod.code} (${dirName}, ${mdFiles.length} files) bundleHash=${result.compiled.lookup.studentAst.bundleHash.slice(0, 12)}`
      );
    }
  }
  if (failures > 0) {
    process.exit(1);
  }
}

runAudit();
