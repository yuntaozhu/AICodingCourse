import { postBlogEventApi } from "@/lib/apiClient";
import type { BlogEventType } from "@/lib/apiClient";

/** Fire-and-forget blog attribution event (no third-party trackers). */
export function trackBlogEvent(input: {
  slug: string;
  eventType: BlogEventType;
  utmSource?: string;
}): void {
  if (!input.slug.trim()) return;
  void postBlogEventApi(input).catch(() => null);
}