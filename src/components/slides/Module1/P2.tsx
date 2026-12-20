import Slide from "@/components/Slide";
import SlideShell from "@/components/slides/common/SlideShell";
import SlideColumns from "@/components/slides/common/SlideColumns";
import { SlideBarChart } from "@/components/slides/common/SlideVisuals";
import { slideLayout, slideType } from "@/components/slides/slideTypography";

export default function P2() {
  return (
    <Slide notes="大模型越来越强，单次问答已经很难翻车。真正的分水岭在于：一旦需要连续处理 50 份文件、死守同一套红线并保留可审计证据，聊天框立刻失效。">
      <SlideShell className="max-w-6xl mx-auto justify-center">
        <h2 className={`${slideType.title} text-gemini-cyan italic`}>
          强模型时代的分水岭：聊天框 vs 代码控制面
        </h2>
        <SlideColumns>
          <div className={slideLayout.stack}>
            <p className={slideType.body}>
              单次问答强模型几乎都能答对，但真实工作需要的是「连续跑 50 份资料、严格遵守红线、输出可复核档案」。同一套 4 格控制面蓝图（Intent / Context / Guardrails / DoD）可跨领域复用：
            </p>
            <ul className={`space-y-2 ${slideType.body}`}>
              <li className="flex items-start gap-2.5">
                <span className="text-gemini-cyan font-mono">01</span>
                <span>
                  <strong className="text-white">案例 A · 企业 GEO 事实质检台：</strong>
                  30 秒扫描 20 份产品手册与官网页面，自动揪出参数/价格口径冲突并生成体检报告
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="text-gemini-cyan font-mono">02</span>
                <span>
                  <strong className="text-white">案例 B · 数理建模敏感性沙盒：</strong>
                  用确定性脚本跑通 100 组参数组合，自动绘制边界曲线，替代靠聊天拍脑袋估算
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="text-gemini-cyan font-mono">03</span>
                <span>
                  <strong className="text-white">资产留存与进阶衔接：</strong>
                  实验结束一键存入「我的知识库（Vault）」，随后无缝衔接 M2 上下文治理与 M3 正式交付
                </span>
              </li>
            </ul>
          </div>
          <div className={`${slideLayout.card} border-gemini-purple/35`}>
            <div className={`${slideType.eyebrow} font-mono text-gemini-purple tracking-wider mb-2`}>
              4 格控制面蓝图 · 跨领域通用模板
            </div>
            <pre className={`${slideType.code} text-slate-200 whitespace-pre-wrap`}>{`# Intent:
批量核验 20 份对外产品文档，输出口径冲突清单
（或：对定价/排期模型执行 100 组参数敏感性扫描）

# Context:
- raw/ 原始权威手册与公开口径基线
- wiki/INDEX.md 结构化知识索引

# Guardrails:
- 严禁编造未出现的参数或引用过期公告
- 数值计算由确定性脚本执行，禁止模型心算估算

# DoD (验收门禁):
- kb-lint 0 broken links · 自动校验脚本全绿通过`}</pre>
          </div>
        </SlideColumns>
        <SlideBarChart
          title="连续处理 50 份文档 · 口径一致性与可复现度对比（教学基准模型）"
          items={[
            {
              label: "纯聊天框手动复制粘贴 50 次",
              value: 35,
              displayValue: "约 35% 口径一致 · 无法自动留痕",
              accent: "rose",
            },
            {
              label: "4 格控制面蓝图 + 确定性校验脚本",
              value: 100,
              displayValue: "100% 红线校验 · 秒级复现审计",
              accent: "emerald",
            },
          ]}
        />
      </SlideShell>
    </Slide>
  );
}
