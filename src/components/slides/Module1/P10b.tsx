import Slide from "@/components/Slide";
import SlideFileTreeDiff from "@/components/slides/common/SlideFileTreeDiff";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

/**
 * M1 新增可视化页：同一需求在网页聊天框与本地工程里的产物对比。
 */
export default function P10b() {
  return (
    <Slide backgroundColor="#020205" notes="M1 新增图 1：用文件树直观对比网页聊天框 1 段代码 vs 本地工程 12 个文件。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m1" activeEntityId="local_workspace" />
        <div className={`${slideType.eyebrow} font-mono text-cyan-300 tracking-[0.2em]`}>
          M1 图解 · 一次对话 vs 一个工程
        </div>
        <h2 className={slideType.title}>网页聊天框给你一段代码；AI Coding 给你一整套可跑工程</h2>

        <SlideFileTreeDiff
          leftTitle="网页聊天框（一次性单文件）"
          rightTitle="本地 AI Coding 工程（12 个协同文件）"
          left={[
            { path: "chat-output.html", change: "deleted", note: "刷新就丢数据、没有隔离、越改越乱" },
          ]}
          right={[
            { path: "docs/cashflow.csv", change: "added", note: "真实本地数据真源，只读引用" },
            { path: "agents/{investor,legal,cfo}.md", change: "added", note: "5 个独立董事角色卡，互不顺从" },
            { path: "server/debateEngine.ts", change: "added", note: "多轮辩论引擎 + 行号溯源校验" },
            { path: "data/decisions.db", change: "added", note: "本地 SQLite 持久化，关机不丢" },
            { path: "tests/isolation.test.ts", change: "highlight", note: "自动测试把关，改十轮也不坏" },
          ]}
        />
      </SlideShell>
    </Slide>
  );
}
