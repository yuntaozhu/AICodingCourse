import Module12Intro from "./Module12Intro";
import PostFilterLeakSlide from "./PostFilterLeakSlide";
import AclPrefilterPrincipleSlide from "./AclPrefilterPrincipleSlide";
import RagSqlContractSlide from "./RagSqlContractSlide";
import RuntimeKbSlide from "./RuntimeKbSlide";
import CitationReverseSlide from "./CitationReverseSlide";
import Module12LoopSlide from "./Module12LoopSlide";
import AgentLoopSlide from "./AgentLoopSlide";
import DualEvalPipelineSlide from "./DualEvalPipelineSlide";
import { Module12Quiz } from "@/components/ModuleQuizSlides";

/**
 * 顺序对齐 lectureTypes 五锚点 + Lab19 + Loop + Quiz：
 * 0 hook · 1 principle · 2 contract · 3 lab18 · 4 reverse · 5 loop · 6 lab19 · 7 dual-eval · 8 quiz
 */
export const Module12Slides = [
  PostFilterLeakSlide,
  AclPrefilterPrincipleSlide,
  RagSqlContractSlide,
  RuntimeKbSlide,
  CitationReverseSlide,
  Module12LoopSlide,
  AgentLoopSlide,
  DualEvalPipelineSlide,
  Module12Quiz,
];

/** 保留 Intro 供深链/备课引用（不进主序列，避免挤占锚点 offset） */
export { Module12Intro };
