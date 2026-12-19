import crypto from "node:crypto";
import { desc, eq } from "drizzle-orm";
import { normalizeEmailAddress } from "./emailOtpService.ts";
import { db, withDbRetry } from "../../db/index.ts";
import { blogComments, blogEvents, blogSubscribers } from "../../db/schema.ts";

export const BLOG_EVENT_TYPES = [
  "view",
  "share_copy",
  "vault_save",
  "project_start",
  "subscribe",
  "unsubscribe",
  "module_click",
  "ax_fetch",
  "pack_mount",
] as const;

export type BlogEventType = (typeof BLOG_EVENT_TYPES)[number];

export type BlogSubscriberFrequency = "weekly" | "monthly" | "breaking";

function newUnsubscribeToken(): string {
  return crypto.randomBytes(24).toString("hex");
}

export async function upsertBlogSubscriber(input: {
  email: string;
  frequency?: BlogSubscriberFrequency;
  sourceSlug?: string;
}): Promise<{ email: string; frequency: BlogSubscriberFrequency; status: "active" }> {
  const email = normalizeEmailAddress(input.email);
  const frequency: BlogSubscriberFrequency =
    input.frequency === "monthly" || input.frequency === "breaking" ? input.frequency : "weekly";
  const sourceSlug = (input.sourceSlug || "").trim().slice(0, 160);
  const now = new Date();

  const [row] = await withDbRetry(() =>
    db
      .insert(blogSubscribers)
      .values({
        email,
        frequency,
        sourceSlug,
        status: "active",
        unsubscribeToken: newUnsubscribeToken(),
        createdAt: now,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: blogSubscribers.email,
        set: {
          frequency,
          sourceSlug,
          status: "active",
          updatedAt: now,
        },
      })
      .returning()
  );

  return {
    email: row.email,
    frequency: (row.frequency as BlogSubscriberFrequency) || frequency,
    status: "active",
  };
}

export async function unsubscribeBlogByToken(
  token: string
): Promise<{ ok: boolean; already?: boolean; sourceSlug?: string }> {
  const trimmed = token.trim();
  if (!trimmed) return { ok: false };

  const rows = await withDbRetry(() =>
    db
      .select()
      .from(blogSubscribers)
      .where(eq(blogSubscribers.unsubscribeToken, trimmed))
      .limit(1)
  );
  const row = rows[0];
  if (!row) return { ok: false };
  if (row.status === "unsubscribed") {
    return { ok: true, already: true, sourceSlug: row.sourceSlug || "" };
  }

  await withDbRetry(() =>
    db
      .update(blogSubscribers)
      .set({ status: "unsubscribed", updatedAt: new Date() })
      .where(eq(blogSubscribers.id, row.id))
  );
  return { ok: true, sourceSlug: row.sourceSlug || "" };
}

export async function exportBlogSubscribersCsv(): Promise<string> {
  const rows = await withDbRetry(() =>
    db.select().from(blogSubscribers).orderBy(desc(blogSubscribers.createdAt))
  );
  const header = "email,frequency,source_slug,status,created_at,updated_at\n";
  const escape = (v: string) => `"${v.replace(/"/g, '""')}"`;
  const lines = rows.map(
    (r) =>
      [
        escape(r.email),
        escape(r.frequency),
        escape(r.sourceSlug || ""),
        escape(r.status),
        escape(r.createdAt.toISOString()),
        escape(r.updatedAt.toISOString()),
      ].join(",")
  );
  return header + lines.join("\n") + (lines.length ? "\n" : "");
}

export async function recordBlogEvent(input: {
  slug: string;
  eventType: BlogEventType;
  utmSource?: string;
}): Promise<void> {
  const slug = input.slug.trim().slice(0, 160);
  if (!slug) return;

  await withDbRetry(() =>
    db.insert(blogEvents).values({
      slug,
      eventType: input.eventType,
      utmSource: (input.utmSource || "").trim().slice(0, 120),
      createdAt: new Date(),
    })
  );
}

export interface BlogEventSlugAggregate {
  slug: string;
  counts: Record<BlogEventType, number>;
  /** share_copy breakdown by utm_source (share | quote | citation | …) */
  shareByUtm: Record<string, number>;
  total: number;
}

export async function listBlogEventAggregates(options?: {
  slug?: string;
  sinceDays?: number;
}): Promise<BlogEventSlugAggregate[]> {
  const sinceDays = options?.sinceDays && options.sinceDays > 0 ? options.sinceDays : 90;
  const since = new Date(Date.now() - sinceDays * 24 * 60 * 60 * 1000);
  const slugFilter = options?.slug?.trim().slice(0, 160);

  const rows = await withDbRetry(() =>
    slugFilter
      ? db
          .select()
          .from(blogEvents)
          .where(eq(blogEvents.slug, slugFilter))
          .orderBy(desc(blogEvents.createdAt))
          .limit(100_000)
      : db.select().from(blogEvents).orderBy(desc(blogEvents.createdAt)).limit(100_000)
  );

  const filtered = rows.filter((r) => r.createdAt >= since);
  const bySlug = new Map<string, BlogEventSlugAggregate>();

  for (const row of filtered) {
    const et = row.eventType as BlogEventType;
    if (!BLOG_EVENT_TYPES.includes(et)) continue;
    let agg = bySlug.get(row.slug);
    if (!agg) {
      const counts = Object.fromEntries(BLOG_EVENT_TYPES.map((t) => [t, 0])) as Record<
        BlogEventType,
        number
      >;
      agg = { slug: row.slug, counts, shareByUtm: {}, total: 0 };
      bySlug.set(row.slug, agg);
    }
    agg.counts[et] += 1;
    agg.total += 1;
    if (et === "share_copy") {
      const utm = (row.utmSource || "").trim() || "unknown";
      agg.shareByUtm[utm] = (agg.shareByUtm[utm] || 0) + 1;
    }
  }

  return Array.from(bySlug.values()).sort((a, b) => b.total - a.total);
}

/** Queue a federated reply into blog_comments with pending_federation (staff must approve). */
export async function enqueueFederatedBlogComment(input: {
  postSlug: string;
  authorName: string;
  content: string;
  activityId?: string;
}) {
  const note = input.activityId
    ? `〔联邦来源 ${input.activityId}〕\n${input.content}`
    : input.content;
  const [created] = await withDbRetry(() =>
    db
      .insert(blogComments)
      .values({
        postSlug: input.postSlug.slice(0, 120),
        userId: null,
        authorName: input.authorName.slice(0, 60) || "fediverse",
        authorEmail: "",
        parentId: null,
        content: note.slice(0, 4000),
        isAuthorReply: false,
        status: "pending_federation",
      })
      .returning()
  );
  return created;
}