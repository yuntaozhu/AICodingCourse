import { z } from "zod";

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

export const OntologyParameterSpecSchema = z.object({
  min: z.number(),
  max: z.number(),
  step: z.number().positive(),
  defaultValue: z.number(),
  unit: z.string().optional(),
});

export const OntologyEntitySchema = z.object({
  id: z.string().min(1),
  type: OntologyEntityTypeSchema,
  label: z.string().min(1),
  summary: z.string().min(1),
  epistemicStatus: EpistemicStatusSchema,
  layer: z.union([z.literal(0), z.literal(1), z.literal(2)]).default(0),
  metrics: z.array(OntologyMetricPointSchema).optional(),
  parameterSpec: OntologyParameterSpecSchema.optional(),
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

export const KnowledgeOntologySchema = z.object({
  version: z.string().default("1.0"),
  slug: z.string().min(1),
  thesis: z.string().min(1),
  entities: z.array(OntologyEntitySchema).min(1),
  relations: z.array(OntologyRelationSchema).default([]),
  scenarios: z.array(OntologyScenarioSchema).default([]),
  scrollytelling: z.array(OntologyScrollyStepSchema).default([]),
});

export type OntologyEntityType = z.infer<typeof OntologyEntityTypeSchema>;
export type EpistemicStatus = z.infer<typeof EpistemicStatusSchema>;
export type OntologyPredicate = z.infer<typeof OntologyPredicateSchema>;
export type OntologyMetricPoint = z.infer<typeof OntologyMetricPointSchema>;
export type OntologyEntity = z.infer<typeof OntologyEntitySchema>;
export type OntologyRelation = z.infer<typeof OntologyRelationSchema>;
export type OntologyScenario = z.infer<typeof OntologyScenarioSchema>;
export type OntologyScrollyStep = z.infer<typeof OntologyScrollyStepSchema>;
export type KnowledgeOntology = z.infer<typeof KnowledgeOntologySchema>;
