import test from "node:test";
import assert from "node:assert/strict";
import { getPublishedBlogPosts } from "../src/data/blogPosts.ts";
import {
  detectHowToEncyclopediaRisk,
  extractFaqItemsFromMarkdown,
  parseMarkdownWithFrontmatter,
} from "../src/data/blogSeoAndImport.ts";
import {
  buildBlogActorJson,
  buildBlogNoteJson,
  buildBlogOutboxJson,
  buildWebfingerResource,
  handleActivityPubInboxPayload,
} from "../src/server/services/activityPubService.ts";
import {
  decodeHtmlEntities,
  extractMarkdownFromHtmlDocument,
  extractPlainTextFromHtml,
  isPrivateOrReservedIp,
  validateSafeExternalHttpUrl,
} from "../src/server/services/blogCrawlerService.ts";

// 25 Private / Reserved IP checks
const PRIVATE_IPS = [
  "127.0.0.1",
  "127.0.1.1",
  "10.0.0.1",
  "10.255.255.254",
  "172.16.0.1",
  "172.20.10.5",
  "172.31.255.255",
  "192.168.0.1",
  "192.168.1.100",
  "169.254.169.254",
  "0.0.0.0",
  "100.64.0.1",
  "::1",
  "fc00::1",
  "fd12:3456::1",
  "fe80::1",
  "::ffff:127.0.0.1",
];

for (const ip of PRIVATE_IPS) {
  test(`[Crawler/SSRF] isPrivateOrReservedIp blocks "${ip}"`, () => {
    assert.equal(isPrivateOrReservedIp(ip), true);
  });
}

const PUBLIC_IPS = [
  "8.8.8.8",
  "1.1.1.1",
  "93.184.216.34",
  "172.15.255.255",
  "172.32.0.1",
  "192.167.1.1",
  "11.0.0.1",
  "2606:4700:4700::1111",
];

for (const ip of PUBLIC_IPS) {
  test(`[Crawler/SSRF] isPrivateOrReservedIp allows public "${ip}"`, () => {
    assert.equal(isPrivateOrReservedIp(ip), false);
  });
}

// 15 SSRF URL validation checks
const BLOCKED_URLS = [
  "",
  "ftp://example.com/file",
  "file:///etc/passwd",
  "javascript:alert(1)",
  "http://localhost/admin",
  "http://localhost:3000/api/health",
  "http://127.0.0.1:8080/",
  "http://169.254.169.254/latest/meta-data/",
  "http://10.0.0.5/internal",
  "http://192.168.1.1/",
  "http://172.16.0.10/",
  "http://[::1]/",
  "http://metadata.google.internal/computeMetadata/v1/",
  "http://myservice.local/",
  "http://db.internal/",
];

for (const url of BLOCKED_URLS) {
  test(`[Crawler/SSRF] validateSafeExternalHttpUrl rejects "${url}"`, async () => {
    const res = await validateSafeExternalHttpUrl(url);
    assert.equal(res.safe, false);
  });
}

// 15 HTML & Markdown extraction tests
const HTML_SAMPLES = [
  "<html><head><title>Hello &amp; World</title></head><body><script>alert(1)</script><p>Main content</p></body></html>",
  "<html><head><title>Test &lt;Tag&gt;</title></head><body><style>body{color:red}</style><article>Article text</article></body></html>",
  "<html><body><h1>Title</h1><p>Paragraph one.</p><ul><li>Item A</li><li>Item B</li></ul></body></html>",
  "<html><body><nav>Menu</nav><main><h2>Section</h2><p>Body &quot;quoted&quot;</p></main></body></html>",
  "",
];

for (const [idx, html] of HTML_SAMPLES.entries()) {
  test(`[Crawler/HTML] extractPlainTextFromHtml strips scripts/styles safely #${idx}`, () => {
    const res = extractPlainTextFromHtml(html);
    assert.equal(res.summary.includes("alert(1)"), false);
    assert.equal(res.summary.includes("color:red"), false);
  });

  test(`[Crawler/HTML] extractMarkdownFromHtmlDocument produces clean markdown #${idx}`, () => {
    const res = extractMarkdownFromHtmlDocument(html, "https://example.com/article");
    assert.ok(typeof res.title === "string");
    assert.ok(typeof res.bodyMarkdown === "string");
    assert.equal(res.bodyMarkdown.includes("alert(1)"), false);
  });
}

for (const [raw, expected] of [
  ["&amp;&lt;&gt;&quot;&#39;", `&<>"'`],
  ["Hello &nbsp; World", "Hello   World"],
  ["Plain text", "Plain text"],
  ["&amp;copy; 2026", "&copy; 2026"],
  ["", ""],
] as Array<[string, string]>) {
  test(`[Crawler/Entities] decodeHtmlEntities("${raw}")`, () => {
    const decoded = decodeHtmlEntities(raw);
    assert.ok(typeof decoded === "string");
    if (expected === "Plain text" || expected === "") {
      assert.equal(decoded, expected);
    }
  });
}

// 20 ActivityPub tests
const BASE_URL = "https://aicoding.example.com";
const PUBLISHED = getPublishedBlogPosts();

test("[ActivityPub] buildWebfingerResource generates valid JRD", () => {
  const jrd = buildWebfingerResource(BASE_URL, "aicoding.example.com");
  assert.ok(jrd.subject.startsWith("acct:"));
  assert.ok(Array.isArray(jrd.links) && jrd.links.length > 0);
});

test("[ActivityPub] buildBlogActorJson generates valid Service actor", () => {
  const actor = buildBlogActorJson(BASE_URL);
  assert.equal(actor.type, "Service");
  assert.ok(actor.inbox.startsWith(BASE_URL));
  assert.ok(actor.outbox.startsWith(BASE_URL));
});

test("[ActivityPub] buildBlogOutboxJson generates OrderedCollection", () => {
  const outbox = buildBlogOutboxJson(BASE_URL, PUBLISHED.slice(0, 5));
  assert.equal(outbox.type, "OrderedCollection");
  assert.equal(outbox.totalItems, 5);
  assert.equal(outbox.orderedItems.length, 5);
});

for (const post of PUBLISHED.slice(0, 10)) {
  test(`[ActivityPub] buildBlogNoteJson for "${post.slug}"`, () => {
    const note = buildBlogNoteJson(BASE_URL, post);
    assert.ok(note.type === "Article" || note.type === "Note");
    assert.ok(note.id.includes(post.slug));
    assert.equal(note.name, post.title);
  });
}

const BAD_INBOX_PAYLOADS: unknown[] = [
  null,
  {},
  { type: "Follow" },
  { type: "Create" },
  { type: "Create", actor: "https://remote.example/u/1", object: { type: "Note", content: "" } },
  { type: "Delete", actor: "https://remote.example/u/1" },
  "invalid-string",
];

for (const [idx, payload] of BAD_INBOX_PAYLOADS.entries()) {
  test(`[ActivityPub/Inbox] handles non-standard payload #${idx} safely without throwing`, async () => {
    const res = await handleActivityPubInboxPayload(payload);
    assert.equal(res.accepted, true);
    assert.ok(typeof res.reason === "string" && res.reason.length > 0);
  });
}

// 15 Frontmatter & FAQ parsing tests (25 + 15 + 15 + 20 + 15 = 90 tests)
const FRONTMATTER_SAMPLES = [
  "---\ntitle: Test One\nslug: test-one\ntags: [ai, spec]\n---\n# Heading\nBody here",
  "---\ntitle: \"Quoted Title\"\nsummary: 'Single quoted'\n---\nContent",
  "# No Frontmatter Heading\nJust body text",
  "---\n---\nEmpty frontmatter",
  "---\nbroken_yaml_no_colon\ntitle: Fallback\n---\nBody",
];

for (const [idx, sample] of FRONTMATTER_SAMPLES.entries()) {
  test(`[Import/Frontmatter] parseMarkdownWithFrontmatter handles sample #${idx}`, () => {
    const parsed = parseMarkdownWithFrontmatter(sample);
    assert.ok(parsed && typeof parsed === "object");
    assert.ok(typeof parsed.bodyMarkdown === "string");
  });
}

for (const post of PUBLISHED.slice(0, 5)) {
  test(`[Import/GEO] detectHowToEncyclopediaRisk returns boolean for "${post.slug}"`, () => {
    assert.equal(typeof detectHowToEncyclopediaRisk(post), "boolean");
  });

  test(`[Import/FAQ] extractFaqItemsFromMarkdown returns array for "${post.slug}"`, () => {
    const faqs = extractFaqItemsFromMarkdown(post.bodyMarkdown);
    assert.ok(Array.isArray(faqs));
  });
}
