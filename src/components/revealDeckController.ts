/**
 * Light Observer around the Reveal.js lifecycle owned by <Presentation>.
 *
 * - Presentation `attach()`es the Reveal instance after `initialize()` and `detach()`es on teardown.
 * - Anyone can `subscribe()` to `ready | slidechanged | keepalive | destroy` events.
 * - Keepalive: a sandbox slide can `retain(h)` itself so Presentation's virtual mount keeps it
 *   mounted (state preserved) even when the user navigates further than the mount radius.
 *
 *   const release = controller.retain(h);   // later: release();
 *   // or in a component:  useRevealKeepalive(h, isRunning);
 */
import { useEffect } from "react";

export type RevealDeckEvent =
  | { type: "ready"; h: number; v: number }
  | { type: "slidechanged"; h: number; v: number }
  | { type: "keepalive"; retained: number[] }
  | { type: "destroy" };

export type RevealDeckListener = (event: RevealDeckEvent) => void;

/** Minimal surface we need from Reveal (avoids coupling to reveal.js typings). */
export interface RevealDeckLike {
  getIndices: () => { h?: number; v?: number };
  on: (type: string, listener: (...args: unknown[]) => void) => void;
  off: (type: string, listener: (...args: unknown[]) => void) => void;
}

export interface RevealDeckController {
  attach(deck: RevealDeckLike): void;
  detach(): void;
  isReady(): boolean;
  subscribe(listener: RevealDeckListener): () => void;
  /** Pin horizontal slide `h` as mounted. Returns an idempotent release function. */
  retain(h: number): () => void;
  /** True if `h` is inside the mount window or pinned. */
  shouldMount(h: number, center: number, radius: number): boolean;
  /** Monotonic counter bumped whenever the retained set changes (for memo deps). */
  getKeepaliveVersion(): number;
  getRetained(): number[];
}

export function createRevealDeckController(): RevealDeckController {
  const listeners = new Set<RevealDeckListener>();
  const retainCounts = new Map<number, number>();
  let deck: RevealDeckLike | null = null;
  let version = 0;

  const emit = (event: RevealDeckEvent) => {
    listeners.forEach((fn) => {
      try {
        fn(event);
      } catch (err) {
        console.error("[revealDeckController] listener failed", err);
      }
    });
  };

  const readIndices = () => {
    const idx = deck?.getIndices() ?? {};
    return { h: idx.h ?? 0, v: idx.v ?? 0 };
  };

  const onSlideChanged = () => emit({ type: "slidechanged", ...readIndices() });

  const emitKeepalive = () => {
    version += 1;
    emit({ type: "keepalive", retained: Array.from(retainCounts.keys()) });
  };

  const controller: RevealDeckController = {
    attach(next) {
      if (deck) controller.detach();
      deck = next;
      deck.on("slidechanged", onSlideChanged);
      emit({ type: "ready", ...readIndices() });
    },
    detach() {
      if (!deck) return;
      try {
        deck.off("slidechanged", onSlideChanged);
      } catch {
        // deck may already be torn down
      }
      deck = null;
      emit({ type: "destroy" });
    },
    isReady: () => deck !== null,
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    retain(h) {
      retainCounts.set(h, (retainCounts.get(h) ?? 0) + 1);
      if (retainCounts.get(h) === 1) emitKeepalive();
      let released = false;
      return () => {
        if (released) return;
        released = true;
        const n = (retainCounts.get(h) ?? 0) - 1;
        if (n <= 0) {
          retainCounts.delete(h);
          emitKeepalive();
        } else {
          retainCounts.set(h, n);
        }
      };
    },
    shouldMount: (h, center, radius) => Math.abs(h - center) <= radius || retainCounts.has(h),
    getKeepaliveVersion: () => version,
    getRetained: () => Array.from(retainCounts.keys()),
  };

  return controller;
}

/* ------------------------------------------------------------ active instance */

let activeController: RevealDeckController | null = null;

/** Presentation registers its controller here so deeply nested slides can reach it. */
export function setActiveRevealDeckController(controller: RevealDeckController | null): void {
  activeController = controller;
}

export function getActiveRevealDeckController(): RevealDeckController | null {
  return activeController;
}

/**
 * Keep slide `h` mounted while `enabled` (e.g. a sandbox has unsaved/running state).
 * No-op outside of <Presentation>.
 */
export function useRevealKeepalive(h: number, enabled = true): void {
  useEffect(() => {
    if (!enabled || h < 0) return;
    const controller = getActiveRevealDeckController();
    if (!controller) return;
    return controller.retain(h);
  }, [h, enabled]);
}
