import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

/**
 * M12 新增可视化页：生成回答每一句与检索原文段落的溯源连线图。
 */
export default function CitationTraceSlide() {
  return (
    <Slide backgroundColor="#020205" notes="M12 新增图 3：每句回答必须连到检索集合里的原文锚点，连不上就拒答。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m12" activeEntityId="citation_grounding" />
        <div className={`${slideType.eyebrow} font-mono text-emerald-300 tracking-[0.2em]`}>
          M12 图解 · 出处溯源
        </div>
        <h2 className={slideType.title}>每句话必须连到真实原文段落，连不上的句子直接删掉或拒答</h2>

        <div className="rounded-xl border border-white/15 bg-[#060913] p-3">
          <svg viewBox="0 0 640 210" className="w-full h-auto" role="img" aria-label="回答与检索原文的溯源连线图">
            <text x="20" y="22" fill="#94a3b8" fontSize="11">生成回答句子</text>
            <text x="410" y="22" fill="#94a3b8" fontSize="11">当轮检索原文片段</text>

            <rect x="20" y="38" width="240" height="44" rx="8" fill="rgba(52,211,153,0.12)" stroke="#34d399" />
            <text x="32" y="64" fill="#f8fafc" fontSize="11.5">句1：合同默认违约金为 15% [doc_04]</text>

            <rect x="20" y="96" width="240" height="44" rx="8" fill="rgba(52,211,153,0.12)" stroke="#34d399" />
            <text x="32" y="122" fill="#f8fafc" fontSize="11.5">句2：付款周期为 T+7 工作日 [doc_11]</text>

            <rect x="20" y="154" width="240" height="44" rx="8" fill="rgba(251,113,133,0.12)" stroke="#fb7185" />
            <text x="32" y="180" fill="#fecdd3" fontSize="11.5">句3：支持免息分 12 期 [无出处 → 拒答]</text>

            <rect x="410" y="38" width="210" height="44" rx="8" fill="rgba(56,189,248,0.12)" stroke="#38bdf8" />
            <text x="422" y="64" fill="#e0f2fe" fontSize="11.5">doc_04 §3.2：违约金比例 15%</text>

            <rect x="410" y="96" width="210" height="44" rx="8" fill="rgba(56,189,248,0.12)" stroke="#38bdf8" />
            <text x="422" y="122" fill="#e0f2fe" fontSize="11.5">doc_11 §1.4：验收后 T+7 结算</text>

            <rect x="410" y="154" width="210" height="44" rx="8" fill="rgba(100,116,139,0.15)" stroke="#64748b" strokeDasharray="4 4" />
            <text x="422" y="180" fill="#94a3b8" fontSize="11.5">检索集中不存在“分期”条款</text>

            <line x1="260" y1="60" x2="410" y2="60" stroke="#34d399" strokeWidth="2.2" />
            <line x1="260" y1="118" x2="410" y2="118" stroke="#34d399" strokeWidth="2.2" />
            <line x1="260" y1="176" x2="410" y2="176" stroke="#fb7185" strokeWidth="2" strokeDasharray="5 4" />
          </svg>
        </div>
      </SlideShell>
    </Slide>
  );
}
