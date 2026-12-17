/**
 * Tiny in-flight-dedup + TTL cache shared by repositories.
 * Keys are scoped to the current identity so cached authorized payloads never leak across users.
 */
import { getMemoryIdToken } from "@/lib/authTokenStore";
import { peekFirebaseAuth } from "@/lib/firebase";

export function currentCacheScope(): string {
  const uid = peekFirebaseAuth()?.currentUser?.uid;
  if (uid) return `u:${uid}`;
  const token = getMemoryIdToken();
  return token ? `t:${token.slice(-16)}` : "anon";
}

interface Entry<T> {
  expiresAt: number;
  promise: Promise<T>;
}

export interface MemoCache {
  /** Run `loader` unless a fresh (or in-flight) value exists for `key` in the current scope. */
  get<T>(key: string, loader: () => Promise<T>, ttlMs?: number): Promise<T>;
  /** Drop keys starting with `prefix` (all scopes). Omit prefix to clear everything. */
  invalidate(prefix?: string): void;
}

export function createMemoCache(defaultTtlMs = 30_000): MemoCache {
  const entries = new Map<string, Entry<unknown>>();
  return {
    get<T>(key: string, loader: () => Promise<T>, ttlMs = defaultTtlMs): Promise<T> {
      const fullKey = `${currentCacheScope()}|${key}`;
      const hit = entries.get(fullKey) as Entry<T> | undefined;
      if (hit && hit.expiresAt > Date.now()) return hit.promise;
      const promise = loader().catch((err) => {
        // Never cache failures.
        if (entries.get(fullKey)?.promise === promise) entries.delete(fullKey);
        throw err;
      });
      entries.set(fullKey, { expiresAt: Date.now() + ttlMs, promise });
      return promise;
    },
    invalidate(prefix) {
      if (!prefix) {
        entries.clear();
        return;
      }
      for (const k of Array.from(entries.keys())) {
        if (k.slice(k.indexOf("|") + 1).startsWith(prefix)) entries.delete(k);
      }
    },
  };
}
