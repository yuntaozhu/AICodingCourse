import { useEffect, useRef } from "react";

const ANCHOR_GIVE_UP_MS = 6000;

/**
 * Scrolls to `pendingAnchorId` as soon as the element exists in the DOM.
 *
 * Replaces blind `setTimeout(80/90ms)` scrolls: lazy routes may mount later than any fixed delay,
 * so we check immediately and otherwise watch the DOM until the target appears.
 * `consume` is always called exactly once per anchor (on success or on give-up) so the
 * pending state never leaks into the next navigation.
 */
export function usePendingAnchorScroll(
  pendingAnchorId: string | null,
  consume: (anchorId?: string) => void,
  /** Re-run when the active page changes (target page just mounted). */
  pageKey?: string
) {
  const consumeRef = useRef(consume);
  useEffect(() => {
    consumeRef.current = consume;
  });

  useEffect(() => {
    if (!pendingAnchorId || typeof document === "undefined") return;

    const tryScroll = () => {
      const el = document.getElementById(pendingAnchorId);
      if (!el) return false;
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      consumeRef.current(pendingAnchorId);
      return true;
    };

    if (tryScroll()) return;

    const root = document.getElementById("website-shell-root") ?? document.body;
    const observer = new MutationObserver(() => {
      if (tryScroll()) observer.disconnect();
    });
    observer.observe(root, { childList: true, subtree: true });
    const giveUp = window.setTimeout(() => {
      observer.disconnect();
      consumeRef.current(pendingAnchorId);
    }, ANCHOR_GIVE_UP_MS);

    return () => {
      observer.disconnect();
      window.clearTimeout(giveUp);
    };
  }, [pendingAnchorId, pageKey]);
}
