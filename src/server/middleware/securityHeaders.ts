import type { NextFunction, Request, Response } from "express";

/**
 * Security headers middleware (PR-C platform hardening).
 *
 * CSP rollout path (no helmet dependency; keep in sync with vercel.json "headers"):
 *   1. `report-only`  -> strict policy sent as Content-Security-Policy-Report-Only; violations POST to /api/csp-report.
 *   2. `enforce`      -> same policy sent as Content-Security-Policy (default in production).
 *   3. `off`          -> disable (emergency escape hatch only).
 *
 * Override with env `CSP_MODE=enforce|report-only|off`.
 *
 * Why no nonce: the Vite production build emits only external `<script type="module" src>` tags (no inline
 * scripts) and the SPA HTML is served statically, so `script-src 'self'` is sufficient. Inline *styles*
 * (React `style={}` / Tailwind runtime) are allowed via `style-src 'unsafe-inline'`. In dev, Vite's HMR
 * preamble is an inline script, so dev adds `'unsafe-inline' 'unsafe-eval'` and `ws:`.
 */

export type CspMode = "enforce" | "report-only" | "off";

export function isProductionRuntime(env: NodeJS.ProcessEnv = process.env): boolean {
  return (
    env.NODE_ENV === "production" ||
    env.VERCEL_ENV === "production" ||
    env.AICODING_ENV === "production"
  );
}

export function resolveCspMode(env: NodeJS.ProcessEnv = process.env): CspMode {
  const raw = (env.CSP_MODE || "").trim().toLowerCase();
  if (raw === "enforce" || raw === "report-only" || raw === "off") return raw;
  return isProductionRuntime(env) ? "enforce" : "report-only";
}

export const CSP_REPORT_PATH = "/api/csp-report";

export function buildCspPolicy(
  opts: { dev?: boolean; reportUri?: string; includeUpgradeInsecureRequests?: boolean } = {}
): string {
  const dev = Boolean(opts.dev);
  const scriptSrc = dev
    ? ["'self'", "'unsafe-inline'", "'unsafe-eval'", "https://apis.google.com"]
    : ["'self'", "https://apis.google.com"];
  const connectSrc = [
    "'self'",
    "https://*.googleapis.com",
    "https://*.firebaseio.com",
    "https://*.firebaseapp.com",
    "https://*.vercel-storage.com",
    ...(dev ? ["ws:", "wss:", "http://localhost:*"] : []),
  ];

  const directives: Array<[string, string[]]> = [
    ["default-src", ["'self'"]],
    ["script-src", scriptSrc],
    ["style-src", ["'self'", "'unsafe-inline'"]],
    ["img-src", ["'self'", "data:", "blob:", "https:"]],
    ["font-src", ["'self'", "data:"]],
    ["connect-src", connectSrc],
    [
      "frame-src",
      [
        "'self'",
        "https://*.firebaseapp.com",
        "https://accounts.google.com",
        "https://player.bilibili.com",
      ],
    ],
    ["media-src", ["'self'", "blob:", "https:"]],
    ["worker-src", ["'self'", "blob:"]],
    ["manifest-src", ["'self'"]],
    ["object-src", ["'none'"]],
    ["base-uri", ["'self'"]],
    ["form-action", ["'self'"]],
    ["frame-ancestors", ["'none'"]],
  ];

  const parts = directives.map(([name, values]) => `${name} ${values.join(" ")}`);
  const shouldUpgrade = opts.includeUpgradeInsecureRequests ?? !dev;
  if (shouldUpgrade) parts.push("upgrade-insecure-requests");
  if (opts.reportUri) parts.push(`report-uri ${opts.reportUri}`);
  return parts.join("; ");
}

export function securityHeaders(env: NodeJS.ProcessEnv = process.env) {
  const mode = resolveCspMode(env);
  const dev = !isProductionRuntime(env);
  const policy = buildCspPolicy({
    dev,
    reportUri: CSP_REPORT_PATH,
    includeUpgradeInsecureRequests: mode === "enforce" && !dev,
  });

  return function securityHeadersMiddleware(_req: Request, res: Response, next: NextFunction) {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader("X-Frame-Options", "DENY");
    res.setHeader(
      "Permissions-Policy",
      "camera=(), microphone=(), geolocation=(), payment=(), usb=()"
    );
    if (!dev) {
      res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
    }
    if (mode === "enforce") {
      res.setHeader("Content-Security-Policy", policy);
    } else if (mode === "report-only") {
      res.setHeader("Content-Security-Policy-Report-Only", policy);
    }
    next();
  };
}
