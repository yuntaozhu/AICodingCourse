import NarrativeAnchorSlide from "@/components/slides/common/NarrativeAnchorSlide";
import SlideBeforeAfterDiff from "@/components/slides/common/SlideBeforeAfterDiff";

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
      visual={
        <SlideBeforeAfterDiff
          badTitle="反模式：池级 SET + BYPASSRLS"
          goodTitle="契约：事务内绑定 + RESTRICTIVE"
          badCode={`await pool.query("SET app.tenant = '" + tid + "'");
// 连接归还池后残留租户，下个请求静默串线`}
          goodCode={`await tx.query(
  "SELECT set_config('app.current_tenant_id', $1, true)",
  [tenantId]
); // 仅当前事务有效，配合 AS RESTRICTIVE`}
          terminalCommand="npm test -- --grep tenant-rls"
          terminalResult="PASS: 错误租户查询返回 0 行"
        />
      }
      callout="可跑验真：npx tsc --noEmit && npm test -- --grep tenant-rls"
      calloutTone="good"
      gates={["intent", "verify"]}
      verifyHint="tenant-rls 单测全绿"
      humanDecide="BYPASS 与策略变更"
      footer="→ Lab 18：PGlite 同台对抗"
    />
  );
}
