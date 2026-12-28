const STORAGE_KEY = "aicoding.ontologyProgress.v1";

export interface OntologyGuessRecord {
  scopeKey: string;
  scenarioId: string;
  correct: boolean;
  updatedAt: string;
}

export interface OntologyProgressSnapshot {
  guesses: Record<string, OntologyGuessRecord>;
  masteredScopes: string[];
}

function readSnapshot(): OntologyProgressSnapshot {
  if (typeof window === "undefined") {
    return { guesses: {}, masteredScopes: [] };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { guesses: {}, masteredScopes: [] };
    const parsed = JSON.parse(raw) as Partial<OntologyProgressSnapshot>;
    return {
      guesses: parsed.guesses ?? {},
      masteredScopes: Array.isArray(parsed.masteredScopes) ? parsed.masteredScopes : [],
    };
  } catch {
    return { guesses: {}, masteredScopes: [] };
  }
}

function writeSnapshot(snapshot: OntologyProgressSnapshot): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
  } catch {
    /* ignore quota errors */
  }
}

export function getOntologyProgressSnapshot(): OntologyProgressSnapshot {
  return readSnapshot();
}

export function getOntologyProgressForScope(scopeKey: string): {
  guessCount: number;
  correctCount: number;
  mastered: boolean;
} {
  const snap = readSnapshot();
  const entries = Object.values(snap.guesses).filter((g) => g.scopeKey === scopeKey);
  return {
    guessCount: entries.length,
    correctCount: entries.filter((g) => g.correct).length,
    mastered: snap.masteredScopes.includes(scopeKey),
  };
}

export function recordOntologyGuessResult(
  scopeKey: string,
  scenarioId: string,
  correct: boolean
): void {
  const snap = readSnapshot();
  snap.guesses[`${scopeKey}:${scenarioId}`] = {
    scopeKey,
    scenarioId,
    correct,
    updatedAt: new Date().toISOString(),
  };
  writeSnapshot(snap);
}

export function toggleOntologyBoundaryMastered(scopeKey: string): boolean {
  const snap = readSnapshot();
  const exists = snap.masteredScopes.includes(scopeKey);
  snap.masteredScopes = exists
    ? snap.masteredScopes.filter((s) => s !== scopeKey)
    : [...snap.masteredScopes, scopeKey];
  writeSnapshot(snap);
  return !exists;
}
