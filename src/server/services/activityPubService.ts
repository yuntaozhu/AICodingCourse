import { AUTHOR_PROFILE_CONFIG } from "../../data/blogPosts.ts";
import type { BlogPostRecord } from "../../data/blogPosts.ts";
import { autoEnrichPostSeoAndGeo } from "../../data/blogSeoAndImport.ts";
import { enqueueFederatedBlogComment } from "./blogEngagementService.ts";

const AP_CONTEXT = [
  "https://www.w3.org/ns/activitystreams",
  "https://w3id.org/security/v1#main-key",
];

export function buildWebfingerResource(baseUrl: string, host: string) {
  const cleanBase = baseUrl.replace(/\/+$/, "");
  const actorId = `${cleanBase}/api/ap/actor`;
  return {
    subject: `acct:blog@${host}`,
    links: [
      {
        rel: "self",
        type: "application/activity+json",
        href: actorId,
      },
    ],
  };
}

export function buildBlogActorJson(baseUrl: string) {
  const cleanBase = baseUrl.replace(/\/+$/, "");
  const actorId = `${cleanBase}/api/ap/actor`;
  const inbox = `${cleanBase}/api/ap/inbox`;
  const outbox = `${cleanBase}/api/ap/outbox`;

  return {
    "@context": AP_CONTEXT,
    id: actorId,
    type: "Service",
    name: `${AUTHOR_PROFILE_CONFIG.displayName} · 公开专栏`,
    summary: AUTHOR_PROFILE_CONFIG.tagline,
    preferredUsername: "blog",
    inbox,
    outbox,
    followers: `${actorId}/followers`,
    following: `${actorId}/following`,
    publicKey: {
      id: `${actorId}#main-key`,
      owner: actorId,
      // Placeholder — full signed delivery requires keypair management.
      publicKeyPem:
        "-----BEGIN PUBLIC KEY-----\nMIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAplaceholder\n-----END PUBLIC KEY-----",
    },
    url: `${cleanBase}/blog`,
  };
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function buildBlogNoteJson(baseUrl: string, post: BlogPostRecord) {
  const cleanBase = baseUrl.replace(/\/+$/, "");
  const enriched = autoEnrichPostSeoAndGeo(post);
  const articleUrl = `${cleanBase}/blog/${encodeURIComponent(enriched.slug)}`;
  const noteId = `${cleanBase}/api/ap/notes/${encodeURIComponent(enriched.slug)}`;
  const summaryText = enriched.geoDirectAnswer || enriched.summary;
  return {
    "@context": AP_CONTEXT,
    id: noteId,
    type: enriched.contentType === "article" ? "Article" : "Note",
    attributedTo: `${cleanBase}/api/ap/actor`,
    published: enriched.publishedAt,
    updated: enriched.updatedAt,
    name: enriched.title,
    summary: summaryText,
    content: [
      `<p>${escapeHtml(summaryText)}</p>`,
      `<p><a href="${escapeHtml(articleUrl)}">阅读全文</a> · <a href="${escapeHtml(articleUrl)}.md">Markdown</a></p>`,
    ].join(""),
    url: articleUrl,
    tag: (enriched.tags || []).slice(0, 8).map((name) => ({ type: "Hashtag", name })),
    to: ["https://www.w3.org/ns/activitystreams#Public"],
  };
}

export function buildBlogOutboxJson(baseUrl: string, posts: BlogPostRecord[]) {
  const cleanBase = baseUrl.replace(/\/+$/, "");
  const outboxId = `${cleanBase}/api/ap/outbox`;
  const published = posts
    .filter((p) => p.status === "published")
    .map((p) => autoEnrichPostSeoAndGeo(p))
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .slice(0, 40);

  const orderedItems = published.map((post) => buildBlogNoteJson(cleanBase, post));

  return {
    "@context": AP_CONTEXT,
    id: outboxId,
    type: "OrderedCollection",
    totalItems: orderedItems.length,
    orderedItems,
  };
}

type ApObject = {
  type?: string;
  id?: string;
  actor?: string;
  attributedTo?: string;
  content?: string;
  name?: string;
  summary?: string;
  inReplyTo?: string;
  object?: ApObject | string;
};

function extractNotePayload(body: ApObject): {
  content: string;
  authorName: string;
  postSlug: string;
  activityId: string;
} | null {
  const note =
    body.type === "Note" || body.type === "Article"
      ? body
      : body.type === "Create" && body.object && typeof body.object === "object"
        ? body.object
        : null;
  if (!note) return null;
  const content = String(note.content || note.summary || note.name || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (content.length < 2) return null;

  const replyTarget = String(note.inReplyTo || "");
  const slugMatch =
    replyTarget.match(/\/blog\/([^/?#]+)/i) ||
    replyTarget.match(/\/api\/ap\/notes\/([^/?#]+)/i);
  const postSlug = slugMatch ? decodeURIComponent(slugMatch[1]) : "";
  if (!postSlug) return null;

  const actor = String(note.attributedTo || body.actor || "federated-actor");
  const authorName = actor.includes("/")
    ? actor.split("/").filter(Boolean).slice(-1)[0] || "fediverse"
    : actor.slice(0, 60);

  return {
    content: content.slice(0, 2000),
    authorName: authorName.slice(0, 60),
    postSlug: postSlug.slice(0, 120),
    activityId: String(note.id || body.id || "").slice(0, 400),
  };
}

/**
 * Federation inbox: Follow is ACK'd; Create/Note replies are queued as
 * `pending_federation` comments for instructor moderation (no auto-publish).
 * Full HTTP Signature verification is intentionally deferred.
 */
export async function handleActivityPubInboxPayload(
  body: unknown
): Promise<{ accepted: boolean; reason: string; commentId?: number }> {
  if (!body || typeof body !== "object") {
    return { accepted: true, reason: "empty_or_unparsed" };
  }
  const typed = body as ApObject;
  if (typed.type === "Follow") {
    return { accepted: true, reason: "follow_acknowledged_stub" };
  }
  if (typed.type === "Create" || typed.type === "Note" || typed.type === "Article") {
    const payload = extractNotePayload(typed);
    if (!payload) {
      return {
        accepted: true,
        reason: "federated_object_missing_reply_target_or_content",
      };
    }
    try {
      const created = await enqueueFederatedBlogComment(payload);
      return {
        accepted: true,
        reason: "queued_pending_federation_moderation",
        commentId: created.id,
      };
    } catch {
      return { accepted: true, reason: "queue_failed_kept_202" };
    }
  }
  return { accepted: true, reason: "ignored_activity_type" };
}
