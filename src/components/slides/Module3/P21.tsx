import Slide from "@/components/Slide";
import SlideShell from "@/components/slides/common/SlideShell";
import SlideColumns from "@/components/slides/common/SlideColumns";
import { SlideFlowDiagram, SlideLayerStack } from "@/components/slides/common/SlideVisuals";
import { slideType } from "@/components/slides/slideTypography";

export default function P21() {
  return (
    <Slide
      backgroundColor="#100505"
      notes="Module 3: 从蓝图到真实交付——无须先学复杂微前端或 DevOps，用“界面展示—规则校验—数据存档”轻量三层结构做出第一个可验真作品。"
    >
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <div>
          <div className="text-gemini-cyan text-xs font-mono uppercase tracking-widest mb-2">
            Module 3 · 从蓝图到真实交付
          </div>
          <h1 className={`${slideType.title} leading-tight text-white font-bold`}>
            轻量三层结构与<span className="text-gemini-purple">第一个可验真作品</span>
          </h1>
          <p className="text-sm sm:text-base font-mono text-gemini-purple/90 mt-2">
            Plan → Build → Verify 交付流 · 轻量三层边界 · rawBody 验签与并发幂等锁
          </p>
        </div>

        <SlideFlowDiagram
          steps={[
            {
              step: "STEP 1 · PLAN",
              title: "4 格蓝图定边界",
              detail: "先画清输入、校验红线与验收标准，不直接盲写代码",
              accent: "cyan",
            },
            {
              step: "STEP 2 · BUILD",
              title: "垂直切片落三层",
              detail: "用 Tab 与 Cmd+K 一次打通界面、校验路由与数据存档",
              accent: "purple",
            },
            {
              step: "STEP 3 · VERIFY",
              title: "负向测试守信任门",
              detail: "用伪造请求与并发重试验证拦截效果，绿灯才交付",
              accent: "emerald",
            },
          ]}
        />

        <SlideColumns>
          <SlideLayerStack
            title="零基础也能看懂的「轻量三层结构」"
            layers={[
              {
                tag: "展示层",
                title: "界面与交互状态 (UI)",
                description: "负责表单输入、空态提示与结果展示，绝不存放密钥或信任前端传来的已支付标记",
                rightBadge: "不可信端",
                accent: "cyan",
              },
              {
                tag: "规则层",
                title: "服务端校验与鉴权 (API)",
                description: "执行 Zod 参数校验、Webhook rawBody 验签与权限门禁，拦截越权与伪造请求",
                rightBadge: "信任边界",
                accent: "purple",
              },
              {
                tag: "存档层",
                title: "持久化与唯一约束 (DB)",
                description: "通过数据库唯一索引（23505）防止并发重试重复入账，保留可审计记录",
                rightBadge: "幂等落库",
                accent: "emerald",
              },
            ]}
          />

          <div className="rounded-xl border border-white/15 bg-white/[0.04] p-4 flex flex-col justify-between gap-3 text-xs">
            <div className="space-y-2">
              <div className="font-mono text-amber-300 font-semibold uppercase tracking-wider">
                双路径学习指引
              </div>
              <div className="p-3 rounded-lg bg-white/5 border border-white/10 space-y-1">
                <div className="font-bold text-white text-sm">非技术 / 产品经理路径</div>
                <p className="text-slate-300 leading-relaxed">
                  重点掌握三层边界图与“哪些校验必须放在服务端”，能用沙盒做出带静态审计绿灯的垂直原型并交接 Spec。
                </p>
              </div>
              <div className="p-3 rounded-lg bg-white/5 border border-white/10 space-y-1">
                <div className="font-bold text-white text-sm">开发者进阶路径</div>
                <p className="text-slate-300 leading-relaxed">
                  在 PGlite 与 Express 沙盒中亲手修补 <code className="text-cyan-300">timingSafeEqual</code> 验签与并发唯一锁，跑通全部负向回归测试。
                </p>
              </div>
            </div>
          </div>
        </SlideColumns>
      </SlideShell>
    </Slide>
  );
}
