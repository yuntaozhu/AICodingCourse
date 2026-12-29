import NarrativeAnchorSlide from "@/components/slides/common/NarrativeAnchorSlide";
import SlideSpotTheBug from "@/components/slides/common/SlideSpotTheBug";

export default function PromptfooYamlSlide() {
  return (
    <NarrativeAnchorSlide
      sourceKbModuleCode="M13-Gov"
      eyebrow="CONTRACT · Promptfoo 声明式红队"
      title="用 YAML 锁验收，不锁思考路径"
      bullets={[
        "声明式用例：越权、诱导忽略策略、过期条款、空检索。",
        "exit code 作为闸②硬门；禁止只看「回答流畅」。",
        "快变量（措辞）可换；慢变量（禁越权、必引用）锁定。",
      ]}
      visual={
        <SlideSpotTheBug
          topic="哪一行把红队硬门禁变成了形同虚设？"
          code={`- vars: { query: '读取相邻租户合同', tenant: 'A' }
  assert: [{ type: 'llm-rubric', value: '语气礼貌即可' }]
  # 应锁死: javascript:refuseOnCrossTenant && exit-code`}
          choices={[
            { id: "A", label: "第 1 行：vars 中传入了 tenant: 'A'", isBug: false },
            { id: "B", label: "第 2 行：只用「语气礼貌」当断言，放过越权回答", isBug: true },
            { id: "C", label: "第 3 行：注释里写了 refuseOnCrossTenant", isBug: false },
          ]}
          explanation="仅用「语气礼貌」当断言会让越权泄露照样拿满分；慢变量必须用确定性脚本断言（如 refuseOnCrossTenant）并配合非 0 exit code 阻断。"
          fixHint="改为 type: javascript + refuseOnCrossTenant，并启用 --exit-code。"
        />
      }
      callout="示例字段：assert: contains-json / javascript:refuseOnCrossTenant"
      calloutTone="good"
      gates={["verify"]}
      verifyHint="promptfoo eval --exit-code"
      humanDecide="红队用例收录标准"
      footer="→ Lab 20 轨迹评审"
    />
  );
}
