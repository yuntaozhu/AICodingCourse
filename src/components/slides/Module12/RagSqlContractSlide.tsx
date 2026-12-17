import NarrativeAnchorSlide from "@/components/slides/common/NarrativeAnchorSlide";

/** lecture slideId: m12-rag-sql-loop-diff */
export default function RagSqlContractSlide() {
  return (
    <NarrativeAnchorSlide
      sourceKbModuleCode="M12"
      eyebrow="CONTRACT · set_config + RESTRICTIVE RLS"
      title="检索前强过滤契约：事务内租户绑定"
      compare={{
        leftTitle: "反模式",
        leftBody: "连接池全局 SET app.tenant；或依赖 BYPASSRLS 角色「方便调试」——多租户请求串线时静默越权。",
        rightTitle: "契约",
        rightBody: "事务内 set_config('app.current_tenant_id', $1, true)；策略 AS RESTRICTIVE；禁用池级全局 SET。",
      }}
      bullets={[
        "DoD：`SELECT …` 在错误 tenant 下必须空集；单元测试覆盖串租户用例。",
        "Agent 工具调用前先注入租户上下文，禁止「先搜再筛」。",
        "人拍板：哪些角色可 BYPASS（默认无人）。",
      ]}
      callout="可跑验真：npx tsc --noEmit && npm test -- --grep tenant-rls"
      calloutTone="good"
      gates={["intent", "verify"]}
      verifyHint="tenant-rls 单测全绿"
      humanDecide="BYPASS 与策略变更"
      footer="→ Lab 18：PGlite 同台对抗"
    />
  );
}
