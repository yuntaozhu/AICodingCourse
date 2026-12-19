import test from "node:test";
import assert from "node:assert/strict";
import type { Request, Response } from "express";
import { classifyCrawlerTier, enforceAxEndpointPolicy } from "../src/server/middleware/axAccessPolicy.ts";
import { buildRobotsTxt } from "../src/server/services/blogDiscoveryService.ts";

function createMockRes() {
  const headers: Record<string, string> = {};
  let statusCode = 200;
  let body: unknown = null;
  const res = {
    setHeader(k: string, v: string) {
      headers[k.toLowerCase()] = v;
    },
    status(code: number) {
      statusCode = code;
      return this;
    },
    json(payload: unknown) {
      body = payload;
      return this;
    },
  } as unknown as Response;
  return { res, getStatus: () => statusCode, getHeaders: () => headers, getBody: () => body };
}

test("classifyCrawlerTier separates citation agents from bulk scrapers", () => {
  assert.equal(classifyCrawlerTier("OAI-SearchBot/1.0"), "citation_agent");
  assert.equal(classifyCrawlerTier("Bytespider"), "bulk_scraper");
  assert.equal(classifyCrawlerTier("Mozilla/5.0"), "human_or_client");
});

test("buildRobotsTxt applies tiered rules for citation bots and bulk scrapers", () => {
  const robots = buildRobotsTxt("https://codingeverything.example");
  assert.match(robots, /User-agent: OAI-SearchBot[\s\S]*Allow: \//);
  assert.match(robots, /User-agent: Bytespider[\s\S]*Disallow: \/llms-full\.txt/);
});

test("enforceAxEndpointPolicy reserves HTTP 402 x402 and 429 bulk throttling via env flags", () => {
  const prevX402 = process.env.AX_X402_ENFORCE;
  const prevBulk = process.env.AX_BULK_BOT_BLOCK;
  try {
    process.env.AX_X402_ENFORCE = "1";
    delete process.env.AX_BULK_BOT_BLOCK;
    const mock402 = createMockRes();
    const ok402 = enforceAxEndpointPolicy(
      { headers: { "user-agent": "OAI-SearchBot/1.0" } } as unknown as Request,
      mock402.res,
      "nlweb_ask"
    );
    assert.equal(ok402, false);
    assert.equal(mock402.getStatus(), 402);
    assert.equal(mock402.getHeaders()["x-payment-required"], "x402");

    process.env.AX_BULK_BOT_BLOCK = "1";
    const mock429 = createMockRes();
    const ok429 = enforceAxEndpointPolicy(
      { headers: { "user-agent": "Bytespider" } } as unknown as Request,
      mock429.res,
      "llms_full"
    );
    assert.equal(ok429, false);
    assert.equal(mock429.getStatus(), 429);
  } finally {
    if (prevX402 === undefined) delete process.env.AX_X402_ENFORCE;
    else process.env.AX_X402_ENFORCE = prevX402;
    if (prevBulk === undefined) delete process.env.AX_BULK_BOT_BLOCK;
    else process.env.AX_BULK_BOT_BLOCK = prevBulk;
  }
});
