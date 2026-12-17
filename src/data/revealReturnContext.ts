/**
 * Return context for Reveal (slides) entered from a learning flow such as quiz remediation.
 * Stored in sessionStorage so the learner lands back on the same module / unit / tab.
 */
export interface RevealReturnContext {
  returnModuleId: string;
  returnUnitId?: string;
  returnTab?: "lecture-md" | "units";
  savedAt: number;
}

const STORAGE_KEY = "cursor_course_reveal_return_v1";
const MAX_AGE_MS = 30 * 60 * 1000;

export function saveRevealReturnContext(
  ctx: Omit<RevealReturnContext, "savedAt">
): void {
  if (typeof window === "undefined") return;
  try {
    const payload: RevealReturnContext = { ...ctx, savedAt: Date.now() };
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage errors (private mode / quota)
  }
}

export function peekRevealReturnContext(): RevealReturnContext | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<RevealReturnContext>;
    if (
      typeof parsed.returnModuleId !== "string" ||
      !parsed.returnModuleId ||
      typeof parsed.savedAt !== "number" ||
      Date.now() - parsed.savedAt > MAX_AGE_MS
    ) {
      window.sessionStorage.removeItem(STORAGE_KEY);
      return null;
    }
    return {
      returnModuleId: parsed.returnModuleId,
      returnUnitId: typeof parsed.returnUnitId === "string" ? parsed.returnUnitId : undefined,
      returnTab:
        parsed.returnTab === "lecture-md" || parsed.returnTab === "units"
          ? parsed.returnTab
          : undefined,
      savedAt: parsed.savedAt,
    };
  } catch {
    return null;
  }
}

export function clearRevealReturnContext(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}

/** Read and clear the return context if it targets `moduleId`. */
export function consumeRevealReturnContext(moduleId: string): RevealReturnContext | null {
  const ctx = peekRevealReturnContext();
  if (!ctx || ctx.returnModuleId !== moduleId) return null;
  clearRevealReturnContext();
  return ctx;
}
