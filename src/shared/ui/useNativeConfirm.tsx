import { useCallback, useId, useRef, useState } from "react";
import NativeDialog from "@/shared/ui/NativeDialog";

type ConfirmRequest = {
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  resolve: (ok: boolean) => void;
};

export type NativeConfirmOptions = {
  title?: string;
  confirmLabel?: string;
  cancelLabel?: string;
};

/**
 * Promise-based confirm built on NativeDialog — drop-in replacement for window.confirm.
 */
export function useNativeConfirm() {
  const titleId = useId();
  const [request, setRequest] = useState<ConfirmRequest | null>(null);
  const requestRef = useRef<ConfirmRequest | null>(null);

  const settle = useCallback((ok: boolean) => {
    const current = requestRef.current;
    if (!current) return;
    requestRef.current = null;
    setRequest(null);
    current.resolve(ok);
  }, []);

  const confirm = useCallback(
    (message: string, options?: NativeConfirmOptions): Promise<boolean> => {
      // If a confirm is already open, reject the previous waiter as cancelled.
      if (requestRef.current) {
        requestRef.current.resolve(false);
      }
      return new Promise<boolean>((resolve) => {
        const next: ConfirmRequest = {
          title: options?.title ?? "请确认",
          message,
          confirmLabel: options?.confirmLabel ?? "确认",
          cancelLabel: options?.cancelLabel ?? "取消",
          resolve,
        };
        requestRef.current = next;
        setRequest(next);
      });
    },
    []
  );

  const dialog = (
    <NativeDialog
      open={Boolean(request)}
      onClose={() => settle(false)}
      closedBy="any"
      labelledBy={titleId}
      className="max-w-md"
    >
      {request ? (
        <div className="p-5 sm:p-6">
          <h2 id={titleId} className="text-base font-semibold text-slate-900">
            {request.title}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 whitespace-pre-wrap">
            {request.message}
          </p>
          <div className="mt-5 flex flex-wrap justify-end gap-2">
            <button
              type="button"
              onClick={() => settle(false)}
              className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              {request.cancelLabel}
            </button>
            <button
              type="button"
              onClick={() => settle(true)}
              className="rounded-lg bg-slate-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-slate-800"
            >
              {request.confirmLabel}
            </button>
          </div>
        </div>
      ) : null}
    </NativeDialog>
  );

  return { confirm, dialog };
}
