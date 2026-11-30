import { useState } from "react";
import Slide from "@/components/Slide";
import RuntimeKbRagSandbox from "@/components/sandboxes/RuntimeKbRagSandbox";
import { stopRevealKey, stopRevealWheel } from "@/components/sandboxes/revealEvents";

const GEO_ACL_OPTIONS = [
  "在向量/全文检索前硬过滤 tenantId、公开授权标记与未过期状态，缺证据字段保持「待核验」",
  "先把全库（含内部草稿与过期价目表）召回前 10 条，再在 System Prompt 叮嘱模型“不要引用过期信息”",
  "只要页面 Schema 结构审计拿到高分，就直接对外宣称品牌已获得真实 AI 推荐排名提升",
];

export default function RuntimeKbSlide() {
  const [pickedOption, setPickedOption] = useState<number | null>(null);

  return (
    <section>
      <Slide
        backgroundColor="#040711"
        notes="Lab 18 · 运行时 KB：ACL Pre-filter 与混合检索沙盘。对照“先过滤后检索”与“先召回后用 Prompt 掩盖”在多租户权限隔离和 Tombstone 版本淘汰上的决定性差异。"
      >
        <div className="flex flex-col justify-center h-full space-y-2">
          <RuntimeKbRagSandbox />
          <div className="text-center text-[11px] font-mono text-sky-300">
            ↓ 下滑完成 GEO 企业事实库 ACL 隔离与证据门禁先验判断
          </div>
        </div>
      </Slide>

      <Slide
        backgroundColor="#050814"
        notes="结合 GEO 企业系统案例强化两条底线：检索前 ACL Pre-filter + Tombstone 淘汰，以及结构审计分与真实业务转化的口径区分。"
      >
        <div
          className="max-w-5xl mx-auto h-full flex flex-col justify-center"
          onWheel={stopRevealWheel}
          onKeyDown={stopRevealKey}
        >
          <div className="text-xs font-mono text-emerald-300 mb-2">
            CASE 04 · GEO 企业事实库 × ACL 检索隔离与证据门禁
          </div>
          <h3 className="text-2xl font-bold text-white mb-4">
            先猜再验：如何杜绝 AI 引用企业过期价格表或未公开内部草稿？
          </h3>

          <div className="p-5 rounded-2xl bg-[#0b0f19] border border-white/15 space-y-4 text-xs">
            <p className="text-slate-200 leading-relaxed">
              面向强合规行业构建 GEO 事实工作台时，只有通过确定性数据门禁才能发布对外摘要。请选择正确工程边界：
            </p>

            <div className="space-y-2">
              {GEO_ACL_OPTIONS.map((opt, idx) => {
                const picked = pickedOption === idx;
                const isCorrect = idx === 0;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setPickedOption(idx)}
                    className={`w-full text-left p-3 rounded-xl border transition-colors cursor-pointer ${
                      picked
                        ? isCorrect
                          ? "border-emerald-400 bg-emerald-500/15 text-emerald-100"
                          : "border-rose-400 bg-rose-500/15 text-rose-100"
                        : "border-white/10 bg-black/40 text-slate-200 hover:border-white/25"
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

            {pickedOption !== null && (
              <div
                className={`p-3.5 rounded-xl border text-[11px] leading-relaxed ${
                  pickedOption === 0
                    ? "border-emerald-400/40 bg-emerald-500/10 text-emerald-100"
                    : "border-amber-400/40 bg-amber-500/10 text-amber-100"
                }`}
              >
                {pickedOption === 0
                  ? "判断正确！先用数据库 WHERE 过滤 ACL 与 Tombstone 状态，再让模型仅基于带 CITATION 锚点的事实生成；并且始终区分「静态结构审计分」与「真实模型抽样引用和业务线索」。"
                  : "注意隐患：先召回再用 Prompt 掩盖会在 Prompt 注入下泄露未授权草稿，而静态 Schema 分数也不能等同于真实商业排名承诺。"}
              </div>
            )}
          </div>
        </div>
      </Slide>
    </section>
  );
}
