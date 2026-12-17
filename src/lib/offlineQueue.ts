/**
 * Minimal durable offline / resume queue backed by localStorage.
 * Used for login-resume flows (vault clips, project drafts) so a failed
 * network write does not drop the user's draft.
 */

export interface OfflineQueueItem<T = unknown> {
  id: string;
  kind: string;
  payload: T;
  createdAt: string;
  attempts: number;
}

const QUEUE_KEY = "aicoding_offline_queue_v1";

function readQueue(): OfflineQueueItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(QUEUE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as OfflineQueueItem[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeQueue(items: OfflineQueueItem[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(QUEUE_KEY, JSON.stringify(items));
  } catch {
    // ignore quota
  }
}

export function enqueueOfflineItem<T>(kind: string, payload: T, id?: string): OfflineQueueItem<T> {
  const item: OfflineQueueItem<T> = {
    id: id || `${kind}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    kind,
    payload,
    createdAt: new Date().toISOString(),
    attempts: 0,
  };
  const next = [...readQueue().filter((x) => x.id !== item.id), item];
  writeQueue(next);
  return item;
}

export function peekOfflineItems(kind?: string): OfflineQueueItem[] {
  const all = readQueue();
  return kind ? all.filter((x) => x.kind === kind) : all;
}

export function bumpOfflineAttempt(id: string): void {
  writeQueue(
    readQueue().map((x) => (x.id === id ? { ...x, attempts: x.attempts + 1 } : x))
  );
}

export function dequeueOfflineItem(id: string): void {
  writeQueue(readQueue().filter((x) => x.id !== id));
}

/**
 * Run a write; only remove the pending source after success.
 * On failure, keep/enqueue the payload for a later retry.
 */
export async function runAfterWriteSuccess<T>(options: {
  kind: string;
  payload: T;
  id?: string;
  write: (payload: T) => Promise<unknown>;
  onSuccess?: () => void;
  onFailure?: (err: unknown) => void;
}): Promise<boolean> {
  const item = enqueueOfflineItem(options.kind, options.payload, options.id);
  try {
    await options.write(options.payload);
    dequeueOfflineItem(item.id);
    options.onSuccess?.();
    return true;
  } catch (err) {
    bumpOfflineAttempt(item.id);
    options.onFailure?.(err);
    return false;
  }
}

export type OfflineQueueHandler = {
  kind: string;
  /** Max attempts before the item is dropped from the queue. Default 5. */
  maxAttempts?: number;
  write: (payload: unknown, item: OfflineQueueItem) => Promise<unknown>;
  onSuccess?: (item: OfflineQueueItem) => void;
  onFailure?: (item: OfflineQueueItem, err: unknown) => void;
  onDropped?: (item: OfflineQueueItem) => void;
};

/**
 * Drain queued offline items for the given handlers (e.g. after login).
 * Processes sequentially to avoid stampeding the API.
 */
export async function drainOfflineQueue(
  handlers: OfflineQueueHandler[]
): Promise<{ processed: number; succeeded: number; failed: number; dropped: number }> {
  const byKind = new Map(handlers.map((h) => [h.kind, h]));
  const items = peekOfflineItems().filter((item) => byKind.has(item.kind));
  let processed = 0;
  let succeeded = 0;
  let failed = 0;
  let dropped = 0;

  for (const item of items) {
    const handler = byKind.get(item.kind);
    if (!handler) continue;
    processed += 1;
    const maxAttempts = handler.maxAttempts ?? 5;
    if (item.attempts >= maxAttempts) {
      dequeueOfflineItem(item.id);
      dropped += 1;
      handler.onDropped?.(item);
      continue;
    }
    try {
      await handler.write(item.payload, item);
      dequeueOfflineItem(item.id);
      succeeded += 1;
      handler.onSuccess?.(item);
    } catch (err) {
      bumpOfflineAttempt(item.id);
      failed += 1;
      handler.onFailure?.(item, err);
    }
  }

  return { processed, succeeded, failed, dropped };
}
