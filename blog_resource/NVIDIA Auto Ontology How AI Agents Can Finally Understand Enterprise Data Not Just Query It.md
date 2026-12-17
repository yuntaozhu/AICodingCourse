[Nvidia](https://medium.com/tag/nvidia?source=post_page---header_tags--37244590876d------------------------------------------)

[Ontology](https://medium.com/tag/ontology?source=post_page---header_tags--37244590876d------------------------------------------)

[Nl2sql](https://medium.com/tag/nl-2-sql?source=post_page---header_tags--37244590876d------------------------------------------)

[Auto Ontology](https://medium.com/tag/auto-ontology?source=post_page---header_tags--37244590876d------------------------------------------)

[Agentic Ai](https://medium.com/tag/agentic-ai?source=post_page---header_tags--37244590876d------------------------------------------)

NVIDIA Auto Ontology: How AI Agents Can Finally Understand Enterprise Data, Not Just Query It
=============================================================================================

[![DhanushKumar](https://miro.medium.com/v2/resize:fill:64:64/1*-e2O4fDCA-W4cqGQ1IpOaQ.jpeg)](https://medium.com/@danushidk507?source=post_page---byline--37244590876d------------------------------------------)

[DhanushKumar](https://medium.com/@danushidk507?source=post_page---byline--37244590876d------------------------------------------)

20 min read

·

Nov 29, 2026

[nameless link](https://medium.com/m/signin?actionUrl=https%3A%2F%2Fmedium.com%2F_%2Fvote%2Fp%2F37244590876d&operation=register&redirect=https%3A%2F%2Fmedium.com%2F%40danushidk507%2Fnvidia-auto-ontology-how-ai-agents-can-finally-understand-enterprise-data-not-just-query-it-37244590876d&user=DhanushKumar&userId=bef30f7c46ed&source=---header_actions--37244590876d---------------------clap_footer---------------------)

--

[nameless link](https://medium.com/m/signin?actionUrl=https%3A%2F%2Fmedium.com%2F_%2Frepost%2Fp%2F37244590876d&operation=register&redirect=https%3A%2F%2Fmedium.com%2F%40danushidk507%2Fnvidia-auto-ontology-how-ai-agents-can-finally-understand-enterprise-data-not-just-query-it-37244590876d&user=DhanushKumar&userId=bef30f7c46ed&source=---header_actions--37244590876d---------------------repost_header---------------------)

[nameless link](https://medium.com/m/signin?actionUrl=https%3A%2F%2Fmedium.com%2F_%2Fbookmark%2Fp%2F37244590876d&operation=register&redirect=https%3A%2F%2Fmedium.com%2F%40danushidk507%2Fnvidia-auto-ontology-how-ai-agents-can-finally-understand-enterprise-data-not-just-query-it-37244590876d&source=---header_actions--37244590876d---------------------bookmark_footer---------------------)

Listen

Share

_An application-first guide to semantic knowledge, trustworthy analytics, real-world business workflows, and agentic AI — without getting buried in framework code._

_Research basis: NVIDIA Auto Ontology public repository and architecture documentation, reviewed November 24, 2026. All company stories and numbers below are fictional illustrations, not published NVIDIA customer deployments or benchmark results._

![captionless image](https://miro.medium.com/v2/resize:fit:1400/format:webp/1*ypDGfMRF7fl3FWy8djKKtA.png)

**The problem isn’t that AI cannot write SQL. It’s that AI doesn’t know what the business means.**

Imagine you work at an online retailer called **Northstar Commerce**. Its engineering team maintains a warehouse with hundreds of tables. Orders live in PostgreSQL, customer information is replicated into Snowflake, payment events arrive from another system, and finance has a collection of carefully reviewed SQL reports. Every database is operational, and an LLM can generate technically valid SQL against many of these tables.

The CEO asks a simple question: **“How much revenue did we make last month?”**

An ordinary text-to-SQL chatbot discovers an `orders` table, finds `order_amount`, and produces `SUM(order_amount)`. The SQL executes. A number appears. Everyone is happy — until finance explains that canceled orders are included, refunds have not been deducted, and some orders are counted twice because of a join to order items.

The chatbot’s problem was not syntax. It never knew the approved definition of **net revenue**, the row-level identity of an order, which date counts as a sale, how payments differ from orders, or which tables may safely be joined.

This is the problem NVIDIA **Auto Ontology** is designed to address. It builds a semantic layer from enterprise metadata and lets people review the result. That layer connects **business language to physical data, relationships, and reusable calculations**. Agents can use the shared meanings instead of reconstructing them from raw table names each time.

The key shift is from **“Can the model query our database?”** to **“Can the application prove that its query means what the user asked?”**

The official project describes a lifecycle of discovering **semantic concepts, grounding questions, validating drafts, exposing meaning through APIs and MCP, and improving the model through certified corrections**. This is not a substitute for business review, and the presence of an ontology does not make every result correct. It is a practical foundation for making enterprise AI more reliable.

### First, understand what an ontology is in a real application

“Ontology” sounds academic, but the idea is straightforward. It is a structured description of **things a business cares about, what they mean, how they relate, and where to find the evidence for them**.

At Northstar Commerce, people discuss customers, purchases, shipments, returns, and revenue. Databases contain technical objects such as `cust_master`, `order_header`, `order_line`, `refund_txn`, and `payment_events`. An ontology connects the two vocabularies.

Consider the business concept **Customer**. It should have an understandable description, possible synonyms such as _buyer_, physical mappings to a customer identifier and profile attributes, and relationships to orders. **Net Revenue** is different: it is a calculated measure, so it needs an approved expression, a reporting period, currency, refund treatment, and a rule about which records count. These are not interchangeable objects, even if an LLM embeds their descriptions into the same vector index.

Think of the ontology as a carefully maintained **map of meaning**. A map does not contain every transaction. It tells the application which source represents a concept, what an edge between two concepts means, and how an answer should be computed. The underlying database still stores and processes the actual business records.

**Ontology versus database schema**

A schema says that `orders.customer_id` is a string and `orders.total_amount` is numeric. The ontology can express that the first identifies the customer who placed an order and that the second may represent gross order value rather than recognized revenue. **The schema describes _storage_; the ontology describes _meaning and allowed interpretation_.**

**Ontology versus business glossary**

A glossary defines terms in words. An ontology additionally **connects terms to database columns, relationships, and reusable SQL calculations.** A glossary entry saying “active customer is someone who bought recently” is insufficient unless the application knows what “bought,” “recently,” and “customer” correspond to in the data.

**Ontology versus knowledge graph**

A knowledge graph represents **entities and relationships as connected structures.** An ontology supplies the **conceptual vocabulary and constraints that make those connections meaningful.** In this project, the semantic structures are stored in PostgreSQL alongside catalog records, with embeddings in pgvector. Do not assume that adopting Auto Ontology automatically deploys an _RDF triple store, SPARQL engine, Neo4j, or OWL reasoner._ Those are related technologies, but they are not required to understand this application’s core architecture.

**Ontology versus RAG**

Ordinary retrieval-augmented generation often finds text passages similar to a question. That helps answer questions about policies and documents, but it may not be enough for **calculating** an auditable number from live data. Semantic retrieval can discover a certified calculation, the appropriate database columns, and the valid join path. The agent then executes a query against the live source. In many enterprise applications, document RAG and semantic ontology retrieval should work together rather than compete.

**The application architecture: two connected journeys**

It is easiest to understand Auto Ontology as two flows that happen at different times.

**Journey A: Build and govern shared meaning.** An organization connects source databases, ingests metadata, profiles selected values, identifies possible concepts and relationships, generates semantic descriptions, adds embeddings, and reviews the resulting definitions. This is a _preparation and governance workflow._ It can recur as datasets change.

**Journey B: Answer a business question.** An employee or agent asks a question. The application retrieves the relevant semantic definitions, reasons about tables and joins, constructs a query, checks the query against what was retrieved and the catalog, executes it against the source, and returns results with SQL for inspection.

```
                     PREPARATION / GOVERNANCE
PostgreSQL ─┐
Snowflake  ─┼──> Metadata ingestion ──> Profiling ──> Ontology draft
Databricks ─┘                                            │
                                                        ▼
                                           Human review and certification
                                                        │
                                                        ▼
                                         Semantic catalog + embeddings
                                              PostgreSQL / pgvector
                                                        │
                     QUESTION / ANSWER                  │
                                                        ▼
Employee / AI agent ──> MCP or REST ──> Semantic retrieval
                                             │
                                             ▼
                                Reason about business intent
                                             │
                                             ▼
                           Validate and execute source SQL
                                             │
                                             ▼
                           Answer + query + supporting rows
```

These flows are separated for an important reason. Inferring meaning from a 500-table warehouse on every question would be slow, costly, inconsistent, and difficult to audit. A **reusable semantic layer allows multiple applications and agents to use a shared set of reviewed concepts.**

The repository provides a Next.js interface and API gateway, Python backend and ingestion service, PostgreSQL plus pgvector, configurable model endpoints, and a separate MCP server. NVIDIA NIM is supported, and the project also documents configurable OpenAI-compatible model endpoints. Kubernetes and Docker Compose are deployment options. This is infrastructure for the workflows described here, not the main value proposition.

**Scenario one: A retail executive asks a revenue question**

Let’s follow a realistic business request end to end.Northstar Commerce has these conceptual datasets:

```
customers(customer_id, signup_date, country)
orders(order_id, customer_id, placed_at, status, gross_amount)
order_items(order_id, product_id, quantity, price)
refunds(refund_id, order_id, refunded_at, amount)
payments(payment_id, order_id, captured_at, captured_amount)
```

The finance department defines **Net Sales** as the value of eligible completed orders minus approved refunds attributed to those orders. A separate financial statement may define **recognized revenue** differently, for example by fulfillment or accounting recognition date. Those distinctions matter; an ontology cannot decide accounting policy on its own.

### Before the first question: onboarding the data

The data engineer connects the order database and warehouse with read-only credentials. Auto Ontology reads available _tables, columns, keys, and metadata_. Where permitted, it samples values to understand patterns such as _order statuses and date formats_. The ingestion system can build embeddings so semantically related concepts are discoverable even when physical names are obscure.

At this point, it has **evidence**, not unquestionable truth. For example, a column called `cust_id` could be a customer ID, a customer-support ticket ID, or something domain-specific. A model may suggest its meaning, but the data owner should verify it.

**Creating an initial semantic understanding**

During semantic compilation, the system proposes terms such as Customer, Order, Payment, and Refund. It maps _suitable columns to these concepts and seeks valid relationships, including links not declared as database foreign keys._ It can use _sample-value comparisons and SQL join_ checks to support relationship proposals.

The critical distinction is **suggestion versus certification**. A successful sample join does not prove global referential integrity, cardinality, or business meaning. The team must confirm that each Order belongs to one Customer, that payments may contain several events per Order, and that refunds can be partial or repeated.

A finance analyst then defines or approves the Net Sales calculation. A reviewed SQL attribute can hold the reusable expression. The team tests edge cases: fully refunded orders, multiple refunds, mixed currencies, canceled orders, and orders with multiple item rows.

**The user finally asks: “What were net sales in October?”**

The agent does not need to dump the entire warehouse schema into its prompt. It can retrieve the term Net Sales, its approved SQL definition, the relevant Order and Refund mappings, and permitted relationships. It then constructs a query whose logic matches the definition. The result is executed against the connected source, not fabricated by the LLM.

For illustration, suppose gross eligible sales were $1.25 million and attributable refunds were $90,000. The computed net sales would be **$1.16 million**. These numbers are fictional. What matters is that the answer can be traced back to a specific rule, source records, and SQL, rather than just to the model’s confidence.

A sensible user-facing answer would also disclose the time basis, currency, exclusions, refresh status, and whether data was truncated. If the approved metric is missing, the application should surface that gap rather than silently invent a definition.

**Why this matters**

Finance gets consistency. The executive gets self-service analytics. Engineering no longer needs to manually map every question to tables. The agent gets grounded context it can reuse. Importantly, correctness still depends on source quality and governed metric definitions — not simply on having an ontology installed.

**Scenario two: Different teams disagree about “active customers”**

The marketing team calls a customer “active” if they logged in during the last 30 days. Sales uses “made a purchase in the last 90 days.” Support uses “has an open case.” All three definitions are reasonable within their functions, but they answer different questions.

Without an explicit semantic layer, an LLM may retrieve a column called `is_active` and accidentally apply marketing's meaning to a sales question. Worse, two agents can answer identical-sounding questions with different definitions.

Auto Ontology can help surface terms, synonyms, column mappings, and named calculations in a shared catalog. The correct implementation is **not** to collapse three definitions into one generic Active Customer. The data governance team should define unambiguous concepts such as _Marketing Active Customer_, _Purchasing Customer_, and _Support Engaged Customer_, each with its population and time-window rules.

When an account manager asks “How many active customers did we have?”, an application can use its role and conversation context to choose a known definition only when that context is sufficient. If the ambiguity is material, the surrounding application should ask which definition is intended. The current built-in ReAct answering loop is not itself a guarantee that clarification will be requested; its documented behavior does not include a dedicated clarification exchange. An orchestration layer can add that user interaction before calling the query tool.

This scenario illustrates one of the most valuable applications: **semantic alignment across departments**, without pretending that legitimate differences in business meaning do not exist.

**Scenario three: A banking analytics assistant investigates payment failures**

A bank’s operations team wants an AI assistant that answers: **“Why did UPI payment success rates drop yesterday?”**

The organization has transaction attempts, status events, bank-response codes, merchant categories, and payment processor logs. One table stores each payment attempt; another stores several status updates per attempt. If the assistant joins them naively, one attempted payment appears multiple times, and the denominator becomes wrong.

A semantic model can distinguish **payment attempt**, **payment event**, **settled transaction**, and **failed transaction**. It can record that success rate is successful unique attempts divided by eligible unique attempts, not simply successful event rows divided by all event rows. It can represent valid joins and map `response_code` to a documented operational meaning.

With this context, a question-answering agent can calculate failure rates by bank, hour, or channel and produce supporting SQL. An incident-response workflow could then combine that result with separate observability tools to identify correlation with a bank timeout, network degradation, or a deployment.

**Where Auto Ontology ends:** It does not by itself perform end-to-end _distributed tracing, causal diagnosis, payment reversal, fraud blocking, or incident remediation._ Those are additional operational capabilities that must be connected and authorized. Its contribution is a trustworthy, reusable map of the transactional data that the wider agent uses.

For regulated systems, the design should enforce _row-level access, sensitive-data handling, audit logs, protected credentials, and approval for consequential actions._ A semantic label or PII tag should not be mistaken for a complete authorization control.

**Scenario four: Healthcare operations across disconnected systems**

A hospital network may keep appointment schedules in one database, laboratory orders in another, billing in a warehouse, and staff allocation elsewhere. The operations director asks: **“Which clinics have the longest appointment-to-result turnaround, and how has it changed this quarter?”**

To answer correctly, the application needs to define when the turnaround clock starts, which laboratory result completes an encounter, how canceled tests are handled, and whether the measurement is a median, mean, or percentile. It also needs to connect encounters, appointments, labs, and clinic identities without accidentally joining unrelated patient records.

An ontology can document these _meanings and mappings_. A _retrieval-and-query agent_ could find the correct event timestamps and compute operational statistics while using aggregate outputs designed to avoid unnecessary exposure of patient information.

This is a **plausible application architecture**, not a claim that Auto Ontology is certified for medical use. Healthcare deployments require explicit privacy and compliance review, access controls, minimum-necessary-data policies, clinical validation, and human accountability. A generated business definition cannot establish medical safety or regulatory compliance. Clinical advice or treatment decisions need systems and processes beyond semantic analytics.

The lesson is that ontology-backed analysis can help different source systems speak a consistent operational language, but sensitive applications need far more than semantic correctness.

### What each functionality actually enables in applications

**Metadata discovery means an enterprise assistant can find data without hard-coded table names**

The application scans available database objects and builds a catalog. When a business user says “_customer retention,_” the relevant dataset might be named `cust_txn_hist_v2`. Metadata descriptions and embeddings make it possible to bridge the vocabulary gap. This helps organizations with large, changing warehouses where manually writing a routing rule for each question does not scale.

**Value profiling means names are interpreted with supporting evidence**

A status column with values such as `SHIPPED`, `RETURNED`, and `CANCELLED` offers more context than the name `status` alone. Profiling can help identify date notation, likely identifiers, and low-cardinality categories. It is useful when databases have poor documentation. Samples remain imperfect, however, and can expose sensitive information if the data boundary is not carefully designed.

**Term generation creates reusable business vocabulary**

A generated term is the beginning of a shared explanation, not merely an attractive label. Once reviewed, that term can be reused in BI, agentic chat, dataset discovery, data quality checks, and model evaluation. A new employee need not know that “Purchase Order” comes from `po_hdr` in one warehouse and `orders_purchase` in another.

**Relationship discovery helps avoid incorrect joins**

Understanding whether two tables have a valid relation matters more than finding similarly named columns. The implementation can use declared keys, model suggestions, embeddings, and data checks to build candidate semantic relationships. Business validation must still examine one-to-many relationships, duplicates, null keys, cross-system IDs, and temporal validity.

**SQL attributes encode reusable calculations**

A **SQL attribute** can express a reviewed **business calculation or a useful derived field.** For example, _Order Margin_ must define its numerator, cost treatment, currency, time basis, and valid grouping level. Once approved, an agent can retrieve that calculation instead of inventing a different one for each user.

The repository can also **propose SQL attributes from query history, which is valuable for discovering common analytical logic**. But proposal is not proof of certification: in the reviewed architecture documentation, the history-based ranking is not yet frequency-ranked as intended and uses the first matching expressions found. Treat generated expressions as candidates for human testing.

**Embeddings enable semantic search, not semantic truth**

An embedding allows the application to **find a concept even when the question uses different phrasing**. This is ideal for candidate discovery, but similarity can also connect concepts that must remain distinct, such as _booked revenue_ and _recognized revenue_. Therefore embeddings should narrow the search space, while explicit definitions and validations determine which answer is acceptable.

**Certification is the trust workflow**

Data owners can review **terms and attributes and mark them as reviewed.** In the current documented implementation, certification labels help humans recognize reviewed content; certification is not itself a hard retrieval filter that guarantees an agent will only see certified concepts. Production teams that require strictly certified-only answers should add an explicit policy check.

**Import and export protect existing semantic investments**

An organization that already invested in a _data dictionary or semantic model_ should not need to start from scratch. Auto Ontology documents an Apache Ossie YAML interchange path so semantic structures can be _imported and exported._ This makes portability and migration more realistic, although model compatibility, fidelity, and replacement behavior should be tested before using imports on a live environment.

**PII detection supports discovery of sensitive data**

The project contains an optional workflow that tags potentially personally identifiable information using rules and model classification. That is useful for catalog review and governance triage. It is not equivalent to field-level encryption, automatic anonymization, or a comprehensive data-loss prevention system. Human review and enforcement must be implemented separately.

**MCP makes the semantic layer accessible to multiple agents**

An enterprise may already use Cursor, Claude Desktop, or a custom agent framework. The MCP server offers read-only tools to inspect terms, check readiness, check answerability, and ask natural-language questions. Instead of teaching each agent the entire database schema, applications can call the same governed semantic service. The MCP layer operates **through the authenticated public API and acts with the permissions of the signed-in user.**

**Optional prediction support extends beyond descriptive questions**

The architecture includes an optional integration with **KumoRFM for prediction-related questions** when the service is configured. This is distinct from standard text-to-SQL: a predictive query is not the same as a historical aggregation, and any forecast requires its own validation. The integration should not be treated as a built-in, universally available forecasting capability without the optional service.

**What happens when an AI agent receives a question?**

Suppose a business user asks: **“Which customer segments had the biggest decline in repeat purchasing this quarter?”**

The outer application might first check whether the deployment is ready and whether its semantic layer covers concepts such as Customer Segment, Repeat Purchase, and Quarter. The MCP interface provides `check_readiness`, `search_terms`, `check_answerable`, and `ask_question` for such workflows.

Inside Auto Ontology, the currently documented answering flow is a **ReAct-style, model-directed tool loop**. The reasoning model can retrieve semantic concepts, inspect relevant mappings and join paths, construct SQL, run bounded source queries, inspect errors, and submit a final response. The backend validates table and column names against its catalog and constrains execution to tables that semantic retrieval introduced. It returns query information that users or applications can audit.

A useful conceptual sequence is:

```
Question
   ↓
Understand the requested measure, entities, grouping, time period
   ↓
Retrieve semantic concepts and permitted source mappings
   ↓
Identify correct grain, filters, and join paths
   ↓
Build SQL using retrieved definitions
   ↓
Validate names / access context / query execution
   ↓
Run against the connected database
   ↓
Inspect results and failures; revise if necessary
   ↓
Return answer, SQL, rows, and explanation
```

A follow-up like “What about enterprise customers only?” may also require conversation context to turn the follow-up into a complete question. The application’s conversational gateway handles context for the supported chat flow; the semantic ontology itself is not a general-purpose long-term conversation memory.

This is categorically different from **placing all warehouse DDL into a giant prompt**. The agent retrieves only the relevant context and can reuse controlled business definitions. However, its generated SQL still needs execution-time safeguards and output verification.

The repository’s architecture documentation should be treated as the authority for current orchestration. It describes the newer ReAct answering path, rather than requiring readers to understand an older multi-node workflow as the definitive runtime.

### How Auto Ontology fits into an enterprise RAG application

Consider an internal corporate copilot that answers both policy questions and live financial questions.

A user asks, “According to our policy, which product refunds are allowed, and how many refunds exceeded the expected processing time last month?”

The first half is a **document question**. A document-RAG system should retrieve the approved refund policy, its effective date, and the passages defining response-time expectations. The second half is a **structured-data question**. The semantic layer should identify Refund, Request Time, Completion Time, and the correct set of eligible records. A query engine should calculate how many requests crossed the approved threshold.

A coordinator agent could combine the policy evidence with the computed statistics and cite both sources. This is an integration pattern, not a claim that Auto Ontology itself crawls enterprise policies, stores document chunks, or provides a complete multimodal RAG platform.

The strongest design respects the strengths of each knowledge source: document retrieval for what the organization **says**, semantic analytics for what the data **shows**, and a policy layer for what actions the agent **may take**.

**How this changes multi-agent system design**

In a typical multi-agent architecture, a planner decomposes questions, retrieval agents locate context, SQL agents query databases, and response agents write summaries. Without shared semantic definitions, these agents can develop contradictory assumptions.

Suppose a Finance Agent uses _sales_ to mean captured payments, while a Marketing Agent uses _sales_ to mean submitted orders. When a supervisor merges the outputs, the figures disagree. Sharing an ontology allows both agents to discover which measures exist and when they should be used. The semantic layer becomes common infrastructure rather than a long prompt duplicated across every agent.

```
                   Enterprise AI Assistant
                            │
                      Coordinator
                    /       |       \
             Finance     Marketing   Operations
              Agent       Agent        Agent
                    \       |       /
                      MCP / API
                            │
                 NVIDIA Auto Ontology
                 Shared business meaning
                            │
                 Connected source databases
```

In such a deployment, the outer coordinator remains responsible for agent selection, workflow state, cross-source evidence reconciliation, permissions, and user approvals. Auto Ontology provides semantic discovery and grounded querying. It does not replace an entire agent harness, workflow engine, or organization-wide policy system.

Because MCP tools are read-only, any workflow that creates or changes semantic definitions belongs in a separate authenticated management path. Writes to business systems such as issuing refunds or updating supplier orders require their own explicitly approved tools and controls.

**What does “real time” actually mean here?**

A frequent misunderstanding is that connecting an AI application to a database automatically makes its knowledge real time.

Auto Ontology’s semantic catalog and the source database are different things. The semantic layer is built and refreshed through ingestion and compilation. The **actual numbers** for a user question can be computed from the live connected source at query execution time. This gives reasonably current analytical answers **if the source itself is current, connections work, and query permissions allow access**.

But an ontology refresh is not continuous event streaming. A newly created table or changed business definition may remain undiscovered until ingestion and compilation run. The documented compilation process is enabled explicitly and supports periodic and on-demand execution; it does not guarantee instant discovery of every data change.

Consider a logistics dashboard that refreshes shipment status every minute. If data arrives in the warehouse every 15 minutes, the ontology cannot produce a genuinely minute-accurate result regardless of model speed. The system should disclose the last warehouse ingestion time and the query time separately.

For a production design, distinguish **source freshness**, **catalog freshness**, **semantic definition freshness**, and **answer generation time**. These are four different operational measurements.

**A realistic implementation plan for an organization**

For a proof of concept, start with a tightly scoped business domain rather than the full enterprise warehouse. At Northstar Commerce, a strong first scope is _orders, customers, refunds, and net sales_. Select three to five representative questions and agree on expected answers with finance before configuring the AI tool.

Next, provision the Auto Ontology services and connect a read-only database role. Keep the public web/API gateway separate from the internal Python backend and ingestion endpoints. Configure the model provider, embeddings, application authentication, and database credential management. If the organization handles sensitive data, decide whether profiling and model requests are permitted to transmit sampled values to an external model provider.

Then ingest the catalog and enable semantic compilation. Review proposed terms, foreign keys, join directions, column meanings, and calculations. Import existing definitions where available. Certification should follow demonstrated correctness, not simply the fact that the generated term sounds reasonable.

Run a question-driven acceptance exercise. Ask the same revenue question with different wording; check canceled orders, multiple partial refunds, and duplicate order items. Test whether the assistant fails safely when the required term or datasource is missing. Compare its SQL outputs against a reviewed reference query and reconcile every numerical difference.

Only after the core domain passes should it be exposed through web chat, an internal REST client, or the MCP interface. Expand source coverage incrementally, monitor unresolved ambiguities, and give business owners a process for changing definitions with versioned evidence.

A useful deployment progression is **local evaluation → isolated staging → limited read-only pilot → production rollout**. This is a recommended engineering process, not an automatic lifecycle supplied by the project.

**Scalability, cost, and observability**

At enterprise scale, two resource patterns are fundamentally different. Building the ontology consumes catalog queries, sample scans, embedding requests, and reasoning-model calls. Serving user questions consumes retrieval, repeated reasoning calls, source SQL execution, and result formatting. The team should meter them separately.

For ingestion, monitor tables and columns processed, compilation success rates, latency per dataset, inferred relationships awaiting approval, embedding throughput, and model token consumption. For question answering, capture latency distributions, tool iterations, database execution time, token use, retries, refusal rates, and failures by datasource. Log the identities of referenced terms and the SQL fingerprint, but avoid logging raw confidential result rows or secret-bearing prompts.

Horizontal scaling is possible at the service level, but it must be planned with connection pools, PostgreSQL capacity, migrations, scheduler coordination, and source-database concurrency limits. More workers cannot fix an overloaded warehouse or a model endpoint with strict throughput quotas. Agentic multi-step queries also create latency amplification: one user question may involve several retrieval and model calls.

Evaluation should distinguish **SQL validity**, **execution success**, **answer correctness**, **business meaning correctness**, **permission compliance**, and **evidence quality**. A query returning ten rows instead of an error is not automatically a correct answer. This distinction should drive regression tests whenever semantic definitions or model versions change.

**Practical limitations and architectural trade-offs**

Auto Ontology reduces manual modeling effort, but auto-generated meanings are drafts. Inferred relationships can be wrong, especially in dirty data, composite identities, temporal joins, and denormalized warehouse schemas. Human review remains necessary for high-impact metrics.

Its main application strength is structured enterprise data and semantic analytics. It is not, by itself, a universal PDF ingestion pipeline, a causal reasoning engine, a transactional automation system, an RDF/OWL reasoner, or an autonomous governance authority.

The current ReAct answering path benefits from flexible tool selection and context retrieval, but flexibility comes with costs: multiple model calls, non-deterministic reasoning choices, and the need to check outputs. Its schema and execution checks are useful, but they cannot replace business-specific numerical tests. In addition, limits on retrieved tables, returned rows, and tool calls mean some very broad analytical questions may be incomplete or refused.

Not every enterprise needs the full platform. A single database with five well-documented tables may be better served by a small, manually reviewed semantic model and parameterized queries. Auto Ontology becomes more attractive as the number of datasets, departments, business definitions, and agent applications increases.

**What does a successful deployment look like?**

Return to Northstar Commerce. The goal is not to show a chatbot that can answer an impressive demo question. The goal is a repeatable operating model: finance reviews the revenue definition once, data engineering maintains the mappings, the semantic service makes the definition discoverable, and several approved agents reuse it consistently.

When a new `refund_adjustments` table is introduced, the catalog and business owners review whether it changes the Net Sales calculation. The team updates the semantic contract, executes regression questions, and promotes the change after approval. The answer delivered to executives can explain the measure, disclose freshness and source information, and expose the query for audit.

A compelling success metric is therefore not just “number of questions answered.” It is the **percentage of material business questions answered correctly, with traceable evidence, under the right permissions, and with a manageable cost and latency**.

**Conclusion: The future is not simply better SQL generation**

For years, enterprise AI teams have tried to improve analytics by making LLM prompts longer, adding more schema text, or upgrading the model. Those approaches help, but they cannot define a business on behalf of its owners.

NVIDIA Auto Ontology represents a more durable direction: build a shared map between business concepts and enterprise data, keep that map reviewable and portable, and make it accessible to applications and agents. Then let the agent reason over curated meaning and query the source for current evidence.

The principle applies well beyond retail. Banking systems need consistent transaction definitions. Hospitals need carefully scoped operational concepts. Manufacturers need valid relationships between parts, suppliers, and work orders. Multi-agent platforms need a common language so one agent’s “revenue” means the same thing as another agent’s “revenue.”

**The most valuable AI assistant is not one that confidently answers every question. It is one that knows which definition it is using, where the supporting data lives, and when the evidence is insufficient to answer.**