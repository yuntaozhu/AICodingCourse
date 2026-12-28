import { z } from "zod";

export const ArticleArchetypeSchema = z.enum([
  "engineering",
  "frontier_research",
  "philosophy",
  "enterprise_strategy",
  "comparison",
  "postmortem",
  "playbook",
]);

export const OntologyEntityTypeSchema = z.enum([
  "question",
  "claim",
  "evidence",
  "mechanism",
  "parameter",
  "constraint",
]);

export const EpistemicStatusSchema = z.enum([
  "fact",
  "verified_experience",
  "hypothesis",
]);

export const OntologyPredicateSchema = z.enum([
  "causes",
  "constrains",
  "supports",
  "opposes",
  "trades_off",
  "depends_on",
]);

export const OntologyMetricPointSchema = z.object({
  label: z.string().min(1),
  value: z.number(),
  baseline: z.number().optional(),
  unit: z.string().optional(),
  category: z.string().optional(),
});

export const OntologyParameterTierSchema = z.object({
  label: z.string().min(1),
  value: z.number(),
  worksFor: z.string().min(1),
  cost: z.string().min(1),
  risk: z.string().min(1),
  action: z.string().min(1),
  isRecommended: z.boolean().optional(),
});

export const OntologyParameterSpecSchema = z.object({
  min: z.number(),
  max: z.number(),
  step: z.number().positive(),
  defaultValue: z.number(),
  unit: z.string().optional(),
  formulaSource: z.string().optional(),
  tiers: z.array(OntologyParameterTierSchema).optional(),
});

export const OntologyBoundariesSchema = z.object({
  premises: z.array(z.string()).default([]),
  stopsWorkingWhen: z.array(z.string()).default([]),
});

export const OntologyTensionPairSchema = z.object({
  id: z.string().min(1),
  leftLabel: z.string().min(1),
  leftDetail: z.string().min(1),
  rightLabel: z.string().min(1),
  rightDetail: z.string().min(1),
  resolution: z.string().optional(),
});

export const OntologyAblationControlSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  deltaLabel: z.string().min(1),
  effectSummary: z.string().min(1),
  targetEntityId: z.string().optional(),
});

export const OntologyEntitySchema = z.object({
  id: z.string().min(1),
  type: OntologyEntityTypeSchema,
  label: z.string().min(1),
  summary: z.string().min(1),
  epistemicStatus: EpistemicStatusSchema,
  layer: z.union([z.literal(0), z.literal(1), z.literal(2)]).default(0),
  metrics: z.array(OntologyMetricPointSchema).optional(),
  metricsSource: z.string().optional(),
  takeaway: z.string().optional(),
  parameterSpec: OntologyParameterSpecSchema.optional(),
  canonicalConceptId: z.string().optional(),
  supersedes: z.array(z.string()).optional(),
  sourceUrl: z.string().optional(),
});

export const OntologyRelationSchema = z.object({
  id: z.string().optional(),
  from: z.string().min(1),
  to: z.string().min(1),
  predicate: OntologyPredicateSchema,
  label: z.string().optional(),
  isFeedbackLoop: z.boolean().optional(),
  scenarioIds: z.array(z.string()).optional(),
});

export const OntologyScenarioSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  description: z.string().min(1),
  highlightEntityIds: z.array(z.string()).default([]),
  addedRelationIds: z.array(z.string()).default([]),
  brokenEntityIds: z.array(z.string()).default([]),
  guessPrompt: z.string().optional(),
  expectedBrokenId: z.string().optional(),
  contrastExplanation: z.string().optional(),
  repairActions: z.array(z.string()).optional(),
  parameterOverrides: z.record(z.string(), z.number()).optional(),
});

export const OntologyScrollyStepSchema = z.object({
  id: z.string().min(1),
  stepTitle: z.string().min(1),
  assertion: z.string().min(1),
  focusEntityIds: z.array(z.string()).min(1),
  scenarioId: z.string().optional(),
  lens: z.enum(["dag", "evidence", "diff"]).default("dag"),
});

export const OntologyScopeSchema = z.enum(["blog", "module", "course"]);

export const OntologyPillarTagSchema = z.enum(["law", "boundary", "base", "synthesis"]);

export const KnowledgeOntologySchema = z.object({
  version: z.string().default("2.0"),
  slug: z.string().min(1),
  scope: OntologyScopeSchema.default("blog"),
  pillarTag: OntologyPillarTagSchema.optional(),
  relatedModuleIds: z.array(z.string()).optional(),
  relatedCourseSlugs: z.array(z.string()).optional(),
  relatedBlogSlugs: z.array(z.string()).optional(),
  articleArchetype: ArticleArchetypeSchema.default("engineering"),
  thesis: z.string().min(1),
  boundaries: OntologyBoundariesSchema.optional(),
  supersedes: z.array(z.string()).optional(),
  entities: z.array(OntologyEntitySchema).min(1),
  relations: z.array(OntologyRelationSchema).default([]),
  scenarios: z.array(OntologyScenarioSchema).default([]),
  scrollytelling: z.array(OntologyScrollyStepSchema).default([]),
  tensionPairs: z.array(OntologyTensionPairSchema).optional(),
  ablationControls: z.array(OntologyAblationControlSchema).optional(),
});

export type OntologyScope = z.infer<typeof OntologyScopeSchema>;
export type OntologyPillarTag = z.infer<typeof OntologyPillarTagSchema>;

export type ArticleArchetype = z.infer<typeof ArticleArchetypeSchema>;
export type OntologyEntityType = z.infer<typeof OntologyEntityTypeSchema>;
export type EpistemicStatus = z.infer<typeof EpistemicStatusSchema>;
export type OntologyPredicate = z.infer<typeof OntologyPredicateSchema>;
export type OntologyMetricPoint = z.infer<typeof OntologyMetricPointSchema>;
export type OntologyParameterTier = z.infer<typeof OntologyParameterTierSchema>;
export type OntologyBoundaries = z.infer<typeof OntologyBoundariesSchema>;
export type OntologyTensionPair = z.infer<typeof OntologyTensionPairSchema>;
export type OntologyAblationControl = z.infer<typeof OntologyAblationControlSchema>;
export type OntologyEntity = z.infer<typeof OntologyEntitySchema>;
export type OntologyRelation = z.infer<typeof OntologyRelationSchema>;
export type OntologyScenario = z.infer<typeof OntologyScenarioSchema>;
export type OntologyScrollyStep = z.infer<typeof OntologyScrollyStepSchema>;
export type KnowledgeOntology = z.infer<typeof KnowledgeOntologySchema>;
