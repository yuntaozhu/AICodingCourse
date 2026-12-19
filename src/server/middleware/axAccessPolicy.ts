import type { Request, Response } from "express";

const BULK_SCRAPER_UA = /(Bytespider|CCBot|Scrapy|MJ12bot|AhrefsBot|SemrushBot)/i;
const CITATION_AGENT_UA =
  /(OAI-SearchBot|ChatGPT-User|Claude-User|Perplexity-User|PerplexityBot|Googlebot|bingbot|Applebot)/i;

export type CrawlerTier = "human_or_client" | "citation_agent" | "bulk_scraper";

export function classifyCrawlerTier(userAgent: string): CrawlerTier {
  if (BULK_SCRAPER_UA.test(userAgent)) return "bulk_scraper";
  if (CITATION_AGENT_UA.test(userAgent)) return "citation_agent";
  return "human_or_client";
}

/**
 * 爬虫分层与高价值 AX 端点 HTTP 402 (x402) 计费预留策略：
 * - 默认保持开放（仅附带分层与计费协议发现响应头）
 * - 开启 AX_BULK_BOT_BLOCK=1 时对高频无回报批量采集返回 429
 * - 开启 AX_X402_ENFORCE=1 且请求未携带 X-Payment / Authorization 时返回 HTTP 402
 */
export function enforceAxEndpointPolicy(
  req: Request,
  res: Response,
  endpointKind: "llms_full" | "nlweb_ask"
): boolean {
  const ua = String(req.headers["user-agent"] || "");
  const tier = classifyCrawlerTier(ua);
  res.setHeader("X-AX-Crawler-Tier", tier);
  res.setHeader("X-AX-Pricing-Hook", "x402-reserved");

  if (tier === "bulk_scraper" && process.env.AX_BULK_BOT_BLOCK === "1") {
    res.setHeader("Retry-After", "3600");
    res.status(429).json({
      error: "高价值结构化端点对批量采集爬虫限流，请改用 /llms.txt 或 /rss.xml。",
      tier,
    });
    return false;
  }

  const enforceX402 = process.env.AX_X402_ENFORCE === "1";
  const hasPaymentHeader = Boolean(req.headers["x-payment"] || req.headers.authorization);
  if (enforceX402 && !hasPaymentHeader && tier !== "human_or_client") {
    res.setHeader("X-Payment-Required", "x402");
    res.setHeader("Accept-Payment", "x402");
    res.status(402).json({
      error: "Payment Required (x402)",
      protocol: "x402",
      endpoint: endpointKind,
      pricing: { currency: "USDC", amountPerCall: "0.001" },
    });
    return false;
  }

  return true;
}
