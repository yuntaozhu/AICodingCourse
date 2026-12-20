import Slide from "@/components/Slide";
import SlideShell from "@/components/slides/common/SlideShell";
import SlideColumns from "@/components/slides/common/SlideColumns";
import { SlideFlowDiagram } from "@/components/slides/common/SlideVisuals";
import { slideLayout, slideType } from "@/components/slides/slideTypography";

export default function P21d() {
  return (
    <Slide
      backgroundColor="#080510"
      notes="在 M3 中，非技术学员无需先修 M9 复杂微前端知识，只需看懂一次真实请求如何在“界面展示—规则校验—数据存档”三层之间流转，以及 AI 最常写漏的信任边界。"
    >
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <div>
          <div className={`${slideType.eyebrow} font-mono text-gemini-cyan tracking-wider`}>
            10 分钟三层导览 · 一次真实请求的防越权流转
          </div>
          <h2 className={`${slideType.title} text-white`}>
            AI 代码最常在哪里漏水？<span className="text-rose-400">信任边界</span>一目了然
          </h2>
        </div>

        <SlideFlowDiagram
          steps={[
            {
              step: "1 · 展示层 (UI)",
              title: "收集输入 · 展示结果",
              detail: "浏览器端一切数据皆可被篡改，只做体验引导",
              accent: "cyan",
            },
            {
              step: "2 · 规则层 (API)",
              title: "验签 · 鉴权 · Zod 校验",
              detail: "校验 rawBody 签名与用户身份，拒绝伪造请求",
              accent: "purple",
            },
            {
              step: "3 · 存档层 (DB)",
              title: "事务与唯一索引落库",
              detail: "用 23505 唯一约束挡住 50ms 并发重试",
              accent: "emerald",
            },
          ]}
        />

        <SlideColumns>
          <div className={`${slideLayout.calloutDanger} space-y-2`}>
            <div className="text-xs font-mono font-bold text-rose-300">
              ✕ AI 默认盲写常见漏洞（反例）
            </div>
            <ul className="space-y-1.5 text-xs text-slate-200 leading-relaxed">
              <li>• 直接相信前端传来的 <code className="text-rose-300">req.body.isPaid === true</code></li>
              <li>• 仅在浏览器隐藏按钮，服务端路由未加 <code className="text-rose-300">requireAuth</code></li>
              <li>• 用进程内存 <code className="text-rose-300">new Set()</code> 防重放，多实例或重启即失效</li>
            </ul>
          </div>

          <div className={`${slideLayout.calloutGood} space-y-2`}>
            <div className="text-xs font-mono font-bold text-emerald-300">
              ✓ 交付前必须盯住的 3 个硬门禁（正例）
            </div>
            <ul className="space-y-1.5 text-xs text-slate-200 leading-relaxed">
              <li>• 规则层校验 <code className="text-emerald-300">timingSafeEqual</code> 签名 + Zod 白名单</li>
              <li>• 存档层建立数据库唯一键，并发重试返回幂等结果</li>
              <li>• 每次交付必跑 1 条“伪造请求应返回 401/403”负向单测</li>
            </ul>
          </div>
        </SlideColumns>
      </SlideShell>
    </Slide>
  );
}

