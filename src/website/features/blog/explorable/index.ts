export { default as InlineVar } from "@/website/features/blog/explorable/InlineVar";
export type { InlineVarProps } from "@/website/features/blog/explorable/InlineVar";

export { default as ParamExplorer } from "@/website/features/blog/explorable/ParamExplorer";
export type { ParamExplorerProps } from "@/website/features/blog/explorable/ParamExplorer";

export { default as CausalGraph, type CausalGraphSpec } from "@/website/features/blog/explorable/CausalGraph";

export { default as DepthLens } from "@/website/features/blog/explorable/DepthLens";
export {
  parseDepthLensMarkdown,
  type DepthLensSpec,
  type DepthLevel,
} from "@/website/features/blog/explorable/depthLensParser";

/** 冻结的可探索原语白名单（不得扩展为第 5 个） */
export const EXPLORABLE_PRIMITIVE_NAMES = [
  "InlineVar",
  "ParamExplorer",
  "CausalGraph",
  "DepthLens",
] as const;

export type ExplorablePrimitiveName = (typeof EXPLORABLE_PRIMITIVE_NAMES)[number];