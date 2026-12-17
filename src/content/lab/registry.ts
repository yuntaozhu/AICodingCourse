import {
  defaultParams as modelCollapseDefaults,
  evaluate as evaluateModelCollapse,
  meta as modelCollapseMeta,
  paramSpecs as modelCollapseParamSpecs,
  renderStaticSnapshotMarkdown as modelCollapseSnapshot,
  sourceCodeSnippet as modelCollapseSource,
  type ModelCollapseParams,
  type ModelCollapseResult,
} from "@/content/lab/model-collapse/model";

/** 允许的 lab 模型 id（扩展须同步审计测试） */
export const LAB_MODEL_IDS = ["model-collapse"] as const;
export type LabModelId = (typeof LAB_MODEL_IDS)[number];

export interface LabParamSpec {
  key: string;
  label: string;
  min: number;
  max: number;
  step: number;
  unit?: string;
}

export interface LabCitation {
  label: string;
  url?: string;
  note?: string;
}

export interface LabModelMeta {
  title: string;
  assumptions: readonly string[];
  citations: readonly LabCitation[];
}

export interface LabModelModule<P extends { [key: string]: number } = { [key: string]: number }> {
  meta: LabModelMeta;
  defaultParams: P;
  paramSpecs: readonly LabParamSpec[];
  evaluate: (params: P) => ModelCollapseResult;
  renderStaticSnapshotMarkdown: () => string;
  sourceCodeSnippet: string;
}

export function isLabModelId(id: string): id is LabModelId {
  return (LAB_MODEL_IDS as readonly string[]).includes(id);
}

const modelCollapseModule: LabModelModule = {
  meta: modelCollapseMeta,
  defaultParams: { ...modelCollapseDefaults },
  paramSpecs: modelCollapseParamSpecs,
  evaluate: (params) =>
    evaluateModelCollapse({
      alpha: Number(params.alpha),
      beta: Number(params.beta),
      N: Number(params.N),
    } as ModelCollapseParams),
  renderStaticSnapshotMarkdown: modelCollapseSnapshot,
  sourceCodeSnippet: modelCollapseSource,
};

export const LAB_REGISTRY: Record<LabModelId, LabModelModule> = {
  "model-collapse": modelCollapseModule,
};

export function getLabModel(id: string): LabModelModule | undefined {
  if (!isLabModelId(id)) return undefined;
  return LAB_REGISTRY[id];
}