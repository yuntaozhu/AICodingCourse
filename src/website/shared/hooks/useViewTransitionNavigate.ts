import { flushSync } from "react-dom";

type DocumentWithViewTransition = Document & {
  startViewTransition?: (callback: () => void) => { finished: Promise<void> };
};

/**
 * 使用 View Transitions API 包装同文档 SPA 路由切换（不支持时直接执行 DOM 更新）。
 * 过渡完成后将焦点移至主容器，保障键盘与读屏用户的上下文连续性。
 */
export function runWithViewTransition(
  updateState: () => void,
  focusTargetId = "website-shell-root"
): void {
  if (typeof document === "undefined") {
    updateState();
    return;
  }

  const doc = document as DocumentWithViewTransition;
  const focusTarget = () => {
    document.getElementById(focusTargetId)?.focus({ preventScroll: true });
  };

  if (!doc.startViewTransition) {
    updateState();
    window.requestAnimationFrame(focusTarget);
    return;
  }

  const transition = doc.startViewTransition(() => {
    flushSync(updateState);
  });
  void transition.finished.finally(focusTarget);
}
