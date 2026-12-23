import { create } from "zustand";

export type OntologyLens =
  | "dag"
  | "scrollytelling"
  | "evidence"
  | "diff"
  | "sandbox"
  | "full";

interface OntologyViewState {
  activeScenarioId: string | null;
  focusedEntityIds: string[];
  selectedEntityId: string | null;
  zoomLayer: 0 | 1 | 2;
  activeLens: OntologyLens;
  parameterValues: Record<string, number>;
  setActiveScenarioId: (id: string | null) => void;
  setFocusedEntityIds: (ids: string[]) => void;
  setSelectedEntityId: (id: string | null) => void;
  setZoomLayer: (layer: 0 | 1 | 2) => void;
  setActiveLens: (lens: OntologyLens) => void;
  setParameterValue: (id: string, value: number) => void;
  applyScenarioOverrides: (overrides?: Record<string, number>) => void;
  reset: (
    defaultScenarioId?: string | null,
    defaultParams?: Record<string, number>
  ) => void;
}

export const useOntologyStore = create<OntologyViewState>((set) => ({
  activeScenarioId: null,
  focusedEntityIds: [],
  selectedEntityId: null,
  zoomLayer: 1,
  activeLens: "full",
  parameterValues: {},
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
  reset: (defaultScenarioId = null, defaultParams = {}) =>
    set({
      activeScenarioId: defaultScenarioId,
      focusedEntityIds: [],
      selectedEntityId: null,
      zoomLayer: 1,
      activeLens: "full",
      parameterValues: defaultParams,
    }),
}));
