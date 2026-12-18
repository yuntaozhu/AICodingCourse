export interface SeoAeoGeoAuditInput {
  brandName: string;
  targetKeywords?: string[];
  tldrSummary: string;
  bodyMarkdown: string;
  faqItems?: Array<{ question: string; answer: string }>;
  hasSchemaJsonLd?: boolean;
  hasLlmsTxt?: boolean;
  aiCrawlersAllowed?: boolean;
}

export interface SeoAeoGeoDimensionScore {
  id: string;
  label: string;
  score: number;
  maxScore: number;
  passed: boolean;
  detail: string;
}

export interface SeoAeoGeoAuditResult {
  totalScore: number;
  grade: "S" | "A" | "B" | "C";
  dimensions: SeoAeoGeoDimensionScore[];
  keywordDensityPct: number;
  keywordDensityStatus: "low" | "optimal" | "stuffing_warning";
  recommendations: string[];
}

/**
 * 通用企业级 SEO / AEO / GEO 100 分体检器：
 * 1. 首屏 TL;DR 黄金直答度 (20 分)
 * 2. 量化统计密度 (+37% 引用率算子, 20 分)
 * 3. 权威引用与出处 (+30% 引用率算子, 15 分)
 * 4. 结构化对比矩阵与倒金字塔 FAQ (20 分)
 * 5. 机器可读层 (JSON-LD + /llms.txt + AI 爬虫放行, 15 分)
 * 6. 关键词自然分布与反堆砌 (10 分)
 */
export function evaluateEnterpriseSeoAeoGeo(input: SeoAeoGeoAuditInput): SeoAeoGeoAuditResult {
  const tldr = input.tldrSummary.trim();
  const body = input.bodyMarkdown.trim();
  const brand = input.brandName.trim().toLowerCase();
  const faqs = input.faqItems ?? [];

  // 1. 首屏 TL;DR 黄金直答度 (20 分)
  let tldrScore = 0;
  if (tldr.length >= 40 && tldr.length <= 160) tldrScore += 12;
  else if (tldr.length >= 20 && tldr.length <= 240) tldrScore += 6;
  if (brand && tldr.toLowerCase().includes(brand)) tldrScore += 8;

  // 2. 量化统计密度 (20 分)
  const numericMatches = body.match(/(?:\d+(?:\.\d+)?%|[¥$€]\s?\d+|\d+\s*(?:天|小时|分钟|ms|秒|倍|项|门|个))/g) ?? [];
  const statsScore = Math.min(20, numericMatches.length * 4);

  // 3. 权威引用与出处 (15 分)
  const quoteMatches = body.match(/(?:^|\n)>\s+.+|https?:\/\/[^\s)]+/g) ?? [];
  const citationScore = Math.min(15, quoteMatches.length * 5);

  // 4. 结构化对比表格与倒金字塔 FAQ (20 分)
  const hasTable = /\|.+\|\n\|[\s:-]+\|/m.test(body);
  const validFaqCount = faqs.filter((f) => f.question.trim().length >= 4 && f.answer.trim().length >= 20).length;
  const structureScore = (hasTable ? 10 : 0) + Math.min(10, validFaqCount * 5);

  // 5. 机器可读层 (15 分)
  const machineScore =
    (input.hasSchemaJsonLd ? 5 : 0) +
    (input.hasLlmsTxt ? 5 : 0) +
    (input.aiCrawlersAllowed ? 5 : 0);

  // 6. 关键词密度与反堆砌 (10 分)
  const keywords = (input.targetKeywords ?? []).map((k) => k.trim().toLowerCase()).filter(Boolean);
  const totalTokens = Math.max(1, body.replace(/\s+/g, "").length);
  let hitChars = 0;
  const bodyLower = body.toLowerCase();
  for (const kw of keywords) {
    let idx = bodyLower.indexOf(kw);
    while (idx !== -1) {
      hitChars += kw.length;
      idx = bodyLower.indexOf(kw, idx + kw.length);
    }
  }
  const densityPct = keywords.length > 0 ? Number(((hitChars / totalTokens) * 100).toFixed(2)) : 2.2;
  let densityStatus: SeoAeoGeoAuditResult["keywordDensityStatus"] = "optimal";
  let densityScore = 10;
  if (densityPct > 5.5) {
    densityStatus = "stuffing_warning";
    densityScore = 2;
  } else if (densityPct < 0.8) {
    densityStatus = "low";
    densityScore = 5;
  }

  const dimensions: SeoAeoGeoDimensionScore[] = [
    {
      id: "tldr",
      label: "首屏 TL;DR 黄金直答度",
      score: tldrScore,
      maxScore: 20,
      passed: tldrScore >= 14,
      detail: `摘要长度 ${tldr.length} 字（建议 40–160 字），实体自包含：${brand && tldr.toLowerCase().includes(brand) ? "已包含" : "缺失"}`,
    },
    {
      id: "stats",
      label: "量化统计密度",
      score: statsScore,
      maxScore: 20,
      passed: statsScore >= 12,
      detail: `检出 ${numericMatches.length} 处量化数据/指标`,
    },
    {
      id: "citations",
      label: "权威引用与出处",
      score: citationScore,
      maxScore: 15,
      passed: citationScore >= 10,
      detail: `检出 ${quoteMatches.length} 处引用块或可溯源链接`,
    },
    {
      id: "structure",
      label: "对比矩阵与倒金字塔 FAQ",
      score: structureScore,
      maxScore: 20,
      passed: structureScore >= 15,
      detail: `Markdown 表格：${hasTable ? "有" : "缺失"}；有效 FAQ：${validFaqCount} 条`,
    },
    {
      id: "machine",
      label: "机器可读层（Schema / llms.txt / AI 爬虫）",
      score: machineScore,
      maxScore: 15,
      passed: machineScore >= 10,
      detail: `JSON-LD=${Boolean(input.hasSchemaJsonLd)} / llms.txt=${Boolean(input.hasLlmsTxt)} / AI爬虫=${Boolean(input.aiCrawlersAllowed)}`,
    },
    {
      id: "density",
      label: "关键词自然分布与反堆砌",
      score: densityScore,
      maxScore: 10,
      passed: densityStatus === "optimal",
      detail: `当前密度 ${densityPct}%（绿区建议 1.8%–3.5%，>5.5% 触发堆砌预警）`,
    },
  ];

  const totalScore = dimensions.reduce((sum, d) => sum + d.score, 0);
  const grade: SeoAeoGeoAuditResult["grade"] =
    totalScore >= 85 ? "S" : totalScore >= 70 ? "A" : totalScore >= 55 ? "B" : "C";

  const recommendations = dimensions
    .filter((d) => !d.passed)
    .map((d) => `优化「${d.label}」（当前 ${d.score}/${d.maxScore}）：${d.detail}`);

  return {
    totalScore,
    grade,
    dimensions,
    keywordDensityPct: densityPct,
    keywordDensityStatus: densityStatus,
    recommendations,
  };
}
