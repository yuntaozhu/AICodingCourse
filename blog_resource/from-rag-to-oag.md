---
title: From RAG to OAG
author: Ling Huang
author_url: "https://medium.com/@linghuang_76674"
published: 2026-09-14
source: Medium
source_url: "https://medium.com/@linghuang_76674/from-rag-to-oag-68e3ac807c29"
reading_time: 5 min read
---

# From RAG to OAG

**0. Naive RAG**

![](https://miro.medium.com/v2/1*p0GXqKNhvjwpYseDFO3bkw.png)

**1. Advanced RAG with Rerank**

![](https://miro.medium.com/v2/1*eC1Ka5J6x6fSmrVwecXBFw.png)

**2. ModularRAG**

![](https://miro.medium.com/v2/1*LXruGXvQA-O0L56Ayo6ZEA.png)

**3. AgenticRAG with Planning and Critique**

![](https://miro.medium.com/v2/1*DNLq5ZtGKpzRGZo6d1qR0A.png)

**4. Ontology Augmented Generation**

![](https://miro.medium.com/v2/1*AQJGbURDuEkrGR1p8GWKFA.png)

In this context, OAG (Ontology-Augmented Generation) utilizes an ontology as the “normative schema layer” for knowledge. It pre-defines the domain’s concepts (classes), the relationships between them, and the mandatory constraints or axioms (e.g., SHACL, OWL). Both retrieval and generation operate within this framework of “ontological discipline.”

In essence, OAG represents a convergence of the preceding five generations (building from premises to conclusion) and inherits key features from them:

Inheritance from GraphRAG (Dimension 3): An ontology is essentially a graph governed by constraints and prior knowledge — making it more standardized and cross-domain consistent than graphs extracted directly from raw text.

Inheritance from AgenticRAG (Dimension 4): The ontology provides a “semantic layer” or “operating system API” for the Agent, allowing it to operate within the ontology’s specifications (Chapter 73 of this book discusses the concept of the “semantic layer as the Agent’s operating system”).

Integration of RAG/Advanced/Modular RAG (Dimensions 0–2): Core capabilities such as chunk retrieval, re-ranking, and module orchestration remain foundational to OAG, though the retrieval units and generation constraints are reshaped by the ontology.

Introduction of Dimension 5 (Semantic Specification): Retrieval is restricted to task-relevant ontological subgraphs; text is linked back to concepts via OAKgrounding; generation is governed by SHACL/OWL constraints (e.g., constrained decoding via libraries like Outlines); and the ontology itself is capable of self-evolution.

![](https://miro.medium.com/v2/1*4fMBT6judXE_9o5CI8dV-g.png)

RAG addresses “knowledge currency/hallucinations,” GraphRAG tackles “global sense-making,” knowledge graphs/ontologies handle “structuring and reasoning,” and Agents manage “multi-step orchestration.” OAG addresses the intersection that none of the others resolve: in specialized domains demanding rigorous structure, strict rules, and robust traceability, it enables LLMs to grasp domain semantics, adhere to axiomatic constraints, and trace answers back to facts on a point-by-point basis. Rather than replacing any of the existing approaches, it builds upon them, propelling the “ontology” from a supporting role to center stage.

Thus, a comparison of these concepts can be summarized in the following table:

![](https://miro.medium.com/v2/1*pqf1ykmWzzpHdLCYaKtzfw.png)

However, as the field evolves, OAG is not a monolithic technology. It can be subdivided into three distinct practices; while they share a common underlying insight, their technical approaches, levels of maturity, and applicable use cases differ significantly. Conflating them is the most common error in current discussions regarding OAG.

OAG is not always good. For example in the following case under the OAG path, the LLM is downgraded to an intent translator.

![](https://miro.medium.com/v2/1*K6tfCzR49mqlen_wU8y8xg.png)

When should OAG be used?

The answer is: OAG is not a universal solution. It involves a trade-off, and the exchange is only worthwhile under specific conditions, as illustrated below:

![](https://miro.medium.com/v2/1*jqo_cc2OrJ0bflVlLrs-WQ.png)

Scenarios that appear high-value but rely on highly unreliable source data and completely implicit rules are the most likely to be mistakenly identified as prime candidates for OAG (precisely because of their high business value).

However, an ontology is an encoding of a pre-existing consensus on structure; if no such consensus exists, the ontology merely ossifies chaos into a schema, causing all subsequent reasoning to be built on shifting sands. For such scenarios, data governance and the formalization of rules should be prioritized over the implementation of OAG.

Furthermore, there are several risks that must be considered, which can be summarized into four points:

First, issues regarding the ontology supply chain. The OG-RAG paper itself acknowledges that “the primary bottleneck is the need for domain experts to create high-quality ontologies”; early-stage modeling for Palantir projects involves investments measured in millions of dollars per month. There is no OAG without an ontology, yet ontology construction and evolution are purely labor-intensive processes, they are not subject to Moore’s Law.

Second, ontology evolution and drift. Whenever business operations change, the schema becomes obsolete; an outdated ontology combined with a real-time LLM results in the confident output of an obsolete worldview. Practitioners in the “compression” camp explicitly acknowledge the need for “automated regression testing following ontology changes,” but this remains a conceptual direction rather than a mature mechanism.

Third, a philosophical rift regarding assumptions about the world. In closed-loop enterprise scenarios, the Closed-World Assumption (CWA) — where a lack of data implies “no” — holds true; however, in open scenarios (such as news, intelligence, or cross-organizational contexts), the Open-World Assumption (OWA) — where a lack of data implies “unknown” — is the correct approach. Yet, mainstream OAG implementations bet entirely on the CWA; if the assumption is mismatched, the system interprets “unknown” as “no,” a failure that can be fatal in risk control scenarios.

Fourth, vendor lock-in and migration costs. Once an ontology embodies operational realities and thousands of logical functions come to depend on it, the cost of switching platforms rises monotonically over time. It is both a capability and a shackle.
