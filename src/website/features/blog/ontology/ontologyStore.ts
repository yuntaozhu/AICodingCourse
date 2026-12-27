import { create } from "zustand";

export type OntologyLens =
  | "dag"
  | "scrollytelling"
  | "evidence"
  | "diff"
  | "sandbox"
  | "full";

export type GuessPhase = "idle" | "waiting" | "revealed";

export type AskPresetType =
  | "how_to_apply"
  | "what_breaks"
  | "when_invalid"
  | "project_plan";

export interface OntologyAskContext {
  nodeId?: string;
  nodeLabel?: string;
  scenarioId?: string;
  presetType?: AskPresetType;
  checkedGateIds?: string[];
  techStack?: string;
  selectedQuote?: string;
}

interface OntologyViewState {
  activeScenarioId: string | null;
  focusedEntityIds: string[];
  selectedEntityId: string | null;
  zoomLayer: 0 | 1 | 2;
  activeLens: OntologyLens;
  parameterValues: Record<string, number>;
  guessPhase: GuessPhase;
  guessedEntityId: string | null;
  askContext: OntologyAskContext | null;
  setActiveScenarioId: (id: string | null) => void;
  setFocusedEntityIds: (ids: string[]) => void;
  setSelectedEntityId: (id: string | null) => void;
  setZoomLayer: (layer: 0 | 1 | 2) => void;
  setActiveLens: (lens: OntologyLens) => void;
  setParameterValue: (id: string, value: number) => void;
  applyScenarioOverrides: (overrides?: Record<string, number>) => void;
  startGuess: () => void;
  submitGuess: (entityId: string) => void;
  skipGuess: () => void;
  resetGuess: () => void;
  openAsk: (ctx: OntologyAskContext) => void;
  closeAsk: () => void;
  reset: (
    defaultScenarioId?: string | null,
    defaultParams?: Record<string, number>
  ) => void;
}

export const useOntologyStore = create<OntologyViewState>((set) => ({
  activeScenarioId: null,
  focusedEntityIds: [],
  selectedEntityId: null,
  zoomLayer: 0,
  activeLens: "full",
  parameterValues: {},
  guessPhase: "idle",
  guessedEntityId: null,
  askContext: null,
  setActiveScenarioId: (id) => set({ activeScenarioId: id }),
  setFocusedEntityIds: (ids) => set({ focusedEntityIds: ids }),
  setSelectedEntityId: (id) => set({ selectedEntityId: id }),
  setZoomLayer: (layer) => set({ zoomLayer: layer }),
  setActiveLens: (lens) => set({ activeLens: lens }),
  setParameterValue: (id, value) =>
    set((state) => ({
      parameterValues: { ...state.parameterValues, [id]: value },
    })),
  applyScenarioOverrides: (overrides) =>
    set((state) => ({
      parameterValues: overrides
        ? { ...state.parameterValues, ...overrides }
        : state.parameterValues,
    })),
  startGuess: () => set({ guessPhase: "waiting", guessedEntityId: null }),
  submitGuess: (entityId) =>
    set({ guessPhase: "revealed", guessedEntityId: entityId }),
  skipGuess: () => set({ guessPhase: "revealed", guessedEntityId: null }),
  resetGuess: () => set({ guessPhase: "idle", guessedEntityId: null }),
  openAsk: (ctx) =>
    set((state) => ({
      askContext: {
        ...ctx,
        scenarioId: ctx.scenarioId || state.activeScenarioId || undefined,
      },
    })),
  closeAsk: () => set({ askContext: null }),
  reset: (defaultScenarioId = null, defaultParams = {}) =>
    set({
      activeScenarioId: defaultScenarioId,
      focusedEntityIds: [],
      selectedEntityId: null,
      zoomLayer: 0,
      activeLens: "full",
      parameterValues: defaultParams,
      guessPhase: "idle",
      guessedEntityId: null,
      askContext: null,
    }),
}));
