#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "src/components/slides"
);

const map = {
  "Module5/P74e.tsx": "M5",
  "Module7/P93c.tsx": "M7",
  "Module8/HandoffReverseSlide.tsx": "M8",
  "Module8/HarnessArtifactsDiffSlide.tsx": "M8",
  "Module8/FiveHarnessPillarsSlide.tsx": "M8",
  "Module8/AmnesiaHookSlide.tsx": "M8",
  "Module11/HitlSignoffSlide.tsx": "M11",
  "Module11/OverAgenticHookSlide.tsx": "M11",
  "Module12/CitationReverseSlide.tsx": "M12",
  "Module12/RagSqlContractSlide.tsx": "M12",
  "Module12/AclPrefilterPrincipleSlide.tsx": "M12",
  "Module12/PostFilterLeakSlide.tsx": "M12",
  "Module13Gov/SignoffReverseSlide.tsx": "M13-Gov",
  "Module13Gov/PromptfooYamlSlide.tsx": "M13-Gov",
  "Module13Gov/GreenDemoTrapSlide.tsx": "M13-Gov",
  "Module13Eng/TypstHandoffSlide.tsx": "M13-Eng",
  "Module13Eng/OidcChaosSlide.tsx": "M13-Eng",
  "Module13Eng/EvalOtelSlide.tsx": "M13-Eng",
  "Module13Eng/E2eArchitectureSlide.tsx": "M13-Eng",
  "Module13Eng/ProdAvalancheSlide.tsx": "M13-Eng",
};

let n = 0;
for (const [rel, code] of Object.entries(map)) {
  const p = path.join(root, rel);
  let c = fs.readFileSync(p, "utf8");
  if (c.includes("sourceKbModuleCode")) {
    console.log("skip", rel);
    continue;
  }
  if (!c.includes("<NarrativeAnchorSlide")) {
    console.log("no nas", rel);
    continue;
  }
  c = c.replace(
    /<NarrativeAnchorSlide(\s+)/,
    `<NarrativeAnchorSlide$1sourceKbModuleCode="${code}"$1`
  );
  fs.writeFileSync(p, c, "utf8");
  console.log("ok", rel);
  n++;
}
console.log("wired", n);
