import NarrativeAnchorSlide from "@/components/slides/common/NarrativeAnchorSlide";
import SlideTerminalReplay from "@/components/slides/common/SlideTerminalReplay";

/** lecture slideId: m12-citation-reverse */
export default function CitationReverseSlide() {
  return (
    <NarrativeAnchorSlide
      sourceKbModuleCode="M12"
      eyebrow="REVERSE · Citation Grounding & Wiki Lint"
      title="引用集合交集校验与 Wiki Lint 审计"
      bullets={[
        "生成答案中的 [docId] 必须 ⊆ 当轮检索集；否则立即拒答（闸②验真）。",
        "Wiki Lint：矛盾页、孤立页、过期 Tombstone 引用进 index.md 即告警。",
        "冷却复测：脱 AI 口述「为何 Post-filter 不能当边界」。",
        "写回外脑：kb-m12-hybrid-citation-grounding.md + 一条失败探针样例。",
      ]}
      visual={
        <SlideTerminalReplay
          title="citation-grounding-gate.ts"
          height={210}
          lines={[
            { text: "npm run lint:wiki-kb", tone: "cmd" },
            { text: "检索集合 retrieved = [doc_04, doc_11]", tone: "info" },
            { text: "生成引用 cited = [doc_04, doc_99]", tone: "warn" },
            { text: "FAIL: doc_99 不在检索集中，疑似编造出处", tone: "fail" },
            { text: "GATE: 返回 EMPTY_NO_EVIDENCE（安全拒答）", tone: "pass" },
          ]}
        />
      }
      callout="诚实边界：课堂沙盘演示隔离逻辑；生产须服务端鉴权 + 存储层强过滤，Lab 分数≠风控达标。"
      calloutTone="warn"
      gates={["verify", "trace"]}
      verifyHint="docId 交集校验失败时拒答"
      humanDecide="拒答策略与对外免责声明"
      footer="→ 闭环工作台 DoD"
    />
  );
}
