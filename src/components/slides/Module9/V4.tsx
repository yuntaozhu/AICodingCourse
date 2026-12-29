import { useState } from "react";
import Slide from "@/components/Slide";
import SlideEvidenceChart from "@/components/slides/common/SlideEvidenceChart";
import { stopRevealKey, stopRevealWheel } from "@/components/sandboxes/revealEvents";

const PREDICTION_OPTIONS = [
  "客户端传 price 可被 DevTools 任意改成 1 分钱，且 VITE_ 前缀密钥会打进公开 JS Bundle",
  "只需把请求从 HTTP 升级到 HTTPS，就能彻底防止用户篡改 price 参数",
  "使用 React 状态管理存储 price 后，浏览器网络面板就看不到请求载荷",
];

export default function V4() {
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [showHardenedDiff, setShowHardenedDiff] = useState(false);

  const handleJumpM9Lab = () => {
    window.dispatchEvent(new CustomEvent("reveal:jump-lab", { detail: { labId: "vibe-stack-map" } }));
  };

  return (
    <section>
      {/* Main Slide: M9 V4 Upgraded from Static Checklist to Interactive Error-Prediction + Real Diff */}
      <Slide
        backgroundColor="#040711"
        notes="Handbook 第 13–15 章教学升级：先让学员预测哪处实现会引发生产事故，再切换查看脆弱写法与服务端加固 Diff。"
      >
        <div
          className="max-w-6xl mx-auto h-full flex flex-col justify-center"
          onWheel={stopRevealWheel}
          onKeyDown={stopRevealKey}
        >
          <div className="flex flex-wrap items-center justify-between gap-3 mb-2 text-xs font-mono text-rose-300">
            <span>M9 V4 · 先验错误预测 × 真实安全 Diff（45% AI 代码含漏洞）</span>
            <span className="text-slate-400 tabular-nums">1,645 应用检出 170 高危漏洞</span>
          </div>
          <h2 className="slide-section font-bold text-white mb-4">
            先诊断再放行：功能能跑 ≠ 生产安全
          </h2>

          <div className="grid grid-cols-12 gap-5 text-xs">
            {/* Left 7 Cols: Interactive Prediction Challenge & Toggleable Diff */}
            <div className="col-span-7 p-4 rounded-xl bg-[#0b0f19] border border-white/15 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-white">
                  课堂动作 1：找出下方 AI 生成下单代码的两处致命漏洞
                </span>
                <button
                  type="button"
                  onClick={() => setShowHardenedDiff((prev) => !prev)}
                  className="px-2.5 py-1 rounded-lg border border-sky-400/40 bg-sky-500/15 text-sky-200 hover:bg-sky-500/25 font-medium whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {showHardenedDiff ? "切回脆弱原代码" : "对比服务端加固 Diff"}
                </button>
              </div>

              {!showHardenedDiff ? (
                <pre className="p-3 rounded-lg bg-black/80 border border-rose-500/35 font-mono text-[11px] text-rose-100 leading-relaxed overflow-x-auto">
{`// ❌ 脆弱实现（Vibe Coding 常见静默漏洞）
const price = product.discountPrice; // 信任前端状态金额
await fetch("/api/orders", {
  method: "POST",
  body: JSON.stringify({ sku: "pro", price }),
});
const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_KEY });`}
                </pre>
              ) : (
                <pre className="p-3 rounded-lg bg-black/80 border border-emerald-500/35 font-mono text-[11px] text-emerald-100 leading-relaxed overflow-x-auto">
{`// ✅ 服务端加固 Diff（Zod 校验 + Drizzle 查价 + 服务端代理）
+ const parsed = createOrderSchema.safeParse(req.body); // 仅收 skuCode
+ const [priceRow] = await db.select().from(prices).where(eq(prices.sku, parsed.data.sku));
+ // 金额完全由服务端数据库决定；AI 密钥仅存于 server process.env.GEMINI_API_KEY
+ const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });`}
                </pre>
              )}

              <div className="space-y-1.5">
                {PREDICTION_OPTIONS.map((opt, idx) => {
                  const picked = selectedChoice === idx;
                  const isCorrect = idx === 0;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setSelectedChoice(idx);
                        if (idx === 0) setShowHardenedDiff(true);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-lg border transition-colors cursor-pointer ${
                        picked
                          ? isCorrect
                            ? "border-emerald-400 bg-emerald-500/15 text-emerald-100"
                            : "border-rose-400 bg-rose-500/15 text-rose-100"
                          : "border-white/10 bg-white/[0.03] text-slate-200 hover:border-white/25"
                      }`}
                    >
                      <span className="font-mono text-sky-300 mr-2">
                        {String.fromCharCode(65 + idx)}.
                      </span>
                      {opt}
                    </button>
                  );
                })}
              </div>

              {selectedChoice !== null && (
                <div
                  className={`p-2.5 rounded-lg border text-[11px] ${
                    selectedChoice === 0
                      ? "border-emerald-400/40 bg-emerald-500/10 text-emerald-100"
                      : "border-amber-400/40 bg-amber-500/10 text-amber-100"
                  }`}
                >
                  {selectedChoice === 0
                    ? "判断准确！HTTPS 只防传输窃听，不能阻止用户自己在浏览器改请求体；密钥更绝不能带 VITE_ 前缀进入前端。"
                    : "再核对一次：HTTPS 和 React 状态都无法阻止用户用 DevTools 修改自己的请求参数，真实查价与密钥调用必须留在服务端。"}
                </div>
              )}
            </div>

            {/* Right 5 Cols: 6 Hard Security Guardrails + Action Jump */}
            <div className="col-span-5 space-y-3">
              <div className="p-4 rounded-xl bg-[#0b0f19] border border-white/15 space-y-2">
                <div className="font-semibold text-white">六条不可后补的工程底线</div>
                <div className="space-y-1.5 text-[11px] text-slate-300 leading-relaxed">
                  <div>1. 服务端查价与二次鉴权，不信任任何客户端金额字段</div>
                  <div>2. 密钥只驻留服务端 <code className="text-sky-300">.env</code>，经 <code className="text-sky-300">/api/*</code> 代理</div>
                  <div>3. 密码或 OTP 验证码必须做不可逆哈希校验</div>
                  <div>4. 全入口使用 Zod 校验类型、长度与边界范围</div>
                  <div>5. 查询一律经 ORM 参数化，严禁模板字符串拼接 SQL</div>
                  <div>6. 全链路 HTTPS 传输 + 受控错误回传</div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-2">
                <div className="font-semibold text-amber-200">诚实能力边界与下一步行动</div>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  Vibe Coding 适合快速产出 MVP v1，进入生产前须经过静态规则门禁与人工安全审查。
                </p>
                <button
                  type="button"
                  onClick={handleJumpM9Lab}
                  className="w-full px-3 py-2 rounded-lg bg-sky-400 text-slate-950 font-semibold hover:bg-sky-300 transition-colors cursor-pointer"
                >
                  进入 Lab 07 · 全栈装配与 8 大报错解码台 →
                </button>
              </div>
            </div>
          </div>
        </div>
      </Slide>

      {/* Vertical Sub Slide 1: Auth Matrix & 2026 Tools Landscape */}
      <Slide
        backgroundColor="#050814"
        notes="Handbook 第 15 & 17 章：本平台选型与 2026 工具矩阵诚实定位。"
      >
        <div className="max-w-6xl mx-auto h-full flex flex-col justify-center">
          <div className="text-xs font-mono text-sky-300 mb-2">
            CHAPTER 15 &amp; 17 · AUTH ARCHITECTURE &amp; TOOLING BOUNDARY
          </div>
          <h3 className="slide-section font-bold text-white mb-5">
            认证选型矩阵 &amp; 2026 AI 编程工具定位
          </h3>

          <div className="grid grid-cols-12 gap-5 text-xs">
            <div className="col-span-6 p-5 rounded-xl bg-[#0b0f19] border border-white/10 space-y-2.5">
              <div className="font-semibold text-white">身份认证与部署选型（本系统实装口径）</div>
              <div className="space-y-1.5 text-slate-300 leading-relaxed">
                <div>
                  <strong className="text-white">Email 6 位 OTP + HMAC Bearer：</strong>
                  国内直连首选（本平台主登录通道）
                </div>
                <div>
                  <strong className="text-white">Firebase Auth：</strong>
                  多端生态与 ID Token 验签备选通道
                </div>
                <div>
                  <strong className="text-white">Cloud SQL PostgreSQL + Drizzle：</strong>
                  统一业务持久化、三态进度与质量审计存储
                </div>
              </div>
            </div>

            <div className="col-span-6 p-5 rounded-xl bg-[#0b0f19] border border-white/10 space-y-2.5">
              <div className="font-semibold text-white">主流工具边界对照（拒绝盲盒上线）</div>
              <div className="space-y-1.5 text-slate-300 leading-relaxed">
                <div>
                  <strong className="text-white">Cursor / Windsurf / Claude Code：</strong>
                  掌握全仓语义、Rules/MCP 护栏与工程局部 Diff
                </div>
                <div>
                  <strong className="text-white">Google AI Studio / Bolt / Lovable：</strong>
                  浏览器零配置出原型与界面探索，须补服务端鉴权与测试门禁
                </div>
                <div className="pt-2 border-t border-white/10 text-sky-300 font-mono">
                  → 右滑进入 Lab 07 互动沙盘实操
                </div>
              </div>
            </div>
          </div>
          <SlideEvidenceChart
            className="mt-4"
            title="AI 生成代码安全实测（1,645 个应用抽样 %）"
            unit="%"
            height={115}
            data={[
              { label: "服务端校验 + SAST 拦截率", value: 94, group: "positive" },
              { label: "无门禁 AI 代码含漏洞比例", value: -45, group: "negative" },
            ]}
          />
        </div>
      </Slide>
    </section>
  );
}
