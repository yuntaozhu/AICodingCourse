import { useState } from "react";
import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

const ERRORS = [
  { id: "white", label: "前端白屏", layer: "第 1 站：浏览器渲染", cause: "组件读到 undefined 字段或打包路径错误", fix: "打开 Console 看第一条红色堆栈" },
  { id: "cors", label: "CORS 跨域阻断", layer: "第 2 站：代理与响应头", cause: "前端端口与接口域名不一致，缺代理或白名单", fix: "检查 vite.config proxy 或后端 Origin 白名单" },
  { id: "401", label: "401 未登录", layer: "第 3 站：接口鉴权", cause: "请求没带 Token / Cookie 过期 / 密钥不匹配", fix: "打开 Network 看 Request Headers" },
  { id: "env", label: "缺环境变量", layer: "第 4 站：服务启动与数据库", cause: ".env 漏配 DATABASE_URL 或 API_KEY", fix: "运行启动前 env 校验脚本" },
] as const;

/**
 * M9 新增可视化页：点击 4 种常见全栈报错，立即高亮所在层与排查动作。
 */
export default function V6c() {
  const [picked, setPicked] = useState<string>("cors");
  const active = ERRORS.find((e) => e.id === picked) ?? ERRORS[0];

  return (
    <Slide backgroundColor="#020205" notes="M9 新增图 2：点击白屏、CORS、401、缺环境变量，看它们各自落在哪一层。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m9" activeEntityId="whitebox_stack" />
        <div className={`${slideType.eyebrow} font-mono text-amber-300 tracking-[0.2em]`}>
          M9 图解 · 报错定位地图
        </div>
        <h2 className={slideType.title}>点一下报错名称，直接定位到出事的那一层</h2>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
          {ERRORS.map((e) => (
            <button
              key={e.id}
              type="button"
              onClick={() => setPicked(e.id)}
              className={`rounded-xl border px-3 py-2.5 text-left text-sm font-semibold cursor-pointer ${
                picked === e.id
                  ? "border-amber-400/70 bg-amber-500/15 text-amber-100"
                  : "border-white/15 bg-white/[0.04] text-slate-300"
              }`}
            >
              {e.label}
            </button>
          ))}
        </div>

        <div className="rounded-xl border border-cyan-400/35 bg-[#060913] p-4 space-y-2">
          <div className="text-xs font-mono text-cyan-300">所属层级：{active.layer}</div>
          <div className="text-base font-bold text-white">常见原因：{active.cause}</div>
          <div className="text-sm text-emerald-300">第一步排查：{active.fix}</div>
        </div>
      </SlideShell>
    </Slide>
  );
}
