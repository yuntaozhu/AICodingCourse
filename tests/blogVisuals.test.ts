import test from "node:test";
import assert from "node:assert/strict";
import {
  buildBlogPostMarkdownTwin,
  expandVisualBlocksToReadableMarkdown,
} from "../src/server/services/blogDiscoveryService.ts";
import { BLOG_POSTS } from "../src/data/blogPosts.ts";
import { EXPLORABLE_PRIMITIVE_NAMES } from "../src/website/features/blog/explorable/index.ts";

test("expandVisualBlocksToReadableMarkdown converts d3-chart JSON to Markdown table", () => {
  const src = [
    "前文",
    "```d3-chart",
    JSON.stringify({
      title: "Token 对比",
      unit: "tokens",
      items: [
        { label: "全量", value: 500000 },
        { label: "Code Mode", value: 12000 },
      ],
    }),
    "```",
  ].join("\n");

  const out = expandVisualBlocksToReadableMarkdown(src);
  assert.match(out, /\*\*Token 对比\*\*/);
  assert.match(out, /\| 全量 \| 500,000 \|/);
  assert.match(out, /\| Code Mode \| 12,000 \|/);
});

test("AX markdown twin renders readable table for mcp-tool-descriptions-context-tax-lazy-load", () => {
  const post = BLOG_POSTS.find((p) => p.slug === "mcp-tool-descriptions-context-tax-lazy-load");
  assert.ok(post);
  const md = buildBlogPostMarkdownTwin("https://codingeverything.example", post!);
  assert.match(md, /100 个工具跑 10 轮对话的累计描述 Token 对比/);
  assert.match(md, /500,000/);
  assert.match(md, /12,000/);
});

test("explorable primitives whitelist remains frozen at 4 after visuals addition", () => {
  assert.equal(EXPLORABLE_PRIMITIVE_NAMES.length, 4);
});
