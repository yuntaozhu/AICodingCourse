import { useEffect, useRef, type ReactNode } from "react";

export interface NativeDialogProps {
  open: boolean;
  onClose: () => void;
  closedBy?: "any" | "closerequest" | "none";
  labelledBy?: string;
  ariaLabel?: string;
  className?: string;
  children: ReactNode;
}

/**
 * 原生 <dialog> 模态框封装：由浏览器接管顶层图层、Esc 关闭、焦点锁定与归位。
 * 为不支持 `closedby="any"` 的浏览器保留 pointerdown/pointerup 区域回退。
 */
export default function NativeDialog({
  open,
  onClose,
  closedBy = "any",
  labelledBy,
  ariaLabel,
  className = "",
  children,
}: NativeDialogProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      if (open) {
        onClose();
      }
    };

    const handleCancel = (ev: Event) => {
      if (closedBy === "none") {
        ev.preventDefault();
      }
    };

    dialog.addEventListener("close", handleClose);
    dialog.addEventListener("cancel", handleCancel);
    return () => {
      dialog.removeEventListener("close", handleClose);
      dialog.removeEventListener("cancel", handleCancel);
    };
  }, [open, onClose, closedBy]);

  // Fallback for browsers without HTMLDialogElement.prototype.closedBy (e.g. Safari)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !open || closedBy !== "any") return;
    if ("closedBy" in HTMLDialogElement.prototype) return;

    const isOutside = (e: PointerEvent) => {
      const rect = dialog.getBoundingClientRect();
      return (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      );
    };

    let pressedOutside = false;
    const handlePointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const handlePointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener("pointerdown", handlePointerDown);
    dialog.addEventListener("pointerup", handlePointerUp);
    return () => {
      dialog.removeEventListener("pointerdown", handlePointerDown);
      dialog.removeEventListener("pointerup", handlePointerUp);
    };
  }, [open, closedBy]);

  if (!open) return null;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={labelledBy}
      aria-label={labelledBy ? undefined : ariaLabel}
      {...({ closedby: closedBy } as Record<string, string>)}
      className={`m-auto max-h-[90vh] w-[calc(100%-2rem)] rounded-2xl border border-slate-200 bg-white p-0 text-slate-900 shadow-2xl ${className}`}
    >
      {children}
    </dialog>
  );
}
