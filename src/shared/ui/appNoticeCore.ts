import { createContext, useContext } from "react";

export type AppNoticeLevel = "success" | "warn" | "error";

export interface AppNoticeOptions {
  /** Auto-dismiss delay in ms. `0` keeps the notice until closed. */
  durationMs?: number;
}

export interface AppNoticeApi {
  notify: (level: AppNoticeLevel, message: string, options?: AppNoticeOptions) => void;
  success: (message: string, options?: AppNoticeOptions) => void;
  warn: (message: string, options?: AppNoticeOptions) => void;
  error: (message: string, options?: AppNoticeOptions) => void;
}

/** Window event bridge for non-React callers: `dispatchEvent(new CustomEvent("app:notice", { detail }))`. */
export interface AppNoticeEventDetail {
  level?: AppNoticeLevel;
  message?: string;
  durationMs?: number;
}

export const AppNoticeContext = createContext<AppNoticeApi | null>(null);

export function useOptionalAppNotice(): AppNoticeApi | null {
  return useContext(AppNoticeContext);
}

export function useAppNotice(): AppNoticeApi {
  const ctx = useContext(AppNoticeContext);
  if (!ctx) {
    throw new Error("useAppNotice must be used within AppNoticeProvider");
  }
  return ctx;
}

export function emitAppNotice(
  level: AppNoticeLevel,
  message: string,
  options?: AppNoticeOptions
): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<AppNoticeEventDetail>("app:notice", {
      detail: { level, message, durationMs: options?.durationMs },
    })
  );
}
