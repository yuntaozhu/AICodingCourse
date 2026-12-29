import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideSequenceSteps from "@/components/slides/common/SlideSequenceSteps";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

/**
 * M3 新增可视化页：前端伪鉴权漏洞时序图。
 */
export default function P30b() {
  return (
    <Slide backgroundColor="#020205" notes="M3 新增图 1：为什么只在浏览器里判断 isPro 一改就破。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m3" activeEntityId="server_auth_boundary" />
        <div className={`${slideType.eyebrow} font-mono text-rose-300 tracking-[0.2em]`}>
          M3 图解 · 前端伪鉴权
        </div>
        <h2 className={slideType.title}>把付费判断写在浏览器里，等于把钥匙挂在门外</h2>
        <p className={`${slideType.body} text-slate-300`}>
          浏览器里的任何变量都能被控制台改写；真正的付费与额度校验必须发生在服务端接口。
        </p>

        <SlideSequenceSteps
          title="前端伪鉴权绕过 vs 服务端验签"
          actors={["浏览器", "本地存储", "服务端API", "账本库"]}
          messages={[
            { from: 0, to: 1, label: "控制台改 isPro = true", tone: "danger", note: "任何访客按 F12 都能改掉前端状态" },
            { from: 0, to: 2, label: "直接调 /api/quota/use", tone: "danger", note: "服务端未查数据库，轻信前端传来的标记" },
            { from: 2, to: 3, label: "改为服务端按 session 查表", tone: "good", note: "前端只管展示，真假权限由数据库与服务端裁决" },
          ]}
        />
      </SlideShell>
    </Slide>
  );
}
