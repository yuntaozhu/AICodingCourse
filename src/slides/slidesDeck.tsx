/**
 * @deprecated Compatibility shim. The deck is now assembled lazily by `slideModuleRegistry`
 * (per-module code-split loaders + stable slideIds). Prefer:
 *
 *   import { loadSlidesDeck } from "@/slides/slideModuleRegistry";
 *   const deck = await loadSlidesDeck(); // { modules, labs, allSlides, slideIds, resolveRevealJump }
 *
 * This file no longer statically imports any slide; it only re-exports the registry API so
 * existing `import("@/slides/slidesDeck")` call sites keep resolving.
 */
/* eslint-disable react-refresh/only-export-components -- API re-export shim, not a React component module */
export {
  loadSlidesDeck,
  releaseSlidesDeck,
  type SlideComponent,
  type SlidesDeck,
  type RevealJumpTarget,
} from "./slideModuleRegistry";
