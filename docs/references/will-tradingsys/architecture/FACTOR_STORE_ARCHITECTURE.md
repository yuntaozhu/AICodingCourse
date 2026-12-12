# QuantGen Pro Suite v10.0 — FactorStore Service Architecture & Technical Specification

## Executive Overview

The **`FactorStore`** service is the central quantitative registry, persistence layer, formula execution engine, and dynamic factor loader for **QuantGen Pro Suite v10.0**. It decouples quantitative alpha and risk factor definitions from hardcoded application logic, allowing portfolio managers and AI agents to register, load, evaluate, re-weight, and persist factors dynamically at runtime via external JSON configuration files and REST APIs.

---

## 1. System Architecture & Lifecycle Topology

```
                  ┌──────────────────────────────────────────────┐
                  │    External JSON Config File                 │
                  │    /public/config/factors.config.json        │
                  └──────────────────────┬───────────────────────┘
                                         │
                                         ▼
┌──────────────────────┐      ┌─────────────────────┐      ┌──────────────────────────────┐
│  Browser Storage     ├─────►│  FactorStoreService ├─────►│ Express Server API           │
│  localStorage Cache  │      │  (Singleton Store)  │      │ POST /api/quant/factors      │
└──────────────────────┘      └──────────┬──────────┘      └──────────────────────────────┘
                                         │
                     ┌───────────────────┼───────────────────┐
                     ▼                   ▼                   ▼
           ┌───────────────────┐ ┌───────────────┐ ┌───────────────────┐
           │ Factor Weight     │ │ Algorithmic   │ │ LLM Alpha Agent   │
           │ Recharts Dashboard│ │ Execution     │ │ Mining Sandbox    │
           └───────────────────┘ └───────────────┘ └───────────────────┘
```

### Three-Tier Tiered Resolution
1. **Tier 1 (Local Persistent Cache)**: Checks `localStorage['quantgen_factor_store_v1']` for user-customized runtime factor weights and custom dynamic factors.
2. **Tier 2 (Remote/Server REST & JSON Loader)**: Asynchronously fetches `/api/quant/factors` (or `/config/factors.config.json`), parsing `FactorConfigFileSchema`.
3. **Tier 3 (Zero-Failure Presets Fallback)**: Built-in baseline presets (`FactorMAD`, `IMVSI`, `LLM Sentiment`, `ALOWS`, `PEG Margin`, `RSI14`).

---

## 2. Core Interfaces & Schema Definitions

### Factor Category Schema (`FactorCategory`)
```typescript
export type FactorCategory = 'fundamental' | 'technical' | 'alternative' | 'sentiment' | 'alpha';
```

### Factor Compute Logic Schema (`FactorComputeLogic`)
```typescript
export interface FactorComputeLogic {
  /** Mathematical or domain expression formula (e.g. "(CLOSE - SMA(CLOSE, 10)) / STD(CLOSE, 10)") */
  expression: string;
  /** Execution engine type */
  engine?: 'dsl' | 'python' | 'mql5';
  /** Parameters passed into the calculation */
  parameters?: Record<string, number | string>;
  /** Optional Python implementation for Qlib/LightGBM */
  pythonCode?: string;
  /** MQL5 custom indicator binding code snippet */
  mql5Code?: string;
}
```

### Factor Definition Schema (`FactorDefinition`)
```typescript
export interface FactorDefinition {
  /** Unique factor identifier */
  id: string;
  /** Display name */
  name: string;
  /** Category taxonomy */
  category: FactorCategory;
  /** Financial domain logic and economic rationale */
  economicRationale: string;
  /** Dynamic computation logic and formula expression */
  computeLogic: FactorComputeLogic;
  /** Normalized factor model weight (0.0 - 1.0) */
  weight: number;
  /** Factor lifecycle status */
  status: 'active' | 'decayed' | 'disabled';
  /** Quantitative performance metrics */
  metrics?: {
    icScore?: number;        // Pearson Information Coefficient
    rankIc?: number;         // Spearman Rank IC
    icir?: number;           // Information Ratio of IC
    turnover?: number;       // Daily turnover rate %
    fracDiffOrderD?: number; // Fractional differentiation order d
  };
  /** Author or system component */
  author?: string;
  /** System preset indicator */
  isPreset?: boolean;
}
```

### External JSON Configuration File Schema (`FactorConfigFileSchema`)
```typescript
export interface FactorConfigFileSchema {
  version: string;
  description: string;
  lastUpdated: string;
  factors: Omit<FactorDefinition, 'createdAt' | 'updatedAt'>[];
}
```

---

## 3. Factor Registration & Management API

`FactorStoreService` provides the following methods for factor registration and lifecycle state management:

```typescript
class FactorStoreService {
  // Register or inject a new factor dynamically
  public registerFactor(def: Partial<FactorDefinition> & { name: string; category: FactorCategory }): FactorDefinition;

  // Helper alias for registration
  public addFactor(def: Partial<FactorDefinition> & { name: string; category: FactorCategory }): Promise<FactorDefinition>;

  // Update existing factor definition or weight
  public updateFactor(id: string | number, updates: Partial<FactorDefinition>): FactorDefinition | undefined;

  // Remove a factor by ID
  public removeFactor(id: string | number): boolean;

  // Purge decayed factors (IC < 0.02) and rebalance weights
  public purgeDecayedFactors(): FactorDefinition[];

  // Normalize active factor weights so sum = 1.0
  public normalizeWeights(): void;

  // Subscribe to store updates
  public subscribe(listener: (factors: FactorDefinition[]) => void): () => void;
}
```

---

## 4. Zero-Code Dynamic Loader & Import/Export Pipeline

To eliminate hardcoding when adding or expanding factors, `FactorStoreService` exposes three dynamic loader methods:

### 1. External JSON String Ingestion (`importConfigFromJSON`)
```typescript
public async importConfigFromJSON(jsonContent: string): Promise<FactorDefinition[]> {
  const parsed: FactorConfigFileSchema = JSON.parse(jsonContent);
  if (parsed && Array.isArray(parsed.factors)) {
    const injected = parsed.factors.map((f, idx) => ({
      ...f,
      id: f.id || `inj_factor_${Date.now()}_${idx}`,
      createdAt: Date.now(),
      updatedAt: Date.now()
    }));

    const mergedMap = new Map<string, FactorDefinition>();
    this.factors.forEach(f => mergedMap.set(String(f.id), f));
    injected.forEach(f => mergedMap.set(String(f.id), f));

    this.factors = Array.from(mergedMap.values());
    this.normalizeWeights();
    this.saveToStorage();
    this.notifyListeners();
    return this.factors;
  }
  throw new Error('Invalid Factor Config Schema');
}
```

### 2. Remote URL Dynamic Loader (`loadRemoteConfig`)
```typescript
public async loadRemoteConfig(url: string = '/api/quant/factors'): Promise<FactorDefinition[]> {
  const res = await fetch(url);
  if (res.ok) {
    const configData: FactorConfigFileSchema = await res.json();
    if (configData && Array.isArray(configData.factors)) {
      this.factors = configData.factors.map(f => ({ ...f, createdAt: Date.now() }));
      this.normalizeWeights();
      this.saveToStorage();
      this.notifyListeners();
      return this.factors;
    }
  }
  throw new Error(`Failed to load config from ${url}`);
}
```

### 3. Server-Side Storage Sync (`syncConfigToServer`)
Sends current active factor state to Express REST API `/api/quant/factors`, persisting changes to server disk or `/tmp` Vercel storage.

---

## 5. Dynamic Expression Evaluator DSL Engine

`evaluateFactorExpression` parses and calculates formula AST expressions against real K-line bars in memory without requiring server side `eval()`:

```typescript
const bars = [
  { close: 138.5, high: 140.2, low: 137.8, open: 139.0, volume: 250000 },
  // ... K-line bars
];

// Evaluates dynamic DSL formula
const values = factorStore.evaluateFactorExpression(
  "(CLOSE - SMA(CLOSE, 10)) / STD(CLOSE, 10) * LOG(VOLUME / SMA(VOLUME, 10) + 1)",
  bars
);
```

---

## 6. Practical Example: Adding a Factor via JSON (Zero Code Changes)

To add a new factor without editing TypeScript files, create or edit `public/config/factors.config.json`:

```json
{
  "version": "1.0.0",
  "description": "QuantGen Pro Suite Factor Registry",
  "lastUpdated": "2026-11-11T20:00:00Z",
  "factors": [
    {
      "id": "order_flow_imbalance_07",
      "name": "Order Flow Imbalance Alpha (OFI)",
      "category": "alternative",
      "economicRationale": "Measures micro-level order book bid/ask queue imbalance to predict institutional sweeps.",
      "computeLogic": {
        "expression": "Rank(OrderBookImbalance) * Log(Volume / SMA(Volume, 10))",
        "engine": "dsl",
        "parameters": { "sma_window": 10 }
      },
      "weight": 0.15,
      "status": "active",
      "metrics": {
        "icScore": 0.092,
        "rankIc": 0.098,
        "icir": 2.45,
        "turnover": 12.5
      }
    }
  ]
}
```

`FactorStore.initializeStore()` or `FactorStore.loadRemoteConfig()` will automatically discover, validate, calculate, and render this factor across the Recharts Dashboard, Algorithmic Execution Bridge, and Discretionary Trade Playbook!
