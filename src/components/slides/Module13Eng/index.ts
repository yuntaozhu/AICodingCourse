import ProdAvalancheSlide from "./ProdAvalancheSlide";
import E2eArchitectureSlide from "./E2eArchitectureSlide";
import EvalOtelSlide from "./EvalOtelSlide";
import DualEvalChecklistSlide from "./DualEvalChecklistSlide";
import OidcChaosSlide from "./OidcChaosSlide";
import TypstHandoffSlide from "./TypstHandoffSlide";
import Module13EngLoopSlide from "./Module13EngLoopSlide";
import ProductionReadinessSlide from "./ProductionReadinessSlide";
import { Module13EngQuiz } from "@/components/ModuleQuizSlides";

/** 0 hook · 1 arch · 2 eval · 3 checklist · 4 oidc · 5 handoff · 6 loop · 7 readiness · 8 quiz */
export const Module13EngSlides = [
  ProdAvalancheSlide,
  E2eArchitectureSlide,
  EvalOtelSlide,
  DualEvalChecklistSlide,
  OidcChaosSlide,
  TypstHandoffSlide,
  Module13EngLoopSlide,
  ProductionReadinessSlide,
  Module13EngQuiz,
];
