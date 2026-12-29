import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";

const SLIDES_DIR = path.join(process.cwd(), "src", "components", "slides");

/** 判定一页“有图”的依据：引用了通用可视化组件，或直接绘制图片 / SVG / 数学与数据图。 */
const VISUAL_PATTERN = new RegExp(
  [
    "SlideFlowDiagram",
    "SlideBarChart",
    "SlideLayerStack",
    "SlideRadarChart",
    "SlideRoughSketch",
    "SlideEvidenceChart",
    "SlideOntologyMap",
    "SlideOntologyParamSim",
    "SlideSpotTheBug",
    "SlideBeforeAfterDiff",
    "SlideAppWindowMock",
    "SlideVisualSplit",
    "SlideCaseWalkthrough",
    "SlideTerminalReplay",
    "SlideSequenceSteps",
    "SlideTokenBudgetBar",
    "SlideHeatGrid",
    "SlideFileTreeDiff",
    "SlideTimelineGantt",
    "Sandbox",
    "Visualizer",
    "Simulation",
    "ModuleLoopStudio",
    "<img",
    "<svg",
    "Mafs",
    "Plot\\.",
    "d3\\.",
  ].join("|"),
);

/**
 * 每个模块已注册页面中“有图”页面的最低比例。
 * 随改版逐步上调，最终目标为 0.8。
 */
const MIN_VISUAL_RATIO = 0.80;

function moduleDirs(): string[] {
  return readdirSync(SLIDES_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory() && /^Module\d+/.test(d.name))
    .map((d) => d.name);
}

function readIndex(dir: string): string {
  for (const name of ["index.ts", "index.tsx"]) {
    const p = path.join(SLIDES_DIR, dir, name);
    if (existsSync(p)) return readFileSync(p, "utf8");
  }
  return "";
}

function registeredSlides(dir: string): Set<string> {
  const src = readIndex(dir);
  const names = new Set<string>();
  for (const m of src.matchAll(/from\s+["']\.\/([^"']+)["']/g)) names.add(m[1]);
  return names;
}

const REGISTRY_PATH = path.join(process.cwd(), "src", "slides", "slideModuleRegistry.ts");

function registryReferencedSlides(): Set<string> {
  if (!existsSync(REGISTRY_PATH)) return new Set();
  const src = readFileSync(REGISTRY_PATH, "utf8");
  const names = new Set<string>();
  for (const m of src.matchAll(/@\/components\/slides\/(Module\d+\w*)\/([A-Za-z0-9_]+)/g)) {
    names.add(`${m[1]}/${m[2]}`);
  }
  return names;
}

test("every slide component file is registered in its module index (no orphans)", () => {
  const orphans: string[] = [];
  const registryRefs = registryReferencedSlides();
  for (const dir of moduleDirs()) {
    const registered = registeredSlides(dir);
    for (const f of readdirSync(path.join(SLIDES_DIR, dir))) {
      if (!f.endsWith(".tsx")) continue;
      const base = f.replace(/\.tsx$/, "");
      if (!registered.has(base) && !registryRefs.has(`${dir}/${base}`)) orphans.push(`${dir}/${f}`);
    }
  }
  assert.deepEqual(orphans, [], `未注册的幻灯片文件应移入 archive/legacy-slides/：\n${orphans.join("\n")}`);
});

test(`each module keeps at least ${MIN_VISUAL_RATIO * 100}% of registered slides visual`, () => {
  const report: string[] = [];
  const failures: string[] = [];
  for (const dir of moduleDirs()) {
    const files = [...registeredSlides(dir)]
      .map((b) => path.join(SLIDES_DIR, dir, `${b}.tsx`))
      .filter((p) => existsSync(p));
    if (files.length === 0) continue;
    const visual = files.filter((p) => VISUAL_PATTERN.test(readFileSync(p, "utf8"))).length;
    const ratio = visual / files.length;
    report.push(`${dir}: ${visual}/${files.length} (${Math.round(ratio * 100)}%)`);
    if (ratio < MIN_VISUAL_RATIO) failures.push(`${dir} ${Math.round(ratio * 100)}%`);
  }
  assert.deepEqual(failures, [], `可视化比例不足：\n${failures.join("\n")}\n\n全部：\n${report.join("\n")}`);
});
