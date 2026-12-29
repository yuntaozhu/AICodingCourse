import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideSequenceSteps from "@/components/slides/common/SlideSequenceSteps";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

/**
 * M9 新增可视化页：一次全栈请求从浏览器到数据库的经过站点。
 */
export default function V6b() {
  return (
    <Slide backgroundColor="#020205" notes="M9 新增图 1：单步看一次点击怎样经过浏览器、代理、接口和数据库。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m9" activeEntityId="whitebox_stack" />
        <div className={`${slideType.eyebrow} font-mono text-cyan-300 tracking-[0.2em]`}>
          M9 图解 · 请求经过哪些站
        </div>
        <h2 className={slideType.title}>先看清请求走了哪四站，5 分钟锁定报错在哪一层</h2>

        <SlideSequenceSteps
          title="全栈请求四站路径"
          actors={["浏览器", "前端代理", "后端API", "数据库"]}
          messages={[
            { from: 0, to: 1, label: "发起 fetch('/api/orders')" },
            { from: 1, to: 2, label: "转发请求并附带 Cookie/Token" },
            { from: 2, to: 3, label: "校验身份后读写表数据", tone: "good", note: "哪一站断掉，看状态码就能直接定位" },
            { from: 2, to: 0, label: "返回 200 JSON / 或 401 / 500", tone: "normal", note: "状态码是跨层排错的最强路标" },
          ]}
        />
      </SlideShell>
    </Slide>
  );
}
