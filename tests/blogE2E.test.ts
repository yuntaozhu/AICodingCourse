import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import type { AddressInfo } from "node:net";
import path from "node:path";
import test from "node:test";
import express from "express";
import { chromium, type Browser } from "playwright-core";
import { app } from "../src/server/app.ts";

const DIST_DIR = path.resolve(process.cwd(), "dist");
const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const EDGE_PATH = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";

function resolveBrowserExecutable(): string | undefined {
  if (fs.existsSync(CHROME_PATH)) return CHROME_PATH;
  if (fs.existsSync(EDGE_PATH)) return EDGE_PATH;
  return undefined;
}

test("Blog E2E: Desktop & 375px Mobile interactive verification", async (t) => {
  assert.equal(
    fs.existsSync(path.join(DIST_DIR, "index.html")),
    true,
    "dist/index.html missing — run vite build before E2E"
  );
  const executablePath = resolveBrowserExecutable();
  assert.ok(executablePath, "No local Chrome or Edge binary found for playwright-core");

  // Mount built SPA directly on app (matching server.ts production mode)
  app.use(express.static(DIST_DIR));
  app.get("*", (_req, res) => {
    res.sendFile(path.join(DIST_DIR, "index.html"));
  });

  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const addr = server.address() as AddressInfo;
  const origin = `http://127.0.0.1:${addr.port}`;

  let browser: Browser | null = null;
  try {
    browser = await chromium.launch({
      executablePath,
      headless: true,
      args: ["--no-sandbox", "--disable-gpu"],
    });

    await t.test("Desktop (1440x900): /blog path composer & interactive ontology drawer", async () => {
      const page = await browser!.newPage({ viewport: { width: 1440, height: 900 } });
      const pageErrors: string[] = [];
      page.on("pageerror", (err) => pageErrors.push(err.message));
      page.on("console", (msg) => {
        if (msg.type() === "error") pageErrors.push(`console.error: ${msg.text()}`);
      });

      await page.goto(`${origin}/blog`, { waitUntil: "networkidle" });
      await page.getByText("按项目目标拼装阅读路线").waitFor({ timeout: 10000 });
      await page.getByRole("button", { name: "搭建企业级 RAG 知识库" }).click();

      // Open pilot article directly
      await page.goto(`${origin}/blog/why-ai-coding-stalls-at-70-percent`, {
        waitUntil: "networkidle",
      });
      await page.getByRole("button", { name: "30 秒看骨架与边界" }).waitFor({ timeout: 10000 });
      await page.getByRole("button", { name: "安静精读全文" }).waitFor();

      // Verify wide-screen interactive view hides left TOC sidebar
      const tocVisible = await page.locator("aside").filter({ hasText: "阅读进度" }).count();
      assert.equal(tocVisible, 0, "left TOC should be hidden in interactive mode");

      // Scroll to boundary card and open right slide-over drawer without page jump
      const askBoundaryBtn = page.getByRole("button", { name: /我司场景是否越界/ });
      await askBoundaryBtn.scrollIntoViewIfNeeded();
      const scrollBefore = await page.evaluate(() => window.scrollY);
      await askBoundaryBtn.click();

      const drawer = page.locator('aside[aria-label="上下文追问抽屉"]');
      await drawer.waitFor({ state: "visible", timeout: 5000 });
      const scrollAfter = await page.evaluate(() => window.scrollY);
      assert.ok(
        Math.abs(scrollAfter - scrollBefore) < 50,
        `page jumped on drawer open: before=${scrollBefore}, after=${scrollAfter}`
      );

      // Press Escape to close drawer
      await page.keyboard.press("Escape");
      await drawer.waitFor({ state: "hidden", timeout: 5000 });

      // Switch to full article mode via shortcut "2"
      await page.keyboard.press("2");
      await page.locator(".blog-reading-prose").waitFor({ state: "visible", timeout: 5000 });

      assert.deepEqual(pageErrors, [], `unexpected pageerrors: ${pageErrors.join("; ")}`);
      await page.close();
    });

    await t.test("Mobile (375x812): no horizontal overflow & bottom 3-button bar", async () => {
      const page = await browser!.newPage({ viewport: { width: 375, height: 812 } });
      const pageErrors: string[] = [];
      page.on("pageerror", (err) => pageErrors.push(err.message));

      await page.goto(`${origin}/blog/why-ai-coding-stalls-at-70-percent`, {
        waitUntil: "networkidle",
      });
      await page.getByRole("button", { name: "看结构", exact: true }).waitFor({ timeout: 10000 });
      await page.getByRole("button", { name: "问 AI", exact: true }).waitFor();
      await page.getByRole("button", { name: "导出", exact: true }).waitFor();

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1
      );
      assert.equal(overflow, false, "mobile 375px viewport has horizontal overflow");

      await page.getByRole("button", { name: "问 AI", exact: true }).click();
      await page.locator('aside[aria-label="上下文追问抽屉"]').waitFor({
        state: "visible",
        timeout: 5000,
      });

      assert.deepEqual(pageErrors, [], `unexpected mobile pageerrors: ${pageErrors.join("; ")}`);
      await page.close();
    });
  } finally {
    if (browser) await browser.close();
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});
