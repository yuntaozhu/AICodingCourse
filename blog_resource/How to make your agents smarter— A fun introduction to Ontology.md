---
title: How to make your agents smarter— A fun introduction to Ontology
author: Abhirupa Mitra
author_url: "https://medium.com/@mitra.abhirupa"
published: 2026-12-11
source: Medium
source_url: "https://medium.com/data-science-collective/how-to-make-your-agents-smarter-a-fun-introduction-to-ontology-90d411d73253"
reading_time: 5 min read
subtitle: Understand how ontology, semantic models, and knowledge graphs help AI agents build context, reduce hallucinations, and make smarter decisions.
---

# How to make your agents smarter— A fun introduction to Ontology

_Understand how ontology, semantic models, and knowledge graphs help AI agents build context, reduce hallucinations, and make smarter decisions._

![](https://miro.medium.com/v2/1*R5qwd6-OI5sgDHWBIvQLEA.png)

You walk into your coffee shop every day at 9 a.m. and ask for your usual: a cold brew with vanilla protein cold foam. The shop has an agent that knows you well.

**_⭐️ Medium paywalled this for you? Read the story for free here 👇_**

## How to Make Your Agents Smarter — A Fun Introduction to Ontology

### Understand how ontology, semantic models, and knowledge graphs help AI agents build context, reduce hallucinations, and…

One Friday, you’re so busy thinking about your meetings that you just say, “Get me a coffee.” The agent hears the generic word “coffee” and hands you a cappuccino.

That’s not what you wanted. You wanted your usual.

> So how do you fix it? This is where ontology comes in.

### Ontology is _a semantic model that gives agents a shared understanding of different concepts, their relationships and the rules around them_. It gives the agent context that is specific to you as an individual, or specific to the team you’re working with.

The facts that use that vocabulary, like “Abhirupa most often orders cold brew with vanilla protein cold foam,” live in a knowledge graph. Together they give the agent context specific to you, or to the team you work with. When I say “coffee,” the agent can resolve that generic word to my usual order because it follows the relationships.

This matters most when you build context-aware agents for a team. Adding semantics helps the agent interpret requests even when no single data point spells out everything you meant.

It can help reduce hallucinations and context drift, though you should measure that instead of assuming it.

One caution: inferring from relationships is also where agents can go wrong. A good agent keeps track of which facts were stated and which were inferred, and asks when the match is weak. If I say “coffee” and the agent isn’t sure, “Your usual cold brew?” beats a guess.

![](https://miro.medium.com/v2/1*eq1R6ZPfhOAM6Lm0CDaDxA.png)

#### Now, let’s take this a step further. How can you leverage this to build an Agentic memory

Suppose you’re trying to build a second brain for your engineering team. That’s where you’d want to introduce an ontology-based semantic layer into this architecture.

You can use a database as an agentic memory as well. So the question becomes, where does ontology fit into this architecture? Can it act as a semantic layer, or even as a form of agentic graph memory, to make your second brain more intelligent?

There are four principles I’d want this system to follow:

1. Discovery: The agent should be able to discover relevant information through the relationships between concepts.
2. Trust: The agent should have a structured understanding of where information comes from and how different pieces of knowledge relate to each other.
3. DRY (Don’t Repeat Yourself): Information and relationships should be reusable across different agentic workflows.
4. Self-learning: The system should learn from its executions and use those signals to improve subsequent runs.

This is highly inspired by this very interesting video by Emil Eifrem (Neo4j)

#### Building the Ontology focused Semantic Layer

One interesting architectural direction, inspired by Neo4j’s approach to knowledge graphs and ontology, is to think about this in three layers.

1. Business-facing ontology. The language people use: terms, concepts and relationships. An engineer says “checkout.” They don’t say pay-gateway.
2. Technical ontology. How systems represent things: schemas, IDs, repos, tables. The two layers must map to each other, so a request in business language can reach the technical data it needs.
3. Execution traces. A record of every agent run, which becomes the signal for self-learning.

You could use **Neo4j along with LangGraph** to construct this ontology-based semantic layer, with the graph representing the relationships between concepts and the agentic workflow using that structured context during execution.

![](https://miro.medium.com/v2/1*06NGZ7eB2Ea7WXvXa-zJnw.png)

![](https://miro.medium.com/v2/1*hwrWLw69ld8vZoW3EpqWkQ.png)

#### How do you build this Semantic Ontology Layer ?

Model it as a property graph in Neo4j with three families of labelled nodes: business (Eg: `Concept`, `Alias`), technical (Eg: `Service`, `Repo`, `Table`) and traces (`Run`).

Every edge carries `source`, `createdBy`, `confidence` and `validFrom`.

This is how you build it -

1. Start with real questions. Collect 10 to 20 questions people ask. Extract the key terms and how they relate. An LLM can propose them, and a human approves.
2. Pull in the technical facts. Load them from systems of record such as the service catalog, CODEOWNERS and deploy events. Use idempotent MERGE on stable IDs, so re-running never creates duplicates.
3. Connect the layers. Add MAPS_TO edges, starting with obvious aliases.
4. Wire the agent in LangGraph. Resolve the term, trying alias lookup first and embedding similarity as a fallback. Traverse two or three hops, fetch the data, and answer citing each edge’s source. Then write a Run. Treat a weak fallback match as low confidence and ask instead of guessing.
5. Freeze the question set. Use it as a baseline and compare answers with and without the graph.

![](https://miro.medium.com/v2/1*qV95FQXVvTO755ns17vggw.png)

#### How do you maintain the ontology as your engineering organisation, systems and terminology evolve?

Treat it as code plus a data pipeline. Re-sync the technical layer from source systems through webhooks plus a nightly reconcile job — this is going to be expensive, just a headsup though.

Version the business layer in git (YAML or Cypher migrations) with domain owners as reviewers, so a terminology change is a pull request — I push to master because the one I’m working on is not that extensive — so I dont want reviews to be a bottleneck.

Everytime this async job runs — we detect drift with scheduled queries for:

- orphan nodes
- technical entities with no MAPS_TO edge
- edges whose lastVerified is older than N days
- aliases with zero hits

Terms the agent couldn’t resolve, pulled from traces, feed a review backlog. Run the frozen evaluation set in CI on every ontology change, so a bad edit fails before it reaches the agent.
