import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AlertTriangle, CheckCircle2, X, XCircle } from "lucide-react";
import {
  AppNoticeContext,
  type AppNoticeApi,
  type AppNoticeEventDetail,
  type AppNoticeLevel,
  type AppNoticeOptions,
} from "./appNoticeCore";

interface NoticeItem {
  id: number;
  level: AppNoticeLevel;
  message: string;
}

const DEFAULT_DURATION_MS: Record<AppNoticeLevel, number> = {
  success: 3500,
  warn: 6000,
  error: 8000,
};

const MAX_VISIBLE = 4;

const LEVEL_STYLE: Record<AppNoticeLevel, { box: string; icon: ReactNode }> = {
  success: {
    box: "border-emerald-200 bg-emerald-50 text-emerald-900",
    icon: <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />,
  },
  warn: {
    box: "border-amber-200 bg-amber-50 text-amber-900",
    icon: <AlertTriangle className="h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />,
  },
  error: {
    box: "border-rose-200 bg-rose-50 text-rose-900",
    icon: <XCircle className="h-4 w-4 shrink-0 text-rose-700" aria-hidden="true" />,
  },
};

export function AppNoticeProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<NoticeItem[]>([]);
  const seqRef = useRef(0);
  const timersRef = useRef(new Map<number, number>());

  const dismiss = useCallback((id: number) => {
    const timer = timersRef.current.get(id);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const notify = useCallback(
    (level: AppNoticeLevel, message: string, options?: AppNoticeOptions) => {
      if (!message) return;
      const id = ++seqRef.current;
      setItems((prev) => [...prev, { id, level, message }].slice(-MAX_VISIBLE));
      const duration = options?.durationMs ?? DEFAULT_DURATION_MS[level];
      if (duration > 0) {
        timersRef.current.set(
          id,
          window.setTimeout(() => dismiss(id), duration)
        );
      }
    },
    [dismiss]
  );

  const api = useMemo<AppNoticeApi>(
    () => ({
      notify,
      success: (message, options) => notify("success", message, options),
      warn: (message, options) => notify("warn", message, options),
      error: (message, options) => notify("error", message, options),
    }),
    [notify]
  );

  // Window event bridge for non-React callers.
  useEffect(() => {
    const handler = (ev: Event) => {
      const detail = (ev as CustomEvent<AppNoticeEventDetail>).detail;
      if (!detail?.message) return;
      notify(detail.level ?? "success", detail.message, { durationMs: detail.durationMs });
    };
    window.addEventListener("app:notice", handler);
    return () => window.removeEventListener("app:notice", handler);
  }, [notify]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      timers.clear();
    };
  }, []);

  return (
    <AppNoticeContext.Provider value={api}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 top-4 z-[100] flex flex-col items-center gap-2 px-4"
      >
        {items.map((item) => {
          const style = LEVEL_STYLE[item.level];
          return (
            <div
              key={item.id}
              role={item.level === "error" ? "alert" : "status"}
              className={`pointer-events-auto flex w-full max-w-md items-start gap-2.5 rounded-lg border px-3.5 py-2.5 text-[13px] leading-[1.5] shadow-lg ${style.box}`}
            >
              {style.icon}
              <span className="flex-1 break-words">{item.message}</span>
              <button
                type="button"
                onClick={() => dismiss(item.id)}
                aria-label="关闭提示"
                className="shrink-0 rounded p-0.5 opacity-60 transition-opacity hover:opacity-100 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </AppNoticeContext.Provider>
  );
}

export default AppNoticeProvider;
