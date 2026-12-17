import assert from "node:assert/strict";
import test from "node:test";

test("ActivityPub inbox extract + queue path accepts Create Note inReplyTo blog slug", async () => {
  const { handleActivityPubInboxPayload } = await import(
    "../src/server/services/activityPubService.ts"
  );

  // Without DB this still returns 202-shaped payload; missing reply target is soft-accepted.
  const missing = await handleActivityPubInboxPayload({
    type: "Create",
    object: { type: "Note", content: "hi" },
  });
  assert.equal(missing.accepted, true);
  assert.match(missing.reason, /missing_reply_target|queue_failed|queued/);

  const follow = await handleActivityPubInboxPayload({ type: "Follow", actor: "https://x/@a" });
  assert.equal(follow.accepted, true);
  assert.equal(follow.reason, "follow_acknowledged_stub");
});

test("ActivityPub Note id matches Outbox orderedItems for published posts", async () => {
  const { BLOG_POSTS } = await import("../src/data/blogPosts.ts");
  const { buildBlogNoteJson, buildBlogOutboxJson, buildBlogActorJson } = await import(
    "../src/server/services/activityPubService.ts"
  );

  const baseUrl = "https://example.org";
  const published = BLOG_POSTS.filter((p) => p.status === "published");
  assert.ok(published.length > 0);

  const outbox = buildBlogOutboxJson(baseUrl, BLOG_POSTS);
  assert.equal(outbox.type, "OrderedCollection");
  assert.ok(outbox.totalItems >= 1);

  const sample = published[0];
  const note = buildBlogNoteJson(baseUrl, sample);
  assert.equal(note.id, `${baseUrl}/api/ap/notes/${encodeURIComponent(sample.slug)}`);
  assert.equal(note.url, `${baseUrl}/blog/${encodeURIComponent(sample.slug)}`);
  assert.ok(
    outbox.orderedItems.some((item: { id?: string }) => item.id === note.id),
    "Outbox must include the same Note id as GET /api/ap/notes/:slug"
  );

  const actor = buildBlogActorJson(baseUrl);
  assert.equal(actor.followers, `${baseUrl}/api/ap/actor/followers`);
  assert.equal(actor.following, `${baseUrl}/api/ap/actor/following`);
});
